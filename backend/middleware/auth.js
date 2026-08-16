// middleware/auth.js
// Security checks that run before any protected route.
// requireAuth  — checks the user is logged in (has a valid token)
// requireInstructor — checks the logged-in user is an instructor

const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided. Please log in." });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role, name }
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token. Please log in again." });
  }
}

function requireInstructor(req, res, next) {
  if (req.user.role !== "instructor") {
    return res.status(403).json({ message: "Access denied. Instructors only." });
  }
  next();
}

module.exports = { requireAuth, requireInstructor };
