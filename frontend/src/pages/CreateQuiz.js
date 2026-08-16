import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const emptyQuestion = { questionText: "", type: "mcq", options: ["", "", "", ""], correctAnswer: "", explanation: "" };

export default function CreateQuiz() {
  const navigate = useNavigate();
  const [title,            setTitle]            = useState("");
  const [subject,          setSubject]          = useState("");
  const [difficulty,       setDifficulty]       = useState("Medium");
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(10);
  const [questions,        setQuestions]        = useState([{ ...emptyQuestion, options: [...emptyQuestion.options] }]);
  const [error,            setError]            = useState("");
  const [success,          setSuccess]          = useState("");
  const [loading,          setLoading]          = useState(false);

  function updateQuestion(i, field, value) {
    const updated = [...questions];
    updated[i][field] = value;
    if (field === "type" && value === "true_false") updated[i].options = ["True", "False"];
    if (field === "type" && value === "mcq")        updated[i].options = ["", "", "", ""];
    setQuestions(updated);
  }

  function updateOption(qi, oi, value) {
    const updated = [...questions];
    updated[qi].options[oi] = value;
    setQuestions(updated);
  }

  function addQuestion() { setQuestions([...questions, { ...emptyQuestion, options: [...emptyQuestion.options] }]); }
  function removeQuestion(i) { setQuestions(questions.filter((_, idx) => idx !== i)); }

  async function handleSubmit(e) {
    e.preventDefault(); setError(""); setSuccess("");
    for (let i = 0; i < questions.length; i++) {
      if (!questions[i].questionText || !questions[i].correctAnswer) {
        setError(`Question ${i + 1} is missing text or a correct answer.`); return;
      }
    }
    setLoading(true);
    try {
      await api.post("/quizzes", { title, subject, difficulty, timeLimitMinutes, questions });
      setSuccess("Quiz published!");
      setTimeout(() => navigate("/"), 1200);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create quiz.");
    } finally { setLoading(false); }
  }

  return (
    <div className="container">
      <h2>Create a New Quiz</h2>
      {error   && <p className="error-text">{error}</p>}
      {success && <p className="success-text">{success}</p>}
      <form onSubmit={handleSubmit}>
        <div className="card">
          <label>Quiz Title</label>
          <input value={title}   onChange={(e) => setTitle(e.target.value)}   required />
          <label>Subject</label>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} required />
          <div className="two-col" style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label>Difficulty</label>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option>Easy</option><option>Medium</option><option>Hard</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label>Time Limit (minutes)</label>
              <input type="number" min={1} value={timeLimitMinutes} onChange={(e) => setTimeLimitMinutes(Number(e.target.value))} required />
            </div>
          </div>
        </div>

        {questions.map((q, qi) => (
          <div className="card" key={qi}>
            <h4>Question {qi + 1}</h4>
            <label>Question Text</label>
            <input value={q.questionText} onChange={(e) => updateQuestion(qi, "questionText", e.target.value)} required />
            <label>Type</label>
            <select value={q.type} onChange={(e) => updateQuestion(qi, "type", e.target.value)}>
              <option value="mcq">Multiple Choice</option>
              <option value="true_false">True / False</option>
            </select>
            <label>Options</label>
            {q.options.map((opt, oi) => (
              <input key={oi} placeholder={`Option ${oi + 1}`} value={opt}
                disabled={q.type === "true_false"}
                onChange={(e) => updateOption(qi, oi, e.target.value)} required />
            ))}
            <label>Correct Answer</label>
            <select value={q.correctAnswer} onChange={(e) => updateQuestion(qi, "correctAnswer", e.target.value)} required>
              <option value="">-- Select correct answer --</option>
              {q.options.filter(Boolean).map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
            </select>
            <label>Explanation (shown after answer)</label>
            <textarea rows={2} value={q.explanation} onChange={(e) => updateQuestion(qi, "explanation", e.target.value)} />
            {questions.length > 1 && (
              <button type="button" className="btn btn-danger" onClick={() => removeQuestion(qi)}>Remove</button>
            )}
          </div>
        ))}

        <button type="button" className="btn btn-secondary" onClick={addQuestion} style={{ marginBottom: 12 }}>
          + Add Question
        </button>
        <br />
        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Publishing..." : "Publish Quiz"}
        </button>
      </form>
    </div>
  );
}
