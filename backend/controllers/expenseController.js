const Expense = require('../models/expenseModel');
const Property = require('../models/propertyModel');

// @desc    Create a new expense
// @route   POST /api/expenses
// @access  Private/Admin/Manager
const createExpense = async (req, res) => {
  try {
    const {
      propertyId,
      unit,
      category,
      amount,
      vendor,
      description,
      expenseDate,
      paymentMethod,
      receiptImage,
      isRecurring,
      recurringDetails,
      notes,
    } = req.body;

    // Verify property exists
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // If unit is specified, verify it exists in the property
    if (unit) {
      const unitExists = property.units.find((u) => u.unitNumber === unit);
      if (!unitExists) {
        return res.status(404).json({ message: 'Unit not found in property' });
      }
    }

    // Create expense
    const expense = await Expense.create({
      property: propertyId,
      unit,
      category,
      amount,
      vendor,
      description,
      expenseDate: expenseDate || Date.now(),
      paymentMethod,
      receiptImage,
      isRecurring: isRecurring || false,
      recurringDetails: isRecurring ? recurringDetails : undefined,
      createdBy: req.user._id,
      notes,
    });

    res.status(201).json(expense);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all expenses
// @route   GET /api/expenses
// @access  Private/Admin/Manager
const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({})
      .populate('property', 'name address')
      .populate('createdBy', 'name')
      .sort({ expenseDate: -1 });

    res.json(expenses);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get expense by ID
// @route   GET /api/expenses/:id
// @access  Private/Admin/Manager
const getExpenseById = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id)
      .populate('property', 'name address')
      .populate('createdBy', 'name');

    if (expense) {
      res.json(expense);
    } else {
      res.status(404).json({ message: 'Expense not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update expense
// @route   PUT /api/expenses/:id
// @access  Private/Admin/Manager
const updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (expense) {
      // If property is changing, verify new property exists
      if (req.body.propertyId && req.body.propertyId !== expense.property.toString()) {
        const property = await Property.findById(req.body.propertyId);
        if (!property) {
          return res.status(404).json({ message: 'Property not found' });
        }
      }

      // If unit is changing, verify it exists in the property
      if (req.body.unit && req.body.unit !== expense.unit) {
        const propertyId = req.body.propertyId || expense.property;
        const property = await Property.findById(propertyId);
        
        if (property) {
          const unitExists = property.units.find((u) => u.unitNumber === req.body.unit);
          if (!unitExists) {
            return res.status(404).json({ message: 'Unit not found in property' });
          }
        }
      }

      // Update expense fields
      expense.property = req.body.propertyId || expense.property;
      expense.unit = req.body.unit || expense.unit;
      expense.category = req.body.category || expense.category;
      expense.amount = req.body.amount || expense.amount;
      
      if (req.body.vendor) {
        expense.vendor = {
          ...expense.vendor,
          ...req.body.vendor,
        };
      }
      
      expense.description = req.body.description || expense.description;
      expense.expenseDate = req.body.expenseDate || expense.expenseDate;
      expense.paymentMethod = req.body.paymentMethod || expense.paymentMethod;
      expense.receiptImage = req.body.receiptImage || expense.receiptImage;
      expense.isRecurring = req.body.isRecurring !== undefined ? req.body.isRecurring : expense.isRecurring;
      
      if (req.body.recurringDetails && expense.isRecurring) {
        expense.recurringDetails = {
          ...expense.recurringDetails,
          ...req.body.recurringDetails,
        };
      }
      
      expense.notes = req.body.notes || expense.notes;

      const updatedExpense = await expense.save();
      res.json(updatedExpense);
    } else {
      res.status(404).json({ message: 'Expense not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete expense
// @route   DELETE /api/expenses/:id
// @access  Private/Admin/Manager
const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (expense) {
      await expense.remove();
      res.json({ message: 'Expense removed' });
    } else {
      res.status(404).json({ message: 'Expense not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get property expenses
// @route   GET /api/expenses/property/:propertyId
// @access  Private/Admin/Manager
const getPropertyExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({ property: req.params.propertyId })
      .populate('createdBy', 'name')
      .sort({ expenseDate: -1 });

    res.json(expenses);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get expense statistics
// @route   GET /api/expenses/statistics
// @access  Private/Admin/Manager
const getExpenseStatistics = async (req, res) => {
  try {
    const { startDate, endDate, propertyId } = req.query;

    // Build query
    const query = {};
    
    if (startDate && endDate) {
      query.expenseDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }
    
    if (propertyId) {
      query.property = propertyId;
    }

    // Get expenses
    const expenses = await Expense.find(query);

    // Calculate statistics
    const totalExpenses = expenses.length;
    const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    const expensesByCategory = {};
    const expensesByProperty = {};
    const expensesByMonth = {};
    
    expenses.forEach((expense) => {
      // Count by category
      if (expensesByCategory[expense.category]) {
        expensesByCategory[expense.category].count += 1;
        expensesByCategory[expense.category].amount += expense.amount;
      } else {
        expensesByCategory[expense.category] = {
          count: 1,
          amount: expense.amount,
        };
      }
      
      // Count by property
      const propertyId = expense.property.toString();
      if (expensesByProperty[propertyId]) {
        expensesByProperty[propertyId].count += 1;
        expensesByProperty[propertyId].amount += expense.amount;
      } else {
        expensesByProperty[propertyId] = {
          count: 1,
          amount: expense.amount,
        };
      }
      
      // Count by month
      const month = new Date(expense.expenseDate).toISOString().slice(0, 7); // YYYY-MM format
      if (expensesByMonth[month]) {
        expensesByMonth[month].count += 1;
        expensesByMonth[month].amount += expense.amount;
      } else {
        expensesByMonth[month] = {
          count: 1,
          amount: expense.amount,
        };
      }
    });

    res.json({
      totalExpenses,
      totalAmount,
      expensesByCategory,
      expensesByProperty,
      expensesByMonth,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get recurring expenses
// @route   GET /api/expenses/recurring
// @access  Private/Admin/Manager
const getRecurringExpenses = async (req, res) => {
  try {
    const recurringExpenses = await Expense.find({ isRecurring: true })
      .populate('property', 'name address')
      .populate('createdBy', 'name')
      .sort({ 'recurringDetails.nextDueDate': 1 });

    res.json(recurringExpenses);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  createExpense,
  getExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getPropertyExpenses,
  getExpenseStatistics,
  getRecurringExpenses,
};