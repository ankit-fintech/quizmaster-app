import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function BrowseQuizzes() {
  const [quizzes,    setQuizzes]    = useState([]);
  const [subject,    setSubject]    = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [loading,    setLoading]    = useState(true);

  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (subject)    params.subject    = subject;
      if (difficulty) params.difficulty = difficulty;
      const res = await api.get("/quizzes", { params });
      setQuizzes(res.data.quizzes);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [subject, difficulty]);

  useEffect(() => { fetchQuizzes(); }, [fetchQuizzes]);

  return (
    <div className="container">
      <h2>Available Quizzes</h2>
      <div className="card">
        <div className="two-col" style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <label>Filter by Subject</label>
            <input placeholder="e.g. Math, Science..." value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div style={{ flex: 1 }}>
            <label>Filter by Difficulty</label>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="">All</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>
      </div>

      {loading && <p>Loading quizzes...</p>}
      {!loading && quizzes.length === 0 && <p>No quizzes found. Try adjusting your filters.</p>}

      {quizzes.map((q) => (
        <div className="card" key={q._id}>
          <h3 style={{ margin: "0 0 8px" }}>{q.title}</h3>
          <p style={{ margin: "0 0 12px" }}>
            <span className="badge">{q.subject}</span>
            <span className="badge">{q.difficulty}</span>
            <span className="badge">{q.timeLimitMinutes} min</span>
          </p>
          <p style={{ margin: "0 0 12px", color: "#555" }}>
            {q.questions.length} question(s) · Created by {q.createdBy?.name}
          </p>
          <Link to={`/quiz/${q._id}`}><button className="btn">Start Quiz</button></Link>
        </div>
      ))}
    </div>
  );
}
