# QuizMaster Learning App — Sprint 1 + Sprint 2 (Complete)

A full-stack MERN web application built for the Experiential Learning Assignment,



## Tech Stack
- **Frontend:** React.js, React Router, Recharts, Axios, Tailwind-style CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Atlas free tier)
- **Auth:** JWT + bcrypt

---

## Project Structure
```
quizmaster-app/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── middleware/auth.js        # JWT auth + role check
│   ├── models/
│   │   ├── User.js               # User schema
│   │   ├── Quiz.js               # Quiz + Question schema
│   │   └── Attempt.js            # Attempt log schema
│   ├── routes/
│   │   ├── authRoutes.js         # Register / Login
│   │   ├── quizRoutes.js         # Create / Browse quizzes
│   │   ├── attemptRoutes.js      # Submit quiz / scoring engine
│   │   ├── analyticsRoutes.js    # Performance data (Sprint 2)
│   │   ├── leaderboardRoutes.js  # Rankings + badges (Sprint 2)
│   │   ├── recommendationRoutes.js # Weak topic recs (Sprint 2)
│   │   └── adminRoutes.js        # Quiz toggle + user list (Sprint 2)
│   └── server.js                 # App entry point
│
└── frontend/
    └── src/
        ├── api/axios.js          # Shared API client
        ├── context/AuthContext.js # Login state manager
        ├── components/
        │   ├── Navbar.js         # Responsive nav bar
        │   └── ProtectedRoute.js # Route access control
        ├── pages/
        │   ├── Login.js          # Sprint 1
        │   ├── Register.js
        │   ├── BrowseQuizzes.js
        │   ├── CreateQuiz.js
        │   ├── AttemptQuiz.js
        │   ├── ScoreSummary.js
        │   ├── Dashboard.js
        │   └── sprint2/
        │       ├── Analytics.js          # Sprint 2
        │       ├── InstructorAnalytics.js
        │       ├── Leaderboard.js
        │       ├── Recommendations.js
        │       └── AdminPanel.js
        ├── App.js                # All routes
        ├── index.js
        └── index.css             # Global styles + mobile responsive
```

---


## How to Use It

**As Instructor:**
1. Register → choose role: Instructor
2. Click "Create Quiz" → add questions → Publish
3. Click "Analytics" → see attempt stats and per-question chart
4. Click "Admin" → deactivate quizzes / view all users

**As Student:**
1. Register → choose role: Student
2. Browse quizzes → Start Quiz → answer questions → Submit
3. View score summary with explanations and badge earned
4. Click "My Progress" → see your score trend chart
5. Click "Leaderboard" → see your rank and badge
6. Click "For You" → get personalised quiz recommendations

