import React from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Returns the correct dashboard path for the current user's role.
 */
const getDashboardPath = () => {
  const role = localStorage.getItem('role');
  switch (role) {
    case 'ROLE_ADMIN':     return '/admin';
    case 'ROLE_RECRUITER': return '/recruiter';
    case 'ROLE_SEEKER':    return '/seeker';
    default:               return '/login';
  }
};

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center"
         style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}>
      <div className="text-center text-white px-3" style={{ maxWidth: '560px' }}>
        {/* Icon */}
        <div className="mb-4">
          <i className="bi bi-shield-x"
             style={{ fontSize: '7rem', color: '#e94560', filter: 'drop-shadow(0 0 24px rgba(233,69,96,0.4))' }}></i>
        </div>

        {/* Status code */}
        <h1 className="display-3 fw-bold mb-1" style={{ color: '#e94560' }}>403</h1>
        <h4 className="fw-semibold mb-2">Access Denied</h4>
        <p className="text-white-50 mb-4">
          You don't have permission to view this page. This could be because your role
          does not include access to this resource.
        </p>

        {/* Action buttons */}
        <div className="d-flex justify-content-center gap-3 flex-wrap">
          <button
            className="btn btn-outline-light btn-lg px-4"
            onClick={() => navigate(-1)}
          >
            <i className="bi bi-arrow-left me-2"></i>Go Back
          </button>
          <button
            className="btn btn-lg px-4 text-white fw-semibold"
            style={{ background: 'linear-gradient(135deg, #e94560, #c23152)' }}
            onClick={() => navigate(getDashboardPath())}
          >
            <i className="bi bi-house me-2"></i>My Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;