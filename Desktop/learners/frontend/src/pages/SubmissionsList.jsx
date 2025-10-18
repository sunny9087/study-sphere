// src/pages/SubmissionsList.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../utils/api";

export default function SubmissionsList(){
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(()=>{ load(); }, []);

  async function load(){
    try{
      setLoading(true);
      const res = await api.get("/submissions");
      setSubs(res.data || []);
    }catch(e){
      console.error(e);
      alert(e.response?.data?.msg || e.message);
    }finally{ setLoading(false); }
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Submissions</h2>
      {loading ? <div>Loading…</div> : (
        <div className="grid gap-3">
          {subs.map(s => (
            <div key={s.id} className="card flex justify-between items-center">
              <div>
                <div className="font-semibold">Submission #{s.id} — Assignment {s.assignmentId}</div>
                <div className="text-sm text-gray-600">Student: {s.student?.name || s.studentId}</div>
                {s.text && <div className="mt-1 text-sm">{s.text}</div>}
                {s.fileUrl && <div className="mt-1 text-sm"><a target="_blank" rel="noreferrer" href={`${(import.meta.env.VITE_API_URL || 'http://localhost:5000')}${s.fileUrl}`} className="text-indigo-600">Download file</a></div>}
                {s.gradeValue != null && <div className="mt-1 text-sm text-green-700">Grade: {s.gradeValue} — {s.gradeFeedback}</div>}
              </div>
              {(user?.role === 'teacher' || user?.role === 'admin') && (
                <div>
                  <Link to={`/submissions/${s.id}/grade`} className="text-sm text-indigo-600">Grade</Link>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
