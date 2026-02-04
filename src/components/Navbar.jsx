import React from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * normalizeRole – ensures we always work with the ROLE_ prefixed version.
 */
const normalizeRole = (role) => {
  if (!role) return null;
  return role.startsWith('ROLE_') ? role : `ROLE_${role}`;
};

const roleConfig = {
  ROLE_ADMIN:     { label: 'Admin',     icon: 'bi-gear-fill',         color: '#e94560' },
  ROLE_RECRUITER: { label: 'Recruiter', icon: 'bi-person-lines-fill', color: '#0dcaf0' },
  ROLE_SEEKER:    { label: 'Seeker',    icon: 'bi-person-fill',       color: '#ffc107' },
};

const Navbar = () => {
  const navigate = useNavigate();
  const role     = normalizeRole(localStorage.getItem('role'));
  const config   = roleConfig[role] || { label: 'User', icon: 'bi-person-fill', color: '#6c757d' };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login', { replace: true });
  };

  return (
    <nav className="navbar px-4 py-3 d-flex align-items-center justify-content-between"
         style={{ background: 'linear-gradient(135deg, #1a1a2e, #16213e)', boxShadow: '0 2px 16px rgba(0,0,0,0.3)' }}>
      {/* Brand */}
      <div className="d-flex align-items-center gap-2">
        <i className="bi bi-briefcase-fill text-white fs-4"></i>
        <span className="text-white fw-bold fs-5">Job Portal</span>
      </div>

      {/* Role badge + Logout */}
      <div className="d-flex align-items-center gap-3">
        <span className="d-flex align-items-center gap-2 px-3 py-1 rounded-pill"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
          <i className={`bi ${config.icon}`} style={{ color: config.color }}></i>
          <span className="text-white small fw-semibold">{config.label}</span>
        </span>

        <button
          className="btn btn-sm btn-outline-light d-flex align-items-center gap-1"
          onClick={handleLogout}
        >
          <i className="bi bi-box-arrow-right"></i>
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;