const mongoose = require('mongoose');

const resortSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Resort name is required'],
    trim: true,
    maxlength: [100, 'Resort name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Resort description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  shortDescription: {
    type: String,
    maxlength: [300, 'Short description cannot exceed 300 characters']
  },
  type: {
    type: String,
    required: [true, 'Resort type is required'],
    enum: ['resort', 'homestay', 'hotel', 'camp', 'lodge']
  },
  starRating: {
    type: Number,
    min: [1, 'Star rating must be at least 1'],
    max: [5, 'Star rating cannot exceed 5']
  },
  address: {
    street: {
      type: String,
      required: [true, 'Street address is required']
    },
    city: {
      type: String,
      required: [true, 'City is required']
    },
    state: {
      type: String,
      required: [true, 'State is required']
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      match: [/^[0-9]{6}$/, 'Please enter a valid 6-digit pincode']
    },
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  contact: {
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    website: {
      type: String,
      match: [/^https?:\/\/.+/, 'Please enter a valid website URL']
    }
  },
  amenities: [{
    name: {
      type: String,
      required: true
    },
    icon: {
      type: String,
      default: 'fa-check'
    },
    description: {
      type: String,
      maxlength: [100, 'Amenity description cannot exceed 100 characters']
    }
  }],
  roomTypes: [{
    name: {
      type: String,
      required: true
    },
    description: {
      type: String,
      maxlength: [500, 'Room description cannot exceed 500 characters']
    },
    price: {
      type: Number,
      required: true,
      min: [0, 'Price cannot be negative']
    },
    originalPrice: {
      type: Number,
      min: [0, 'Original price cannot be negative']
    },
    capacity: {
      adults: {
        type: Number,
        default: 2,
        min: [1, 'Adult capacity must be at least 1']
      },
      children: {
        type: Number,
        default: 2,
        min: [0, 'Children capacity cannot be negative']
      }
    },
    features: [{
      type: String,
      maxlength: [100, 'Feature description cannot exceed 100 characters']
    }],
    images: [{
      url: {
        type: String,
        required: true
      },
      alt: {
        type: String,
        default: 'Room image'
      },
      isPrimary: {
        type: Boolean,
        default: false
      }
    }],
    isAvailable: {
      type: Boolean,
      default: true
    }
  }],
  images: [{
    url: {
      type: String,
      required: true
    },
    alt: {
      type: String,
      default: 'Resort image'
    },
    isPrimary: {
      type: Boolean,
      default: false
    },
    category: {
      type: String,
      enum: ['exterior', 'interior', 'room', 'amenity', 'surrounding'],
      default: 'interior'
    }
  }],
  policies: {
    checkIn: {
      type: String,
      default: '12:00 PM'
    },
    checkOut: {
      type: String,
      default: '11:00 AM'
    },
    cancellation: {
      type: String,
      maxlength: [500, 'Cancellation policy cannot exceed 500 characters']
    },
    petPolicy: {
      type: String,
      enum: ['allowed', 'not-allowed', 'conditional'],
      default: 'not-allowed'
    },
    smokingPolicy: {
      type: String,
      enum: ['allowed', 'not-allowed', 'designated-areas'],
      default: 'not-allowed'
    }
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

// Virtual for primary image
resortSchema.virtual('primaryImage').get(function() {
  const primary = this.images.find(img => img.isPrimary);
  return primary ? primary.url : (this.images.length > 0 ? this.images[0].url : null);
});

// Virtual for starting price
resortSchema.virtual('startingPrice').get(function() {
  if (this.roomTypes && this.roomTypes.length > 0) {
    return Math.min(...this.roomTypes.map(room => room.price));
  }
  return 0;
});

// Index for better query performance
resortSchema.index({ type: 1, isActive: 1 });
resortSchema.index({ isFeatured: 1, isActive: 1 });
resortSchema.index({ 'address.city': 1 });
resortSchema.index({ rating: -1 });

module.exports = mongoose.model('Resort', resortSchema);
