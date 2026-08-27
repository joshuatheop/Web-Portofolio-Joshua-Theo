import React from 'react';
import { Navigate } from 'react-router-dom';
import { isAdminLoggedIn } from '../../utils/adminData';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  if (!isAdminLoggedIn()) {
    return <Navigate to="/admin" replace />;
  }
  return <>{children}</>;
};

export default ProtectedRoute;
