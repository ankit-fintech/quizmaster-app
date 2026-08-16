// components/Navbar.js
// Sprint 2: added Analytics, Leaderboard, Recommendations, Admin links
// Also fully mobile-responsive with a hamburger menu (US-16)

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  function handleLogout() { logout(); navigate("/login"); setOpen(false); }
  function close()        { setOpen(false); }

  return (
    <nav className="navbar">
      <Link to="/" className="brand" onClick={close}>QuizMaster</Link>

      {/* Hamburger button — only visible on mobile screens via CSS */}
      <button className="hamburger" onClick={() => setOpen(!open)} aria-label="Toggle menu">☰</button>

      <div className={`nav-links ${open ? "nav-open" : ""}`}>
        {!user && (
          <>
            <Link to="/login"    onClick={close}>Login</Link>
            <Link to="/register" onClick={close}>Register</Link>
          </>
        )}

        {user?.role === "student" && (
          <>
            <Link to="/"                 onClick={close}>Quizzes</Link>
            <Link to="/dashboard"        onClick={close}>Dashboard</Link>
            <Link to="/analytics"        onClick={close}>My Progress</Link>
            <Link to="/leaderboard"      onClick={close}>Leaderboard</Link>
            <Link to="/recommendations"  onClick={close}>For You</Link>
            <button onClick={handleLogout}>Logout</button>
          </>
        )}

        {user?.role === "instructor" && (
          <>
            <Link to="/create-quiz"          onClick={close}>Create Quiz</Link>
            <Link to="/instructor/analytics" onClick={close}>Analytics</Link>
            <Link to="/admin"                onClick={close}>Admin</Link>
            <button onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}
