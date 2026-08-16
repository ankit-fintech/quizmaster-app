// Sprint 2 — US-12: Global and per-quiz leaderboard
//             US-13: Gold / Silver / Bronze badge display

import { useState, useEffect } from "react";
import api from "../../api/axios";

const BADGE_STYLE = {
  Gold:   { background: "#FFD700", color: "#7a5c00" },
  Silver: { background: "#C0C0C0", color: "#4a4a4a" },
  Bronze: { background: "#CD7F32", color: "#5a2d00" },
};

function BadgeTag({ badge }) {
  if (!badge) return null;
  const style = BADGE_STYLE[badge];
  return (
    <span style={{ ...style, padding: "2px 10px", borderRadius: 12, fontSize: 12, fontWeight: "bold", marginLeft: 6 }}>
      {badge === "Gold" ? "🥇" : badge === "Silver" ? "🥈" : "🥉"} {badge}
    </span>
  );
}

export default function Leaderboard() {
  const [globalBoard,   setGlobalBoard]   = useState([]);
  const [quizzes,       setQuizzes]       = useState([]);
  const [selectedQuiz,  setSelectedQuiz]  = useState("");
  const [quizBoard,     setQuizBoard]     = useState(null);
  const [loading,       setLoading]       = useState(true);

  useEffect(() => {
    Promise.all([api.get("/leaderboard/global"), api.get("/quizzes")])
      .then(([g, q]) => { setGlobalBoard(g.data.leaderboard); setQuizzes(q.data.quizzes); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedQuiz) { setQuizBoard(null); return; }
    api.get(`/leaderboard/quiz/${selectedQuiz}`)
      .then((res) => setQuizBoard(res.data))
      .catch(console.error);
  }, [selectedQuiz]);

  if (loading) return <div className="container"><p>Loading leaderboard...</p></div>;

  return (
    <div className="container">
      <h2>🏆 Leaderboard</h2>

      {/* GLOBAL LEADERBOARD */}
      <div className="card">
        <h3>Global — Best Average Score</h3>
        <div style={{ overflowX: "auto" }}>
          <table className="simple-table">
            <thead><tr><th>Rank</th><th>Name</th><th>Avg Score</th><th>Quizzes</th><th>Badge</th></tr></thead>
            <tbody>
              {globalBoard.map((e) => (
                <tr key={e.rank} style={{ background: e.isCurrentUser ? "#e8f4fd" : "", fontWeight: e.isCurrentUser ? "bold" : "normal" }}>
                  <td style={{ textAlign: "center" }}>#{e.rank}</td>
                  <td>{e.name} {e.isCurrentUser && <span style={{ color: "#2e75b6" }}>(You)</span>}</td>
                  <td style={{ textAlign: "center" }}>{e.avgPercentage}%</td>
                  <td style={{ textAlign: "center" }}>{e.totalAttempts}</td>
                  <td><BadgeTag badge={e.badge} /></td>
                </tr>
              ))}
              {globalBoard.length === 0 && <tr><td colSpan={5} style={{ padding: 12, textAlign: "center" }}>No entries yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* PER-QUIZ LEADERBOARD */}
      <div className="card">
        <h3>Quiz Leaderboard</h3>
        <label>Select a Quiz</label>
        <select value={selectedQuiz} onChange={(e) => setSelectedQuiz(e.target.value)}>
          <option value="">-- Pick a quiz --</option>
          {quizzes.map((q) => <option key={q._id} value={q._id}>{q.title}</option>)}
        </select>

        {quizBoard && (
          <>
            {quizBoard.myRank && (
              <div style={{ background: "#e8f4fd", borderRadius: 6, padding: 12, marginBottom: 12 }}>
                <strong>Your rank: #{quizBoard.myRank.rank} — {quizBoard.myRank.percentage}%</strong>
                <BadgeTag badge={quizBoard.myRank.badge} />
              </div>
            )}
            <p style={{ color: "#666", fontSize: 13 }}>{quizBoard.totalParticipants} student(s) have attempted this quiz</p>
            <div style={{ overflowX: "auto" }}>
              <table className="simple-table">
                <thead><tr><th>Rank</th><th>Name</th><th>Score</th><th>Time</th><th>Badge</th></tr></thead>
                <tbody>
                  {quizBoard.leaderboard.map((e) => (
                    <tr key={e.rank} style={{ background: e.isCurrentUser ? "#e8f4fd" : "", fontWeight: e.isCurrentUser ? "bold" : "normal" }}>
                      <td style={{ textAlign: "center" }}>#{e.rank}</td>
                      <td>{e.name} {e.isCurrentUser && <span style={{ color: "#2e75b6" }}>(You)</span>}</td>
                      <td style={{ textAlign: "center" }}>{e.percentage}%</td>
                      <td style={{ textAlign: "center" }}>{Math.floor(e.durationSeconds / 60)}m {e.durationSeconds % 60}s</td>
                      <td><BadgeTag badge={e.badge} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
