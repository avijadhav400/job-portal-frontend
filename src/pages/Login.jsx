import React, { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import api from '../api/axios';

const normalizeRole = (role) => {
  if (!role) return null;
  return role.startsWith('ROLE_') ? role : `ROLE_${role}`;
};

const roleToPath = (role) => {
  switch (role) {
    case 'ROLE_ADMIN':     return '/admin';
    case 'ROLE_RECRUITER': return '/recruiter';
    case 'ROLE_SEEKER':    return '/seeker';
    default:               return '/';
  }
};

const Login = () => {
  const existingToken = localStorage.getItem('token');
  const existingRole  = localStorage.getItem('role');

  const navigate     = useNavigate();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  // Already logged in → skip to dashboard
  if (existingToken && existingRole) {
    return <Navigate to={roleToPath(normalizeRole(existingRole))} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await api.post('/auth/login', { email, password });

      const normalized = normalizeRole(data.role);
      localStorage.setItem('token', data.token);
      localStorage.setItem('role',  normalized);

      navigate(roleToPath(normalized), { replace: true });
    } catch (err) {
      if (err.response) {
        if (err.response.status === 401) {
          setError('Invalid email or password.');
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
    <div className="min-vh-100 d-flex align-items-center justify-content-center"
         style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}>
      <div className="card shadow-lg border-0 rounded-4" style={{ width: '100%', maxWidth: '440px' }}>

        <div className="card-header text-white text-center py-4 border-0 rounded-top-4"
             style={{ background: 'linear-gradient(135deg, #e94560, #c23152)' }}>
          <i className="bi bi-briefcase-fill fs-1 d-block mb-2"></i>
          <h4 className="mb-0 fw-bold">Job Portal</h4>
          <small className="text-white-50">Sign in to your account</small>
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
            <div className="mb-4">
              <label htmlFor="email" className="form-label fw-semibold text-secondary small">Email Address</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-start-0"><i className="bi bi-envelope text-muted"></i></span>
                <input id="email" type="email" className="form-control border-end-0" placeholder="you@example.com"
                       value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" autoFocus />
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="form-label fw-semibold text-secondary small">Password</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-start-0"><i className="bi bi-lock text-muted"></i></span>
                <input id="password" type="password" className="form-control border-end-0" placeholder="••••••••"
                       value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
              </div>
            </div>

            <button type="submit" className="btn btn-lg w-100 text-white fw-semibold"
                    style={{ background: 'linear-gradient(135deg, #e94560, #c23152)' }} disabled={loading}>
              {loading
                ? <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Signing in…</>
                : 'Sign In'}
            </button>
          </form>

          <div className="mt-4 pt-3 border-top text-center">
            <small className="text-muted">
              Don't have an account?{' '}
              <Link to="/register" className="fw-semibold" style={{ color: '#e94560', textDecoration: 'none' }}>Register</Link>
            </small>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;