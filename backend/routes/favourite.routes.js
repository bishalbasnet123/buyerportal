// routes/favourite.routes.js
const express = require("express");
const router = express.Router();

const {
  getFavourites,
  addFavourite,
  removeFavourite
} = require("../controllers/favourite.controller");

const authMiddleware = require("../middleware/auth.middleware");

router.get("/", authMiddleware, getFavourites);
router.post("/", authMiddleware, addFavourite);
router.delete("/:propertyId", authMiddleware, removeFavourite);

module.exports = router;