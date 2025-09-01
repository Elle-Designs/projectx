import React from 'react';
import { Navbar, Nav, NavDropdown, Container } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { FaUser, FaBell, FaCog, FaSignOutAlt } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const Header = () => {
  // This will be replaced with actual Redux state once we set up the store
  const userLogin = {
    userInfo: null, // Will come from Redux store
  };

  const { userInfo } = userLogin;

  const logoutHandler = () => {
    // Will be implemented with Redux actions
    console.log('Logout');
  };

  return (
    <header className="header">
      <Container fluid>
        <Navbar expand="lg" className="p-0">
          <LinkContainer to="/">
            <Navbar.Brand className="header-logo">Bethany Homes</Navbar.Brand>
          </LinkContainer>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto">
              {userInfo ? (
                <>
                  <Nav.Link href="#" className="header-nav-item">
                    <FaBell />
                    <span className="badge badge-danger notification-badge">3</span>
                  </Nav.Link>
                  <NavDropdown
                    title={
                      <span>
                        <FaUser className="me-1" /> {userInfo.name}
                      </span>
                    }
                    id="username"
                  >
                    <LinkContainer to="/profile">
                      <NavDropdown.Item>Profile</NavDropdown.Item>
                    </LinkContainer>
                    <LinkContainer to="/settings">
                      <NavDropdown.Item>
                        <FaCog className="me-1" /> Settings
                      </NavDropdown.Item>
                    </LinkContainer>
                    <NavDropdown.Divider />
                    <NavDropdown.Item onClick={logoutHandler}>
                      <FaSignOutAlt className="me-1" /> Logout
                    </NavDropdown.Item>
                  </NavDropdown>
                </>
              ) : (
                <LinkContainer to="/login">
                  <Nav.Link>
                    <FaUser className="me-1" /> Sign In
                  </Nav.Link>
                </LinkContainer>
              )}
            </Nav>
          </Navbar.Collapse>
        </Navbar>
      </Container>
    </header>
  );
};

export default Header;