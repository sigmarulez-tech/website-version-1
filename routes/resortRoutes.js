const express = require('express');
const Resort = require('../models/Resort');
const { protect, checkPermission } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all resorts (public)
// @route   GET /api/resorts
// @access  Public
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const startIndex = (page - 1) * limit;

    // Build query
    let query = Resort.find({ isActive: true });

    // Filter by type
    if (req.query.type) {
      query = query.where('type', req.query.type);
    }

    // Filter by star rating
    if (req.query.starRating) {
      query = query.where('starRating', parseInt(req.query.starRating));
    }

    // Filter by price range
    if (req.query.minPrice || req.query.maxPrice) {
      const priceFilter = {};
      if (req.query.minPrice) priceFilter.$gte = parseFloat(req.query.minPrice);
      if (req.query.maxPrice) priceFilter.$lte = parseFloat(req.query.maxPrice);
      query = query.where('startingPrice', priceFilter);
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

    const resorts = await query.exec();
    const total = await Resort.countDocuments({ isActive: true });

    res.status(200).json({
      success: true,
      count: resorts.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: resorts
    });
  } catch (error) {
    console.error('Get resorts error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching resorts'
    });
  }
});

// @desc    Get featured resorts
// @route   GET /api/resorts/featured
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const resorts = await Resort.find({ 
      isActive: true, 
      isFeatured: true 
    }).sort({ sortOrder: 1 }).limit(4);

    res.status(200).json({
      success: true,
      count: resorts.length,
      data: resorts
    });
  } catch (error) {
    console.error('Get featured resorts error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching featured resorts'
    });
  }
});

// @desc    Get single resort
// @route   GET /api/resorts/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const resort = await Resort.findById(req.params.id);

    if (!resort || !resort.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Resort not found'
      });
    }

    res.status(200).json({
      success: true,
      data: resort
    });
  } catch (error) {
    console.error('Get resort error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching resort'
    });
  }
});

// @desc    Create new resort (admin only)
// @route   POST /api/resorts
// @access  Private
router.post('/', protect, checkPermission('content', 'create'), async (req, res) => {
  try {
    const resort = await Resort.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Resort created successfully',
      data: resort
    });
  } catch (error) {
    console.error('Create resort error:', error);
    res.status(500).json({
      success: false,
      error: 'Error creating resort'
    });
  }
});

// @desc    Update resort (admin only)
// @route   PUT /api/resorts/:id
// @access  Private
router.put('/:id', protect, checkPermission('content', 'edit'), async (req, res) => {
  try {
    const resort = await Resort.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!resort) {
      return res.status(404).json({
        success: false,
        error: 'Resort not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Resort updated successfully',
      data: resort
    });
  } catch (error) {
    console.error('Update resort error:', error);
    res.status(500).json({
      success: false,
      error: 'Error updating resort'
    });
  }
});

// @desc    Delete resort (admin only)
// @route   DELETE /api/resorts/:id
// @access  Private
router.delete('/:id', protect, checkPermission('content', 'delete'), async (req, res) => {
  try {
    const resort = await Resort.findByIdAndDelete(req.params.id);

    if (!resort) {
      return res.status(404).json({
        success: false,
        error: 'Resort not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Resort deleted successfully'
    });
  } catch (error) {
    console.error('Delete resort error:', error);
    res.status(500).json({
      success: false,
      error: 'Error deleting resort'
    });
  }
});

module.exports = router;
