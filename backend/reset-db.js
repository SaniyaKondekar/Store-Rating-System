const { Sequelize } = require("sequelize");

async function resetDatabase() {
  try {
    console.log('🔄 Resetting database...');
    
    // Create connection without specifying database
    const sequelize = new Sequelize("", "appuser", "YourStrongPassword!", {
      host: "localhost",
      dialect: "mysql",
      logging: console.log,
    });

    // Drop and recreate the database
    await sequelize.query('DROP DATABASE IF EXISTS rating_system');
    console.log('✅ Dropped existing database');
    
    await sequelize.query('CREATE DATABASE rating_system');
    console.log('✅ Created fresh database');
    
    await sequelize.close();
    console.log('✅ Database reset completed successfully!');
    
  } catch (error) {
    console.error('❌ Error resetting database:', error.message);
  } finally {
    process.exit(0);
  }
}

resetDatabase();
