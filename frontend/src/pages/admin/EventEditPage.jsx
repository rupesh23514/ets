import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../../lib/axiosConfig';

function EventEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [eventData, setEventData] = useState({
    title: '',
    description: '',
    longDescription: '',
    category: '',
    date: '',
    time: '',
    endTime: '',
    location: { 
      venue: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    organizer: '',
    price: 0,
    currency: 'INR',
    availableTickets: 0,
    image: '',
    images: [],
    status: 'upcoming',
    featured: false,
    tags: [],
    artists: [],
    faq: []
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  
  // Categories
  const categories = [
    'Music', 'Comedy', 'Sports', 'Theatre', 'Dance', 'Conference',
    'Workshop', 'Exhibition', 'Festival', 'Health', 'Business', 'Cinema',
    'Literature', 'Technology', 'Food', 'Family', 'Charity', 'Arts', 'Other'
  ];

  // Status options
  const statusOptions = ['upcoming', 'ongoing', 'completed', 'cancelled'];

  useEffect(() => {
    const fetchEventData = async () => {
      try {
        setIsLoading(true);
        // In a real app, use axios to fetch event data from your API
        // const response = await axios.get(`/api/events/${id}`);
        
        // For demo, we'll use mock data
        setTimeout(() => {
          const mockEvent = {
            id: id,
            title: 'Chennai Music Festival',
            description: 'A celebration of classical music traditions',
            longDescription: 'Join us for the annual Chennai Music Festival featuring renowned artists from across the country. Experience the rich heritage of classical music in a beautiful venue with state-of-the-art acoustics.',
            category: 'Music',
            date: '2025-11-15',
            time: '18:00',
            endTime: '22:00',
            location: { 
              venue: 'Chennai Music Academy',
              address: '168 TTK Road, Alwarpet',
              city: 'Chennai',
              state: 'Tamil Nadu',
              zipCode: '600018',
              country: 'India'
            },
            organizer: 'Priya Singh',
            price: 500,
            currency: 'INR',
            availableTickets: 400,
            image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=1974',
            images: [
              'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=1974',
              'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=2070'
            ],
            status: 'upcoming',
            featured: true,
            ticketsSold: 245,
            tags: ['classical', 'carnatic', 'live music'],
            artists: [
              { name: 'Sanjay Subrahmanyan', role: 'Vocalist', image: 'https://via.placeholder.com/150' },
              { name: 'TM Krishna', role: 'Vocalist', image: 'https://via.placeholder.com/150' }
            ],
            faq: [
              { 
                question: 'Is there parking available at the venue?', 
                answer: 'Yes, limited parking is available on a first-come, first-served basis.' 
              },
              { 
                question: 'What is the refund policy?', 
                answer: 'Refunds available up to 48 hours before the event.' 
              }
            ]
          };
          
          setEventData(mockEvent);
          setImagePreview(mockEvent.image);
          setIsLoading(false);
        }, 800);
        
      } catch (err) {
        console.error('Error fetching event data:', err);
        setError('Failed to load event data');
        setIsLoading(false);
      }
    };

    if (id) {
      fetchEventData();
    } else {
      setIsLoading(false); // New event, no need to fetch
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      // Handle nested objects (like location.city)
      const [parent, child] = name.split('.');
      setEventData({
        ...eventData,
        [parent]: {
          ...eventData[parent],
          [child]: value
        }
      });
    } else {
      // Handle regular fields
      setEventData({
        ...eventData,
        [name]: value
      });
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
        setEventData({
          ...eventData,
          image: e.target.result
        });
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleTagsChange = (e) => {
    const tagsString = e.target.value;
    const tagsArray = tagsString.split(',').map(tag => tag.trim());
    setEventData({
      ...eventData,
      tags: tagsArray
    });
  };

  const addArtist = () => {
    setEventData({
      ...eventData,
      artists: [
        ...eventData.artists, 
        { name: '', role: '', image: 'https://via.placeholder.com/150' }
      ]
    });
  };

  const updateArtist = (index, field, value) => {
    const updatedArtists = [...eventData.artists];
    updatedArtists[index] = {
      ...updatedArtists[index],
      [field]: value
    };
    
    setEventData({
      ...eventData,
      artists: updatedArtists
    });
  };

  const removeArtist = (index) => {
    const updatedArtists = [...eventData.artists];
    updatedArtists.splice(index, 1);
    
    setEventData({
      ...eventData,
      artists: updatedArtists
    });
  };

  const addFaq = () => {
    setEventData({
      ...eventData,
      faq: [
        ...eventData.faq, 
        { question: '', answer: '' }
      ]
    });
  };

  const updateFaq = (index, field, value) => {
    const updatedFaq = [...eventData.faq];
    updatedFaq[index] = {
      ...updatedFaq[index],
      [field]: value
    };
    
    setEventData({
      ...eventData,
      faq: updatedFaq
    });
  };

  const removeFaq = (index) => {
    const updatedFaq = [...eventData.faq];
    updatedFaq.splice(index, 1);
    
    setEventData({
      ...eventData,
      faq: updatedFaq
    });
  };

  const validateForm = () => {
    const errors = {};
    
    if (!eventData.title) errors.title = 'Title is required';
    if (!eventData.description) errors.description = 'Description is required';
    if (!eventData.category) errors.category = 'Category is required';
    if (!eventData.date) errors.date = 'Date is required';
    if (!eventData.time) errors.time = 'Start time is required';
    if (!eventData.location.venue) errors.venue = 'Venue is required';
    if (!eventData.location.city) errors.city = 'City is required';
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      window.scrollTo(0, 0);
      return;
    }
    
    setSubmitting(true);
    
    try {
      // In a real app, this would be an API call
      // For demo purposes, we'll just simulate success after a timeout
      
      // if (id) {
      //   await axios.put(`/api/events/${id}`, eventData);
      // } else {
      //   await axios.post('/api/events', eventData);
      // }
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Show success message
      alert(id ? 'Event updated successfully!' : 'Event created successfully!');
      
      // Navigate back to events page
      navigate('/admin/events');
    } catch (err) {
      console.error('Error saving event:', err);
      setError('Failed to save event');
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">
          {id ? 'Edit Event' : 'Create New Event'}
        </h1>
        <p className="text-gray-400">
          {id ? 'Update the details of your event' : 'Fill in the details to create a new event'}
        </p>
      </div>
      
      {error && (
        <div className="bg-red-500 text-white p-4 rounded-lg mb-6">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-gray-900 border border-red-900/20 rounded-xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-white mb-4">Basic Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Event Title*
              </label>
              <input
                type="text"
                name="title"
                value={eventData.title}
                onChange={handleChange}
                className={`w-full bg-gray-800 border ${formErrors.title ? 'border-red-500' : 'border-gray-700'} rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500`}
                placeholder="Enter event title"
              />
              {formErrors.title && (
                <p className="text-red-500 text-xs mt-1">{formErrors.title}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Category*
              </label>
              <select
                name="category"
                value={eventData.category}
                onChange={handleChange}
                className={`w-full bg-gray-800 border ${formErrors.category ? 'border-red-500' : 'border-gray-700'} rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500`}
              >
                <option value="">Select Category</option>
                {categories.map((category, index) => (
                  <option key={index} value={category}>{category}</option>
                ))}
              </select>
              {formErrors.category && (
                <p className="text-red-500 text-xs mt-1">{formErrors.category}</p>
              )}
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Short Description*
              </label>
              <textarea
                name="description"
                value={eventData.description}
                onChange={handleChange}
                rows="2"
                className={`w-full bg-gray-800 border ${formErrors.description ? 'border-red-500' : 'border-gray-700'} rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500`}
                placeholder="Brief description of your event"
              ></textarea>
              {formErrors.description && (
                <p className="text-red-500 text-xs mt-1">{formErrors.description}</p>
              )}
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Long Description
              </label>
              <textarea
                name="longDescription"
                value={eventData.longDescription}
                onChange={handleChange}
                rows="4"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500"
                placeholder="Detailed description of your event"
              ></textarea>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Event Date*
              </label>
              <input
                type="date"
                name="date"
                value={eventData.date}
                onChange={handleChange}
                className={`w-full bg-gray-800 border ${formErrors.date ? 'border-red-500' : 'border-gray-700'} rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500`}
              />
              {formErrors.date && (
                <p className="text-red-500 text-xs mt-1">{formErrors.date}</p>
              )}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Start Time*
                </label>
                <input
                  type="time"
                  name="time"
                  value={eventData.time}
                  onChange={handleChange}
                  className={`w-full bg-gray-800 border ${formErrors.time ? 'border-red-500' : 'border-gray-700'} rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500`}
                />
                {formErrors.time && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.time}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  End Time
                </label>
                <input
                  type="time"
                  name="endTime"
                  value={eventData.endTime}
                  onChange={handleChange}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Status
              </label>
              <select
                name="status"
                value={eventData.status}
                onChange={handleChange}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500"
              >
                {statusOptions.map((status, index) => (
                  <option key={index} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="featured"
                name="featured"
                checked={eventData.featured}
                onChange={(e) => setEventData({...eventData, featured: e.target.checked})}
                className="w-4 h-4 text-red-600 bg-gray-800 border-gray-700 rounded focus:ring-red-500"
              />
              <label htmlFor="featured" className="ml-2 text-sm font-medium text-gray-400">
                Feature this event on homepage
              </label>
            </div>
          </div>
        </div>
        
        {/* Location Information */}
        <div className="bg-gray-900 border border-red-900/20 rounded-xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-white mb-4">Location Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Venue Name*
              </label>
              <input
                type="text"
                name="location.venue"
                value={eventData.location.venue}
                onChange={handleChange}
                className={`w-full bg-gray-800 border ${formErrors.venue ? 'border-red-500' : 'border-gray-700'} rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500`}
                placeholder="Enter venue name"
              />
              {formErrors.venue && (
                <p className="text-red-500 text-xs mt-1">{formErrors.venue}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Address
              </label>
              <input
                type="text"
                name="location.address"
                value={eventData.location.address}
                onChange={handleChange}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500"
                placeholder="Street address"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                City*
              </label>
              <input
                type="text"
                name="location.city"
                value={eventData.location.city}
                onChange={handleChange}
                className={`w-full bg-gray-800 border ${formErrors.city ? 'border-red-500' : 'border-gray-700'} rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500`}
                placeholder="Enter city"
              />
              {formErrors.city && (
                <p className="text-red-500 text-xs mt-1">{formErrors.city}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                State
              </label>
              <input
                type="text"
                name="location.state"
                value={eventData.location.state}
                onChange={handleChange}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500"
                placeholder="Enter state/province"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                ZIP Code
              </label>
              <input
                type="text"
                name="location.zipCode"
                value={eventData.location.zipCode}
                onChange={handleChange}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500"
                placeholder="Enter postal/ZIP code"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Country
              </label>
              <input
                type="text"
                name="location.country"
                value={eventData.location.country}
                onChange={handleChange}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500"
                placeholder="Enter country"
              />
            </div>
          </div>
        </div>
        
        {/* Ticket Information */}
        <div className="bg-gray-900 border border-red-900/20 rounded-xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-white mb-4">Ticket Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Ticket Price
              </label>
              <div className="flex">
                <select
                  name="currency"
                  value={eventData.currency}
                  onChange={handleChange}
                  className="bg-gray-800 border border-gray-700 rounded-l-lg px-3 py-2 text-white focus:outline-none focus:border-red-500"
                >
                  <option value="INR">₹</option>
                  <option value="USD">$</option>
                  <option value="EUR">€</option>
                  <option value="GBP">£</option>
                </select>
                <input
                  type="number"
                  name="price"
                  value={eventData.price}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className="w-full bg-gray-800 border border-gray-700 rounded-r-lg px-3 py-2 text-white focus:outline-none focus:border-red-500"
                  placeholder="0.00"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Available Tickets
              </label>
              <input
                type="number"
                name="availableTickets"
                value={eventData.availableTickets}
                onChange={handleChange}
                min="0"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500"
                placeholder="Enter total available tickets"
              />
            </div>
          </div>
        </div>
        
        {/* Images */}
        <div className="bg-gray-900 border border-red-900/20 rounded-xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-white mb-4">Event Images</h2>
          
          <div className="grid grid-cols-1 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Main Event Image
              </label>
              
              {imagePreview && (
                <div className="mb-3">
                  <img
                    src={imagePreview}
                    alt="Event preview"
                    className="h-40 w-auto object-cover rounded-lg"
                  />
                </div>
              )}
              
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Recommended size: 1200x628 pixels. Maximum file size: 5MB.
              </p>
            </div>
          </div>
        </div>
        
        {/* Tags */}
        <div className="bg-gray-900 border border-red-900/20 rounded-xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-white mb-4">Tags</h2>
          
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">
              Event Tags (comma separated)
            </label>
            <input
              type="text"
              value={eventData.tags.join(', ')}
              onChange={handleTagsChange}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500"
              placeholder="music, live, concert, etc."
            />
            <p className="text-xs text-gray-500 mt-1">
              Add relevant tags to improve event discovery
            </p>
          </div>
        </div>
        
        {/* Artists/Performers */}
        <div className="bg-gray-900 border border-red-900/20 rounded-xl p-6 shadow-lg">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-white">Artists/Performers</h2>
            <button
              type="button"
              onClick={addArtist}
              className="flex items-center text-xs bg-red-700 hover:bg-red-600 text-white px-3 py-1 rounded-lg transition-colors"
            >
              <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Artist
            </button>
          </div>
          
          {eventData.artists.length === 0 ? (
            <p className="text-gray-400 text-sm italic">No artists added yet</p>
          ) : (
            <div className="space-y-4">
              {eventData.artists.map((artist, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 border border-gray-800 rounded-lg">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      value={artist.name}
                      onChange={(e) => updateArtist(index, 'name', e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-red-500"
                      placeholder="Artist name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Role
                    </label>
                    <input
                      type="text"
                      value={artist.role}
                      onChange={(e) => updateArtist(index, 'role', e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-red-500"
                      placeholder="Artist role"
                    />
                  </div>
                  
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => removeArtist(index)}
                      className="text-red-500 hover:text-red-400 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* FAQ Section */}
        <div className="bg-gray-900 border border-red-900/20 rounded-xl p-6 shadow-lg">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-white">FAQ Section</h2>
            <button
              type="button"
              onClick={addFaq}
              className="flex items-center text-xs bg-red-700 hover:bg-red-600 text-white px-3 py-1 rounded-lg transition-colors"
            >
              <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add FAQ
            </button>
          </div>
          
          {eventData.faq.length === 0 ? (
            <p className="text-gray-400 text-sm italic">No FAQs added yet</p>
          ) : (
            <div className="space-y-4">
              {eventData.faq.map((item, index) => (
                <div key={index} className="grid grid-cols-1 gap-3 p-3 border border-gray-800 rounded-lg">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Question
                    </label>
                    <input
                      type="text"
                      value={item.question}
                      onChange={(e) => updateFaq(index, 'question', e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-red-500"
                      placeholder="FAQ question"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Answer
                    </label>
                    <textarea
                      value={item.answer}
                      onChange={(e) => updateFaq(index, 'answer', e.target.value)}
                      rows="2"
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-red-500"
                      placeholder="FAQ answer"
                    ></textarea>
                  </div>
                  
                  <div className="flex">
                    <button
                      type="button"
                      onClick={() => removeFaq(index)}
                      className="text-red-500 hover:text-red-400 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/admin/events')}
            className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Cancel
          </button>
          
          <button
            type="submit"
            disabled={submitting}
            className="bg-red-700 hover:bg-red-600 text-white px-6 py-3 rounded-lg transition-colors flex items-center"
          >
            {submitting ? (
              <>
                <div className="animate-spin h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full"></div>
                Saving...
              </>
            ) : id ? 'Update Event' : 'Create Event'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EventEditPage;