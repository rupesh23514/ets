import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import EventCard from '../../components/events/EventCard';
import { useAuth } from '../../context/AuthContext';

function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    category: '',
    location: '',
    date: '',
    price: '',
    searchTerm: ''
  });
  
  const navigate = useNavigate();
  const { user } = useAuth();

  // Force immediate refresh on component mount
  useEffect(() => {
    console.log('🚀 EventsPage mounted, forcing immediate refresh...');
    const adminEvents = JSON.parse(localStorage.getItem('adminEvents') || '[]');
    console.log('📦 Immediate check - Admin events:', adminEvents);
    
    if (adminEvents.length > 0) {
      console.log('✅ Found admin events, forcing display update...');
      setLoading(false); // Stop loading immediately if we have admin events
    }
  }, []);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        console.log('🔄 Fetching events...');
        
        // ALWAYS get admin-created events from localStorage FIRST
        const adminEvents = JSON.parse(localStorage.getItem('adminEvents') || '[]');
        console.log('📦 Admin events from localStorage:', adminEvents);
        
        // Hardcoded events for fallback
        const hardcodedEvents = [
          {
            _id: "1",
            title: "Tech Conference 2025",
            description: "Join us for a full day of tech talks, networking, and innovation showcases.",
            location: {
              address: "123 Tech Avenue",
              city: "San Francisco",
              state: "CA",
              country: "USA"
            },
            eventDate: "2025-12-15T09:00:00.000Z",
            category: "Technology",
            name: "Tech Conference 2025",
            dateTime: "2025-12-15T09:00:00.000Z",
            venue: "Tech Center",
            image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87",
            ticketPrice: 7999.20
          },
          {
            _id: "2",
            title: "Music Festival 2025",
            description: "A weekend of amazing live performances across multiple stages.",
            location: {
              address: "456 Music Blvd",
              city: "Los Angeles",
              state: "CA",
              country: "USA"
            },
            eventDate: "2025-11-20T10:00:00.000Z",
            category: "Entertainment",
            name: "Music Festival 2025",
            dateTime: "2025-11-20T10:00:00.000Z",
            venue: "City Amphitheater",
            image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3",
            ticketPrice: 11999.20
          },
          {
            _id: "3",
            title: "Food & Wine Expo",
            description: "Taste the best cuisines and wines from around the world.",
            location: {
              address: "789 Gourmet Street",
              city: "Chicago",
              state: "IL",
              country: "USA"
            },
            eventDate: "2025-10-05T11:00:00.000Z",
            category: "Food",
            name: "Food & Wine Expo",
            dateTime: "2025-10-05T11:00:00.000Z",
            venue: "Convention Center",
            image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0",
            ticketPrice: 6000.00
          }
        ];

        // ALWAYS combine hardcoded + admin events (no API dependency)
        const combinedEvents = [...hardcodedEvents, ...adminEvents];
        console.log('✅ Final combined events:', combinedEvents);
        console.log('📊 Total events count:', combinedEvents.length);
        console.log('👑 Admin events count:', adminEvents.length);
        
        setEvents(combinedEvents);
        setError(null);
        
      } catch (err) {
        console.error('❌ Error fetching events:', err);
        setError('Failed to load events. Please try again later.');
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [filters]);

  // Simple refresh mechanism for admin events
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('👁️ Page became visible, checking for new admin events...');
        // Simple refresh when page becomes visible
        const adminEvents = JSON.parse(localStorage.getItem('adminEvents') || '[]');
        console.log('🔄 Refreshed admin events:', adminEvents);
        
        const hardcodedEvents = [
          {
            _id: "1",
            title: "Tech Conference 2025",
            description: "Join us for a full day of tech talks, networking, and innovation showcases.",
            location: {
              address: "123 Tech Avenue",
              city: "San Francisco",
              state: "CA",
              country: "USA"
            },
            eventDate: "2025-12-15T09:00:00.000Z",
            category: "Technology",
            name: "Tech Conference 2025",
            dateTime: "2025-12-15T09:00:00.000Z",
            venue: "Tech Center",
            image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87",
            ticketPrice: 7999.20
          },
          {
            _id: "2",
            title: "Music Festival 2025",
            description: "A weekend of amazing live performances across multiple stages.",
            location: {
              address: "456 Music Blvd",
              city: "Los Angeles",
              state: "CA",
              country: "USA"
            },
            eventDate: "2025-11-20T10:00:00.000Z",
            category: "Entertainment",
            name: "Music Festival 2025",
            dateTime: "2025-11-20T10:00:00.000Z",
            venue: "City Amphitheater",
            image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3",
            ticketPrice: 11999.20
          },
          {
            _id: "3",
            title: "Food & Wine Expo",
            description: "Taste the best cuisines and wines from around the world.",
            location: {
              address: "789 Gourmet Street",
              city: "Chicago",
              state: "IL",
              country: "USA"
            },
            eventDate: "2025-10-05T11:00:00.000Z",
            category: "Food",
            name: "Food & Wine Expo",
            dateTime: "2025-10-05T11:00:00.000Z",
            venue: "Convention Center",
            image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0",
            ticketPrice: 6000.00
          }
        ];
        
        const combinedEvents = [...hardcodedEvents, ...adminEvents];
        console.log('✅ Updated events display:', combinedEvents.length, 'total events');
        setEvents(combinedEvents);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // Filter logic will be handled by the useEffect
  };

  const filteredEvents = events.filter(event => {
    const matchesCategory = !filters.category || event.category === filters.category;
    const matchesLocation = !filters.location || 
      event.location?.city?.toLowerCase().includes(filters.location.toLowerCase()) ||
      event.venue?.toLowerCase().includes(filters.location.toLowerCase());
    const matchesSearch = !filters.searchTerm || 
      event.title?.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
      event.description?.toLowerCase().includes(filters.searchTerm.toLowerCase());
    
    return matchesCategory && matchesLocation && matchesSearch;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-violet-500 border-opacity-50 mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading events...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
      {/* Header */}
      <div className="pt-20 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-4xl md:text-5xl font-bold text-white">
              Discover Amazing Events
            </h1>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              🔄 Refresh Events
            </button>
            <button
              onClick={() => {
                const adminEvents = JSON.parse(localStorage.getItem('adminEvents') || '[]');
                console.log('🔍 DEBUG - Admin Events in localStorage:', adminEvents);
                console.log('🔍 DEBUG - localStorage raw:', localStorage.getItem('adminEvents'));
                alert(`Found ${adminEvents.length} admin events in localStorage. Check console for details.`);
              }}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              🔍 Debug Admin Events
            </button>
          </div>
          <p className="text-xl text-gray-300 max-w-2xl">
            Find the perfect event for your interests. From tech conferences to music festivals, we have it all.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="px-4 sm:px-6 lg:px-8 mb-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
            <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {/* Search */}
              <div>
                <input
                  type="text"
                  name="searchTerm"
                  placeholder="Search events..."
                  value={filters.searchTerm}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:border-violet-500 focus:outline-none text-white placeholder-gray-400"
                />
              </div>

              {/* Category */}
              <div>
                <select
                  name="category"
                  value={filters.category}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:border-violet-500 focus:outline-none text-white"
                >
                  <option value="">All Categories</option>
                  <option value="Technology">Technology</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Food">Food</option>
                  <option value="Sports">Sports</option>
                  <option value="Business">Business</option>
                  <option value="Education">Education</option>
                  <option value="Health">Health</option>
                  <option value="Admin Created">Admin Created</option>
                </select>
              </div>

              {/* Location */}
              <div>
                <input
                  type="text"
                  name="location"
                  placeholder="Location..."
                  value={filters.location}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:border-violet-500 focus:outline-none text-white placeholder-gray-400"
                />
              </div>

              {/* Date */}
              <div>
                <input
                  type="date"
                  name="date"
                  value={filters.date}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:border-violet-500 focus:outline-none text-white"
                />
              </div>

              {/* Clear Filters */}
              <div>
                <button
                  type="button"
                  onClick={() => setFilters({ category: '', location: '', date: '', price: '', searchTerm: '' })}
                  className="w-full px-4 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-medium transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Events Grid */}
      <div className="px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-7xl mx-auto">
          {error && (
            <div className="text-center mb-8">
              <p className="text-red-400 text-lg">{error}</p>
            </div>
          )}
          
          {filteredEvents.length === 0 ? (
            <div className="text-center py-16">
              <h3 className="text-2xl font-semibold text-gray-300 mb-4">No events found</h3>
              <p className="text-gray-400">Try adjusting your filters to see more events.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredEvents.map(event => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default EventsPage;