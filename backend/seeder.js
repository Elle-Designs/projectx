const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const colors = require('colors');

// Load models
const User = require('./models/userModel');
const Property = require('./models/propertyModel');
const Tenant = require('./models/tenantModel');
const Payment = require('./models/paymentModel');
const Expense = require('./models/expenseModel');
const AccessControl = require('./models/accessControlModel');

// Load env vars
dotenv.config();

// Connect to DB
mongoose.connect(process.env.MONGO_URI);

// Sample data
const users = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: bcrypt.hashSync('123456', 10),
    phone: '254712345678',
    role: 'admin',
  },
  {
    name: 'Manager User',
    email: 'manager@example.com',
    password: bcrypt.hashSync('123456', 10),
    phone: '254723456789',
    role: 'manager',
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: bcrypt.hashSync('123456', 10),
    phone: '254734567890',
    role: 'tenant',
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: bcrypt.hashSync('123456', 10),
    phone: '254745678901',
    role: 'tenant',
  },
  {
    name: 'Michael Johnson',
    email: 'michael@example.com',
    password: bcrypt.hashSync('123456', 10),
    phone: '254756789012',
    role: 'tenant',
  },
];

const properties = [
  {
    name: 'Sunshine Apartments',
    address: {
      street: '123 Main St',
      city: 'Nairobi',
      state: 'Nairobi',
      zipCode: '00100',
      country: 'Kenya',
    },
    type: 'apartment',
    units: [
      {
        unitNumber: 'A1',
        bedrooms: 2,
        bathrooms: 1,
        squareFeet: 800,
        rentAmount: 1200,
        isOccupied: false,
        features: ['balcony', 'air conditioning'],
        images: [],
      },
      {
        unitNumber: 'A2',
        bedrooms: 2,
        bathrooms: 1,
        squareFeet: 800,
        rentAmount: 1200,
        isOccupied: false,
        features: ['balcony', 'air conditioning'],
        images: [],
      },
      {
        unitNumber: 'B1',
        bedrooms: 3,
        bathrooms: 2,
        squareFeet: 1200,
        rentAmount: 1800,
        isOccupied: false,
        features: ['balcony', 'air conditioning', 'walk-in closet'],
        images: [],
      },
    ],
    amenities: ['swimming pool', 'gym', 'security'],
  },
  {
    name: 'Green Valley Homes',
    address: {
      street: '456 Park Ave',
      city: 'Nairobi',
      state: 'Nairobi',
      zipCode: '00200',
      country: 'Kenya',
    },
    type: 'house',
    units: [
      {
        unitNumber: 'H1',
        bedrooms: 3,
        bathrooms: 2,
        squareFeet: 1500,
        rentAmount: 2000,
        isOccupied: false,
        features: ['garden', 'garage', 'fireplace'],
        images: [],
      },
      {
        unitNumber: 'H2',
        bedrooms: 3,
        bathrooms: 2,
        squareFeet: 1500,
        rentAmount: 2000,
        isOccupied: false,
        features: ['garden', 'garage', 'fireplace'],
        images: [],
      },
    ],
    amenities: ['playground', 'security', 'parking'],
  },
];

// Import data
const importData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Property.deleteMany();
    await Tenant.deleteMany();
    await Payment.deleteMany();
    await Expense.deleteMany();
    await AccessControl.deleteMany();

    // Insert users
    const createdUsers = await User.insertMany(users);
    const adminUser = createdUsers[0]._id;
    const managerUser = createdUsers[1]._id;
    const tenant1 = createdUsers[2]._id;
    const tenant2 = createdUsers[3]._id;
    const tenant3 = createdUsers[4]._id;

    // Insert properties with manager
    const propertiesWithManager = properties.map(property => {
      return { ...property, manager: managerUser };
    });

    const createdProperties = await Property.insertMany(propertiesWithManager);
    const property1 = createdProperties[0]._id;
    const property2 = createdProperties[1]._id;

    // Update units to be occupied
    const property1Update = await Property.findById(property1);
    property1Update.units[0].isOccupied = true;
    property1Update.units[2].isOccupied = true;
    await property1Update.save();

    const property2Update = await Property.findById(property2);
    property2Update.units[0].isOccupied = true;
    await property2Update.save();

    // Create tenants
    const tenants = [
      {
        user: tenant1,
        property: property1,
        unit: 'A1',
        leaseStart: new Date('2023-01-01'),
        leaseEnd: new Date('2024-01-01'),
        rentAmount: 1200,
        securityDeposit: 1200,
        emergencyContact: {
          name: 'Emergency Contact 1',
          relationship: 'Parent',
          phone: '254712345678',
          email: 'emergency1@example.com',
        },
        documents: [
          {
            name: 'Lease Agreement',
            url: 'https://example.com/lease1.pdf',
            type: 'lease',
            uploadDate: new Date(),
          },
        ],
        accessCards: [
          {
            cardId: 'CARD001',
            isActive: true,
            issueDate: new Date(),
          },
        ],
      },
      {
        user: tenant2,
        property: property1,
        unit: 'B1',
        leaseStart: new Date('2023-02-01'),
        leaseEnd: new Date('2024-02-01'),
        rentAmount: 1800,
        securityDeposit: 1800,
        emergencyContact: {
          name: 'Emergency Contact 2',
          relationship: 'Spouse',
          phone: '254723456789',
          email: 'emergency2@example.com',
        },
        documents: [
          {
            name: 'Lease Agreement',
            url: 'https://example.com/lease2.pdf',
            type: 'lease',
            uploadDate: new Date(),
          },
        ],
        accessCards: [
          {
            cardId: 'CARD002',
            isActive: true,
            issueDate: new Date(),
          },
        ],
      },
      {
        user: tenant3,
        property: property2,
        unit: 'H1',
        leaseStart: new Date('2023-03-01'),
        leaseEnd: new Date('2024-03-01'),
        rentAmount: 2000,
        securityDeposit: 2000,
        emergencyContact: {
          name: 'Emergency Contact 3',
          relationship: 'Sibling',
          phone: '254734567890',
          email: 'emergency3@example.com',
        },
        documents: [
          {
            name: 'Lease Agreement',
            url: 'https://example.com/lease3.pdf',
            type: 'lease',
            uploadDate: new Date(),
          },
        ],
        accessCards: [
          {
            cardId: 'CARD003',
            isActive: true,
            issueDate: new Date(),
          },
        ],
      },
    ];

    const createdTenants = await Tenant.insertMany(tenants);
    const tenant1Id = createdTenants[0]._id;
    const tenant2Id = createdTenants[1]._id;
    const tenant3Id = createdTenants[2]._id;

    // Create payments
    const payments = [
      {
        tenant: tenant1Id,
        property: property1,
        unit: 'A1',
        amount: 1200,
        paymentType: 'rent',
        paymentMethod: 'mpesa',
        paymentDate: new Date('2023-01-05'),
        status: 'completed',
        mpesaDetails: {
          transactionId: 'MPESA123456',
          phoneNumber: '254712345678',
          receiptNumber: 'RCP123456',
          transactionDate: new Date('2023-01-05'),
          resultCode: '0',
          resultDesc: 'Success',
        },
        notes: 'January rent',
        issuedBy: adminUser,
      },
      {
        tenant: tenant1Id,
        property: property1,
        unit: 'A1',
        amount: 1200,
        paymentType: 'rent',
        paymentMethod: 'mpesa',
        paymentDate: new Date('2023-02-05'),
        status: 'completed',
        mpesaDetails: {
          transactionId: 'MPESA123457',
          phoneNumber: '254712345678',
          receiptNumber: 'RCP123457',
          transactionDate: new Date('2023-02-05'),
          resultCode: '0',
          resultDesc: 'Success',
        },
        notes: 'February rent',
        issuedBy: adminUser,
      },
      {
        tenant: tenant2Id,
        property: property1,
        unit: 'B1',
        amount: 1800,
        paymentType: 'rent',
        paymentMethod: 'bank',
        paymentDate: new Date('2023-02-03'),
        status: 'completed',
        notes: 'February rent',
        issuedBy: adminUser,
      },
      {
        tenant: tenant3Id,
        property: property2,
        unit: 'H1',
        amount: 2000,
        paymentType: 'rent',
        paymentMethod: 'cash',
        paymentDate: new Date('2023-03-02'),
        status: 'completed',
        notes: 'March rent',
        issuedBy: managerUser,
      },
    ];

    await Payment.insertMany(payments);

    // Create expenses
    const expenses = [
      {
        property: property1,
        category: 'maintenance',
        amount: 500,
        vendor: {
          name: 'Maintenance Co.',
          contact: '254712345678',
          email: 'maintenance@example.com',
        },
        description: 'Plumbing repairs',
        expenseDate: new Date('2023-01-15'),
        paymentMethod: 'cash',
        createdBy: adminUser,
      },
      {
        property: property1,
        category: 'utilities',
        amount: 300,
        vendor: {
          name: 'Water Company',
          contact: '254723456789',
          email: 'water@example.com',
        },
        description: 'Water bill',
        expenseDate: new Date('2023-01-20'),
        paymentMethod: 'bank_transfer',
        isRecurring: true,
        recurringDetails: {
          frequency: 'monthly',
          nextDueDate: new Date('2023-02-20'),
        },
        createdBy: adminUser,
      },
      {
        property: property2,
        category: 'repairs',
        amount: 800,
        vendor: {
          name: 'Repair Services',
          contact: '254734567890',
          email: 'repairs@example.com',
        },
        description: 'Roof repair',
        expenseDate: new Date('2023-02-10'),
        paymentMethod: 'check',
        createdBy: managerUser,
      },
    ];

    await Expense.insertMany(expenses);

    // Create access control records
    const accessControls = [
      {
        tenant: tenant1Id,
        property: property1,
        accessType: 'card',
        accessIdentifier: 'CARD001',
        isActive: true,
        issueDate: new Date('2023-01-01'),
        expiryDate: new Date('2024-01-01'),
        issuedBy: adminUser,
        accessLog: [
          {
            timestamp: new Date('2023-01-05T08:30:00'),
            action: 'entry',
            location: 'Main Gate',
            success: true,
          },
          {
            timestamp: new Date('2023-01-05T17:45:00'),
            action: 'exit',
            location: 'Main Gate',
            success: true,
          },
        ],
      },
      {
        tenant: tenant2Id,
        property: property1,
        accessType: 'card',
        accessIdentifier: 'CARD002',
        isActive: true,
        issueDate: new Date('2023-02-01'),
        expiryDate: new Date('2024-02-01'),
        issuedBy: adminUser,
      },
      {
        tenant: tenant3Id,
        property: property2,
        accessType: 'key',
        accessIdentifier: 'KEY001',
        isActive: true,
        issueDate: new Date('2023-03-01'),
        expiryDate: new Date('2024-03-01'),
        issuedBy: managerUser,
      },
    ];

    await AccessControl.insertMany(accessControls);

    console.log('Data Imported!'.green.inverse);
    process.exit();
  } catch (error) {
    console.error(`${error}`.red.inverse);
    process.exit(1);
  }
};

// Destroy data
const destroyData = async () => {
  try {
    await User.deleteMany();
    await Property.deleteMany();
    await Tenant.deleteMany();
    await Payment.deleteMany();
    await Expense.deleteMany();
    await AccessControl.deleteMany();

    console.log('Data Destroyed!'.red.inverse);
    process.exit();
  } catch (error) {
    console.error(`${error}`.red.inverse);
    process.exit(1);
  }
};

// Check command line args
if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}