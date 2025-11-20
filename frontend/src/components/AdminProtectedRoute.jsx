import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function AdminProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
      </div>
    );
  }

  // Check for user in localStorage as a fallback
  const localUser = user || JSON.parse(localStorage.getItem('user') || 'null') || JSON.parse(sessionStorage.getItem('user') || 'null');
  
  // Log what we're working with for debugging
  console.log('AdminProtectedRoute user check:', { contextUser: user, localUser });
  
  // Check if user is authenticated
  if (!localUser) {
    console.log('No user found in any storage location');
    return <Navigate to="/login" state={{ message: "Please login with admin credentials to access the admin dashboard" }} />;
  }

  // Check for admin role in various locations based on authentication method
  const isAdmin = 
    (localUser.user_metadata?.role === 'admin') || 
    (localUser.role === 'admin') ||
    // For Supabase response format
    (localUser.data?.user?.user_metadata?.role === 'admin') ||
    // For direct authentication
    (localUser.email === 'admin@example.com');
    
  // Add a direct check for our hardcoded admin
  if (localUser.email === 'admin@example.com') {
    console.log('Admin login detected via email');
    return children;
  }
    
  if (!isAdmin) {
    console.log('User is not an admin:', localUser);
    return <Navigate to="/unauthorized" />;
  }

  return children;
}

export default AdminProtectedRoute;