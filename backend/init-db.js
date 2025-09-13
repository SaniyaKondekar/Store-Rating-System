const User = require('./models/User');
const Store = require('./models/Store');
const Rating = require('./models/Rating');
const bcrypt = require('bcrypt');
const sequelize = require('./config/db');

async function initializeDatabase() {
  try {
    console.log('🔄 Initializing database...');

    // Sync all models to create tables
    await sequelize.sync({ force: true });
    console.log('✅ Database tables created successfully');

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

    // Create only 1 store for the owner
    const store = await Store.create({
      name: 'TechMart Electronics',
      email: 'info@techmart.com',
      address: '789 Tech Street, Silicon Valley, CA 94000',
      owner_id: owner.id
    });

    console.log('✅ Created 1 store for the owner');

    console.log('\n🎉 Database initialization completed successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('Admin: admin@storeapp.com / Admin123!');
    console.log('Owner: owner@storeapp.com / Owner123!');
    console.log('\n📊 Database Status:');
    console.log('- 1 Admin user');
    console.log('- 1 Store Owner user');
    console.log('- 0 Regular users');
    console.log('- 1 Store');

  } catch (error) {
    console.error('❌ Error during database initialization:', error);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
}

initializeDatabase();
