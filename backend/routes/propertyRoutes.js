const express = require('express');
const router = express.Router();
const {
  createProperty,
  getProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
  addPropertyUnit,
  updatePropertyUnit,
  removePropertyUnit,
  getAvailableUnits,
} = require('../controllers/propertyController');
const { protect, admin, manager } = require('../middleware/authMiddleware');

// Admin/Manager routes
router.route('/')
  .post(protect, manager, createProperty)
  .get(protect, manager, getProperties);

router.route('/available-units')
  .get(protect, manager, getAvailableUnits);

router.route('/:id')
  .get(protect, manager, getPropertyById)
  .put(protect, manager, updateProperty)
  .delete(protect, admin, deleteProperty);

router.route('/:id/units')
  .post(protect, manager, addPropertyUnit);

router.route('/:id/units/:unitNumber')
  .put(protect, manager, updatePropertyUnit)
  .delete(protect, manager, removePropertyUnit);

module.exports = router;