// controllers/favourite.controller.js
const { getDB } = require("../config/db");

exports.getFavourites = async (req, res) => {
  try {
    const db = getDB();
    const [rows] = await db.execute(
      "SELECT property_id FROM favourites WHERE user_id = ?",
      [req.user.id]
    );

    const favouriteIds = rows.map(row => row.property_id);
    res.json(favouriteIds);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.addFavourite = async (req, res) => {
  try {
    const { propertyId } = req.body;
    if (!propertyId) {
      return res.status(400).json({ message: "propertyId is required" });
    }

    const db = getDB();

    await db.execute(
      "INSERT INTO favourites (user_id, property_id) VALUES (?, ?)",
      [req.user.id, propertyId]
    );

    res.status(201).json({ message: "Added to favourites" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ message: "Property already in favourites" });
    }
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.removeFavourite = async (req, res) => {
  try {
    const { propertyId } = req.params;

    const db = getDB();
    const [result] = await db.execute(
      "DELETE FROM favourites WHERE user_id = ? AND property_id = ?",
      [req.user.id, propertyId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Favourite not found" });
    }

    res.json({ message: "Removed from favourites" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};