import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Navigate, Link } from 'react-router-dom';
import * as XLSX from 'xlsx';

function AdminPaymentsManagement() {
  const { user, isAdmin } = useAuth();
  const { showSuccess, showError } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [dateRange, setDateRange] = useState('all');

  if (!user || !isAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      // Mock booking data - replace with actual API call
      const mockBookings = [
        {
          id: 'booking-001',
          eventId: 'tamilnadu1',
          eventTitle: 'Chennai Music Festival 2025',
          userId: '1',
          userName: 'John Doe',
          userEmail: 'john@example.com',
          ticketType: 'premium',
          quantity: 2,
          totalAmount: 3600,
          status: 'confirmed',
          paymentMethod: 'card',
          paymentId: 'payment_1234567890',
          bookingDate: '2025-11-15T10:30:00Z',
          seats: ['A12', 'A13']
        },
        {
          id: 'booking-002',
          eventId: 'tamilnadu2',
          eventTitle: 'Coimbatore Tech Summit',
          userId: '3',
          userName: 'Jane Smith',
          userEmail: 'jane@example.com',
          ticketType: 'professional',
          quantity: 1,
          totalAmount: 2500,
          status: 'confirmed',
          paymentMethod: 'upi',
          paymentId: 'payment_0987654321',
          bookingDate: '2025-11-16T14:45:00Z',
          seats: ['B5']
        },
        {
          id: 'booking-003',
          eventId: 'tamilnadu3',
          eventTitle: 'Madurai Food Festival',
          userId: '4',
          userName: 'Raj Kumar',
          userEmail: 'raj@example.com',
          ticketType: 'general',
          quantity: 4,
          totalAmount: 1200,
          status: 'pending',
          paymentMethod: 'card',
          paymentId: 'payment_pending123',
          bookingDate: '2025-11-17T16:20:00Z',
          seats: ['C1', 'C2', 'C3', 'C4']
        },
        {
          id: 'booking-004',
          eventId: 'tamilnadu1',
          eventTitle: 'Chennai Music Festival 2025',
          userId: '2',
          userName: 'Admin User',
          userEmail: 'admin@example.com',
          ticketType: 'vip',
          quantity: 1,
          totalAmount: 3000,
          status: 'cancelled',
          paymentMethod: 'card',
          paymentId: 'payment_cancelled456',
          bookingDate: '2025-11-14T12:15:00Z',
          seats: ['VIP1'],
          refundAmount: 3000,
          refundDate: '2025-11-15T09:00:00Z'
        },
        {
          id: 'booking-005',
          eventId: 'tamilnadu2',
          eventTitle: 'Coimbatore Tech Summit',
          userId: '5',
          userName: 'Priya Sharma',
          userEmail: 'priya@example.com',
          ticketType: 'student',
          quantity: 1,
          totalAmount: 1200,
          status: 'confirmed',
          paymentMethod: 'wallet',
          paymentId: 'payment_wallet789',
          bookingDate: '2025-11-18T11:30:00Z',
          seats: ['D15']
        }
      ];
      setBookings(mockBookings);
      setLoading(false);
    } catch (error) {
      showError('Failed to fetch bookings');
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      setBookings(bookings.map(booking => 
        booking.id === bookingId ? { ...booking, status: newStatus } : booking
      ));
      showSuccess(`Booking status updated to ${newStatus}`);
    } catch (error) {
      showError('Failed to update booking status');
    }
  };

  const handleRefund = async (bookingId, amount) => {
    if (!confirm(`Process refund of ₹${amount}?`)) return;
    
    try {
      const booking = bookings.find(b => b.id === bookingId);
      const updatedBooking = {
        ...booking,
        status: 'refunded',
        refundAmount: amount,
        refundDate: new Date().toISOString()
      };
      
      setBookings(bookings.map(b => 
        b.id === bookingId ? updatedBooking : b
      ));
      showSuccess(`Refund of ₹${amount} processed successfully`);
    } catch (error) {
      showError('Failed to process refund');
    }
  };

  const exportToExcel = () => {
    const exportData = bookings.map(booking => ({
      'Booking ID': booking.id,
      'Event': booking.eventTitle,
      'Customer Name': booking.userName,
      'Customer Email': booking.userEmail,
      'Ticket Type': booking.ticketType,
      'Quantity': booking.quantity,
      'Total Amount (₹)': booking.totalAmount,
      'Status': booking.status,
      'Payment Method': booking.paymentMethod,
      'Payment ID': booking.paymentId,
      'Booking Date': new Date(booking.bookingDate).toLocaleString(),
      'Seats': booking.seats?.join(', ') || '',
      'Refund Amount (₹)': booking.refundAmount || '',
      'Refund Date': booking.refundDate ? new Date(booking.refundDate).toLocaleString() : ''
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Bookings');
    XLSX.writeFile(wb, `bookings_export_${new Date().toISOString().split('T')[0]}.xlsx`);
    showSuccess('Bookings data exported to Excel!');
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = booking.eventTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || booking.status === filterStatus;
    
    let matchesDate = true;
    if (dateRange !== 'all') {
      const bookingDate = new Date(booking.bookingDate);
      const now = new Date();
      const daysAgo = parseInt(dateRange);
      matchesDate = bookingDate >= new Date(now.setDate(now.getDate() - daysAgo));
    }
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const totalRevenue = bookings
    .filter(b => b.status === 'confirmed')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const totalRefunds = bookings
    .filter(b => b.status === 'refunded')
    .reduce((sum, b) => sum + (b.refundAmount || 0), 0);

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
              <h1 className="text-2xl font-bold text-gray-900">Payments & Bookings</h1>
            </div>
            <button
              onClick={exportToExcel}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
            >
              📊 Export to Excel
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="text-3xl text-green-500 mr-4">💰</div>
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">₹{totalRevenue.toLocaleString()}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="text-3xl text-blue-500 mr-4">🎫</div>
              <div>
                <p className="text-sm text-gray-600">Total Bookings</p>
                <p className="text-2xl font-bold text-gray-900">{bookings.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="text-3xl text-red-500 mr-4">↩️</div>
              <div>
                <p className="text-sm text-gray-600">Total Refunds</p>
                <p className="text-2xl font-bold text-gray-900">₹{totalRefunds.toLocaleString()}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="text-3xl text-purple-500 mr-4">⏳</div>
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">
                  {bookings.filter(b => b.status === 'pending').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <input
                type="text"
                placeholder="Search bookings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
            
            <div>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Time</option>
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
              </select>
            </div>
          </div>
        </div>

        {/* Bookings Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Bookings ({filteredBookings.length})
            </h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Booking Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Event
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Payment
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          #{booking.id}
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(booking.bookingDate).toLocaleDateString()}
                        </div>
                        <div className="text-sm text-gray-500">
                          {booking.quantity} × {booking.ticketType}
                        </div>
                        {booking.seats && (
                          <div className="text-sm text-gray-500">
                            Seats: {booking.seats.join(', ')}
                          </div>
                        )}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {booking.userName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {booking.userEmail}
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {booking.eventTitle}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          ₹{booking.totalAmount.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500">
                          {booking.paymentMethod}
                        </div>
                        <div className="text-xs text-gray-400">
                          {booking.paymentId}
                        </div>
                        {booking.refundAmount && (
                          <div className="text-sm text-red-600">
                            Refund: ₹{booking.refundAmount}
                          </div>
                        )}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                        booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        booking.status === 'refunded' ? 'bg-purple-100 text-purple-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        {booking.status === 'pending' && (
                          <button
                            onClick={() => handleUpdateStatus(booking.id, 'confirmed')}
                            className="text-green-600 hover:text-green-900"
                          >
                            Confirm
                          </button>
                        )}
                        
                        {booking.status === 'confirmed' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(booking.id, 'cancelled')}
                              className="text-red-600 hover:text-red-900"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleRefund(booking.id, booking.totalAmount)}
                              className="text-purple-600 hover:text-purple-900"
                            >
                              Refund
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {filteredBookings.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No bookings found matching your criteria.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminPaymentsManagement;