// routes/quizRoutes.js — create and browse quizzes
// Sprint 2: browse only shows isActive:true quizzes

const express = require("express");
const Quiz    = require("../models/Quiz");
const { requireAuth, requireInstructor } = require("../middleware/auth");

const router = express.Router();

// POST /api/quizzes — create (instructor only)
router.post("/", requireAuth, requireInstructor, async (req, res) => {
  try {
    const { title, subject, difficulty, timeLimitMinutes, questions } = req.body;
    if (!title || !subject || !timeLimitMinutes || !questions)
      return res.status(400).json({ message: "Title, subject, time limit and questions are required" });

    const quiz = await Quiz.create({ title, subject, difficulty, timeLimitMinutes, questions, createdBy: req.user.id });
    res.status(201).json({ message: "Quiz created", quiz });
  } catch (err) {
    res.status(500).json({ message: "Error creating quiz", error: err.message });
  }
});

// GET /api/quizzes — browse active quizzes with optional filters
router.get("/", requireAuth, async (req, res) => {
  try {
    const { subject, difficulty } = req.query;
    const filter = { isActive: true }; // inactive quizzes are hidden from students
    if (subject)    filter.subject    = subject;
    if (difficulty) filter.difficulty = difficulty;

    const quizzes = await Quiz.find(filter)
      .select("-questions.correctAnswer -questions.explanation")
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    res.json({ count: quizzes.length, quizzes });
  } catch (err) {
    res.status(500).json({ message: "Error fetching quizzes", error: err.message });
  }
});

// GET /api/quizzes/:id — get one quiz to attempt (answers hidden)
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).select("-questions.correctAnswer -questions.explanation");
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    res.json({ quiz });
  } catch (err) {
    res.status(500).json({ message: "Error fetching quiz", error: err.message });
  }
});

module.exports = router;
