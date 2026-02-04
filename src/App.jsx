import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ApplicantsList from "./pages/recruiter/ApplicantsList";
import RecruiterApproval from "./pages/admin/RecruiterApproval";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Unauthorized from "./pages/Unauthorized";
import AdminDashboard from "./pages/admin/AdminDashboard";
import RecruiterDashboard from "./pages/recruiter/RecruiterDashboard";
import SeekerDashboard from "./pages/seeker/SeekerDashboard";
import SeekerJobs from "./pages/seeker/SeekerJobs";
import ProtectedRoute from "./routes/ProtectedRoute";

const App = () => (
  <Routes>
    <Route
  path="/admin/recruiters"
  element={
    <ProtectedRoute allowedRoles={["ROLE_ADMIN"]}>
      <RecruiterApproval />
    </ProtectedRoute>
  }
/>
    <Route
      path="/recruiter/applicants"
      element={
        <ProtectedRoute allowedRoles={["ROLE_RECRUITER"]}>
          <ApplicantsList />
        </ProtectedRoute>
      }
    />
    {/* ── Public ─────────────────────────────────────────────────── */}
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/unauthorized" element={<Unauthorized />} />
    {/* ── Admin ──────────────────────────────────────────────────── */}
    <Route
      path="/admin"
      element={
        <ProtectedRoute allowedRoles={["ROLE_ADMIN"]}>
          <AdminDashboard />
        </ProtectedRoute>
      }
    />
    {/* ── Recruiter ──────────────────────────────────────────────── */}
    <Route
      path="/recruiter"
      element={
        <ProtectedRoute allowedRoles={["ROLE_RECRUITER"]}>
          <RecruiterDashboard />
        </ProtectedRoute>
      }
    />
    {/* ── Seeker ─────────────────────────────────────────────────── */}
    <Route
      path="/seeker"
      element={
        <ProtectedRoute allowedRoles={["ROLE_SEEKER"]}>
          <SeekerDashboard />
        </ProtectedRoute>
      }
    />
    <Route
      path="/seeker/jobs"
      element={
        <ProtectedRoute allowedRoles={["ROLE_SEEKER"]}>
          <SeekerJobs />
        </ProtectedRoute>
      }
    />
    {/* ── Catch-all ──────────────────────────────────────────────── */}
    <Route path="/" element={<Navigate to="/login" replace />} />
    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes>
);

export default App;
