const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/paymentController');
const { protect, admin, manager } = require('../middleware/authMiddleware');

// Admin/Manager routes
router.route('/')
  .post(protect, manager, createPayment)
  .get(protect, manager, getPayments);

router.route('/statistics')
  .get(protect, manager, getPaymentStatistics);

router.route('/:id')
  .get(protect, getPaymentById)
  .put(protect, manager, updatePayment)
  .delete(protect, admin, deletePayment);

router.route('/tenant/:tenantId')
  .get(protect, getTenantPayments);

router.route('/property/:propertyId')
  .get(protect, manager, getPropertyPayments);

// M-Pesa routes
router.route('/mpesa/initiate')
  .post(protect, initiateMpesaPayment);

router.route('/mpesa/status/:checkoutRequestID')
  .get(protect, checkMpesaPaymentStatus);

// M-Pesa callback - public route
router.route('/mpesa-callback')
  .post(mpesaCallback);

module.exports = router;