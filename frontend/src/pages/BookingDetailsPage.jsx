import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ProtectedRoute from '../components/ProtectedRoute';
import axios from '../lib/axiosConfig';

function BookingDetailsPage() {
  const { bookingId } = useParams();
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch booking details
  useEffect(() => {
    const fetchBookingDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await axios.get(`/bookings/${bookingId}`);
        setBooking(response.data);
      } catch (error) {
        console.error('Error fetching booking details:', error);
        setError('Failed to load booking details');
        showError('Failed to load booking details. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (bookingId) {
      fetchBookingDetails();
    }
  }, [bookingId, showError]);

  // Cancel booking
  const handleCancelBooking = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) {
      return;
    }

    try {
      await axios.put(`/bookings/${bookingId}/cancel`);
      showSuccess('Booking cancelled successfully');
      // Update local state
      setBooking(prev => ({ ...prev, status: 'cancelled' }));
    } catch (error) {
      console.error('Error cancelling booking:', error);
      showError('Failed to cancel booking. Please try again.');
    }
  };

  // Download ticket/receipt
  const handleDownloadTicket = () => {
    // TODO: Implement ticket download functionality
    showInfo('Download functionality will be implemented soon');
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount / 100);
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-600 text-green-100';
      case 'pending':
        return 'bg-yellow-600 text-yellow-100';
      case 'cancelled':
        return 'bg-red-600 text-red-100';
      case 'refunded':
        return 'bg-blue-600 text-blue-100';
      case 'partial_refund':
        return 'bg-purple-600 text-purple-100';
      default:
        return 'bg-gray-600 text-gray-100';
    }
  };

  if (loading) {
    return (
      <ProtectedRoute requireVerifiedEmail={true}>
        <div className="min-h-screen bg-black text-white flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto mb-4"></div>
            <p className="text-gray-300">Loading booking details...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (error || !booking) {
    return (
      <ProtectedRoute requireVerifiedEmail={true}>
        <div className="min-h-screen bg-black text-white">
          <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
                EventTickets
              </Link>
              <Link to="/user/bookings" className="text-gray-300 hover:text-white transition-colors">
                ← Back to Bookings
              </Link>
            </div>
          </nav>
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-white mb-4">Booking Not Found</h1>
              <p className="text-gray-400 mb-6">{error || 'The booking you\'re looking for doesn\'t exist or you don\'t have permission to view it.'}</p>
              <Link
                to="/user/bookings"
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
              >
                Back to My Bookings
              </Link>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requireVerifiedEmail={true}>
      <div className="min-h-screen bg-black text-white">
        {/* Navigation */}
        <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
              EventTickets
            </Link>
            <Link to="/user/bookings" className="text-gray-300 hover:text-white transition-colors">
              ← Back to My Bookings
            </Link>
          </div>
        </nav>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
            <div className="flex flex-col md:flex-row justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">
                  {booking.event?.title || 'Event Details'}
                </h1>
                <p className="text-gray-400">Booking ID: {booking._id}</p>
              </div>
              <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(booking.status)}`}>
                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1).replace('_', ' ')}
              </span>
            </div>

            {booking.event?.posterImage && (
              <div className="h-64 bg-gray-800 rounded-lg overflow-hidden">
                <img 
                  src={booking.event.posterImage.url} 
                  alt={booking.event.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Event Information */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Event Information</h2>
              
              {booking.event?.eventDate?.startDate && (
                <div className="mb-4">
                  <p className="text-sm text-gray-400">Date & Time</p>
                  <p className="text-white font-medium">{formatDate(booking.event.eventDate.startDate)}</p>
                </div>
              )}

              {booking.event?.venue && (
                <div className="mb-4">
                  <p className="text-sm text-gray-400">Venue</p>
                  <p className="text-white">{booking.event.venue.name}</p>
                  <p className="text-gray-300 text-sm">{booking.event.venue.address}</p>
                </div>
              )}

              <div className="mb-4">
                <p className="text-sm text-gray-400">Booking Date</p>
                <p className="text-white">{new Date(booking.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            {/* Booking Details */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Booking Details</h2>
              
              <div className="space-y-4">
                {/* Tickets */}
                <div>
                  <p className="text-sm text-gray-400 mb-2">Tickets</p>
                  <div className="space-y-2">
                    {booking.tickets.map((ticket, index) => (
                      <div key={index} className="bg-gray-800 rounded-lg p-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-white font-medium">{ticket.ticketTier}</p>
                            <p className="text-gray-400 text-sm">Ticket #{ticket.ticketNumber}</p>
                            {ticket.seat && (
                              <p className="text-gray-400 text-sm">
                                Row {ticket.seat.row}, Seat {ticket.seat.column}
                                {ticket.seat.zoneId && ` (${ticket.seat.zoneId})`}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-white font-medium">{formatCurrency(ticket.price)}</p>
                            {ticket.isScanned && (
                              <p className="text-green-400 text-xs">✓ Scanned</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Contact Information */}
                {booking.contactInfo && (
                  <div>
                    <p className="text-sm text-gray-400 mb-2">Contact Information</p>
                    <div className="bg-gray-800 rounded-lg p-3">
                      <p className="text-white">{booking.contactInfo.name}</p>
                      <p className="text-gray-400">{booking.contactInfo.email}</p>
                      {booking.contactInfo.phone && (
                        <p className="text-gray-400">{booking.contactInfo.phone}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Payment Summary */}
                <div className="border-t border-gray-800 pt-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-400">Subtotal</span>
                    <span className="text-white">{formatCurrency(booking.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between items-center text-lg font-semibold">
                    <span className="text-white">Total</span>
                    <span className="text-white">{formatCurrency(booking.totalAmount)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mt-6">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleDownloadTicket}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
              >
                Download Ticket
              </button>
              
              {booking.event && (
                <Link
                  to={`/events/${booking.event._id}`}
                  className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors text-center"
                >
                  View Event Details
                </Link>
              )}

              {booking.status === 'confirmed' && (
                <button
                  onClick={handleCancelBooking}
                  className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
                >
                  Cancel Booking
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}

export default BookingDetailsPage;