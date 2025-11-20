import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Navigate, Link } from 'react-router-dom';
import * as XLSX from 'xlsx';

function AdminEventsManagement() {
  const { user, isAdmin } = useAuth();
  const { showSuccess, showError } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingEvent, setEditingEvent] = useState(null);
  const [creatingEvent, setCreatingEvent] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  if (!user || !isAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      // Import event data
      const { default: eventData } = await import('../../data/eventData.js');
      setEvents(eventData.map((event, index) => ({
        ...event,
        id: event._id || `event-${index}`,
        status: Math.random() > 0.3 ? 'active' : 'draft'
      })));
      setLoading(false);
    } catch (error) {
      showError('Failed to fetch events');
      setLoading(false);
    }
  };

  const handleEditEvent = (event) => {
    setEditingEvent({ ...event });
  };

  const handleSaveEvent = async () => {
    try {
      if (creatingEvent) {
        // Add new event
        const newEvent = {
          ...editingEvent,
          id: `event-${Date.now()}`,
          _id: `event-${Date.now()}`,
          status: 'active'
        };
        setEvents([newEvent, ...events]);
        showSuccess('Event created successfully');
      } else {
        // Update existing event
        setEvents(events.map(e => 
          e.id === editingEvent.id ? editingEvent : e
        ));
        showSuccess('Event updated successfully');
      }
      
      setEditingEvent(null);
      setCreatingEvent(false);
    } catch (error) {
      showError('Failed to save event');
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    
    try {
      setEvents(events.filter(e => e.id !== eventId));
      showSuccess('Event deleted successfully');
    } catch (error) {
      showError('Failed to delete event');
    }
  };

  const handleCreateNew = () => {
    setCreatingEvent(true);
    setEditingEvent({
      title: '',
      name: '',
      description: '',
      longDescription: '',
      location: {
        address: '',
        city: '',
        state: '',
        country: 'India',
        zipCode: ''
      },
      venue: '',
      eventDate: '',
      dateTime: '',
      endDateTime: '',
      category: 'Entertainment',
      language: 'English',
      ageRestriction: 'All ages',
      image: '',
      ticketPrice: 0,
      availableSeats: 100,
      ticketsAvailable: 100,
      seatingType: 'general',
      ticketTypes: [
        {
          id: 'general',
          name: 'General',
          description: 'Standard seating',
          price: 500
        }
      ],
      organizer: {
        name: '',
        email: '',
        since: new Date().getFullYear().toString()
      },
      artists: []
    });
  };

  const exportToExcel = () => {
    const exportData = events.map(event => ({
      'Event ID': event.id,
      'Title': event.title,
      'Category': event.category,
      'Status': event.status,
      'Date': event.eventDate,
      'City': event.location.city,
      'State': event.location.state,
      'Venue': event.venue,
      'Ticket Price': event.ticketPrice,
      'Available Seats': event.availableSeats,
      'Language': event.language,
      'Organizer': event.organizer.name
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Events');
    XLSX.writeFile(wb, `events_export_${new Date().toISOString().split('T')[0]}.xlsx`);
    showSuccess('Events data exported to Excel!');
  };

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || event.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = [...new Set(events.map(e => e.category))];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Link to="/admin" className="text-blue-600 hover:text-blue-800">
                ← Back to Dashboard
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">Events Management</h1>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleCreateNew}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                ➕ Create Event
              </button>
              <button
                onClick={exportToExcel}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                📊 Export Excel
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search events by title or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
            <div key={event.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <img 
                src={event.image} 
                alt={event.title}
                className="w-full h-48 object-cover"
              />
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                    {event.title}
                  </h3>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    event.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {event.status}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {event.description}
                </p>
                
                <div className="space-y-2 text-sm text-gray-500 mb-4">
                  <div className="flex items-center">
                    <span>📅 {new Date(event.eventDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center">
                    <span>📍 {event.location.city}, {event.location.state}</span>
                  </div>
                  <div className="flex items-center">
                    <span>💰 ₹{event.ticketPrice}</span>
                  </div>
                  <div className="flex items-center">
                    <span>🎫 {event.availableSeats} seats</span>
                  </div>
                </div>
                
                <div className="flex justify-between">
                  <button
                    onClick={() => handleEditEvent(event)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleDeleteEvent(event.id)}
                    className="text-red-600 hover:text-red-800 text-sm font-medium"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredEvents.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No events found matching your criteria.</p>
          </div>
        )}
      </main>

      {/* Edit/Create Event Modal */}
      {editingEvent && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">
                {creatingEvent ? 'Create New Event' : 'Edit Event'}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Info */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Basic Information</h4>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Title</label>
                    <input
                      type="text"
                      value={editingEvent.title}
                      onChange={(e) => setEditingEvent({...editingEvent, title: e.target.value, name: e.target.value})}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea
                      value={editingEvent.description}
                      onChange={(e) => setEditingEvent({...editingEvent, description: e.target.value})}
                      rows={3}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Category</label>
                    <select
                      value={editingEvent.category}
                      onChange={(e) => setEditingEvent({...editingEvent, category: e.target.value})}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Entertainment">Entertainment</option>
                      <option value="Technology">Technology</option>
                      <option value="Food & Drink">Food & Drink</option>
                      <option value="Education">Education</option>
                      <option value="Sports">Sports</option>
                      <option value="Art & Culture">Art & Culture</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Image URL</label>
                    <input
                      type="url"
                      value={editingEvent.image}
                      onChange={(e) => setEditingEvent({...editingEvent, image: e.target.value})}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Location & Date */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Location & Date</h4>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Venue</label>
                    <input
                      type="text"
                      value={editingEvent.venue}
                      onChange={(e) => setEditingEvent({...editingEvent, venue: e.target.value})}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">City</label>
                    <input
                      type="text"
                      value={editingEvent.location?.city || ''}
                      onChange={(e) => setEditingEvent({
                        ...editingEvent, 
                        location: {...editingEvent.location, city: e.target.value}
                      })}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">State</label>
                    <input
                      type="text"
                      value={editingEvent.location?.state || ''}
                      onChange={(e) => setEditingEvent({
                        ...editingEvent, 
                        location: {...editingEvent.location, state: e.target.value}
                      })}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Event Date</label>
                    <input
                      type="datetime-local"
                      value={editingEvent.eventDate ? new Date(editingEvent.eventDate).toISOString().slice(0, 16) : ''}
                      onChange={(e) => setEditingEvent({
                        ...editingEvent, 
                        eventDate: e.target.value,
                        dateTime: e.target.value
                      })}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Pricing & Tickets */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Pricing & Tickets</h4>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Base Ticket Price (₹)</label>
                    <input
                      type="number"
                      value={editingEvent.ticketPrice}
                      onChange={(e) => setEditingEvent({...editingEvent, ticketPrice: parseInt(e.target.value) || 0})}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Available Seats</label>
                    <input
                      type="number"
                      value={editingEvent.availableSeats}
                      onChange={(e) => setEditingEvent({
                        ...editingEvent, 
                        availableSeats: parseInt(e.target.value) || 0,
                        ticketsAvailable: parseInt(e.target.value) || 0
                      })}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Language</label>
                    <select
                      value={editingEvent.language}
                      onChange={(e) => setEditingEvent({...editingEvent, language: e.target.value})}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="English">English</option>
                      <option value="Hindi">Hindi</option>
                      <option value="Tamil">Tamil</option>
                      <option value="Telugu">Telugu</option>
                      <option value="Kannada">Kannada</option>
                      <option value="Malayalam">Malayalam</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Age Restriction</label>
                    <select
                      value={editingEvent.ageRestriction}
                      onChange={(e) => setEditingEvent({...editingEvent, ageRestriction: e.target.value})}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="All ages">All ages</option>
                      <option value="13+">13+</option>
                      <option value="16+">16+</option>
                      <option value="18+">18+</option>
                      <option value="21+">21+</option>
                    </select>
                  </div>
                </div>

                {/* Organizer */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Organizer Information</h4>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Organizer Name</label>
                    <input
                      type="text"
                      value={editingEvent.organizer?.name || ''}
                      onChange={(e) => setEditingEvent({
                        ...editingEvent, 
                        organizer: {...editingEvent.organizer, name: e.target.value}
                      })}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Organizer Email</label>
                    <input
                      type="email"
                      value={editingEvent.organizer?.email || ''}
                      onChange={(e) => setEditingEvent({
                        ...editingEvent, 
                        organizer: {...editingEvent.organizer, email: e.target.value}
                      })}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-8 pt-6 border-t">
                <button
                  onClick={() => {
                    setEditingEvent(null);
                    setCreatingEvent(false);
                  }}
                  className="px-6 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEvent}
                  className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                >
                  {creatingEvent ? 'Create Event' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminEventsManagement;