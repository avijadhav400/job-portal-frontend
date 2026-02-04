import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * normalizeRole
 *
 * The backend may return either "ADMIN" or "ROLE_ADMIN".
 * This ensures we always work with the "ROLE_" prefixed version internally.
 */
const normalizeRole = (role) => {
  if (!role) return null;
  return role.startsWith('ROLE_') ? role : `ROLE_${role}`;
};

/**
 * ProtectedRoute
 *
 * Props:
 *   allowedRoles – string[] – e.g. ["ROLE_ADMIN"]
 *   children     – ReactNode
 *
 * Behaviour:
 *   1. No token            →  <Navigate to="/login" />
 *   2. Role not in allowed →  <Navigate to="/unauthorized" />
 *   3. All good            →  renders children
 */
const ProtectedRoute = ({ allowedRoles, children }) => {
  const location = useLocation();

  const token = localStorage.getItem('token');
  const role  = normalizeRole(localStorage.getItem('role'));

  // Guard 1: must be authenticated
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Guard 2: must hold an acceptable role
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;