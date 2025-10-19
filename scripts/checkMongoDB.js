const mongoose = require('mongoose');
require('dotenv').config({ path: './config.env' });

const checkMongoDB = async () => {
  try {
    console.log('🔄 Checking MongoDB connection...');
    console.log('📍 Connection URI:', process.env.MONGODB_URI);
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
    });
    
    console.log('✅ MongoDB connection successful');
    
    // Test database ping
    await mongoose.connection.db.admin().ping();
    console.log('✅ Database ping successful');
    
    // Get database info
    const dbName = mongoose.connection.db.databaseName;
    console.log('📋 Database name:', dbName);
    
    // List collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📁 Collections:', collections.map(c => c.name));
    
    // Get collection counts
    for (const collection of collections) {
      try {
        const count = await mongoose.connection.db.collection(collection.name).countDocuments();
        console.log(`   - ${collection.name}: ${count} documents`);
      } catch (err) {
        console.log(`   - ${collection.name}: Error getting count`);
      }
    }
    
    // Get database stats
    const stats = await mongoose.connection.db.stats();
    console.log('📊 Database statistics:');
    console.log(`   - Collections: ${stats.collections}`);
    console.log(`   - Data size: ${(stats.dataSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   - Storage size: ${(stats.storageSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   - Indexes: ${stats.indexes}`);
    
    // Test a simple operation
    const testCollection = mongoose.connection.db.collection('health_check');
    await testCollection.insertOne({ timestamp: new Date(), test: 'MongoDB health check' });
    await testCollection.deleteOne({ test: 'MongoDB health check' });
    console.log('✅ Database read/write test successful');
    
    console.log('🎉 MongoDB is healthy and ready to use');
    
  } catch (error) {
    console.error('❌ MongoDB health check failed:', error.message);
    console.error('💡 Troubleshooting steps:');
    console.error('   1. Check if MongoDB service is running');
    console.error('   2. Verify connection string in config.env');
    console.error('   3. Check MongoDB logs for errors');
    console.error('   4. Ensure MongoDB is accessible on localhost:27017');
    throw error;
  } finally {
    await mongoose.disconnect();
    console.log('✅ Connection closed');
  }
};

// Run health check if called directly
if (require.main === module) {
  checkMongoDB()
    .then(() => {
      console.log('✅ MongoDB health check completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ MongoDB health check failed');
      process.exit(1);
    });
}

module.exports = checkMongoDB;
