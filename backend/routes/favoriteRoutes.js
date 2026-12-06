const express = require("express");
const router = express.Router();
const FavoriteController = require("../controllers/favoriteController");

router.get("/", FavoriteController.getFavorites);
router.post("/toggle", FavoriteController.toggleFavorite);
router.delete("/:menuItemId", FavoriteController.removeFavorite);

module.exports = router;
