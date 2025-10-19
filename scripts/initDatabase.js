const mongoose = require('mongoose');
require('dotenv').config({ path: './config.env' });

// Import models to ensure they're registered
const Booking = require('../models/Booking');
const Contact = require('../models/Contact');
const Activity = require('../models/Activity');
const Resort = require('../models/Resort');
const Blog = require('../models/Blog');
const Testimonial = require('../models/Testimonial');
const Newsletter = require('../models/Newsletter');
const Admin = require('../models/Admin');

const initDatabase = async () => {
  try {
    console.log('🔄 Initializing database...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
    });
    
    console.log('✅ Connected to MongoDB');
    
    // Test database connection
    await mongoose.connection.db.admin().ping();
    console.log('✅ Database ping successful');
    
    // List existing collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📋 Existing collections:', collections.map(c => c.name));
    
    // Create indexes for better performance (with error handling)
    console.log('🔄 Creating indexes...');
    
    const models = [
      { name: 'Booking', model: Booking },
      { name: 'Contact', model: Contact },
      { name: 'Activity', model: Activity },
      { name: 'Resort', model: Resort },
      { name: 'Blog', model: Blog },
      { name: 'Testimonial', model: Testimonial },
      { name: 'Newsletter', model: Newsletter },
      { name: 'Admin', model: Admin }
    ];
    
    for (const { name, model } of models) {
      try {
        await model.createIndexes();
        console.log(`✅ ${name} indexes created`);
      } catch (error) {
        if (error.code === 86) { // IndexKeySpecsConflict
          console.log(`⚠️  ${name} indexes already exist (skipping)`);
        } else {
          console.error(`❌ Error creating ${name} indexes:`, error.message);
        }
      }
    }
    
    // Get database stats
    const stats = await mongoose.connection.db.stats();
    console.log('📊 Database stats:', {
      collections: stats.collections,
      dataSize: `${(stats.dataSize / 1024 / 1024).toFixed(2)} MB`,
      storageSize: `${(stats.storageSize / 1024 / 1024).toFixed(2)} MB`,
      indexes: stats.indexes
    });
    
    console.log('✅ Database initialization completed successfully');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  } finally {
    await mongoose.disconnect();
    console.log('✅ Database connection closed');
  }
};

// Run initialization if called directly
if (require.main === module) {
  initDatabase()
    .then(() => {
      console.log('🎉 Database setup completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Database setup failed:', error);
      process.exit(1);
    });
}

module.exports = initDatabase;
