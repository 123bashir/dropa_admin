import React, { useState, useContext, useEffect } from "react";
import {
  FaTachometerAlt,
  FaProjectDiagram,
  FaPlus,
  FaUsers,
  FaMotorcycle,
  FaBox,
  FaEnvelope,
  FaCog,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaUserCircle,
  FaCreditCard,
  FaMoneyBillWave
} from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import Popup from "./Popup";
import "./Sidebar.css";

export default function Sidebar({ sidebarOpen, setSidebarOpen, activePage }) {
  const { currentUser, updateUser } = useContext(AuthContext);
  const [showLogoutPopup, setShowLogoutPopup] = useState(false);
  const navigate = useNavigate();

  const user = currentUser || {};
  const isSuperAdmin = user.role === 'super-admin';

  // Close sidebar when clicking outside (mobile)
  useEffect(() => {
    const handleClick = (e) => {
      if (
        sidebarOpen &&
        !e.target.closest(".sidebar") &&
        !e.target.closest(".hamburger-btn")
      ) {
        setSidebarOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [sidebarOpen]);

  const handleSignOutClick = () => {
    setShowLogoutPopup(true);
  };

  const confirmSignOut = () => {
    sessionStorage.removeItem("user");
    updateUser(null);
    setTimeout(() => navigate("/"), 300);
  };

  const menuItems = [
    { icon: FaTachometerAlt, label: "Dashboard", path: "/dashboard", page: "dashboard" },
    { icon: FaMotorcycle, label: "Riders", path: "/riders", page: "riders" },
    { icon: FaMoneyBillWave, label: "Rider Earnings", path: "/rider-earnings", page: "rider-earnings" },
    { icon: FaBox, label: "Deliveries", path: "/deliveries", page: "deliveries" },
    { icon: FaUsers, label: "Customers", path: "/customers", page: "customers" },
    { icon: FaCreditCard, label: "Transactions", path: "/transactions", page: "transactions" },
    { icon: FaUsers, label: "Staff", path: "/staff", page: "staff", adminOnly: true },
    { icon: FaEnvelope, label: "Email", path: "/email", page: "email" },
    { icon: FaCog, label: "Settings", path: "/settings", page: "settings" },
  ];

  return (
    <>
      <Popup
        isOpen={showLogoutPopup}
        type="warning"
        message="Are you sure you want to sign out?"
        showConfirm={true}
        onClose={() => setShowLogoutPopup(false)}
        onConfirm={confirmSignOut}
      />


      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        {/* Close Button (Mobile) */}
        <button
          className="close-sidebar-btn"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
        >
          <FaTimes />
        </button>

        {/* Logo & Branding */}
        <div className="sidebar-brand">
          <div className="brand-logo">
            <FaMotorcycle />
          </div>
          <div className="brand-text">
            <h2>Dropa Admin</h2>
            <p>Logistics Control</p>
          </div>
        </div>

        {/* User Profile Card */}
        <div className="sidebar-user-card">
          <div className="user-avatar-circle">
            {user.avatar_url ? (
              <img src={user.avatar_url} alt={user.name} />
            ) : (
              <FaUserCircle />
            )}
          </div>
          <div className="user-details">
            <h3>{user.name || 'User'}</h3>
            <span className={`user-role-badge role-${user.role}`}>
              {user.role?.replace('-', ' ') || 'Viewer'}
            </span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            // Hide admin-only items for non-super-admins
            if (item.adminOnly && !isSuperAdmin) return null;

            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${activePage === item.page ? "active" : ""}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="nav-icon" />
                <span className="nav-label">{item.label}</span>
                {item.adminOnly && <span className="admin-badge">Admin</span>}
              </Link>
            );
          })}

          {/* Logout Button */}
          <button className="nav-item logout-item" onClick={handleSignOutClick}>
            <FaSignOutAlt className="nav-icon" />
            <span className="nav-label">Sign Out</span>
          </button>
        </nav>

        {/* Footer */}
        <div className="sidebar-footer-info">
          <p>© 2026 Dropa</p>
          <span className="version-tag">v2.0.0</span>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}
    </>
  );
}
