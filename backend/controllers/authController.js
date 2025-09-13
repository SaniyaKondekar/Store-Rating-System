const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { User } = require("../models");

// Register user
const register = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;
    
    // Validation
    if (!name || !email || !password || !address) {
      return res.status(400).json({ error: "All fields are required" });
    }
    
    if (name.length < 20 || name.length > 60) {
      return res.status(400).json({ error: "Name must be between 20-60 characters" });
    }
    
    if (address.length > 400) {
      return res.status(400).json({ error: "Address must not exceed 400 characters" });
    }
    
    if (password.length < 8 || password.length > 16) {
      return res.status(400).json({ error: "Password must be 8-16 characters" });
    }
    
    if (!/[A-Z]/.test(password)) {
      return res.status(400).json({ error: "Password must include at least one uppercase letter" });
    }
    
    if (!/[!@#$%^&*(),.?\":{}|<>]/.test(password)) {
      return res.status(400).json({ error: "Password must include at least one special character" });
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: "User already exists with this email" });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ 
      name, 
      email, 
      password: hashedPassword, 
      address, 
      role: role || 'user' // Use provided role or default to 'user'
    });
    
    res.json({ message: "User registered successfully", user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Login user
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });

    if (!user) return res.status(404).json({ error: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid password" });

    const jwtSecret = process.env.JWT_SECRET || 'fallback-secret-key';
    const token = jwt.sign({ id: user.id, role: user.role }, jwtSecret, { expiresIn: "1h" });

    res.json({ 
      token, 
      user: { 
        id: user.id, 
        name: user.name, 
        email: user.email, 
        role: user.role,
        address: user.address 
      } 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update password
const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ error: "Current password is incorrect" });

    // Validate new password
    if (newPassword.length < 8 || newPassword.length > 16) {
      return res.status(400).json({ error: "Password must be 8-16 characters" });
    }
    
    if (!/[A-Z]/.test(newPassword)) {
      return res.status(400).json({ error: "Password must include at least one uppercase letter" });
    }
    
    if (!/[!@#$%^&*(),.?\":{}|<>]/.test(newPassword)) {
      return res.status(400).json({ error: "Password must include at least one special character" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await user.update({ password: hashedPassword });

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { register, login, updatePassword };
