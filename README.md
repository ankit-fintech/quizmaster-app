# QuizMaster Learning App — Sprint 1 + Sprint 2 (Complete)

A full-stack MERN web application built for the BITS Pilani Agile Software
Processes (ZG544) Experiential Learning Assignment, Project #19.

---

## What's Inside

### Sprint 1 Features
| User Story | Feature |
|---|---|
| US-01 | Student registration and login |
| US-02 | Instructor login with role-based access |
| US-03 | Instructor creates quizzes (MCQ, True/False) |
| US-04 | Time limit and difficulty level per quiz |
| US-05 | Browse and filter quizzes by subject/difficulty |
| US-06 | Attempt quiz with countdown timer |
| US-07 | Score summary with correct answers and explanations |
| US-08 | Attempt logging to database |
| US-09 | Student dashboard with quiz history |

### Sprint 2 Features
| User Story | Feature |
|---|---|
| US-10 | Student performance line chart (score trend over time) |
| US-11 | Instructor analytics — avg score + per-question bar chart |
| US-12 | Global and per-quiz leaderboard (top 10) |
| US-13 | Gold / Silver / Bronze badges + rank display |
| US-14 | Quiz recommendations based on weak topics |
| US-15 | Retake suggestions for scores below 60% |
| US-16 | Fully mobile-responsive layout (hamburger menu) |
| US-17 | Admin panel — deactivate quizzes, view users and all attempts |

---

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

## Setup Instructions

### Step 1 — Get MongoDB Atlas (free)
1. Sign up at https://www.mongodb.com/cloud/atlas/register
2. Create a free M0 cluster
3. Create a database user (username + password)
4. Network Access → Add IP → Allow from anywhere (0.0.0.0/0)
5. Connect → Drivers → copy the connection string
6. Replace `<password>` and add `/quizmaster` at the end:
   `mongodb+srv://yourname:yourpassword@cluster0.xxx.mongodb.net/quizmaster`

### Step 2 — Backend
```bash
cd backend
npm install
cp .env.example .env
# Fill in MONGO_URI and JWT_SECRET in .env
npm run dev
```
You should see:
```
Server running on http://localhost:5000
MongoDB connected successfully
```

### Step 3 — Frontend (open a second terminal)
```bash
cd frontend
npm install
cp .env.example .env
npm start
```
Opens automatically at http://localhost:3000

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

---

## Deployment (for Sprint 2 demo)

**Backend → Heroku or Render**
- Set environment variables: MONGO_URI, JWT_SECRET, PORT
- Push code and deploy

**Frontend → Netlify**
- Set environment variable: REACT_APP_API_URL=https://your-backend.com/api
- Build command: npm run build
- Publish directory: build

---

## GitHub Tags
- `v1.0-sprint1` — Sprint 1 complete (US-01 to US-09)
- `v2.0-sprint2` — Sprint 2 complete (US-01 to US-17)
