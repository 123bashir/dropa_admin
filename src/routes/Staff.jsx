import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../Components/Sidebar";
import Header from "../Components/Header";
import Footer from "../Components/Footer";
import { staffAPI } from "../utils/api";
import {
    FaUserPlus,
    FaUsers,
    FaShieldAlt,
    FaSearch,
    FaExclamationTriangle,
    FaHome,
    FaPencilAlt,
    FaTrash,
    FaEnvelope,
    FaCalendarAlt,
    FaUserCog
} from "react-icons/fa";
import Popup from "../Components/Popup";
import Loader from "../Components/Loader";
import "./Staff.css";

export default function Staff({ onNavigate, activePage }) {
    const navigate = useNavigate();

    const [staff, setStaff] = useState([]);
    const [filteredStaff, setFilteredStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Popup State
    const [popup, setPopup] = useState({
        isOpen: false,
        type: 'success',
        message: '',
        showConfirm: false,
        onConfirm: null
    });

    useEffect(() => {
        fetchStaff();
    }, []);

    useEffect(() => {
        if (searchQuery) {
            const filtered = staff.filter(s =>
                s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                s.email.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setFilteredStaff(filtered);
        } else {
            setFilteredStaff(staff);
        }
    }, [searchQuery, staff]);

    const fetchStaff = async () => {
        try {
            setLoading(true);
            setError("");
            const result = await staffAPI.getAll();
            if (result.status === 'success') {
                setStaff(result.staff);
                setFilteredStaff(result.staff);
            }
        } catch (err) {
            console.error("Failed to fetch staff:", err);
            setError("Access Restricted. Only Super Admins can manage staff accounts.");
        } finally {
            setLoading(false);
        }
    };

    const confirmDelete = (id, name) => {
        setPopup({
            isOpen: true,
            type: 'warning',
            message: `Are you sure you want to delete staff member "${name}"? This will move all their records to system history.`,
            showConfirm: true,
            onConfirm: () => handleDelete(id)
        });
    };

    const handleDelete = async (id) => {
        setPopup(prev => ({ ...prev, isOpen: false }));
        try {
            const result = await staffAPI.delete(id);
            if (result.status === 'success') {
                fetchStaff();
                setPopup({
                    isOpen: true,
                    type: 'success',
                    message: 'Staff member removed successfully.',
                    showConfirm: false,
                    onConfirm: null
                });
            }
        } catch (err) {
            console.error("Failed to delete staff:", err);
            setPopup({
                isOpen: true,
                type: 'error',
                message: 'Error: ' + err.message,
                showConfirm: false,
                onConfirm: null
            });
        }
    };

    const closePopup = () => setPopup(prev => ({ ...prev, isOpen: false }));

    const formatDate = (dateString) => {
        if (!dateString) return '---';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) return <Loader />;

    return (
        <div>
            <Sidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activePage={activePage || "staff"}
            />
            <Popup
                isOpen={popup.isOpen}
                type={popup.type}
                message={popup.message}
                onClose={closePopup}
                onConfirm={popup.onConfirm}
                showConfirm={popup.showConfirm}
            />

            <div className="dashboard-main">
                <Header onMenuClick={() => setSidebarOpen(true)} />

                <main className="staff-view-container">
                    <div className="staff-view-header">
                        <div className="header-info">
                            <h1>Staff Management</h1>
                            <p>Control administrative access and secure system boundaries</p>
                        </div>
                        <div className="header-actions">
                            <div className="search-wrap">
                                <FaSearch />
                                <input
                                    type="text"
                                    placeholder="Find staff by name or email..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <button className="btn-add-staff-prime" onClick={() => navigate('/add-staff')}>
                                <FaUserPlus /> <span>New Staff</span>
                            </button>
                        </div>
                    </div>

                    <div className="staff-summary-grid">
                        <div className="summary-card total">
                            <div className="icon-box"><FaUsers /></div>
                            <div className="data-box">
                                <label>Total Staff</label>
                                <h3>{staff.length}</h3>
                            </div>
                        </div>
                        <div className="summary-card super">
                            <div className="icon-box"><FaShieldAlt /></div>
                            <div className="data-box">
                                <label>Super Admins</label>
                                <h3>{staff.filter(s => s.role === 'super-admin').length}</h3>
                            </div>
                        </div>
                    </div>

                    {error ? (
                        <div className="staff-error-block">
                            <div className="error-content">
                                <FaExclamationTriangle />
                                <h2>Security Alert</h2>
                                <p>{error}</p>
                                <button onClick={() => navigate('/dashboard')} className="btn-back-home">
                                    <FaHome /> Return to Dashboard
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="staff-ledger-card">
                            <div className="table-responsive">
                                <table className="staff-modern-table">
                                    <thead>
                                        <tr>
                                            <th>Administrative Identity</th>
                                            <th>Email Address</th>
                                            <th>Access Role</th>
                                            <th>Onboarding Date</th>
                                            <th>Last Update</th>
                                            <th className="text-right">Operations</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredStaff.length > 0 ? (
                                            filteredStaff.map(member => (
                                                <tr key={member.id}>
                                                    <td>
                                                        <div className="staff-id-group">
                                                            <div className="staff-initials">
                                                                {member.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                                            </div>
                                                            <div className="staff-details">
                                                                <span className="staff-name">{member.name}</span>
                                                                <span className="staff-uuid">ID: #00{member.id}</span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <div className="email-cell">
                                                            <FaEnvelope /> <span>{member.email}</span>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <span className={`staff-role-pill ${member.role}`}>
                                                            {member.role === 'super-admin' ? <FaShieldAlt /> : <FaUserCog />}
                                                            {member.role.toUpperCase()}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <div className="date-cell">
                                                            <FaCalendarAlt /> <span>{formatDate(member.created_at)}</span>
                                                        </div>
                                                    </td>
                                                    <td>{formatDate(member.updated_at)}</td>
                                                    <td>
                                                        <div className="staff-row-actions">
                                                            <button
                                                                className="btn-op edit"
                                                                onClick={() => navigate(`/edit-staff/${member.id}`)}
                                                                title="Modify Account"
                                                            >
                                                                <FaPencilAlt />
                                                            </button>
                                                            <button
                                                                className="btn-op delete"
                                                                onClick={() => confirmDelete(member.id, member.name)}
                                                                title="Revoke Access"
                                                            >
                                                                <FaTrash />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="no-staff-data">
                                                    No administrative staff found matching your criteria.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </main>
                <Footer />
            </div>
        </div>
    );
}
