import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { deliveryAPI } from '../utils/api';
import { FaArrowLeft, FaBox, FaUser, FaMotorcycle, FaMapMarkerAlt, FaCalendarAlt, FaClock, FaTag, FaCheckCircle, FaTrash } from 'react-icons/fa';
import Sidebar from '../Components/Sidebar';
import Header from '../Components/Header';
import Footer from '../Components/Footer';
import './ViewDelivery.css';

const ViewDelivery = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [delivery, setDelivery] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        fetchDelivery();
    }, [id]);

    const fetchDelivery = async () => {
        try {
            setLoading(true);
            const data = await deliveryAPI.getById(id);
            if (data.status === 'success') {
                setDelivery(data.delivery);
            }
        } catch (error) {
            console.error('Error fetching delivery:', error);
        } finally {
            setLoading(false);
        }
    };


    if (loading) return (
        <div>
            <Sidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activePage="deliveries"
            />
            <div className="dashboard-main">
                <Header onMenuClick={() => setSidebarOpen(true)} />
                <div className="delivery-view-loader">Loading order details...</div>
            </div>
        </div>
    );

    if (!delivery) return (
        <div>
            <Sidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activePage="deliveries"
            />
            <div className="dashboard-main">
                <Header onMenuClick={() => setSidebarOpen(true)} />
                <div className="delivery-view-error">Order not found.</div>
            </div>
        </div>
    );

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleString('en-NG', {
            dateStyle: 'medium',
            timeStyle: 'short'
        });
    };

    return (
        <div>
            <Sidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activePage="deliveries"
            />
            <div className="dashboard-main">
                <Header onMenuClick={() => setSidebarOpen(true)} />
                <div className="view-delivery-container">
                    <div className="view-delivery-header">
                        <button className="btn-back" onClick={() => navigate('/deliveries')}>
                            <FaArrowLeft /> Back to Deliveries
                        </button>
                        <div className="header-actions">
                            <span className={`status-badge detail-page ${delivery.status}`}>
                                {delivery.status.toUpperCase()}
                            </span>
                        </div>
                    </div>

                    <div className="delivery-grid">
                        {/* Main Content */}
                        <div className="delivery-main">
                            <div className="detail-card">
                                <div className="card-header">
                                    <h2><FaMapMarkerAlt /> Logistics Route</h2>
                                </div>
                                <div className="route-details">
                                    <div className="route-item">
                                        <div className="route-icon pickup"></div>
                                        <div className="route-content">
                                            <label>Pickup Location</label>
                                            <p>{delivery.pickup_location}</p>
                                        </div>
                                    </div>
                                    <div className="route-line"></div>
                                    <div className="route-item">
                                        <div className="route-icon dropoff"></div>
                                        <div className="route-content">
                                            <label>Drop-off Location</label>
                                            <p>{delivery.dropoff_location}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="detail-card">
                                <div className="card-header">
                                    <h2><FaBox /> Package Information</h2>
                                </div>
                                <div className="package-grid">
                                    <div className="info-item">
                                        <label>Recipient Name</label>
                                        <p>{delivery.recipient_name}</p>
                                    </div>
                                    <div className="info-item">
                                        <label>Price</label>
                                        <p className="price-highlight">{delivery.price ? `₦${parseFloat(delivery.price).toLocaleString()}` : 'Not Priced'}</p>
                                    </div>
                                    {delivery.package_image && (
                                        <div className="info-item full-width">
                                            <label>Package Image</label>
                                            <div className="package-img-wrapper">
                                                <img src={delivery.package_image} alt="Package" />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Sidebar Sticky Profile */}
                        <div className="delivery-side">
                            <div className="detail-card profile-card">
                                <div className="card-header">
                                    <h2><FaUser /> Customer</h2>
                                </div>
                                <div className="user-info">
                                    <h3>{delivery.Customer?.name}</h3>
                                    <p>{delivery.Customer?.phone_number}</p>
                                    <p>{delivery.Customer?.email}</p>
                                </div>
                            </div>

                            <div className="detail-card profile-card">
                                <div className="card-header">
                                    <h2><FaMotorcycle /> Rider</h2>
                                </div>
                                <div className="user-info">
                                    {delivery.Rider ? (
                                        <>
                                            <h3>{delivery.Rider?.name}</h3>
                                            <p>{delivery.Rider?.phone_number}</p>
                                            <p>{delivery.Rider?.email}</p>
                                        </>
                                    ) : (
                                        <p className="not-assigned">No rider assigned yet</p>
                                    )}
                                </div>
                            </div>

                            <div className="detail-card">
                                <div className="card-header">
                                    <h2><FaClock /> Timeline</h2>
                                </div>
                                <div className="timeline-list">
                                    <div className="timeline-item">
                                        <span className="time-label">Created:</span>
                                        <span className="time-value">{formatDate(delivery.created_at)}</span>
                                    </div>
                                    <div className="timeline-item">
                                        <span className="time-label">Approved:</span>
                                        <span className="time-value">{formatDate(delivery.approved_at)}</span>
                                    </div>
                                    <div className="timeline-item">
                                        <span className="time-label">Delivered:</span>
                                        <span className="time-value">{formatDate(delivery.delivered_at)}</span>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
                <Footer />
            </div>
        </div>
    );
};

export default ViewDelivery;
