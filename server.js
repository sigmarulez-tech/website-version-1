const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config({ path: './config.env' });

// Import routes
const bookingRoutes = require('./routes/bookingRoutes');
const contactRoutes = require('./routes/contactRoutes');
const activityRoutes = require('./routes/activityRoutes');
const resortRoutes = require('./routes/resortRoutes');
const blogRoutes = require('./routes/blogRoutes');
const testimonialRoutes = require('./routes/testimonialRoutes');
const newsletterRoutes = require('./routes/newsletterRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Import middleware
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable CSP for development
  crossOriginEmbedderPolicy: false
}));
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com'] 
    : ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://127.0.0.1:5500', 'http://localhost:8080', 'http://127.0.0.1:8080'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.'
  }
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Serve static files from the frontend
app.use(express.static(path.join(__dirname, './')));

// Add headers for better compatibility
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// API Routes
app.use('/api/bookings', bookingRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/resorts', resortRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Dandeli Adventures API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    port: process.env.PORT || 5000
  });
});

// Test booking endpoint (without database)
app.post('/api/test-booking', (req, res) => {
  try {
    console.log('Test booking received:', req.body);
    
    // Generate a booking reference
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    const bookingReference = `TEST${timestamp}${random}`;
    
    res.status(200).json({
      success: true,
      message: 'Test booking received successfully!',
      data: {
        bookingReference: bookingReference,
        receivedData: req.body,
        status: 'pending',
        totalAmount: 2500 * (req.body.totalPeople || 1)
      }
    });
  } catch (error) {
    console.error('Test booking error:', error);
    res.status(500).json({
      success: false,
      error: 'Test booking failed'
    });
  }
});

// Simple booking endpoint (no validation, no database)
app.post('/api/simple-booking', (req, res) => {
  try {
    console.log('Simple booking received:', req.body);
    
    // Basic validation
    if (!req.body.name || !req.body.email || !req.body.phone) {
      return res.status(400).json({
        success: false,
        error: 'Name, email, and phone are required'
      });
    }
    
    // Generate a booking reference
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    const bookingReference = `SIMPLE${timestamp}${random}`;
    
    // Calculate total amount
    const packagePrices = {
      'aditya-homestay': 2000,
      'green-valley': 2200,
      'panther': 2200,
      'into-the-forest': 2000,
      '9-coins-resort': 2000,
      // Legacy support
      adventure: 2000,
      relaxation: 2200,
      family: 2000,
      luxury: 2200
    };
    const basePrice = packagePrices[req.body.packageType] || 2000;
    const totalAmount = basePrice * (req.body.totalPeople || 1);
    
    res.status(201).json({
      success: true,
      message: 'Booking created successfully (simple mode)',
      data: {
        bookingReference: bookingReference,
        totalAmount: totalAmount,
        status: 'pending',
        customer: {
          name: req.body.name,
          email: req.body.email,
          phone: req.body.phone
        }
      }
    });
  } catch (error) {
    console.error('Simple booking error:', error);
    res.status(500).json({
      success: false,
      error: 'Simple booking failed'
    });
  }
});

// Email configuration test endpoint
app.get('/api/test-email-config', (req, res) => {
  try {
    const emailConfig = {
      EMAIL_HOST: process.env.EMAIL_HOST,
      EMAIL_USER: process.env.EMAIL_USER,
      EMAIL_PASS: process.env.EMAIL_PASS ? '***SET***' : 'NOT SET',
      isConfigured: !!(process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS && 
                      process.env.EMAIL_PASS !== 'your-app-password-here' && 
                      process.env.EMAIL_PASS !== 'your-16-character-app-password-here')
    };
    
    res.status(200).json({
      success: true,
      message: 'Email configuration status',
      data: emailConfig
    });
  } catch (error) {
    console.error('Email config test error:', error);
    res.status(500).json({ success: false, error: 'Email config test failed' });
  }
});

// Test email sending endpoint
app.post('/api/test-email', async (req, res) => {
  try {
    const { sendBookingConfirmationEmail } = require('./utils/emailService');
    
    const testBooking = {
      name: 'Test User',
      email: 'test@example.com',
      phone: '1234567890',
      bookingReference: 'TEST' + Date.now(),
      packageType: 'adventure',
      checkInDate: new Date(),
      checkOutDate: new Date(Date.now() + 86400000),
      totalPeople: 2,
      totalAmount: 5000,
      status: 'pending'
    };
    
    await sendBookingConfirmationEmail(testBooking);
    
    res.status(200).json({
      success: true,
      message: 'Test email sent successfully',
      data: {
        bookingReference: testBooking.bookingReference,
        emailSent: true
      }
    });
  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({ success: false, error: 'Test email failed' });
  }
});

// Send confirmation email endpoint
app.post('/api/send-confirmation-email', async (req, res) => {
  try {
    const { sendBookingConfirmationEmail } = require('./utils/emailService');
    
    const { to, subject, bookingReference, customerName, packageType, checkInDate, checkOutDate, totalPeople, childrenUnder5, totalAmount, specialRequests } = req.body;
    
    // Validate required fields
    if (!to || !bookingReference || !customerName) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: to, bookingReference, customerName'
      });
    }
    
    // Create booking object for email
    const bookingData = {
      name: customerName,
      email: to,
      bookingReference: bookingReference,
      packageType: packageType || 'adventure',
      checkInDate: checkInDate || new Date(),
      checkOutDate: checkOutDate || new Date(),
      totalPeople: totalPeople || 1,
      childrenUnder5: childrenUnder5 || 0,
      totalAmount: totalAmount || 2500,
      specialRequests: specialRequests || '',
      status: 'confirmed'
    };
    
    // Send confirmation email
    await sendBookingConfirmationEmail(bookingData);
    
    res.status(200).json({
      success: true,
      message: 'Confirmation email sent successfully',
      data: {
        emailSent: true,
        to: to,
        bookingReference: bookingReference
      }
    });
    
  } catch (error) {
    console.error('Send confirmation email error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to send confirmation email',
      details: error.message 
    });
  }
});

// Serve frontend routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Error handling middleware
app.use(errorHandler);

// Handle unhandled routes
app.all('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Can't find ${req.originalUrl} on this server!`
  });
});

// MongoDB connection with exponential backoff retry logic
const connectWithRetry = () => {
  let retryCount = 0;
  const maxRetries = 10;
  const baseDelay = 1000; // 1 second base delay
  let isConnecting = false;
  
  const attemptConnection = async () => {
    if (isConnecting) {
      console.log('🔄 MongoDB connection already in progress, skipping...');
      return;
    }
    
    try {
      isConnecting = true;
      retryCount++;
      console.log(`🔄 Attempting to connect to MongoDB (attempt ${retryCount}/${maxRetries})...`);
      
      // Check if already connected
      if (mongoose.connection.readyState === 1) {
        console.log('✅ MongoDB already connected');
        isConnecting = false;
        return;
      }
      
      await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 5000, // 5 second timeout
        connectTimeoutMS: 10000, // 10 second timeout
        socketTimeoutMS: 45000, // 45 second timeout
        maxPoolSize: 10, // Maintain up to 10 socket connections
        minPoolSize: 2, // Maintain a minimum of 2 socket connections
        maxIdleTimeMS: 30000, // Close connections after 30 seconds of inactivity
      });
      
      console.log('✅ Connected to MongoDB successfully');
      isConnecting = false;
      
      // Set up connection event handlers (only once)
      if (!mongoose.connection.listeners('error').length) {
        mongoose.connection.on('error', (err) => {
          console.error('❌ MongoDB connection error:', err);
          // Attempt to reconnect on error
          setTimeout(connectWithRetry, 5000);
        });
        
        mongoose.connection.on('disconnected', () => {
          console.warn('⚠️  MongoDB disconnected, attempting to reconnect...');
          setTimeout(connectWithRetry, 5000);
        });
        
        mongoose.connection.on('reconnected', () => {
          console.log('🔄 MongoDB reconnected');
          retryCount = 0; // Reset retry count on successful reconnection
        });
      }
      
      // Test the connection with a ping
      await mongoose.connection.db.admin().ping();
      console.log('✅ MongoDB ping successful');
      
    } catch (err) {
      isConnecting = false;
      console.error(`❌ MongoDB connection attempt ${retryCount} failed:`, err.message);
      
      if (retryCount >= maxRetries) {
        console.error('❌ Failed to connect to MongoDB after all retry attempts');
        console.log('⚠️  Server will continue without database connection');
        console.log('💡 Make sure MongoDB is running on localhost:27017');
        console.log('💡 Check if MongoDB service is started: services.msc');
        return; // Don't crash the server
      }
      
      // Exponential backoff: delay = baseDelay * (2 ^ retryCount) with jitter
      const exponentialDelay = baseDelay * Math.pow(2, retryCount - 1);
      const jitter = Math.random() * 1000; // Add up to 1 second of jitter
      const delay = Math.min(exponentialDelay + jitter, 30000); // Cap at 30 seconds
      
      console.log(`⏳ Retrying in ${Math.round(delay)}ms...`);
      setTimeout(attemptConnection, delay);
    }
  };
  
  attemptConnection();
};

// Start MongoDB connection with retry logic
connectWithRetry();

// Start server with automatic port conflict handling
const PORT = process.env.PORT || 3000;
let currentPort = PORT;

const startServer = (port) => {
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`🚀 Server running on port ${port} in ${process.env.NODE_ENV} mode`);
    console.log(`📱 Open http://localhost:${port} to view the website`);
    console.log(`🔗 API available at http://localhost:${port}/api/health`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      const nextPort = parseInt(port) + 1;
      console.log(`⚠️  Port ${port} is in use, trying port ${nextPort}...`);
      currentPort = nextPort;
      if (currentPort > 65535) {
        console.error('❌ No available ports found (exceeded port range)');
        process.exit(1);
      }
      startServer(currentPort);
    } else {
      console.error('❌ Server error:', err);
      process.exit(1);
    }
  });

  return server;
};

const server = startServer(currentPort);

// Graceful shutdown handling
const gracefulShutdown = (signal) => {
  console.log(`\n🔄 Received ${signal}. Starting graceful shutdown...`);
  console.log(`📍 Server was running on port ${currentPort}`);
  
  server.close(() => {
    console.log('✅ HTTP server closed');
    
    mongoose.connection.close(false).then(() => {
      console.log('✅ MongoDB connection closed');
      console.log('✅ Graceful shutdown completed');
      process.exit(0);
    }).catch((err) => {
      console.error('❌ Error closing MongoDB connection:', err);
      process.exit(1);
    });
  });
  
  // Force close after 10 seconds
  setTimeout(() => {
    console.error('❌ Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err);
  console.log('⚠️  This is likely a database connection issue');
  console.log('💡 Check MongoDB connection and restart the server');
  
  // Don't crash immediately, try to continue
  console.log('🔄 Attempting to continue...');
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  console.log('🔄 Attempting graceful shutdown...');
  gracefulShutdown('SIGTERM');
});

// Handle termination signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle MongoDB connection errors globally
mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err);
  console.log('🔄 Attempting to reconnect...');
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected, attempting to reconnect...');
});

module.exports = app;
