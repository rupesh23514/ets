import express from 'express';
import asyncHandler from 'express-async-handler';
import Event from '../models/eventModel.js';
import User from '../models/userModel.js';
import mongoose from 'mongoose';
import { createBookingInDatabase } from '../utils/bookingUtils.js';

const router = express.Router();

// Create sample event for testing
router.post('/create-sample-event', asyncHandler(async (req, res) => {
  try {
    // Create a dummy organizer ID without actually creating a user
    const organizerId = new mongoose.Types.ObjectId();
    
    // Skip user creation and validation - just use a dummy ID
    
    const sampleEvent = {
      title: "Tech Summit 2025 - December Edition",
      description: "Join us for a full day of tech talks, networking, and innovation showcases. Learn from industry experts and connect with like-minded professionals.",
      organizer: organizerId,
      posterImage: {
        url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        publicId: "sample_tech_conference"
      },
      location: {
        address: "123 Tech Avenue",
        city: "Bangalore",
        state: "Karnataka",
        country: "India",
        zipCode: "560001",
        coordinates: {
          lat: 12.9716,
          lng: 77.5946
        }
      },
      eventDate: {
        startDate: new Date('2025-12-15T10:00:00.000Z'), // Fixed future date
        endDate: new Date('2025-12-15T19:00:00.000Z'), // 9 hours later
        doorsOpen: new Date('2025-12-15T09:30:00.000Z') // 30 minutes before start
      },
      venueType: "conference",
      category: "conference",
      status: "published",
      isApproved: true,
      seatingLayout: {
        type: "general_admission",
        zones: [
          {
            name: "General Admission",
            price: 7999.20,
            color: "#4299e1",
            capacity: 200,
            seats: []
          },
          {
            name: "VIP",
            price: 15999.20,
            color: "#f56565",
            capacity: 50,
            seats: []
          }
        ]
      },
      ticketTiers: [
        {
          name: "General Admission",
          price: 7999.20,
          description: "Regular entry ticket with access to all sessions",
          quantity: 200,
          zoneId: "general"
        },
        {
          name: "VIP",
          price: 15999.20,
          description: "VIP access with networking lunch and premium seating",
          quantity: 50,
          zoneId: "vip"
        }
      ],
      tags: ["tech", "conference", "networking"],
      refundPolicy: "partial_refund",
      isApproved: true
    };
    
    // Create a new event each time
    const event = await Event.create({ 
      title: `Indian Tech Conference ${Date.now()}`,
      description: "Join us for a full day of tech talks, networking, and innovation showcases. Learn from industry experts and connect with like-minded professionals.",
      organizer: organizerId,
      posterImage: {
        url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        publicId: "sample_tech_conference"
      },
      location: {
        address: "123 Tech Avenue",
        city: "Bangalore", 
        state: "Karnataka",
        country: "India",
        zipCode: "560001"
      },
      eventDate: {
        startDate: new Date('2025-12-15T10:00:00.000Z'),
        endDate: new Date('2025-12-15T19:00:00.000Z'),
        doorsOpen: new Date('2025-12-15T09:30:00.000Z')
      },
      venueType: "conference",
      category: "conference", 
      status: "published",
      isApproved: true,
      ticketTiers: [
        {
          name: "General Admission",
          price: 7999.20,
          description: "Regular entry ticket with access to all sessions",
          quantity: 200
        }
      ],
      tags: ["tech", "conference", "networking"],
      refundPolicy: "partial_refund"
    });
    
    res.status(201).json({
      success: true,
      message: "Sample event created successfully",
      event
    });
  } catch (error) {
    console.error("Error creating sample event:", error);
    res.status(500).json({
      success: false,
      message: "Error creating sample event",
      error: error.message
    });
  }
}));

// Create sample bookings for testing
router.post('/create-sample-bookings', asyncHandler(async (req, res) => {
  try {
    console.log('🎭 Creating sample bookings...');
    
    // Create sample bookings
    const sampleBookings = [
      {
        eventId: new mongoose.Types.ObjectId(),
        userId: new mongoose.Types.ObjectId(),
        tickets: [
          { tierName: 'General Admission', quantity: 2, price: 2999 }
        ],
        totalAmount: 5998,
        contactInfo: {
          name: 'John Doe',
          email: 'john@example.com',
          phone: '+91 9876543210'
        }
      },
      {
        eventId: new mongoose.Types.ObjectId(),
        userId: new mongoose.Types.ObjectId(), 
        tickets: [
          { tierName: 'VIP', quantity: 1, price: 8999 }
        ],
        totalAmount: 8999,
        contactInfo: {
          name: 'Jane Smith',
          email: 'jane@example.com',
          phone: '+91 9876543211'
        }
      }
    ];
    
    const results = [];
    for (const bookingData of sampleBookings) {
      const result = await createBookingInDatabase(bookingData);
      results.push(result);
    }
    
    const successful = results.filter(r => r.success).length;
    
    res.json({
      success: true,
      message: `Successfully created ${successful} sample bookings`,
      results
    });
    
  } catch (error) {
    console.error('❌ Error creating sample bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create sample bookings',
      error: error.message
    });
  }
}));

export default router;