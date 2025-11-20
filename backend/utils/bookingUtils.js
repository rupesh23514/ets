// Enhanced booking creation utility for reliable database storage
import Booking from '../models/bookingModel.js';
import Event from '../models/eventModel.js';
import mongoose from 'mongoose';

export const createBookingInDatabase = async (bookingData) => {
  console.log('🎫 Creating booking in database:', bookingData);
  
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    // Generate booking number
    const bookingNumber = 'BK' + Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    
    // Create booking object
    const booking = new Booking({
      bookingNumber,
      user: bookingData.userId || new mongoose.Types.ObjectId(),
      event: bookingData.eventId,
      tickets: bookingData.tickets.map(ticket => ({
        tierName: ticket.tierName || ticket.ticketTier,
        quantity: ticket.quantity || 1,
        price: ticket.price || 0,
        seat: ticket.seat
      })),
      totalAmount: bookingData.totalAmount,
      contactInfo: bookingData.contactInfo,
      status: 'confirmed',
      paymentStatus: 'paid',
      paymentMethod: 'demo',
      qrCode: `qr-${bookingNumber}-${Date.now()}`
    });
    
    // Save booking
    const savedBooking = await booking.save({ session });
    console.log('✅ Booking created:', savedBooking.bookingNumber);
    
    // Update event ticket inventory (if event exists in DB)
    try {
      const event = await Event.findById(bookingData.eventId);
      if (event) {
        // Update ticket quantities
        bookingData.tickets.forEach(ticket => {
          const tier = event.ticketTiers.find(t => t.name === (ticket.tierName || ticket.ticketTier));
          if (tier) {
            tier.quantitySold = (tier.quantitySold || 0) + (ticket.quantity || 1);
          }
        });
        
        // Update total stats
        event.totalTicketsSold = (event.totalTicketsSold || 0) + bookingData.tickets.reduce((sum, t) => sum + (t.quantity || 1), 0);
        event.totalRevenue = (event.totalRevenue || 0) + bookingData.totalAmount;
        
        await event.save({ session });
        console.log('📊 Updated event inventory');
      }
    } catch (eventError) {
      console.warn('⚠️ Could not update event inventory:', eventError.message);
    }
    
    await session.commitTransaction();
    
    return {
      success: true,
      booking: savedBooking,
      message: `Booking ${bookingNumber} created successfully`
    };
    
  } catch (error) {
    await session.abortTransaction();
    console.error('❌ Booking creation failed:', error);
    
    return {
      success: false,
      error: error.message,
      message: 'Failed to create booking'
    };
  } finally {
    session.endSession();
  }
};

export const getBookingsFromDatabase = async (userId, page = 1, limit = 10) => {
  try {
    console.log('📋 Fetching bookings for user:', userId);
    
    const skip = (page - 1) * limit;
    
    // Create timeout promise
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Database query timeout')), 5000); // 5 second timeout
    });
    
    // Create database query promises
    const bookingsPromise = Booking.find({ 
      $or: [
        { user: userId },
        { 'contactInfo.email': userId } // Fallback for demo users
      ]
    })
    .populate('event', 'title eventDate posterImage location')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .maxTimeMS(4000); // MongoDB timeout
    
    const countPromise = Booking.countDocuments({ 
      $or: [
        { user: userId },
        { 'contactInfo.email': userId }
      ]
    }).maxTimeMS(3000); // MongoDB timeout for count
    
    // Race against timeout
    const [bookings, total] = await Promise.race([
      Promise.all([bookingsPromise, countPromise]),
      timeoutPromise
    ]);
    
    console.log(`✅ Found ${bookings.length} bookings (total: ${total})`);
    
    return {
      success: true,
      bookings,
      pagination: {
        page,
        pages: Math.ceil(total / limit),
        total
      }
    };
    
  } catch (error) {
    console.error('❌ Failed to fetch bookings:', error);
    return {
      success: false,
      error: error.message,
      bookings: [],
      pagination: { page: 1, pages: 0, total: 0 }
    };
  }
};

export default { createBookingInDatabase, getBookingsFromDatabase };