// routes/property.routes.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const {
  getAllProperties,
  getSingleProperty,
  createProperty,
  updateProperty,
  deleteProperty,
} = require("../controllers/property.controller");

const authMiddleware = require("../middleware/auth.middleware");

// ─── MULTER SETUP ─────────────────────────────────────────────────────────────
// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "../public/uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp|gif/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext && mime) return cb(null, true);
  cb(new Error("Only image files are allowed (jpeg, jpg, png, webp, gif)"));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB per file
});

// Accept: primary_image (1 file) + gallery_images (up to 10 files)
const uploadFields = upload.fields([
  { name: "primary_image", maxCount: 1 },
  { name: "gallery_images", maxCount: 10 },
]);

// ─── ROUTES ───────────────────────────────────────────────────────────────────
router.get("/", getAllProperties);
router.get("/:id", getSingleProperty);

// Admin-only write routes
router.post("/", authMiddleware, uploadFields, createProperty);
router.put("/:id", authMiddleware, uploadFields, updateProperty);
router.delete("/:id", authMiddleware, deleteProperty);

module.exports = router;