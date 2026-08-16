import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function Dashboard() {
  const [attempts, setAttempts] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    api.get("/attempts/my-history")
      .then((res) => setAttempts(res.data.attempts))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const avg = attempts.length
    ? Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length)
    : 0;

  return (
    <div className="container">
      <h2>My Dashboard</h2>
      <div className="card">
        <div className="two-col" style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <div style={{ flex: 1, textAlign: "center" }}>
            <p style={{ margin: 0, color: "#666", fontSize: 13 }}>Total Attempts</p>
            <p style={{ margin: 0, fontSize: 32, fontWeight: "bold", color: "#1f4e79" }}>{attempts.length}</p>
          </div>
          <div style={{ flex: 1, textAlign: "center" }}>
            <p style={{ margin: 0, color: "#666", fontSize: 13 }}>Average Score</p>
            <p style={{ margin: 0, fontSize: 32, fontWeight: "bold", color: "#1f4e79" }}>{avg}%</p>
          </div>
        </div>
        <div style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link to="/analytics"><button className="btn">📈 My Progress Charts</button></Link>
          <Link to="/leaderboard"><button className="btn btn-secondary">🏆 Leaderboard</button></Link>
          <Link to="/recommendations"><button className="btn btn-secondary">📚 Recommended For You</button></Link>
        </div>
      </div>

      <h3>Quiz History</h3>
      {loading && <p>Loading...</p>}
      {!loading && attempts.length === 0 && <p>No quizzes attempted yet — go browse some!</p>}
      {attempts.map((a) => (
        <div className="card" key={a._id}>
          <h4 style={{ margin: "0 0 6px" }}>{a.quiz?.title || "Quiz (deleted)"}</h4>
          <p style={{ margin: "0 0 6px" }}>
            <span className="badge">{a.quiz?.subject}</span>
            <span className="badge">{a.percentage}%</span>
          </p>
          <p style={{ margin: 0, color: "#666", fontSize: 13 }}>
            {a.score}/{a.totalQuestions} correct · {new Date(a.createdAt).toLocaleDateString()}
          </p>
        </div>
      ))}
    </div>
  );
}
