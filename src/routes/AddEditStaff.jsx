import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Sidebar from "../Components/Sidebar";
import Header from "../Components/Header";
import Footer from "../Components/Footer";
import { staffAPI } from "../utils/api";
import { FaShieldAlt, FaUserTie, FaEnvelope, FaLock, FaArrowLeft, FaExclamationCircle } from "react-icons/fa";
import Popup from "../Components/Popup";
import "./AddEditStaff.css";

export default function AddEditStaff({ onNavigate, activePage }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = Boolean(id);

    const [loading, setLoading] = useState(isEditMode);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});
    const [popup, setPopup] = useState({ isOpen: false, type: 'success', message: '' });
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "admin"
    });

    useEffect(() => {
        if (isEditMode) {
            fetchStaff();
        }
    }, [id]);

    const fetchStaff = async () => {
        try {
            const result = await staffAPI.getById(id);
            if (result.status === 'success') {
                const staff = result.staff;
                setFormData({
                    name: staff.name || "",
                    email: staff.email || "",
                    password: "",
                    confirmPassword: "",
                    role: staff.role || "admin"
                });
            }
        } catch (error) {
            console.error("Failed to fetch staff:", error);
            setPopup({ isOpen: true, type: 'error', message: 'Failed to load staff data' });
            setTimeout(() => navigate('/staff'), 2000);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = "Full name is required";
        if (!formData.email.trim()) newErrors.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Invalid email format";

        if (!isEditMode) {
            if (!formData.password) newErrors.password = "Password is required";
            else if (formData.password.length < 8) newErrors.password = "Minimum 8 characters required";
        }

        if (formData.password && formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setSubmitting(true);
        try {
            const payload = {
                name: formData.name,
                email: formData.email,
                role: formData.role
            };
            if (formData.password) payload.password = formData.password;

            const result = isEditMode ? await staffAPI.update(id, payload) : await staffAPI.create(payload);

            if (result.status === 'success') {
                setPopup({
                    isOpen: true,
                    type: 'success',
                    message: `Staff member ${isEditMode ? 'updated' : 'created'} successfully!`
                });
                setTimeout(() => navigate('/staff'), 1500);
            }
        } catch (error) {
            console.error("Staff Save Error:", error);
            setPopup({ isOpen: true, type: 'error', message: error.message || 'Operation failed' });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <div className="admin-loading-screen">
            <div className="spinner"></div>
            <p>Synchronizing with server...</p>
        </div>
    );

    return (
        <div>
            <Sidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activePage={activePage || (isEditMode ? "staff" : "add-staff")}
            />
            <Popup
                isOpen={popup.isOpen}
                type={popup.type}
                message={popup.message}
                onClose={() => setPopup({ ...popup, isOpen: false })}
            />

            <div className="dashboard-main">
                <Header onMenuClick={() => setSidebarOpen(true)} />
                <main className="staff-form-view">
                    <div className="form-access-header">
                        <button className="btn-return" onClick={() => navigate('/staff')}>
                            <FaArrowLeft /> Exit to Records
                        </button>
                        <div className="form-title-block">
                            <h1>{isEditMode ? "Account Modification" : "Security Onboarding"}</h1>
                            <p>{isEditMode ? `Updating credentials for ID #00${id}` : "Configure new administrative gateway access"}</p>
                        </div>
                    </div>

                    <div className="staff-form-card">
                        <form onSubmit={handleSubmit}>
                            <div className="form-grid">
                                <div className="form-section">
                                    <h3 className="section-label"><FaUserTie /> Identity Details</h3>
                                    <div className="input-field">
                                        <label>Full Administrative Name</label>
                                        <div className={`input-wrap ${errors.name ? 'has-error' : ''}`}>
                                            <FaUserTie />
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                placeholder="e.g. Abubakar Musa"
                                            />
                                        </div>
                                        {errors.name && <span className="err-hint">{errors.name}</span>}
                                    </div>

                                    <div className="input-field">
                                        <label>Registered Email Address</label>
                                        <div className={`input-wrap ${errors.email ? 'has-error' : ''}`}>
                                            <FaEnvelope />
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                placeholder="admin@dropa.com"
                                            />
                                        </div>
                                        {errors.email && <span className="err-hint">{errors.email}</span>}
                                    </div>
                                </div>

                                <div className="form-section">
                                    <h3 className="section-label"><FaLock /> Access Configuration</h3>
                                    <div className="input-field">
                                        <label>Access Level</label>
                                        <div className="input-wrap">
                                            <FaShieldAlt />
                                            <select name="role" value={formData.role} onChange={handleChange}>
                                                <option value="admin">ADMINISTRATOR</option>
                                                <option value="super-admin">SUPER ADMINISTRATOR</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="input-field">
                                        <label>Set Secure Password {isEditMode && "(Optional)"}</label>
                                        <div className={`input-wrap ${errors.password ? 'has-error' : ''}`}>
                                            <FaLock />
                                            <input
                                                type="password"
                                                name="password"
                                                value={formData.password}
                                                onChange={handleChange}
                                                placeholder="••••••••"
                                            />
                                        </div>
                                        {errors.password && <span className="err-hint">{errors.password}</span>}
                                    </div>

                                    <div className="input-field">
                                        <label>Confirm Password</label>
                                        <div className={`input-wrap ${errors.confirmPassword ? 'has-error' : ''}`}>
                                            <FaLock />
                                            <input
                                                type="password"
                                                name="confirmPassword"
                                                value={formData.confirmPassword}
                                                onChange={handleChange}
                                                placeholder="••••••••"
                                            />
                                        </div>
                                        {errors.confirmPassword && <span className="err-hint">{errors.confirmPassword}</span>}
                                    </div>
                                </div>
                            </div>

                            <div className="form-submit-footer">
                                <p className="security-notice">
                                    <FaExclamationCircle /> All actions performed by this account will be logged in the system audit trail.
                                </p>
                                <div className="footer-btns">
                                    <button type="button" className="btn-alt" onClick={() => navigate('/staff')}>Discard</button>
                                    <button type="submit" className="btn-prime" disabled={submitting}>
                                        {submitting ? "Processing..." : (isEditMode ? "Save Changes" : "Complete Onboarding")}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </main>
                <Footer />
            </div>
        </div>
    );
}
