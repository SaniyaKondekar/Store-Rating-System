const express = require("express");
const { Rating, Store, User } = require("../models");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * @route POST /api/ratings
 * @desc Submit or update rating for a store
 */
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { store_id, rating } = req.body;
    const user_id = req.user.id; // from JWT

    if (!store_id || !rating) {
      return res.status(400).json({ error: "store_id and rating are required" });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Rating must be between 1 and 5" });
    }

    // Check if rating exists
    let userRating = await Rating.findOne({ where: { user_id, store_id } });

    if (userRating) {
      // Update existing rating
      userRating.rating = rating;
      await userRating.save();
      return res.json({ message: "Rating updated", rating: userRating });
    } else {
      // Create new rating
      const newRating = await Rating.create({ user_id, store_id, rating });
      return res.json({ message: "Rating submitted", rating: newRating });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @route GET /api/ratings/store/:storeId
 * @desc Get all ratings for a store
 */
router.get("/store/:storeId", authMiddleware, async (req, res) => {
  try {
    const storeId = req.params.storeId;

    const ratings = await Rating.findAll({
      where: { store_id: storeId },
      include: [
        { model: Store, as: "store", attributes: ["name", "address"] },
        { model: User, as: "user", attributes: ["name", "email"] }
      ]
    });

    res.json(ratings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @route GET /api/ratings/mine/:storeId
 * @desc Get logged-in user's rating for a specific store
 */
router.get("/mine/:storeId", authMiddleware, async (req, res) => {
  try {
    const { storeId } = req.params;
    const user_id = req.user.id;

    const rating = await Rating.findOne({
      where: { store_id: storeId, user_id }
    });

    if (!rating) {
      return res.status(404).json({ message: "You have not rated this store yet" });
    }

    res.json(rating);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
