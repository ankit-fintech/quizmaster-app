// server.js — main entry point for the QuizMaster backend (Sprint 2)
// Run with: npm run dev

require("dotenv").config();
const express    = require("express");
const cors       = require("cors");
const connectDB  = require("./config/db");

// Sprint 1 routes
const authRoutes    = require("./routes/authRoutes");
const quizRoutes    = require("./routes/quizRoutes");
const attemptRoutes = require("./routes/attemptRoutes");

// Sprint 2 routes
const analyticsRoutes      = require("./routes/analyticsRoutes");
const leaderboardRoutes    = require("./routes/leaderboardRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");
const adminRoutes          = require("./routes/adminRoutes");

const app = express();
app.use(cors());
app.use(express.json());

connectDB();

// Sprint 1
app.use("/api/auth",     authRoutes);
app.use("/api/quizzes",  quizRoutes);
app.use("/api/attempts", attemptRoutes);

// Sprint 2
app.use("/api/analytics",      analyticsRoutes);
app.use("/api/leaderboard",    leaderboardRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/admin",          adminRoutes);

// Health check
app.get("/", (req, res) => res.json({ message: "QuizMaster API v2 is running" }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

module.exports = app;
