const express = require("express");
const storeController = require("../controllers/storeController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Get all stores with avg rating
router.get("/", authMiddleware, storeController.getAllStores);

// Get store by ID
router.get("/:id", authMiddleware, storeController.getStoreById);

// Add a store (admin only)
router.post("/", authMiddleware, storeController.createStore);

// Update store (admin only)
router.put("/:id", authMiddleware, storeController.updateStore);

// Delete store (admin only)
router.delete("/:id", authMiddleware, storeController.deleteStore);

module.exports = router;
