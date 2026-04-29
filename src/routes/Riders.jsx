import React, { useState, useEffect } from "react";
import { FaMotorcycle, FaEye, FaMapMarkerAlt, FaSnowflake, FaSun } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Sidebar from "../Components/Sidebar";
import Header from "../Components/Header";
import Footer from "../Components/Footer";
import { riderAPI } from "../utils/api";
import "./Riders.css";

export default function Riders({ onNavigate, activePage }) {
    const [riders, setRiders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchRiders();
    }, []);

    const fetchRiders = async () => {
        try {
            setLoading(true);
            const result = await riderAPI.getAll();
            if (result.status === 'success') {
                setRiders(result.riders);
            }
        } catch (err) {
            setError("Failed to load riders.");
        } finally {
            setLoading(false);
        }
    };

    const filteredRiders = riders.filter(rider =>
        rider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rider.phone_number.includes(searchQuery)
    );

    return (
        <div>
            <Sidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activePage={activePage || "riders"}
            />
            <div className="dashboard-main">
                <Header onMenuClick={() => setSidebarOpen(true)} />
                <main className="riders-container">
                    <div className="riders-header">
                        <div>
                            <h1>Rider Management</h1>
                            <p>Manage and monitor all registration riders</p>
                        </div>
                        <div className="search-box">
                            <input
                                type="text"
                                placeholder="Search riders..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    {loading ? (
                        <div className="loading-container">Loading...</div>
                    ) : error ? (
                        <div className="error-container">{error}</div>
                    ) : (
                        <div className="riders-table-container table-responsive">
                            <table className="riders-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Earning Amount</th>
                                        <th>Account-Status</th>
                                        <th>Rider-Status</th>
                                        <th>Freezing Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredRiders.map(rider => (
                                        <tr key={rider.id}>
                                            <td>
                                                <div className="rider-cell">
                                                    <div className="rider-avatar-small">
                                                        {rider.image ? <img src={rider.image} alt={rider.name} /> : <FaMotorcycle />}
                                                    </div>
                                                    <span>{rider.name}</span>
                                                </div>
                                            </td>
                                            <td>₦{rider.earning_amount?.toLocaleString()}</td>
                                            <td>
                                                <span className={`status-badge status-${rider.status === 'approved' ? 'approved' : 'pending'}`}>
                                                    {rider.status === 'approved' ? 'Approved' : 'Pending'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`status-badge status-${rider.is_online ? 'online' : 'offline'}`}>
                                                    {rider.is_online ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`freeze-badge ${rider.isFreezed ? 'freezed' : 'active'}`}>
                                                    {rider.isFreezed ? <><FaSnowflake /> Freezed</> : <><FaSun /> Active</>}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="action-buttons">
                                                    <button
                                                        className="btn-manage"
                                                        onClick={() => navigate(`/riders/view/${rider.id}`)}
                                                    >
                                                        <FaEye /> Manage
                                                    </button>
                                                    {rider.is_online && rider.latitude && rider.longitude ? (
                                                        <button
                                                            className="btn-locate"
                                                            onClick={() => navigate(`/riders/locate/${rider.id}`)}
                                                        >
                                                            <FaMapMarkerAlt /> Locate
                                                        </button>
                                                    ) : (
                                                        <button className="btn-locate disabled" disabled>
                                                            NotActive
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </main>
                <Footer />
            </div>
        </div>
    );
}
