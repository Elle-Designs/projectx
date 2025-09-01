import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Row, Col, Card, Button, Badge, Table, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaMoneyBillWave, FaSearch, FaFilePdf, FaDownload } from 'react-icons/fa';
import { getTenantByUserId } from '../../redux/slices/tenantSlice';
import { getTenantPayments } from '../../redux/slices/paymentSlice';
import Loader from '../../components/layout/Loader';
import Message from '../../components/layout/Message';
import moment from 'moment';

const TenantPaymentScreen = () => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const { tenant, loading: tenantLoading } = useSelector((state) => state.tenant);
  const { tenantPayments, loading: paymentsLoading } = useSelector((state) => state.payment);

  const [filteredPayments, setFilteredPayments] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterDateRange, setFilterDateRange] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (userInfo) {
      dispatch(getTenantByUserId(userInfo._id));
    }
  }, [dispatch, userInfo]);

  useEffect(() => {
    if (tenant) {
      dispatch(getTenantPayments(tenant._id));
    }
  }, [dispatch, tenant]);

  useEffect(() => {
    if (tenantPayments) {
      applyFilters();
    }
  }, [tenantPayments, filterStatus, filterType, filterDateRange, startDate, endDate]);

  const applyFilters = () => {
    if (!tenantPayments) return;

    let filtered = [...tenantPayments];

    // Apply status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter((payment) => payment.status === filterStatus);
    }

    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter((payment) => payment.paymentType === filterType);
    }

    // Apply date range filter
    if (filterDateRange === 'custom' && startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // Set to end of day

      filtered = filtered.filter((payment) => {
        const paymentDate = new Date(payment.paymentDate);
        return paymentDate >= start && paymentDate <= end;
      });
    } else if (filterDateRange === 'current-month') {
      const currentMonth = moment().startOf('month');
      const nextMonth = moment().endOf('month');

      filtered = filtered.filter((payment) => {
        const paymentDate = moment(payment.paymentDate);
        return paymentDate >= currentMonth && paymentDate <= nextMonth;
      });
    } else if (filterDateRange === 'last-3-months') {
      const threeMonthsAgo = moment().subtract(3, 'months').startOf('day');

      filtered = filtered.filter((payment) => {
        const paymentDate = moment(payment.paymentDate);
        return paymentDate >= threeMonthsAgo;
      });
    } else if (filterDateRange === 'last-6-months') {
      const sixMonthsAgo = moment().subtract(6, 'months').startOf('day');

      filtered = filtered.filter((payment) => {
        const paymentDate = moment(payment.paymentDate);
        return paymentDate >= sixMonthsAgo;
      });
    } else if (filterDateRange === 'last-year') {
      const oneYearAgo = moment().subtract(1, 'year').startOf('day');

      filtered = filtered.filter((payment) => {
        const paymentDate = moment(payment.paymentDate);
        return paymentDate >= oneYearAgo;
      });
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate));

    setFilteredPayments(filtered);
  };

  const resetFilters = () => {
    setFilterStatus('all');
    setFilterType('all');
    setFilterDateRange('all');
    setStartDate('');
    setEndDate('');
  };

  const getStatusBadge = (status) => {
    let variant = 'secondary';
    
    switch (status) {
      case 'completed':
        variant = 'success';
        break;
      case 'pending':
        variant = 'warning';
        break;
      case 'failed':
        variant = 'danger';
        break;
      case 'refunded':
        variant = 'info';
        break;
      default:
        variant = 'secondary';
    }
    
    return (
      <Badge bg={variant}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  // Calculate payment statistics
  const calculateStatistics = () => {
    if (!tenantPayments) return { total: 0, completed: 0, pending: 0 };

    const total = tenantPayments.reduce((sum, payment) => sum + payment.amount, 0);
    const completed = tenantPayments
      .filter((payment) => payment.status === 'completed')
      .reduce((sum, payment) => sum + payment.amount, 0);
    const pending = tenantPayments
      .filter((payment) => payment.status === 'pending')
      .reduce((sum, payment) => sum + payment.amount, 0);

    return { total, completed, pending };
  };

  const stats = calculateStatistics();
  const loading = tenantLoading || paymentsLoading;

  return (
    <>
      <h1 className="mb-4">Payment History</h1>
      {loading ? (
        <Loader />
      ) : !tenant ? (
        <Message variant="info">
          No tenant information found. Please contact property management.
        </Message>
      ) : (
        <>
          {/* Payment Summary */}
          <Row className="mb-4">
            <Col md={4}>
              <Card className="stat-card">
                <div className="stat-card-title">Total Payments</div>
                <div className="stat-card-value">${stats.total.toLocaleString()}</div>
                <div className="text-muted">All time</div>
                <FaMoneyBillWave className="stat-card-icon" />
              </Card>
            </Col>
            <Col md={4}>
              <Card className="stat-card">
                <div className="stat-card-title">Completed Payments</div>
                <div className="stat-card-value text-success">
                  ${stats.completed.toLocaleString()}
                </div>
                <div className="text-muted">Successfully processed</div>
                <FaMoneyBillWave className="stat-card-icon" />
              </Card>
            </Col>
            <Col md={4}>
              <Card className="stat-card">
                <div className="stat-card-title">Pending Payments</div>
                <div className="stat-card-value text-warning">
                  ${stats.pending.toLocaleString()}
                </div>
                <div className="text-muted">Awaiting processing</div>
                <FaMoneyBillWave className="stat-card-icon" />
              </Card>
            </Col>
          </Row>

          {/* Payment Actions */}
          <Row className="mb-4">
            <Col>
              <Card>
                <Card.Body className="d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="mb-0">Need to make a payment?</h5>
                    <p className="text-muted mb-0">
                      Pay your rent easily using M-Pesa
                    </p>
                  </div>
                  <Link to="/payments/mpesa">
                    <Button variant="success">
                      <FaMoneyBillWave className="me-2" /> Make Payment
                    </Button>
                  </Link>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Payment Filters */}
          <Card className="mb-4">
            <Card.Header>
              <h4 className="mb-0">
                <FaSearch className="me-2" /> Filter Payments
              </h4>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label>Payment Status</Form.Label>
                    <Form.Select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                    >
                      <option value="all">All Statuses</option>
                      <option value="completed">Completed</option>
                      <option value="pending">Pending</option>
                      <option value="failed">Failed</option>
                      <option value="refunded">Refunded</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label>Payment Type</Form.Label>
                    <Form.Select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                    >
                      <option value="all">All Types</option>
                      <option value="rent">Rent</option>
                      <option value="deposit">Deposit</option>
                      <option value="fee">Fee</option>
                      <option value="other">Other</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label>Date Range</Form.Label>
                    <Form.Select
                      value={filterDateRange}
                      onChange={(e) => setFilterDateRange(e.target.value)}
                    >
                      <option value="all">All Time</option>
                      <option value="current-month">Current Month</option>
                      <option value="last-3-months">Last 3 Months</option>
                      <option value="last-6-months">Last 6 Months</option>
                      <option value="last-year">Last Year</option>
                      <option value="custom">Custom Range</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Button
                    variant="outline-secondary"
                    className="mt-4"
                    onClick={resetFilters}
                  >
                    Reset Filters
                  </Button>
                </Col>
              </Row>

              {filterDateRange === 'custom' && (
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Start Date</Form.Label>
                      <Form.Control
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>End Date</Form.Label>
                      <Form.Control
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                </Row>
              )}
            </Card.Body>
          </Card>

          {/* Payment List */}
          <Card>
            <Card.Header>
              <h4 className="mb-0">
                <FaMoneyBillWave className="me-2" /> Payment History
              </h4>
            </Card.Header>
            <Card.Body>
              {filteredPayments.length === 0 ? (
                <Message variant="info">No payments found matching your filters.</Message>
              ) : (
                <div className="table-responsive">
                  <Table striped hover>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Reference</th>
                        <th>Amount</th>
                        <th>Type</th>
                        <th>Method</th>
                        <th>Status</th>
                        <th>Receipt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPayments.map((payment) => (
                        <tr key={payment._id}>
                          <td>{moment(payment.paymentDate).format('MMM D, YYYY')}</td>
                          <td>
                            {payment.mpesaDetails?.receiptNumber ||
                              payment._id.substring(0, 8)}
                          </td>
                          <td>${payment.amount.toLocaleString()}</td>
                          <td>
                            {payment.paymentType.charAt(0).toUpperCase() +
                              payment.paymentType.slice(1)}
                          </td>
                          <td>
                            {payment.paymentMethod.charAt(0).toUpperCase() +
                              payment.paymentMethod.slice(1)}
                          </td>
                          <td>{getStatusBadge(payment.status)}</td>
                          <td>
                            {payment.status === 'completed' && (
                              <Button
                                variant="outline-primary"
                                size="sm"
                                disabled={!payment.receiptUrl}
                                href={payment.receiptUrl}
                                target="_blank"
                              >
                                <FaFilePdf className="me-1" /> Receipt
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
            <Card.Footer>
              <Button variant="outline-primary">
                <FaDownload className="me-2" /> Export Payment History
              </Button>
            </Card.Footer>
          </Card>
        </>
      )}
    </>
  );
};

export default TenantPaymentScreen;