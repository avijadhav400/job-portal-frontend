import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import api from '../../api/axios';

const SeekerJobs = () => {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applyingId, setApplyingId] = useState(null);

  // Filters
  const [searchTitle, setSearchTitle] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [minExperience, setMinExperience] = useState('');
  const [minSalary, setMinSalary] = useState('');
  const [maxSalary, setMaxSalary] = useState('');

  // ── Fetch jobs ────────────────────────────────────────────────
  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();
      if (searchTitle.trim()) params.append('keyword', searchTitle.trim());
      if (filterLocation.trim()) params.append('location', filterLocation.trim());
      if (minExperience.trim()) params.append('minExperience', minExperience);
      if (minSalary.trim()) params.append('minSalary', minSalary);
      if (maxSalary.trim()) params.append('maxSalary', maxSalary);

      const endpoint = params.toString()
        ? `/api/seeker/jobs/search?${params}`
        : '/api/seeker/jobs/open';

      const { data } = await api.get(endpoint);

      const filtered = filterStatus
        ? data.filter(j => j.status === filterStatus)
        : data;

      setJobs(filtered);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load jobs.');
    } finally {
      setLoading(false);
    }
  }, [searchTitle, filterLocation, filterStatus, minExperience, minSalary, maxSalary]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  // ── Apply Job ─────────────────────────────────────────────────
  const handleApply = async (jobId) => {
    setApplyingId(jobId);

    try {
      await api.post(`/api/seeker/apply?jobId=${jobId}`);
      await fetchJobs(); // ✅ REFRESH FROM BACKEND
    } catch (err) {
      alert(err.response?.data?.message || 'Application failed.');
    } finally {
      setApplyingId(null);
    }
  };

  // ── Salary helper ─────────────────────────────────────────────
  const salaryText = (job) => {
    if (job.minSalary && job.maxSalary)
      return `₹${job.minSalary.toLocaleString()} – ₹${job.maxSalary.toLocaleString()}`;
    if (job.minSalary) return `₹${job.minSalary.toLocaleString()}+`;
    if (job.maxSalary) return `Up to ₹${job.maxSalary.toLocaleString()}`;
    return null;
  };

  // ── Render ───────────────────────────────────────────────────
  return (
    <>
      <Navbar />
      <div className="container-xl py-4 px-4">

        <h3 className="fw-bold mb-4" style={{ color: '#1a1a2e' }}>
          <i className="bi bi-search me-2" style={{ color: '#e94560' }}></i>
          Browse Jobs
        </h3>

        {jobs.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-briefcase fs-1"></i>
            <p className="mt-2">No jobs found</p>
          </div>
        ) : (
          <div className="row g-3">
            {jobs.map(job => {
              const isApplied = job.alreadyApplied === true;
              const isApplying = applyingId === job.id;
              const salary = salaryText(job);

              return (
                <div key={job.id} className="col-md-6 col-lg-4">
                  <div className="card border-0 shadow-sm rounded-4 h-100 d-flex flex-column">

                    <div className="card-body px-4 pb-2 flex-grow-1">
                      <h6 className="fw-bold">{job.title}</h6>

                      {job.location && (
                        <small className="text-muted d-block">
                          <i className="bi bi-geo-alt me-1"></i>{job.location}
                        </small>
                      )}

                      <small className="text-muted d-block">
                        <i className="bi bi-briefcase me-1"></i>{job.experience} yrs experience
                      </small>

                      {salary && (
                        <small className="d-block fw-semibold text-success">
                          <i className="bi bi-cash-coin me-1"></i>{salary}
                        </small>
                      )}
                    </div>

                    <div className="card-footer bg-transparent border-0 px-4 pb-4">
                      <button
                        className="btn w-100 fw-semibold rounded-3"
                        disabled={isApplied || isApplying}
                        style={
                          isApplied
                            ? { background: '#20c99720', color: '#20c997' }
                            : { background: 'linear-gradient(135deg, #e94560, #c23152)', color: '#fff' }
                        }
                        onClick={() => handleApply(job.id)}
                      >
                        {isApplying
                          ? 'Applying…'
                          : isApplied
                          ? 'Applied'
                          : 'Apply Now'}
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};

export default SeekerJobs;