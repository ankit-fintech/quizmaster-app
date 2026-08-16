// routes/attemptRoutes.js — scoring engine and attempt history (Sprint 1, unchanged)

const express = require("express");
const Quiz    = require("../models/Quiz");
const Attempt = require("../models/Attempt");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// POST /api/attempts — submit a quiz, calculate score, save attempt
router.post("/", requireAuth, async (req, res) => {
  try {
    const { quizId, durationSeconds, answers } = req.body;
    if (!quizId || !Array.isArray(answers))
      return res.status(400).json({ message: "quizId and answers array are required" });

    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    // Compare each submitted answer against the correct answer
    let score = 0;
    const answerRecords = quiz.questions.map((q) => {
      const submitted    = answers.find((a) => a.questionId === q._id.toString());
      const selected     = submitted ? submitted.selectedAnswer : "";
      const isCorrect    = selected === q.correctAnswer;
      if (isCorrect) score++;
      return { questionText: q.questionText, selectedAnswer: selected, correctAnswer: q.correctAnswer, isCorrect, explanation: q.explanation };
    });

    const totalQuestions = quiz.questions.length;
    const percentage     = Math.round((score / totalQuestions) * 100);

    const attempt = await Attempt.create({
      student: req.user.id, quiz: quizId, answers: answerRecords,
      score, totalQuestions, percentage, durationSeconds: durationSeconds || 0,
    });

    res.status(201).json({ result: { attemptId: attempt._id, score, totalQuestions, percentage, answers: answerRecords } });
  } catch (err) {
    res.status(500).json({ message: "Error submitting attempt", error: err.message });
  }
});

// GET /api/attempts/my-history — student's past attempts for dashboard
router.get("/my-history", requireAuth, async (req, res) => {
  try {
    const attempts = await Attempt.find({ student: req.user.id })
      .populate("quiz", "title subject difficulty")
      .sort({ createdAt: -1 });
    res.json({ count: attempts.length, attempts });
  } catch (err) {
    res.status(500).json({ message: "Error fetching history", error: err.message });
  }
});

module.exports = router;
