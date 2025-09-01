const express = require('express');
const router = express.Router();
const {
  createExpense,
  getExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getPropertyExpenses,
  getExpenseStatistics,
  getRecurringExpenses,
} = require('../controllers/expenseController');
const { protect, admin, manager } = require('../middleware/authMiddleware');

// Admin/Manager routes
router.route('/')
  .post(protect, manager, createExpense)
  .get(protect, manager, getExpenses);

router.route('/statistics')
  .get(protect, manager, getExpenseStatistics);

router.route('/recurring')
  .get(protect, manager, getRecurringExpenses);

router.route('/:id')
  .get(protect, manager, getExpenseById)
  .put(protect, manager, updateExpense)
  .delete(protect, manager, deleteExpense);

router.route('/property/:propertyId')
  .get(protect, manager, getPropertyExpenses);

module.exports = router;