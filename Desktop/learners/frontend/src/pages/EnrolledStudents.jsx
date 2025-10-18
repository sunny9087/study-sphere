// frontend/src/pages/EnrolledStudents.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../utils/api";

export default function EnrolledStudents() {
  const { id } = useParams(); // course id
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await api.get(`/courses/${id}/students`);
        if (!mounted) return;
        setStudents(res.data || []);
      } catch (err) {
        console.error("Load students error", err);
        setError(err.response?.data?.msg || err.message || "Failed to load students");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  if (loading) return <div className="p-8 text-center">Loading students…</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold">Enrolled Students</h2>
          <Link to={`/courses/${id}`} className="text-sm text-indigo-600">Back to Course</Link>
        </div>

        {students.length === 0 ? (
          <div className="text-gray-500">No students enrolled yet.</div>
        ) : (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs text-gray-600">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Enrolled At</th>
                </tr>
              </thead>
              <tbody>
                {students.map(s => (
                  <tr key={s.enrollmentId} className="border-t">
                    <td className="px-4 py-3">{s.name || "—"}</td>
                    <td className="px-4 py-3">{s.email || "—"}</td>
                    <td className="px-4 py-3">{s.role}</td>
                    <td className="px-4 py-3">{s.enrolledAt ? new Date(s.enrolledAt).toLocaleString() : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
