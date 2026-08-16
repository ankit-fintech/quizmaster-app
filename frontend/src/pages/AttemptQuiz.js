import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function AttemptQuiz() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz,         setQuiz]         = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers,      setAnswers]      = useState({});
  const [secondsLeft,  setSecondsLeft]  = useState(0);
  const [loading,      setLoading]      = useState(true);
  const [submitting,   setSubmitting]   = useState(false);
  const startRef = useRef(Date.now());

  useEffect(() => {
    async function fetchQuiz() {
      try {
        const res = await api.get(`/quizzes/${id}`);
        setQuiz(res.data.quiz);
        setSecondsLeft(res.data.quiz.timeLimitMinutes * 60);
        startRef.current = Date.now();
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    }
    fetchQuiz();
  }, [id]);

  const handleSubmit = useCallback(async () => {
    setSubmitting(true);
    const duration = Math.round((Date.now() - startRef.current) / 1000);
    const answersArray = Object.entries(answers).map(([questionId, selectedAnswer]) => ({ questionId, selectedAnswer }));
    try {
      const res = await api.post("/attempts", { quizId: id, durationSeconds: duration, answers: answersArray });
      navigate(`/quiz/${id}/result`, { state: { result: res.data.result, quizTitle: quiz.title } });
    } catch (err) { console.error(err); setSubmitting(false); }
  }, [answers, id, navigate, quiz]);

  useEffect(() => {
    if (!quiz || submitting) return;
    if (secondsLeft <= 0) { handleSubmit(); return; }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, quiz, submitting, handleSubmit]);

  function selectAnswer(qId, option) { setAnswers({ ...answers, [qId]: option }); }

  function goNext() {
    if (currentIndex < quiz.questions.length - 1) setCurrentIndex(currentIndex + 1);
    else handleSubmit();
  }

  function fmt(s) { return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }

  if (loading)  return <div className="container"><p>Loading quiz...</p></div>;
  if (!quiz)    return <div className="container"><p>Quiz not found.</p></div>;

  const q        = quiz.questions[currentIndex];
  const selected = answers[q._id];

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0 }}>{quiz.title}</h3>
          <span className="timer">⏱ {fmt(secondsLeft)}</span>
        </div>
        <p style={{ margin: "6px 0 0", color: "#666" }}>
          Question {currentIndex + 1} of {quiz.questions.length}
        </p>
        {/* Progress bar */}
        <div className="progress-bar-bg" style={{ marginTop: 10 }}>
          <div className="progress-bar-fill"
            style={{ width: `${((currentIndex + 1) / quiz.questions.length) * 100}%`, background: "#2e75b6" }} />
        </div>
      </div>

      <div className="card">
        <h4>{q.questionText}</h4>
        {q.options.map((opt, i) => (
          <div key={i} className={`option-row ${selected === opt ? "selected" : ""}`}
            onClick={() => selectAnswer(q._id, opt)}>
            {opt}
          </div>
        ))}
        <button className="btn" onClick={goNext} disabled={!selected || submitting} style={{ marginTop: 8 }}>
          {currentIndex === quiz.questions.length - 1 ? (submitting ? "Submitting..." : "Submit Quiz") : "Next →"}
        </button>
      </div>
    </div>
  );
}
