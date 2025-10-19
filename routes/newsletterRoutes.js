const express = require('express');
const { body, validationResult } = require('express-validator');
const Newsletter = require('../models/Newsletter');
const { sendNewsletterConfirmationEmail } = require('../utils/emailService');
const { protect, checkPermission } = require('../middleware/auth');

const router = express.Router();

// Validation middleware
const validateNewsletter = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('firstName')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('First name cannot exceed 50 characters'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Last name cannot exceed 50 characters')
];

// @desc    Subscribe to newsletter
// @route   POST /api/newsletter
// @access  Public
router.post('/', validateNewsletter, async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    // Check if already subscribed
    const existingSubscriber = await Newsletter.findOne({ email: req.body.email });
    
    if (existingSubscriber) {
      if (existingSubscriber.isSubscribed) {
        return res.status(400).json({
          success: false,
          error: 'You are already subscribed to our newsletter'
        });
      } else {
        // Reactivate subscription
        existingSubscriber.isSubscribed = true;
        existingSubscriber.unsubscribedAt = null;
        await existingSubscriber.save();
        
        await sendNewsletterConfirmationEmail(existingSubscriber);
        
        return res.status(200).json({
          success: true,
          message: 'Welcome back! You have been resubscribed to our newsletter.',
          data: existingSubscriber
        });
      }
    }

    // Create new subscription
    const subscriber = await Newsletter.create({
      ...req.body,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    // Send confirmation email
    await sendNewsletterConfirmationEmail(subscriber);

    res.status(201).json({
      success: true,
      message: 'Successfully subscribed to our newsletter!',
      data: subscriber
    });
  } catch (error) {
    console.error('Newsletter subscription error:', error);
    res.status(500).json({
      success: false,
      error: 'Error subscribing to newsletter'
    });
  }
});

// @desc    Unsubscribe from newsletter
// @route   POST /api/newsletter/unsubscribe
// @access  Public
router.post('/unsubscribe', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'Email is required'
      });
    }

    const subscriber = await Newsletter.findOne({ email });

    if (!subscriber) {
      return res.status(404).json({
        success: false,
        error: 'Subscription not found'
      });
    }

    if (!subscriber.isSubscribed) {
      return res.status(400).json({
        success: false,
        error: 'You are already unsubscribed'
      });
    }

    subscriber.isSubscribed = false;
    subscriber.unsubscribedAt = new Date();
    await subscriber.save();

    res.status(200).json({
      success: true,
      message: 'You have been successfully unsubscribed from our newsletter'
    });
  } catch (error) {
    console.error('Newsletter unsubscribe error:', error);
    res.status(500).json({
      success: false,
      error: 'Error unsubscribing from newsletter'
    });
  }
});

// @desc    Get all subscribers (admin only)
// @route   GET /api/newsletter
// @access  Private
router.get('/', protect, checkPermission('content', 'view'), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const startIndex = (page - 1) * limit;

    // Build query
    let query = Newsletter.find();

    // Filter by subscription status
    if (req.query.isSubscribed !== undefined) {
      query = query.where('isSubscribed', req.query.isSubscribed === 'true');
    }

    // Search by email or name
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query = query.or([
        { email: searchRegex },
        { firstName: searchRegex },
        { lastName: searchRegex }
      ]);
    }

    // Sort by subscription date
    query = query.sort({ subscribedAt: -1 });

    // Pagination
    query = query.skip(startIndex).limit(limit);

    const subscribers = await query.exec();
    const total = await Newsletter.countDocuments();

    res.status(200).json({
      success: true,
      count: subscribers.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: subscribers
    });
  } catch (error) {
    console.error('Get subscribers error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching subscribers'
    });
  }
});

// @desc    Get newsletter statistics
// @route   GET /api/newsletter/stats
// @access  Private
router.get('/stats', protect, checkPermission('content', 'view'), async (req, res) => {
  try {
    const totalSubscribers = await Newsletter.countDocuments();
    const activeSubscribers = await Newsletter.countDocuments({ isSubscribed: true });
    const inactiveSubscribers = await Newsletter.countDocuments({ isSubscribed: false });

    // Monthly subscriptions for current year
    const currentYear = new Date().getFullYear();
    const monthlySubscriptions = await Newsletter.aggregate([
      {
        $match: {
          subscribedAt: {
            $gte: new Date(currentYear, 0, 1),
            $lt: new Date(currentYear + 1, 0, 1)
          }
        }
      },
      {
        $group: {
          _id: { $month: '$subscribedAt' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalSubscribers,
        activeSubscribers,
        inactiveSubscribers,
        monthlySubscriptions
      }
    });
  } catch (error) {
    console.error('Get newsletter stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching newsletter statistics'
    });
  }
});

module.exports = router;
