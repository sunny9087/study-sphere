// src/pages/MyCourses.jsx
import React, { useEffect, useState } from "react";
import api from "../utils/api";
import { Link } from "react-router-dom";

export default function MyCourses(){
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(()=>{ load(); }, []);

  async function load(){
    try {
      setLoading(true);
      setError(null);
      const res = await api.get("/courses/me/enrollments"); // expects backend route
      setEnrollments(res.data || []);
    } catch (e) {
      console.error(e);
      setError(e.response?.data?.msg || "Failed to load enrollments");
    } finally { setLoading(false); }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">My Courses</h1>
      {loading ? <div>Loading…</div> : null}
      {error && <div className="text-red-600 mb-2">{error}</div>}
      {!loading && !error && enrollments.length === 0 && (
        <div className="text-gray-600">You are not enrolled in any courses yet.</div>
      )}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mt-4">
        {enrollments.map(e => {
          // backend may include Course object as e.Course or e.course
          const c = e.Course || e.course || { id: e.courseId, title: "Course", description: "" };
          return (
            <div key={e.id} className="bg-white p-4 rounded shadow-sm">
              <div className="font-semibold text-lg">{c.title}</div>
              <div className="text-sm text-gray-500 mt-1">{c.description}</div>
              <div className="mt-3 flex gap-2">
                <Link to={`/courses/${c.id}`} className="text-indigo-600 text-sm">Open course</Link>
                <Link to={`/assignments`} className="text-sm text-gray-600">Assignments</Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
