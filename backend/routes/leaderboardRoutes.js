// routes/leaderboardRoutes.js
// US-12: Top 10 scores per quiz + global all-time leaderboard
// US-13: Gold / Silver / Bronze badges based on score

const express = require("express");
const Attempt = require("../models/Attempt");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// Badge logic: Gold ≥95%, Silver ≥80%, Bronze ≥60%
function getBadge(pct) {
  if (pct >= 95) return "Gold";
  if (pct >= 80) return "Silver";
  if (pct >= 60) return "Bronze";
  return null;
}

// GET /api/leaderboard/quiz/:quizId
// Top 10 scores for one quiz + where the current student ranks
router.get("/quiz/:quizId", requireAuth, async (req, res) => {
  try {
    const attempts = await Attempt.find({ quiz: req.params.quizId })
      .populate("student", "name")
      .sort({ percentage: -1, durationSeconds: 1 }); // best score first; ties by fastest time

    // One entry per student — keep only their best attempt
    const seen = new Set();
    const board = [];
    attempts.forEach((a) => {
      const sid = a.student?._id.toString();
      if (!seen.has(sid)) {
        seen.add(sid);
        board.push({
          rank:            board.length + 1,
          name:            a.student?.name || "Unknown",
          percentage:      a.percentage,
          score:           a.score,
          total:           a.totalQuestions,
          durationSeconds: a.durationSeconds,
          badge:           getBadge(a.percentage),
          isCurrentUser:   sid === req.user.id,
        });
      }
    });

    res.json({
      leaderboard:       board.slice(0, 10),
      myRank:            board.find((e) => e.isCurrentUser) || null,
      totalParticipants: board.length,
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching leaderboard", error: err.message });
  }
});

// GET /api/leaderboard/global
// All-time best average score across all quizzes (top 10)
router.get("/global", requireAuth, async (req, res) => {
  try {
    const stats = await Attempt.aggregate([
      { $group: { _id: "$student", avgPct: { $avg: "$percentage" }, total: { $sum: 1 } } },
      { $sort: { avgPct: -1 } },
      { $limit: 10 },
      { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "info" } },
      { $unwind: "$info" },
    ]);

    const leaderboard = stats.map((s, i) => ({
      rank:          i + 1,
      name:          s.info.name,
      avgPercentage: Math.round(s.avgPct),
      totalAttempts: s.total,
      badge:         getBadge(Math.round(s.avgPct)),
      isCurrentUser: s._id.toString() === req.user.id,
    }));

    res.json({ leaderboard });
  } catch (err) {
    res.status(500).json({ message: "Error fetching global leaderboard", error: err.message });
  }
});

module.exports = router;
