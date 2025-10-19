const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  title: {
    type: String,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  content: {
    type: String,
    required: [true, 'Testimonial content is required'],
    maxlength: [1000, 'Content cannot exceed 1000 characters']
  },
  avatar: {
    url: {
      type: String
    },
    alt: {
      type: String,
      default: 'Customer avatar'
    }
  },
  location: {
    type: String,
    maxlength: [100, 'Location cannot exceed 100 characters']
  },
  experience: {
    type: String,
    enum: ['resort-stay', 'water-activities', 'jungle-safari', 'adventure-sports', 'general'],
    default: 'general'
  },
  visitDate: {
    type: Date
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  helpfulCount: {
    type: Number,
    default: 0,
    min: [0, 'Helpful count cannot be negative']
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for better query performance
testimonialSchema.index({ rating: -1, createdAt: -1 });
testimonialSchema.index({ isFeatured: 1, isActive: 1 });
testimonialSchema.index({ experience: 1, isActive: 1 });

module.exports = mongoose.model('Testimonial', testimonialSchema);
