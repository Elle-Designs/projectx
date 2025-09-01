import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Row, Col, Card, Button, Badge, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaHome, FaMoneyBillWave, FaKey, FaFileAlt, FaUser, FaCalendarAlt } from 'react-icons/fa';
import { getTenantByUserId } from '../../redux/slices/tenantSlice';
import { getTenantPayments } from '../../redux/slices/paymentSlice';
import { getTenantAccessCredentials } from '../../redux/slices/accessSlice';
import Loader from '../../components/layout/Loader';
import Message from '../../components/layout/Message';
import moment from 'moment';

const TenantPortalScreen = () => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const { tenant, loading: tenantLoading } = useSelector((state) => state.tenant);
  const { tenantPayments, loading: paymentsLoading } = useSelector((state) => state.payment);
  const { tenantAccessCredentials, loading: accessLoading } = useSelector(
    (state) => state.access
  );

  const [recentPayments, setRecentPayments] = useState([]);
  const [activeAccessCards, setActiveAccessCards] = useState([]);

  useEffect(() => {
    if (userInfo) {
      dispatch(getTenantByUserId(userInfo._id));
    }
  }, [dispatch, userInfo]);

  useEffect(() => {
    if (tenant) {
      dispatch(getTenantPayments(tenant._id));
      dispatch(getTenantAccessCredentials(tenant._id));
    }
  }, [dispatch, tenant]);

  useEffect(() => {
    if (tenantPayments) {
      // Get the 3 most recent payments
      setRecentPayments(tenantPayments.slice(0, 3));
    }
  }, [tenantPayments]);

  useEffect(() => {
    if (tenantAccessCredentials) {
      // Get active access cards
      setActiveAccessCards(tenantAccessCredentials.filter((card) => card.isActive));
    }
  }, [tenantAccessCredentials]);

  // Calculate days until lease expiry
  const calculateDaysUntilExpiry = () => {
    if (!tenant || !tenant.leaseEnd) return null;
    
    const today = moment();
    const leaseEnd = moment(tenant.leaseEnd);
    return leaseEnd.diff(today, 'days');
  };

  const daysUntilExpiry = calculateDaysUntilExpiry();

  // Calculate rent due date (assuming rent is due on the 1st of each month)
  const calculateRentDueDate = () => {
    const today = moment();
    const firstOfMonth = moment().startOf('month');
    const nextMonth = moment().add(1, 'month').startOf('month');
    
    return today.isAfter(firstOfMonth.add(5, 'days')) ? nextMonth : firstOfMonth;
  };

  const rentDueDate = calculateRentDueDate();
  const daysUntilRentDue = rentDueDate.diff(moment(), 'days');

  // Check if rent is overdue
  const isRentOverdue = daysUntilRentDue < 0;

  // Check if there's a payment for the current month
  const hasCurrentMonthPayment = tenantPayments
    ? tenantPayments.some(
        (payment) =>
          payment.status === 'completed' &&
          moment(payment.paymentDate).format('YYYY-MM') === moment().format('YYYY-MM')
      )
    : false;

  const loading = tenantLoading || paymentsLoading || accessLoading;

  return (
    <>
      <h1 className="mb-4">Tenant Portal</h1>
      {loading ? (
        <Loader />
      ) : !tenant ? (
        <Message variant="info">
          No tenant information found. Please contact property management.
        </Message>
      ) : (
        <>
          {/* Tenant Summary */}
          <Row className="mb-4">
            <Col>
              <Card>
                <Card.Header>
                  <h4 className="mb-0">
                    <FaHome className="me-2" /> Your Rental Information
                  </h4>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <p>
                        <strong>Property:</strong> {tenant.property?.name}
                      </p>
                      <p>
                        <strong>Unit:</strong> {tenant.unit}
                      </p>
                      <p>
                        <strong>Monthly Rent:</strong> ${tenant.rentAmount}
                      </p>
                      <p>
                        <strong>Security Deposit:</strong> ${tenant.securityDeposit}
                      </p>
                    </Col>
                    <Col md={6}>
                      <p>
                        <strong>Lease Start:</strong>{' '}
                        {moment(tenant.leaseStart).format('MMMM D, YYYY')}
                      </p>
                      <p>
                        <strong>Lease End:</strong>{' '}
                        {moment(tenant.leaseEnd).format('MMMM D, YYYY')}{' '}
                        <Badge
                          bg={daysUntilExpiry < 30 ? 'danger' : 'info'}
                          className="ms-2"
                        >
                          {daysUntilExpiry} days left
                        </Badge>
                      </p>
                      <p>
                        <strong>Rent Due Date:</strong>{' '}
                        {rentDueDate.format('MMMM D, YYYY')}{' '}
                        {isRentOverdue ? (
                          <Badge bg="danger" className="ms-2">
                            Overdue
                          </Badge>
                        ) : (
                          <Badge bg="info" className="ms-2">
                            {daysUntilRentDue} days left
                          </Badge>
                        )}
                      </p>
                      <p>
                        <strong>Current Month Payment:</strong>{' '}
                        {hasCurrentMonthPayment ? (
                          <Badge bg="success">Paid</Badge>
                        ) : (
                          <Badge bg="warning">Not Paid</Badge>
                        )}
                      </p>
                    </Col>
                  </Row>
                </Card.Body>
                <Card.Footer>
                  <Link to="/tenant-portal/payments">
                    <Button variant="primary" className="me-2">
                      <FaMoneyBillWave className="me-1" /> View All Payments
                    </Button>
                  </Link>
                  <Link to="/payments/mpesa">
                    <Button variant="success">
                      <FaMoneyBillWave className="me-1" /> Make Payment
                    </Button>
                  </Link>
                </Card.Footer>
              </Card>
            </Col>
          </Row>

          {/* Recent Payments */}
          <Row className="mb-4">
            <Col>
              <Card>
                <Card.Header>
                  <h4 className="mb-0">
                    <FaMoneyBillWave className="me-2" /> Recent Payments
                  </h4>
                </Card.Header>
                <Card.Body>
                  {recentPayments.length === 0 ? (
                    <Message variant="info">No payment history found.</Message>
                  ) : (
                    <Table striped hover responsive>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Amount</th>
                          <th>Type</th>
                          <th>Method</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentPayments.map((payment) => (
                          <tr key={payment._id}>
                            <td>
                              {moment(payment.paymentDate).format('MMM D, YYYY')}
                            </td>
                            <td>${payment.amount}</td>
                            <td>
                              {payment.paymentType.charAt(0).toUpperCase() +
                                payment.paymentType.slice(1)}
                            </td>
                            <td>
                              {payment.paymentMethod.charAt(0).toUpperCase() +
                                payment.paymentMethod.slice(1)}
                            </td>
                            <td>
                              <Badge
                                bg={
                                  payment.status === 'completed'
                                    ? 'success'
                                    : payment.status === 'pending'
                                    ? 'warning'
                                    : 'danger'
                                }
                              >
                                {payment.status.charAt(0).toUpperCase() +
                                  payment.status.slice(1)}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  )}
                </Card.Body>
                <Card.Footer>
                  <Link to="/tenant-portal/payments">
                    <Button variant="outline-primary">
                      View All Payments
                    </Button>
                  </Link>
                </Card.Footer>
              </Card>
            </Col>
          </Row>

          {/* Access Cards */}
          <Row className="mb-4">
            <Col>
              <Card>
                <Card.Header>
                  <h4 className="mb-0">
                    <FaKey className="me-2" /> Your Access Cards
                  </h4>
                </Card.Header>
                <Card.Body>
                  {activeAccessCards.length === 0 ? (
                    <Message variant="info">No active access cards found.</Message>
                  ) : (
                    <Table striped hover responsive>
                      <thead>
                        <tr>
                          <th>Card ID</th>
                          <th>Type</th>
                          <th>Issue Date</th>
                          <th>Expiry Date</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeAccessCards.map((card) => (
                          <tr key={card._id}>
                            <td>{card.accessIdentifier}</td>
                            <td>
                              {card.accessType.charAt(0).toUpperCase() +
                                card.accessType.slice(1)}
                            </td>
                            <td>
                              {moment(card.issueDate).format('MMM D, YYYY')}
                            </td>
                            <td>
                              {moment(card.expiryDate).format('MMM D, YYYY')}
                            </td>
                            <td>
                              <Badge bg={card.isActive ? 'success' : 'danger'}>
                                {card.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  )}
                </Card.Body>
                <Card.Footer>
                  <Link to="/tenant-portal/access">
                    <Button variant="outline-primary">
                      View All Access Cards
                    </Button>
                  </Link>
                </Card.Footer>
              </Card>
            </Col>
          </Row>

          {/* Important Documents */}
          <Row className="mb-4">
            <Col>
              <Card>
                <Card.Header>
                  <h4 className="mb-0">
                    <FaFileAlt className="me-2" /> Important Documents
                  </h4>
                </Card.Header>
                <Card.Body>
                  {tenant.documents && tenant.documents.length > 0 ? (
                    <Table striped hover responsive>
                      <thead>
                        <tr>
                          <th>Document Name</th>
                          <th>Type</th>
                          <th>Upload Date</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tenant.documents.map((doc, index) => (
                          <tr key={index}>
                            <td>{doc.name}</td>
                            <td>{doc.type}</td>
                            <td>
                              {moment(doc.uploadDate).format('MMM D, YYYY')}
                            </td>
                            <td>
                              <Button
                                variant="outline-primary"
                                size="sm"
                                href={doc.url}
                                target="_blank"
                              >
                                View
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  ) : (
                    <Message variant="info">No documents available.</Message>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Contact Information */}
          <Row>
            <Col>
              <Card>
                <Card.Header>
                  <h4 className="mb-0">
                    <FaUser className="me-2" /> Your Contact Information
                  </h4>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <p>
                        <strong>Name:</strong> {userInfo.name}
                      </p>
                      <p>
                        <strong>Email:</strong> {userInfo.email}
                      </p>
                      <p>
                        <strong>Phone:</strong> {userInfo.phone}
                      </p>
                    </Col>
                    <Col md={6}>
                      <h5>Emergency Contact</h5>
                      {tenant.emergencyContact ? (
                        <>
                          <p>
                            <strong>Name:</strong> {tenant.emergencyContact.name}
                          </p>
                          <p>
                            <strong>Relationship:</strong>{' '}
                            {tenant.emergencyContact.relationship}
                          </p>
                          <p>
                            <strong>Phone:</strong> {tenant.emergencyContact.phone}
                          </p>
                          {tenant.emergencyContact.email && (
                            <p>
                              <strong>Email:</strong>{' '}
                              {tenant.emergencyContact.email}
                            </p>
                          )}
                        </>
                      ) : (
                        <p>No emergency contact information provided.</p>
                      )}
                    </Col>
                  </Row>
                </Card.Body>
                <Card.Footer>
                  <Link to="/profile">
                    <Button variant="outline-primary">
                      Update Profile
                    </Button>
                  </Link>
                </Card.Footer>
              </Card>
            </Col>
          </Row>
        </>
      )}
    </>
  );
};

export default TenantPortalScreen;