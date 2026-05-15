
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserType } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedUserType: UserType;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedUserType }) => {
  const { user, authUser, userType } = useAuth();
  const location = useLocation();

  // Support both legacy profile object and new authUser (for client/doctor roles)
  const isAuthenticated = !!user || !!authUser;
  const currentType = userType;

  if (!isAuthenticated || currentType !== allowedUserType) {
    return <Navigate to={`/login/${allowedUserType}`} state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
