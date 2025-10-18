import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

export default function StudentGrades() {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadGrades();
  }, [filter]);

  async function loadGrades() {
    try {
      setLoading(true);
      const res = await api.get('/submissions');
      const submissions = res.data;
      
      // Filter by status
      let filteredSubmissions = submissions;
      if (filter === 'graded') {
        filteredSubmissions = submissions.filter(s => s.gradeValue !== null);
      } else if (filter === 'pending') {
        filteredSubmissions = submissions.filter(s => s.gradeValue === null);
      }
      
      setGrades(filteredSubmissions);
      
      // Calculate stats
      const gradedSubmissions = submissions.filter(s => s.gradeValue !== null);
      if (gradedSubmissions.length > 0) {
        const totalPoints = gradedSubmissions.reduce((sum, s) => sum + s.gradeValue, 0);
        const maxPoints = gradedSubmissions.reduce((sum, s) => sum + (s.assignment?.maxPoints || 100), 0);
        const averageGrade = (totalPoints / maxPoints) * 100;
        
        setStats({
          totalAssignments: submissions.length,
          gradedAssignments: gradedSubmissions.length,
          averageGrade: Math.round(averageGrade * 100) / 100,
          totalPoints,
          maxPoints
        });
      }
    } catch (err) {
      console.error('Failed to load grades:', err);
    } finally {
      setLoading(false);
    }
  }

  const getGradeColor = (grade, maxPoints) => {
    const safeMax = Number(maxPoints) > 0 ? Number(maxPoints) : 100;
    const percentage = (grade / safeMax) * 100;
    if (percentage >= 90) return 'text-green-600 bg-green-50 border-green-200';
    if (percentage >= 80) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (percentage >= 70) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    if (percentage >= 60) return 'text-orange-600 bg-orange-50 border-orange-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getGradeLetter = (grade, maxPoints) => {
    const safeMax = Number(maxPoints) > 0 ? Number(maxPoints) : 100;
    const percentage = (grade / safeMax) * 100;
    if (percentage >= 90) return 'A';
    if (percentage >= 80) return 'B';
    if (percentage >= 70) return 'C';
    if (percentage >= 60) return 'D';
    return 'F';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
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
              <h1 className="text-3xl font-bold text-gray-900">My Grades</h1>
              <p className="mt-1 text-sm text-gray-500">Track your academic progress</p>
            </div>
            <Link
              to="/student-assignments"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              View Assignments
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Assignments</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.totalAssignments}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Graded</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.gradedAssignments}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Average Grade</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.averageGrade}%</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-200">
          <div className="flex flex-wrap gap-4 items-center">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Status</label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="all">All Submissions</option>
                <option value="graded">Graded</option>
                <option value="pending">Pending</option>
              </select>
            </div>
            <button
              onClick={loadGrades}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Grades List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Grade History</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {grades.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No submissions found</h3>
                <p className="mt-1 text-sm text-gray-500">No submissions match your current filters.</p>
              </div>
            ) : (
              grades.map((submission) => (
                <div key={submission.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4">
                        <div>
                          <h4 className="text-sm font-medium text-gray-900">{submission.assignment?.title || 'Unknown Assignment'}</h4>
                          <p className="text-sm text-gray-500">
                            Submitted: {new Date(submission.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        {submission.text && (
                          <div className="text-sm text-gray-500 max-w-md truncate">
                            <span className="font-medium">Content:</span> {submission.text.substring(0, 100)}...
                          </div>
                        )}
                      </div>
                      {submission.gradeFeedback && (
                        <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm text-gray-700">
                            <span className="font-medium">Feedback:</span> {submission.gradeFeedback}
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center space-x-4">
                      {submission.gradeValue !== null ? (
                        <div className="text-right">
                          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getGradeColor(submission.gradeValue, submission.assignment?.maxPoints || 100)}`}>
                            {submission.gradeValue}/{submission.assignment?.maxPoints || 100} ({getGradeLetter(submission.gradeValue, submission.assignment?.maxPoints || 100)})
                          </div>
                          <p className="mt-1 text-xs text-gray-500">
                            {Math.round((submission.gradeValue / (submission.assignment?.maxPoints || 100)) * 100)}%
                          </p>
                          {submission.gradedAt && (
                            <p className="text-xs text-gray-500">
                              Graded: {new Date(submission.gradedAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="text-right">
                          <span className="px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                            Pending Review
                          </span>
                          <p className="mt-1 text-xs text-gray-500">Awaiting teacher feedback</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
