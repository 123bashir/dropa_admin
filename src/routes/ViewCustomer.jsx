import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    FaUser,
    FaArrowLeft,
    FaSnowflake,
    FaSun,
    FaPhone,
    FaEnvelope,
    FaMapMarkerAlt,
    FaExchangeAlt,
    FaMoneyBillWave,
    FaCreditCard,
    FaHistory
} from "react-icons/fa";
import Sidebar from "../Components/Sidebar";
import Header from "../Components/Header";
import Footer from "../Components/Footer";
import Popup from "../Components/Popup";
import { customerAPI, transactionAPI } from "../utils/api";
import "./ViewCustomer.css";

export default function ViewCustomer() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [customer, setCustomer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [freezing, setFreezing] = useState(false);
    const [manualAmount, setManualAmount] = useState("");
    const [processingFinance, setProcessingFinance] = useState(false);
    const [popup, setPopup] = useState({ show: false, type: 'success', message: '' });
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        fetchCustomerDetails();
    }, [id]);

    const fetchCustomerDetails = async () => {
        try {
            setLoading(true);
            const result = await customerAPI.getById(id);
            if (result.status === 'success') {
                setCustomer(result.customer);
            }
        } catch (err) {
            setError("Failed to load customer details.");
        } finally {
            setLoading(false);
        }
    };

    const handleToggleFreeze = async () => {
        try {
            setFreezing(true);
            const result = await customerAPI.toggleFreeze(id);
            if (result.status === 'success') {
                setCustomer(prev => ({ ...prev, isfreezed: !prev.isfreezed }));
                setPopup({ show: true, type: 'success', message: `Customer account ${!customer.isfreezed ? 'freezed' : 'unfreezed'} successfully!` });
            }
        } catch (err) {
            setPopup({ show: true, type: 'error', message: "Failed to update status." });
        } finally {
            setFreezing(false);
        }
    };

    const handleManualTransaction = async (type) => {
        const amount = parseFloat(manualAmount);
        if (!manualAmount || isNaN(amount) || amount <= 0) {
            setPopup({ show: true, type: 'error', message: "Please enter a valid amount greater than 0." });
            return;
        }

        // 1. Check for insufficient funds on DEBIT
        if (type === 'debit' && amount > (customer.amount || 0)) {
            setPopup({
                show: true,
                type: 'error',
                message: `Cannot debit ₦${amount.toLocaleString()}. Customer only has ₦${(customer.amount || 0).toLocaleString()} in their wallet.`
            });
            return;
        }

        // 2. Safeguard for unusually large transactions (Confirmation)
        if (amount > 500000) {
            const confirmed = window.confirm(`You are about to ${type} a large amount: ₦${amount.toLocaleString()}. Are you sure?`);
            if (!confirmed) return;
        }

        try {
            setProcessingFinance(true);
            const result = await transactionAPI.manual({
                userId: id,
                role: 'customer',
                amount: manualAmount,
                type: type
            });

            if (result.status === 'success') {
                setPopup({ show: true, type: 'success', message: `Manual ${type} successful!` });
                setManualAmount("");
                // Update local balance
                setCustomer(prev => ({
                    ...prev,
                    amount: result.newBalance
                }));
            } else {
                setPopup({ show: true, type: 'error', message: result.message || "Failed to process transaction" });
            }
        } catch (err) {
            console.error(err);
            setPopup({ show: true, type: 'error', message: "An error occurred during transaction" });
        } finally {
            setProcessingFinance(false);
        }
    };

    if (loading) return (
        <div>
            <Sidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activePage="customers"
            />
            <div className="dashboard-main">
                <Header onMenuClick={() => setSidebarOpen(true)} />
                <div className="loading-container">Loading customer info...</div>
            </div>
        </div>
    );

    if (error || !customer) return (
        <div>
            <Sidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activePage="customers"
            />
            <div className="dashboard-main">
                <Header onMenuClick={() => setSidebarOpen(true)} />
                <div className="error-container">{error || "Customer not found"}</div>
                <Footer />
            </div>
        </div>
    );

    return (
        <div>
            <Sidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activePage="customers"
            />
            <div className="dashboard-main">
                <Header onMenuClick={() => setSidebarOpen(true)} />
                <main className="view-customer-container">
                    <button className="btn-back" onClick={() => navigate('/customers')}>
                        <FaArrowLeft /> Back to List
                    </button>

                    <div className="customer-detail-grid">
                        {/* Left Column - Profile info */}
                        <div className="customer-card-main">
                            <div className="customer-profile-header">
                                <div className="customer-avatar-large">
                                    {customer.image_path ? (
                                        <img src={customer.image_path} alt={customer.name} />
                                    ) : (
                                        <div className="avatar-placeholder">{customer.name.charAt(0)}</div>
                                    )}
                                </div>
                                <div className="customer-primary-info">
                                    <h1>{customer.name}</h1>
                                    <p className="customer-id">Customer ID: #{customer.id}</p>
                                    <div className="customer-badges">
                                        <span className={`status-badge ${customer.isfreezed ? 'freezed' : 'active'}`}>
                                            {customer.isfreezed ? <FaSnowflake /> : <FaSun />}
                                            {customer.isfreezed ? 'Account Freezed' : 'Account Active'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="customer-actions-row">
                                <button
                                    className={`btn-action-large ${customer.isfreezed ? 'unfreeze' : 'freeze'}`}
                                    onClick={handleToggleFreeze}
                                    disabled={freezing}
                                >
                                    {customer.isfreezed ? <><FaSun /> Unfreeze Account</> : <><FaSnowflake /> Freeze Account</>}
                                </button>
                            </div>

                            <div className="info-section">
                                <h3><FaUser /> Personal Information</h3>
                                <div className="info-grid">
                                    <div className="info-item">
                                        <label>Full Name</label>
                                        <p>{customer.name}</p>
                                    </div>
                                    <div className="info-item">
                                        <label><FaPhone /> Phone Number</label>
                                        <p>{customer.phone_number}</p>
                                    </div>
                                    <div className="info-item">
                                        <label><FaEnvelope /> Email Address</label>
                                        <p>{customer.email}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="info-section">
                                <h3><FaMapMarkerAlt /> Address</h3>
                                <p className="address-text">{customer.address || 'Address not provided'}</p>
                            </div>
                        </div>

                        {/* Right Column - Wallet & Quick Actions */}
                        <div className="customer-card-side">
                            <div className="side-stat-card">
                                <label>Wallet Balance</label>
                                <h2>₦{(customer.amount || 0).toLocaleString()}</h2>
                                <span className="wallet-tagline">Funds available for deliveries</span>
                            </div>

                            <div className="finance-management-section">
                                <h3><FaMoneyBillWave /> Finance Management</h3>
                                <p>Manually adjust wallet balance</p>
                                <div className="finance-form">
                                    <div className="input-group">
                                        <label>Amount (₦)</label>
                                        <input
                                            type="number"
                                            placeholder="0.00"
                                            value={manualAmount}
                                            onChange={(e) => setManualAmount(e.target.value)}
                                        />
                                    </div>
                                    <div className="action-buttons-vertical">
                                        <button
                                            className="btn-finance credit"
                                            onClick={() => handleManualTransaction('credit')}
                                            disabled={processingFinance}
                                        >
                                            <FaMoneyBillWave /> Refund / Credit
                                        </button>
                                        <button
                                            className="btn-finance debit"
                                            onClick={() => handleManualTransaction('debit')}
                                            disabled={processingFinance}
                                        >
                                            <FaExchangeAlt /> Debit Wallet
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="date-info">
                                <p>Member Since: {customer.created_at ? new Date(customer.created_at).toLocaleDateString() : 'N/A'}</p>
                            </div>
                        </div>
                    </div>
                </main>
                <Footer />
            </div>

            <Popup
                isOpen={popup.show}
                type={popup.type}
                message={popup.message}
                onClose={() => setPopup({ ...popup, show: false })}
            />
        </div>
    );
}
