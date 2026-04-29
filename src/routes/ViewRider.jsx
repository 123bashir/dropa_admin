import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    FaMotorcycle,
    FaArrowLeft,
    FaSnowflake,
    FaSun,
    FaPhone,
    FaEnvelope,
    FaMapMarkerAlt,
    FaIdCard,
    FaUniversity,
    FaUser,
    FaExchangeAlt,
    FaMoneyBillWave
} from "react-icons/fa";
import Sidebar from "../Components/Sidebar";
import Header from "../Components/Header";
import Footer from "../Components/Footer";
import Popup from "../Components/Popup";
import { riderAPI, transactionAPI } from "../utils/api";
import "./Riders.css";

export default function ViewRider({ onNavigate, activePage }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const [rider, setRider] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [freezing, setFreezing] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [manualAmount, setManualAmount] = useState("");
    const [processingFinance, setProcessingFinance] = useState(false);
    const [popup, setPopup] = useState({ show: false, type: 'success', message: '' });
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        fetchRiderDetails();
    }, [id]);

    const fetchRiderDetails = async () => {
        try {
            setLoading(true);
            const result = await riderAPI.getById(id);
            if (result.status === 'success') {
                setRider(result.rider);
            }
        } catch (err) {
            setError("Failed to load rider details.");
        } finally {
            setLoading(false);
        }
    };

    const handleToggleFreeze = async () => {
        try {
            setFreezing(true);
            const result = await riderAPI.toggleFreeze(id);
            if (result.status === 'success') {
                setRider(prev => ({ ...prev, isFreezed: !prev.isFreezed }));
                setPopup({ show: true, type: 'success', message: `Rider account ${!rider.isFreezed ? 'freezed' : 'unfreezed'} successfully!` });
            }
        } catch (err) {
            setPopup({ show: true, type: 'error', message: "Failed to update status." });
        } finally {
            setFreezing(false);
        }
    };

    const handleToggleStatus = async () => {
        try {
            setUpdatingStatus(true);
            const newStatus = rider.status === 'approved' ? 'pending' : 'approved';
            const result = await riderAPI.updateStatus(id, newStatus);
            if (result.status === 'success') {
                setRider(prev => ({ ...prev, status: newStatus }));
                setPopup({ show: true, type: 'success', message: `Account status updated to ${newStatus}!` });
            }
        } catch (err) {
            setPopup({ show: true, type: 'error', message: "Failed to update account status." });
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handleManualTransaction = async (type) => {
        const amount = parseFloat(manualAmount);
        if (!manualAmount || isNaN(amount) || amount <= 0) {
            setPopup({ show: true, type: 'error', message: "Please enter a valid amount greater than 0." });
            return;
        }

        // 1. Check for insufficient earnings on DEBIT
        if (type === 'debit' && amount > (rider.earning_amount || 0)) {
            setPopup({
                show: true,
                type: 'error',
                message: `Cannot debit ₦${amount.toLocaleString()}. Rider only has ₦${(rider.earning_amount || 0).toLocaleString()} in their earnings account.`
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
                role: 'rider',
                amount: manualAmount,
                type: type
            });

            if (result.status === 'success') {
                setPopup({ show: true, type: 'success', message: `Manual ${type} successful!` });
                setManualAmount("");
                // Update local earnings
                setRider(prev => ({
                    ...prev,
                    earning_amount: type === 'credit'
                        ? parseFloat(prev.earning_amount || 0) + parseFloat(manualAmount)
                        : parseFloat(prev.earning_amount || 0) - parseFloat(manualAmount)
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
                activePage={activePage}
            />
            <div className="dashboard-main">
                <Header onMenuClick={() => setSidebarOpen(true)} />
                <div className="loading-container">Loading rider info...</div>
            </div>
        </div>
    );

    if (error || !rider) return (
        <div>
            <Sidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activePage={activePage}
            />
            <div className="dashboard-main">
                <Header onMenuClick={() => setSidebarOpen(true)} />
                <div className="error-container">{error || "Rider not found"}</div>
            </div>
        </div>
    );

    return (
        <div>
            <Sidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activePage={activePage}
            />
            <div className="dashboard-main">
                <Header onMenuClick={() => setSidebarOpen(true)} />
                <main className="riders-container">
                    <button className="btn-back" onClick={() => navigate('/riders')}>
                        <FaArrowLeft /> Back to List
                    </button>

                    <div className="rider-detail-grid">
                        {/* Left Column - Profile info */}
                        <div className="rider-card-main">
                            <div className="rider-profile-header">
                                <div className="rider-avatar-large">
                                    {rider.image ? <img src={rider.image} alt={rider.name} /> : <FaMotorcycle size={60} />}
                                </div>
                                <div className="rider-primary-info">
                                    <h1>{rider.name}</h1>
                                    <p className="rider-id">Rider ID: #{rider.id}</p>
                                    <div className="rider-badges">
                                        <span className={`status-badge status-${rider.status === 'approved' ? 'approved' : 'pending'}`}>
                                            Account: {rider.status === 'approved' ? 'Approved' : 'Pending'}
                                        </span>
                                        <span className={`status-badge status-${rider.is_online ? 'online' : 'offline'}`}>
                                            Rider: {rider.is_online ? 'Active' : 'Inactive'}
                                        </span>
                                        <span className={`freeze-badge ${rider.isFreezed ? 'freezed' : 'active'}`}>
                                            {rider.isFreezed ? <FaSnowflake /> : <FaSun />}
                                            {rider.isFreezed ? 'Freezed' : 'Active'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="rider-actions-row">
                                <button
                                    className={`btn-status ${rider.status === 'approved' ? 'pending' : 'approve'}`}
                                    onClick={handleToggleStatus}
                                    disabled={updatingStatus}
                                >
                                    {rider.status === 'approved' ? 'Set as Pending' : 'Approve Account'}
                                </button>
                                <button
                                    className={`btn-freeze ${rider.isFreezed ? 'unfreeze' : 'freeze'}`}
                                    onClick={handleToggleFreeze}
                                    disabled={freezing}
                                >
                                    {rider.isFreezed ? <><FaSun /> Unfreeze</> : <><FaSnowflake /> Freeze</>}
                                </button>
                                {rider.is_online && (
                                    <button className="btn-locate-large" onClick={() => navigate(`/riders/locate/${id}`)}>
                                        <FaMapMarkerAlt /> Locate Live
                                    </button>
                                )}
                            </div>

                            <div className="info-section">
                                <h3><FaUser /> Personal Information</h3>
                                <div className="info-grid">
                                    <div className="info-item">
                                        <label>Full Name</label>
                                        <p>{rider.name}</p>
                                    </div>
                                    <div className="info-item">
                                        <label><FaPhone /> Phone Number</label>
                                        <p>{rider.phone_number}</p>
                                    </div>
                                    <div className="info-item">
                                        <label><FaEnvelope /> Email Address</label>
                                        <p>{rider.email}</p>
                                    </div>
                                    <div className="info-item">
                                        <label><FaIdCard /> NIN Number</label>
                                        <p>{rider.nin || 'Not Provided'}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="info-section">
                                <h3><FaMapMarkerAlt /> Address & Location</h3>
                                <p className="address-text">{rider.address}</p>
                                {rider.current_location && (
                                    <div className="info-item" style={{ marginTop: '1rem' }}>
                                        <label>Last Known Location</label>
                                        <p>{rider.current_location}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Column - Stats & Banking */}
                        <div className="rider-card-side">
                            <div className="side-stat-card">
                                <label>Total Earnings</label>
                                <h2>₦{rider.earning_amount?.toLocaleString()}</h2>
                                <span className="settlement-info">
                                    {rider.isSettled ? "✅ All Settled" : "⏳ Pending Settlement"}
                                </span>
                            </div>

                            <div className="info-section">
                                <h3><FaUniversity /> Banking Details</h3>
                                <div className="bank-info">
                                    <div className="info-item">
                                        <label>Bank Name</label>
                                        <p>{rider.bank_name || 'N/A'}</p>
                                    </div>
                                    <div className="info-item">
                                        <label>Account Name</label>
                                        <p>{rider.account_name || 'N/A'}</p>
                                    </div>
                                    <div className="info-item">
                                        <label>Account Number</label>
                                        <p className="acc-number">{rider.account_number || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="date-info">
                                <p>Joined: {new Date(rider.created_at).toLocaleDateString()}</p>
                                <p>Last Update: {new Date(rider.updated_at).toLocaleDateString()}</p>
                            </div>
                        </div>
                    </div>

                    {/* Finance Management Section */}
                    <div className="finance-management-card">
                        <div className="card-header">
                            <h2><FaMoneyBillWave /> Finance Management</h2>
                            <p>Manually adjust rider earnings (Debit or Refund)</p>
                        </div>
                        <div className="finance-form">
                            <div className="input-group">
                                <label>Amount (₦)</label>
                                <input
                                    type="number"
                                    placeholder="Enter amount..."
                                    value={manualAmount}
                                    onChange={(e) => setManualAmount(e.target.value)}
                                />
                            </div>
                            <div className="action-buttons">
                                <button
                                    className="btn-finance debit"
                                    onClick={() => handleManualTransaction('debit')}
                                    disabled={processingFinance}
                                >
                                    <FaExchangeAlt /> Debit Earnings
                                </button>
                                <button
                                    className="btn-finance credit"
                                    onClick={() => handleManualTransaction('credit')}
                                    disabled={processingFinance}
                                >
                                    <FaMoneyBillWave /> Refund/Credit
                                </button>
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
