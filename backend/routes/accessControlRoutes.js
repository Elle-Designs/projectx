const express = require('express');
const router = express.Router();
const {
  createAccessCredential,
  getAccessCredentials,
  getAccessCredentialById,
  updateAccessCredential,
  deleteAccessCredential,
  getTenantAccessCredentials,
  getPropertyAccessCredentials,
  deactivateTenantAccess,
  logAccessEvent,
  verifyAccessCredential,
} = require('../controllers/accessControlController');
const { protect, admin, manager } = require('../middleware/authMiddleware');

// Admin/Manager routes
router.route('/')
  .post(protect, manager, createAccessCredential)
  .get(protect, manager, getAccessCredentials);

router.route('/:id')
  .get(protect, manager, getAccessCredentialById)
  .put(protect, manager, updateAccessCredential)
  .delete(protect, manager, deleteAccessCredential);

router.route('/tenant/:tenantId')
  .get(protect, getTenantAccessCredentials);

router.route('/property/:propertyId')
  .get(protect, manager, getPropertyAccessCredentials);

router.route('/deactivate-tenant/:tenantId')
  .put(protect, manager, deactivateTenantAccess);

// Access log routes
router.route('/log')
  .post(protect, logAccessEvent);

// Public route for access verification
router.route('/verify')
  .post(verifyAccessCredential);

module.exports = router;