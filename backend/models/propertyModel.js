const mongoose = require('mongoose');

const propertySchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      zipCode: { type: String, required: true },
      country: { type: String, required: true },
    },
    type: {
      type: String,
      enum: ['apartment', 'house', 'condo', 'townhouse', 'other'],
      required: true,
    },
    units: [
      {
        unitNumber: { type: String, required: true },
        bedrooms: { type: Number, required: true },
        bathrooms: { type: Number, required: true },
        squareFeet: { type: Number, required: true },
        rentAmount: { type: Number, required: true },
        isOccupied: { type: Boolean, default: false },
        currentTenant: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Tenant',
        },
        features: [String],
        images: [String],
      },
    ],
    amenities: [String],
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Property = mongoose.model('Property', propertySchema);

module.exports = Property;