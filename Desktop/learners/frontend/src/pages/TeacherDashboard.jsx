// src/pages/TeacherDashboard.jsx
import React, { useEffect, useState } from "react";
import api from "../utils/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useAuth } from "../contexts/AuthContext";

export default function TeacherDashboard() {
  const [courses, setCourses] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const c = await api.get("/courses");
    const s = await api.get("/submissions");
    setCourses(c.data || []);
    setSubmissions(s.data || []);
  }

  const myCourses = courses.filter((c) => String(c.teacherId) === String(user?.id));
  const submissionsPerCourse = myCourses.map((c) => ({
    name: c.title,
    count: submissions.filter((s) => s.assignment?.courseId === c.id).length,
  }));

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Teacher Dashboard</h2>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded shadow">
          <h3 className="font-semibold mb-2">📚 Courses Created</h3>
          <p className="text-4xl font-bold text-indigo-600">{myCourses.length}</p>
        </div>

        <div className="bg-white p-5 rounded shadow">
          <h3 className="font-semibold mb-2">🧾 Total Submissions</h3>
          <p className="text-4xl font-bold text-indigo-600">{submissions.length}</p>
        </div>
      </div>

      <div className="mt-8 bg-white p-5 rounded shadow">
        <h3 className="font-semibold mb-3">Submissions per Course</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={submissionsPerCourse}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#6366F1" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
