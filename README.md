# Bethany Homes Rental Management System

A comprehensive property management application for managing rental properties, tenants, payments, expenses, and access control.

## Features

### Property Management
- Add, edit, and delete properties
- Manage units within properties
- Track occupancy status
- Store property details and amenities

### Tenant Management
- Register and manage tenants
- Track lease agreements
- Store tenant documents
- Handle move-in and move-out processes

### Payment Processing
- Track rent payments and other fees
- M-Pesa integration for mobile payments
- Generate payment receipts
- Payment history and reporting

### Expense Tracking
- Record and categorize property expenses
- Track recurring expenses
- Generate expense reports
- Financial analytics

### Access Control
- Manage access cards and keys
- Track access events
- Deactivate access for former tenants
- QR code generation for contactless access

### Reporting & Analytics
- Financial reports (income vs. expenses)
- Occupancy rates
- Payment collection statistics
- Expense categorization

### Tenant Portal
- View lease information
- Make payments via M-Pesa
- Access payment history
- Manage access cards
- View important documents

## Tech Stack

### Backend
- Node.js with Express
- MongoDB with Mongoose ODM
- JWT Authentication
- RESTful API architecture

### Frontend
- React.js
- Redux with Redux Toolkit
- React Bootstrap for UI components
- Chart.js for data visualization
- Formik & Yup for form validation

### Integrations
- M-Pesa API for mobile payments
- Email notifications (configurable)

## Installation & Setup

### Prerequisites
- Node.js (v14+)
- MongoDB
- M-Pesa API credentials (for payment functionality)

### Backend Setup
1. Navigate to the backend directory:
   ```
   cd bethany-homes/backend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Create a `.env` file with the following variables:
   ```
   NODE_ENV=development
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/bethany_homes
   JWT_SECRET=your_jwt_secret
   MPESA_CONSUMER_KEY=your_mpesa_consumer_key
   MPESA_CONSUMER_SECRET=your_mpesa_consumer_secret
   MPESA_PASSKEY=your_mpesa_passkey
   MPESA_SHORTCODE=your_mpesa_shortcode
   MPESA_CALLBACK_URL=your_callback_url
   ```

4. Start the backend server:
   ```
   npm run dev
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```
   cd bethany-homes/frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Create a `.env` file with:
   ```
   REACT_APP_API_URL=http://localhost:5000
   ```

4. Start the frontend development server:
   ```
   npm start
   ```

## Usage

### Admin/Manager Access
- Login with admin credentials
- Access the dashboard to view property statistics
- Manage properties, tenants, payments, and expenses
- Generate reports and analytics

### Tenant Access
- Login with tenant credentials
- View lease information and payment history
- Make payments via M-Pesa
- View access card information

## License
This project is licensed under the MIT License.

## Acknowledgements
- NinjaTech AI for project development
- M-Pesa for payment integration