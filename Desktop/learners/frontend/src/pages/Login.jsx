// src/pages/Login.jsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../contexts/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "", collegeId: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function onChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password) {
      setError("Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);
      const params = new URLSearchParams(window.location.search);
      const collegeId = params.get("college") || form.collegeId || undefined;
      const res = await api.post("/auth/login", {
        email: form.email,
        password: form.password,
        collegeId,
      });
      // server returns { token: "..."}
      const payload = await login(res.data.token);
      const next = payload?.role === "teacher" ? "/teacher/dashboard" : payload?.role === "student" ? "/student/dashboard" : "/";
      navigate(next, { replace: true });
    } catch (err) {
      console.error(err);
      const msg = err?.response?.data?.msg || err?.response?.data?.error || err.message || "Login failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white shadow-md rounded-lg overflow-hidden">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-1">Welcome back</h1>
          <p className="text-sm text-gray-500 mb-6">Sign in to continue to StudySphere</p>

          {error && (
            <div className="mb-4 text-sm text-red-700 bg-red-50 px-4 py-2 rounded">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                name="email"
                value={form.email}
                onChange={onChange}
                type="email"
                autoComplete="email"
                className="w-full border-gray-200 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                name="password"
                value={form.password}
                onChange={onChange}
                type="password"
                autoComplete="current-password"
                className="w-full border-gray-200 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Your password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-md font-medium"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            New here?{" "}
            <Link to="/register" className="text-indigo-600 hover:text-indigo-700 font-medium">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
