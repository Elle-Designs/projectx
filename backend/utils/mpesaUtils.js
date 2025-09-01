const axios = require('axios');

// Function to get M-Pesa access token
const getMpesaAccessToken = async () => {
  try {
    const consumer_key = process.env.MPESA_CONSUMER_KEY;
    const consumer_secret = process.env.MPESA_CONSUMER_SECRET;
    const url = 'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials';
    
    const buffer = Buffer.from(consumer_key + ':' + consumer_secret);
    const auth = `Basic ${buffer.toString('base64')}`;
    
    const response = await axios.get(url, {
      headers: {
        Authorization: auth,
      },
    });
    
    return response.data.access_token;
  } catch (error) {
    console.error('Error getting M-Pesa access token:', error);
    throw new Error('Failed to get M-Pesa access token');
  }
};

// Function to initiate STK Push
const initiateSTKPush = async (phoneNumber, amount, accountReference, transactionDesc) => {
  try {
    const token = await getMpesaAccessToken();
    const url = 'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest';
    
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, -3);
    const password = Buffer.from(
      process.env.MPESA_SHORTCODE + process.env.MPESA_PASSKEY + timestamp
    ).toString('base64');
    
    const data = {
      BusinessShortCode: process.env.MPESA_SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: amount,
      PartyA: phoneNumber,
      PartyB: process.env.MPESA_SHORTCODE,
      PhoneNumber: phoneNumber,
      CallBackURL: process.env.MPESA_CALLBACK_URL,
      AccountReference: accountReference,
      TransactionDesc: transactionDesc,
    };
    
    const response = await axios.post(url, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    
    return response.data;
  } catch (error) {
    console.error('Error initiating STK Push:', error);
    throw new Error('Failed to initiate M-Pesa payment');
  }
};

// Function to check transaction status
const checkTransactionStatus = async (checkoutRequestID) => {
  try {
    const token = await getMpesaAccessToken();
    const url = 'https://sandbox.safaricom.co.ke/mpesa/stkpushquery/v1/query';
    
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, -3);
    const password = Buffer.from(
      process.env.MPESA_SHORTCODE + process.env.MPESA_PASSKEY + timestamp
    ).toString('base64');
    
    const data = {
      BusinessShortCode: process.env.MPESA_SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      CheckoutRequestID: checkoutRequestID,
    };
    
    const response = await axios.post(url, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    
    return response.data;
  } catch (error) {
    console.error('Error checking transaction status:', error);
    throw new Error('Failed to check M-Pesa transaction status');
  }
};

module.exports = {
  getMpesaAccessToken,
  initiateSTKPush,
  checkTransactionStatus,
};