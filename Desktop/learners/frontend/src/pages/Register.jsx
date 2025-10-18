// src/pages/Register.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../contexts/AuthContext";

export default function Register() {
  // After verification flow, we don't auto-login here
  useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student", collegeId: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isCollegePreset, setIsCollegePreset] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");

  // If a college is specified in the URL, prefill a fixed password as requested
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const collegeId = params.get("college");
    if (collegeId) {
      setForm(prev => ({ ...prev, password: "123456789", collegeId }));
      setIsCollegePreset(true);
      return;
    }
    // Fallback: try previously selected college from localStorage
    try {
      const raw = localStorage.getItem("selectedCollege");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.id) {
          setForm(prev => ({ ...prev, collegeId: parsed.id }));
        }
      }
    } catch { /* ignore */ }
  }, []);

  const mustHaveCollege = useMemo(() => form.role === "student", [form.role]);

  function onChange(e) {
    setForm(prev => {
      const newForm = { ...prev, [e.target.name]: e.target.value };
      console.log("Form updated:", newForm);
      return newForm;
    });
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.name || !form.email || !form.password) {
      setError("Please fill all fields.");
      return;
    }
    console.log("Validation check:", { mustHaveCollege, collegeId: form.collegeId, role: form.role });
    if (mustHaveCollege && !form.collegeId) {
      setError("Please enter your college ID.");
      return;
    }

    try {
      setLoading(true);
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
      };
      
      // Always include collegeId for students
      if (form.role === "student" && form.collegeId) {
        payload.collegeId = form.collegeId;
      }
      
      console.log("Registration payload:", payload);
      const res = await api.post("/auth/register", payload);
      // New flow: we send a verification email and block login until verified
      setVerifyMessage(res.data?.msg || "Registration successful. Please verify your email.");
      if (res.data?.emailPreviewUrl) setPreviewUrl(res.data.emailPreviewUrl);
    } catch (err) {
      console.error(err);
      const msg = err?.response?.data?.msg || err?.response?.data?.error || err.message || "Registration failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white shadow-md rounded-lg overflow-hidden">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-1">Create account</h1>
          <p className="text-sm text-gray-500 mb-6">Start learning — pick a role and join StudySphere</p>

          {error && (
            <div className="mb-4 text-sm text-red-700 bg-red-50 px-4 py-2 rounded">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            {verifyMessage && (
              <div className="mb-2 text-sm text-green-700 bg-green-50 px-4 py-2 rounded">
                {verifyMessage}
                {previewUrl && (
                  <div className="mt-1">
                    <a href={previewUrl} target="_blank" rel="noreferrer" className="text-indigo-700 underline">Open email preview</a>
                  </div>
                )}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
              <input
                name="name"
                value={form.name}
                onChange={onChange}
                type="text"
                className="w-full border-gray-200 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Jane Doe"
              />
            </div>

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
                autoComplete="new-password"
                className="w-full border-gray-200 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100"
                placeholder="Choose a strong password"
                disabled={isCollegePreset}
              />
              {isCollegePreset && (
                <p className="mt-1 text-xs text-gray-500">Password preset to 123456789 for college registration.</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select
                name="role"
                value={form.role}
                onChange={onChange}
                className="w-full border-gray-200 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
              </select>
            </div>

            {form.role === "student" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">College ID</label>
                <input
                  name="collegeId"
                  value={form.collegeId}
                  onChange={onChange}
                  type="text"
                  className="w-full border-gray-200 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Enter your college ID (e.g., 123)"
                  required
                />
                <p className="mt-1 text-xs text-gray-500">Required for student registration</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-md font-medium"
            >
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link to="/login" className="text-indigo-600 hover:text-indigo-700 font-medium">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
