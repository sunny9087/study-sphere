import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../utils/api";

export default function GradeSubmission() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [submission, setSubmission] = useState(null);
  const [gradeValue, setGradeValue] = useState("");
  const [gradeFeedback, setGradeFeedback] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadSubmission();
  }, []);

  async function loadSubmission() {
    try {
      setLoading(true);
      const res = await api.get(`/submissions/${id}`);
      setSubmission(res.data);
      if (res.data.gradeValue) setGradeValue(res.data.gradeValue);
      if (res.data.gradeFeedback) setGradeFeedback(res.data.gradeFeedback);
    } catch (err) {
      console.error(err);
      setError("Failed to load submission");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!gradeValue) {
      setError("Please enter a grade");
      return;
    }

    try {
      setSaving(true);
      setError("");
      await api.post(`/submissions/${id}/grade`, {
        gradeValue: parseFloat(gradeValue),
        gradeFeedback: gradeFeedback.trim() || null,
        maxPoints: submission.Assignment?.maxPoints || 100
      });
      setMsg("Grade saved successfully!");
      setTimeout(() => {
        navigate("/grading-dashboard");
      }, 1500);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.msg || "Failed to save grade");
    } finally {
      setSaving(false);
    }
  }

  const getGradeColor = (grade, maxPoints) => {
    const percentage = (grade / maxPoints) * 100;
    if (percentage >= 90) return 'text-green-600 bg-green-50 border-green-200';
    if (percentage >= 80) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (percentage >= 70) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    if (percentage >= 60) return 'text-orange-600 bg-orange-50 border-orange-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getGradeLetter = (grade, maxPoints) => {
    const percentage = (grade / maxPoints) * 100;
    if (percentage >= 90) return 'A';
    if (percentage >= 80) return 'B';
    if (percentage >= 70) return 'C';
    if (percentage >= 60) return 'D';
    return 'F';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading submission...</p>
        </div>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Submission not found</h1>
          <p className="mt-2 text-gray-600">The submission you're looking for doesn't exist.</p>
          <Link to="/grading-dashboard" className="mt-4 inline-block bg-indigo-600 text-white px-4 py-2 rounded-lg">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Grade Submission</h1>
              <p className="mt-1 text-sm text-gray-500">Review and grade student work</p>
            </div>
            <Link
              to="/grading-dashboard"
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Submission Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Student Info */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Student Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500">Student Name</label>
                  <p className="mt-1 text-sm text-gray-900">{submission.student?.name || 'Unknown'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Email</label>
                  <p className="mt-1 text-sm text-gray-900">{submission.student?.email || 'Unknown'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Assignment</label>
                  <p className="mt-1 text-sm text-gray-900">{submission.Assignment?.title || 'Unknown'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Submitted</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {new Date(submission.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Submission Content */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Submission Content</h3>
              {submission.text ? (
                <div className="prose max-w-none">
                  <div className="bg-gray-50 rounded-lg p-4 border">
                    <pre className="whitespace-pre-wrap text-sm text-gray-900 font-mono">
                      {submission.text}
                    </pre>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 italic">No text content provided</p>
              )}
              
              {submission.fileUrl && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-500 mb-2">Attached File</label>
                  <a
                    href={submission.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Download File
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Grading Panel */}
          <div className="space-y-6">
            {/* Current Grade Display */}
            {submission.gradeValue !== null && (
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Grade</h3>
                <div className={`text-center p-4 rounded-lg border-2 ${getGradeColor(submission.gradeValue, submission.Assignment?.maxPoints || 100)}`}>
                  <div className="text-3xl font-bold">
                    {submission.gradeValue}/{submission.Assignment?.maxPoints || 100}
                  </div>
                  <div className="text-lg font-medium">
                    {getGradeLetter(submission.gradeValue, submission.Assignment?.maxPoints || 100)}
                  </div>
                  <div className="text-sm opacity-75">
                    {Math.round((submission.gradeValue / (submission.Assignment?.maxPoints || 100)) * 100)}%
                  </div>
                </div>
                {submission.gradedAt && (
                  <p className="mt-2 text-xs text-gray-500 text-center">
                    Graded on {new Date(submission.gradedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            )}

            {/* Grading Form */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {submission.gradeValue !== null ? 'Update Grade' : 'Grade Submission'}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Grade (out of {submission.Assignment?.maxPoints || 100})
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={submission.Assignment?.maxPoints || 100}
                    step="0.1"
                    value={gradeValue}
                    onChange={(e) => setGradeValue(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter grade"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Feedback (Optional)
                  </label>
                  <textarea
                    value={gradeFeedback}
                    onChange={(e) => setGradeFeedback(e.target.value)}
                    rows={4}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Provide feedback to the student..."
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                {msg && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-sm text-green-600">{msg}</p>
                  </div>
                )}

                <div className="flex space-x-3">
                  <button
                    type="submit"
                    disabled={saving || !gradeValue}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    {saving ? 'Saving...' : (submission.gradeValue !== null ? 'Update Grade' : 'Submit Grade')}
                  </button>
                  <Link
                    to="/grading-dashboard"
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </Link>
                </div>
              </form>
            </div>

            {/* Quick Grade Buttons */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Grade</h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'A+', value: 95, color: 'bg-green-100 text-green-800 hover:bg-green-200' },
                  { label: 'A', value: 90, color: 'bg-green-100 text-green-800 hover:bg-green-200' },
                  { label: 'B+', value: 85, color: 'bg-blue-100 text-blue-800 hover:bg-blue-200' },
                  { label: 'B', value: 80, color: 'bg-blue-100 text-blue-800 hover:bg-blue-200' },
                  { label: 'C+', value: 75, color: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' },
                  { label: 'C', value: 70, color: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' },
                  { label: 'D', value: 60, color: 'bg-orange-100 text-orange-800 hover:bg-orange-200' },
                  { label: 'F', value: 50, color: 'bg-red-100 text-red-800 hover:bg-red-200' }
                ].map((grade) => (
                  <button
                    key={grade.label}
                    onClick={() => setGradeValue(grade.value)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${grade.color}`}
                  >
                    {grade.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}