import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import api from '../../api/axios';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/api/admin/users');
      setUsers(data);
    } catch (err) {
      if (err.response && err.response.status !== 404 && err.response.status !== 405) {
        setError(err.response.data?.message || 'Failed to load users.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Stats
  const totalUsers = users.length;
  const admins     = users.filter(u => u.role === 'ADMIN').length;
  const recruiters = users.filter(u => u.role === 'RECRUITER').length;
  const seekers    = users.filter(u => u.role === 'SEEKER').length;

  const statCards = [
    { title: 'Total Users', value: totalUsers, icon: 'bi-people-fill',       color: '#e94560' },
    { title: 'Admins',      value: admins,     icon: 'bi-gear-fill',         color: '#ffc107' },
    { title: 'Recruiters',  value: recruiters, icon: 'bi-person-lines-fill', color: '#0dcaf0' },
    { title: 'Seekers',     value: seekers,    icon: 'bi-person-fill',       color: '#20c997' },
  ];

  const roleBg  = { ADMIN: '#e9456020', RECRUITER: '#0dcaf020', SEEKER: '#ffc10720' };
  const roleClr = { ADMIN: '#e94560',   RECRUITER: '#0dcaf0',   SEEKER: '#ffc107'  };
  const statBg  = { ACTIVE: '#20c99720', BLOCKED: '#dc354520', INACTIVE: '#6c75720a', PENDING: '#ffc10720' };
  const statClr = { ACTIVE: '#20c997',   BLOCKED: '#dc3545',   INACTIVE: '#6c757d',   PENDING: '#ffc107'  };

  return (
    <>
      <Navbar />

      <div className="container-xl py-4 px-4">

        {/* Header */}
        <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2">
          <div>
            <h3 className="fw-bold mb-0" style={{ color: '#1a1a2e' }}>
              <i className="bi bi-gear-fill me-2" style={{ color: '#e94560' }}></i>
              Admin Dashboard
            </h3>
            <small className="text-muted">Manage all platform users</small>
          </div>

          <div className="d-flex gap-2">
            {/* ✅ NEW BUTTON */}
            <button
              className="btn btn-outline-primary fw-semibold px-4"
              onClick={() => navigate('/admin/recruiters')}
            >
              <i className="bi bi-person-check me-1"></i>
              Approve Recruiters
            </button>

            <button
              className="btn btn-sm btn-outline-secondary rounded-3"
              onClick={fetchUsers}
              disabled={loading}
            >
              <i className={`bi bi-arrow-repeat me-1 ${loading ? 'spinner-border spinner-border-sm' : ''}`}></i>
              Refresh
            </button>
          </div>
        </div>

        {/* Stat cards */}
        <div className="row g-3 mb-4">
          {statCards.map(card => (
            <div key={card.title} className="col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4 d-flex align-items-center gap-3">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: 56, height: 56, background: `${card.color}15` }}
                  >
                    <i className={`bi ${card.icon} fs-4`} style={{ color: card.color }}></i>
                  </div>
                  <div>
                    <div className="text-muted small fw-semibold text-uppercase">{card.title}</div>
                    <div className="fs-4 fw-bold" style={{ color: '#1a1a2e' }}>{card.value}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 mb-3">
            <i className="bi bi-exclamation-triangle-fill"></i>
            <span>{error}</span>
          </div>
        )}

        {/* Users table */}
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-header bg-transparent border-0 px-4 pt-4 pb-2">
            <h6 className="fw-bold mb-0" style={{ color: '#1a1a2e' }}>
              <i className="bi bi-people me-2" style={{ color: '#e94560' }}></i>
              All Users
            </h6>
          </div>

          <div className="card-body px-4 pb-4">
            {loading ? (
              <div className="text-center py-4">
                <span className="spinner-border text-secondary"></span>
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-people fs-3 d-block mb-2"></i>
                No users found.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ color: '#6c757d' }}>
                      <th>#</th>
                      <th>Full Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u, idx) => (
                      <tr key={u.id}>
                        <td className="text-muted">{idx + 1}</td>
                        <td className="fw-semibold">{u.full_name || '—'}</td>
                        <td className="text-muted">{u.email}</td>
                        <td>
                          <span
                            className="badge rounded-pill px-3 py-1"
                            style={{ background: roleBg[u.role], color: roleClr[u.role], fontWeight: 600 }}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td>
                          <span
                            className="badge rounded-pill px-3 py-1"
                            style={{ background: statBg[u.status], color: statClr[u.status], fontWeight: 600 }}
                          >
                            {u.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

      </div>
    </>
  );
};

export default AdminDashboard;