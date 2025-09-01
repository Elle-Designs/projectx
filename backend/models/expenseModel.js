const mongoose = require('mongoose');

const expenseSchema = mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
    },
    unit: {
      type: String,
    },
    category: {
      type: String,
      enum: [
        'maintenance',
        'repairs',
        'utilities',
        'taxes',
        'insurance',
        'management',
        'legal',
        'marketing',
        'other',
      ],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    vendor: {
      name: { type: String, required: true },
      contact: { type: String },
      email: { type: String },
    },
    description: {
      type: String,
      required: true,
    },
    expenseDate: {
      type: Date,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'check', 'bank_transfer', 'credit_card', 'other'],
      required: true,
    },
    receiptImage: {
      type: String,
    },
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringDetails: {
      frequency: {
        type: String,
        enum: ['weekly', 'monthly', 'quarterly', 'annually'],
      },
      nextDueDate: { type: Date },
      endDate: { type: Date },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const Expense = mongoose.model('Expense', expenseSchema);

module.exports = Expense;