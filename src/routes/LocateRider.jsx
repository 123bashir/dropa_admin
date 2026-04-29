import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaMapMarkerAlt, FaMotorcycle, FaSignal } from "react-icons/fa";
import Sidebar from "../Components/Sidebar";
import Header from "../Components/Header";
import Footer from "../Components/Footer";
import { riderAPI } from "../utils/api";
import "./Riders.css";

export default function LocateRider({ onNavigate, activePage }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const [rider, setRider] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchRiderLocation();
        
        // Auto-refresh coordinates every 10 seconds for real-time tracking from Redis
        const interval = setInterval(() => {
            fetchRiderLocation(false);
        }, 10000);
        
        return () => clearInterval(interval);
    }, [id]);

    const fetchRiderLocation = async (showLoader = true) => {
        try {
            if (showLoader) setLoading(true);
            const result = await riderAPI.getById(id);
            if (result.status === 'success') {
                const data = result.rider;
                if (!data.latitude || !data.longitude) {
                    setError("Rider has no active coordinates.");
                }
                setRider(data);
            }
        } catch (err) {
            setError("Failed to load rider location.");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="dashboard-main">
            <Sidebar onNavigate={onNavigate} activePage={activePage} />
            <div className="loading-container">Locating rider...</div>
        </div>
    );

    return (
        <div>
            <Sidebar onNavigate={onNavigate} activePage={activePage} />
            <div className="dashboard-main">
                <Header />
                <main className="riders-container">
                    <div className="map-page-header">
                        <button className="btn-back" onClick={() => navigate(-1)}>
                            <FaArrowLeft /> Back
                        </button>
                        <div className="rider-live-status">
                            <div className="rider-avatar-tiny">
                                {rider?.image ? <img src={rider.image} alt={rider.name} /> : <FaMotorcycle />}
                            </div>
                            <div>
                                <h3>{rider?.name} <span className="live-dot"></span></h3>
                                <p><FaSignal /> Live Tracking Enabled</p>
                            </div>
                        </div>
                    </div>

                    <div className="map-view-container">
                        {error ? (
                            <div className="map-error">
                                <FaMapMarkerAlt size={40} />
                                <p>{error}</p>
                                <button onClick={fetchRiderLocation} className="btn-retry">Retry Locate</button>
                            </div>
                        ) : (
                            <div className="map-frame">
                                <iframe
                                    title="Rider Location"
                                    width="100%"
                                    height="600"
                                    frameBorder="0"
                                    src={`https://maps.google.com/maps?q=${rider.latitude},${rider.longitude}&z=15&output=embed`}
                                    allowFullScreen
                                ></iframe>

                                <div className="map-overlay-info">
                                    <div className="overlay-item">
                                        <label>Latitude</label>
                                        <span>{rider.latitude}</span>
                                    </div>
                                    <div className="overlay-item">
                                        <label>Longitude</label>
                                        <span>{rider.longitude}</span>
                                    </div>
                                    <div className="overlay-item">
                                        <label>Last Place</label>
                                        <span>{rider.current_location || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </main>
                <Footer />
            </div>
        </div>
    );
}
