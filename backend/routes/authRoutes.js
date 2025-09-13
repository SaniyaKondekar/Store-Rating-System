const express = require("express");
const authController = require("../controllers/authController");

const router = express.Router();

// Register (for normal users)
router.post("/register", authController.register);

// Signup (for admin to create users)
router.post("/signup", authController.register);

// Login
router.post("/login", authController.login);

module.exports = router;
