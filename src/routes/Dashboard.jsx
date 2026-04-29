import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../Components/Sidebar";
import Header from "../Components/Header";
import Footer from "../Components/Footer";
import { dashboardAPI, formatCurrency } from "../utils/api";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  FaUsers,
  FaMotorcycle,
  FaUserFriends,
  FaBoxOpen,
  FaCalendarDay,
  FaCreditCard,
  FaChartLine,
  FaPlusCircle,
  FaArrowRight,
  FaTag,
  FaCalendarAlt,
  FaChartBar,
  FaChartPie,
  FaClock,
  FaArrowUp,
  FaTachometerAlt,
  FaCheckDouble
} from "react-icons/fa";
import {
  MdDirectionsBike,
  MdOutlinePendingActions,
  MdAttachMoney
} from "react-icons/md";
import "./Dashboard.css";
import Loader from "../Components/Loader";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function Dashboard({ onNavigate, activePage }) {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Safe JSON parsing to handle corrupted sessionStorage
  let user = {};
  try {
    user = JSON.parse(sessionStorage.getItem('user') || '{}');
  } catch (e) {
    console.error('Failed to parse user data, clearing sessionStorage');
    sessionStorage.removeItem('user');
    navigate('/');
  }

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await dashboardAPI.getStats();

      if (result.success) {
        setStats(result.stats);
      }
    } catch (err) {
      console.error("Failed to fetch dashboard stats:", err);
      setError("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  if (error || !stats) {
    return (
      <div>
        <Sidebar onNavigate={onNavigate} activePage={activePage} />
        <div className="dashboard-main">
          <Header />
          <div className="error-container">
            <FaTachometerAlt size={50} color="#ef4444" />
            <p>{error || "Failed to load dashboard"}</p>
            <button onClick={fetchDashboardStats} className="btn-retry">
              <FaClock />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Prepare chart data
  const statusChartData = {
    labels: stats.deliveries_by_status.map(s => s.status.charAt(0).toUpperCase() + s.status.slice(1)),
    datasets: [{
      label: 'Deliveries',
      data: stats.deliveries_by_status.map(s => s.count),
      backgroundColor: [
        'rgba(16, 185, 129, 0.8)',
        'rgba(85, 99, 222, 0.8)',
        'rgba(245, 158, 11, 0.8)',
        'rgba(239, 68, 68, 0.8)',
        'rgba(139, 92, 246, 0.8)',
        'rgba(107, 114, 128, 0.8)',
      ],
      borderWidth: 1,
    }]
  };

  const trendChartData = {
    labels: stats.jobs_trend.map(t => t.date),
    datasets: [{
      label: 'New Jobs',
      data: stats.jobs_trend.map(t => t.count),
      backgroundColor: 'rgba(59, 130, 246, 0.5)',
      borderColor: 'rgb(59, 130, 246)',
      borderWidth: 2,
      fill: true,
      tension: 0.4
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      }
    }
  };

  return (
    <div>
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activePage={activePage || "dashboard"}
      />

      <div className="dashboard-main">
        <Header onMenuClick={() => setSidebarOpen(true)} />

        <main className="dashboard-container">
          {/* Welcome Section */}
          <div className="dashboard-welcome">
            <div className="welcome-content">
              <h1>Welcome back, {user.name || 'Admin'}!</h1>
              <p>Here's what's happening with Dropa logistics today.</p>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="stats-grid">
            <div className="stat-card total-projects">
              <div className="stat-card-icon" style={{ backgroundColor: '#5563de33', color: '#5563de' }}>
                <FaMotorcycle />
              </div>
              <div className="stat-card-content">
                <h3>{stats.total_riders}</h3>
                <p>All Riders</p>
              </div>
            </div>

            <div className="stat-card active-projects">
              <div className="stat-card-icon" style={{ backgroundColor: '#10b98133', color: '#10b981' }}>
                <FaUserFriends />
              </div>
              <div className="stat-card-content">
                <h3>{stats.total_customers}</h3>
                <p>All Clients</p>
              </div>
            </div>

            <div className="stat-card completed-projects">
              <div className="stat-card-icon" style={{ backgroundColor: '#3b82f633', color: '#3b82f6' }}>
                <MdDirectionsBike />
              </div>
              <div className="stat-card-content">
                <h3>{stats.active_riders}</h3>
                <p>Active Riders</p>
              </div>
            </div>

            <div className="stat-card total-budget">
              <div className="stat-card-icon" style={{ backgroundColor: '#f59e0b33', color: '#f59e0b' }}>
                <FaBoxOpen />
              </div>
              <div className="stat-card-content">
                <h3>{stats.active_deliveries}</h3>
                <p>Active Deliveries</p>
              </div>
            </div>

            <div className="stat-card avg-completion">
              <div className="stat-card-icon" style={{ backgroundColor: '#8b5cf633', color: '#8b5cf6' }}>
                <FaCalendarDay />
              </div>
              <div className="stat-card-content">
                <h3>{stats.todays_jobs}</h3>
                <p>Todays Job</p>
              </div>
            </div>

            <div className="stat-card staff-count">
              <div className="stat-card-icon" style={{ backgroundColor: '#ef444433', color: '#ef4444' }}>
                <MdOutlinePendingActions />
              </div>
              <div className="stat-card-content">
                <h3>{stats.pending_transactions}</h3>
                <p>Pending Transaction</p>
              </div>
            </div>
          </div>

          {/* Charts Section */}
          <div className="charts-section">
            <div className="chart-card">
              <h2 className="chart-title">
                <FaChartBar />
                Weekly Jobs Trend
              </h2>
              <div className="chart-container">
                <Line data={trendChartData} options={chartOptions} />
              </div>
            </div>

            <div className="chart-card">
              <h2 className="chart-title">
                <FaChartPie />
                Delivery Status Distribution
              </h2>
              <div className="chart-container">
                <Doughnut data={statusChartData} options={chartOptions} />
              </div>
            </div>
          </div>

          {/* Recent Jobs */}
          <div className="recent-section">
            <div className="recent-header">
              <h2>
                <FaClock />
                Recent Jobs
              </h2>
              <button onClick={() => navigate('/deliveries')} className="btn-view-all">
                View All <FaArrowRight />
              </button>
            </div>
            <div className="recent-projects-grid">
              {stats.recent_deliveries.map(job => (
                <div
                  key={job.id}
                  className="recent-project-card"
                  onClick={() => navigate(`/deliveries/view/${job.id}`)}
                >
                  <div className="recent-project-header">
                    <h3>#{job.id} - {job.recipient_name}</h3>
                    <span className={`status-badge status-${job.status}`}>
                      {job.status}
                    </span>
                  </div>
                  <div className="recent-project-info">
                    <span className="project-type">
                      <FaUserFriends />
                      {job.Customer?.name || 'Unknown'}
                    </span>
                    <span className="project-date">
                      <FaMotorcycle />
                      {job.Rider?.name || 'Not Assigned'}
                    </span>
                  </div>
                  <div className="recent-project-progress" style={{ marginTop: '0.5rem' }}>
                    <p style={{ fontSize: '0.85rem', color: '#666' }}>
                      <FaTag /> {job.pickup_location.substring(0, 30)}...
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>

        <div className="dashboard-footer">
          <Footer />
        </div>
      </div>
    </div>
  );
}
