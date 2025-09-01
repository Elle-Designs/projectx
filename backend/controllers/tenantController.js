const Tenant = require('../models/tenantModel');
const User = require('../models/userModel');
const Property = require('../models/propertyModel');
const AccessControl = require('../models/accessControlModel');

// @desc    Create a new tenant
// @route   POST /api/tenants
// @access  Private/Admin/Manager
const createTenant = async (req, res) => {
  try {
    const {
      userId,
      propertyId,
      unit,
      leaseStart,
      leaseEnd,
      rentAmount,
      securityDeposit,
      emergencyContact,
      documents,
      accessCards,
      notes,
    } = req.body;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if property exists
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Check if unit exists in property
    const unitExists = property.units.find((u) => u.unitNumber === unit);
    if (!unitExists) {
      return res.status(404).json({ message: 'Unit not found in property' });
    }

    // Check if unit is already occupied
    if (unitExists.isOccupied) {
      return res.status(400).json({ message: 'Unit is already occupied' });
    }

    // Create tenant
    const tenant = await Tenant.create({
      user: userId,
      property: propertyId,
      unit,
      leaseStart,
      leaseEnd,
      rentAmount,
      securityDeposit,
      emergencyContact,
      documents: documents || [],
      accessCards: accessCards || [],
      notes,
    });

    // Update unit status in property
    unitExists.isOccupied = true;
    unitExists.currentTenant = tenant._id;
    await property.save();

    // Update user role to tenant if not already
    if (user.role !== 'admin' && user.role !== 'manager') {
      user.role = 'tenant';
      await user.save();
    }

    res.status(201).json(tenant);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all tenants
// @route   GET /api/tenants
// @access  Private/Admin/Manager
const getTenants = async (req, res) => {
  try {
    const tenants = await Tenant.find({})
      .populate('user', 'name email phone')
      .populate('property', 'name address');
    res.json(tenants);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get tenant by ID
// @route   GET /api/tenants/:id
// @access  Private/Admin/Manager
const getTenantById = async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('property', 'name address');

    if (tenant) {
      res.json(tenant);
    } else {
      res.status(404).json({ message: 'Tenant not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update tenant
// @route   PUT /api/tenants/:id
// @access  Private/Admin/Manager
const updateTenant = async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.params.id);

    if (tenant) {
      // If property or unit is changing, update the old and new property units
      if (
        (req.body.propertyId && req.body.propertyId !== tenant.property.toString()) ||
        (req.body.unit && req.body.unit !== tenant.unit)
      ) {
        // Get old property and update unit
        const oldProperty = await Property.findById(tenant.property);
        if (oldProperty) {
          const oldUnit = oldProperty.units.find((u) => u.unitNumber === tenant.unit);
          if (oldUnit) {
            oldUnit.isOccupied = false;
            oldUnit.currentTenant = null;
            await oldProperty.save();
          }
        }

        // Get new property and update unit
        const newProperty = await Property.findById(req.body.propertyId || tenant.property);
        if (newProperty) {
          const newUnit = newProperty.units.find(
            (u) => u.unitNumber === (req.body.unit || tenant.unit)
          );
          if (newUnit) {
            if (newUnit.isOccupied) {
              return res.status(400).json({ message: 'New unit is already occupied' });
            }
            newUnit.isOccupied = true;
            newUnit.currentTenant = tenant._id;
            await newProperty.save();
          } else {
            return res.status(404).json({ message: 'New unit not found in property' });
          }
        } else {
          return res.status(404).json({ message: 'New property not found' });
        }
      }

      // Update tenant fields
      tenant.property = req.body.propertyId || tenant.property;
      tenant.unit = req.body.unit || tenant.unit;
      tenant.leaseStart = req.body.leaseStart || tenant.leaseStart;
      tenant.leaseEnd = req.body.leaseEnd || tenant.leaseEnd;
      tenant.rentAmount = req.body.rentAmount || tenant.rentAmount;
      tenant.securityDeposit = req.body.securityDeposit || tenant.securityDeposit;
      
      if (req.body.emergencyContact) {
        tenant.emergencyContact = {
          ...tenant.emergencyContact,
          ...req.body.emergencyContact,
        };
      }
      
      if (req.body.documents) {
        tenant.documents = req.body.documents;
      }
      
      if (req.body.accessCards) {
        tenant.accessCards = req.body.accessCards;
      }
      
      tenant.isActive = req.body.isActive !== undefined ? req.body.isActive : tenant.isActive;
      tenant.moveOutDate = req.body.moveOutDate || tenant.moveOutDate;
      tenant.notes = req.body.notes || tenant.notes;

      const updatedTenant = await tenant.save();
      res.json(updatedTenant);
    } else {
      res.status(404).json({ message: 'Tenant not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete tenant
// @route   DELETE /api/tenants/:id
// @access  Private/Admin
const deleteTenant = async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.params.id);

    if (tenant) {
      // Update property unit
      const property = await Property.findById(tenant.property);
      if (property) {
        const unit = property.units.find((u) => u.unitNumber === tenant.unit);
        if (unit) {
          unit.isOccupied = false;
          unit.currentTenant = null;
          await property.save();
        }
      }

      // Deactivate access cards
      await AccessControl.updateMany(
        { tenant: tenant._id, isActive: true },
        { isActive: false, deactivationDate: Date.now() }
      );

      await tenant.remove();
      res.json({ message: 'Tenant removed' });
    } else {
      res.status(404).json({ message: 'Tenant not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get tenant by user ID
// @route   GET /api/tenants/user/:userId
// @access  Private
const getTenantByUserId = async (req, res) => {
  try {
    const tenant = await Tenant.findOne({ user: req.params.userId })
      .populate('user', 'name email phone')
      .populate('property', 'name address');

    if (tenant) {
      res.json(tenant);
    } else {
      res.status(404).json({ message: 'Tenant not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Deactivate tenant (move out)
// @route   PUT /api/tenants/:id/moveout
// @access  Private/Admin/Manager
const tenantMoveOut = async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.params.id);

    if (tenant) {
      // Update tenant status
      tenant.isActive = false;
      tenant.moveOutDate = req.body.moveOutDate || Date.now();
      tenant.notes = req.body.notes 
        ? `${tenant.notes || ''}\n\nMove out notes: ${req.body.notes}`
        : tenant.notes;

      // Update property unit
      const property = await Property.findById(tenant.property);
      if (property) {
        const unit = property.units.find((u) => u.unitNumber === tenant.unit);
        if (unit) {
          unit.isOccupied = false;
          unit.currentTenant = null;
          await property.save();
        }
      }

      // Deactivate access cards
      await AccessControl.updateMany(
        { tenant: tenant._id, isActive: true },
        { isActive: false, deactivationDate: Date.now() }
      );

      const updatedTenant = await tenant.save();
      res.json(updatedTenant);
    } else {
      res.status(404).json({ message: 'Tenant not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  createTenant,
  getTenants,
  getTenantById,
  updateTenant,
  deleteTenant,
  getTenantByUserId,
  tenantMoveOut,
};