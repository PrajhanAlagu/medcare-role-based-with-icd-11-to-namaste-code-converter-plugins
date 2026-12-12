
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserType } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedUserType?: UserType;
  allowedUserTypes?: UserType[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedUserType, allowedUserTypes }) => {
  const { user, authUser, userType } = useAuth();
  const location = useLocation();

  // Support both legacy profile object and new authUser (for client/doctor roles)
  const isAuthenticated = !!user || !!authUser;
  const currentType = userType;

  const isAllowed = allowedUserTypes
    ? (currentType && allowedUserTypes.includes(currentType))
    : (currentType === allowedUserType);

  if (!isAuthenticated || !isAllowed) {
    const redirectRole = allowedUserType || (allowedUserTypes && allowedUserTypes[0]) || UserType.Learner;
    return <Navigate to={`/login/${redirectRole}`} state={{ from: location }} replace />;
  }

  // ── Doctor verification gate ─────────────────────────────────────────────────
  // If this is a doctor-protected route, check their verification status.
  const isDocRoute =
    allowedUserType === UserType.Doctor ||
    (allowedUserTypes && allowedUserTypes.includes(UserType.Doctor) && currentType === UserType.Doctor);

  if (isDocRoute && currentType === UserType.Doctor && authUser) {
    // Use 'approved' as fallback so all existing doctors (before verification system) pass through
    const vStatus = authUser.verificationStatus || (authUser.isVerified ? 'approved' : 'approved');

    if (vStatus === 'rejected') {
      if (authUser.adminRejected === 1) {
        // Completely blocked — send back to login with error message
        return <Navigate to="/login/doctor" state={{ verificationRejected: true, from: location }} replace />;
      } else {
        // AI score auto-rejection: let them go to the pending page to resubmit/reverify
        return <Navigate to="/doctor-pending" replace />;
      }
    }

    if (vStatus === 'pending' || vStatus === 'admin_review') {
      // Partial access — send to pending/re-upload page
      return <Navigate to="/doctor-pending" replace />;
    }

    // vStatus === 'approved' → fall through to dashboard
  }

  return <>{children}</>;
};

export default ProtectedRoute;
