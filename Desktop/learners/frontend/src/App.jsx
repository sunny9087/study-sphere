// src/App.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Courses from "./pages/Courses";
import NewCourse from "./pages/NewCourse";
import NewAssignment from "./pages/NewAssignment";
import SubmitAssignment from "./pages/SubmitAssignment";
import SubmissionsList from "./pages/SubmissionsList";
import GradeSubmission from "./pages/GradeSubmission";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import RequireAuth from "./components/RequireAuth";
import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import CourseDetail from "./pages/CourseDetail";
import Navbar from "./components/Navbar";
import MyCourses from "./pages/MyCourses";
import EnrolledStudents from "./pages/EnrolledStudents";
import AdminAnalytics from "./pages/AdminAnalytics";
import UserProfile from "./pages/UserProfile";
import StudentAssignments from "./pages/StudentAssignments";

import EmailVerify from "./pages/EmailVerify";
import VerifyRequired from "./pages/VerifyRequired";
import GradingDashboard from "./pages/GradingDashboard";
import StudentGrades from "./pages/StudentGrades";


function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      {/* Full width main container */}
      <main className="flex-grow w-full bg-gray-50 py-8">
        <div className="mx-auto px-6 max-w-screen-xl">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify/:token" element={<EmailVerify />} />
            <Route path="/verify-required" element={<VerifyRequired />} />

            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:id" element={<CourseDetail />} />
            <Route path="/my-courses" element={<RequireAuth><MyCourses /></RequireAuth>} />
            <Route path="/courses/new" element={<RequireAuth><NewCourse /></RequireAuth>} />
            <Route path="/assignments/new" element={<RequireAuth><NewAssignment /></RequireAuth>} />
            <Route path="/new-assignment" element={<RequireAuth><NewAssignment /></RequireAuth>} />
            <Route path="/courses/:id/students" element={<RequireAuth><EnrolledStudents /></RequireAuth>} />
            <Route path="/assignments/:id/submit" element={<RequireAuth><SubmitAssignment /></RequireAuth>} />
            <Route path="/submissions" element={<RequireAuth><SubmissionsList /></RequireAuth>} />
            <Route path="/submissions/:id/grade" element={<RequireAuth><GradeSubmission /></RequireAuth>} />
            <Route path="/grade-submission/:id" element={<RequireAuth><GradeSubmission /></RequireAuth>} />
            <Route path="/grading-dashboard" element={<RequireAuth roles={['teacher', 'admin']}><GradingDashboard /></RequireAuth>} />
            <Route path="/admin/analytics" element={<RequireAuth roles={['admin']}><AdminAnalytics/></RequireAuth>} />
            <Route path="/profile" element={<RequireAuth><UserProfile /></RequireAuth>} />
            
            <Route path="/student/dashboard" element={<RequireAuth><StudentDashboard /></RequireAuth>} />
            <Route path="/student/assignments" element={<RequireAuth><StudentAssignments /></RequireAuth>} />
            <Route path="/student/grades" element={<RequireAuth><StudentGrades /></RequireAuth>} />
            
            <Route path="/teacher/dashboard" element={<RequireAuth><TeacherDashboard /></RequireAuth>} />
            
          </Routes>
        </div>
      </main>
    
    </div>
  );
}

export default function AppWrapper() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ThemeProvider>
  );
}
