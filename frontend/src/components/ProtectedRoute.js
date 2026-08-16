// components/ProtectedRoute.js
// Wraps a page so only logged-in users (or instructors) can access it

import { Navigate } from "react-router-dom";
import { useAuth }  from "../context/AuthContext";

export default function ProtectedRoute({ children, instructorOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return <p style={{ textAlign: "center", marginTop: 40 }}>Loading...</p>;
  if (!user)   return <Navigate to="/login" replace />;
  if (instructorOnly && user.role !== "instructor") return <Navigate to="/" replace />;
  return children;
}
