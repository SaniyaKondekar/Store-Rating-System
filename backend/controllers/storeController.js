const { Store, Rating, User } = require("../models");
const { Op } = require("sequelize");

// Get all stores with average rating
const getAllStores = async (req, res) => {
  try {
    const { search, sortBy = 'name', sortOrder = 'ASC' } = req.query;
    
    let whereClause = {};
    if (search) {
      whereClause = {
        [Op.or]: [
          { name: { [Op.like]: `%${search}%` } },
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

// Get store by ID
const getStoreById = async (req, res) => {
  try {
    const { id } = req.params;
    const store = await Store.findByPk(id, {
      include: [{
        model: Rating,
        as: "ratings",
        include: [{
          model: User,
          as: "user",
          attributes: ['name', 'email']
        }]
      }]
    });

    if (!store) return res.status(404).json({ error: "Store not found" });

    // Calculate average rating
    const avgRating = store.ratings.length > 0 
      ? store.ratings.reduce((sum, rating) => sum + rating.rating, 0) / store.ratings.length 
      : 0;

    res.json({ ...store.toJSON(), avgRating });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create store (admin only)
const createStore = async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;
    
    if (!name || !email || !address) {
      return res.status(400).json({ error: "Name, email, and address are required" });
    }

    // If ownerId is provided, verify the user exists and is a store owner
    if (ownerId) {
      const owner = await User.findByPk(ownerId);
      if (!owner) {
        return res.status(400).json({ error: "Owner not found" });
      }
      if (owner.role !== 'owner') {
        return res.status(400).json({ error: "User must be a store owner" });
      }
    }

    const store = await Store.create({ 
      name, 
      email, 
      address, 
      owner_id: ownerId || null 
    });
    
    // Include owner information in response
    const storeWithOwner = await Store.findByPk(store.id, {
      include: [{
        model: User,
        as: "owner",
        attributes: ['id', 'name', 'email']
      }]
    });
    
    res.json(storeWithOwner);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Update store (admin only)
const updateStore = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address, owner_id } = req.body;

    const store = await Store.findByPk(id);
    if (!store) return res.status(404).json({ error: "Store not found" });

    await store.update({ name, email, address, owner_id });
    res.json(store);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete store (admin only)
const deleteStore = async (req, res) => {
  try {
    const { id } = req.params;
    const store = await Store.findByPk(id);
    
    if (!store) return res.status(404).json({ error: "Store not found" });

    await store.destroy();
    res.json({ message: "Store deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getAllStores,
  getStoreById,
  createStore,
  updateStore,
  deleteStore
};
