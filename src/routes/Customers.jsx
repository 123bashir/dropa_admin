import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerAPI } from '../utils/api';
import { FaUser, FaPhone, FaEnvelope, FaMapMarkerAlt, FaSnowflake, FaSun, FaSearch, FaTrophy, FaCog } from 'react-icons/fa';
import Sidebar from '../Components/Sidebar';
import Header from '../Components/Header';
import Footer from '../Components/Footer';
import Popup from '../Components/Popup';
import './Customers.css';

const Customers = () => {
    const navigate = useNavigate();
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [popup, setPopup] = useState({ show: false, type: 'success', message: '' });
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            setLoading(true);
            const data = await customerAPI.getAll();
            if (data.status === 'success') {
                setCustomers(data.customers);
            }
        } catch (error) {
            console.error('Error fetching customers:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredCustomers = customers.filter(customer =>
        customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone_number.includes(searchTerm)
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
                <div className="customers-container">
                    <div className="customers-header">
                        <div className="header-title">
                            <h1>Customer Management</h1>
                            <p>Manage and monitor all registered customers</p>
                        </div>
                        <div className="search-bar">
                            <FaSearch className="search-icon" />
                            <input
                                type="text"
                                placeholder="Search customers..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="stats-row">
                        <div className="stat-card">
                            <div className="stat-icon total"><FaUser /></div>
                            <div className="stat-info">
                                <h3>Total Customers</h3>
                                <p>{customers.length}</p>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon frozen"><FaSnowflake /></div>
                            <div className="stat-info">
                                <h3>Frozen Accounts</h3>
                                <p>{customers.filter(c => c.isfreezed).length}</p>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon active"><FaTrophy /></div>
                            <div className="stat-info">
                                <h3>Active Accounts</h3>
                                <p>{customers.filter(c => !c.isfreezed).length}</p>
                            </div>
                        </div>
                    </div>

                    <div className="customers-table-wrapper table-responsive">
                        {loading ? (
                            <div className="loading-spinner">Loading customers...</div>
                        ) : (
                            <table className="customers-table">
                                <thead>
                                    <tr>
                                        <th>Profile</th>
                                        <th>Contact Info</th>
                                        <th>Address</th>
                                        <th>Wallet Balance</th>
                                        <th>Account Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredCustomers.length > 0 ? (
                                        filteredCustomers.map((customer) => (
                                            <tr key={customer.id}>
                                                <td>
                                                    <div className="customer-profile">
                                                        <div className="avatar">
                                                            {customer.image_path ? (
                                                                <img src={customer.image_path} alt={customer.name} />
                                                            ) : (
                                                                <div className="avatar-placeholder">{customer.name.charAt(0)}</div>
                                                            )}
                                                        </div>
                                                        <div className="name-info">
                                                            <span className="customer-name">{customer.name}</span>
                                                            <span className="customer-id">ID: #{customer.id}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="contact-info">
                                                        <span><FaPhone /> {customer.phone_number}</span>
                                                        <span><FaEnvelope /> {customer.email}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="address-info">
                                                        <FaMapMarkerAlt /> {customer.address || 'N/A'}
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="balance-text">₦{(customer.amount || 0).toLocaleString()}</span>
                                                </td>
                                                <td>
                                                    <span className={`status-badge ${customer.isfreezed ? 'freezed' : 'active'}`}>
                                                        {customer.isfreezed ? <FaSnowflake /> : <FaSun />}
                                                        {customer.isfreezed ? 'Freezed' : 'Active'}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button
                                                        className="btn-action manage"
                                                        onClick={() => navigate(`/customers/view/${customer.id}`)}
                                                    >
                                                        <FaCog /> Manage Account
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="no-results">No customers found</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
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
};

export default Customers;
