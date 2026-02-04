import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

// These match the DB enum exactly: ADMIN | RECRUITER | SEEKER
const ROLES = [
  { value: 'ADMIN',     label: 'Admin',     icon: 'bi-gear-fill',         desc: 'Full platform control' },
  { value: 'RECRUITER', label: 'Recruiter', icon: 'bi-person-lines-fill', desc: 'Post jobs & hire talent' },
  { value: 'SEEKER',    label: 'Seeker',    icon: 'bi-person-fill',       desc: 'Find your dream job' },
];

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name:        '',   // maps to users.full_name
    email:            '',   // maps to users.email
    password:         '',   // maps to users.password
    confirmPassword:  '',   // client-only, never sent
    role:             'SEEKER', // maps to users.role enum
  });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const validate = () => {
    if (!form.full_name.trim())                        return 'Full name is required.';
    if (!form.email.trim())                            return 'Email is required.';
    if (form.password.length < 6)                      return 'Password must be at least 6 characters.';
    if (form.password !== form.confirmPassword)        return 'Passwords do not match.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const vErr = validate();
    if (vErr) { setError(vErr); return; }

    setLoading(true);
    try {
      // Send ONLY the four columns that exist in users table
      await api.post('/auth/register', {
        email:     form.email,
        full_name: form.full_name,
        password:  form.password,
        role:      form.role,          // ADMIN | RECRUITER | SEEKER
      });

      navigate('/login', { replace: true });
    } catch (err) {
      if (err.response) {
        if (err.response.status === 409) {
          setError('An account with this email already exists.');
        } else {
          setError(err.response.data?.message || `Server error (${err.response.status}).`);
        }
      } else if (err.request) {
        setError('Network error. Is the backend running on port 9090?');
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center py-5"
         style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}>
      <div className="card shadow-lg border-0 rounded-4" style={{ width: '100%', maxWidth: '520px' }}>

        <div className="card-header text-white text-center py-4 border-0 rounded-top-4"
             style={{ background: 'linear-gradient(135deg, #e94560, #c23152)' }}>
          <i className="bi bi-person-plus-fill fs-1 d-block mb-2"></i>
          <h4 className="mb-0 fw-bold">Create Account</h4>
          <small className="text-white-50">Join the Job Portal today</small>
        </div>

        <div className="card-body p-5">
          {error && (
            <div className="alert alert-danger alert-dismissible fade show d-flex align-items-start gap-2" role="alert">
              <i className="bi bi-exclamation-triangle-fill flex-shrink-0 mt-1"></i>
              <span>{error}</span>
              <button type="button" className="btn-close ms-auto" onClick={() => setError('')} aria-label="Close"></button>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>

            {/* Full Name → users.full_name */}
            <div className="mb-3">
              <label htmlFor="full_name" className="form-label fw-semibold text-secondary small">Full Name</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-start-0"><i className="bi bi-person text-muted"></i></span>
                <input id="full_name" name="full_name" type="text" className="form-control border-end-0"
                       placeholder="John Doe" value={form.full_name} onChange={handleChange} required autoFocus />
              </div>
            </div>

            {/* Email → users.email */}
            <div className="mb-3">
              <label htmlFor="reg-email" className="form-label fw-semibold text-secondary small">Email Address</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-start-0"><i className="bi bi-envelope text-muted"></i></span>
                <input id="reg-email" name="email" type="email" className="form-control border-end-0"
                       placeholder="you@example.com" value={form.email} onChange={handleChange} required />
              </div>
            </div>

            {/* Password → users.password */}
            <div className="mb-3">
              <label htmlFor="reg-password" className="form-label fw-semibold text-secondary small">Password</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-start-0"><i className="bi bi-lock text-muted"></i></span>
                <input id="reg-password" name="password" type="password" className="form-control border-end-0"
                       placeholder="Min 6 characters" value={form.password} onChange={handleChange} required />
              </div>
            </div>

            {/* Confirm Password → client only, never sent */}
            <div className="mb-3">
              <label htmlFor="confirmPassword" className="form-label fw-semibold text-secondary small">Confirm Password</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-start-0"><i className="bi bi-lock-fill text-muted"></i></span>
                <input id="confirmPassword" name="confirmPassword" type="password" className="form-control border-end-0"
                       placeholder="Re-enter password" value={form.confirmPassword} onChange={handleChange} required />
              </div>
            </div>

            {/* Role → users.role enum (ADMIN | RECRUITER | SEEKER) */}
            <div className="mb-4">
              <label className="form-label fw-semibold text-secondary small">Select Your Role</label>
              <div className="row g-2">
                {ROLES.map((r) => {
                  const selected = form.role === r.value;
                  return (
                    <div key={r.value} className="col-4">
                      <div className="border rounded-3 p-2 text-center"
                           style={{
                             cursor: 'pointer',
                             borderColor: selected ? '#e94560' : '#dee2e6',
                             background:  selected ? '#e9456010' : '#fff',
                             transition: 'all 0.15s',
                           }}
                           onClick={() => setForm((prev) => ({ ...prev, role: r.value }))}>
                        <i className={`bi ${r.icon} d-block mb-1`}
                           style={{ color: selected ? '#e94560' : '#6c757d', fontSize: '1.4rem' }}></i>
                        <div className="fw-semibold" style={{ fontSize: '0.78rem', color: selected ? '#e94560' : '#1a1a2e' }}>
                          {r.label}
                        </div>
                        <div className="text-muted" style={{ fontSize: '0.68rem' }}>{r.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button type="submit" className="btn btn-lg w-100 text-white fw-semibold"
                    style={{ background: 'linear-gradient(135deg, #e94560, #c23152)' }} disabled={loading}>
              {loading
                ? <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Creating Account…</>
                : 'Create Account'}
            </button>
          </form>

          <div className="mt-4 pt-3 border-top text-center">
            <small className="text-muted">
              Already have an account?{' '}
              <Link to="/login" className="fw-semibold" style={{ color: '#e94560', textDecoration: 'none' }}>Sign In</Link>
            </small>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;