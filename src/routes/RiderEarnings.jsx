import React, { useState, useEffect } from 'react';
import { earningAPI } from '../utils/api';
import { FaMoneyBillWave, FaMotorcycle, FaBox, FaHistory, FaSearch, FaClock } from 'react-icons/fa';
import Sidebar from '../Components/Sidebar';
import Header from '../Components/Header';
import Footer from '../Components/Footer';
import './RiderEarnings.css';

const RiderEarnings = () => {
    const [earnings, setEarnings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        fetchEarnings();
    }, []);

    const fetchEarnings = async () => {
        try {
            setLoading(true);
            const data = await earningAPI.getAll();
            if (data.status === 'success') {
                setEarnings(data.earnings);
            }
        } catch (error) {
            console.error('Error fetching earnings:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredEarnings = earnings.filter(e =>
        e.Rider?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.Delivery?.recipient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.id.toString().includes(searchTerm)
    );

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0,
        }).format(amount || 0);
    };

    return (
        <div>
            <Sidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activePage="rider-earnings"
            />
            <div className="dashboard-main">
                <Header onMenuClick={() => setSidebarOpen(true)} />
                <div className="earnings-view-container">
                    <div className="earnings-view-header">
                        <div className="header-title">
                            <h1>Rider Earnings</h1>
                            <p>Detailed breakdown of rider incomes, bonuses, and deductions</p>
                        </div>
                        <div className="search-bar">
                            <FaSearch className="search-icon" />
                            <input
                                type="text"
                                placeholder="Search by Rider, Delivery Name or ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="earnings-stats">
                        <div className="stat-card">
                            <span className="label">Total Records</span>
                            <span className="value">{earnings.length}</span>
                        </div>
                        <div className="stat-card">
                            <span className="label">Earnings</span>
                            <span className="value status-success">{earnings.filter(e => e.type === 'earning').length}</span>
                        </div>
                        <div className="stat-card">
                            <span className="label">Bonuses</span>
                            <span className="value status-bonus">{earnings.filter(e => e.type === 'bonus').length}</span>
                        </div>
                    </div>

                    <div className="earnings-table-wrapper">
                        {loading ? (
                            <div className="table-loader">Fetching earnings history...</div>
                        ) : (
                            <div className="table-responsive">
                                <table className="modern-table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Rider</th>
                                            <th>Delivery Name</th>
                                            <th>Amount</th>
                                            <th>Type</th>
                                            <th>Status</th>
                                            <th>Description</th>
                                            <th>Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredEarnings.map((earning) => (
                                            <tr key={earning.id}>
                                                <td>
                                                    <span className="id-tag">#{earning.id}</span>
                                                </td>
                                                <td>
                                                    <div className="rider-block">
                                                        <FaMotorcycle className="icon" />
                                                        <span>{earning.Rider?.name || '---'}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="delivery-block">
                                                        <FaBox className="icon" />
                                                        <span>{earning.Delivery?.recipient_name || 'Manual Adj.'}</span>
                                                        <small className="delivery-id">{earning.delivery_id ? `(#${earning.delivery_id})` : ''}</small>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className={`amount-tag ${earning.type}`}>
                                                        {earning.type === 'deduction' ? '-' : '+'} {formatCurrency(earning.amount)}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className={`type-pill ${earning.type}`}>
                                                        {earning.type.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className={`status-pill ${earning.status}`}>
                                                        {earning.status.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className="description-text">{earning.description}</span>
                                                </td>
                                                <td>
                                                    <div className="date-cell">
                                                        <FaClock className="icon" />
                                                        <span>{new Date(earning.created_at).toLocaleDateString()}</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {filteredEarnings.length === 0 && (
                                            <tr>
                                                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                                                    No earnings records found.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
                <Footer />
            </div>
        </div>
    );
};

export default RiderEarnings;
