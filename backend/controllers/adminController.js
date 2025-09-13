const { User, Store, Rating } = require("../models");
const { Op } = require("sequelize");

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalStores = await Store.count();
    const totalRatings = await Rating.count();
    
    // Get users by role
    const usersByRole = await User.findAll({
      attributes: [
        'role',
        [User.sequelize.fn('COUNT', User.sequelize.col('id')), 'count']
      ],
      group: ['role']
    });

    // Get recent ratings
    const recentRatings = await Rating.findAll({
      limit: 10,
      order: [['created_at', 'DESC']],
      include: [
        {
          model: User,
          as: "user",
          attributes: ['name', 'email']
        },
        {
          model: Store,
          as: "store",
          attributes: ['name', 'address']
        }
      ]
    });

    res.json({
      totalUsers,
      totalStores,
      totalRatings,
      usersByRole,
      recentRatings
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all stores with filters and sorting
const getAllStoresAdmin = async (req, res) => {
  try {
    const { search, sortBy = 'name', sortOrder = 'ASC' } = req.query;
    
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

    const stores = await Store.findAll({
      where: whereClause,
      include: [{
        model: Rating,
        as: "ratings",
        attributes: []
      }, {
        model: User,
        as: "owner",
        attributes: ['name', 'email']
      }],
      attributes: {
        include: [
          [Store.sequelize.fn("AVG", Store.sequelize.col("ratings.rating")), "avgRating"],
          [Store.sequelize.fn("COUNT", Store.sequelize.col("ratings.id")), "totalRatings"]
        ]
      },
      group: ["Store.id"],
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json(stores);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all users with filters and sorting
const getAllUsersAdmin = async (req, res) => {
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
      include: [{
        model: Store,
        as: "stores",
        attributes: ['id', 'name', 'address']
      }],
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all ratings with filters and sorting
const getAllRatingsAdmin = async (req, res) => {
  try {
    const { search, sortBy = 'created_at', sortOrder = 'DESC' } = req.query;
    
    let whereClause = {};
    if (search) {
      whereClause = {
        [Op.or]: [
          { '$user.name$': { [Op.like]: `%${search}%` } },
          { '$store.name$': { [Op.like]: `%${search}%` } }
        ]
      };
    }

    const ratings = await Rating.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: "user",
          attributes: ['id', 'name', 'email', 'role']
        },
        {
          model: Store,
          as: "store",
          attributes: ['id', 'name', 'address']
        }
      ],
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json(ratings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getDashboardStats,
  getAllStoresAdmin,
  getAllUsersAdmin,
  getAllRatingsAdmin
};
