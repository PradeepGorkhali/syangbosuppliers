import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ adminOnly = false, staffOnly = false, technicianOnly = false }) {
  const { user, isAdmin, isStaff, isTechnician, sessionChecked } = useAuth();

  if (!sessionChecked) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        Verifying session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  if (technicianOnly && !isTechnician && !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  if (staffOnly && !isStaff) {
    return <Navigate to={isTechnician ? '/technician' : '/customer/dashboard'} replace />;
  }

  return <Outlet />;
}
