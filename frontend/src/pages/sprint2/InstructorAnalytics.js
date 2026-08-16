// Sprint 2 — US-11: Instructor views per-quiz average scores and per-question success rates

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import api from "../../api/axios";

export default function InstructorAnalytics() {
  const { quizId }    = useParams();
  const navigate      = useNavigate();
  const [myQuizzes,   setMyQuizzes]   = useState([]);
  const [quizData,    setQuizData]    = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [quizLoading, setQuizLoading] = useState(false);

  // Load the instructor's quiz list on mount
  useEffect(() => {
    api.get("/analytics/my-quizzes")
      .then((res) => setMyQuizzes(res.data.quizzes))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Load per-question breakdown whenever a quiz is selected
  useEffect(() => {
    if (!quizId) { setQuizData(null); return; }
    setQuizLoading(true);
    api.get(`/analytics/quiz/${quizId}`)
      .then((res) => setQuizData(res.data))
      .catch(console.error)
      .finally(() => setQuizLoading(false));
  }, [quizId]);

  if (loading) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container">
      <h2>📊 Instructor Analytics</h2>

      {/* My quizzes summary table */}
      <div className="card">
        <h3>All My Quizzes</h3>
        <div style={{ overflowX: "auto" }}>
          <table className="simple-table">
            <thead>
              <tr><th>Quiz</th><th>Attempts</th><th>Avg Score</th><th>Status</th><th>Details</th></tr>
            </thead>
            <tbody>
              {myQuizzes.map((q) => (
                <tr key={q._id}>
                  <td>{q.title}</td>
                  <td style={{ textAlign: "center" }}>{q.attemptCount}</td>
                  <td style={{ textAlign: "center" }}>{q.avgScore}%</td>
                  <td style={{ textAlign: "center", color: q.isActive ? "green" : "red", fontWeight: "bold" }}>
                    {q.isActive ? "Active" : "Inactive"}
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <button className="btn" style={{ padding: "4px 10px", fontSize: 13 }}
                      onClick={() => navigate(`/instructor/analytics/${q._id}`)}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
              {myQuizzes.length === 0 && <tr><td colSpan={5} style={{ padding: 12, textAlign: "center" }}>No quizzes yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Per-question breakdown for selected quiz */}
      {quizId && (
        quizLoading ? <p>Loading quiz analytics...</p> :
        quizData?.perQuestionData ? (
          <div className="card">
            <h3>{quizData.quizTitle} — Question Breakdown</h3>
            <p>
              <strong>{quizData.totalAttempts}</strong> attempts ·
              Average score: <strong>{quizData.averageScore}%</strong>
            </p>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={quizData.perQuestionData} margin={{ top: 10, right: 20, left: 0, bottom: 90 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="question" angle={-35} textAnchor="end" tick={{ fontSize: 10 }} interval={0} />
                <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                <Tooltip formatter={(v) => `${v}% answered correctly`} />
                <Bar dataKey="successRate" name="Success Rate" radius={[4, 4, 0, 0]}>
                  {quizData.perQuestionData.map((entry, i) => (
                    // Blue = most got it right; Red = most got it wrong
                    <Cell key={i} fill={entry.successRate >= 60 ? "#2e75b6" : "#c0392b"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <p style={{ fontSize: 13, color: "#666" }}>
              🔵 Blue = most students answered correctly · 🔴 Red = students struggled here
            </p>
          </div>
        ) : quizData && <div className="card"><p>{quizData.message}</p></div>
      )}
    </div>
  );
}
