import React, { useEffect, useState, useCallback } from 'react';
import Navbar from '../../components/Navbar';
import api from '../../api/axios';

const ApplicantsList = () => {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  // ── Fetch applicants ────────────────────────────────────────────
  const fetchApplicants = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/api/recruiter/applicants');
      setApplicants(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.response && err.response.status !== 404) {
        setError(err.response.data?.message || 'Failed to load applicants');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplicants();
  }, [fetchApplicants]);

  // ── Update application status ───────────────────────────────────
  const updateStatus = async (applicationId, status) => {
    setUpdatingId(applicationId);
    try {
      await api.patch(
        `/api/recruiter/applications/${applicationId}/status`,
        { status }
      );

      // Update UI instantly
      setApplicants(prev =>
        prev.map(a =>
          a.applicationId === applicationId
            ? { ...a, applicationStatus: status }
            : a
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const badgeBg = {
    APPLIED: '#0dcaf020',
    SHORTLISTED: '#20c99720',
    REJECTED: '#e9456020',
  };

  const badgeClr = {
    APPLIED: '#0dcaf0',
    SHORTLISTED: '#20c997',
    REJECTED: '#e94560',
  };

  return (
    <>
      <Navbar />

      <div className="container-xl py-4 px-4">

        {/* Header */}
        <div className="mb-4">
          <h3 className="fw-bold mb-0" style={{ color: '#1a1a2e' }}>
            <i className="bi bi-people-fill me-2" style={{ color: '#0dcaf0' }}></i>
            Applicants
          </h3>
          <small className="text-muted">Review and manage applications</small>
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
          <div className="card-body px-4 pb-4">

            {loading ? (
              <div className="text-center py-4">
                <span className="spinner-border text-secondary"></span>
              </div>
            ) : applicants.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-people fs-3 d-block mb-2"></i>
                No applications received yet.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr style={{ color: '#6c757d' }}>
                      <th>#</th>
                      <th>Applicant</th>
                      <th>Email</th>
                      <th>Job</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applicants.map((a, idx) => (
                      <tr key={a.applicationId}>
                        <td className="text-muted">{idx + 1}</td>

                        <td className="fw-semibold">{a.seekerName}</td>
                        <td className="text-muted">{a.seekerEmail}</td>
                        <td className="text-muted">{a.jobTitle}</td>

                        <td>
                          <span
                            className="badge rounded-pill px-3 py-1"
                            style={{
                              background: badgeBg[a.applicationStatus],
                              color: badgeClr[a.applicationStatus],
                              fontWeight: 600,
                            }}
                          >
                            {a.applicationStatus}
                          </span>
                        </td>

                        <td>
                          <div className="btn-group btn-group-sm">
                            <button
                              className="btn btn-outline-success"
                              disabled={
                                a.applicationStatus === 'SHORTLISTED' ||
                                updatingId === a.applicationId
                              }
                              onClick={() =>
                                updateStatus(a.applicationId, 'SHORTLISTED')
                              }
                            >
                              {updatingId === a.applicationId ? (
                                <span className="spinner-border spinner-border-sm"></span>
                              ) : (
                                <i className="bi bi-check-lg"></i>
                              )}
                            </button>

                            <button
                              className="btn btn-outline-danger"
                              disabled={
                                a.applicationStatus === 'REJECTED' ||
                                updatingId === a.applicationId
                              }
                              onClick={() =>
                                updateStatus(a.applicationId, 'REJECTED')
                              }
                            >
                              <i className="bi bi-x-lg"></i>
                            </button>
                          </div>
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

export default ApplicantsList;