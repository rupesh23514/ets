import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useToast } from '../../hooks/useToast';
import { getSocket } from '../../utils/socketClient';
import { Calendar, MapPin, DollarSign, Users, Plus, Edit, Trash2, X, Check, Loader2, Search, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * MODERN EVENT CRUD PANEL WITH REAL-TIME UPDATES
 * 
 * UX/UI Improvements Applied:
 * 1. Clean Minimal UI - Proper spacing, consistent typography, organized layout
 * 2. Strong Visual Hierarchy - Primary actions highlighted, structured cards
 * 3. Micro-interactions - Smooth animations, hover effects, loading states
 * 4. Responsive Design - Mobile-first approach with breakpoints
 * 5. Feedback & Validation - Toast messages, inline validation, error states
 * 6. Modern Component Architecture - Reusable components, clean state management
 * 7. Real-time Sync - WebSocket integration for live updates
 */

const EventCRUDPanel = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [formData, setFormData] = useState(getInitialFormData());
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  // Initialize socket connection for real-time updates
  useEffect(() => {
    const socket = getSocket();
    
    if (socket) {
      // Listen for event creation
      socket.on('event_created', (newEvent) => {
        setEvents(prev => [newEvent, ...prev]);
        toast({
          title: "New Event Added",
          description: `${newEvent.title} has been created`,
          variant: "success"
        });
      });

      // Listen for event updates
      socket.on('event_updated', (updatedEvent) => {
        setEvents(prev => prev.map(event => 
          event._id === updatedEvent._id ? updatedEvent : event
        ));
        toast({
          title: "Event Updated",
          description: `${updatedEvent.title} has been updated`,
          variant: "success"
        });
      });

      // Listen for event deletion
      socket.on('event_deleted', (eventId) => {
        setEvents(prev => prev.filter(event => event._id !== eventId));
        toast({
          title: "Event Deleted",
          description: "Event has been removed",
          variant: "success"
        });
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

  // Fetch events on mount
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

  // Form validation
  const validateForm = () => {
    const errors = {};
    
    if (!formData.title || formData.title.trim().length < 3) {
      errors.title = 'Title must be at least 3 characters';
    }
    
    if (!formData.description || formData.description.trim().length < 10) {
      errors.description = 'Description must be at least 10 characters';
    }
    
    if (!formData.category) {
      errors.category = 'Please select a category';
    }
    
    if (!formData.eventDate) {
      errors.eventDate = 'Event date is required';
    }
    
    if (!formData.location || !formData.location.city) {
      errors.location = 'Location is required';
    }
    
    if (!formData.ticketPrice || formData.ticketPrice < 0) {
      errors.ticketPrice = 'Valid ticket price is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Create event
  const handleCreate = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form",
        variant: "destructive"
      });
      return;
    }

    try {
      setSubmitting(true);
      const response = await axios.post('/api/events', formData);
      
      // Emit socket event for real-time update
      const socket = getSocket();
      if (socket) {
        socket.emit('event_created', response.data);
      }
      
      setEvents(prev => [response.data, ...prev]);
      setShowCreateModal(false);
      setFormData(getInitialFormData());
      setFormErrors({});
      
      toast({
        title: "Success!",
        description: "Event created successfully",
        variant: "success"
      });
    } catch (error) {
      console.error('Error creating event:', error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to create event",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Update event
  const handleUpdate = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form",
        variant: "destructive"
      });
      return;
    }

    try {
      setSubmitting(true);
      const response = await axios.put(`/api/events/${selectedEvent._id}`, formData);
      
      // Emit socket event for real-time update
      const socket = getSocket();
      if (socket) {
        socket.emit('event_updated', response.data);
      }
      
      setEvents(prev => prev.map(event => 
        event._id === selectedEvent._id ? response.data : event
      ));
      setShowEditModal(false);
      setSelectedEvent(null);
      setFormData(getInitialFormData());
      setFormErrors({});
      
      toast({
        title: "Success!",
        description: "Event updated successfully",
        variant: "success"
      });
    } catch (error) {
      console.error('Error updating event:', error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to update event",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Delete event
  const handleDelete = async () => {
    try {
      setSubmitting(true);
      await axios.delete(`/api/events/${selectedEvent._id}`);
      
      // Emit socket event for real-time update
      const socket = getSocket();
      if (socket) {
        socket.emit('event_deleted', selectedEvent._id);
      }
      
      setEvents(prev => prev.filter(event => event._id !== selectedEvent._id));
      setShowDeleteModal(false);
      setSelectedEvent(null);
      
      toast({
        title: "Success!",
        description: "Event deleted successfully",
        variant: "success"
      });
    } catch (error) {
      console.error('Error deleting event:', error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete event",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Open edit modal
  const openEditModal = (event) => {
    setSelectedEvent(event);
    setFormData({
      title: event.title || '',
      description: event.description || '',
      category: event.category || '',
      eventDate: event.eventDate ? new Date(event.eventDate).toISOString().split('T')[0] : '',
      location: {
        address: event.location?.address || '',
        city: event.location?.city || '',
        state: event.location?.state || '',
        country: event.location?.country || 'USA'
      },
      venue: event.venue || '',
      ticketPrice: event.ticketPrice || 0,
      image: event.image || '',
      status: event.status || 'draft'
    });
    setShowEditModal(true);
  };

  // Open delete modal
  const openDeleteModal = (event) => {
    setSelectedEvent(event);
    setShowDeleteModal(true);
  };

  // Filter events
  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || event.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header with Create Button - Strong Visual Hierarchy */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Event Management</h1>
          <p className="text-gray-400 mt-1">Create, edit, and manage your events</p>
        </div>
        
        {/* Primary Action Button - Highlighted */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowCreateModal(true)}
          className="bg-gradient-to-r from-violet-600 to-red-600 hover:from-violet-700 hover:to-red-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 shadow-lg shadow-violet-500/50 transition-all"
        >
          <Plus className="w-5 h-5" />
          Create New Event
        </motion.button>
      </div>

      {/* Search and Filter Bar - Clean Minimal UI */}
      <div className="bg-gray-900 border border-violet-900/20 rounded-xl p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="pl-10 pr-8 py-2.5 bg-black/40 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all appearance-none cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Events Grid - Responsive Design */}
      {loading ? (
        <LoadingSkeleton />
      ) : filteredEvents.length === 0 ? (
        <EmptyState searchTerm={searchTerm} onCreateClick={() => setShowCreateModal(true)} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredEvents.map((event) => (
              <EventCard
                key={event._id}
                event={event}
                onEdit={() => openEditModal(event)}
                onDelete={() => openDeleteModal(event)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Create Modal */}
      <EventFormModal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setFormData(getInitialFormData());
          setFormErrors({});
        }}
        title="Create New Event"
        formData={formData}
        setFormData={setFormData}
        formErrors={formErrors}
        onSubmit={handleCreate}
        submitting={submitting}
      />

      {/* Edit Modal */}
      <EventFormModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedEvent(null);
          setFormData(getInitialFormData());
          setFormErrors({});
        }}
        title="Edit Event"
        formData={formData}
        setFormData={setFormData}
        formErrors={formErrors}
        onSubmit={handleUpdate}
        submitting={submitting}
        isEdit
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedEvent(null);
        }}
        onConfirm={handleDelete}
        eventTitle={selectedEvent?.title}
        submitting={submitting}
      />
    </div>
  );
};

// Event Card Component with Micro-interactions
const EventCard = ({ event, onEdit, onDelete }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -4 }}
      className="bg-gray-900 border border-violet-900/20 rounded-xl overflow-hidden shadow-lg hover:shadow-violet-500/20 transition-all group"
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-violet-900/20 to-red-900/20">
        {event.image ? (
          <img 
            src={event.image} 
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Calendar className="w-16 h-16 text-gray-700" />
          </div>
        )}
        
        {/* Status Badge */}
        <div className="absolute top-3 right-3">
          <StatusBadge status={event.status} />
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-xl font-bold text-white mb-2 line-clamp-2 group-hover:text-violet-400 transition-colors">
          {event.title}
        </h3>
        
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">
          {event.description}
        </p>

        {/* Event Details */}
        <div className="space-y-2 mb-4">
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
          
          <div className="flex items-center text-sm text-gray-300">
            <DollarSign className="w-4 h-4 mr-2 text-green-400" />
            ₹{event.ticketPrice?.toFixed(2)}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-4 border-t border-gray-800">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onEdit}
            className="flex-1 bg-violet-600/20 hover:bg-violet-600/30 text-violet-400 px-4 py-2 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Edit className="w-4 h-4" />
            Edit
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onDelete}
            className="flex-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 px-4 py-2 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

// Status Badge Component
const StatusBadge = ({ status }) => {
  const statusConfig = {
    draft: { bg: 'bg-gray-600', text: 'text-white', label: 'Draft' },
    published: { bg: 'bg-green-600', text: 'text-white', label: 'Published' },
    cancelled: { bg: 'bg-red-600', text: 'text-white', label: 'Cancelled' },
  };

  const config = statusConfig[status] || statusConfig.draft;

  return (
    <span className={`${config.bg} ${config.text} px-3 py-1 rounded-full text-xs font-semibold shadow-lg`}>
      {config.label}
    </span>
  );
};

// Event Form Modal Component
const EventFormModal = ({ isOpen, onClose, title, formData, setFormData, formErrors, onSubmit, submitting, isEdit = false }) => {
  if (!isOpen) return null;

  const categories = ['Technology', 'Entertainment', 'Food', 'Business', 'Arts', 'Health', 'Education', 'Sports', 'Lifestyle'];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-gray-900 border border-violet-900/30 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-gray-900 border-b border-violet-900/20 p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">{title}</h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-lg"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={onSubmit} className="p-6 space-y-5">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Event Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className={`w-full px-4 py-3 bg-black/40 border ${formErrors.title ? 'border-red-500' : 'border-gray-700'} rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all`}
                  placeholder="Enter event title"
                />
                {formErrors.title && (
                  <p className="mt-1 text-sm text-red-400">{formErrors.title}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className={`w-full px-4 py-3 bg-black/40 border ${formErrors.description ? 'border-red-500' : 'border-gray-700'} rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all resize-none`}
                  placeholder="Describe your event"
                />
                {formErrors.description && (
                  <p className="mt-1 text-sm text-red-400">{formErrors.description}</p>
                )}
              </div>

              {/* Category and Date */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className={`w-full px-4 py-3 bg-black/40 border ${formErrors.category ? 'border-red-500' : 'border-gray-700'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all`}
                  >
                    <option value="">Select category</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  {formErrors.category && (
                    <p className="mt-1 text-sm text-red-400">{formErrors.category}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    value={formData.eventDate}
                    onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                    className={`w-full px-4 py-3 bg-black/40 border ${formErrors.eventDate ? 'border-red-500' : 'border-gray-700'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all`}
                  />
                  {formErrors.eventDate && (
                    <p className="mt-1 text-sm text-red-400">{formErrors.eventDate}</p>
                  )}
                </div>
              </div>

              {/* Location */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    City *
                  </label>
                  <input
                    type="text"
                    value={formData.location.city}
                    onChange={(e) => setFormData({ ...formData, location: { ...formData.location, city: e.target.value } })}
                    className={`w-full px-4 py-3 bg-black/40 border ${formErrors.location ? 'border-red-500' : 'border-gray-700'} rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all`}
                    placeholder="City"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    State *
                  </label>
                  <input
                    type="text"
                    value={formData.location.state}
                    onChange={(e) => setFormData({ ...formData, location: { ...formData.location, state: e.target.value } })}
                    className="w-full px-4 py-3 bg-black/40 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                    placeholder="State"
                  />
                </div>
              </div>

              {/* Venue and Price */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Venue
                  </label>
                  <input
                    type="text"
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    className="w-full px-4 py-3 bg-black/40 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                    placeholder="Venue name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Ticket Price *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.ticketPrice}
                    onChange={(e) => setFormData({ ...formData, ticketPrice: parseFloat(e.target.value) })}
                    className={`w-full px-4 py-3 bg-black/40 border ${formErrors.ticketPrice ? 'border-red-500' : 'border-gray-700'} rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all`}
                    placeholder="0.00"
                  />
                  {formErrors.ticketPrice && (
                    <p className="mt-1 text-sm text-red-400">{formErrors.ticketPrice}</p>
                  )}
                </div>
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Image URL
                </label>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full px-4 py-3 bg-black/40 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              {/* Status (only for edit) */}
              {isEdit && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-3 bg-black/40 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg font-semibold transition-colors"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-violet-600 to-red-600 hover:from-violet-700 hover:to-red-700 text-white rounded-lg font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      {isEdit ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    <>
                      <Check className="w-5 h-5" />
                      {isEdit ? 'Update Event' : 'Create Event'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// Delete Confirmation Modal
const DeleteConfirmModal = ({ isOpen, onClose, onConfirm, eventTitle, submitting }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-gray-900 border border-red-900/30 rounded-2xl shadow-2xl w-full max-w-md p-6"
          >
            <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-red-600/20 rounded-full">
              <Trash2 className="w-8 h-8 text-red-500" />
            </div>
            
            <h3 className="text-xl font-bold text-white text-center mb-2">
              Delete Event
            </h3>
            
            <p className="text-gray-400 text-center mb-6">
              Are you sure you want to delete <span className="font-semibold text-white">"{eventTitle}"</span>? This action cannot be undone.
            </p>

            <div className="flex gap-3">
              <button
                onClick={onClose}
                disabled={submitting}
                className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                disabled={submitting}
                className="flex-1 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-5 h-5" />
                    Delete
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// Loading Skeleton
const LoadingSkeleton = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="bg-gray-900 border border-violet-900/20 rounded-xl overflow-hidden animate-pulse">
          <div className="h-48 bg-gray-800"></div>
          <div className="p-5 space-y-3">
            <div className="h-6 bg-gray-800 rounded w-3/4"></div>
            <div className="h-4 bg-gray-800 rounded w-full"></div>
            <div className="h-4 bg-gray-800 rounded w-5/6"></div>
            <div className="flex gap-2 pt-4">
              <div className="h-10 bg-gray-800 rounded flex-1"></div>
              <div className="h-10 bg-gray-800 rounded flex-1"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// Empty State
const EmptyState = ({ searchTerm, onCreateClick }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-900 border border-violet-900/20 rounded-xl p-12 text-center"
    >
      <div className="w-20 h-20 mx-auto mb-6 bg-violet-900/20 rounded-full flex items-center justify-center">
        <Calendar className="w-10 h-10 text-violet-400" />
      </div>
      
      <h3 className="text-2xl font-bold text-white mb-2">
        {searchTerm ? 'No events found' : 'No events yet'}
      </h3>
      
      <p className="text-gray-400 mb-6 max-w-md mx-auto">
        {searchTerm 
          ? `No events match "${searchTerm}". Try a different search term.`
          : 'Get started by creating your first event. It only takes a few minutes!'}
      </p>

      {!searchTerm && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onCreateClick}
          className="bg-gradient-to-r from-violet-600 to-red-600 hover:from-violet-700 hover:to-red-700 text-white px-6 py-3 rounded-lg font-semibold inline-flex items-center gap-2 shadow-lg shadow-violet-500/50"
        >
          <Plus className="w-5 h-5" />
          Create Your First Event
        </motion.button>
      )}
    </motion.div>
  );
};

// Helper function for initial form data
function getInitialFormData() {
  return {
    title: '',
    description: '',
    category: '',
    eventDate: '',
    location: {
      address: '',
      city: '',
      state: '',
      country: 'USA'
    },
    venue: '',
    ticketPrice: 0,
    image: '',
    status: 'draft'
  };
}

export default EventCRUDPanel;