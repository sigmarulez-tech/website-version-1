const express = require('express');
const Activity = require('../models/Activity');
const { protect, checkPermission } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all activities (public)
// @route   GET /api/activities
// @access  Public
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const startIndex = (page - 1) * limit;

    // Build query
    let query = Activity.find({ isActive: true });

    // Filter by category
    if (req.query.category) {
      query = query.where('category', req.query.category);
    }

    // Filter by difficulty
    if (req.query.difficulty) {
      query = query.where('difficulty', req.query.difficulty);
    }

    // Filter by price range
    if (req.query.minPrice || req.query.maxPrice) {
      const priceFilter = {};
      if (req.query.minPrice) priceFilter.$gte = parseFloat(req.query.minPrice);
      if (req.query.maxPrice) priceFilter.$lte = parseFloat(req.query.maxPrice);
      query = query.where('price', priceFilter);
    }

    // Search by name or description
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query = query.or([
        { name: searchRegex },
        { description: searchRegex },
        { shortDescription: searchRegex }
      ]);
    }

    // Sort
    const sortBy = req.query.sortBy || 'sortOrder';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    query = query.sort({ [sortBy]: sortOrder });

    // Pagination
    query = query.skip(startIndex).limit(limit);

    const activities = await query.exec();
    const total = await Activity.countDocuments({ isActive: true });

    res.status(200).json({
      success: true,
      count: activities.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: activities
    });
  } catch (error) {
    console.error('Get activities error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching activities'
    });
  }
});

// @desc    Get featured activities
// @route   GET /api/activities/featured
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const activities = await Activity.find({ 
      isActive: true, 
      isFeatured: true 
    }).sort({ sortOrder: 1 }).limit(6);

    res.status(200).json({
      success: true,
      count: activities.length,
      data: activities
    });
  } catch (error) {
    console.error('Get featured activities error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching featured activities'
    });
  }
});

// @desc    Get single activity
// @route   GET /api/activities/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity || !activity.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Activity not found'
      });
    }

    res.status(200).json({
      success: true,
      data: activity
    });
  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching activity'
    });
  }
});

// @desc    Create new activity (admin only)
// @route   POST /api/activities
// @access  Private
router.post('/', protect, checkPermission('content', 'create'), async (req, res) => {
  try {
    const activity = await Activity.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Activity created successfully',
      data: activity
    });
  } catch (error) {
    console.error('Create activity error:', error);
    res.status(500).json({
      success: false,
      error: 'Error creating activity'
    });
  }
});

// @desc    Update activity (admin only)
// @route   PUT /api/activities/:id
// @access  Private
router.put('/:id', protect, checkPermission('content', 'edit'), async (req, res) => {
  try {
    const activity = await Activity.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!activity) {
      return res.status(404).json({
        success: false,
        error: 'Activity not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Activity updated successfully',
      data: activity
    });
  } catch (error) {
    console.error('Update activity error:', error);
    res.status(500).json({
      success: false,
      error: 'Error updating activity'
    });
  }
});

// @desc    Delete activity (admin only)
// @route   DELETE /api/activities/:id
// @access  Private
router.delete('/:id', protect, checkPermission('content', 'delete'), async (req, res) => {
  try {
    const activity = await Activity.findByIdAndDelete(req.params.id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        error: 'Activity not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Activity deleted successfully'
    });
  } catch (error) {
    console.error('Delete activity error:', error);
    res.status(500).json({
      success: false,
      error: 'Error deleting activity'
    });
  }
});

module.exports = router;
