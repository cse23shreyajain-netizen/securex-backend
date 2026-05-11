const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express(); // ✅ MUST come first

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require("./routes/authRoutes");
const securityRoutes = require("./routes/securityRoutes");
const reportRoutes = require("./routes/reportRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/security", securityRoutes);
app.use("/api/report", reportRoutes);

// Server start
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});