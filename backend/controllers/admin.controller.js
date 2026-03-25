// controllers/admin.controller.js
const { getDB } = require("../config/db");

// GET ALL USERS
const getAllUsers = async (req, res) => {
  try {
    const db = getDB();
    const [users] = await db.execute(
      "SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC"
    );
    res.json(users);
  } catch (error) {
    console.error("Get All Users Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// CHANGE USER ROLE
const changeUserRole = async (req, res) => {
  try {
    const { userId, role } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }
    if (!["buyer", "admin"].includes(role)) {
      return res.status(400).json({ message: "Role must be 'buyer' or 'admin'" });
    }

    const db = getDB();
    const [result] = await db.execute(
      "UPDATE users SET role = ? WHERE id = ?",
      [role, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ 
      message: `User role updated to ${role} successfully`,
      userId,
      newRole: role 
    });
  } catch (error) {
    console.error("Change Role Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Export using module.exports (most reliable with CommonJS)
module.exports = {
  getAllUsers,
  changeUserRole
};