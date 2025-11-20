import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AuthNavigation = () => {
  const { user, isAdmin, signOut, loading } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  // Temporary debugging
  console.log('AuthNavigation render:', { 
    hasUser: !!user, 
    userEmail: user?.email, 
    userName: user?.name,
    isAdmin,
    loading 
  });

  const handleSignOut = async () => {
    try {
      await signOut();
      addToast('Signed out successfully', 'success');
      navigate('/');
    } catch (error) {
      addToast('Error signing out: ' + error.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center space-x-4 md:space-x-6">
        <Link to="/" className="text-gray-300 hover:text-white transition-colors">Home</Link>
        <Link to="/events" className="text-gray-300 hover:text-white transition-colors">Events</Link>
        <Link to="/contact" className="text-gray-300 hover:text-white transition-colors">Contact</Link>
        <div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex items-center space-x-4 md:space-x-6">
        <Link to="/" className="text-gray-300 hover:text-white transition-colors">Home</Link>
        <Link to="/events" className="text-gray-300 hover:text-white transition-colors">Events</Link>
        <Link to="/contact" className="text-gray-300 hover:text-white transition-colors">Contact</Link>
        {isAdmin && (
          <Link to="/admin" className="text-yellow-400 hover:text-yellow-300 transition-colors font-medium">
            Admin Panel
          </Link>
        )}
        {!isAdmin && (
          <Link to="/user/bookings" className="text-gray-300 hover:text-white transition-colors">My Bookings</Link>
        )}
        
        <div className="flex items-center space-x-3">
          <span className="text-gray-300 text-sm">
            Welcome, <span className="text-white font-medium">{user.name || user.email}</span>
            {isAdmin && <span className="text-yellow-400 ml-1">(Admin)</span>}
          </span>
          <button
            onClick={handleSignOut}
            className="bg-red-600 hover:bg-red-700 px-3 py-1.5 text-sm rounded-lg transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-4 md:space-x-6">
      <Link to="/" className="text-gray-300 hover:text-white transition-colors">Home</Link>
      <Link to="/events" className="text-gray-300 hover:text-white transition-colors">Events</Link>
      <Link to="/contact" className="text-gray-300 hover:text-white transition-colors">Contact</Link>
      <Link to="/login" className="bg-red-600 hover:bg-red-700 px-3 py-1.5 text-sm rounded-lg transition-colors">
        Sign In
      </Link>
      <Link to="/register" className="border border-red-500 hover:bg-red-600 px-3 py-1.5 text-sm rounded-lg transition-colors">
        Register
      </Link>
    </div>
  );
};

export default AuthNavigation;