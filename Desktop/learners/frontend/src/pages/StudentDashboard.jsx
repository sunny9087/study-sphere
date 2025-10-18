// src/pages/StudentDashboard.jsx
import React, { useEffect, useState } from "react";
import api from "../utils/api";
import { PieChart, Pie, Tooltip, ResponsiveContainer, Cell } from "recharts";

export default function StudentDashboard() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const res = await api.get("/submissions");
      setSubmissions(res.data || []);
    } catch (error) {
      console.error("Error loading submissions:", error);
    } finally {
      setLoading(false);
    }
  }

  const graded = submissions.filter((s) => s.gradeValue != null).length;
  const ungraded = submissions.length - graded;
  const data = [
    { name: "Graded", value: graded },
    { name: "Pending", value: ungraded },
  ];
  const COLORS = ["#4F46E5", "#A5B4FC"];

  return (
    <div className="p-6 animate-fadeIn">
      <h2 className="text-2xl font-bold mb-6 text-indigo-800 animate-slideDown">My Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg hover-lift animate-slideInLeft">
          <h3 className="font-semibold mb-4 text-xl text-gray-800">Assignment Progress</h3>
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin h-10 w-10 border-4 border-indigo-500 rounded-full border-t-transparent"></div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={data} dataKey="value" nameKey="name" label>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}

          <p className="mt-4 text-gray-600 text-center">
            You've completed <b className="text-indigo-600">{graded}</b> assignments out of{" "}
            <b className="text-indigo-600">{submissions.length}</b>.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg hover-lift animate-slideInRight">
          <h3 className="font-semibold mb-4 text-xl text-gray-800">Quick Stats</h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-indigo-50 p-4 rounded-lg text-center stagger-item animate-fadeIn">
              <p className="text-sm text-gray-500">Total Courses</p>
              <p className="text-3xl font-bold text-indigo-600">3</p>
            </div>
            
            <div className="bg-purple-50 p-4 rounded-lg text-center stagger-item animate-fadeIn">
              <p className="text-sm text-gray-500">Assignments</p>
              <p className="text-3xl font-bold text-purple-600">{submissions.length}</p>
            </div>
            
            <div className="bg-pink-50 p-4 rounded-lg text-center stagger-item animate-fadeIn">
              <p className="text-sm text-gray-500">Completed</p>
              <p className="text-3xl font-bold text-pink-600">{graded}</p>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg text-center stagger-item animate-fadeIn">
              <p className="text-sm text-gray-500">Pending</p>
              <p className="text-3xl font-bold text-blue-600">{ungraded}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 bg-white p-6 rounded-xl shadow-lg hover-lift animate-slideUp">
        <h3 className="font-semibold mb-4 text-xl text-gray-800">Recent Activity</h3>
        {submissions.length > 0 ? (
          <div className="space-y-3">
            {submissions.slice(0, 3).map((submission, index) => (
              <div 
                key={submission.id || index} 
                className={`p-3 border-l-4 ${submission.gradeValue ? 'border-green-500 bg-green-50' : 'border-yellow-500 bg-yellow-50'} rounded-r-lg stagger-item animate-fadeIn`}
              >
                <p className="font-medium">{submission.assignmentTitle || 'Assignment'}</p>
                <p className="text-sm text-gray-600">
                  {submission.gradeValue 
                    ? `Graded: ${submission.gradeValue}/100` 
                    : 'Pending review'}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No recent activity</p>
        )}
      </div>
    </div>
  );
}
