const mongoose = require('mongoose');

const accessControlSchema = mongoose.Schema(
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
    accessType: {
      type: String,
      enum: ['key', 'card', 'fob', 'app', 'code', 'other'],
      required: true,
    },
    accessIdentifier: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    issueDate: {
      type: Date,
      default: Date.now,
    },
    expiryDate: {
      type: Date,
      required: true,
    },
    lastUsed: {
      type: Date,
    },
    accessLog: [
      {
        timestamp: { type: Date, default: Date.now },
        action: { type: String, enum: ['entry', 'exit', 'attempt'] },
        location: { type: String },
        success: { type: Boolean },
      },
    ],
    issuedBy: {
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

const AccessControl = mongoose.model('AccessControl', accessControlSchema);

module.exports = AccessControl;