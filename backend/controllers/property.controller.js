// controllers/property.controller.js
const { getDB } = require("../config/db");
const path = require("path");
const fs = require("fs");

// ─── GET ALL PROPERTIES ────────────────────────────────────────────────────────
const getAllProperties = async (req, res) => {
  try {
    const db = getDB();
    const [rows] = await db.execute("SELECT * FROM properties ORDER BY created_at DESC");
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ─── GET SINGLE PROPERTY (with all images) ────────────────────────────────────
const getSingleProperty = async (req, res) => {
  try {
    const db = getDB();

    const [rows] = await db.execute(
      "SELECT * FROM properties WHERE id = ?",
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: "Property not found" });

    // Fetch additional images
    const [images] = await db.execute(
      "SELECT id, image_url, sort_order FROM property_images WHERE property_id = ? ORDER BY sort_order ASC",
      [req.params.id]
    );

    res.json({ ...rows[0], images });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ─── CREATE PROPERTY ──────────────────────────────────────────────────────────
const createProperty = async (req, res) => {
  try {
    const db = getDB();
    const { title, price, address, description, bedrooms, bathrooms, area_sqft } = req.body;

    if (!title || !price || !address) {
      return res.status(400).json({ message: "title, price and address are required" });
    }

    // Primary image — file uploaded as field "primary_image"
    let primaryImageUrl = null;
    if (req.files?.primary_image?.[0]) {
      primaryImageUrl = `/uploads/${req.files.primary_image[0].filename}`;
    }

    const [result] = await db.execute(
      `INSERT INTO properties (title, price, address, description, image_url, bedrooms, bathrooms, area_sqft)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, price, address, description || null, primaryImageUrl, bedrooms || 0, bathrooms || 0, area_sqft || 0]
    );

    const propertyId = result.insertId;

    // Additional images — files uploaded as field "gallery_images"
    if (req.files?.gallery_images?.length) {
      const galleryValues = req.files.gallery_images.map((file, i) => [
        propertyId,
        `/uploads/${file.filename}`,
        i,
      ]);
      await db.query(
        "INSERT INTO property_images (property_id, image_url, sort_order) VALUES ?",
        [galleryValues]
      );
    }

    res.status(201).json({ message: "Property created", id: propertyId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ─── UPDATE PROPERTY ──────────────────────────────────────────────────────────
const updateProperty = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;
    const { title, price, address, description, bedrooms, bathrooms, area_sqft, removed_image_ids } = req.body;

    // Check property exists
    const [existing] = await db.execute("SELECT * FROM properties WHERE id = ?", [id]);
    if (existing.length === 0) return res.status(404).json({ message: "Property not found" });

    // If a new primary image was uploaded, delete the old file and update
    let primaryImageUrl = existing[0].image_url;
    if (req.files?.primary_image?.[0]) {
      // Delete old file from disk if it's a local upload
      if (primaryImageUrl?.startsWith("/uploads/")) {
        const oldPath = path.join(__dirname, "../public", primaryImageUrl);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      primaryImageUrl = `/uploads/${req.files.primary_image[0].filename}`;
    }

    await db.execute(
      `UPDATE properties SET title=?, price=?, address=?, description=?, image_url=?,
       bedrooms=?, bathrooms=?, area_sqft=? WHERE id=?`,
      [title, price, address, description || null, primaryImageUrl, bedrooms || 0, bathrooms || 0, area_sqft || 0, id]
    );

    // Remove specific gallery images if requested (comma-separated IDs sent from frontend)
    if (removed_image_ids) {
      const ids = String(removed_image_ids).split(",").map(Number).filter(Boolean);
      if (ids.length) {
        // Fetch file paths before deletion
        const placeholders = ids.map(() => "?").join(",");
        const [toDelete] = await db.execute(
          `SELECT image_url FROM property_images WHERE id IN (${placeholders}) AND property_id = ?`,
          [...ids, id]
        );
        toDelete.forEach(({ image_url }) => {
          if (image_url?.startsWith("/uploads/")) {
            const filePath = path.join(__dirname, "../public", image_url);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
          }
        });
        await db.execute(
          `DELETE FROM property_images WHERE id IN (${placeholders}) AND property_id = ?`,
          [...ids, id]
        );
      }
    }

    // Append new gallery images
    if (req.files?.gallery_images?.length) {
      const [lastOrder] = await db.execute(
        "SELECT COALESCE(MAX(sort_order), -1) AS max_order FROM property_images WHERE property_id = ?",
        [id]
      );
      let nextOrder = lastOrder[0].max_order + 1;
      const galleryValues = req.files.gallery_images.map((file, i) => [
        id,
        `/uploads/${file.filename}`,
        nextOrder + i,
      ]);
      await db.query(
        "INSERT INTO property_images (property_id, image_url, sort_order) VALUES ?",
        [galleryValues]
      );
    }

    res.json({ message: "Property updated" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ─── DELETE PROPERTY ──────────────────────────────────────────────────────────
const deleteProperty = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    // Collect all image files to delete from disk
    const [prop] = await db.execute("SELECT image_url FROM properties WHERE id = ?", [id]);
    const [galleryImgs] = await db.execute("SELECT image_url FROM property_images WHERE property_id = ?", [id]);

    const allUrls = [
      ...(prop[0]?.image_url ? [prop[0].image_url] : []),
      ...galleryImgs.map((r) => r.image_url),
    ];

    allUrls.forEach((url) => {
      if (url?.startsWith("/uploads/")) {
        const filePath = path.join(__dirname, "../public", url);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      }
    });

    // CASCADE delete handles property_images + favourites rows
    const [result] = await db.execute("DELETE FROM properties WHERE id = ?", [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Property not found" });

    res.json({ message: "Property deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getAllProperties, getSingleProperty, createProperty, updateProperty, deleteProperty };