import React, { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

/**
 * Protected Route Component
 * Redirects to login if user is not authenticated
 * Can also check for email verification and specific roles
 */
const ProtectedRoute = ({ children, requiredRole, requireVerifiedEmail = false }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const { showWarning } = useToast();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    if (!loading) {
      // Check if user is authenticated
      if (!user) {
        setIsAuthorized(false);
        setIsChecking(false);
        showWarning('Please sign in to access this feature.');
        return;
      }

      // Check for email verification if required
      if (requireVerifiedEmail) {
        const isEmailVerified = 
          user.isEmailVerified === true ||
          user.email_confirmed_at ||
          user.email_verified === true ||
          user.role === 'admin' ||
          user.user_metadata?.role === 'admin';
          
        if (!isEmailVerified) {
          setIsAuthorized(false);
          setIsChecking(false);
          showWarning('Please verify your email address to access this feature.');
          return;
        }
      }

      // Check if user is an admin
      const isAdmin = 
        user.role === 'admin' || 
        user.user_metadata?.role === 'admin';

      // If user is admin and trying to access regular user dashboard,
      // we'll still authorize them but will handle redirect in the return section
      
      // Check if role is required and user has that role
      if (requiredRole && user.role !== requiredRole) {
        setIsAuthorized(false);
        setIsChecking(false);
        return;
      }

      // User is authenticated and has required role if specified
      setIsAuthorized(true);
      setIsChecking(false);
    }
  }, [user, loading, requiredRole]);

  if (loading || isChecking) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    // Redirect based on the reason for unauthorized access
    if (!user) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    } else if (requireVerifiedEmail) {
      const isEmailVerified = 
        user.isEmailVerified === true ||
        user.email_confirmed_at ||
        user.email_verified === true ||
        user.role === 'admin' ||
        user.user_metadata?.role === 'admin';
        
      if (!isEmailVerified) {
        return <Navigate to="/verify-email-required" state={{ from: location }} replace />;
      }
    } else {
      // User is logged in but doesn't have required role
      return <Navigate to="/unauthorized" state={{ from: location }} replace />;
    }
  }

  // Check if user is admin and redirect to admin dashboard if needed
  // This happens when an admin logs in through the normal login but tries to access user dashboard
  const isAdmin = user.role === 'admin' || user.user_metadata?.role === 'admin';
  const isAccessingDashboardRoot = location.pathname === '/dashboard' || location.pathname === '/dashboard/';
  
  if (isAdmin && isAccessingDashboardRoot) {
    console.log("Admin accessing user dashboard, redirecting to admin dashboard");
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};

// Component to show when email verification is required
export const EmailVerificationRequired = () => {
  const location = useLocation();
  const returnTo = location.state?.from?.pathname || '/events';
  
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center py-12 px-6">
      <div className="max-w-md w-full text-center">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-8">
          <div className="text-6xl mb-4">📧</div>
          <h2 className="text-2xl font-bold mb-4">Email Verification Required</h2>
          <p className="text-gray-400 mb-6">
            Please verify your email address to access booking features. 
            Check your inbox for a verification link.
          </p>
          <div className="space-y-4">
            <button
              onClick={() => window.location.href = `mailto:?subject=Check%20your%20email&body=Please%20check%20your%20email%20for%20the%20verification%20link%20from%20EventTickets.`}
              className="w-full bg-red-600 hover:bg-red-700 px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Open Email App
            </button>
            <a
              href={returnTo}
              className="block w-full border border-gray-600 hover:bg-gray-800 px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Back to Events
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProtectedRoute;