import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Row, Col, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  FaBuilding,
  FaUsers,
  FaMoneyBillWave,
  FaFileInvoiceDollar,
  FaKey,
  FaExclamationTriangle,
} from 'react-icons/fa';
import { Bar, Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import Loader from '../../components/layout/Loader';
import Message from '../../components/layout/Message';
import { getProperties } from '../../redux/slices/propertySlice';
import { getTenants } from '../../redux/slices/tenantSlice';
import { getPayments, getPaymentStatistics } from '../../redux/slices/paymentSlice';
import { getExpenses, getExpenseStatistics } from '../../redux/slices/expenseSlice';
import { getAccessCredentials } from '../../redux/slices/accessSlice';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const DashboardScreen = () => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const { properties, loading: propertiesLoading } = useSelector((state) => state.property);
  const { tenants, loading: tenantsLoading } = useSelector((state) => state.tenant);
  const { payments, statistics: paymentStats, loading: paymentsLoading } = useSelector(
    (state) => state.payment
  );
  const { expenses, statistics: expenseStats, loading: expensesLoading } = useSelector(
    (state) => state.expense
  );
  const { accessCredentials, loading: accessLoading } = useSelector(
    (state) => state.access
  );

  const [paymentData, setPaymentData] = useState(null);
  const [expenseData, setExpenseData] = useState(null);
  const [occupancyData, setOccupancyData] = useState(null);
  const [revenueData, setRevenueData] = useState(null);

  useEffect(() => {
    if (userInfo) {
      dispatch(getProperties());
      dispatch(getTenants());
      dispatch(getPayments());
      dispatch(getExpenses());
      dispatch(getAccessCredentials());

      // Get statistics with date range for current year
      const startDate = new Date(new Date().getFullYear(), 0, 1).toISOString();
      const endDate = new Date().toISOString();
      dispatch(getPaymentStatistics({ startDate, endDate }));
      dispatch(getExpenseStatistics({ startDate, endDate }));
    }
  }, [dispatch, userInfo]);

  // Prepare chart data when statistics are loaded
  useEffect(() => {
    if (paymentStats && expenseStats) {
      // Payment method distribution chart
      if (paymentStats.paymentsByMethod) {
        const methodLabels = Object.keys(paymentStats.paymentsByMethod);
        const methodData = methodLabels.map(
          (method) => paymentStats.paymentsByMethod[method].amount
        );

        setPaymentData({
          labels: methodLabels.map((method) => method.charAt(0).toUpperCase() + method.slice(1)),
          datasets: [
            {
              label: 'Payment Methods',
              data: methodData,
              backgroundColor: [
                'rgba(52, 152, 219, 0.6)',
                'rgba(46, 204, 113, 0.6)',
                'rgba(231, 76, 60, 0.6)',
                'rgba(241, 196, 15, 0.6)',
              ],
              borderColor: [
                'rgba(52, 152, 219, 1)',
                'rgba(46, 204, 113, 1)',
                'rgba(231, 76, 60, 1)',
                'rgba(241, 196, 15, 1)',
              ],
              borderWidth: 1,
            },
          ],
        });
      }

      // Expense category distribution chart
      if (expenseStats.expensesByCategory) {
        const categoryLabels = Object.keys(expenseStats.expensesByCategory);
        const categoryData = categoryLabels.map(
          (category) => expenseStats.expensesByCategory[category].amount
        );

        setExpenseData({
          labels: categoryLabels.map(
            (category) => category.charAt(0).toUpperCase() + category.slice(1)
          ),
          datasets: [
            {
              label: 'Expense Categories',
              data: categoryData,
              backgroundColor: [
                'rgba(52, 152, 219, 0.6)',
                'rgba(46, 204, 113, 0.6)',
                'rgba(231, 76, 60, 0.6)',
                'rgba(241, 196, 15, 0.6)',
                'rgba(155, 89, 182, 0.6)',
                'rgba(52, 73, 94, 0.6)',
                'rgba(230, 126, 34, 0.6)',
              ],
              borderColor: [
                'rgba(52, 152, 219, 1)',
                'rgba(46, 204, 113, 1)',
                'rgba(231, 76, 60, 1)',
                'rgba(241, 196, 15, 1)',
                'rgba(155, 89, 182, 1)',
                'rgba(52, 73, 94, 1)',
                'rgba(230, 126, 34, 1)',
              ],
              borderWidth: 1,
            },
          ],
        });
      }

      // Monthly revenue vs expenses chart
      if (
        expenseStats.expensesByMonth &&
        paymentStats.paymentsByMonth
      ) {
        const months = [
          'Jan',
          'Feb',
          'Mar',
          'Apr',
          'May',
          'Jun',
          'Jul',
          'Aug',
          'Sep',
          'Oct',
          'Nov',
          'Dec',
        ];
        const currentYear = new Date().getFullYear();
        const labels = months.map((month, index) => `${month} ${currentYear}`);

        // Prepare data arrays with zeros for all months
        const revenueByMonth = Array(12).fill(0);
        const expensesByMonth = Array(12).fill(0);

        // Fill in actual data where available
        if (paymentStats.paymentsByMonth) {
          Object.entries(paymentStats.paymentsByMonth).forEach(([monthKey, data]) => {
            const monthIndex = parseInt(monthKey.split('-')[1]) - 1; // Month format is YYYY-MM
            if (monthIndex >= 0 && monthIndex < 12) {
              revenueByMonth[monthIndex] = data.amount;
            }
          });
        }

        if (expenseStats.expensesByMonth) {
          Object.entries(expenseStats.expensesByMonth).forEach(([monthKey, data]) => {
            const monthIndex = parseInt(monthKey.split('-')[1]) - 1; // Month format is YYYY-MM
            if (monthIndex >= 0 && monthIndex < 12) {
              expensesByMonth[monthIndex] = data.amount;
            }
          });
        }

        setRevenueData({
          labels,
          datasets: [
            {
              label: 'Revenue',
              data: revenueByMonth,
              borderColor: 'rgba(46, 204, 113, 1)',
              backgroundColor: 'rgba(46, 204, 113, 0.2)',
              fill: true,
              tension: 0.4,
            },
            {
              label: 'Expenses',
              data: expensesByMonth,
              borderColor: 'rgba(231, 76, 60, 1)',
              backgroundColor: 'rgba(231, 76, 60, 0.2)',
              fill: true,
              tension: 0.4,
            },
          ],
        });
      }
    }

    // Occupancy rate chart
    if (properties && properties.length > 0) {
      const occupiedUnits = properties.reduce((total, property) => {
        return (
          total +
          property.units.filter((unit) => unit.isOccupied).length
        );
      }, 0);

      const totalUnits = properties.reduce((total, property) => {
        return total + property.units.length;
      }, 0);

      const vacantUnits = totalUnits - occupiedUnits;
      const occupancyRate = totalUnits > 0 ? (occupiedUnits / totalUnits) * 100 : 0;

      setOccupancyData({
        labels: ['Occupied', 'Vacant'],
        datasets: [
          {
            data: [occupiedUnits, vacantUnits],
            backgroundColor: ['rgba(46, 204, 113, 0.6)', 'rgba(231, 76, 60, 0.6)'],
            borderColor: ['rgba(46, 204, 113, 1)', 'rgba(231, 76, 60, 1)'],
            borderWidth: 1,
          },
        ],
      });
    }
  }, [properties, paymentStats, expenseStats]);

  // Calculate summary statistics
  const totalProperties = properties ? properties.length : 0;
  const totalUnits = properties
    ? properties.reduce((total, property) => total + property.units.length, 0)
    : 0;
  const totalTenants = tenants ? tenants.length : 0;
  const activeAccessCards = accessCredentials
    ? accessCredentials.filter((card) => card.isActive).length
    : 0;
  
  const totalRevenue = paymentStats ? paymentStats.totalAmount : 0;
  const totalExpenses = expenseStats ? expenseStats.totalAmount : 0;
  const netIncome = totalRevenue - totalExpenses;

  // Pending payments (status = 'pending')
  const pendingPayments = payments
    ? payments.filter((payment) => payment.status === 'pending').length
    : 0;

  // Expiring leases (within next 30 days)
  const today = new Date();
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(today.getDate() + 30);
  
  const expiringLeases = tenants
    ? tenants.filter((tenant) => {
        const leaseEnd = new Date(tenant.leaseEnd);
        return leaseEnd >= today && leaseEnd <= thirtyDaysFromNow && tenant.isActive;
      }).length
    : 0;

  const loading = propertiesLoading || tenantsLoading || paymentsLoading || expensesLoading || accessLoading;

  return (
    <>
      <h1 className="mb-4">Dashboard</h1>
      {loading ? (
        <Loader />
      ) : (
        <>
          {/* Summary Statistics */}
          <Row className="dashboard-stats">
            <Col md={3} sm={6}>
              <Card className="stat-card">
                <div className="stat-card-title">Properties</div>
                <div className="stat-card-value">{totalProperties}</div>
                <Link to="/properties" className="text-decoration-none">
                  View Properties
                </Link>
                <FaBuilding className="stat-card-icon" />
              </Card>
            </Col>
            <Col md={3} sm={6}>
              <Card className="stat-card">
                <div className="stat-card-title">Units</div>
                <div className="stat-card-value">{totalUnits}</div>
                <div className="text-muted">Total rental units</div>
                <FaBuilding className="stat-card-icon" />
              </Card>
            </Col>
            <Col md={3} sm={6}>
              <Card className="stat-card">
                <div className="stat-card-title">Tenants</div>
                <div className="stat-card-value">{totalTenants}</div>
                <Link to="/tenants" className="text-decoration-none">
                  View Tenants
                </Link>
                <FaUsers className="stat-card-icon" />
              </Card>
            </Col>
            <Col md={3} sm={6}>
              <Card className="stat-card">
                <div className="stat-card-title">Active Access Cards</div>
                <div className="stat-card-value">{activeAccessCards}</div>
                <Link to="/access" className="text-decoration-none">
                  Manage Access
                </Link>
                <FaKey className="stat-card-icon" />
              </Card>
            </Col>
          </Row>

          {/* Financial Summary */}
          <Row className="dashboard-stats">
            <Col md={4} sm={6}>
              <Card className="stat-card">
                <div className="stat-card-title">Total Revenue</div>
                <div className="stat-card-value text-success">
                  ${totalRevenue.toLocaleString()}
                </div>
                <Link to="/payments" className="text-decoration-none">
                  View Payments
                </Link>
                <FaMoneyBillWave className="stat-card-icon" />
              </Card>
            </Col>
            <Col md={4} sm={6}>
              <Card className="stat-card">
                <div className="stat-card-title">Total Expenses</div>
                <div className="stat-card-value text-danger">
                  ${totalExpenses.toLocaleString()}
                </div>
                <Link to="/expenses" className="text-decoration-none">
                  View Expenses
                </Link>
                <FaFileInvoiceDollar className="stat-card-icon" />
              </Card>
            </Col>
            <Col md={4} sm={6}>
              <Card className="stat-card">
                <div className="stat-card-title">Net Income</div>
                <div
                  className={`stat-card-value ${
                    netIncome >= 0 ? 'text-success' : 'text-danger'
                  }`}
                >
                  ${netIncome.toLocaleString()}
                </div>
                <div className="text-muted">Revenue - Expenses</div>
                <FaMoneyBillWave className="stat-card-icon" />
              </Card>
            </Col>
          </Row>

          {/* Alerts */}
          <Row className="mb-4">
            <Col>
              <Card>
                <Card.Header>
                  <FaExclamationTriangle className="me-2 text-warning" /> Alerts
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <div className="d-flex align-items-center mb-3">
                        <div
                          className="rounded-circle bg-warning d-flex align-items-center justify-content-center me-3"
                          style={{ width: '40px', height: '40px' }}
                        >
                          <FaMoneyBillWave className="text-white" />
                        </div>
                        <div>
                          <h5 className="mb-0">{pendingPayments} Pending Payments</h5>
                          <small className="text-muted">Require attention</small>
                        </div>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="d-flex align-items-center mb-3">
                        <div
                          className="rounded-circle bg-warning d-flex align-items-center justify-content-center me-3"
                          style={{ width: '40px', height: '40px' }}
                        >
                          <FaUsers className="text-white" />
                        </div>
                        <div>
                          <h5 className="mb-0">{expiringLeases} Expiring Leases</h5>
                          <small className="text-muted">Within next 30 days</small>
                        </div>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Charts */}
          <Row>
            <Col lg={6} className="mb-4">
              <div className="chart-container">
                <h4 className="chart-title">Occupancy Rate</h4>
                {occupancyData && <Pie data={occupancyData} />}
              </div>
            </Col>
            <Col lg={6} className="mb-4">
              <div className="chart-container">
                <h4 className="chart-title">Payment Methods</h4>
                {paymentData && <Pie data={paymentData} />}
              </div>
            </Col>
          </Row>
          <Row>
            <Col lg={6} className="mb-4">
              <div className="chart-container">
                <h4 className="chart-title">Expense Categories</h4>
                {expenseData && <Bar data={expenseData} />}
              </div>
            </Col>
            <Col lg={6} className="mb-4">
              <div className="chart-container">
                <h4 className="chart-title">Revenue vs Expenses</h4>
                {revenueData && <Line data={revenueData} />}
              </div>
            </Col>
          </Row>
        </>
      )}
    </>
  );
};

export default DashboardScreen;