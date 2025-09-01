import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Row, Col, Card, Button, Badge, Table, Alert } from 'react-bootstrap';
import { FaKey, FaExclamationTriangle, FaHistory, FaQrCode } from 'react-icons/fa';
import { getTenantByUserId } from '../../redux/slices/tenantSlice';
import { getTenantAccessCredentials } from '../../redux/slices/accessSlice';
import Loader from '../../components/layout/Loader';
import Message from '../../components/layout/Message';
import moment from 'moment';

const TenantAccessScreen = () => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const { tenant, loading: tenantLoading } = useSelector((state) => state.tenant);
  const { tenantAccessCredentials, loading: accessLoading } = useSelector(
    (state) => state.access
  );

  const [activeCards, setActiveCards] = useState([]);
  const [inactiveCards, setInactiveCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [showAccessLog, setShowAccessLog] = useState(false);

  useEffect(() => {
    if (userInfo) {
      dispatch(getTenantByUserId(userInfo._id));
    }
  }, [dispatch, userInfo]);

  useEffect(() => {
    if (tenant) {
      dispatch(getTenantAccessCredentials(tenant._id));
    }
  }, [dispatch, tenant]);

  useEffect(() => {
    if (tenantAccessCredentials) {
      const active = tenantAccessCredentials.filter((card) => card.isActive);
      const inactive = tenantAccessCredentials.filter((card) => !card.isActive);
      
      setActiveCards(active);
      setInactiveCards(inactive);
      
      // Reset selected card if it no longer exists
      if (selectedCard && !tenantAccessCredentials.find((c) => c._id === selectedCard._id)) {
        setSelectedCard(null);
        setShowAccessLog(false);
      }
    }
  }, [tenantAccessCredentials, selectedCard]);

  const handleViewAccessLog = (card) => {
    setSelectedCard(card);
    setShowAccessLog(true);
  };

  const closeAccessLog = () => {
    setShowAccessLog(false);
  };

  // Check for expiring cards (within 30 days)
  const getExpiringCards = () => {
    if (!activeCards) return [];
    
    const today = moment();
    const thirtyDaysFromNow = moment().add(30, 'days');
    
    return activeCards.filter((card) => {
      const expiryDate = moment(card.expiryDate);
      return expiryDate.isBetween(today, thirtyDaysFromNow);
    });
  };

  const expiringCards = getExpiringCards();
  const loading = tenantLoading || accessLoading;

  return (
    <>
      <h1 className="mb-4">Access Cards</h1>
      {loading ? (
        <Loader />
      ) : !tenant ? (
        <Message variant="info">
          No tenant information found. Please contact property management.
        </Message>
      ) : (
        <>
          {/* Alerts for expiring cards */}
          {expiringCards.length > 0 && (
            <Alert variant="warning" className="mb-4">
              <FaExclamationTriangle className="me-2" /> You have {expiringCards.length} access {expiringCards.length === 1 ? 'card' : 'cards'} expiring within the next 30 days. Please contact property management for renewal.
            </Alert>
          )}

          {/* Active Access Cards */}
          <Card className="mb-4">
            <Card.Header>
              <h4 className="mb-0">
                <FaKey className="me-2" /> Active Access Cards
              </h4>
            </Card.Header>
            <Card.Body>
              {activeCards.length === 0 ? (
                <Message variant="info">You have no active access cards.</Message>
              ) : (
                <Table striped hover responsive>
                  <thead>
                    <tr>
                      <th>Card ID</th>
                      <th>Type</th>
                      <th>Issue Date</th>
                      <th>Expiry Date</th>
                      <th>Last Used</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeCards.map((card) => (
                      <tr key={card._id}>
                        <td>{card.accessIdentifier}</td>
                        <td>
                          {card.accessType.charAt(0).toUpperCase() +
                            card.accessType.slice(1)}
                        </td>
                        <td>{moment(card.issueDate).format('MMM D, YYYY')}</td>
                        <td>
                          {moment(card.expiryDate).format('MMM D, YYYY')}{' '}
                          {moment(card.expiryDate).diff(moment(), 'days') < 30 && (
                            <Badge bg="warning">
                              Expires in {moment(card.expiryDate).diff(moment(), 'days')} days
                            </Badge>
                          )}
                        </td>
                        <td>
                          {card.lastUsed
                            ? moment(card.lastUsed).format('MMM D, YYYY, h:mm a')
                            : 'Never used'}
                        </td>
                        <td>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            className="me-2"
                            onClick={() => handleViewAccessLog(card)}
                          >
                            <FaHistory className="me-1" /> Access Log
                          </Button>
                          <Button
                            variant="outline-secondary"
                            size="sm"
                            onClick={() => setSelectedCard(card)}
                          >
                            <FaQrCode className="me-1" /> Show QR
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>

          {/* Inactive Access Cards */}
          {inactiveCards.length > 0 && (
            <Card className="mb-4">
              <Card.Header>
                <h4 className="mb-0">
                  <FaKey className="me-2" /> Inactive Access Cards
                </h4>
              </Card.Header>
              <Card.Body>
                <Table striped hover responsive>
                  <thead>
                    <tr>
                      <th>Card ID</th>
                      <th>Type</th>
                      <th>Issue Date</th>
                      <th>Deactivation Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inactiveCards.map((card) => (
                      <tr key={card._id}>
                        <td>{card.accessIdentifier}</td>
                        <td>
                          {card.accessType.charAt(0).toUpperCase() +
                            card.accessType.slice(1)}
                        </td>
                        <td>{moment(card.issueDate).format('MMM D, YYYY')}</td>
                        <td>
                          {card.deactivationDate
                            ? moment(card.deactivationDate).format('MMM D, YYYY')
                            : 'N/A'}
                        </td>
                        <td>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => handleViewAccessLog(card)}
                          >
                            <FaHistory className="me-1" /> Access Log
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          )}

          {/* Access Card Information */}
          {selectedCard && !showAccessLog && (
            <Card className="mb-4">
              <Card.Header>
                <h4 className="mb-0">
                  <FaKey className="me-2" /> Access Card Details
                </h4>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={6}>
                    <p>
                      <strong>Card ID:</strong> {selectedCard.accessIdentifier}
                    </p>
                    <p>
                      <strong>Type:</strong>{' '}
                      {selectedCard.accessType.charAt(0).toUpperCase() +
                        selectedCard.accessType.slice(1)}
                    </p>
                    <p>
                      <strong>Status:</strong>{' '}
                      <Badge bg={selectedCard.isActive ? 'success' : 'danger'}>
                        {selectedCard.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </p>
                    <p>
                      <strong>Issue Date:</strong>{' '}
                      {moment(selectedCard.issueDate).format('MMMM D, YYYY')}
                    </p>
                    <p>
                      <strong>Expiry Date:</strong>{' '}
                      {moment(selectedCard.expiryDate).format('MMMM D, YYYY')}
                    </p>
                    {selectedCard.lastUsed && (
                      <p>
                        <strong>Last Used:</strong>{' '}
                        {moment(selectedCard.lastUsed).format('MMMM D, YYYY, h:mm a')}
                      </p>
                    )}
                  </Col>
                  <Col md={6} className="text-center">
                    <div className="p-3 border rounded mb-3">
                      {/* This would be a QR code in a real app */}
                      <div
                        style={{
                          width: '200px',
                          height: '200px',
                          margin: '0 auto',
                          backgroundColor: '#f8f9fa',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <FaQrCode size={150} />
                      </div>
                    </div>
                    <p className="text-muted">
                      Scan this QR code for contactless access
                    </p>
                  </Col>
                </Row>
                <div className="text-center mt-3">
                  <Button variant="primary" onClick={() => setSelectedCard(null)}>
                    Close
                  </Button>
                </div>
              </Card.Body>
            </Card>
          )}

          {/* Access Log */}
          {showAccessLog && selectedCard && (
            <Card className="mb-4">
              <Card.Header>
                <h4 className="mb-0">
                  <FaHistory className="me-2" /> Access Log for Card {selectedCard.accessIdentifier}
                </h4>
              </Card.Header>
              <Card.Body>
                {selectedCard.accessLog && selectedCard.accessLog.length > 0 ? (
                  <Table striped hover responsive>
                    <thead>
                      <tr>
                        <th>Date & Time</th>
                        <th>Action</th>
                        <th>Location</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...selectedCard.accessLog]
                        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                        .map((log, index) => (
                          <tr key={index}>
                            <td>
                              {moment(log.timestamp).format('MMM D, YYYY, h:mm:ss a')}
                            </td>
                            <td>
                              {log.action.charAt(0).toUpperCase() + log.action.slice(1)}
                            </td>
                            <td>{log.location || 'N/A'}</td>
                            <td>
                              <Badge bg={log.success ? 'success' : 'danger'}>
                                {log.success ? 'Success' : 'Failed'}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </Table>
                ) : (
                  <Message variant="info">No access log entries found for this card.</Message>
                )}
                <div className="text-center mt-3">
                  <Button variant="primary" onClick={closeAccessLog}>
                    Back to Cards
                  </Button>
                </div>
              </Card.Body>
            </Card>
          )}

          {/* Access Information */}
          <Card>
            <Card.Header>
              <h4 className="mb-0">Access Information</h4>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <h5>How to Use Your Access Card</h5>
                  <ul>
                    <li>Hold your card against the card reader until you hear a beep</li>
                    <li>Wait for the green light before entering</li>
                    <li>Do not share your access card with others</li>
                    <li>Report lost or stolen cards immediately</li>
                  </ul>
                </Col>
                <Col md={6}>
                  <h5>Important Contacts</h5>
                  <p>
                    <strong>Lost or Stolen Cards:</strong> Contact property management at (123) 456-7890
                  </p>
                  <p>
                    <strong>Access Issues:</strong> Contact security at (123) 456-7891
                  </p>
                  <p>
                    <strong>Emergency:</strong> Call 911
                  </p>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </>
      )}
    </>
  );
};

export default TenantAccessScreen;