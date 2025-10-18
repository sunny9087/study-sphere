// src/components/RequireAuth.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getToken } from "../utils/auth";
import { useAuth } from "../contexts/AuthContext";

export default function RequireAuth({ children, roles }) {
  const token = getToken();
  const { user } = useAuth();
  const location = useLocation();

  if (!token) {
    // if no token, redirect to login and remember where user came from
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // role enforcement if roles are provided
  if (roles && roles.length && user && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
