import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Form, Button, Row, Col } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { FaLock } from 'react-icons/fa';
import Loader from '../../components/layout/Loader';
import Message from '../../components/layout/Message';
import FormContainer from '../../components/layout/FormContainer';

const ForgotPasswordScreen = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const submitHandler = (e) => {
    e.preventDefault();
    setLoading(true);
    
    // This would normally call an API endpoint to send a password reset email
    // For now, we'll just simulate it with a timeout
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      toast.success('Password reset instructions sent to your email');
    }, 1500);
  };

  return (
    <div className="auth-container">
      <div className="auth-logo">
        <h1>Bethany Homes</h1>
      </div>
      <h2 className="auth-title">
        <FaLock className="me-2" /> Forgot Password
      </h2>
      {error && <Message variant="danger">{error}</Message>}
      {success ? (
        <Message variant="success">
          Password reset instructions have been sent to your email.
        </Message>
      ) : (
        <>
          <p className="text-center mb-4">
            Enter your email address and we'll send you instructions to reset your password.
          </p>
          {loading && <Loader />}
          <Form onSubmit={submitHandler}>
            <Form.Group className="mb-3" controlId="email">
              <Form.Label>Email Address</Form.Label>
              <Form.Control
                type="email"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Form.Group>

            <Button variant="primary" type="submit" className="w-100" disabled={loading}>
              Send Reset Instructions
            </Button>
          </Form>
        </>
      )}

      <Row className="py-3">
        <Col>
          <div className="auth-footer">
            Remember your password? <Link to="/login">Login</Link>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default ForgotPasswordScreen;