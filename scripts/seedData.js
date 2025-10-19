const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: './config.env' });

// Import models
const Admin = require('../models/Admin');
const Activity = require('../models/Activity');
const Resort = require('../models/Resort');
const Blog = require('../models/Blog');
const Testimonial = require('../models/Testimonial');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const seedData = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await Admin.deleteMany({});
    await Activity.deleteMany({});
    await Resort.deleteMany({});
    await Blog.deleteMany({});
    await Testimonial.deleteMany({});

    console.log('🗑️  Cleared existing data');

    // Create super admin
    const superAdmin = await Admin.create({
      username: 'superadmin',
      email: 'admin@dandeliadventures.com',
      password: 'admin123456',
      firstName: 'Super',
      lastName: 'Admin',
      role: 'super-admin',
      permissions: {
        bookings: { view: true, create: true, edit: true, delete: true },
        content: { view: true, create: true, edit: true, delete: true },
        users: { view: true, create: true, edit: true, delete: true },
        settings: { view: true, edit: true }
      }
    });

    console.log('👤 Created super admin:', superAdmin.email);

    // Create activities
    const activities = await Activity.create([
      {
        name: 'Water Zorbing',
        description: 'Experience the thrill of water zorbing in the pristine waters of Dandeli. This exciting water sport combines adventure with fun as you roll inside a giant transparent ball.',
        shortDescription: 'Roll in a giant transparent ball on water',
        price: 1499,
        originalPrice: 1999,
        duration: '2-hours',
        category: 'water-sports',
        difficulty: 'beginner',
        minAge: 8,
        maxParticipants: 10,
        images: [
          {
            url: '/img/w1.jpg',
            alt: 'Water Zorbing',
            isPrimary: true
          }
        ],
        included: ['Safety equipment', 'Professional guide', 'Refreshments'],
        excluded: ['Transportation', 'Personal items'],
        requirements: ['Swimming ability', 'Comfortable clothing'],
        safetyNotes: ['Life jackets provided', 'Professional supervision'],
        isFeatured: true,
        sortOrder: 1
      },
      {
        name: 'River Rafting',
        description: 'Navigate through the exciting rapids of the Kali River with our expert guides. Experience the perfect blend of adventure and natural beauty.',
        shortDescription: 'Navigate exciting rapids on Kali River',
        price: 1499,
        originalPrice: 1799,
        duration: '3-hours',
        category: 'water-sports',
        difficulty: 'intermediate',
        minAge: 12,
        maxParticipants: 8,
        images: [
          {
            url: '/img/w3.jpeg',
            alt: 'River Rafting',
            isPrimary: true
          }
        ],
        included: ['Rafting equipment', 'Safety gear', 'Professional guide'],
        excluded: ['Transportation', 'Personal items'],
        requirements: ['Basic fitness', 'Comfortable with water'],
        safetyNotes: ['Safety briefing mandatory', 'Professional guides'],
        isFeatured: true,
        sortOrder: 2
      },
      {
        name: 'Boating',
        description: 'Enjoy a peaceful boat ride on the calm waters of Dandeli. Perfect for nature lovers and those seeking a relaxing experience.',
        shortDescription: 'Peaceful boat ride on calm waters',
        price: 1499,
        originalPrice: 1699,
        duration: '1-hour',
        category: 'water-sports',
        difficulty: 'beginner',
        minAge: 5,
        maxParticipants: 15,
        images: [
          {
            url: '/img/w2.png',
            alt: 'Boating',
            isPrimary: true
          }
        ],
        included: ['Boat ride', 'Life jackets', 'Guide'],
        excluded: ['Transportation', 'Personal items'],
        requirements: ['No special requirements'],
        safetyNotes: ['Life jackets mandatory', 'Professional boatman'],
        isFeatured: false,
        sortOrder: 3
      },
      {
        name: 'Jungle Safari',
        description: 'Explore the rich biodiversity of Dandeli Wildlife Sanctuary. Spot various species of birds, animals, and experience the wilderness.',
        shortDescription: 'Explore wildlife sanctuary',
        price: 1499,
        originalPrice: 1899,
        duration: '4-hours',
        category: 'wildlife',
        difficulty: 'beginner',
        minAge: 6,
        maxParticipants: 12,
        images: [
          {
            url: '/img/w5.jpg',
            alt: 'Jungle Safari',
            isPrimary: true
          }
        ],
        included: ['Safari vehicle', 'Expert guide', 'Binoculars'],
        excluded: ['Transportation', 'Personal items'],
        requirements: ['Comfortable clothing', 'Closed shoes'],
        safetyNotes: ['Stay in vehicle', 'Follow guide instructions'],
        isFeatured: true,
        sortOrder: 4
      },
      {
        name: 'Bird Watching',
        description: 'Discover the diverse bird species in Dandeli. Perfect for nature enthusiasts and photography lovers.',
        shortDescription: 'Discover diverse bird species',
        price: 1499,
        originalPrice: 1599,
        duration: '3-hours',
        category: 'wildlife',
        difficulty: 'beginner',
        minAge: 8,
        maxParticipants: 10,
        images: [
          {
            url: '/img/w6.png',
            alt: 'Bird Watching',
            isPrimary: true
          }
        ],
        included: ['Expert guide', 'Binoculars', 'Bird guide book'],
        excluded: ['Transportation', 'Personal items'],
        requirements: ['Quiet behavior', 'Comfortable walking'],
        safetyNotes: ['Stay on designated paths', 'Respect wildlife'],
        isFeatured: false,
        sortOrder: 5
      },
      {
        name: 'Elephant Safari',
        description: 'Experience the majestic elephants up close in their natural habitat. A unique opportunity to learn about these gentle giants.',
        shortDescription: 'Experience elephants up close',
        price: 1499,
        originalPrice: 1999,
        duration: '2-hours',
        category: 'wildlife',
        difficulty: 'beginner',
        minAge: 6,
        maxParticipants: 6,
        images: [
          {
            url: '/img/w7.jpg',
            alt: 'Elephant Safari',
            isPrimary: true
          }
        ],
        included: ['Elephant ride', 'Mahout', 'Safety equipment'],
        excluded: ['Transportation', 'Personal items'],
        requirements: ['No special requirements'],
        safetyNotes: ['Follow mahout instructions', 'Stay seated'],
        isFeatured: true,
        sortOrder: 6
      }
    ]);

    console.log('🏊 Created activities:', activities.length);

    // Create resorts
    const resorts = await Resort.create([
      {
        name: 'Dandeli Adventure Resort',
        description: 'Experience luxury in the heart of nature at our premium adventure resort. Perfect for families and adventure enthusiasts.',
        shortDescription: 'Premium adventure resort in nature',
        type: 'resort',
        starRating: 4,
        address: {
          street: 'Kulgi Road',
          city: 'Dandeli',
          state: 'Karnataka',
          pincode: '581325'
        },
        contact: {
          phone: '8904704234',
          email: 'info@dandeliadventures.com'
        },
        amenities: [
          { name: 'Swimming Pool', icon: 'fa-swimming-pool' },
          { name: 'Restaurant', icon: 'fa-utensils' },
          { name: 'WiFi', icon: 'fa-wifi' },
          { name: 'Parking', icon: 'fa-parking' }
        ],
        roomTypes: [
          {
            name: 'Deluxe Room',
            description: 'Comfortable room with modern amenities',
            price: 1299,
            originalPrice: 1599,
            capacity: { adults: 2, children: 2 },
            features: ['AC', 'TV', 'Attached Bathroom'],
            images: [{ url: '/img/roo.jpg', alt: 'Deluxe Room' }]
          }
        ],
        images: [
          {
            url: '/img/hom.jpg',
            alt: 'Dandeli Adventure Resort',
            isPrimary: true
          }
        ],
        isFeatured: true,
        sortOrder: 1
      },
      {
        name: 'Riverside Homestay',
        description: 'Experience authentic local hospitality in our riverside homestay. Perfect for those seeking a cultural experience.',
        shortDescription: 'Authentic riverside homestay',
        type: 'homestay',
        starRating: 3,
        address: {
          street: 'River View Road',
          city: 'Dandeli',
          state: 'Karnataka',
          pincode: '581325'
        },
        contact: {
          phone: '8277385225',
          email: 'homestay@dandeliadventures.com'
        },
        amenities: [
          { name: 'Home-cooked Meals', icon: 'fa-home' },
          { name: 'Garden', icon: 'fa-seedling' },
          { name: 'River View', icon: 'fa-water' }
        ],
        roomTypes: [
          {
            name: 'Family Room',
            description: 'Spacious room perfect for families',
            price: 1299,
            originalPrice: 1499,
            capacity: { adults: 4, children: 2 },
            features: ['Fan', 'Attached Bathroom', 'Balcony'],
            images: [{ url: '/img/res.jpg', alt: 'Family Room' }]
          }
        ],
        images: [
          {
            url: '/img/res.jpg',
            alt: 'Riverside Homestay',
            isPrimary: true
          }
        ],
        isFeatured: false,
        sortOrder: 2
      }
    ]);

    console.log('🏨 Created resorts:', resorts.length);

    // Create blog posts
    const blogs = await Blog.create([
      {
        title: 'Five Reasons to Stay at Dandeli\'s Best Resort',
        slug: 'five-reasons-stay-dandeli-best-resort',
        excerpt: 'Discover why Dandeli Adventure Resort is the perfect choice for your next adventure getaway.',
        content: 'Dandeli Adventure Resort offers the perfect blend of luxury and adventure. With its prime location, world-class amenities, and exciting activities, it\'s the ideal destination for nature lovers and adventure enthusiasts alike.',
        author: {
          name: 'Dandeli Adventures',
          email: 'blog@dandeliadventures.com'
        },
        featuredImage: {
          url: '/img/a8.jpg',
          alt: 'Dandeli Resort'
        },
        categories: ['travel', 'adventure'],
        tags: ['resort', 'adventure', 'dandeli'],
        status: 'published',
        isFeatured: true
      },
      {
        title: 'Top Water Activities in Dandeli',
        slug: 'top-water-activities-dandeli',
        excerpt: 'Explore the most exciting water activities that make Dandeli a paradise for adventure seekers.',
        content: 'From thrilling river rafting to peaceful boating, Dandeli offers a wide range of water activities for all skill levels. Experience the perfect blend of adventure and natural beauty.',
        author: {
          name: 'Adventure Guide',
          email: 'guide@dandeliadventures.com'
        },
        featuredImage: {
          url: '/img/a5.jpg',
          alt: 'Water Activities'
        },
        categories: ['adventure', 'water-sports'],
        tags: ['rafting', 'boating', 'adventure'],
        status: 'published',
        isFeatured: true
      }
    ]);

    console.log('📝 Created blog posts:', blogs.length);

    // Create testimonials
    const testimonials = await Testimonial.create([
      {
        name: 'Rahul Sharma',
        email: 'rahul@gmail.com',
        rating: 5,
        title: 'Amazing Adventure Experience',
        content: 'Had an incredible time at Dandeli Adventures! The water zorbing was thrilling and the resort was comfortable. Highly recommend!',
        location: 'Mumbai',
        experience: 'water-activities',
        isVerified: true,
        isFeatured: true
      },
      {
        name: 'Priya Patel',
        email: 'priya@gmail.com',
        rating: 5,
        title: 'Perfect Family Getaway',
        content: 'Perfect destination for our family vacation. The jungle safari was educational and the resort staff was very friendly.',
        location: 'Bangalore',
        experience: 'jungle-safari',
        isVerified: true,
        isFeatured: true
      },
      {
        name: 'Amit Kumar',
        email: 'amit@gmail.com',
        rating: 4,
        title: 'Great Value for Money',
        content: 'Excellent value for money. The activities were well-organized and the accommodation was clean and comfortable.',
        location: 'Delhi',
        experience: 'resort-stay',
        isVerified: true,
        isFeatured: false
      }
    ]);

    console.log('⭐ Created testimonials:', testimonials.length);

    console.log('✅ Database seeding completed successfully!');
    console.log('\n📋 Summary:');
    console.log(`- Super Admin: ${superAdmin.email}`);
    console.log(`- Activities: ${activities.length}`);
    console.log(`- Resorts: ${resorts.length}`);
    console.log(`- Blog Posts: ${blogs.length}`);
    console.log(`- Testimonials: ${testimonials.length}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seeding
seedData();
