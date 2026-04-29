import React from 'react';
import { FaSpinner, FaMotorcycle } from 'react-icons/fa';
import './Loader.css';

const Loader = () => {
    return (
        <div className="modern-loader-container">
            <div className="loader-content">
                <div className="icon-wrapper">
                    <FaMotorcycle className="static-icon" />
                    <FaSpinner className="spinning-icon" />
                </div>
                <h3 className="loader-text">Dropa</h3>
                <p className="loader-subtext">Swift and Reliable Logistics Solutions...</p>
            </div>
        </div>
    );
};

export default Loader;
