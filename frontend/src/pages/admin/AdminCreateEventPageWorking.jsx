import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Navigate } from 'react-router-dom';

function AdminCreateEventPage() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  
  // Same auth check as AdminDashboard
  if (!user || !isAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }

  const [eventData, setEventData] = useState({
    title: '',
    description: '',
    date: '',
    venue: '',
    price: '',
    category: '',
    image: ''
  });

  const handleInputChange = (e) => {
    setEventData({
      ...eventData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Create simple event object that matches the display structure
    const newEvent = {
      _id: `admin-${Date.now()}`,
      title: eventData.title,
      name: eventData.title, // For compatibility
      description: eventData.description,
      location: {
        address: eventData.venue,
        city: eventData.venue.split(',')[0]?.trim() || eventData.venue,
        state: eventData.venue.split(',')[1]?.trim() || 'India',
        country: 'India'
      },
      eventDate: eventData.date,
      dateTime: eventData.date, // For compatibility  
      category: eventData.category || 'Admin Created',
      venue: eventData.venue, // Simple venue string
      image: eventData.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=500',
      ticketPrice: parseFloat(eventData.price),
      isAdminCreated: true,
      createdAt: new Date().toISOString(),
      status: 'active'
    };

    // Get existing admin events from localStorage
    const existingEvents = JSON.parse(localStorage.getItem('adminEvents') || '[]');
    
    // Add new event
    existingEvents.push(newEvent);
    
    // Save back to localStorage
    localStorage.setItem('adminEvents', JSON.stringify(existingEvents));
    
    console.log('✅ Event saved to localStorage:', newEvent);
    console.log('📊 Total admin events now:', existingEvents.length);
    console.log('💾 Raw localStorage data:', localStorage.getItem('adminEvents'));
    
    alert(`✅ Event "${eventData.title}" created successfully! 🎉\n\nTotal admin events: ${existingEvents.length}\n\nClick "View Website" to see it on the events page.`);
    
    // Reset form
    setEventData({
      title: '',
      description: '',
      date: '',
      venue: '',
      price: '',
      category: '',
      image: ''
    });
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation - copied from other admin pages */}
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <Link to="/admin" className="text-2xl font-bold bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
              EventTickets Admin
            </Link>
            <div className="flex items-center space-x-6">
              <Link to="/admin" className="text-gray-300 hover:text-white transition-colors">Dashboard</Link>
              <Link to="/admin/users" className="text-gray-300 hover:text-white transition-colors">Users</Link>
              <Link to="/admin/events" className="text-gray-300 hover:text-white transition-colors">Events</Link>
              <Link to="/admin/events/create" className="text-yellow-400 font-medium">Create Event</Link>
              <Link to="/admin/payments" className="text-gray-300 hover:text-white transition-colors">Payments</Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Create New Event</h1>
          <p className="text-gray-400">Add a new event to the system</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Event Title */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Event Title
              </label>
              <input
                type="text"
                name="title"
                value={eventData.title}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-violet-500 focus:outline-none text-white"
                placeholder="Enter event title"
                required
              />
            </div>

            {/* Event Description */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={eventData.description}
                onChange={handleInputChange}
                rows="4"
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-violet-500 focus:outline-none text-white resize-none"
                placeholder="Describe your event..."
                required
              />
            </div>

            {/* Event Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Event Date
                </label>
                <input
                  type="datetime-local"
                  name="date"
                  value={eventData.date}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-violet-500 focus:outline-none text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Ticket Price (₹)
                </label>
                <input
                  type="number"
                  name="price"
                  value={eventData.price}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-violet-500 focus:outline-none text-white"
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
            </div>

            {/* Venue */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Venue
              </label>
              <input
                type="text"
                name="venue"
                value={eventData.venue}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-violet-500 focus:outline-none text-white"
                placeholder="Enter venue name and address"
                required
              />
            </div>

            {/* Category and Image URL */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Category
                </label>
                <select
                  name="category"
                  value={eventData.category}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-violet-500 focus:outline-none text-white"
                  required
                >
                  <option value="">Select Category</option>
                  <option value="Technology">Technology</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Food">Food</option>
                  <option value="Sports">Sports</option>
                  <option value="Business">Business</option>
                  <option value="Education">Education</option>
                  <option value="Health">Health</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Image URL
                </label>
                <input
                  type="url"
                  name="image"
                  value={eventData.image}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-violet-500 focus:outline-none text-white"
                  placeholder="https://example.com/image.jpg"
                />
                <p className="text-xs text-gray-400 mt-1">Leave blank for default image</p>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between pt-6">
              <button
                type="button"
                onClick={() => window.open('/events', '_blank')}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
              >
                🌐 View Website
              </button>
              
              <button
                type="button"
                onClick={() => {
                  const adminEvents = JSON.parse(localStorage.getItem('adminEvents') || '[]');
                  alert(`Found ${adminEvents.length} admin events in localStorage`);
                  console.log('Admin events:', adminEvents);
                }}
                className="px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-semibold transition-colors"
              >
                🔍 Check Events
              </button>
              
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/admin/events')}
                  className="px-6 py-3 border border-gray-600 rounded-lg text-gray-300 hover:bg-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-600 hover:to-fuchsia-600 text-white rounded-lg font-semibold transition-all transform hover:scale-105"
                >
                  Create Event
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Debug Info */}
        <div className="mt-8 bg-gray-800 border border-gray-700 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-gray-400 mb-2">Debug Info:</h3>
          <div className="text-xs text-gray-500 space-y-1">
            <p>User: {user?.email || 'Not logged in'}</p>
            <p>Is Admin: {isAdmin ? 'Yes' : 'No'}</p>
            <p>Current Path: {window.location.pathname}</p>
            <p>Render Time: {new Date().toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminCreateEventPage;