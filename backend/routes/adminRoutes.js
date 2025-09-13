const express = require("express");
const adminController = require("../controllers/adminController");
const userController = require("../controllers/userController");
const storeController = require("../controllers/storeController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Apply auth middleware to all admin routes
router.use(authMiddleware);

// Check if user is admin
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied. Admin role required.' });
  }
  next();
};

// Dashboard
router.get("/dashboard", adminOnly, adminController.getDashboardStats);

// Store management
router.get("/stores", adminOnly, adminController.getAllStoresAdmin);
router.post("/stores", adminOnly, storeController.createStore);
router.put("/stores/:id", adminOnly, storeController.updateStore);
router.delete("/stores/:id", adminOnly, storeController.deleteStore);

// User management
router.get("/users", adminOnly, adminController.getAllUsersAdmin);
router.get("/users/:id", adminOnly, userController.getUserById);
router.post("/users", adminOnly, userController.createUser);
router.put("/users/:id", adminOnly, userController.updateUser);
router.delete("/users/:id", adminOnly, userController.deleteUser);

// Rating management
router.get("/ratings", adminOnly, adminController.getAllRatingsAdmin);

module.exports = router;
