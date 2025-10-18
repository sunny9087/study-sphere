import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../utils/api";

export default function EmailVerify() {
  const { token } = useParams();
  const [status, setStatus] = useState("pending"); // pending | success | error
  const [message, setMessage] = useState("Verifying your email…");

  useEffect(() => {
    let cancelled = false;
    async function verify() {
      try {
        const res = await api.get(`/auth/verify/${token}`);
        if (!cancelled) {
          if (res.status >= 200 && res.status < 300) {
            setStatus("success");
            setMessage("Your email has been verified. You can now sign in.");
          } else {
            setStatus("error");
            setMessage("Verification failed");
          }
        }
      } catch {
        if (!cancelled) {
          setStatus("error");
          setMessage("Verification failed. Please try again later.");
        }
      }
    }
    if (token) verify();
    return () => { cancelled = true; };
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white shadow-md rounded-lg overflow-hidden">
        <div className="p-6 text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Email Verification</h1>
          <p className={
            status === "success" ? "text-green-700" : status === "error" ? "text-red-700" : "text-gray-600"
          }>
            {message}
          </p>
          <div className="mt-6">
            <Link to="/login" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md">
              Go to Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
