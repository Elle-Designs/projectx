import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FaHome,
  FaBuilding,
  FaUsers,
  FaMoneyBillWave,
  FaFileInvoiceDollar,
  FaKey,
  FaChartBar,
  FaCog,
  FaUserCircle,
  FaBars,
} from 'react-icons/fa';

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  // This will be replaced with actual Redux state once we set up the store
  const userLogin = {
    userInfo: { role: 'admin' }, // Will come from Redux store
  };

  const { userInfo } = userLogin;

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  // Menu items based on user role
  const adminMenuItems = [
    { path: '/dashboard', name: 'Dashboard', icon: <FaHome /> },
    { path: '/properties', name: 'Properties', icon: <FaBuilding /> },
    { path: '/tenants', name: 'Tenants', icon: <FaUsers /> },
    { path: '/payments', name: 'Payments', icon: <FaMoneyBillWave /> },
    { path: '/expenses', name: 'Expenses', icon: <FaFileInvoiceDollar /> },
    { path: '/access', name: 'Access Control', icon: <FaKey /> },
    { path: '/reports', name: 'Reports', icon: <FaChartBar /> },
    { path: '/settings', name: 'Settings', icon: <FaCog /> },
  ];

  const tenantMenuItems = [
    { path: '/tenant-portal', name: 'Dashboard', icon: <FaHome /> },
    { path: '/tenant-portal/payments', name: 'Payments', icon: <FaMoneyBillWave /> },
    { path: '/tenant-portal/access', name: 'Access Cards', icon: <FaKey /> },
    { path: '/profile', name: 'Profile', icon: <FaUserCircle /> },
  ];

  // Select menu items based on user role
  const menuItems = userInfo && userInfo.role === 'tenant' ? tenantMenuItems : adminMenuItems;

  return (
    <div className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <div className="sidebar-header">
        <button className="btn btn-link p-0 text-white" onClick={toggleSidebar}>
          <FaBars />
        </button>
      </div>
      <ul className="sidebar-menu">
        {menuItems.map((item) => (
          <li
            key={item.path}
            className={`sidebar-menu-item ${isActive(item.path) ? 'active' : ''}`}
          >
            <Link to={item.path} className="d-flex align-items-center text-white text-decoration-none">
              <span className="sidebar-icon">{item.icon}</span>
              {!collapsed && <span className="ms-2">{item.name}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Sidebar;