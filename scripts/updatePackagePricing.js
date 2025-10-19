const mongoose = require('mongoose');
require('dotenv').config({ path: './config.env' });

const updatePackagePricing = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Define new package pricing
    const packagePricing = {
      'aditya-homestay': 2000,
      'green-valley': 2200,
      'panther': 2200,
      'into-the-forest': 2000,
      '9-coins-resort': 2000,
      // Legacy package support
      'adventure': 2000,
      'relaxation': 2200,
      'family': 2000,
      'luxury': 2200
    };

    console.log('📦 Package Pricing Configuration:');
    Object.entries(packagePricing).forEach(([packageType, price]) => {
      console.log(`   ${packageType}: ₹${price}/person`);
    });

    // Create a configuration collection to store package pricing
    const configSchema = new mongoose.Schema({
      key: String,
      value: mongoose.Schema.Types.Mixed,
      updatedAt: { type: Date, default: Date.now }
    });

    const Config = mongoose.model('Config', configSchema);

    // Store package pricing configuration
    await Config.findOneAndUpdate(
      { key: 'packagePricing' },
      { 
        key: 'packagePricing', 
        value: packagePricing,
        updatedAt: new Date()
      },
      { upsert: true, new: true }
    );

    console.log('✅ Package pricing configuration saved to database');

    // Verify the configuration was saved
    const savedConfig = await Config.findOne({ key: 'packagePricing' });
    if (savedConfig) {
      console.log('✅ Configuration verification successful');
      console.log('📊 Saved package pricing:', savedConfig.value);
    }

    // Get current booking count to verify system is working
    const Booking = require('../models/Booking');
    const bookingCount = await Booking.countDocuments();
    console.log(`📈 Current bookings in database: ${bookingCount}`);

    console.log('\n✅ Package pricing update completed successfully!');
    console.log('🎯 System is ready with new package options:');
    console.log('   • Aditya Homestay - ₹2,000/person');
    console.log('   • Green Valley - ₹2,200/person');
    console.log('   • Panther - ₹2,200/person');
    console.log('   • Into The Forest - ₹2,000/person');
    console.log('   • 9 Coins Resort - ₹2,000/person');
    console.log('   • All packages include: Boating, Kayaking, Zipline, Rafting, River Swimming');

  } catch (error) {
    console.error('❌ Package pricing update failed:', error);
    throw error;
  } finally {
    await mongoose.disconnect();
    console.log('✅ Database connection closed');
  }
};

// Run update if called directly
if (require.main === module) {
  updatePackagePricing()
    .then(() => {
      console.log('🎉 Package pricing update completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Package pricing update failed:', error);
      process.exit(1);
    });
}

module.exports = updatePackagePricing;
