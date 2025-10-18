// src/pages/NewCourse.jsx
import React, { useState } from "react";
import api from "../utils/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function NewCourse(){
  const nav = useNavigate();
  const { user } = useAuth() || {};
  const [form, setForm] = useState({
    title: "",
    description: "",
    duration: "",
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e){
    e.preventDefault();
    setErr(""); setLoading(true);
    try {
      // teacherId will be set by backend if needed; we include teacherId if available
      const payload = { ...form, teacherId: user?.id };
      const res = await api.post("/courses", payload);
      // navigate to the created course detail if API returns id
      const id = res.data?.id;
      nav(id ? `/courses/${id}` : "/courses");
    } catch (e) {
      console.error(e);
      setErr(e.response?.data?.msg || e.message || "Failed to create course");
    } finally { setLoading(false); }
  }

  return (
    <div className="card max-w-2xl mx-auto">
      <h2 className="text-xl font-semibold mb-4">Create New Course</h2>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Title</label>
          <input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}
            className="w-full p-2 border rounded" placeholder="Intro to Node.js" />
        </div>

        <div>
          <label className="block text-sm font-medium">Duration</label>
          <input value={form.duration} onChange={e=>setForm({...form,duration:e.target.value})}
            className="w-full p-2 border rounded" placeholder="6 weeks" />
        </div>

        <div>
          <label className="block text-sm font-medium">Short description</label>
          <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}
            rows="5" className="w-full p-2 border rounded" placeholder="What students will learn..." />
        </div>

        {err && <div className="text-red-600">{err}</div>}

        <div className="flex items-center gap-3">
          <button type="submit" disabled={loading} className="px-4 py-2 bg-indigo-600 text-white rounded">
            {loading ? "Creating..." : "Create Course"}
          </button>
          <button type="button" onClick={()=>nav("/courses")} className="px-3 py-2 border rounded">Cancel</button>
        </div>
      </form>
    </div>
  );
}
