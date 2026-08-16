// routes/adminRoutes.js
// US-17: Instructors can deactivate quizzes and view all users / attempts

const express = require("express");
const Quiz    = require("../models/Quiz");
const User    = require("../models/User");
const Attempt = require("../models/Attempt");
const { requireAuth, requireInstructor } = require("../middleware/auth");

const router = express.Router();

// PATCH /api/admin/quiz/:id/toggle — activate or deactivate a quiz
router.patch("/quiz/:id/toggle", requireAuth, requireInstructor, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    if (quiz.createdBy.toString() !== req.user.id)
      return res.status(403).json({ message: "You can only manage your own quizzes" });

    quiz.isActive = !quiz.isActive;
    await quiz.save();
    res.json({ message: `Quiz ${quiz.isActive ? "activated" : "deactivated"}`, isActive: quiz.isActive });
  } catch (err) {
    res.status(500).json({ message: "Error toggling quiz", error: err.message });
  }
});

// GET /api/admin/users — list all registered users
router.get("/users", requireAuth, requireInstructor, async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ count: users.length, users });
  } catch (err) {
    res.status(500).json({ message: "Error fetching users", error: err.message });
  }
});

// GET /api/admin/all-attempts — view all attempt logs (last 100)
router.get("/all-attempts", requireAuth, requireInstructor, async (req, res) => {
  try {
    const attempts = await Attempt.find()
      .populate("student", "name email")
      .populate("quiz",    "title subject")
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ count: attempts.length, attempts });
  } catch (err) {
    res.status(500).json({ message: "Error fetching attempts", error: err.message });
  }
});

module.exports = router;
