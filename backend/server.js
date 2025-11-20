import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { Server } from 'socket.io';
import { createServer } from 'http';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import mongoose from 'mongoose';
import userRoutes from './routes/userRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import simpleBookingRoutes from './routes/simpleBookingRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import organizerRoutes from './routes/organizerRoutes.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import { initSocketServer } from './utils/socketServer.js';
import stripeWebhookRoute from './routes/stripeWebhookRoute.js';
import sampleDataRoutes from './routes/sampleDataRoutes.js';

// Get the directory name properly in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables with an explicit path
dotenv.config({ path: path.resolve(__dirname, '.env') });
console.log('Environment variables loaded from:', path.resolve(__dirname, '.env'));

// Make sure we're using the correct MongoDB connection
if (!process.env.MONGO_URI || !process.env.MONGO_URI.includes('eventtickets_user')) {
  console.warn('Warning: Using fallback MongoDB connection string. Check your .env file.');
}

// Async function to start the server
async function startServer() {
  // Connect to MongoDB with error handling
  try {
    await connectDB();
    console.log('✅ Database connection established');
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.log('📋 Server will run with limited functionality');
  }

  const app = express();
  const httpServer = createServer(app);

  // Socket.io setup
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.SOCKET_CORS_ORIGIN || 'http://localhost:3001',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Initialize socket server
  initSocketServer(io);

  // Make io accessible to the request handlers
  app.set('io', io);

  // Middlewares - Order matters for security and functionality
  app.use(express.json());
  app.use(cookieParser()); // Must be before routes to parse cookies
  app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3001',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
  app.use('/api/webhook/stripe', stripeWebhookRoute); // Raw body for Stripe webhooks

  // Routes
  app.get('/', (req, res) => res.send('Event Ticketing API running'));
  app.get('/test', (req, res) => res.json({ message: 'API is working!' }));

  // Direct sample event creation route
  app.post('/api/create-sample', async (req, res) => {
  try {
    const sampleEvent = {
      title: "Tech Conference 2025",
      description: "Join us for a full day of tech talks, networking, and innovation showcases.",
      organizer: new mongoose.Types.ObjectId(),
      location: {
        address: "123 Tech Avenue",
        city: "San Francisco",
        state: "CA",
        country: "USA"
      },
      eventDate: new Date("2025-12-15"),
      endDate: new Date("2025-12-15"),
      category: "Technology",
      status: "published",
      isApproved: true,
      ticketTiers: [{
        name: "General Admission",
        price: 99.99,
        quantity: 100
      }]
    };
    
    // Check if event exists
    const existingEvent = await Event.findOne({ title: "Tech Conference 2025" });
    if (existingEvent) {
      return res.json({ message: "Sample event already exists", event: existingEvent });
    }
    
    // Create new event
    const newEvent = new Event(sampleEvent);
    await newEvent.save();
    
    res.json({ message: "Sample event created", event: newEvent });
  } catch (error) {
    console.error("Error creating sample event:", error);
    res.status(500).json({ error: error.message });
  }
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    environment: process.env.NODE_ENV || 'development'
  });
  });

  app.use('/api/users', userRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/simple-bookings', simpleBookingRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/organizer', organizerRoutes);
  app.use('/api/sample', sampleDataRoutes);

  // Error handling middlewares
  app.use(notFound);
  app.use(errorHandler);

  // Start server
  const PORT = process.env.PORT || 5001;
  httpServer.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
    console.log(`🌐 Frontend URL: ${process.env.CLIENT_URL || 'http://localhost:3001'}`);
    console.log(`📡 Backend URL: http://localhost:${PORT}`);
  });

  // Handle server errors
  httpServer.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use`);
      process.exit(1);
    } else {
      console.error('❌ Server error:', error);
    }
  });
}

// Start the server
startServer().catch(error => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});
