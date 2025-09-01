import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Form, Button, Card, Alert, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaMobile, FaMoneyBill, FaCheck, FaTimes } from 'react-icons/fa';
import {
  initiateMpesaPayment,
  checkMpesaPaymentStatus,
  resetMpesaPayment,
  clearPaymentError,
} from '../../redux/slices/paymentSlice';
import { getTenantByUserId } from '../../redux/slices/tenantSlice';
import Loader from '../../components/layout/Loader';
import Message from '../../components/layout/Message';

const MpesaPaymentScreen = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [statusCheckInterval, setStatusCheckInterval] = useState(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { userInfo } = useSelector((state) => state.auth);
  const { tenant } = useSelector((state) => state.tenant);
  const { loading, error, mpesaPayment, success } = useSelector((state) => state.payment);

  // Get tenant information when component mounts
  useEffect(() => {
    if (userInfo) {
      dispatch(getTenantByUserId(userInfo._id));
    }
  }, [dispatch, userInfo]);

  // Set default amount when tenant data is loaded
  useEffect(() => {
    if (tenant) {
      setAmount(tenant.rentAmount.toString());
      // Pre-fill phone number from user info if available
      if (userInfo && userInfo.phone) {
        // Format phone number to match M-Pesa requirements (e.g., 254XXXXXXXXX)
        let formattedPhone = userInfo.phone;
        // Remove any non-digit characters
        formattedPhone = formattedPhone.replace(/\D/g, '');
        // Ensure it starts with country code (254 for Kenya)
        if (formattedPhone.startsWith('0')) {
          formattedPhone = '254' + formattedPhone.substring(1);
        } else if (!formattedPhone.startsWith('254')) {
          formattedPhone = '254' + formattedPhone;
        }
        setPhoneNumber(formattedPhone);
      }
    }
  }, [tenant, userInfo]);

  // Handle errors
  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearPaymentError());
    }
  }, [error, dispatch]);

  // Handle successful payment initiation
  useEffect(() => {
    if (success && mpesaPayment && mpesaPayment.checkoutRequestID) {
      toast.info('M-Pesa payment initiated. Please check your phone.');
      
      // Start checking payment status after a delay
      setTimeout(() => {
        setCheckingStatus(true);
        const interval = setInterval(() => {
          dispatch(checkMpesaPaymentStatus(mpesaPayment.checkoutRequestID));
        }, 5000); // Check every 5 seconds
        setStatusCheckInterval(interval);
      }, 10000); // Wait 10 seconds before first check
    }
  }, [success, mpesaPayment, dispatch]);

  // Handle payment status updates
  useEffect(() => {
    if (mpesaPayment && mpesaPayment.payment && mpesaPayment.payment.status === 'completed') {
      // Payment successful
      toast.success('Payment completed successfully!');
      clearInterval(statusCheckInterval);
      setCheckingStatus(false);
      
      // Redirect after a delay
      setTimeout(() => {
        dispatch(resetMpesaPayment());
        navigate('/tenant-portal/payments');
      }, 3000);
    } else if (mpesaPayment && mpesaPayment.payment && mpesaPayment.payment.status === 'failed') {
      // Payment failed
      toast.error('Payment failed. Please try again.');
      clearInterval(statusCheckInterval);
      setCheckingStatus(false);
    }
    
    // Clean up interval on component unmount
    return () => {
      if (statusCheckInterval) {
        clearInterval(statusCheckInterval);
      }
    };
  }, [mpesaPayment, statusCheckInterval, dispatch, navigate]);

  const submitHandler = (e) => {
    e.preventDefault();
    
    if (!phoneNumber || !amount) {
      toast.error('Please enter both phone number and amount');
      return;
    }
    
    dispatch(
      initiateMpesaPayment({
        tenantId: tenant._id,
        phoneNumber,
        amount: parseFloat(amount),
      })
    );
  };

  const cancelPayment = () => {
    if (statusCheckInterval) {
      clearInterval(statusCheckInterval);
    }
    setCheckingStatus(false);
    dispatch(resetMpesaPayment());
  };

  return (
    <>
      <h1 className="mb-4">M-Pesa Payment</h1>
      {loading && !checkingStatus && <Loader />}
      
      <div className="mpesa-payment-container">
        <div className="mpesa-logo text-center mb-4">
          <h2>
            <FaMobile className="me-2 text-success" /> M-Pesa Payment
          </h2>
        </div>
        
        {!mpesaPayment || !mpesaPayment.checkoutRequestID ? (
          <>
            <Card className="mb-4">
              <Card.Body>
                <Card.Title>Payment Details</Card.Title>
                {tenant && (
                  <div className="mb-3">
                    <p className="mb-1">
                      <strong>Property:</strong> {tenant.property?.name}
                    </p>
                    <p className="mb-1">
                      <strong>Unit:</strong> {tenant.unit}
                    </p>
                    <p className="mb-0">
                      <strong>Monthly Rent:</strong> ${tenant.rentAmount}
                    </p>
                  </div>
                )}
                
                <Form onSubmit={submitHandler}>
                  <Form.Group className="mb-3" controlId="phoneNumber">
                    <Form.Label>M-Pesa Phone Number</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Enter phone number (e.g., 254XXXXXXXXX)"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      required
                    />
                    <Form.Text className="text-muted">
                      Enter the phone number registered with M-Pesa
                    </Form.Text>
                  </Form.Group>

                  <Form.Group className="mb-3" controlId="amount">
                    <Form.Label>Amount (USD)</Form.Label>
                    <Form.Control
                      type="number"
                      placeholder="Enter amount"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                    />
                  </Form.Group>

                  <Button
                    variant="success"
                    type="submit"
                    className="w-100"
                    disabled={loading}
                  >
                    <FaMoneyBill className="me-2" /> Pay with M-Pesa
                  </Button>
                </Form>
              </Card.Body>
            </Card>
            
            <div className="mpesa-steps">
              <h5>How it works:</h5>
              <div className="mpesa-step">
                <div className="mpesa-step-number">1</div>
                <div className="mpesa-step-content">
                  Enter your M-Pesa registered phone number and payment amount
                </div>
              </div>
              <div className="mpesa-step">
                <div className="mpesa-step-number">2</div>
                <div className="mpesa-step-content">
                  You will receive a prompt on your phone to enter your M-Pesa PIN
                </div>
              </div>
              <div className="mpesa-step">
                <div className="mpesa-step-number">3</div>
                <div className="mpesa-step-content">
                  Once payment is complete, you will receive an M-Pesa confirmation message
                </div>
              </div>
              <div className="mpesa-step">
                <div className="mpesa-step-number">4</div>
                <div className="mpesa-step-content">
                  Your payment will be confirmed automatically in the system
                </div>
              </div>
            </div>
          </>
        ) : (
          <Card>
            <Card.Body className="text-center">
              <Card.Title>Payment in Progress</Card.Title>
              
              {checkingStatus ? (
                <div className="mpesa-status pending p-4 mb-4">
                  <Spinner animation="border" variant="warning" className="mb-3" />
                  <h5>Checking payment status...</h5>
                  <p>Please wait while we confirm your payment.</p>
                  
                  {mpesaPayment.payment && mpesaPayment.payment.status === 'completed' && (
                    <div className="mpesa-status success mt-3">
                      <FaCheck className="me-2" /> Payment successful!
                    </div>
                  )}
                  
                  {mpesaPayment.payment && mpesaPayment.payment.status === 'failed' && (
                    <div className="mpesa-status error mt-3">
                      <FaTimes className="me-2" /> Payment failed. Please try again.
                    </div>
                  )}
                </div>
              ) : (
                <div className="mpesa-status pending p-4 mb-4">
                  <h5>M-Pesa payment initiated</h5>
                  <p>Please check your phone for the M-Pesa prompt and enter your PIN to complete the payment.</p>
                </div>
              )}
              
              <p>
                <strong>Amount:</strong> ${amount}
              </p>
              <p>
                <strong>Phone Number:</strong> {phoneNumber}
              </p>
              
              <Button variant="secondary" onClick={cancelPayment}>
                Cancel Payment
              </Button>
            </Card.Body>
          </Card>
        )}
      </div>
    </>
  );
};

export default MpesaPaymentScreen;