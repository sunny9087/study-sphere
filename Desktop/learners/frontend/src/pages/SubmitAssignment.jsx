// src/pages/SubmitAssignment.jsx
import React, { useState } from "react";
import api from "../utils/api"; // your axios instance (should include token)
import { useParams, useNavigate } from "react-router-dom";

export default function SubmitAssignment(){
  const { id } = useParams(); // assignment id from route /assignments/:id/submit
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const nav = useNavigate();

  async function handleSubmit(e){
    e.preventDefault();
    setMsg("");

    try {
      // if user selected a file => use FormData (multipart)
      if (file) {
        const form = new FormData();
        form.append("assignmentId", id);
        form.append("file", file);
        if (text) form.append("text", text);

        // axios instance should send Authorization automatically; otherwise include headers
        await api.post("/submissions", form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        // fallback to JSON payload
        await api.post("/submissions", {
          assignmentId: Number(id),
          text: text || null,
        });
      }

      setMsg("Submitted successfully");
      setTimeout(()=>nav("/submissions"), 700);
    } catch (err) {
      console.error("Submission error:", err);
      const serverMsg = err.response?.data?.msg || err.response?.data?.error || err.message;
      setMsg(serverMsg || "Submission failed");
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-4">Submit Assignment #{id}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Upload File (optional)</label>
          <input type="file" onChange={e => setFile(e.target.files[0] || null)} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Additional notes</label>
          <textarea value={text} onChange={e => setText(e.target.value)} rows={6}
            className="w-full p-2 border rounded" placeholder="Write anything you want the teacher to know..." />
        </div>

        {msg && <div className={`text-sm ${msg.toLowerCase().includes('success') ? 'text-green-700' : 'text-red-600'}`}>{msg}</div>}

        <div>
          <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">Submit</button>
        </div>
      </form>
    </div>
  );
}
