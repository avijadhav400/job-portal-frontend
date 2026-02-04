import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import api from '../../api/axios';

const SeekerDashboard = () => {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/api/seeker/jobs/applied');
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.response && err.response.status !== 404 && err.response.status !== 405) {
        setError(err.response.data?.message || 'Failed to load applications.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  /* ───── Stats ───── */
  const total       = applications.length;
  const applied     = applications.filter(a => a.applicationStatus === 'APPLIED').length;
  const shortlisted = applications.filter(a => a.applicationStatus === 'SHORTLISTED').length;
  const rejected    = applications.filter(a => a.applicationStatus === 'REJECTED').length;

  const statCards = [
    { title: 'Total Applied', value: total,       icon: 'bi-envelope-fill', color: '#e94560' },
    { title: 'Pending',       value: applied,     icon: 'bi-clock-fill',    color: '#0dcaf0' },
    { title: 'Shortlisted',   value: shortlisted, icon: 'bi-star-fill',     color: '#20c997' },
    { title: 'Rejected',      value: rejected,    icon: 'bi-x-circle-fill', color: '#ffc107' },
  ];

  const statusBg = {
    APPLIED: '#0dcaf020',
    SHORTLISTED: '#20c99720',
    REJECTED: '#e9456020',
  };

  const statusClr = {
    APPLIED: '#0dcaf0',
    SHORTLISTED: '#20c997',
    REJECTED: '#e94560',
  };

  const formatDate = (dt) => {
    if (!dt) return '—';
    return new Date(dt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <>
      <Navbar />

      <div className="container-xl py-4 px-4">

        {/* Title */}
        <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2">
          <div>
            <h3 className="fw-bold mb-0" style={{ color: '#1a1a2e' }}>
              <i className="bi bi-person-fill me-2" style={{ color: '#ffc107' }}></i>
              Seeker Dashboard
            </h3>
            <small className="text-muted">Track your job applications</small>
          </div>

          <div className="d-flex gap-2">
            <button
              className="btn btn-sm btn-outline-secondary rounded-3"
              onClick={fetchApplications}
              disabled={loading}
            >
              <i className={`bi bi-arrow-repeat me-1 ${loading ? 'spinner-border spinner-border-sm' : ''}`}></i>
              Refresh
            </button>

            <button
              className="btn text-white fw-semibold px-4"
              style={{ background: 'linear-gradient(135deg, #e94560, #c23152)' }}
              onClick={() => navigate('/seeker/jobs')}
            >
              <i className="bi bi-search me-1"></i>
              Browse Jobs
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
                    <div className="text-muted small fw-semibold text-uppercase">
                      {card.title}
                    </div>
                    <div className="fs-4 fw-bold" style={{ color: '#1a1a2e' }}>
                      {card.value}
                    </div>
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

        {/* Applications table */}
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-header bg-transparent border-0 px-4 pt-4 pb-2">
            <h6 className="fw-bold mb-0" style={{ color: '#1a1a2e' }}>
              <i className="bi bi-envelope me-2" style={{ color: '#e94560' }}></i>
              My Applications
            </h6>
          </div>

          <div className="card-body px-4 pb-4">
            {loading ? (
              <div className="text-center py-4">
                <span className="spinner-border text-secondary"></span>
              </div>
            ) : applications.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-envelope fs-3 d-block mb-2"></i>
                No applications yet.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ color: '#6c757d', borderBottom: '2px solid #eee' }}>
                      <th>#</th>
                      <th>Job Title</th>
                      <th>Status</th>
                      <th>Applied On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((a, idx) => (
                      <tr key={`${a.jobId}-${idx}`}>
                        <td className="text-muted">{idx + 1}</td>
                        <td className="fw-semibold" style={{ color: '#1a1a2e' }}>
                          {a.jobTitle || '—'}
                        </td>
                        <td>
                          <span
                            className="badge rounded-pill px-3 py-1"
                            style={{
                              background: statusBg[a.applicationStatus] || '#eee',
                              color: statusClr[a.applicationStatus] || '#333',
                              fontWeight: 600,
                            }}
                          >
                            {a.applicationStatus}
                          </span>
                        </td>
                        <td className="text-muted">{formatDate(a.appliedAt)}</td>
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

export default SeekerDashboard;
