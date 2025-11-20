import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { exportEventData } from '../../utils/exportUtils';

function AdminEventsPage() {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  
  // Sample event data
  const sampleEvents = [
    {
      id: '1',
      title: 'Music Festival 2025',
      description: 'A weekend of amazing music performances',
      category: 'Music',
      location: 'Central Park, New York',
      eventDate: '2025-11-15',
      price: 89.99,
      tickets: {
        available: 1200,
        sold: 800
      },
      status: 'published',
      createdAt: '2025-06-12'
    },
    {
      id: '2',
      title: 'Tech Conference',
      description: 'Learn about the latest in AI and machine learning',
      category: 'Technology',
      location: 'Convention Center, San Francisco',
      eventDate: '2025-12-10',
      price: 299.99,
      tickets: {
        available: 500,
        sold: 350
      },
      status: 'published',
      createdAt: '2025-07-23'
    },
    {
      id: '3',
      title: 'Comedy Night',
      description: 'An evening of laughter with top comedians',
      category: 'Entertainment',
      location: 'Laugh Factory, Los Angeles',
      eventDate: '2025-10-05',
      price: 49.99,
      tickets: {
        available: 300,
        sold: 120
      },
      status: 'draft',
      createdAt: '2025-08-01'
    }
  ];

  useEffect(() => {
    // In a real app, this would fetch data from an API
    setTimeout(() => {
      setEvents(sampleEvents);
      setIsLoading(false);
    }, 800);
  }, []);

  // Filter events based on search query and filters
  const filteredEvents = events.filter(event => {
    // Search query filter
    if (searchQuery && !event.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    // Status filter
    if (statusFilter !== 'all' && event.status !== statusFilter) {
      return false;
    }
    
    // Category filter
    if (categoryFilter !== 'all' && event.category !== categoryFilter) {
      return false;
    }
    
    return true;
  });

  // Sort events
  const sortedEvents = [...filteredEvents].sort((a, b) => {
    if (a[sortField] < b[sortField]) {
      return sortDirection === 'asc' ? -1 : 1;
    }
    if (a[sortField] > b[sortField]) {
      return sortDirection === 'asc' ? 1 : -1;
    }
    return 0;
  });

  // Pagination
  const paginatedEvents = sortedEvents.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Handle sort
  const handleSort = (field) => {
    if (field === sortField) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Categories for filter
  const categories = ['all', 'Music', 'Technology', 'Entertainment'];
  
  // Statuses for filter
  const statuses = ['all', 'draft', 'published', 'cancelled', 'completed'];

  return (
    <div className="p-4 md:p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <h1 className="text-2xl font-semibold text-white">Event Management</h1>
        
        <div className="flex items-center space-x-2">
          <Link 
            to="/admin/events/create" 
            className="bg-violet-500 hover:bg-violet-600 text-white px-4 py-2 rounded-md transition-colors"
          >
            Add New Event
          </Link>
          <button
            onClick={() => exportEventData(events, 'events-data')}
            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md transition-colors"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-black/20 rounded-lg p-4 mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label htmlFor="search" className="block text-sm text-gray-400 mb-1">Search</label>
          <input
            id="search"
            type="text"
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full p-2 rounded bg-gray-900 border border-gray-700 text-white"
          />
        </div>
        
        <div>
          <label htmlFor="categoryFilter" className="block text-sm text-gray-400 mb-1">Category</label>
          <select
            id="categoryFilter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full p-2 rounded bg-gray-900 border border-gray-700 text-white"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label htmlFor="statusFilter" className="block text-sm text-gray-400 mb-1">Status</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full p-2 rounded bg-gray-900 border border-gray-700 text-white"
          >
            {statuses.map(status => (
              <option key={status} value={status}>
                {status === 'all' ? 'All Statuses' : status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label htmlFor="pageSize" className="block text-sm text-gray-400 mb-1">Items per page</label>
          <select
            id="pageSize"
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="w-full p-2 rounded bg-gray-900 border border-gray-700 text-white"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      {/* Events Table */}
      <div className="bg-black/20 overflow-hidden rounded-lg border border-gray-800">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-800">
            <thead className="bg-gray-900/50">
              <tr>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSort('title')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Event Title</span>
                    {sortField === 'title' && (
                      <span>{sortDirection === 'asc' ? '' : ''}</span>
                    )}
                  </div>
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSort('category')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Category</span>
                    {sortField === 'category' && (
                      <span>{sortDirection === 'asc' ? '' : ''}</span>
                    )}
                  </div>
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSort('eventDate')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Date</span>
                    {sortField === 'eventDate' && (
                      <span>{sortDirection === 'asc' ? '' : ''}</span>
                    )}
                  </div>
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Status</span>
                    {sortField === 'status' && (
                      <span>{sortDirection === 'asc' ? '' : ''}</span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 bg-black/20">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-gray-400">
                    Loading events...
                  </td>
                </tr>
              ) : paginatedEvents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-gray-400">
                    No events found
                  </td>
                </tr>
              ) : (
                paginatedEvents.map((event) => (
                  <tr key={event.id} className="hover:bg-gray-800/30">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                      {event.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      {event.category || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      {new Date(event.eventDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${event.status === 'published' ? 'bg-green-100 text-green-800' : ''}
                        ${event.status === 'draft' ? 'bg-yellow-100 text-yellow-800' : ''}
                        ${event.status === 'cancelled' ? 'bg-red-100 text-red-800' : ''}
                        ${event.status === 'completed' ? 'bg-blue-100 text-blue-800' : ''}
                      `}>
                        {event.status?.charAt(0).toUpperCase() + event.status?.slice(1) || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <Link to={`/events/${event.id}`} className="text-violet-400 hover:text-violet-300" title="View Event">
                          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </Link>
                        <Link to={`/admin/events/edit/${event.id}`} className="text-yellow-500 hover:text-yellow-400" title="Edit Event">
                          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </Link>
                        <button 
                          onClick={() => {
                            if(window.confirm(`Are you sure you want to delete ${event.title}?`)) {
                              // In a real app, this would call an API
                              alert('Delete feature will be implemented in the future');
                            }
                          }} 
                          className="text-red-400 hover:text-red-300"
                          title="Delete Event"
                        >
                          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 bg-black/20 border-t border-gray-800 flex items-center justify-between">
          <div className="text-sm text-gray-400">
            Showing <span className="font-medium text-white">{filteredEvents.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}</span> to{' '}
            <span className="font-medium text-white">
              {Math.min(currentPage * pageSize, filteredEvents.length)}
            </span>{' '}
            of <span className="font-medium text-white">{filteredEvents.length}</span> results
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded ${
                currentPage === 1
                  ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                  : 'bg-gray-700 text-white hover:bg-gray-600'
              }`}
            >
              Previous
            </button>
            
            <span className="px-3 py-1 bg-violet-600 text-white rounded">
              {currentPage}
            </span>
            
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage * pageSize >= filteredEvents.length}
              className={`px-3 py-1 rounded ${
                currentPage * pageSize >= filteredEvents.length
                  ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                  : 'bg-gray-700 text-white hover:bg-gray-600'
              }`}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminEventsPage;
