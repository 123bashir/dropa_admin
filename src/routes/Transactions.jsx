import React, { useState, useEffect } from 'react';
import { transactionAPI } from '../utils/api';
import { FaCreditCard, FaUser, FaMotorcycle, FaBox, FaExchangeAlt, FaHistory, FaCheckCircle, FaClock, FaSearch } from 'react-icons/fa';
import Sidebar from '../Components/Sidebar';
import Header from '../Components/Header';
import Footer from '../Components/Footer';
import Popup from '../Components/Popup';
import './Transactions.css';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [popup, setPopup] = useState({ show: false, type: 'success', message: '' });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const data = await transactionAPI.getAll();
      if (data.status === 'success') {
        setTransactions(data.transactions);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
      setPopup({ show: true, type: 'error', message: 'Failed to fetch transactions' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      const data = await transactionAPI.updateStatus(id, status);
      if (data.status === 'success') {
        setTransactions(transactions.map(t => t.id === id ? { ...t, status } : t));
        setPopup({ show: true, type: 'success', message: `Transaction status updated to ${status}` });
      }
    } catch (error) {
      console.error('Error updating status:', error);
      setPopup({ show: true, type: 'error', message: 'Failed to update transaction status' });
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredTransactions = transactions.filter(t =>
    t.reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.Customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.Rider?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.id.toString().includes(searchTerm)
  );

  const stats = {
    total: transactions.length,
    volume: transactions.reduce((acc, t) => acc + parseFloat(t.amount || 0), 0),
    success: transactions.filter(t => t.status === 'success').length,
    pending: transactions.filter(t => t.status === 'pending').length,
  };

  return (
    <div>
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activePage="transactions"
      />
      <div className="dashboard-main">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <div className="transactions-container">
          <div className="transactions-header">
            <div className="header-content">
              <h1>Transaction Ledger</h1>
              <p>Global financial records and status management</p>
            </div>
            <div className="search-box">
              <FaSearch />
              <input
                type="text"
                placeholder="Search by ID, Customer, Rider or Reference..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="transaction-stats-grid">
            <div className="tx-stat-card total">
              <div className="stat-icon"><FaHistory /></div>
              <div className="stat-data">
                <label>Total Transactions</label>
                <h2>{stats.total}</h2>
              </div>
            </div>
            <div className="tx-stat-card volume">
              <div className="stat-icon"><FaCreditCard /></div>
              <div className="stat-data">
                <label>Total Volume</label>
                <h2>₦{stats.volume.toLocaleString()}</h2>
              </div>
            </div>
            <div className="tx-stat-card success">
              <div className="stat-icon"><FaCheckCircle /></div>
              <div className="stat-data">
                <label>Completed</label>
                <h2>{stats.success}</h2>
              </div>
            </div>
            <div className="tx-stat-card pending">
              <div className="stat-icon"><FaClock /></div>
              <div className="stat-data">
                <label>Pending Action</label>
                <h2>{stats.pending}</h2>
              </div>
            </div>
          </div>

          <div className="transactions-table-card">
            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading financial records...</p>
              </div>
            ) : (
              <div className="table-overflow">
                <table className="tx-modern-table">
                  <thead>
                    <tr>
                      <th>Transaction Details</th>
                      <th>Parties Involved</th>
                      <th>Amount</th>
                      <th>Classification</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.length > 0 ? (
                      filteredTransactions.map((tx) => (
                        <tr key={tx.id}>
                          <td>
                            <div className="tx-id-badge">
                              <span className="main-id">#{tx.id}</span>
                              <span className="sub-ref">{tx.reference}</span>
                              <span className="date-ts">{new Date(tx.created_at).toLocaleString()}</span>
                            </div>
                          </td>
                          <td>
                            <div className="parties-involved">
                              <div className={`party-item ${tx.Customer ? 'active' : ''}`}>
                                <FaUser />
                                <span>{tx.Customer?.name || 'No Customer'}</span>
                              </div>
                              <div className={`party-item ${tx.Rider ? 'active' : ''}`}>
                                <FaMotorcycle />
                                <span>{tx.Rider?.name || 'No Rider'}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className={`amount-display ${tx.type}`}>
                              {tx.type === 'debit' ? '-' : '+'}₦{parseFloat(tx.amount).toLocaleString()}
                            </div>
                          </td>
                          <td>
                            <div className="classification">
                              <span className={`type-pill ${tx.type}`}>{tx.type.toUpperCase()}</span>
                              <p title={tx.purpose}>{tx.purpose}</p>
                              {tx.Delivery && (
                                <small><FaBox /> Delivery #{tx.Delivery.id}</small>
                              )}
                            </div>
                          </td>
                          <td>
                            <span className={`tx-status-pill ${tx.status}`}>
                              {tx.status}
                            </span>
                          </td>
                          <td>
                            <div className="tx-actions">
                              <select
                                value={tx.status}
                                onChange={(e) => handleUpdateStatus(tx.id, e.target.value)}
                                disabled={updatingId === tx.id}
                                className={`status-select ${tx.status}`}
                              >
                                <option value="pending">Pending</option>
                                <option value="success">Success</option>
                                <option value="failed">Failed</option>
                              </select>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="empty-table">
                          No transactions found matching your search.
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
      <Popup
        isOpen={popup.show}
        type={popup.type}
        message={popup.message}
        onClose={() => setPopup({ ...popup, show: false })}
      />
    </div>
  );
};

export default Transactions;
