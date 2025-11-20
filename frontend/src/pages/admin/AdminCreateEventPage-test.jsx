import React from 'react';
import { useAuth } from '../../context/AuthContext';

const AdminCreateEventPage = () => {
  const { user, isAdmin } = useAuth();

  // Check admin access
  if (!isAdmin()) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="bg-red-900/20 border border-red-500/50 rounded-xl p-8 text-center">
          <h2 className="text-2xl font-bold text-red-400 mb-4">Access Denied</h2>
          <p className="text-gray-300">You need admin privileges to create events.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
            Create New Event - Test Page
          </h1>
        </div>
      </nav>

      {/* Form Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-6 text-white">
            Admin Create Event Page is Working!
          </h2>
          <p className="text-gray-300 mb-4">
            User: {user?.email || 'Not logged in'}
          </p>
          <p className="text-gray-300 mb-4">
            Is Admin: {isAdmin() ? 'Yes' : 'No'}
          </p>
          <p className="text-gray-300">
            This is a simplified test version of the create event page.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminCreateEventPage;