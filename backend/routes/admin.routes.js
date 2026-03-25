const express = require("express");
const router = express.Router();

const adminController = require("../controllers/admin.controller");
const authMiddleware = require("../middleware/auth.middleware"); // ✅ fixed

router.get("/users", authMiddleware, adminController.getAllUsers);
router.put("/users/role", authMiddleware, adminController.changeUserRole);

module.exports = router;