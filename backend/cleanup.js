const User = require('./models/User');
const Store = require('./models/Store');
const Rating = require('./models/Rating');
const bcrypt = require('bcrypt');

async function cleanupDatabase() {
  try {
    console.log('🧹 Starting database cleanup...');

    // Clear all existing data
    await Rating.destroy({ where: {} });
    await Store.destroy({ where: {} });
    await User.destroy({ where: {} });

    console.log('✅ Cleared all existing data');

    // Create admin user
    const adminPassword = await bcrypt.hash('Admin123!', 10);
    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@storeapp.com',
      password: adminPassword,
      address: '123 Admin Street, Admin City, AC 12345',
      role: 'admin'
    });

    // Create store owner
    const ownerPassword = await bcrypt.hash('Owner123!', 10);
    const owner = await User.create({
      name: 'Store Owner',
      email: 'owner@storeapp.com',
      password: ownerPassword,
      address: '456 Owner Avenue, Owner City, OC 67890',
      role: 'owner'
    });

    console.log('✅ Created admin and owner users');

    // Create two stores for the owner
    const store1 = await Store.create({
      name: 'TechMart Electronics',
      email: 'info@techmart.com',
      address: '789 Tech Street, Silicon Valley, CA 94000',
      owner_id: owner.id
    });

    const store2 = await Store.create({
      name: 'Fashion Forward Boutique',
      email: 'hello@fashionforward.com',
      address: '321 Fashion Avenue, New York, NY 10001',
      owner_id: owner.id
    });

    console.log('✅ Created two stores for the owner');

    // Create some sample ratings for demonstration
    const sampleUsers = [
      {
        name: 'John Smith',
        email: 'john.smith@email.com',
        address: '100 Customer Lane, Customer City, CC 11111'
      },
      {
        name: 'Sarah Johnson',
        email: 'sarah.johnson@email.com',
        address: '200 Customer Street, Customer City, CC 22222'
      },
      {
        name: 'Mike Wilson',
        email: 'mike.wilson@email.com',
        address: '300 Customer Road, Customer City, CC 33333'
      }
    ];

    for (const userData of sampleUsers) {
      const userPassword = await bcrypt.hash('User123!', 10);
      const user = await User.create({
        ...userData,
        password: userPassword,
        role: 'user'
      });

      // Add some ratings for each store
      await Rating.create({
        user_id: user.id,
        store_id: store1.id,
        rating: Math.floor(Math.random() * 5) + 1
      });

      await Rating.create({
        user_id: user.id,
        store_id: store2.id,
        rating: Math.floor(Math.random() * 5) + 1
      });
    }

    console.log('✅ Created sample users and ratings');

    console.log('\n🎉 Database cleanup completed successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('Admin: admin@storeapp.com / Admin123!');
    console.log('Owner: owner@storeapp.com / Owner123!');
    console.log('Users: john.smith@email.com, sarah.johnson@email.com, mike.wilson@email.com / User123!');

  } catch (error) {
    console.error('❌ Error during cleanup:', error);
  } finally {
    process.exit(0);
  }
}

cleanupDatabase();
