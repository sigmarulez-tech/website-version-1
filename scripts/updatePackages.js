const mongoose = require('mongoose');
require('dotenv').config({ path: './config.env' });

// Import models
const Activity = require('../models/Activity');
const Resort = require('../models/Resort');

const updatePackages = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Define new package details
    const packageDetails = [
      {
        name: 'Aditya Homestay',
        slug: 'aditya-homestay',
        price: 2000,
        activities: ['Boating', 'Kayaking', 'Zipline', 'Rafting', 'River Swimming'],
        description: 'Experience the beauty of Dandeli with Aditya Homestay package including exciting water activities.',
        duration: '2 days / 1 night',
        maxPeople: 20,
        includes: ['Accommodation', 'All meals', 'Activity equipment', 'Guide services']
      },
      {
        name: 'Green Valley',
        slug: 'green-valley',
        price: 2200,
        activities: ['Boating', 'Kayaking', 'Zipline', 'Rafting', 'River Swimming'],
        description: 'Explore the lush green valleys of Dandeli with our premium Green Valley package.',
        duration: '2 days / 1 night',
        maxPeople: 25,
        includes: ['Premium accommodation', 'All meals', 'Activity equipment', 'Expert guide', 'Transportation']
      },
      {
        name: 'Panther',
        slug: 'panther',
        price: 2200,
        activities: ['Boating', 'Kayaking', 'Zipline', 'Rafting', 'River Swimming'],
        description: 'Wild adventure awaits with our Panther package featuring thrilling water sports.',
        duration: '2 days / 1 night',
        maxPeople: 30,
        includes: ['Wildlife-themed accommodation', 'All meals', 'Activity equipment', 'Wildlife guide', 'Safari tour']
      },
      {
        name: 'Into The Forest',
        slug: 'into-the-forest',
        price: 2000,
        activities: ['Boating', 'Kayaking', 'Zipline', 'Rafting', 'River Swimming'],
        description: 'Immerse yourself in nature with our forest adventure package.',
        duration: '2 days / 1 night',
        maxPeople: 20,
        includes: ['Forest accommodation', 'All meals', 'Activity equipment', 'Nature guide', 'Forest walk']
      },
      {
        name: '9 Coins Resort',
        slug: '9-coins-resort',
        price: 2000,
        activities: ['Boating', 'Kayaking', 'Zipline', 'Rafting', 'River Swimming'],
        description: 'Luxury meets adventure at 9 Coins Resort with comprehensive activity package.',
        duration: '2 days / 1 night',
        maxPeople: 40,
        includes: ['Resort accommodation', 'All meals', 'Activity equipment', 'Professional guide', 'Resort amenities']
      }
    ];

    console.log('🔄 Updating package details...');

    // Update or create activities
    for (const packageDetail of packageDetails) {
      console.log(`\n📦 Processing ${packageDetail.name}...`);

      // Update resort information
      const resort = await Resort.findOneAndUpdate(
        { name: { $regex: new RegExp(packageDetail.name, 'i') } },
        {
          name: packageDetail.name,
          description: packageDetail.description,
          type: packageDetail.name.toLowerCase().includes('resort') ? 'resort' : 'homestay',
          isActive: true,
          updatedAt: new Date()
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      console.log(`✅ Resort updated: ${resort.name}`);

      // Update activities for this package
      for (const activityName of packageDetail.activities) {
        const activity = await Activity.findOneAndUpdate(
          { 
            name: { $regex: new RegExp(activityName, 'i') },
            resort: resort._id 
          },
          {
            name: activityName,
            resort: resort._id,
            price: 0, // Included in package price
            description: `${activityName} activity included in ${packageDetail.name} package`,
            duration: '2-3 hours',
            difficulty: 'Beginner to Intermediate',
            isActive: true,
            updatedAt: new Date()
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        console.log(`  ✅ Activity updated: ${activity.name}`);
      }
    }

    // Get updated counts
    const resortCount = await Resort.countDocuments();
    const activityCount = await Activity.countDocuments();

    console.log('\n📊 Update Summary:');
    console.log(`✅ Resorts updated: ${resortCount}`);
    console.log(`✅ Activities updated: ${activityCount}`);

    // Verify data integrity
    console.log('\n🔍 Verifying data integrity...');
    const resorts = await Resort.find({ isActive: true }).populate('activities');
    
    for (const resort of resorts) {
      console.log(`\n🏨 ${resort.name} (₹${resort.price})`);
      console.log(`   Activities: ${resort.activities?.length || 0} activities`);
      console.log(`   Max People: ${resort.maxPeople}`);
      console.log(`   Duration: ${resort.duration}`);
    }

    console.log('\n✅ Package update completed successfully!');

  } catch (error) {
    console.error('❌ Package update failed:', error);
    throw error;
  } finally {
    await mongoose.disconnect();
    console.log('✅ Database connection closed');
  }
};

// Run update if called directly
if (require.main === module) {
  updatePackages()
    .then(() => {
      console.log('🎉 Package update completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Package update failed:', error);
      process.exit(1);
    });
}

module.exports = updatePackages;
