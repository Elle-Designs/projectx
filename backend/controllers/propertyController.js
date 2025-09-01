const Property = require('../models/propertyModel');
const Tenant = require('../models/tenantModel');

// @desc    Create a new property
// @route   POST /api/properties
// @access  Private/Admin/Manager
const createProperty = async (req, res) => {
  try {
    const { name, address, type, units, amenities, manager } = req.body;

    const property = await Property.create({
      name,
      address,
      type,
      units: units || [],
      amenities: amenities || [],
      manager,
    });

    res.status(201).json(property);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all properties
// @route   GET /api/properties
// @access  Private/Admin/Manager
const getProperties = async (req, res) => {
  try {
    const properties = await Property.find({}).populate('manager', 'name email phone');
    res.json(properties);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get property by ID
// @route   GET /api/properties/:id
// @access  Private/Admin/Manager
const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).populate(
      'manager',
      'name email phone'
    );

    if (property) {
      // Get tenants for this property
      const tenants = await Tenant.find({ property: property._id, isActive: true })
        .populate('user', 'name email phone')
        .select('unit leaseStart leaseEnd rentAmount');

      // Add tenant info to each unit
      const unitsWithTenants = property.units.map((unit) => {
        const tenant = tenants.find((t) => t.unit === unit.unitNumber);
        return {
          ...unit.toObject(),
          tenantInfo: tenant || null,
        };
      });

      const propertyWithTenants = {
        ...property.toObject(),
        units: unitsWithTenants,
        tenants,
      };

      res.json(propertyWithTenants);
    } else {
      res.status(404).json({ message: 'Property not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update property
// @route   PUT /api/properties/:id
// @access  Private/Admin/Manager
const updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (property) {
      property.name = req.body.name || property.name;
      
      if (req.body.address) {
        property.address = {
          ...property.address,
          ...req.body.address,
        };
      }
      
      property.type = req.body.type || property.type;
      
      if (req.body.units) {
        // Preserve tenant information when updating units
        const updatedUnits = req.body.units.map((newUnit) => {
          const existingUnit = property.units.find(
            (u) => u.unitNumber === newUnit.unitNumber
          );
          
          if (existingUnit) {
            return {
              ...newUnit,
              isOccupied: existingUnit.isOccupied,
              currentTenant: existingUnit.currentTenant,
            };
          }
          
          return newUnit;
        });
        
        property.units = updatedUnits;
      }
      
      property.amenities = req.body.amenities || property.amenities;
      property.manager = req.body.manager || property.manager;
      property.isActive = req.body.isActive !== undefined ? req.body.isActive : property.isActive;

      const updatedProperty = await property.save();
      res.json(updatedProperty);
    } else {
      res.status(404).json({ message: 'Property not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete property
// @route   DELETE /api/properties/:id
// @access  Private/Admin
const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    // Check if property has active tenants
    const activeTenants = await Tenant.find({
      property: property._id,
      isActive: true,
    });

    if (activeTenants.length > 0) {
      return res.status(400).json({
        message: 'Cannot delete property with active tenants. Please move out all tenants first.',
      });
    }

    if (property) {
      await property.remove();
      res.json({ message: 'Property removed' });
    } else {
      res.status(404).json({ message: 'Property not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Add unit to property
// @route   POST /api/properties/:id/units
// @access  Private/Admin/Manager
const addPropertyUnit = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (property) {
      const { unitNumber, bedrooms, bathrooms, squareFeet, rentAmount, features, images } = req.body;

      // Check if unit already exists
      const unitExists = property.units.find((u) => u.unitNumber === unitNumber);
      if (unitExists) {
        return res.status(400).json({ message: 'Unit already exists in this property' });
      }

      // Add new unit
      property.units.push({
        unitNumber,
        bedrooms,
        bathrooms,
        squareFeet,
        rentAmount,
        features: features || [],
        images: images || [],
        isOccupied: false,
      });

      const updatedProperty = await property.save();
      res.status(201).json(updatedProperty);
    } else {
      res.status(404).json({ message: 'Property not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update property unit
// @route   PUT /api/properties/:id/units/:unitNumber
// @access  Private/Admin/Manager
const updatePropertyUnit = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (property) {
      const unitIndex = property.units.findIndex(
        (u) => u.unitNumber === req.params.unitNumber
      );

      if (unitIndex === -1) {
        return res.status(404).json({ message: 'Unit not found' });
      }

      // Update unit fields but preserve tenant information
      const { bedrooms, bathrooms, squareFeet, rentAmount, features, images } = req.body;
      
      property.units[unitIndex] = {
        ...property.units[unitIndex].toObject(),
        bedrooms: bedrooms || property.units[unitIndex].bedrooms,
        bathrooms: bathrooms || property.units[unitIndex].bathrooms,
        squareFeet: squareFeet || property.units[unitIndex].squareFeet,
        rentAmount: rentAmount || property.units[unitIndex].rentAmount,
        features: features || property.units[unitIndex].features,
        images: images || property.units[unitIndex].images,
      };

      const updatedProperty = await property.save();
      res.json(updatedProperty);
    } else {
      res.status(404).json({ message: 'Property not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Remove property unit
// @route   DELETE /api/properties/:id/units/:unitNumber
// @access  Private/Admin/Manager
const removePropertyUnit = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (property) {
      const unitIndex = property.units.findIndex(
        (u) => u.unitNumber === req.params.unitNumber
      );

      if (unitIndex === -1) {
        return res.status(404).json({ message: 'Unit not found' });
      }

      // Check if unit has active tenant
      if (property.units[unitIndex].isOccupied) {
        return res.status(400).json({
          message: 'Cannot remove unit with active tenant. Please move out tenant first.',
        });
      }

      // Remove unit
      property.units.splice(unitIndex, 1);
      const updatedProperty = await property.save();
      res.json(updatedProperty);
    } else {
      res.status(404).json({ message: 'Property not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get available units
// @route   GET /api/properties/available-units
// @access  Private/Admin/Manager
const getAvailableUnits = async (req, res) => {
  try {
    const properties = await Property.find({ isActive: true });
    
    const availableUnits = [];
    
    properties.forEach((property) => {
      property.units.forEach((unit) => {
        if (!unit.isOccupied) {
          availableUnits.push({
            propertyId: property._id,
            propertyName: property.name,
            propertyAddress: property.address,
            unitNumber: unit.unitNumber,
            bedrooms: unit.bedrooms,
            bathrooms: unit.bathrooms,
            squareFeet: unit.squareFeet,
            rentAmount: unit.rentAmount,
            features: unit.features,
          });
        }
      });
    });
    
    res.json(availableUnits);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  createProperty,
  getProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
  addPropertyUnit,
  updatePropertyUnit,
  removePropertyUnit,
  getAvailableUnits,
};