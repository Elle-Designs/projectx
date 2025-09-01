const mongoose = require('mongoose');

const paymentSchema = mongoose.Schema(
  {
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
    },
    unit: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    paymentType: {
      type: String,
      enum: ['rent', 'deposit', 'fee', 'other'],
      default: 'rent',
    },
    paymentMethod: {
      type: String,
      enum: ['mpesa', 'bank', 'cash', 'other'],
      required: true,
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
    dueDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending',
    },
    mpesaDetails: {
      transactionId: { type: String },
      phoneNumber: { type: String },
      receiptNumber: { type: String },
      transactionDate: { type: Date },
      resultCode: { type: String },
      resultDesc: { type: String },
    },
    notes: {
      type: String,
    },
    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    receiptUrl: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const Payment = mongoose.model('Payment', paymentSchema);

module.exports = Payment;