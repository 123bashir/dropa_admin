import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaEdit, FaTrash, FaTimes } from "react-icons/fa";
import Sidebar from "../Components/Sidebar";
import Header from "../Components/Header";
import Footer from "../Components/Footer";
import { projectAPI, formatCurrency } from "../utils/api";
import "./ViewProject.css";

export default function ViewProject({ onNavigate, activePage }) {
    const { id } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    useEffect(() => {
        fetchProject();
    }, [id]);

    const fetchProject = async () => {
        try {
            const result = await projectAPI.getById(id);
            if (result.success) {
                setProject(result.project);
            } else {
                alert("Project not found");
                navigate('/projects');
            }
        } catch (error) {
            console.error("Failed to fetch project:", error);
            alert("Failed to load project");
            navigate('/projects');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        try {
            const result = await projectAPI.delete(id);
            if (result.success) {
                alert("Project deleted successfully");
                navigate('/projects');
            }
        } catch (error) {
            console.error("Failed to delete project:", error);
            alert("Failed to delete project");
        }
    };

    const openLightbox = (index) => {
        setCurrentImageIndex(index);
        setLightboxOpen(true);
    };

    const closeLightbox = () => {
        setLightboxOpen(false);
    };

    const nextImage = () => {
        const images = Array.isArray(project.images) ? project.images : JSON.parse(project.images || '[]');
        setCurrentImageIndex((currentImageIndex + 1) % images.length);
    };

    const prevImage = () => {
        const images = Array.isArray(project.images) ? project.images : JSON.parse(project.images || '[]');
        setCurrentImageIndex((currentImageIndex - 1 + images.length) % images.length);
    };

    if (loading) {
        return (
            <div>
                <Sidebar onNavigate={onNavigate} activePage={activePage} />
                <div className="dashboard-main">
                    <Header />
                    <div className="loading-container">
                        <div className="spinner"></div>
                        <p>Loading project...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!project) {
        return null;
    }

    const images = Array.isArray(project.images) ? project.images : JSON.parse(project.images || '[]');
    const milestones = Array.isArray(project.milestones) ? project.milestones : JSON.parse(project.milestones || '[]');

    return (
        <div>
            <Sidebar onNavigate={onNavigate} activePage={activePage} />
            <div className="dashboard-main">
            <Header />

            <main className="view-project-container">
                {/* Header Actions */}
                <div className="project-header">
                    <button className="btn-back" onClick={() => navigate('/projects')}>
                        <FaArrowLeft /> Back to Projects
                    </button>
                    <div className="header-actions">
                        <button className="btn-edit" onClick={() => navigate(`/projects/edit/${id}`)}>
                            <FaEdit /> Edit Project
                        </button>
                        <button className="btn-delete" onClick={() => setShowDeleteConfirm(true)}>
                            <FaTrash /> Delete
                        </button>
                    </div>
                </div>

                {/* Project Title */}
                <div className="project-title-section">
                    <h1>{project.name}</h1>
                    <div className="project-meta">
                        <span className={`status-badge status-${project.status.toLowerCase().replace(' ', '-')}`}>
                            {project.status}
                        </span>
                        <span className="type-badge">{project.type}</span>
                    </div>
                </div>

                {/* Image Gallery */}
                {images.length > 0 && (
                    <div className="image-gallery-section">
                        <h2>Project Gallery</h2>
                        <div className="gallery-grid">
                            {images.map((img, index) => (
                                <div
                                    key={index}
                                    className="gallery-item"
                                    onClick={() => openLightbox(index)}
                                >
                                    <img src={img} alt={`Project ${index + 1}`} />
                                    <div className="gallery-overlay">
                                        <span>View Full Size</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Project Details Grid */}
                <div className="project-details-grid">
                    {/* Overview */}
                    <div className="detail-card">
                        <h3>Overview</h3>
                        <p>{project.description || "No description provided"}</p>
                    </div>

                    {/* Client & Location */}
                    <div className="detail-card">
                        <h3>Client & Location</h3>
                        <div className="detail-row">
                            <span className="label">Client:</span>
                            <span className="value">{project.client}</span>
                        </div>
                        <div className="detail-row">
                            <span className="label">Location:</span>
                            <span className="value">{project.location}</span>
                        </div>
                        {project.address && (
                            <div className="detail-row">
                                <span className="label">Address:</span>
                                <span className="value">{project.address}</span>
                            </div>
                        )}
                    </div>

                    {/* Timeline */}
                    <div className="detail-card">
                        <h3>Timeline</h3>
                        <div className="detail-row">
                            <span className="label">Start Date:</span>
                            <span className="value">{new Date(project.start_date).toLocaleDateString()}</span>
                        </div>
                        <div className="detail-row">
                            <span className="label">End Date:</span>
                            <span className="value">{new Date(project.end_date).toLocaleDateString()}</span>
                        </div>
                        <div className="detail-row">
                            <span className="label">Completion:</span>
                            <span className="value">{project.completion_percentage}%</span>
                        </div>
                        <div className="progress-bar">
                            <div
                                className="progress-fill"
                                style={{ width: `${project.completion_percentage}%` }}
                            ></div>
                        </div>
                    </div>

                    {/* Budget */}
                    <div className="detail-card">
                        <h3>Budget</h3>
                        <div className="detail-row">
                            <span className="label">Total Budget:</span>
                            <span className="value">{formatCurrency(project.total_budget)}</span>
                        </div>
                        <div className="detail-row">
                            <span className="label">Spent:</span>
                            <span className="value">{formatCurrency(project.spent_budget)}</span>
                        </div>
                        <div className="detail-row">
                            <span className="label">Remaining:</span>
                            <span className="value">{formatCurrency(project.total_budget - project.spent_budget)}</span>
                        </div>
                    </div>

                    {/* Team */}
                    <div className="detail-card">
                        <h3>Team</h3>
                        <div className="detail-row">
                            <span className="label">Project Manager:</span>
                            <span className="value">{project.project_manager}</span>
                        </div>
                        {project.team_members && (
                            <div className="detail-row">
                                <span className="label">Team Members:</span>
                                <span className="value">{project.team_members}</span>
                            </div>
                        )}
                    </div>

                    {/* Milestones */}
                    {milestones.length > 0 && (
                        <div className="detail-card full-width">
                            <h3>Milestones</h3>
                            <div className="milestones-list">
                                {milestones.map((milestone, index) => (
                                    <div key={index} className={`milestone-item ${milestone.completed ? 'completed' : ''}`}>
                                        <div className="milestone-icon">
                                            {milestone.completed ? '✓' : '○'}
                                        </div>
                                        <div className="milestone-content">
                                            <h4>{milestone.name}</h4>
                                            <p>{new Date(milestone.date).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <div className="dashboard-footer">
                <Footer />
            </div>
        </div>

        {/* Lightbox */ }
        {
            lightboxOpen && images.length > 0 && (
                <div className="lightbox-overlay" onClick={closeLightbox}>
                    <button className="lightbox-close" onClick={closeLightbox}>
                        <FaTimes />
                    </button>
                    <button className="lightbox-prev" onClick={(e) => { e.stopPropagation(); prevImage(); }}>
                        ❮
                    </button>
                    <img
                        src={images[currentImageIndex]}
                        alt={`Project ${currentImageIndex + 1}`}
                        onClick={(e) => e.stopPropagation()}
                    />
                    <button className="lightbox-next" onClick={(e) => { e.stopPropagation(); nextImage(); }}>
                        ❯
                    </button>
                    <div className="lightbox-counter">
                        {currentImageIndex + 1} / {images.length}
                    </div>
                </div>
            )
        }

        {/* Delete Confirmation Modal */ }
        {
            showDeleteConfirm && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Delete Project?</h3>
                        <p>Are you sure you want to delete "{project.name}"? This action cannot be undone.</p>
                        <div className="modal-actions">
                            <button className="btn-cancel" onClick={() => setShowDeleteConfirm(false)}>
                                Cancel
                            </button>
                            <button className="btn-confirm-delete" onClick={handleDelete}>
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )
        }
        </div>
    );
}
