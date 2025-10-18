import React, { useState } from "react";
import api from "../utils/api";

export default function GradeModal({ submission, onClose, onGraded }){
  const [grade, setGrade] = useState(submission.gradeValue || "");
  const [feedback, setFeedback] = useState(submission.gradeFeedback || "");
  const [loading, setLoading] = useState(false);
  async function submit(){
    setLoading(true);
    try {
      await api.post(`/submissions/${submission.id}/grade`, { gradeValue: grade, gradeFeedback: feedback });
      onGraded();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.msg || err.message);
    } finally { setLoading(false); }
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold mb-3">Grade Submission #{submission.id}</h3>
        <label className="block mb-2">
          <div className="text-sm">Grade (0-100)</div>
          <input value={grade} onChange={e=>setGrade(e.target.value)} type="number" className="w-full p-2 border rounded" />
        </label>
        <label className="block mb-4">
          <div className="text-sm">Feedback</div>
          <textarea value={feedback} onChange={e=>setFeedback(e.target.value)} rows={4} className="w-full p-2 border rounded" />
        </label>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-3 py-1 border rounded">Cancel</button>
          <button onClick={submit} disabled={loading} className="px-3 py-1 bg-indigo-600 text-white rounded">
            {loading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
