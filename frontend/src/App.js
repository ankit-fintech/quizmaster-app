// App.js — central route map for the whole app (Sprint 1 + Sprint 2)

import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider }   from "./context/AuthContext";
import Navbar             from "./components/Navbar";
import ProtectedRoute     from "./components/ProtectedRoute";

// Sprint 1 pages
import Login          from "./pages/Login";
import Register       from "./pages/Register";
import BrowseQuizzes  from "./pages/BrowseQuizzes";
import CreateQuiz     from "./pages/CreateQuiz";
import AttemptQuiz    from "./pages/AttemptQuiz";
import ScoreSummary   from "./pages/ScoreSummary";
import Dashboard      from "./pages/Dashboard";

// Sprint 2 pages
import Analytics            from "./pages/sprint2/Analytics";
import InstructorAnalytics  from "./pages/sprint2/InstructorAnalytics";
import Leaderboard          from "./pages/sprint2/Leaderboard";
import Recommendations      from "./pages/sprint2/Recommendations";
import AdminPanel           from "./pages/sprint2/AdminPanel";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          {/* Public */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Student routes */}
          <Route path="/"    element={<ProtectedRoute><BrowseQuizzes /></ProtectedRoute>} />
          <Route path="/quiz/:id"        element={<ProtectedRoute><AttemptQuiz /></ProtectedRoute>} />
          <Route path="/quiz/:id/result" element={<ProtectedRoute><ScoreSummary /></ProtectedRoute>} />
          <Route path="/dashboard"       element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

          {/* Sprint 2 — student */}
          <Route path="/analytics"       element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
          <Route path="/leaderboard"     element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
          <Route path="/recommendations" element={<ProtectedRoute><Recommendations /></ProtectedRoute>} />

          {/* Instructor routes */}
          <Route path="/create-quiz" element={<ProtectedRoute instructorOnly><CreateQuiz /></ProtectedRoute>} />

          {/* Sprint 2 — instructor */}
          <Route path="/instructor/analytics"         element={<ProtectedRoute instructorOnly><InstructorAnalytics /></ProtectedRoute>} />
          <Route path="/instructor/analytics/:quizId" element={<ProtectedRoute instructorOnly><InstructorAnalytics /></ProtectedRoute>} />
          <Route path="/admin"                        element={<ProtectedRoute instructorOnly><AdminPanel /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
