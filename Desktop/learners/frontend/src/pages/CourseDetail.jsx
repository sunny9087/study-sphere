// src/pages/CourseDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../utils/api";
import { getToken } from "../utils/auth";
import { useAuth } from "../contexts/AuthContext";

export default function CourseDetail(){
  const { id } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async ()=> {
      try {
        const [cRes, aRes] = await Promise.all([
          api.get(`/courses/${id}`),
          api.get(`/assignments?courseId=${id}`)
        ]);
        if(mounted){
          setCourse(cRes.data);
          setAssignments(aRes.data || []);
        }
      } catch(e){
        console.error(e);
        setMsg("Failed to load course");
      } finally { if(mounted) setLoading(false); }
    })();
    return ()=> mounted = false;
  }, [id]);

  async function enroll(){
    try {
      setMsg(null);
      const token = getToken();
      if(!token){ setMsg("Please login to enroll"); return; }
      const res = await api.post(`/courses/${id}/enroll`, {});
      setMsg(res.data?.msg || "Enrolled");
    } catch(e){
      console.error(e);
      setMsg(e.response?.data?.msg || "Enrollment failed");
    }
  }

  if(loading) return <div className="p-10">Loading…</div>;
  if(!course) return <div className="p-10">Course not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-2xl font-bold text-indigo-700 mb-2">{course.title}</h2>
          <p className="text-gray-600 mb-4">{course.description}</p>

          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-gray-500">
              {course.teacher ? `Teacher: ${course.teacher.name}` : "Teacher info not available"}
            </div>
            <div>
              {user?.role === 'student' && (
                <button
                  onClick={enroll}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  Enroll
                </button>
              )}
            </div>
          </div>

          {msg && <div className="mb-3 text-sm text-red-600">{msg}</div>}

          <h3 className="text-lg font-semibold mb-3">Assignments</h3>
          {assignments.length === 0 ? (
            <div className="text-sm text-gray-500">No assignments yet.</div>
          ) : (
            <ul className="space-y-3">
              {assignments.map(a => (
                <li key={a.id} className="border p-3 rounded-md bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{a.title}</div>
                      <div className="text-xs text-gray-500">Due: {a.dueDate ? new Date(a.dueDate).toLocaleDateString() : "—"}</div>
                    </div>
                    <div>
                      <a href={`/assignments/${a.id}/submit`} className="text-indigo-600 hover:underline text-sm">Submit</a>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
