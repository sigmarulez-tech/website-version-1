const express = require('express');
const Testimonial = require('../models/Testimonial');
const { protect, checkPermission } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all active testimonials (public)
// @route   GET /api/testimonials
// @access  Public
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const startIndex = (page - 1) * limit;

    // Build query
    let query = Testimonial.find({ isActive: true });

    // Filter by experience
    if (req.query.experience) {
      query = query.where('experience', req.query.experience);
    }

    // Filter by rating
    if (req.query.rating) {
      query = query.where('rating', parseInt(req.query.rating));
    }

    // Sort by rating and date
    query = query.sort({ rating: -1, createdAt: -1 });

    // Pagination
    query = query.skip(startIndex).limit(limit);

    const testimonials = await query.exec();
    const total = await Testimonial.countDocuments({ isActive: true });

    res.status(200).json({
      success: true,
      count: testimonials.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: testimonials
    });
  } catch (error) {
    console.error('Get testimonials error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching testimonials'
    });
  }
});

// @desc    Get featured testimonials
// @route   GET /api/testimonials/featured
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const testimonials = await Testimonial.find({ 
      isActive: true, 
      isFeatured: true 
    }).sort({ rating: -1, createdAt: -1 }).limit(6);

    res.status(200).json({
      success: true,
      count: testimonials.length,
      data: testimonials
    });
  } catch (error) {
    console.error('Get featured testimonials error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching featured testimonials'
    });
  }
});

// @desc    Submit new testimonial (public)
// @route   POST /api/testimonials
// @access  Public
router.post('/', async (req, res) => {
  try {
    const testimonial = await Testimonial.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Thank you for your review! It will be published after approval.',
      data: testimonial
    });
  } catch (error) {
    console.error('Create testimonial error:', error);
    res.status(500).json({
      success: false,
      error: 'Error submitting testimonial'
    });
  }
});

// @desc    Get single testimonial (admin only)
// @route   GET /api/testimonials/:id
// @access  Private
router.get('/:id', protect, checkPermission('content', 'view'), async (req, res) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        error: 'Testimonial not found'
      });
    }

    res.status(200).json({
      success: true,
      data: testimonial
    });
  } catch (error) {
    console.error('Get testimonial error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching testimonial'
    });
  }
});

// @desc    Update testimonial (admin only)
// @route   PUT /api/testimonials/:id
// @access  Private
router.put('/:id', protect, checkPermission('content', 'edit'), async (req, res) => {
  try {
    const testimonial = await Testimonial.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        error: 'Testimonial not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Testimonial updated successfully',
      data: testimonial
    });
  } catch (error) {
    console.error('Update testimonial error:', error);
    res.status(500).json({
      success: false,
      error: 'Error updating testimonial'
    });
  }
});

// @desc    Delete testimonial (admin only)
// @route   DELETE /api/testimonials/:id
// @access  Private
router.delete('/:id', protect, checkPermission('content', 'delete'), async (req, res) => {
  try {
    const testimonial = await Testimonial.findByIdAndDelete(req.params.id);

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        error: 'Testimonial not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Testimonial deleted successfully'
    });
  } catch (error) {
    console.error('Delete testimonial error:', error);
    res.status(500).json({
      success: false,
      error: 'Error deleting testimonial'
    });
  }
});

module.exports = router;
