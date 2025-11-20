import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { getSocket } from '../../utils/socketClient';
import { Search, Filter, Calendar, MapPin, DollarSign, Loader2, X } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

/**
 * ENHANCED EVENT PAGE WITH REAL-TIME UPDATES
 * 
 * UX/UI Improvements:
 * 1. Clean Minimal UI - Modern card design with proper spacing
 * 2. Strong Visual Hierarchy - Featured events section, clear CTAs
 * 3. Micro-interactions - Smooth animations, hover effects
 * 4. Responsive Design - Mobile-optimized grid layouts
 * 5. Real-time Updates - Live event list updates via WebSocket
 * 6. Loading States - Skeleton screens for better UX
 */

const EnhancedEventPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPrice, setSelectedPrice] = useState('all');
  const navigate = useNavigate();
  const { toast } = useToast();

  // Real-time socket updates
  useEffect(() => {
    const socket = getSocket();
    
    if (socket) {
      // Listen for new events
      socket.on('event_created', (newEvent) => {
        setEvents(prev => [newEvent, ...prev]);
        toast({
          title: "New Event Available!",
          description: newEvent.title,
          variant: "success"
        });
      });

      // Listen for event updates
      socket.on('event_updated', (updatedEvent) => {
        setEvents(prev => prev.map(event => 
          event._id === updatedEvent._id ? updatedEvent : event
        ));
      });

      // Listen for event deletion
      socket.on('event_deleted', (eventId) => {
        setEvents(prev => prev.filter(event => event._id !== eventId));
      });
    }

    return () => {
      if (socket) {
        socket.off('event_created');
        socket.off('event_updated');
        socket.off('event_deleted');
      }
    };
  }, [toast]);

  // Fetch events
  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/events');
      setEvents(response.data.events || []);
    } catch (error) {
      console.error('Error fetching events:', error);
      toast({
        title: "Error",
        description: "Failed to load events",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Filter events
  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || event.category === selectedCategory;
    const matchesPrice = selectedPrice === 'all' || 
      (selectedPrice === 'free' && event.ticketPrice === 0) ||
      (selectedPrice === 'paid' && event.ticketPrice > 0);
    
    return matchesSearch && matchesCategory && matchesPrice && event.status === 'published';
  });

  const categories = ['Technology', 'Entertainment', 'Food', 'Business', 'Arts', 'Health', 'Education', 'Sports'];

  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-violet-900 via-purple-900 to-red-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
              Discover Amazing Events
            </h1>
            <p className="text-xl text-gray-200 mb-8">
              Find and book tickets for the best events happening near you
            </p>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search events, venues, artists..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Filters */}
        <div className="mb-8 flex flex-col sm:flex-row gap-4">
          {/* Category Filter */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-400 mb-2">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
            >
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Price Filter */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-400 mb-2">Price</label>
            <select
              value={selectedPrice}
              onChange={(e) => setSelectedPrice(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
            >
              <option value="all">All Prices</option>
              <option value="free">Free</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-400">
            {loading ? 'Loading...' : `${filteredEvents.length} events found`}
          </p>
        </div>

        {/* Events Grid */}
        {loading ? (
          <EventsSkeleton />
        ) : filteredEvents.length === 0 ? (
          <EmptyState searchTerm={searchTerm} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredEvents.map((event) => (
                <EnhancedEventCard
                  key={event._id}
                  event={event}
                  onClick={() => navigate(`/events/${event._id}`)}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

// Enhanced Event Card with Micro-interactions
const EnhancedEventCard = ({ event, onClick }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -8, scale: 1.02 }}
      onClick={onClick}
      className="bg-gray-900 border border-violet-900/20 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-violet-500/20 transition-all cursor-pointer group"
    >
      {/* Image */}
      <div className="relative h-56 overflow-hidden bg-gradient-to-br from-violet-900/30 to-red-900/30">
        {event.image ? (
          <img
            src={event.image}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Calendar className="w-20 h-20 text-gray-700" />
          </div>
        )}
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-60"></div>
        
        {/* Category Badge */}
        {event.category && (
          <div className="absolute top-4 right-4">
            <span className="bg-violet-600 text-white px-3 py-1 rounded-full text-xs font-semibold shadow-lg">
              {event.category}
            </span>
          </div>
        )}

        {/* Title on Image */}
        <div className="absolute bottom-4 left-4 right-4">
          <h3 className="text-2xl font-bold text-white line-clamp-2 group-hover:text-violet-300 transition-colors">
            {event.title}
          </h3>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 space-y-3">
        {/* Description */}
        <p className="text-gray-400 text-sm line-clamp-2">
          {event.description}
        </p>

        {/* Event Details */}
        <div className="space-y-2">
          <div className="flex items-center text-sm text-gray-300">
            <Calendar className="w-4 h-4 mr-2 text-violet-400" />
            {new Date(event.eventDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </div>
          
          <div className="flex items-center text-sm text-gray-300">
            <MapPin className="w-4 h-4 mr-2 text-red-400" />
            {event.location?.city}, {event.location?.state}
          </div>
        </div>

        {/* Price and CTA */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-800">
          <div>
            <p className="text-xs text-gray-500">Starting from</p>
            <p className="text-2xl font-bold text-white">
              ₹{event.ticketPrice?.toFixed(2)}
            </p>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-violet-600 to-red-600 hover:from-violet-700 hover:to-red-700 text-white px-6 py-2.5 rounded-lg font-semibold shadow-lg transition-all"
          >
            Book Now
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

// Loading Skeleton
const EventsSkeleton = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="bg-gray-900 border border-violet-900/20 rounded-xl overflow-hidden animate-pulse">
          <div className="h-56 bg-gray-800"></div>
          <div className="p-5 space-y-3">
            <div className="h-4 bg-gray-800 rounded w-3/4"></div>
            <div className="h-4 bg-gray-800 rounded w-full"></div>
            <div className="h-4 bg-gray-800 rounded w-5/6"></div>
            <div className="flex justify-between items-center pt-4">
              <div className="h-8 bg-gray-800 rounded w-20"></div>
              <div className="h-10 bg-gray-800 rounded w-24"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// Empty State
const EmptyState = ({ searchTerm }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-900 border border-violet-900/20 rounded-xl p-16 text-center"
    >
      <div className="w-24 h-24 mx-auto mb-6 bg-violet-900/20 rounded-full flex items-center justify-center">
        <Search className="w-12 h-12 text-violet-400" />
      </div>
      
      <h3 className="text-2xl font-bold text-white mb-3">No events found</h3>
      
      <p className="text-gray-400 max-w-md mx-auto">
        {searchTerm 
          ? `No events match "${searchTerm}". Try adjusting your search or filters.`
          : 'No events are currently available. Check back soon!'}
      </p>
    </motion.div>
  );
};

export default EnhancedEventPage;