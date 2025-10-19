const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Activity name is required'],
    trim: true,
    maxlength: [100, 'Activity name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Activity description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  shortDescription: {
    type: String,
    maxlength: [200, 'Short description cannot exceed 200 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  originalPrice: {
    type: Number,
    min: [0, 'Original price cannot be negative']
  },
  duration: {
    type: String,
    required: [true, 'Duration is required'],
    enum: ['1-hour', '2-hours', '3-hours', '4-hours', 'half-day', 'full-day', 'multi-day']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['water-sports', 'adventure', 'wildlife', 'nature', 'cultural', 'relaxation']
  },
  difficulty: {
    type: String,
    required: [true, 'Difficulty level is required'],
    enum: ['beginner', 'intermediate', 'advanced', 'expert']
  },
  minAge: {
    type: Number,
    default: 0,
    min: [0, 'Minimum age cannot be negative']
  },
  maxAge: {
    type: Number,
    min: [0, 'Maximum age cannot be negative']
  },
  minParticipants: {
    type: Number,
    default: 1,
    min: [1, 'Minimum participants must be at least 1']
  },
  maxParticipants: {
    type: Number,
    min: [1, 'Maximum participants must be at least 1']
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    alt: {
      type: String,
      default: 'Activity image'
    },
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  included: [{
    type: String,
    maxlength: [100, 'Included item description cannot exceed 100 characters']
  }],
  excluded: [{
    type: String,
    maxlength: [100, 'Excluded item description cannot exceed 100 characters']
  }],
  requirements: [{
    type: String,
    maxlength: [200, 'Requirement description cannot exceed 200 characters']
  }],
  safetyNotes: [{
    type: String,
    maxlength: [300, 'Safety note cannot exceed 300 characters']
  }],
  seasonality: {
    type: String,
    enum: ['all-year', 'monsoon', 'summer', 'winter', 'spring'],
    default: 'all-year'
  },
  availability: {
    type: String,
    enum: ['available', 'limited', 'unavailable'],
    default: 'available'
  },
  rating: {
    type: Number,
    default: 0,
    min: [0, 'Rating cannot be negative'],
    max: [5, 'Rating cannot exceed 5']
  },
  reviewCount: {
    type: Number,
    default: 0,
    min: [0, 'Review count cannot be negative']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  sortOrder: {
    type: Number,
    default: 0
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
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for discount percentage
activitySchema.virtual('discountPercentage').get(function() {
  if (this.originalPrice && this.originalPrice > this.price) {
    return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  return 0;
});

// Virtual for primary image
activitySchema.virtual('primaryImage').get(function() {
  const primary = this.images.find(img => img.isPrimary);
  return primary ? primary.url : (this.images.length > 0 ? this.images[0].url : null);
});

// Index for better query performance
activitySchema.index({ category: 1, isActive: 1 });
activitySchema.index({ isFeatured: 1, isActive: 1 });
activitySchema.index({ price: 1 });
activitySchema.index({ rating: -1 });

module.exports = mongoose.model('Activity', activitySchema);
