import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import BookingConfirmationCard from '../components/booking/BookingConfirmationCard';
import ProtectedRoute from '../components/ProtectedRoute';

function BookingSuccessPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showSuccess } = useToast();
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    // Get booking data from navigation state
    const bookingData = location.state?.booking;
    
    if (bookingData) {
      setBooking(bookingData);
      showSuccess('🎉 Booking confirmed successfully!');
    } else {
      // No booking data, redirect to bookings page
      navigate('/user/bookings');
    }
  }, [location.state, navigate, showSuccess]);

  if (!booking) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-black text-white flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
        {/* Navigation */}
        <nav className="bg-black/50 backdrop-blur-sm border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex justify-between items-center">
              <Link to="/" className="text-2xl font-bold text-red-500">
                BookMyShow
              </Link>
              <div className="flex items-center space-x-6">
                <Link to="/events" className="text-gray-300 hover:text-white transition-colors">
                  Events
                </Link>
                <Link to="/user/bookings" className="text-red-400 hover:text-red-300 transition-colors">
                  My Bookings
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <div className="max-w-2xl mx-auto px-6 py-12">
          {/* Success Animation */}
          <div className="text-center mb-8">
            <div className="relative">
              <div className="w-32 h-32 bg-gradient-to-br from-green-400 to-green-600 rounded-full mx-auto mb-6 flex items-center justify-center animate-bounce">
                <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              {/* Celebration particles */}
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(12)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-ping"
                    style={{
                      left: `${20 + Math.random() * 60}%`,
                      top: `${20 + Math.random() * 60}%`,
                      animationDelay: `${Math.random() * 2}s`,
                      animationDuration: `${1 + Math.random()}s`
                    }}
                  />
                ))}
              </div>
            </div>
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
              Booking Successful! 🎉
            </h1>
            <p className="text-xl text-gray-300">
              Your tickets are confirmed and ready!
            </p>
          </div>

          {/* Booking Confirmation Card */}
          <BookingConfirmationCard booking={booking} />

          {/* Quick Actions */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/user/bookings"
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-4 rounded-xl font-semibold text-center transition-all duration-300 shadow-lg"
            >
              📋 View All Bookings
            </Link>
            
            <Link
              to="/events"
              className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white px-6 py-4 rounded-xl font-semibold text-center transition-all duration-300 shadow-lg"
            >
              🎪 Browse More Events
            </Link>
            
            <Link
              to="/"
              className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white px-6 py-4 rounded-xl font-semibold text-center transition-all duration-300 shadow-lg"
            >
              🏠 Go Home
            </Link>
          </div>

          {/* Additional Information */}
          <div className="mt-8 p-6 bg-gray-800/30 rounded-xl border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4">📧 What happens next?</h3>
            <div className="space-y-3 text-gray-300">
              <div className="flex items-start space-x-3">
                <span className="text-green-400 font-bold">1.</span>
                <p>You'll receive a confirmation email with your ticket details</p>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-green-400 font-bold">2.</span>
                <p>Download your tickets from the 'My Bookings' section</p>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-green-400 font-bold">3.</span>
                <p>Present your tickets (digital or printed) at the venue</p>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-green-400 font-bold">4.</span>
                <p>Enjoy the event! 🎉</p>
              </div>
            </div>
          </div>

          {/* Support Contact */}
          <div className="mt-6 text-center text-sm text-gray-400">
            <p>Need help? Contact us at 
              <span className="text-blue-400 ml-1">support@bookmyshow.com</span> or 
              <span className="text-blue-400 ml-1">+91-1800-123-4567</span>
            </p>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}

export default BookingSuccessPage;