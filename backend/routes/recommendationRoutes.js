// routes/recommendationRoutes.js
// US-14: Recommend quizzes based on the student's weakest subjects
// US-15: Suggest retaking quizzes where score was below 60%

const express = require("express");
const Attempt = require("../models/Attempt");
const Quiz    = require("../models/Quiz");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// GET /api/recommendations
router.get("/", requireAuth, async (req, res) => {
  try {
    const attempts = await Attempt.find({ student: req.user.id })
      .populate("quiz", "title subject difficulty _id");

    // --- RETAKE SUGGESTIONS (US-15): scored below 60% ---
    const retakeSuggestions = [];
    const seenRetake = new Set();
    attempts
      .filter((a) => a.percentage < 60 && a.quiz)
      .forEach((a) => {
        const id = a.quiz._id.toString();
        if (!seenRetake.has(id)) {
          seenRetake.add(id);
          retakeSuggestions.push({
            quizId:    a.quiz._id,
            quizTitle: a.quiz.title,
            subject:   a.quiz.subject,
            lastScore: a.percentage,
            reason:    `You scored ${a.percentage}% — a retake would help you improve on this topic.`,
          });
        }
      });

    // --- WEAK TOPIC DETECTION (US-14): average below 70% ---
    const subjectMap = {};
    attempts.forEach((a) => {
      if (!a.quiz) return;
      const s = a.quiz.subject;
      if (!subjectMap[s]) subjectMap[s] = { total: 0, count: 0 };
      subjectMap[s].total += a.percentage;
      subjectMap[s].count++;
    });

    const weakSubjects = Object.entries(subjectMap)
      .map(([subject, d]) => ({ subject, avg: Math.round(d.total / d.count) }))
      .filter((s) => s.avg < 70)
      .sort((a, b) => a.avg - b.avg);

    // Find un-attempted quizzes in weak subjects
    let topicRecommendations = [];
    if (weakSubjects.length > 0) {
      const triedIds = new Set(attempts.map((a) => a.quiz?._id.toString()));
      const candidates = await Quiz.find({
        subject:  { $in: weakSubjects.map((s) => s.subject) },
        isActive: true,
      });
      topicRecommendations = candidates
        .filter((q) => !triedIds.has(q._id.toString()))
        .slice(0, 5)
        .map((q) => {
          const w = weakSubjects.find((s) => s.subject === q.subject);
          return {
            quizId:    q._id,
            quizTitle: q.title,
            subject:   q.subject,
            difficulty: q.difficulty,
            reason:    `Your average in ${q.subject} is ${w?.avg}% — this quiz can help bring it up.`,
          };
        });
    }

    res.json({ retakeSuggestions, topicRecommendations, weakSubjects });
  } catch (err) {
    res.status(500).json({ message: "Error fetching recommendations", error: err.message });
  }
});

module.exports = router;
