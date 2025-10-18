import React, { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import api from "../utils/api";
import { Link } from "react-router-dom";

export default function UserProfile() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const isStudent = user?.role === "student";
  const isTeacher = user?.role === "teacher";

  useEffect(() => {
    async function load() {
      if (isStudent) {
        try {
          const [en, subs] = await Promise.all([
            api.get("/courses/me/enrollments"),
            api.get("/submissions"),
          ]);
          setEnrollments(en.data || []);
          setSubmissions(subs.data || []);
        } catch (e) {
          // ignore for now
        }
      }
      if (isTeacher) {
        try {
          const res = await api.get("/courses");
          setAllCourses(res.data || []);
        } catch (e) {
          // ignore for now
        }
      }
    }
    load();
  }, [isStudent, isTeacher]);

  const teachingCourses = isTeacher
    ? (allCourses || []).filter((c) => String(c.teacherId) === String(user?.id))
    : [];

  function formatPublicId(u){
    if(!u || !u.id) return "—";
    const prefix = u.role === "teacher" ? "T" : "S";
    const padded = String(u.id).padStart(4, "0");
    return `${prefix}-${padded}`;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">User Profile</h1>

      <div className="bg-white p-5 rounded shadow mb-6">
        <h2 className="font-semibold mb-2">Details</h2>
        <div className="text-sm text-gray-700">User ID: <b>{formatPublicId(user)}</b></div>
        <div className="text-sm text-gray-700">Name: <b>{user?.name || "—"}</b></div>
        <div className="text-sm text-gray-700">Email: <b>{user?.email || "—"}</b></div>
        <div className="text-sm text-gray-700">Role: <b>{user?.role}</b></div>
        {user?.avatarUrl && (
          <div className="mt-3">
            <img src={`${(import.meta.env.VITE_API_URL || 'http://localhost:5000')}${user.avatarUrl}`} alt="avatar" className="h-16 w-16 rounded-full object-cover" />
          </div>
        )}

        <form className="mt-4" onSubmit={async (e)=>{
          e.preventDefault();
          const input = e.currentTarget.elements.namedItem('avatar');
          if (!input || !input.files || !input.files[0]) return;
          const formData = new FormData();
          formData.append('avatar', input.files[0]);
          try {
            const res = await (await import('../utils/api')).default.post('/auth/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            // Merge into user state; relies on AuthContext keeping user in state
            const url = res.data?.avatarUrl;
            if (url) {
              // quick client-side reflect
              window.location.reload();
            }
          } catch (e) {
            alert('Upload failed');
          }
        }}>
          <label className="block text-sm font-medium mb-1">Upload avatar</label>
          <input name="avatar" type="file" accept="image/*" className="text-sm" />
          <button type="submit" className="ml-2 px-3 py-1 text-sm bg-indigo-600 text-white rounded">Save</button>
        </form>
      </div>

      {isStudent && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-5 rounded shadow">
            <h3 className="font-semibold mb-3">My Enrollments</h3>
            {enrollments.length === 0 ? (
              <div className="text-gray-600 text-sm">No enrollments yet.</div>
            ) : (
              <div className="space-y-3">
                {enrollments.map((e) => {
                  const c = e.Course || e.course || { id: e.courseId, title: "Course" };
                  return (
                    <div key={e.id} className="border rounded p-3">
                      <div className="font-medium">{c.title}</div>
                      <div className="text-xs text-gray-500">Course ID: {c.id}</div>
                      <div className="mt-2">
                        <Link to={`/courses/${c.id}`} className="text-indigo-600 text-sm">Open</Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white p-5 rounded shadow">
            <h3 className="font-semibold mb-3">My Submissions</h3>
            {submissions.length === 0 ? (
              <div className="text-gray-600 text-sm">No submissions yet.</div>
            ) : (
              <div className="space-y-3">
                {submissions.map((s) => (
                  <div key={s.id} className="border rounded p-3">
                    <div className="font-medium">Submission #{s.id}</div>
                    <div className="text-xs text-gray-500">Assignment ID: {s.assignmentId}</div>
                    {s.gradeValue != null && (
                      <div className="text-xs text-green-700 mt-1">Grade: {s.gradeValue} — {s.gradeFeedback}</div>
                    )}
                    {s.fileUrl && (
                      <a className="text-xs text-indigo-600 mt-1 inline-block" href={`${(import.meta.env.VITE_API_URL || 'http://localhost:5000')}${s.fileUrl}`} target="_blank" rel="noreferrer">Download</a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {isTeacher && (
        <div className="bg-white p-5 rounded shadow">
          <h3 className="font-semibold mb-3">Courses I Created</h3>
          {teachingCourses.length === 0 ? (
            <div className="text-gray-600 text-sm">No courses yet.</div>
          ) : (
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {teachingCourses.map((c) => (
                <div key={c.id} className="border rounded p-3">
                  <div className="font-medium">{c.title}</div>
                  <div className="text-xs text-gray-500">Course ID: {c.id}</div>
                  <div className="mt-2">
                    <Link to={`/courses/${c.id}`} className="text-indigo-600 text-sm">Manage</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}


