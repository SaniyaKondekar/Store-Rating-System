const { User, Store, Rating } = require("../models");
const { Op } = require("sequelize");

// Get user profile
const getUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] },
      include: [{
        model: Store,
        as: "stores",
        attributes: ['id', 'name', 'address', 'email']
      }]
    });

    if (!user) return res.status(404).json({ error: "User not found" });

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update user profile
const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, address } = req.body;

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Validation
    if (name && (name.length < 20 || name.length > 60)) {
      return res.status(400).json({ error: "Name must be between 20-60 characters" });
    }

    if (address && address.length > 400) {
      return res.status(400).json({ error: "Address must not exceed 400 characters" });
    }

    await user.update({ name, address });
    res.json({ message: "Profile updated successfully", user: { id: user.id, name: user.name, email: user.email, address: user.address } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get user's ratings
const getUserRatings = async (req, res) => {
  try {
    const userId = req.user.id;
    const ratings = await Rating.findAll({
      where: { user_id: userId },
      include: [{
        model: Store,
        as: "store",
        attributes: ['id', 'name', 'address']
      }]
    });

    res.json(ratings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all users (admin only)
const getAllUsers = async (req, res) => {
  try {
    const { search, role, sortBy = 'name', sortOrder = 'ASC' } = req.query;
    
    let whereClause = {};
    if (search) {
      whereClause = {
        [Op.or]: [
          { name: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } },
          { address: { [Op.like]: `%${search}%` } }
        ]
      };
    }

    if (role) {
      whereClause.role = role;
    }

    const users = await User.findAll({
      where: whereClause,
      attributes: { exclude: ['password'] },
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get user by ID (admin only)
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: [{
        model: Store,
        as: "stores",
        attributes: ['id', 'name', 'address']
      }]
    });

    if (!user) return res.status(404).json({ error: "User not found" });

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create user (admin only)
const createUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;
    
    // Validation
    if (!name || !email || !password || !address || !role) {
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

    const bcrypt = require("bcrypt");
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ 
      name, 
      email, 
      password: hashedPassword, 
      address, 
      role 
    });
    
    res.json({ message: "User created successfully", user: { id: user.id, name: user.name, email: user.email, role: user.role, address: user.address } });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Update user (admin only)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address, role } = req.body;

    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Validation
    if (name && (name.length < 20 || name.length > 60)) {
      return res.status(400).json({ error: "Name must be between 20-60 characters" });
    }

    if (address && address.length > 400) {
      return res.status(400).json({ error: "Address must not exceed 400 characters" });
    }

    await user.update({ name, email, address, role });
    res.json({ message: "User updated successfully", user: { id: user.id, name: user.name, email: user.email, role: user.role, address: user.address } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete user (admin only)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    
    if (!user) return res.status(404).json({ error: "User not found" });

    await user.destroy();
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
  getUserRatings,
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};
