const express = require('express');
const router = express.Router();
const {
  createTenant,
  getTenants,
  getTenantById,
  updateTenant,
  deleteTenant,
  getTenantByUserId,
  tenantMoveOut,
} = require('../controllers/tenantController');
const { protect, admin, manager } = require('../middleware/authMiddleware');

// Admin/Manager routes
router.route('/')
  .post(protect, manager, createTenant)
  .get(protect, manager, getTenants);

router.route('/:id')
  .get(protect, manager, getTenantById)
  .put(protect, manager, updateTenant)
  .delete(protect, admin, deleteTenant);

router.route('/user/:userId')
  .get(protect, getTenantByUserId);

router.route('/:id/moveout')
  .put(protect, manager, tenantMoveOut);

module.exports = router;