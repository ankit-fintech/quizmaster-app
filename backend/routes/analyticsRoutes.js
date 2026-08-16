// routes/analyticsRoutes.js
// US-10: Student score trend data for chart
// US-11: Instructor per-quiz average and per-question success rate

const express  = require("express");
const Attempt  = require("../models/Attempt");
const Quiz     = require("../models/Quiz");
const { requireAuth, requireInstructor } = require("../middleware/auth");

const router = express.Router();

// GET /api/analytics/my-performance
// Returns the student's score history formatted for a line chart
router.get("/my-performance", requireAuth, async (req, res) => {
  try {
    const attempts = await Attempt.find({ student: req.user.id })
      .populate("quiz", "title subject")
      .sort({ createdAt: 1 }); // oldest first so chart reads left to right

    // Each entry = one data point on the line chart
    const chartData = attempts.map((a) => ({
      date:       a.createdAt.toLocaleDateString(),
      quizTitle:  a.quiz?.title || "Unknown",
      subject:    a.quiz?.subject || "",
      percentage: a.percentage,
    }));

    // Group by subject and average scores to find weak areas
    const subjectMap = {};
    attempts.forEach((a) => {
      const s = a.quiz?.subject || "Unknown";
      if (!subjectMap[s]) subjectMap[s] = { total: 0, count: 0 };
      subjectMap[s].total += a.percentage;
      subjectMap[s].count++;
    });

    const subjectAverages = Object.entries(subjectMap).map(([subject, d]) => ({
      subject,
      averagePercentage: Math.round(d.total / d.count),
    }));

    res.json({ chartData, subjectAverages });
  } catch (err) {
    res.status(500).json({ message: "Error fetching performance data", error: err.message });
  }
});

// GET /api/analytics/my-quizzes  (instructor)
// Returns all quizzes the instructor created, with attempt counts and avg scores
router.get("/my-quizzes", requireAuth, requireInstructor, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ createdBy: req.user.id });

    const quizzesWithStats = await Promise.all(
      quizzes.map(async (quiz) => {
        const attempts    = await Attempt.find({ quiz: quiz._id });
        const avgScore    = attempts.length
          ? Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length)
          : 0;
        return { _id: quiz._id, title: quiz.title, subject: quiz.subject, difficulty: quiz.difficulty, isActive: quiz.isActive, attemptCount: attempts.length, avgScore };
      })
    );

    res.json({ quizzes: quizzesWithStats });
  } catch (err) {
    res.status(500).json({ message: "Error fetching quiz stats", error: err.message });
  }
});

// GET /api/analytics/quiz/:quizId  (instructor)
// Returns per-question success rates for one specific quiz
router.get("/quiz/:quizId", requireAuth, requireInstructor, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    if (quiz.createdBy.toString() !== req.user.id)
      return res.status(403).json({ message: "You can only view analytics for your own quizzes" });

    const attempts = await Attempt.find({ quiz: req.params.quizId });
    if (!attempts.length) return res.json({ message: "No attempts yet", attempts: 0 });

    const avgScore = Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length);

    // Count correct/total for each question across all attempts
    const qStats = {};
    attempts.forEach((attempt) => {
      attempt.answers.forEach((ans) => {
        if (!qStats[ans.questionText]) qStats[ans.questionText] = { correct: 0, total: 0 };
        qStats[ans.questionText].total++;
        if (ans.isCorrect) qStats[ans.questionText].correct++;
      });
    });

    const perQuestionData = Object.entries(qStats).map(([question, s]) => ({
      question,
      successRate: Math.round((s.correct / s.total) * 100),
      correct: s.correct,
      total:   s.total,
    }));

    res.json({ quizTitle: quiz.title, totalAttempts: attempts.length, averageScore: avgScore, perQuestionData });
  } catch (err) {
    res.status(500).json({ message: "Error fetching quiz analytics", error: err.message });
  }
});

module.exports = router;
