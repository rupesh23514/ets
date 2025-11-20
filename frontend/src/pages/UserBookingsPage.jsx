import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../supabaseClient';
import ProtectedRoute from '../components/ProtectedRoute';
import axios from '../lib/axiosConfig';

function UserBookingsPage() {
  const { user } = useAuth();
  const { showSuccess, showError, showInfo } = useToast();
  
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [isUsingFallback, setIsUsingFallback] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [connectionStatus, setConnectionStatus] = useState('checking');
  const [toastShown, setToastShown] = useState(false); // Prevent multiple toasts
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0
  });

  // Enhanced mock bookings with realistic data structure
  const createMockBookings = () => [
    {
      _id: 'mock-booking-1',
      bookingNumber: 'BK' + Math.floor(Math.random() * 10000).toString().padStart(4, '0'),
      event: {
        _id: 'mock-event-1',
        title: 'Tech Conference 2025',
        eventDate: { startDate: new Date('2025-12-15T10:00:00.000Z') },
        posterImage: { url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400' },
        location: { city: 'Bangalore', address: '123 Tech Avenue' }
      },
      tickets: [{ tierName: 'General Admission', quantity: 2, price: 2999 }],
      totalAmount: 5998,
      status: 'confirmed',
      contactInfo: { name: 'Sample User', email: user?.email || 'user@example.com' },
      createdAt: new Date(),
      qrCode: 'sample-qr-code-1'
    },
    {
      _id: 'mock-booking-2',
      bookingNumber: 'BK' + Math.floor(Math.random() * 10000).toString().padStart(4, '0'),
      event: {
        _id: 'mock-event-2',
        title: 'Summer Music Festival',
        eventDate: { startDate: new Date('2025-12-28T18:00:00.000Z') },
        posterImage: { url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400' },
        location: { city: 'Mumbai', address: '456 Festival Grounds' }
      },
      tickets: [{ tierName: 'VIP', quantity: 1, price: 8999 }],
      totalAmount: 8999,
      status: 'confirmed',
      contactInfo: { name: 'Sample User', email: user?.email || 'user@example.com' },
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      qrCode: 'sample-qr-code-2'
    },
    {
      _id: 'mock-booking-3',
      bookingNumber: 'BK' + Math.floor(Math.random() * 10000).toString().padStart(4, '0'),
      event: {
        _id: 'mock-event-3',
        title: 'Modern Art Exhibition',
        eventDate: { startDate: new Date('2025-12-22T11:00:00.000Z') },
        posterImage: { url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400' },
        location: { city: 'Delhi', address: '789 Gallery Street' }
      },
      tickets: [{ tierName: 'General Admission', quantity: 1, price: 899 }],
      totalAmount: 899,
      status: 'confirmed',
      contactInfo: { name: 'Sample User', email: user?.email || 'user@example.com' },
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      qrCode: 'sample-qr-code-3'
    }
  ];

  // Connection and authentication checking
  const checkConnection = async () => {
    try {
      const response = await axios.get('/health', { timeout: 3000 });
      setConnectionStatus('connected');
      return true;
    } catch (error) {
      setConnectionStatus('disconnected');
      return false;
    }
  };

  const checkAuthentication = () => {
    const storedUser = localStorage.getItem('user');
    const hasValidAuth = storedUser && user;
    
    console.log('🔐 Authentication check:', {
      storedUser: !!storedUser,
      contextUser: !!user,
      userEmail: user?.email,
      hasValidAuth
    });
    
    return hasValidAuth;
  };

  // Retry mechanism with exponential backoff
  const retryWithDelay = async (fn, delay = 1000, maxRetries = 3) => {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (error) {
        console.log(`🔄 Retry attempt ${i + 1}/${maxRetries}:`, error.message);
        if (i === maxRetries - 1) throw error;
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
      }
    }
  };

  // Smart fallback decision
  const shouldUseFallback = (error) => {
    const isConnected = navigator.onLine;
    const isAuthError = error.response?.status === 401;
    const isServerError = error.response?.status >= 500;
    const isConnectionError = error.isConnectionError || !isConnected;
    
    return !isAuthError && (isConnectionError || isServerError || connectionStatus === 'disconnected');
  };

  // Enhanced fetch bookings function
  const fetchBookings = useCallback(async (page = 1, showRefreshMessage = false, forceRetry = false) => {
    console.log('📋 Fetching bookings...', { 
      page, 
      showRefreshMessage, 
      forceRetry, 
      retryCount,
      connectionStatus,
      userEmail: user?.email 
    });
    
    // Prevent infinite retry loops
    if (retryCount >= 5 && !forceRetry) {
      console.log('🚫 Max retry count reached, using fallback');
      const fallbackBookings = createMockBookings();
      setBookings(fallbackBookings);
      setPagination({ page: 1, pages: 1, total: fallbackBookings.length });
      setIsUsingFallback(true);
      setError('Service unavailable - showing sample data');
      if (!toastShown) {
        showInfo('📱 Showing sample bookings (service temporarily unavailable)');
        setToastShown(true);
      }
      setLoading(false);
      setRefreshing(false);
      return;
    }
    
    try {
      // Set loading states
      if (showRefreshMessage) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      setIsUsingFallback(false);

      // Check connection first with timeout
      if (connectionStatus === 'checking') {
        const connectionPromise = Promise.race([
          checkConnection(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Connection timeout')), 3000))
        ]);
        
        try {
          await connectionPromise;
        } catch (connError) {
          console.log('🔌 Connection check failed:', connError.message);
          setConnectionStatus('disconnected');
        }
      }

      // Check authentication
      if (!checkAuthentication() && !forceRetry && retryCount < 2) {
        console.log('❌ Authentication check failed');
        setRetryCount(prev => prev + 1);
        setTimeout(() => fetchBookings(page, false, true), 1000);
        return;
      }

      // Attempt API call with timeout and retry mechanism
      const fetchFromAPI = async () => {
        console.log('🌐 Making API request to /bookings');
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
        
        try {
          const response = await axios.get(`/bookings?page=${page}&limit=10`, {
            signal: controller.signal,
            timeout: 5000
          });
          clearTimeout(timeoutId);
          console.log('✅ API Response received:', response.data);
          return response;
        } catch (error) {
          clearTimeout(timeoutId);
          throw error;
        }
      };

      const response = await retryWithDelay(fetchFromAPI, 1000, 2); // Reduced retries
      
      // Handle successful response
      if (response.data) {
        const { bookings: apiBookings = [], page: currentPage = 1, pages = 1, total = 0 } = response.data;
        
        console.log('📊 Setting bookings data:', apiBookings.length, 'bookings');
        setBookings(apiBookings);
        setPagination({ page: currentPage, pages, total });
        setRetryCount(0);
        setConnectionStatus('connected');
        
        if (showRefreshMessage) {
          showSuccess(`Bookings refreshed! Found ${total} booking(s).`);
        }
        return;
      }
      
      // Empty response
      console.log('📭 No bookings data received');
      setBookings([]);
      setPagination({ page: 1, pages: 1, total: 0 });
      
    } catch (error) {
      console.error('❌ Error fetching bookings:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        isConnectionError: error.isConnectionError,
        retryCount
      });
      
      setRetryCount(prev => prev + 1);
      
      // Determine response strategy - prevent infinite loops
      if (shouldUseFallback(error) || retryCount >= 3) {
        console.log('🎭 Using fallback data strategy');
        const fallbackBookings = createMockBookings();
        setBookings(fallbackBookings);
        setPagination({ page: 1, pages: 1, total: fallbackBookings.length });
        setIsUsingFallback(true);
        setConnectionStatus('disconnected');
        
        setError('Using sample data - backend connection unavailable');
        if (!toastShown) {
          showInfo('📱 Showing sample bookings (connection issue detected)');
          setToastShown(true);
        }
        
      } else if (error.response?.status === 401) {
        console.log('🔐 Authentication error');
        setBookings([]);
        setPagination({ page: 1, pages: 1, total: 0 });
        setError('Please log in to view your bookings');
        showError('Authentication required. Please log in again.');
        
      } else if (retryCount < 2) { // Reduced from 3 to 2
        console.log('🔄 Auto-retrying...');
        setError('Retrying connection...');
        // Add exponential backoff to prevent rapid retries
        const retryDelay = Math.min(2000 * Math.pow(2, retryCount), 8000);
        setTimeout(() => fetchBookings(page, false, true), retryDelay);
        return;
        
      } else {
        console.log('💥 Max retries exceeded, using fallback');
        const fallbackBookings = createMockBookings();
        setBookings(fallbackBookings);
        setPagination({ page: 1, pages: 1, total: fallbackBookings.length });
        setIsUsingFallback(true);
        
        setError('Service temporarily unavailable - showing sample data');
        if (!toastShown) {
          showInfo('📱 Using sample data (service temporarily unavailable)');
          setToastShown(true);
        }
      }
      
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user, retryCount, connectionStatus, showSuccess, showError, showInfo, toastShown]);

  // Enhanced cancel booking with fallback handling
  const cancelBooking = async (bookingId, bookingNumber) => {
    if (!window.confirm(`Cancel booking ${bookingNumber}? This action cannot be undone.`)) {
      return;
    }

    try {
      console.log('🗑️ Cancelling booking:', bookingId);
      
      // Handle fallback/demo bookings
      if (isUsingFallback || bookingId.startsWith('mock-')) {
        console.log('🎭 Simulating cancel for demo booking');
        setBookings(prev => prev.filter(booking => booking._id !== bookingId));
        showInfo('Demo booking cancelled (sample data only)');
        return;
      }
      
      // Real API call
      await axios.put(`/bookings/${bookingId}/cancel`);
      console.log('✅ Booking cancelled successfully');
      showSuccess(`Booking ${bookingNumber} cancelled successfully!`);
      
      // Refresh bookings after a short delay
      setTimeout(() => fetchBookings(pagination.page, true), 500);
      
    } catch (error) {
      console.error('❌ Error cancelling booking:', error);
      
      const status = error.response?.status;
      if (status === 401) {
        showError('Authentication required. Please log in again.');
      } else if (status === 404) {
        showError('Booking not found. It may have already been cancelled.');
      } else if (status >= 500) {
        showError('Server error. Please try again later.');
      } else {
        showError('Failed to cancel booking. Please try again.');
      }
    }
  };

  // Handle page changes
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      fetchBookings(newPage);
    }
  };

  // Initialize data
  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user, fetchBookings]);

  // Status indicator component
  const StatusIndicator = () => (
    <div className="flex items-center space-x-2 text-sm">
      <div className={`w-2 h-2 rounded-full ${
        connectionStatus === 'connected' ? 'bg-green-500' : 
        connectionStatus === 'disconnected' ? 'bg-red-500' : 
        'bg-yellow-500'
      }`}></div>
      <span className="text-gray-400">
        {connectionStatus === 'connected' ? 'Connected' : 
         connectionStatus === 'disconnected' ? 'Offline' : 
         'Checking...'}
        {isUsingFallback && ' (Sample Data)'}
      </span>
    </div>
  );

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-black text-white">
        {/* Navigation */}
        <nav className="bg-black border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex justify-between items-center">
              <Link to="/" className="text-2xl font-bold text-red-500">
                BookMyShow
              </Link>
              <div className="flex items-center space-x-6">
                <Link to="/events" className="text-gray-300 hover:text-white transition-colors">Events</Link>
                <Link to="/user/bookings" className="text-red-400 font-semibold">My Bookings</Link>
                <StatusIndicator />
                <div className="flex items-center space-x-4">
                  <span className="text-gray-300">Welcome, {user?.email}</span>
                  <button 
                    onClick={() => supabase.auth.signOut()}
                    className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold">My Bookings</h1>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => fetchBookings(pagination.page, true)}
                disabled={refreshing}
                className="bg-red-600 hover:bg-red-700 disabled:opacity-50 px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
              >
                <span>{refreshing ? '🔄' : '⟳'}</span>
                <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
              </button>
            </div>
          </div>

          {/* Error/Status Messages */}
          {error && (
            <div className={`mb-6 p-4 rounded-lg border ${
              isUsingFallback 
                ? 'bg-blue-500/10 border-blue-500/30 text-blue-300'
                : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-300'
            }`}>
              <div className="flex items-center space-x-2">
                <span>{isUsingFallback ? '📱' : '⚠️'}</span>
                <span>{error}</span>
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
              <span className="ml-3 text-gray-400">Loading your bookings...</span>
            </div>
          ) : bookings.length === 0 ? (
            /* Empty State */
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🎫</div>
              <h2 className="text-2xl font-bold mb-4">No Bookings Yet</h2>
              <p className="text-gray-400 mb-8">
                {isUsingFallback 
                  ? "No sample bookings to show. The system is in demo mode."
                  : "You haven't booked any events yet. Start exploring!"
                }
              </p>
              <Link 
                to="/events" 
                className="bg-red-600 hover:bg-red-700 px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Browse Events
              </Link>
            </div>
          ) : (
            /* Bookings List */
            <div className="space-y-6">
              {bookings.map((booking) => (
                <div key={booking._id} className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:bg-gray-800/50 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-start space-x-4">
                      {booking.event?.posterImage?.url && (
                        <img 
                          src={booking.event.posterImage.url} 
                          alt={booking.event?.title}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                      )}
                      <div>
                        <h3 className="text-xl font-bold">{booking.event?.title || 'Event Title'}</h3>
                        <p className="text-gray-400">
                          {booking.event?.eventDate?.startDate 
                            ? new Date(booking.event.eventDate.startDate).toLocaleDateString() + ' at ' + 
                              new Date(booking.event.eventDate.startDate).toLocaleTimeString()
                            : 'Date TBD'
                          }
                        </p>
                        <p className="text-gray-500 text-sm">
                          {booking.event?.location?.city && `📍 ${booking.event.location.city}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        booking.status === 'confirmed' 
                          ? 'bg-green-500/20 text-green-400' 
                          : 'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {booking.status?.charAt(0).toUpperCase() + booking.status?.slice(1)}
                      </div>
                      {isUsingFallback && (
                        <div className="px-2 py-1 rounded text-xs bg-blue-500/20 text-blue-400">
                          DEMO
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-gray-400 text-sm">Booking #</p>
                      <p className="font-semibold">{booking.bookingNumber || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Tickets</p>
                      <p className="font-semibold">
                        {booking.tickets ? 
                          booking.tickets.map(t => `${t.quantity}x ${t.tierName}`).join(', ') :
                          `${booking.quantity}x ${booking.ticketType}`
                        }
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Total Cost</p>
                      <p className="font-semibold text-red-500">
                        ₹{(booking.totalAmount || booking.totalCost || 0).toFixed(0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Booked On</p>
                      <p className="font-semibold">
                        {new Date(booking.createdAt || booking.bookingDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Link
                      to={`/user/bookings/${booking._id}`}
                      className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors text-sm"
                    >
                      View Details
                    </Link>
                    <Link 
                      to={`/events/${booking.event?._id || booking.eventId || 'demo'}`}
                      className="border border-gray-600 hover:bg-gray-800 px-4 py-2 rounded-lg transition-colors text-sm"
                    >
                      Event Info
                    </Link>
                    {booking.status === 'confirmed' && (
                      <button 
                        onClick={() => cancelBooking(booking._id, booking.bookingNumber)}
                        className="border border-red-600 hover:bg-red-600/20 text-red-400 hover:text-red-300 px-4 py-2 rounded-lg transition-colors text-sm"
                      >
                        Cancel Booking
                      </button>
                    )}
                    <button className="border border-gray-600 hover:bg-gray-800 px-4 py-2 rounded-lg transition-colors text-sm">
                      Download Ticket
                    </button>
                  </div>
                </div>
              ))}

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex justify-center items-center space-x-4 mt-8">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page <= 1}
                    className="px-3 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                  >
                    Previous
                  </button>
                  
                  <div className="flex space-x-2">
                    {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => {
                      const page = i + Math.max(1, pagination.page - 2);
                      return (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`px-3 py-2 rounded-lg transition-colors ${
                            pagination.page === page
                              ? 'bg-red-600 text-white'
                              : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page >= pagination.pages}
                    className="px-3 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}

              {/* Footer Info */}
              <div className="text-center text-gray-500 text-sm mt-8">
                Showing {bookings.length} of {pagination.total} booking(s)
                {isUsingFallback && (
                  <span className="block mt-1">
                    📱 Sample data mode - Connect to backend to view real bookings
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}

export default UserBookingsPage;