// Sprint 2 — US-17: Admin panel — deactivate quizzes, view users and attempt logs

import { useState, useEffect } from "react";
import api from "../../api/axios";

export default function AdminPanel() {
  const [quizzes,  setQuizzes]  = useState([]);
  const [users,    setUsers]    = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [tab,      setTab]      = useState("quizzes"); // "quizzes" | "users" | "attempts"
  const [loading,  setLoading]  = useState(true);
  const [message,  setMessage]  = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/analytics/my-quizzes"),
      api.get("/admin/users"),
      api.get("/admin/all-attempts"),
    ])
      .then(([q, u, a]) => {
        setQuizzes(q.data.quizzes);
        setUsers(u.data.users);
        setAttempts(a.data.attempts);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function toggleQuiz(quizId) {
    try {
      const res = await api.patch(`/admin/quiz/${quizId}/toggle`);
      setMessage(res.data.message);
      // Update the quiz's isActive flag locally without a full reload
      setQuizzes((prev) => prev.map((q) => q._id === quizId ? { ...q, isActive: !q.isActive } : q));
    } catch (err) { setMessage("Failed to update quiz status."); }
  }

  if (loading) return <div className="container"><p>Loading admin panel...</p></div>;

  return (
    <div className="container">
      <h2>🛠 Admin Panel</h2>
      {message && <p className="success-text">{message}</p>}

      {/* Tabs */}
      <div>
        {["quizzes", "users", "attempts"].map((t) => (
          <button key={t} className={`tab-btn ${tab === t ? "active" : "inactive"}`} onClick={() => setTab(t)}>
            {t === "quizzes"  ? `Quizzes (${quizzes.length})`  :
             t === "users"    ? `Users (${users.length})`      :
                                `Attempts (${attempts.length})`}
          </button>
        ))}
      </div>

      <div className="card" style={{ borderRadius: "0 6px 6px 6px" }}>

        {/* QUIZ MANAGEMENT */}
        {tab === "quizzes" && (
          <>
            <h3>Manage Quizzes</h3>
            <div style={{ overflowX: "auto" }}>
              <table className="simple-table">
                <thead><tr><th>Title</th><th>Subject</th><th>Attempts</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {quizzes.map((q) => (
                    <tr key={q._id}>
                      <td>{q.title}</td>
                      <td>{q.subject}</td>
                      <td style={{ textAlign: "center" }}>{q.attemptCount}</td>
                      <td style={{ textAlign: "center", color: q.isActive ? "green" : "red", fontWeight: "bold" }}>
                        {q.isActive ? "Active" : "Inactive"}
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <button className={`btn ${q.isActive ? "btn-danger" : ""}`}
                          style={{ padding: "4px 12px", fontSize: 13 }}
                          onClick={() => toggleQuiz(q._id)}>
                          {q.isActive ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {quizzes.length === 0 && <tr><td colSpan={5} style={{ padding: 12, textAlign: "center" }}>No quizzes found</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* USERS */}
        {tab === "users" && (
          <>
            <h3>All Users</h3>
            <div style={{ overflowX: "auto" }}>
              <table className="simple-table">
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td><span className="badge">{u.role}</span></td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ATTEMPTS LOG */}
        {tab === "attempts" && (
          <>
            <h3>All Attempt Logs (Last 100)</h3>
            <div style={{ overflowX: "auto" }}>
              <table className="simple-table">
                <thead><tr><th>Student</th><th>Quiz</th><th>Score</th><th>Date</th></tr></thead>
                <tbody>
                  {attempts.map((a) => (
                    <tr key={a._id}>
                      <td>{a.student?.name || "?"}</td>
                      <td>{a.quiz?.title    || "?"}</td>
                      <td style={{ textAlign: "center" }}>{a.percentage}%</td>
                      <td>{new Date(a.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {attempts.length === 0 && <tr><td colSpan={4} style={{ padding: 12, textAlign: "center" }}>No attempts yet</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
