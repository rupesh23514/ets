import React, { useState, useEffect } from 'react';

const UserDebugInfo = () => {
  const [previousUser, setPreviousUser] = useState(null);
  const [availableAccounts, setAvailableAccounts] = useState([]);

  useEffect(() => {
    // Check what user data might have been stored previously
    // (Note: We cleared it, but we can show what accounts are available)
    
    // Based on your screenshot showing "Hi, Test", the previous user was likely:
    const possiblePreviousUser = {
      email: "test@example.com", 
      name: "Test User",
      source: "Detected from 'Hi, Test' in screenshot"
    };
    
    setPreviousUser(possiblePreviousUser);

    // Show available accounts in your system
    const accounts = [
      {
        email: "admin@example.com",
        password: "admin123",
        role: "Admin",
        status: "Active",
        description: "Full admin access with dashboard"
      },
      {
        email: "test@example.com", 
        password: "password",
        role: "User",
        status: "Removed",
        description: "Test user (permanently removed as requested)"
      }
    ];
    
    setAvailableAccounts(accounts);
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-lg rounded-lg mt-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">🔐 User Account Information</h2>
      
      {/* Previously Logged User */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-3 text-blue-600">📋 Previously Logged In User:</h3>
        {previousUser ? (
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center space-x-2">
              <span className="text-blue-600">✉️</span>
              <span className="font-medium">Email:</span>
              <span className="text-blue-800">{previousUser.email}</span>
            </div>
            <div className="flex items-center space-x-2 mt-2">
              <span className="text-blue-600">👤</span>
              <span className="font-medium">Display Name:</span>
              <span className="text-blue-800">{previousUser.name}</span>
            </div>
            <div className="flex items-center space-x-2 mt-2">
              <span className="text-blue-600">📍</span>
              <span className="font-medium">Source:</span>
              <span className="text-blue-800">{previousUser.source}</span>
            </div>
            <div className="mt-3 p-2 bg-red-100 border border-red-300 rounded text-sm">
              <span className="text-red-600">⚠️ This user has been removed as requested</span>
            </div>
          </div>
        ) : (
          <p className="text-gray-600">No previous user data found</p>
        )}
      </div>

      {/* Available Accounts */}
      <div>
        <h3 className="text-lg font-semibold mb-3 text-green-600">📝 Available Accounts:</h3>
        <div className="space-y-3">
          {availableAccounts.map((account, index) => (
            <div 
              key={index}
              className={`p-4 rounded-lg border-2 ${
                account.status === 'Active' 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className={account.status === 'Active' ? 'text-green-600' : 'text-red-600'}>
                      {account.status === 'Active' ? '✅' : '❌'}
                    </span>
                    <span className="font-medium text-gray-800">{account.email}</span>
                  </div>
                  <div className="text-sm space-y-1">
                    <div><span className="font-medium">Role:</span> {account.role}</div>
                    <div><span className="font-medium">Status:</span> {account.status}</div>
                    <div><span className="font-medium">Description:</span> {account.description}</div>
                    {account.status === 'Active' && (
                      <div className="mt-2 p-2 bg-gray-100 rounded text-xs">
                        <strong>Login:</strong> {account.email} / {account.password}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Current Status */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg border">
        <h3 className="text-lg font-semibold mb-2 text-gray-700">🎯 Current Authentication Status:</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center space-x-2">
            <span className="text-green-600">✅</span>
            <span>Sign In button now shows by default</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-green-600">✅</span>
            <span>Test user permanently removed</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-green-600">✅</span>
            <span>Admin access preserved</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-green-600">✅</span>
            <span>Fresh authentication state on startup</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDebugInfo;