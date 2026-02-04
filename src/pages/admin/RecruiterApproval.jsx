import React, { useEffect, useState, useCallback } from 'react';
import Navbar from '../../components/Navbar';
import api from '../../api/axios';

const RecruiterApproval = () => {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [processingId, setProcessingId] = useState(null);

  const fetchPendingRecruiters = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/api/admin/pending-recruiters');
      setRecruiters(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load recruiters.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingRecruiters();
  }, [fetchPendingRecruiters]);

  const approveRecruiter = async (id) => {
    setProcessingId(id);
    try {
      await api.post(`/api/admin/approve/${id}`);
      setRecruiters(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Approval failed.');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <>
      <Navbar />

      <div className="container-xl py-4 px-4">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-end mb-4">
          <div>
            <h3 className="fw-bold mb-0" style={{ color: '#1a1a2e' }}>
              <i className="bi bi-person-check-fill me-2" style={{ color: '#e94560' }}></i>
              Recruiter Approvals
            </h3>
            <small className="text-muted">Approve recruiters before they can post jobs</small>
          </div>
          <button
            className="btn btn-sm btn-outline-secondary"
            onClick={fetchPendingRecruiters}
            disabled={loading}
          >
            <i className={`bi bi-arrow-repeat me-1 ${loading ? 'spinner-border spinner-border-sm' : ''}`}></i>
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 mb-3">
            <i className="bi bi-exclamation-triangle-fill"></i>
            <span>{error}</span>
          </div>
        )}

        {/* Table */}
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-header bg-transparent border-0 px-4 pt-4 pb-2">
            <h6 className="fw-bold mb-0" style={{ color: '#1a1a2e' }}>
              <i className="bi bi-people me-2"></i>Pending Recruiters
            </h6>
          </div>

          <div className="card-body px-4 pb-4">
            {loading ? (
              <div className="text-center py-4">
                <span className="spinner-border text-secondary"></span>
              </div>
            ) : recruiters.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-check-circle fs-3 d-block mb-2"></i>
                No pending recruiters 🎉
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr style={{ color: '#6c757d' }}>
                      <th>#</th>
                      <th>Full Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recruiters.map((r, idx) => (
                      <tr key={r.id}>
                        <td className="text-muted">{idx + 1}</td>
                        <td className="fw-semibold">{r.full_name}</td>
                        <td className="text-muted">{r.email}</td>
                        <td>
                          <span className="badge rounded-pill px-3 py-1"
                                style={{ background: '#0dcaf020', color: '#0dcaf0' }}>
                            RECRUITER
                          </span>
                        </td>
                        <td>
                          <span className="badge rounded-pill px-3 py-1"
                                style={{ background: '#ffc10720', color: '#ffc107' }}>
                            PENDING
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-success"
                            disabled={processingId === r.id}
                            onClick={() => approveRecruiter(r.id)}
                          >
                            {processingId === r.id
                              ? <span className="spinner-border spinner-border-sm"></span>
                              : <><i className="bi bi-check-lg me-1"></i>Approve</>}
                          </button>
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

export default RecruiterApproval;