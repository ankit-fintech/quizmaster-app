// models/Quiz.js
// Defines what a Quiz looks like — title, subject, questions, etc.
// Sprint 2 adds: isActive (so instructors can deactivate a quiz)

const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  questionText:  { type: String, required: true },
  type:          { type: String, enum: ["mcq", "true_false"], required: true },
  options:       { type: [String], required: true },
  correctAnswer: { type: String, required: true },
  explanation:   { type: String, default: "" },
});

const quizSchema = new mongoose.Schema(
  {
    title:            { type: String, required: true, trim: true },
    subject:          { type: String, required: true, trim: true },
    difficulty:       { type: String, enum: ["Easy", "Medium", "Hard"], default: "Medium" },
    timeLimitMinutes: { type: Number, required: true, min: 1 },
    questions: {
      type: [questionSchema],
      validate: { validator: (arr) => arr.length > 0, message: "A quiz needs at least one question" },
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    isActive:  { type: Boolean, default: true }, // Sprint 2: can be deactivated by instructor
  },
  { timestamps: true }
);

module.exports = mongoose.model("Quiz", quizSchema);
