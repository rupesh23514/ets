import React from 'react';

function BookingConfirmationCard({ booking }) {
  if (!booking) return null;

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="bg-gradient-to-br from-gray-800 via-gray-900 to-black rounded-2xl p-6 border border-green-500 shadow-2xl">
      {/* Success Header */}
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Booking Confirmed!</h2>
        <p className="text-gray-300">Your tickets have been successfully booked</p>
      </div>

      {/* Event Info with Image */}
      <div className="flex items-start space-x-4 mb-6 p-4 bg-gray-800/50 rounded-xl">
        <div className="flex-shrink-0">
          <img 
            src={booking.event?.posterImage?.url || booking.event?.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=300'}
            alt={booking.eventTitle}
            className="w-20 h-20 object-cover rounded-lg border-2 border-red-500"
          />
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white mb-1">{booking.eventTitle}</h3>
          <div className="space-y-1 text-sm text-gray-300">
            <p className="flex items-center">
              <span className="text-yellow-400 mr-2">📅</span>
              {formatDate(booking.eventDate)} at {formatTime(booking.eventDate)}
            </p>
            <p className="flex items-center">
              <span className="text-blue-400 mr-2">📍</span>
              {booking.venue?.name || 'Venue Location'}
            </p>
            <p className="flex items-center">
              <span className="text-green-400 mr-2">📧</span>
              {booking.contactInfo?.email}
            </p>
          </div>
        </div>
      </div>

      {/* Booking Details */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {/* Booking Number */}
        <div className="text-center bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-4">
          <div className="text-lg font-bold text-white">{booking.bookingNumber}</div>
          <div className="text-xs text-blue-100">Booking ID</div>
        </div>

        {/* Tickets Count */}
        <div className="text-center bg-gradient-to-br from-red-600 to-red-700 rounded-lg p-4">
          <div className="text-2xl font-bold text-white">{booking.selectedSeats?.length || 1}</div>
          <div className="text-xs text-red-100">Ticket{(booking.selectedSeats?.length || 1) > 1 ? 's' : ''}</div>
        </div>

        {/* Ticket Type */}
        <div className="text-center bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg p-4">
          <div className="text-sm font-semibold text-white truncate">{booking.ticketType}</div>
          <div className="text-xs text-purple-100">Category</div>
        </div>

        {/* Total Amount */}
        <div className="text-center bg-gradient-to-br from-green-600 to-green-700 rounded-lg p-4">
          <div className="text-lg font-bold text-white">₹{booking.totalAmount?.toFixed(0)}</div>
          <div className="text-xs text-green-100">Total Paid</div>
        </div>
      </div>

      {/* Selected Seats */}
      {booking.selectedSeats && booking.selectedSeats.length > 0 && (
        <div className="bg-gray-800/30 rounded-lg p-4 mb-6">
          <h4 className="text-white font-semibold mb-2 flex items-center">
            <span className="text-yellow-400 mr-2">🎟️</span>
            Selected Seats
          </h4>
          <div className="flex flex-wrap gap-2">
            {booking.selectedSeats.map((seat, index) => (
              <span 
                key={index} 
                className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-medium"
              >
                {typeof seat === 'string' ? seat : `${seat.row}${seat.column}`}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Footer Actions */}
      <div className="border-t border-gray-600 pt-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <button className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-3 rounded-lg transition-all duration-300 font-medium">
            📱 Download Ticket
          </button>
          <button className="flex-1 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white px-4 py-3 rounded-lg transition-all duration-300 font-medium">
            📧 Email Confirmation
          </button>
        </div>
        
        <div className="text-center mt-4">
          <p className="text-xs text-gray-400">
            Confirmation sent to {booking.contactInfo?.email}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Booked on {formatDate(booking.bookingDate)} • Keep this for your records
          </p>
        </div>
      </div>
    </div>
  );
}

export default BookingConfirmationCard;