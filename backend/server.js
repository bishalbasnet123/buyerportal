// server.js
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const bcrypt = require("bcrypt");
const path = require("path"); 

const { initDB, getDB } = require("./config/db");

const authRoutes = require("./routes/auth.routes");
const favouriteRoutes = require("./routes/favourite.routes");
const adminRoutes = require("./routes/admin.routes");
const propertyRoutes = require("./routes/property.routes");

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));
app.use(express.json());

// ─── Serve uploaded images ────────────────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.send("Buyer Portal API running 🚀");
});

// ─── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/favourites", favouriteRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/properties", propertyRoutes);

// ─── Start server and initialize DB ───────────────────────────────────────────
async function startServer() {
  try {
    await initDB();
    const db = getDB();

    // ===== Automatically create default admin if none exists =====
    const [admins] = await db.execute("SELECT * FROM users WHERE role = 'admin'");
    if (admins.length === 0) {
      const defaultAdminEmail = process.env.DEFAULT_ADMIN_EMAIL || "admin@example.com";
      const defaultAdminPassword = process.env.DEFAULT_ADMIN_PASSWORD || "Admin123!";
      const hashedPassword = await bcrypt.hash(defaultAdminPassword, 10);

      await db.execute(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        ["Admin", defaultAdminEmail, hashedPassword, "admin"]
      );

      console.log("✅ Default admin created:");
      console.log(`Email: ${defaultAdminEmail}`);
      console.log(`Password: ${defaultAdminPassword}`);
    } else {
      console.log("✅ Admin user already exists.");
    }
    // =============================================================

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Server startup error:", error);
    process.exit(1);
  }
}

startServer();