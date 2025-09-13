const express = require("express");
const userController = require("../controllers/userController");
const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Apply auth middleware to all user routes
router.use(authMiddleware);

// Profile management
router.get("/profile", userController.getUserProfile);
router.put("/profile", userController.updateUserProfile);
router.put("/password", authController.updatePassword);

// User ratings
router.get("/ratings", userController.getUserRatings);

module.exports = router;
