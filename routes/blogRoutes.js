const express = require('express');
const Blog = require('../models/Blog');
const { protect, checkPermission } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all published blog posts (public)
// @route   GET /api/blog
// @access  Public
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 9;
    const startIndex = (page - 1) * limit;

    // Build query
    let query = Blog.find({ status: 'published', isActive: true });

    // Filter by category
    if (req.query.category) {
      query = query.where('categories', req.query.category);
    }

    // Search by title, content, or tags
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query = query.or([
        { title: searchRegex },
        { content: searchRegex },
        { tags: searchRegex }
      ]);
    }

    // Sort by published date
    query = query.sort({ publishedAt: -1 });

    // Pagination
    query = query.skip(startIndex).limit(limit);

    const blogs = await query.exec();
    const total = await Blog.countDocuments({ status: 'published', isActive: true });

    res.status(200).json({
      success: true,
      count: blogs.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: blogs
    });
  } catch (error) {
    console.error('Get blogs error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching blog posts'
    });
  }
});

// @desc    Get featured blog posts
// @route   GET /api/blog/featured
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const blogs = await Blog.find({ 
      status: 'published', 
      isActive: true, 
      isFeatured: true 
    }).sort({ publishedAt: -1 }).limit(3);

    res.status(200).json({
      success: true,
      count: blogs.length,
      data: blogs
    });
  } catch (error) {
    console.error('Get featured blogs error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching featured blog posts'
    });
  }
});

// @desc    Get blog post by slug
// @route   GET /api/blog/:slug
// @access  Public
router.get('/:slug', async (req, res) => {
  try {
    const blog = await Blog.findOne({ 
      slug: req.params.slug, 
      status: 'published', 
      isActive: true 
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        error: 'Blog post not found'
      });
    }

    // Increment view count
    blog.viewCount += 1;
    await blog.save();

    res.status(200).json({
      success: true,
      data: blog
    });
  } catch (error) {
    console.error('Get blog error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching blog post'
    });
  }
});

// @desc    Create new blog post (admin only)
// @route   POST /api/blog
// @access  Private
router.post('/', protect, checkPermission('content', 'create'), async (req, res) => {
  try {
    const blog = await Blog.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Blog post created successfully',
      data: blog
    });
  } catch (error) {
    console.error('Create blog error:', error);
    res.status(500).json({
      success: false,
      error: 'Error creating blog post'
    });
  }
});

// @desc    Update blog post (admin only)
// @route   PUT /api/blog/:id
// @access  Private
router.put('/:id', protect, checkPermission('content', 'edit'), async (req, res) => {
  try {
    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!blog) {
      return res.status(404).json({
        success: false,
        error: 'Blog post not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Blog post updated successfully',
      data: blog
    });
  } catch (error) {
    console.error('Update blog error:', error);
    res.status(500).json({
      success: false,
      error: 'Error updating blog post'
    });
  }
});

// @desc    Delete blog post (admin only)
// @route   DELETE /api/blog/:id
// @access  Private
router.delete('/:id', protect, checkPermission('content', 'delete'), async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        error: 'Blog post not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Blog post deleted successfully'
    });
  } catch (error) {
    console.error('Delete blog error:', error);
    res.status(500).json({
      success: false,
      error: 'Error deleting blog post'
    });
  }
});

module.exports = router;
