import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import api from '../../api/axios';

const RecruiterDashboard = () => {
  const navigate = useNavigate();
  
  const [jobs,       setJobs]       = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [showModal,  setShowModal]  = useState(false);
  const [creating,   setCreating]   = useState(false);
  const [formError,  setFormError]  = useState('');

  // Form state — every field maps 1:1 to a jobs table column
  const emptyForm = {
    title:       '',
    description: '',
    experience:  '',   // int — enforced on submit
    location:    '',
    min_salary:  '',   // int
    max_salary:  '',   // int
    skills:      '',   // comma-separated string
    status:      'OPEN', // enum OPEN | CLOSED
  };
  const [form, setForm] = useState(emptyForm);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/api/recruiter/jobs');
      setJobs(data);
    } catch (err) {
      if (err.response && err.response.status !== 404 && err.response.status !== 405) {
        setError(err.response.data?.message || 'Failed to load jobs.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const validate = () => {
    if (!form.title.trim())       return 'Title is required.';
    if (!form.description.trim()) return 'Description is required.';
    if (isNaN(form.experience) || Number(form.experience) < 0)
                                  return 'Experience must be a valid number.';
    if (form.min_salary && isNaN(form.min_salary))
                                  return 'Min salary must be a number.';
    if (form.max_salary && isNaN(form.max_salary))
                                  return 'Max salary must be a number.';
    if (form.min_salary && form.max_salary && Number(form.min_salary) > Number(form.max_salary))
                                  return 'Min salary cannot be greater than max salary.';
    return null;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');

    const vErr = validate();
    if (vErr) { setFormError(vErr); return; }

    setCreating(true);
    try {
      await api.post('/api/recruiter/jobs', {
        title:       form.title,
        description: form.description,
        experience:  Number(form.experience),
        location:    form.location || null,
        minSalary:   form.min_salary ? Number(form.min_salary) : null,
        maxSalary:   form.max_salary ? Number(form.max_salary) : null,
        skills:      form.skills || null,
      });

      setShowModal(false);
      setForm(emptyForm);
      fetchJobs(); // refresh list
    } catch (err) {
      if (err.response) {
        setFormError(err.response.data?.message || `Server error (${err.response.status}).`);
      } else if (err.request) {
        setFormError('Network error. Is the backend running on port 9090?');
      } else {
        setFormError('An unexpected error occurred.');
      }
    } finally {
      setCreating(false);
    }
  };

  // Stats derived from fetched data
  const openJobs   = jobs.filter((j) => j.status === 'OPEN').length;
  const closedJobs = jobs.filter((j) => j.status === 'CLOSED').length;

  const statCards = [
    { title: 'Total Postings', value: jobs.length, icon: 'bi-file-text-fill',    color: '#0dcaf0' },
    { title: 'Open',           value: openJobs,    icon: 'bi-circle-fill',       color: '#20c997' },
    { title: 'Closed',         value: closedJobs,  icon: 'bi-x-circle-fill',     color: '#e94560' },
  ];

  const statusColor = (s) => (s === 'OPEN' ? '#20c997' : '#6c757d');

  return (
    <>
      <Navbar />
      <div className="container-xl py-4 px-4">

        {/* Title row */}
        <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2">
          <div>
            <h3 className="fw-bold mb-0" style={{ color: '#1a1a2e' }}>
              <i className="bi bi-person-lines-fill me-2" style={{ color: '#0dcaf0' }}></i>Recruiter Dashboard
            </h3>
            <small className="text-muted">Manage your job postings</small>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-primary fw-semibold px-4"
                    onClick={() => navigate('/recruiter/applicants')}>
              <i className="bi bi-people me-1"></i>View Applicants
            </button>
            <button className="btn text-white fw-semibold px-4"
                    style={{ background: 'linear-gradient(135deg, #0dcaf0, #0a9bb5)' }}
                    onClick={() => { setFormError(''); setForm(emptyForm); setShowModal(true); }}>
              <i className="bi bi-plus-lg me-1"></i>New Posting
            </button>
          </div>
        </div>

        {/* Stat cards */}
        <div className="row g-3 mb-4">
          {statCards.map((card) => (
            <div key={card.title} className="col-sm-4">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4 d-flex align-items-center gap-3">
                  <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                       style={{ width: 56, height: 56, background: `${card.color}15` }}>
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
          <div className="alert alert-danger d-flex align-items-center gap-2 mb-3" role="alert">
            <i className="bi bi-exclamation-triangle-fill"></i><span>{error}</span>
          </div>
        )}

        {/* Jobs table */}
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-header bg-transparent border-0 px-4 pt-4 pb-2">
            <h6 className="fw-bold mb-0" style={{ color: '#1a1a2e' }}>
              <i className="bi bi-list-ul me-2" style={{ color: '#0dcaf0' }}></i>My Job Postings
            </h6>
          </div>
          <div className="card-body px-4 pb-4">
            {loading ? (
              <div className="text-center py-4"><span className="spinner-border text-secondary" role="status"></span></div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-briefcase fs-3 d-block mb-2"></i>
                No postings yet. Click "New Posting" to create one.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ color: '#6c757d', borderBottom: '2px solid #eee' }}>
                      <th className="fw-semibold">#</th>
                      <th className="fw-semibold">Title</th>
                      <th className="fw-semibold">Location</th>
                      <th className="fw-semibold">Experience</th>
                      <th className="fw-semibold">Salary Range</th>
                      <th className="fw-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map((j, idx) => (
                      <tr key={j.id}>
                        <td className="text-muted">{idx + 1}</td>
                        <td className="fw-semibold" style={{ color: '#1a1a2e' }}>{j.title}</td>
                        <td className="text-muted">{j.location || '—'}</td>
                        <td className="text-muted">{j.experience} yr{j.experience !== 1 ? 's' : ''}</td>
                        <td className="text-muted">
                          {j.minSalary && j.maxSalary
                            ? `₹${j.minSalary.toLocaleString()} – ₹${j.maxSalary.toLocaleString()}`
                            : '—'}
                        </td>
                        <td>
                          <span className="badge rounded-pill px-3 py-1"
                                style={{ background: `${statusColor(j.status)}20`, color: statusColor(j.status), fontWeight: 600 }}>
                            {j.status}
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

      {/* ── Create Job Modal ───────────────────────────────────────── */}
      {showModal && (
        <div className="modal d-flex align-items-center justify-content-center"
             style={{ display: 'flex', background: 'rgba(0,0,0,0.5)', zIndex: 1055 }}
             onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="card border-0 rounded-4 shadow-lg" style={{ width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto' }}>

            {/* Modal header */}
            <div className="card-header border-0 px-4 pt-4 pb-2 d-flex justify-content-between align-items-center">
              <h6 className="fw-bold mb-0" style={{ color: '#1a1a2e' }}>
                <i className="bi bi-plus-circle me-2" style={{ color: '#0dcaf0' }}></i>Create New Job Posting
              </h6>
              <button className="btn btn-sm btn-close" onClick={() => setShowModal(false)}></button>
            </div>

            <div className="card-body px-4 pb-4">
              {formError && (
                <div className="alert alert-danger d-flex align-items-center gap-2 mb-3" role="alert">
                  <i className="bi bi-exclamation-triangle-fill"></i><span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleCreate} noValidate>

                {/* Title → jobs.title */}
                <div className="mb-3">
                  <label className="form-label fw-semibold text-secondary small">Job Title *</label>
                  <input name="title" type="text" className="form-control rounded-3"
                         placeholder="e.g. Senior React Developer" value={form.title} onChange={handleChange} required />
                </div>

                {/* Description → jobs.description */}
                <div className="mb-3">
                  <label className="form-label fw-semibold text-secondary small">Description *</label>
                  <textarea name="description" className="form-control rounded-3" rows={3}
                            placeholder="Describe the role and responsibilities…" value={form.description} onChange={handleChange} required></textarea>
                </div>

                {/* Experience → jobs.experience (int) */}
                <div className="mb-3">
                  <label className="form-label fw-semibold text-secondary small">Experience (years) *</label>
                  <input name="experience" type="number" min="0" className="form-control rounded-3"
                         placeholder="e.g. 3" value={form.experience} onChange={handleChange} required />
                </div>

                {/* Location → jobs.location */}
                <div className="mb-3">
                  <label className="form-label fw-semibold text-secondary small">Location</label>
                  <input name="location" type="text" className="form-control rounded-3"
                         placeholder="e.g. Mumbai, India" value={form.location} onChange={handleChange} />
                </div>

                {/* Salary range → jobs.min_salary + jobs.max_salary (both int) */}
                <div className="row g-3 mb-3">
                  <div className="col-6">
                    <label className="form-label fw-semibold text-secondary small">Min Salary (₹)</label>
                    <input name="min_salary" type="number" min="0" className="form-control rounded-3"
                           placeholder="e.g. 500000" value={form.min_salary} onChange={handleChange} />
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold text-secondary small">Max Salary (₹)</label>
                    <input name="max_salary" type="number" min="0" className="form-control rounded-3"
                           placeholder="e.g. 1000000" value={form.max_salary} onChange={handleChange} />
                  </div>
                </div>

                {/* Skills → jobs.skills (comma-separated string) */}
                <div className="mb-4">
                  <label className="form-label fw-semibold text-secondary small">Skills (comma-separated)</label>
                  <input name="skills" type="text" className="form-control rounded-3"
                         placeholder="e.g. React, Node.js, MongoDB" value={form.skills} onChange={handleChange} />
                </div>

                <button type="submit" className="btn w-100 text-white fw-semibold rounded-3"
                        style={{ background: 'linear-gradient(135deg, #0dcaf0, #0a9bb5)' }} disabled={creating}>
                  {creating
                    ? <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Creating…</>
                    : <><i className="bi bi-check-lg me-1"></i>Create Posting</>}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default RecruiterDashboard;