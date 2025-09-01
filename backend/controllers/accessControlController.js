const AccessControl = require('../models/accessControlModel');
const Tenant = require('../models/tenantModel');
const Property = require('../models/propertyModel');

// @desc    Create a new access credential
// @route   POST /api/access
// @access  Private/Admin/Manager
const createAccessCredential = async (req, res) => {
  try {
    const {
      tenantId,
      propertyId,
      accessType,
      accessIdentifier,
      expiryDate,
      notes,
    } = req.body;

    // Verify tenant exists
    const tenant = await Tenant.findById(tenantId);
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    // Verify property exists
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Check if access identifier is already in use
    const existingCredential = await AccessControl.findOne({
      accessIdentifier,
      isActive: true,
    });

    if (existingCredential) {
      return res.status(400).json({
        message: 'Access identifier is already in use by another active credential',
      });
    }

    // Create access credential
    const accessCredential = await AccessControl.create({
      tenant: tenantId,
      property: propertyId,
      accessType,
      accessIdentifier,
      expiryDate,
      issuedBy: req.user._id,
      notes,
    });

    // Update tenant's access cards if it's a card
    if (accessType === 'card') {
      tenant.accessCards.push({
        cardId: accessIdentifier,
        isActive: true,
        issueDate: Date.now(),
      });
      await tenant.save();
    }

    res.status(201).json(accessCredential);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all access credentials
// @route   GET /api/access
// @access  Private/Admin/Manager
const getAccessCredentials = async (req, res) => {
  try {
    const accessCredentials = await AccessControl.find({})
      .populate('tenant', 'user')
      .populate({
        path: 'tenant',
        populate: {
          path: 'user',
          select: 'name email phone',
        },
      })
      .populate('property', 'name address')
      .populate('issuedBy', 'name')
      .sort({ issueDate: -1 });

    res.json(accessCredentials);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get access credential by ID
// @route   GET /api/access/:id
// @access  Private/Admin/Manager
const getAccessCredentialById = async (req, res) => {
  try {
    const accessCredential = await AccessControl.findById(req.params.id)
      .populate('tenant', 'user')
      .populate({
        path: 'tenant',
        populate: {
          path: 'user',
          select: 'name email phone',
        },
      })
      .populate('property', 'name address')
      .populate('issuedBy', 'name');

    if (accessCredential) {
      res.json(accessCredential);
    } else {
      res.status(404).json({ message: 'Access credential not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update access credential
// @route   PUT /api/access/:id
// @access  Private/Admin/Manager
const updateAccessCredential = async (req, res) => {
  try {
    const accessCredential = await AccessControl.findById(req.params.id);

    if (accessCredential) {
      // If access identifier is changing, check if new one is already in use
      if (
        req.body.accessIdentifier &&
        req.body.accessIdentifier !== accessCredential.accessIdentifier
      ) {
        const existingCredential = await AccessControl.findOne({
          accessIdentifier: req.body.accessIdentifier,
          isActive: true,
          _id: { $ne: req.params.id },
        });

        if (existingCredential) {
          return res.status(400).json({
            message: 'Access identifier is already in use by another active credential',
          });
        }

        // Update tenant's access card if it's a card
        if (accessCredential.accessType === 'card') {
          const tenant = await Tenant.findById(accessCredential.tenant);
          if (tenant) {
            const cardIndex = tenant.accessCards.findIndex(
              (card) => card.cardId === accessCredential.accessIdentifier
            );
            
            if (cardIndex !== -1) {
              tenant.accessCards[cardIndex].cardId = req.body.accessIdentifier;
              await tenant.save();
            }
          }
        }
      }

      // Update access credential fields
      accessCredential.accessType = req.body.accessType || accessCredential.accessType;
      accessCredential.accessIdentifier = req.body.accessIdentifier || accessCredential.accessIdentifier;
      accessCredential.isActive = req.body.isActive !== undefined ? req.body.isActive : accessCredential.isActive;
      accessCredential.expiryDate = req.body.expiryDate || accessCredential.expiryDate;
      accessCredential.notes = req.body.notes || accessCredential.notes;

      // If deactivating, set deactivation date
      if (accessCredential.isActive === false && !accessCredential.deactivationDate) {
        accessCredential.deactivationDate = Date.now();
        
        // Update tenant's access card if it's a card
        if (accessCredential.accessType === 'card') {
          const tenant = await Tenant.findById(accessCredential.tenant);
          if (tenant) {
            const cardIndex = tenant.accessCards.findIndex(
              (card) => card.cardId === accessCredential.accessIdentifier
            );
            
            if (cardIndex !== -1) {
              tenant.accessCards[cardIndex].isActive = false;
              tenant.accessCards[cardIndex].deactivationDate = Date.now();
              await tenant.save();
            }
          }
        }
      }

      const updatedAccessCredential = await accessCredential.save();
      res.json(updatedAccessCredential);
    } else {
      res.status(404).json({ message: 'Access credential not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete access credential
// @route   DELETE /api/access/:id
// @access  Private/Admin/Manager
const deleteAccessCredential = async (req, res) => {
  try {
    const accessCredential = await AccessControl.findById(req.params.id);

    if (accessCredential) {
      // Update tenant's access card if it's a card
      if (accessCredential.accessType === 'card') {
        const tenant = await Tenant.findById(accessCredential.tenant);
        if (tenant) {
          tenant.accessCards = tenant.accessCards.filter(
            (card) => card.cardId !== accessCredential.accessIdentifier
          );
          await tenant.save();
        }
      }

      await accessCredential.remove();
      res.json({ message: 'Access credential removed' });
    } else {
      res.status(404).json({ message: 'Access credential not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get tenant access credentials
// @route   GET /api/access/tenant/:tenantId
// @access  Private
const getTenantAccessCredentials = async (req, res) => {
  try {
    const accessCredentials = await AccessControl.find({
      tenant: req.params.tenantId,
    })
      .populate('property', 'name address')
      .populate('issuedBy', 'name')
      .sort({ issueDate: -1 });

    res.json(accessCredentials);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get property access credentials
// @route   GET /api/access/property/:propertyId
// @access  Private/Admin/Manager
const getPropertyAccessCredentials = async (req, res) => {
  try {
    const accessCredentials = await AccessControl.find({
      property: req.params.propertyId,
    })
      .populate('tenant', 'user')
      .populate({
        path: 'tenant',
        populate: {
          path: 'user',
          select: 'name email phone',
        },
      })
      .populate('issuedBy', 'name')
      .sort({ issueDate: -1 });

    res.json(accessCredentials);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Deactivate all tenant access credentials
// @route   PUT /api/access/deactivate-tenant/:tenantId
// @access  Private/Admin/Manager
const deactivateTenantAccess = async (req, res) => {
  try {
    const { tenantId } = req.params;

    // Verify tenant exists
    const tenant = await Tenant.findById(tenantId);
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    // Deactivate all access credentials
    await AccessControl.updateMany(
      { tenant: tenantId, isActive: true },
      { isActive: false, deactivationDate: Date.now() }
    );

    // Deactivate all tenant access cards
    tenant.accessCards.forEach((card) => {
      if (card.isActive) {
        card.isActive = false;
        card.deactivationDate = Date.now();
      }
    });
    await tenant.save();

    res.json({ message: 'All tenant access credentials deactivated successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Log access event
// @route   POST /api/access/log
// @access  Private
const logAccessEvent = async (req, res) => {
  try {
    const { accessIdentifier, action, location, success } = req.body;

    // Find access credential
    const accessCredential = await AccessControl.findOne({
      accessIdentifier,
    });

    if (!accessCredential) {
      return res.status(404).json({ message: 'Access credential not found' });
    }

    // Add log entry
    accessCredential.accessLog.push({
      timestamp: Date.now(),
      action,
      location,
      success,
    });

    // Update last used timestamp
    accessCredential.lastUsed = Date.now();

    await accessCredential.save();

    res.status(201).json({
      message: 'Access event logged successfully',
      success: accessCredential.isActive && success,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Verify access credential
// @route   POST /api/access/verify
// @access  Public
const verifyAccessCredential = async (req, res) => {
  try {
    const { accessIdentifier, location } = req.body;

    // Find access credential
    const accessCredential = await AccessControl.findOne({
      accessIdentifier,
    }).populate('tenant', 'isActive');

    // Check if credential exists and is active
    if (!accessCredential) {
      // Log failed attempt
      return res.status(200).json({
        valid: false,
        message: 'Access credential not found',
      });
    }

    const isValid =
      accessCredential.isActive &&
      accessCredential.tenant.isActive &&
      new Date() < new Date(accessCredential.expiryDate);

    // Add log entry
    accessCredential.accessLog.push({
      timestamp: Date.now(),
      action: 'verify',
      location: location || 'unknown',
      success: isValid,
    });

    // Update last used timestamp
    accessCredential.lastUsed = Date.now();

    await accessCredential.save();

    if (isValid) {
      res.status(200).json({
        valid: true,
        message: 'Access credential is valid',
        tenantId: accessCredential.tenant._id,
        propertyId: accessCredential.property,
      });
    } else {
      res.status(200).json({
        valid: false,
        message: 'Access credential is invalid or expired',
      });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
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
};