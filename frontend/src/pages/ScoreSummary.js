import { useLocation, Link, Navigate } from "react-router-dom";

function getBadge(pct) {
  if (pct >= 95) return "🥇 Gold";
  if (pct >= 80) return "🥈 Silver";
  if (pct >= 60) return "🥉 Bronze";
  return null;
}

export default function ScoreSummary() {
  const location = useLocation();
  const { result, quizTitle } = location.state || {};
  if (!result) return <Navigate to="/" replace />;

  const badge = getBadge(result.percentage);

  return (
    <div className="container">
      <div className="card" style={{ textAlign: "center" }}>
        <h2>{quizTitle}</h2>
        <h1 style={{ color: "#1f4e79", fontSize: 56, margin: "8px 0" }}>{result.percentage}%</h1>
        <p>You scored <strong>{result.score}</strong> out of <strong>{result.totalQuestions}</strong></p>
        {badge && <p style={{ fontSize: 22 }}>{badge} Badge Earned!</p>}
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 12 }}>
          <Link to="/"><button className="btn">Back to Quizzes</button></Link>
          <Link to="/dashboard"><button className="btn btn-secondary">My Dashboard</button></Link>
          <Link to="/leaderboard"><button className="btn btn-secondary">Leaderboard</button></Link>
        </div>
      </div>

      <h3>Answer Review</h3>
      {result.answers.map((a, i) => (
        <div className="card" key={i}>
          <p><strong>Q{i + 1}: {a.questionText}</strong></p>
          <div className={`option-row ${a.isCorrect ? "correct" : "incorrect"}`}>
            Your answer: <strong>{a.selectedAnswer || "(none)"}</strong>
            {a.isCorrect ? " ✓ Correct" : " ✗ Incorrect"}
          </div>
          {!a.isCorrect && (
            <div className="option-row correct">Correct answer: <strong>{a.correctAnswer}</strong></div>
          )}
          {a.explanation && <p style={{ marginTop: 8, fontStyle: "italic", color: "#555" }}>💡 {a.explanation}</p>}
        </div>
      ))}
    </div>
  );
}
