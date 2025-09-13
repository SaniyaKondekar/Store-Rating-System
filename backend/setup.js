// Simple setup script to create .env file if it doesn't exist
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, '.env.example');

if (!fs.existsSync(envPath)) {
  const envContent = `JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-${Date.now()}
PORT=5000`;
  
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Created .env file with JWT_SECRET');
} else {
  console.log('✅ .env file already exists');
}

// Check if JWT_SECRET is set
require('dotenv').config();
if (!process.env.JWT_SECRET) {
  console.log('⚠️  JWT_SECRET not found in .env file');
} else {
  console.log('✅ JWT_SECRET is configured');
}
