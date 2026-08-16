// Sprint 2 — US-14: Topic-based quiz recommendations
//             US-15: Retake suggestions for scores below 60%

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";

export default function Recommendations() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/recommendations")
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container"><p>Loading recommendations...</p></div>;

  const hasAny = data?.retakeSuggestions?.length > 0 || data?.topicRecommendations?.length > 0;

  return (
    <div className="container">
      <h2>📚 Recommended For You</h2>

      {!hasAny && (
        <div className="card">
          <p>No recommendations yet! Attempt a few quizzes and we'll personalise suggestions for you.</p>
        </div>
      )}

      {/* RETAKE SUGGESTIONS (US-15) */}
      {data?.retakeSuggestions?.length > 0 && (
        <div className="card">
          <h3>⚠️ Consider Retaking These</h3>
          <p style={{ color: "#666", fontSize: 14 }}>You scored below 60% — a retake would help.</p>
          {data.retakeSuggestions.map((r, i) => (
            <div key={i} style={{ border: "1px solid #f0a500", borderRadius: 6, padding: 14, marginBottom: 10, background: "#fffbf0" }}>
              <h4 style={{ margin: "0 0 4px" }}>{r.quizTitle}</h4>
              <span className="badge">{r.subject}</span>
              <p style={{ margin: "8px 0", color: "#7a5c00" }}>{r.reason}</p>
              <Link to={`/quiz/${r.quizId}`}><button className="btn">Retake Quiz</button></Link>
            </div>
          ))}
        </div>
      )}

      {/* TOPIC RECOMMENDATIONS (US-14) */}
      {data?.topicRecommendations?.length > 0 && (
        <div className="card">
          <h3>🎯 Try These to Improve Weak Topics</h3>
          <p style={{ color: "#666", fontSize: 14 }}>Based on your performance history.</p>
          {data.topicRecommendations.map((r, i) => (
            <div key={i} style={{ border: "1px solid #2e75b6", borderRadius: 6, padding: 14, marginBottom: 10, background: "#f0f7ff" }}>
              <h4 style={{ margin: "0 0 4px" }}>{r.quizTitle}</h4>
              <span className="badge">{r.subject}</span>
              <span className="badge">{r.difficulty}</span>
              <p style={{ margin: "8px 0", color: "#1f4e79" }}>{r.reason}</p>
              <Link to={`/quiz/${r.quizId}`}><button className="btn">Start Quiz</button></Link>
            </div>
          ))}
        </div>
      )}

      {/* WEAK SUBJECTS SUMMARY */}
      {data?.weakSubjects?.length > 0 && (
        <div className="card">
          <h3>📊 Your Weakest Subjects</h3>
          {data.weakSubjects.map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", marginBottom: 12, gap: 10 }}>
              <span style={{ width: 130, fontSize: 14 }}>{s.subject}</span>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ width: `${s.avg}%`, background: s.avg < 50 ? "#c0392b" : "#f0a500" }} />
              </div>
              <span style={{ fontSize: 14, fontWeight: "bold", minWidth: 40 }}>{s.avg}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
