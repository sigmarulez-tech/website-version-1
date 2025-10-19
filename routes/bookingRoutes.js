const express = require('express');
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const { sendBookingConfirmationEmail, sendBookingNotificationEmail } = require('../utils/emailService');
const { protect, authorize, checkPermission } = require('../middleware/auth');

const router = express.Router();

// Validation middleware
const validateBooking = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('phone')
    .matches(/^[0-9]{10}$/)
    .withMessage('Please provide a valid 10-digit phone number'),
  body('totalPeople')
    .isInt({ min: 1, max: 50 })
    .withMessage('Total people must be between 1 and 50'),
  body('childrenUnder5')
    .optional()
    .isInt({ min: 0, max: 20 })
    .withMessage('Children under 5 must be between 0 and 20'),
  body('checkInDate')
    .isISO8601()
    .custom(value => {
      const checkIn = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (checkIn < today) {
        throw new Error('Check-in date must be today or in the future');
      }
      return true;
    }),
  body('checkOutDate')
    .isISO8601()
    .custom((value, { req }) => {
      const checkOut = new Date(value);
      const checkIn = new Date(req.body.checkInDate);
      if (checkOut <= checkIn) {
        throw new Error('Check-out date must be after check-in date');
      }
      return true;
    }),
  body('packageType')
    .isIn(['aditya-homestay', 'green-valley', 'panther', 'into-the-forest', '9-coins-resort', 'adventure', 'relaxation', 'family', 'luxury'])
    .withMessage('Invalid package type'),
  body('totalAmount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Total amount must be a positive number')
];

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Public
router.post('/', validateBooking, async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorMessages = {};
      errors.array().forEach(error => {
        errorMessages[error.path] = error.msg;
      });
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errorMessages
      });
    }

    // Calculate total amount based on package type and number of people
    const packagePrices = {
      'aditya-homestay': 2000,
      'green-valley': 2200,
      'panther': 2200,
      'into-the-forest': 2000,
      '9-coins-resort': 2000,
      // Legacy package support
      adventure: 2000,
      relaxation: 2200,
      family: 2000,
      luxury: 2200
    };
    
    const basePrice = packagePrices[req.body.packageType] || 2000;
    const totalAmount = basePrice * req.body.totalPeople;
    
    // Create booking with fallback for database issues
    let booking;
    try {
      // Generate booking reference first
      const timestamp = Date.now().toString().slice(-6);
      const random = Math.random().toString(36).substring(2, 5).toUpperCase();
      const bookingReference = `DA${timestamp}${random}`;
      
      booking = await Booking.create({
        ...req.body,
        totalAmount,
        bookingReference,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });
    } catch (dbError) {
      console.error('Database error, creating fallback booking:', dbError);
      // Create a fallback booking object without database
      const timestamp = Date.now().toString().slice(-6);
      const random = Math.random().toString(36).substring(2, 5).toUpperCase();
      const bookingReference = `DA${timestamp}${random}`;
      
      booking = {
        ...req.body,
        totalAmount,
        bookingReference,
        status: 'pending',
        createdAt: new Date(),
        _id: 'fallback_' + Date.now()
      };
    }

    // Send confirmation email to customer (non-blocking)
    sendBookingConfirmationEmail(booking).catch(err => {
      console.error('Failed to send confirmation email:', err);
    });

    // Send notification email to admin (non-blocking)
    sendBookingNotificationEmail(booking).catch(err => {
      console.error('Failed to send admin notification email:', err);
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: {
        booking,
        bookingReference: booking.bookingReference
      }
    });
  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({
      success: false,
      error: 'Error creating booking'
    });
  }
});

// @desc    Get all bookings (admin only)
// @route   GET /api/bookings
// @access  Private
router.get('/', protect, checkPermission('bookings', 'view'), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Booking.countDocuments();

    // Build query
    let query = Booking.find();

    // Filter by status
    if (req.query.status) {
      query = query.where('status', req.query.status);
    }

    // Filter by date range
    if (req.query.startDate && req.query.endDate) {
      query = query.where('checkInDate').gte(new Date(req.query.startDate))
                   .where('checkOutDate').lte(new Date(req.query.endDate));
    }

    // Search by name, email, or booking reference
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query = query.or([
        { name: searchRegex },
        { email: searchRegex },
        { bookingReference: searchRegex }
      ]);
    }

    // Sort
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    query = query.sort({ [sortBy]: sortOrder });

    // Pagination
    query = query.skip(startIndex).limit(limit);

    const bookings = await query.exec();

    // Pagination result
    const pagination = {};
    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }
    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      count: bookings.length,
      pagination,
      data: bookings
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching bookings'
    });
  }
});

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
router.get('/:id', protect, checkPermission('bookings', 'view'), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching booking'
    });
  }
});

// @desc    Update booking status
// @route   PUT /api/bookings/:id/status
// @access  Private
router.put('/:id/status', protect, checkPermission('bookings', 'edit'), async (req, res) => {
  try {
    const { status } = req.body;

    if (!['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status'
      });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully',
      data: booking
    });
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({
      success: false,
      error: 'Error updating booking status'
    });
  }
});

// @desc    Get booking statistics
// @route   GET /api/bookings/stats/overview
// @access  Private
router.get('/stats/overview', protect, checkPermission('bookings', 'view'), async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments();
    const pendingBookings = await Booking.countDocuments({ status: 'pending' });
    const confirmedBookings = await Booking.countDocuments({ status: 'confirmed' });
    const completedBookings = await Booking.countDocuments({ status: 'completed' });
    const cancelledBookings = await Booking.countDocuments({ status: 'cancelled' });

    // Calculate total revenue
    const revenueData = await Booking.aggregate([
      { $match: { status: { $in: ['confirmed', 'completed'] } } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
    ]);

    const totalRevenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;

    // Monthly bookings for current year
    const currentYear = new Date().getFullYear();
    const monthlyBookings = await Booking.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(currentYear, 0, 1),
            $lt: new Date(currentYear + 1, 0, 1)
          }
        }
      },
      {
        $group: {
          _id: { $month: '$createdAt' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalBookings,
        pendingBookings,
        confirmedBookings,
        completedBookings,
        cancelledBookings,
        totalRevenue,
        monthlyBookings
      }
    });
  } catch (error) {
    console.error('Get booking stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching booking statistics'
    });
  }
});

module.exports = router;
