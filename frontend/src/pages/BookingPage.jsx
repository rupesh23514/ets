import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ProtectedRoute from '../components/ProtectedRoute';
import BookMyShowSeatSelection from '../components/booking/BookMyShowSeatSelection';

function BookingPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showSuccess, showError, showInfo } = useToast();
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(false); // Set to false for instant loading
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [ticketType, setTicketType] = useState('');
  const [currentStep, setCurrentStep] = useState('selectType');
  const [isBooking, setIsBooking] = useState(false);
  const [contactInfo, setContactInfo] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: ''
  });

  // Static event data for instant loading
  const staticEvents = {
    '1': {
      _id: '1',
      title: 'Tech Conference 2025',
      description: 'Join industry leaders for the biggest tech conference of the year. Featuring keynotes from top executives and hands-on workshops.',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=500',
      category: 'Technology',
      eventDate: { startDate: new Date("2025-12-15T09:00:00Z") },
      venue: {
        name: "Tech Center",
        address: "123 Tech Avenue, San Francisco, CA",
        capacity: 500
      },
      price: { min: 299, max: 599 },
      posterImage: { url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=500" },
      organizer: { name: "TechEvents Inc" },
      availableTickets: 150,
      status: "published",
      ticketTiers: [
        { name: 'General Admission', price: 29900, description: 'Access to all sessions and networking', available: 100 },
        { name: 'VIP Pass', price: 59900, description: 'Premium seating, exclusive networking, meals included', available: 50 }
      ]
    },
    '2': {
      _id: '2',
      title: 'Summer Music Festival',
      description: 'Experience the best indie bands and electronic music artists in an outdoor festival setting.',
      image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500',
      category: 'Music',
      eventDate: { startDate: new Date("2025-12-22T16:00:00Z") },
      venue: {
        name: "Outdoor Stage",
        address: "456 Festival Grounds, Austin, TX",
        capacity: 1000
      },
      price: { min: 89, max: 199 },
      posterImage: { url: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500" },
      organizer: { name: "Music Fest Organizers" },
      availableTickets: 300,
      status: "published",
      ticketTiers: [
        { name: 'General Access', price: 8900, description: 'Access to main stage and food areas', available: 200 },
        { name: 'VIP Experience', price: 19900, description: 'Front stage access, VIP lounge, complimentary drinks', available: 100 }
      ]
    },
    '3': {
      _id: '3',
      title: 'Art Gallery Opening',
      description: 'Discover contemporary art pieces from emerging local artists. Wine and refreshments included.',
      image: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=500',
      category: 'Art',
      eventDate: { startDate: new Date("2025-12-20T18:00:00Z") },
      venue: {
        name: "Modern Art Gallery",
        address: "789 Art District, New York, NY",
        capacity: 200
      },
      price: { min: 25, max: 75 },
      posterImage: { url: "https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=500" },
      organizer: { name: "Art Community NYC" },
      availableTickets: 50,
      status: "published",
      ticketTiers: [
        { name: 'Standard Entry', price: 2500, description: 'Gallery access and refreshments', available: 30 },
        { name: 'Collector Pass', price: 7500, description: 'Private viewing, artist meet & greet, catalog included', available: 20 }
      ]
    }
  };

  // Load static event data instantly
  useEffect(() => {
    const loadEvent = () => {
      const eventData = staticEvents[eventId] || staticEvents['1']; // Default to first event
      setEvent(eventData);
      
      // Set contact info
      setContactInfo({
        name: user?.name || user?.email?.split('@')[0] || '',
        email: user?.email || '',
        phone: ''
      });
    };

    loadEvent();
  }, [eventId, user, showInfo]);

  const handleBooking = async () => {
    // Prevent multiple simultaneous booking attempts
    if (isBooking) {
      showError('Booking already in progress...');
      return;
    }

    if (selectedSeats.length === 0 || !ticketType) {
      showError('Please select seats and ticket type before booking.');
      return;
    }

    if (!contactInfo.name || !contactInfo.email) {
      showError('Please provide contact information before booking.');
      return;
    }

    setIsBooking(true);
    
    // Add timeout to prevent hanging
    const timeoutId = setTimeout(() => {
      setIsBooking(false);
      showError('Booking timeout. Please try again.');
    }, 10000); // 10 second timeout
    
    try {
      // Get selected ticket type info
      const selectedTicketTier = event.ticketTiers?.find(t => t.name === ticketType);
      
      if (!selectedTicketTier) {
        clearTimeout(timeoutId);
        setIsBooking(false);
        showError('Invalid ticket type selected.');
        return;
      }

      // Quick booking simulation (reduced time)
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Create booking object
      const bookingData = {
        eventId: event._id,
        eventTitle: event.title,
        eventDate: event.eventDate.startDate,
        venue: event.venue,
        selectedSeats: selectedSeats.map(seat => typeof seat === 'string' ? seat : `${seat.row}${seat.column}`),
        ticketType: ticketType,
        totalAmount: selectedSeats.length * selectedTicketTier.price / 100,
        contactInfo: contactInfo,
        bookingDate: new Date(),
        bookingNumber: `BK${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`
      };

      clearTimeout(timeoutId);
      
      // Navigate to success page with booking data
      setTimeout(() => {
        navigate('/booking-success', { 
          state: { 
            booking: {
              ...bookingData,
              event: event // Include full event details
            }
          } 
        });
      }, 1000);

    } catch (error) {
      clearTimeout(timeoutId);
      console.error('Booking error:', error);
      showError('Booking failed. Please try again.');
    } finally {
      setIsBooking(false);
    }
  };

  // Show loading state (if needed)
  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-black text-white flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
        </div>
      </ProtectedRoute>
    );
  }

  // Show error if no event
  if (!event) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-black text-white flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Event Not Found</h1>
            <Link to="/events" className="text-red-500 hover:underline">
              Back to Events
            </Link>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-black text-white">
        {/* Header */}
        <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
              EventTickets
            </Link>
            
            <div className="flex items-center space-x-4">
              <Link to="/events" className="text-gray-300 hover:text-white">
                ← Back to Events
              </Link>
            </div>
          </div>
        </nav>

        {/* Booking Content */}
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Event Details */}
            <div>
              <img 
                src={event.image} 
                alt={event.title}
                className="w-full h-64 object-cover rounded-xl mb-6"
              />
              <h1 className="text-3xl font-bold mb-4">{event.title}</h1>
              <p className="text-gray-400 mb-6">{event.description}</p>
              
              <div className="space-y-4 mb-6">
                <div className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                  </svg>
                  <span>{formatDate(event.eventDate.startDate)}</span>
                </div>
                
                <div className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <div className="font-medium">{event.venue.name}</div>
                    <div className="text-sm">{event.venue.address}</div>
                  </div>
                </div>
                
                <div className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
                  </svg>
                  <span>{event.availableTickets} tickets available</span>
                </div>
              </div>
            </div>

            {/* Booking Form */}
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-4">Book Your Tickets</h2>
                
                {/* Step 1: Select Ticket Type */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Select Ticket Type</h3>
                  <div className="space-y-3">
                    {event.ticketTiers?.map((ticket) => (
                      <div
                        key={ticket.name}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                          ticketType === ticket.name
                            ? 'border-red-500 bg-red-500/10'
                            : 'border-gray-700 hover:border-gray-600'
                        }`}
                        onClick={() => setTicketType(ticket.name)}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold">{ticket.name}</h3>
                          <span className="text-red-500 font-bold">₹{(ticket.price / 100).toFixed(0)}</span>
                        </div>
                        <p className="text-gray-400 text-sm">{ticket.description}</p>
                        <p className="text-green-400 text-xs mt-1">{ticket.available} available</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Step 2: Contact Information */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Contact Information</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-gray-300 mb-1">Full Name *</label>
                      <input
                        type="text"
                        value={contactInfo.name}
                        onChange={(e) => setContactInfo({...contactInfo, name: e.target.value})}
                        className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded focus:border-red-500 focus:outline-none text-white"
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-300 mb-1">Email Address *</label>
                      <input
                        type="email"
                        value={contactInfo.email}
                        onChange={(e) => setContactInfo({...contactInfo, email: e.target.value})}
                        className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded focus:border-red-500 focus:outline-none text-white"
                        placeholder="Enter your email"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-300 mb-1">Phone Number</label>
                      <input
                        type="tel"
                        value={contactInfo.phone}
                        onChange={(e) => setContactInfo({...contactInfo, phone: e.target.value})}
                        className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded focus:border-red-500 focus:outline-none text-white"
                        placeholder="Enter your phone number"
                      />
                    </div>
                  </div>
                </div>

                {/* Step 3: Seat Selection (if ticket type selected) */}
                {ticketType && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-3">Select Seats</h3>
                    <p className="text-gray-400 mb-4">
                      Selected: {(() => {
                        const selectedTicket = event.ticketTiers?.find(t => t.name === ticketType);
                        const price = selectedTicket ? selectedTicket.price / 100 : 0;
                        return `${selectedTicket.name} - ₹${price.toFixed(0)}`;
                      })()}
                    </p>
                    
                    <BookMyShowSeatSelection
                      ticketType={ticketType}
                      onSeatSelection={(seats, total) => {
                        // Convert seat objects to simple seat strings
                        const seatStrings = seats.map(seat => seat.seatNumber || seat.id?.split(':')[1] || seat);
                        setSelectedSeats(seatStrings);
                      }}
                    />
                  </div>
                )}

                {/* Enhanced Book Button */}
                <div className="mt-6">
                  <button
                    onClick={handleBooking}
                    disabled={isBooking || selectedSeats.length === 0 || !ticketType}
                    className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed px-6 py-5 rounded-xl font-bold text-lg transition-all duration-300 shadow-lg border border-red-500 disabled:border-gray-600"
                  >
                    {isBooking ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                        <span>Processing Your Booking...</span>
                      </div>
                    ) : selectedSeats.length === 0 ? (
                      <div className="flex items-center justify-center">
                        <span>🎯 Select Seats to Continue</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center space-x-2">
                        <span>🎫</span>
                        <span>
                          Book {selectedSeats.length} Ticket{selectedSeats.length > 1 ? 's' : ''} - ₹{(() => {
                            const selectedTicket = event.ticketTiers?.find(t => t.name === ticketType);
                            const price = selectedTicket ? selectedTicket.price / 100 : 0;
                            return (price * selectedSeats.length).toFixed(0);
                          })()}
                        </span>
                        <span>💳</span>
                      </div>
                    )}
                  </button>
                  
                  {/* Booking Progress Indicator */}
                  {selectedSeats.length > 0 && ticketType && !isBooking && (
                    <div className="mt-3 text-center">
                      <div className="inline-flex items-center text-sm text-green-400">
                        <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                        Ready to book • Secure payment • Instant confirmation
                      </div>
                    </div>
                  )}
                </div>

                {/* Enhanced Booking Summary with Event Image */}
                {selectedSeats.length > 0 && ticketType && (
                  <div className="mt-6 bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="flex-shrink-0">
                        <img 
                          src={event.posterImage?.url || event.image}
                          alt={event.title}
                          className="w-20 h-20 object-cover rounded-lg border-2 border-red-500"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-white mb-1">{event.title}</h3>
                        <p className="text-gray-300 text-sm">
                          📍 {event.venue?.name || 'Venue'} • {formatDate(event.eventDate.startDate)}
                        </p>
                        <div className="flex items-center mt-2">
                          <span className="bg-green-600 text-white text-xs px-2 py-1 rounded-full">
                            ✓ Confirmed Booking
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="border-t border-gray-600 pt-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {/* Tickets Count */}
                        <div className="text-center bg-gray-700 rounded-lg p-3">
                          <div className="text-2xl font-bold text-red-500">{selectedSeats.length}</div>
                          <div className="text-xs text-gray-300">
                            Ticket{selectedSeats.length > 1 ? 's' : ''} Selected
                          </div>
                        </div>
                        
                        {/* Ticket Type */}
                        <div className="text-center bg-gray-700 rounded-lg p-3">
                          <div className="text-sm font-semibold text-blue-400 truncate">{ticketType}</div>
                          <div className="text-xs text-gray-300">Ticket Type</div>
                        </div>
                        
                        {/* Selected Seats */}
                        <div className="text-center bg-gray-700 rounded-lg p-3">
                          <div className="text-sm font-semibold text-yellow-400">
                            {selectedSeats.length > 3 
                              ? `${selectedSeats.slice(0, 2).join(', ')}...` 
                              : selectedSeats.map(seat => typeof seat === 'string' ? seat : `${seat.row}${seat.column}`).join(', ')
                            }
                          </div>
                          <div className="text-xs text-gray-300">Seat Numbers</div>
                        </div>
                        
                        {/* Total Amount */}
                        <div className="text-center bg-red-600 rounded-lg p-3">
                          <div className="text-lg font-bold text-white">
                            ₹{(() => {
                              const selectedTicket = event.ticketTiers?.find(t => t.name === ticketType);
                              const price = selectedTicket ? selectedTicket.price / 100 : 0;
                              return (price * selectedSeats.length).toFixed(0);
                            })()}
                          </div>
                          <div className="text-xs text-red-100">Total Amount</div>
                        </div>
                      </div>
                      
                      {/* Detailed Breakdown */}
                      <div className="mt-4 p-3 bg-gray-800 rounded-lg">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-300">
                            🎟️ {selectedSeats.length} × {ticketType} @ ₹{(() => {
                              const selectedTicket = event.ticketTiers?.find(t => t.name === ticketType);
                              return selectedTicket ? (selectedTicket.price / 100).toFixed(0) : '0';
                            })()}
                          </span>
                          <span className="text-white font-semibold">
                            ₹{(() => {
                              const selectedTicket = event.ticketTiers?.find(t => t.name === ticketType);
                              const price = selectedTicket ? selectedTicket.price / 100 : 0;
                              return (price * selectedSeats.length).toFixed(0);
                            })()}
                          </span>
                        </div>
                        
                        {selectedSeats.length > 1 && (
                          <div className="mt-2 pt-2 border-t border-gray-600">
                            <div className="text-xs text-gray-400">
                              📍 Selected Seats: {selectedSeats.map(seat => typeof seat === 'string' ? seat : `${seat.row}${seat.column}`).join(' • ')}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}

export default BookingPage;