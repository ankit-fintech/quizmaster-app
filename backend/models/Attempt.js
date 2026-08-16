// models/Attempt.js
// A record of one student taking one quiz.
// Powers: dashboard history, analytics charts, leaderboard, recommendations.

const mongoose = require("mongoose");

const answerRecordSchema = new mongoose.Schema({
  questionText:  String,
  selectedAnswer: String,
  correctAnswer:  String,
  isCorrect:      Boolean,
  explanation:    String,
});

const attemptSchema = new mongoose.Schema(
  {
    student:         { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    quiz:            { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true },
    answers:         [answerRecordSchema],
    score:           { type: Number, required: true },
    totalQuestions:  { type: Number, required: true },
    percentage:      { type: Number, required: true },
    durationSeconds: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Attempt", attemptSchema);
