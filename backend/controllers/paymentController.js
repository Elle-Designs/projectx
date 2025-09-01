const Payment = require('../models/paymentModel');
const Tenant = require('../models/tenantModel');
const Property = require('../models/propertyModel');
const { initiateSTKPush, checkTransactionStatus } = require('../utils/mpesaUtils');

// @desc    Create a new payment
// @route   POST /api/payments
// @access  Private/Admin/Manager
const createPayment = async (req, res) => {
  try {
    const {
      tenantId,
      propertyId,
      unit,
      amount,
      paymentType,
      paymentMethod,
      dueDate,
      notes,
    } = req.body;

    // Verify tenant exists
    const tenant = await Tenant.findById(tenantId);
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    // Verify property exists
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Create payment record
    const payment = await Payment.create({
      tenant: tenantId,
      property: propertyId,
      unit,
      amount,
      paymentType: paymentType || 'rent',
      paymentMethod,
      dueDate,
      status: 'pending',
      notes,
      issuedBy: req.user._id,
    });

    res.status(201).json(payment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all payments
// @route   GET /api/payments
// @access  Private/Admin/Manager
const getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({})
      .populate('tenant', 'user')
      .populate({
        path: 'tenant',
        populate: {
          path: 'user',
          select: 'name email phone',
        },
      })
      .populate('property', 'name address')
      .populate('issuedBy', 'name');

    res.json(payments);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get payment by ID
// @route   GET /api/payments/:id
// @access  Private
const getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('tenant', 'user')
      .populate({
        path: 'tenant',
        populate: {
          path: 'user',
          select: 'name email phone',
        },
      })
      .populate('property', 'name address')
      .populate('issuedBy', 'name');

    if (payment) {
      res.json(payment);
    } else {
      res.status(404).json({ message: 'Payment not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update payment
// @route   PUT /api/payments/:id
// @access  Private/Admin/Manager
const updatePayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (payment) {
      payment.amount = req.body.amount || payment.amount;
      payment.paymentType = req.body.paymentType || payment.paymentType;
      payment.paymentMethod = req.body.paymentMethod || payment.paymentMethod;
      payment.dueDate = req.body.dueDate || payment.dueDate;
      payment.status = req.body.status || payment.status;
      payment.notes = req.body.notes || payment.notes;
      
      if (req.body.mpesaDetails) {
        payment.mpesaDetails = {
          ...payment.mpesaDetails,
          ...req.body.mpesaDetails,
        };
      }
      
      payment.receiptUrl = req.body.receiptUrl || payment.receiptUrl;

      const updatedPayment = await payment.save();
      res.json(updatedPayment);
    } else {
      res.status(404).json({ message: 'Payment not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete payment
// @route   DELETE /api/payments/:id
// @access  Private/Admin
const deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (payment) {
      await payment.remove();
      res.json({ message: 'Payment removed' });
    } else {
      res.status(404).json({ message: 'Payment not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get tenant payments
// @route   GET /api/payments/tenant/:tenantId
// @access  Private
const getTenantPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ tenant: req.params.tenantId })
      .populate('property', 'name address')
      .populate('issuedBy', 'name')
      .sort({ paymentDate: -1 });

    res.json(payments);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get property payments
// @route   GET /api/payments/property/:propertyId
// @access  Private/Admin/Manager
const getPropertyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ property: req.params.propertyId })
      .populate('tenant', 'user')
      .populate({
        path: 'tenant',
        populate: {
          path: 'user',
          select: 'name email phone',
        },
      })
      .populate('issuedBy', 'name')
      .sort({ paymentDate: -1 });

    res.json(payments);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Initiate M-Pesa payment
// @route   POST /api/payments/mpesa/initiate
// @access  Private
const initiateMpesaPayment = async (req, res) => {
  try {
    const { tenantId, amount, phoneNumber } = req.body;

    // Verify tenant exists
    const tenant = await Tenant.findById(tenantId).populate('property');
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    // Create a reference for the transaction
    const accountReference = `BH-${tenant.property.name.substring(0, 3)}-${tenant.unit}`;
    const transactionDesc = `Rent payment for ${tenant.property.name} Unit ${tenant.unit}`;

    // Initiate STK Push
    const stkResponse = await initiateSTKPush(
      phoneNumber,
      amount,
      accountReference,
      transactionDesc
    );

    if (stkResponse.ResponseCode === '0') {
      // Create pending payment record
      const payment = await Payment.create({
        tenant: tenantId,
        property: tenant.property._id,
        unit: tenant.unit,
        amount,
        paymentType: 'rent',
        paymentMethod: 'mpesa',
        status: 'pending',
        mpesaDetails: {
          phoneNumber,
          transactionId: stkResponse.CheckoutRequestID,
        },
        notes: 'Payment initiated via M-Pesa',
      });

      res.status(200).json({
        success: true,
        message: 'M-Pesa payment initiated successfully',
        checkoutRequestID: stkResponse.CheckoutRequestID,
        paymentId: payment._id,
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Failed to initiate M-Pesa payment',
        error: stkResponse.ResponseDescription,
      });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Check M-Pesa payment status
// @route   GET /api/payments/mpesa/status/:checkoutRequestID
// @access  Private
const checkMpesaPaymentStatus = async (req, res) => {
  try {
    const { checkoutRequestID } = req.params;

    // Find payment with this checkout request ID
    const payment = await Payment.findOne({
      'mpesaDetails.transactionId': checkoutRequestID,
    });

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    // Check status from M-Pesa
    const statusResponse = await checkTransactionStatus(checkoutRequestID);

    if (statusResponse.ResultCode === '0') {
      // Update payment status
      payment.status = 'completed';
      payment.mpesaDetails = {
        ...payment.mpesaDetails,
        receiptNumber: statusResponse.MpesaReceiptNumber,
        transactionDate: new Date(statusResponse.TransactionDate),
        resultCode: statusResponse.ResultCode,
        resultDesc: statusResponse.ResultDesc,
      };
      payment.paymentDate = new Date();

      await payment.save();

      res.status(200).json({
        success: true,
        message: 'Payment completed successfully',
        payment,
      });
    } else {
      // Update payment with failure details
      payment.status = 'failed';
      payment.mpesaDetails = {
        ...payment.mpesaDetails,
        resultCode: statusResponse.ResultCode,
        resultDesc: statusResponse.ResultDesc,
      };

      await payment.save();

      res.status(200).json({
        success: false,
        message: 'Payment failed or is still pending',
        payment,
      });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    M-Pesa callback URL
// @route   POST /api/payments/mpesa-callback
// @access  Public
const mpesaCallback = async (req, res) => {
  try {
    const { Body } = req.body;

    // Check if the transaction was successful
    if (Body.stkCallback.ResultCode === 0) {
      const { CheckoutRequestID, CallbackMetadata } = Body.stkCallback;

      // Extract payment details
      const amount = CallbackMetadata.Item.find((item) => item.Name === 'Amount').Value;
      const mpesaReceiptNumber = CallbackMetadata.Item.find(
        (item) => item.Name === 'MpesaReceiptNumber'
      ).Value;
      const transactionDate = CallbackMetadata.Item.find(
        (item) => item.Name === 'TransactionDate'
      ).Value;
      const phoneNumber = CallbackMetadata.Item.find(
        (item) => item.Name === 'PhoneNumber'
      ).Value;

      // Find and update the payment
      const payment = await Payment.findOne({
        'mpesaDetails.transactionId': CheckoutRequestID,
      });

      if (payment) {
        payment.status = 'completed';
        payment.mpesaDetails = {
          ...payment.mpesaDetails,
          receiptNumber: mpesaReceiptNumber,
          transactionDate: new Date(transactionDate),
          resultCode: '0',
          resultDesc: 'Success',
        };
        payment.paymentDate = new Date();

        await payment.save();
      }

      res.status(200).json({ ResultCode: 0, ResultDesc: 'Success' });
    } else {
      // Transaction failed
      const { CheckoutRequestID, ResultDesc } = Body.stkCallback;

      // Find and update the payment
      const payment = await Payment.findOne({
        'mpesaDetails.transactionId': CheckoutRequestID,
      });

      if (payment) {
        payment.status = 'failed';
        payment.mpesaDetails = {
          ...payment.mpesaDetails,
          resultCode: Body.stkCallback.ResultCode.toString(),
          resultDesc: ResultDesc,
        };

        await payment.save();
      }

      res.status(200).json({ ResultCode: 0, ResultDesc: 'Success' });
    }
  } catch (error) {
    console.error('M-Pesa Callback Error:', error);
    res.status(200).json({ ResultCode: 0, ResultDesc: 'Success' });
  }
};

// @desc    Get payment statistics
// @route   GET /api/payments/statistics
// @access  Private/Admin/Manager
const getPaymentStatistics = async (req, res) => {
  try {
    const { startDate, endDate, propertyId } = req.query;

    // Build query
    const query = {};
    
    if (startDate && endDate) {
      query.paymentDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }
    
    if (propertyId) {
      query.property = propertyId;
    }

    // Get payments
    const payments = await Payment.find(query);

    // Calculate statistics
    const totalPayments = payments.length;
    const totalAmount = payments.reduce((sum, payment) => sum + payment.amount, 0);
    
    const paymentsByType = {};
    const paymentsByMethod = {};
    const paymentsByStatus = {};
    
    payments.forEach((payment) => {
      // Count by type
      if (paymentsByType[payment.paymentType]) {
        paymentsByType[payment.paymentType].count += 1;
        paymentsByType[payment.paymentType].amount += payment.amount;
      } else {
        paymentsByType[payment.paymentType] = {
          count: 1,
          amount: payment.amount,
        };
      }
      
      // Count by method
      if (paymentsByMethod[payment.paymentMethod]) {
        paymentsByMethod[payment.paymentMethod].count += 1;
        paymentsByMethod[payment.paymentMethod].amount += payment.amount;
      } else {
        paymentsByMethod[payment.paymentMethod] = {
          count: 1,
          amount: payment.amount,
        };
      }
      
      // Count by status
      if (paymentsByStatus[payment.status]) {
        paymentsByStatus[payment.status].count += 1;
        paymentsByStatus[payment.status].amount += payment.amount;
      } else {
        paymentsByStatus[payment.status] = {
          count: 1,
          amount: payment.amount,
        };
      }
    });

    res.json({
      totalPayments,
      totalAmount,
      paymentsByType,
      paymentsByMethod,
      paymentsByStatus,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  createPayment,
  getPayments,
  getPaymentById,
  updatePayment,
  deletePayment,
  getTenantPayments,
  getPropertyPayments,
  initiateMpesaPayment,
  checkMpesaPaymentStatus,
  mpesaCallback,
  getPaymentStatistics,
};