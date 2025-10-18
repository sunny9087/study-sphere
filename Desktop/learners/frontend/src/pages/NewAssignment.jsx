// src/pages/NewAssignment.jsx
import React, { useEffect, useState } from "react";
import api from "../utils/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function NewAssignment(){
  const nav = useNavigate();
  const { user } = useAuth() || {};
  const [form, setForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    courseId: "",
  });
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  useEffect(()=>{ load(); }, []);

  async function load(){
    try {
      const res = await api.get("/courses");
      // Only show courses teacher owns (simple client-side filter)
      const all = res.data || [];
      const mine = user ? all.filter(c => c.teacherId && c.teacherId.toString() === user.id.toString()) : all;
      setCourses(mine);
      if (mine.length === 1) setForm(f => ({ ...f, courseId: mine[0].id }));
    } catch (e) {
      console.error(e);
    }
  }

  async function submit(e){
    e.preventDefault(); setErr(""); setLoading(true);
    try {
      if (!form.courseId) throw new Error("Select a course");
      const payload = {
        title: form.title,
        description: form.description,
        dueDate: form.dueDate || null,
        courseId: form.courseId,
      };
      await api.post("/assignments", payload);
      nav(`/courses/${form.courseId}`);
    } catch (e) {
      console.error(e);
      setErr(e.response?.data?.msg || e.message || "Failed to create assignment");
    } finally { setLoading(false); }
  }

  return (
    <div className="card max-w-2xl mx-auto">
      <h2 className="text-xl font-semibold mb-4">Create Assignment</h2>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Course</label>
          <select required value={form.courseId} onChange={e=>setForm({...form,courseId:e.target.value})}
            className="w-full p-2 border rounded">
            <option value="">Select course</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Assignment title</label>
          <input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}
            className="w-full p-2 border rounded" placeholder="Assignment 1: Build an API" />
        </div>

        <div>
          <label className="block text-sm font-medium">Due date</label>
          <input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})}
            className="w-full p-2 border rounded" />
        </div>

        <div>
          <label className="block text-sm font-medium">Description</label>
          <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}
            rows="5" className="w-full p-2 border rounded" />
        </div>

        {err && <div className="text-red-600">{err}</div>}

        <div className="flex items-center gap-3">
          <button type="submit" disabled={loading} className="px-4 py-2 bg-indigo-600 text-white rounded">
            {loading ? "Saving..." : "Create Assignment"}
          </button>
          <button type="button" onClick={()=>nav("/courses")} className="px-3 py-2 border rounded">Cancel</button>
        </div>
      </form>
    </div>
  );
}
