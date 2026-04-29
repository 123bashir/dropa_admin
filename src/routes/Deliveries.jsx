import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { deliveryAPI } from '../utils/api';
import { FaBox, FaUser, FaMotorcycle, FaTag, FaClock, FaSearch, FaEye, FaChevronRight } from 'react-icons/fa';
import Sidebar from '../Components/Sidebar';
import Header from '../Components/Header';
import Footer from '../Components/Footer';
import './Deliveries.css';

const Deliveries = () => {
    const navigate = useNavigate();
    const [deliveries, setDeliveries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        fetchDeliveries();
    }, []);

    const fetchDeliveries = async () => {
        try {
            setLoading(true);
            const data = await deliveryAPI.getAll();
            if (data.status === 'success') {
                setDeliveries(data.deliveries);
            }
        } catch (error) {
            console.error('Error fetching deliveries:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'pending': return 'status-pending';
            case 'priced': return 'status-priced';
            case 'approved': return 'status-approved';
            case 'picked_up': return 'status-picked';
            case 'delivered': return 'status-delivered';
            case 'cancelled': return 'status-cancelled';
            default: return '';
        }
    };

    const filteredDeliveries = deliveries.filter(d =>
        d.Customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.Rider?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.recipient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.id.toString().includes(searchTerm)
    );

    return (
        <div>
            <Sidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activePage="deliveries"
            />
            <div className="dashboard-main">
                <Header onMenuClick={() => setSidebarOpen(true)} />
                <div className="deliveries-container">
                    <div className="deliveries-header">
                        <div className="header-title">
                            <h1>Delivery Management</h1>
                            <p>Track and manage all logistics operations</p>
                        </div>
                        <div className="search-bar">
                            <FaSearch className="search-icon" />
                            <input
                                type="text"
                                placeholder="Search by ID, Customer, Rider or Recipient..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="delivery-stats">
                        <div className="stat-box">
                            <span className="stat-label">Total Orders</span>
                            <span className="stat-value">{deliveries.length}</span>
                        </div>
                        <div className="stat-box">
                            <span className="stat-label">Pending</span>
                            <span className="stat-value">{deliveries.filter(d => d.status === 'pending').length}</span>
                        </div>
                        <div className="stat-box">
                            <span className="stat-label">Completed</span>
                            <span className="stat-value">{deliveries.filter(d => d.status === 'delivered').length}</span>
                        </div>
                    </div>

                    <div className="table-wrapper table-responsive">
                        {loading ? (
                            <div className="table-loader">Loading logistics data...</div>
                        ) : (
                            <table className="deliveries-table">
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Assigned Rider</th>
                                        <th>Price</th>
                                        <th>Status</th>
                                        <th>Placed At</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredDeliveries.map((delivery) => (
                                        <tr key={delivery.id}>
                                            <td className="id-cell">#{delivery.id}</td>
                                            <td>
                                                <div className="user-cell">
                                                    <FaUser className="cell-icon" />
                                                    <span>{delivery.Customer?.name || 'Unknown'}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="user-cell">
                                                    <FaMotorcycle className="cell-icon" />
                                                    <span>{delivery.Rider?.name || 'Unassigned'}</span>
                                                </div>
                                            </td>
                                            <td className="price-cell">
                                                <FaTag className="cell-icon" />
                                                <span>{delivery.price ? `₦${parseFloat(delivery.price).toLocaleString()}` : 'N/A'}</span>
                                            </td>
                                            <td>
                                                <span className={`status-pill ${getStatusStyle(delivery.status)}`}>
                                                    {delivery.status.replace('_', ' ').toUpperCase()}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="time-cell">
                                                    <FaClock className="cell-icon" />
                                                    <span>{new Date(delivery.created_at).toLocaleDateString()}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <button
                                                    className="btn-manage"
                                                    onClick={() => navigate(`/deliveries/view/${delivery.id}`)}
                                                >
                                                    Manage <FaChevronRight />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
                <Footer />
            </div>
        </div>
    );
};

export default Deliveries;
