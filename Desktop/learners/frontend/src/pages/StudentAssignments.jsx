// src/pages/StudentAssignments.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../contexts/AuthContext";

export default function StudentAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      // Get all courses the student is enrolled in
      const enrollmentsRes = await api.get("/courses/me/enrollments");
      const enrollments = enrollmentsRes.data || [];
      
      // Get all courses
      const coursesRes = await api.get("/courses");
      const allCourses = coursesRes.data || [];
      
      // Filter courses to only those the student is enrolled in
      const enrolledCourseIds = enrollments
        .filter(e => String(e.userId) === String(user?.id))
        .map(e => e.courseId);
      
      const myCourses = allCourses.filter(c => enrolledCourseIds.includes(c.id));
      setCourses(myCourses);
      
      // Get all assignments
      const assignmentsRes = await api.get("/assignments");
      const allAssignments = assignmentsRes.data || [];
      
      // Filter assignments to only those from courses the student is enrolled in
      const myAssignments = allAssignments.filter(a => 
        enrolledCourseIds.includes(a.courseId)
      );
      
      // Get all submissions by this student
      const submissionsRes = await api.get("/submissions");
      const mySubmissions = (submissionsRes.data || [])
        .filter(s => String(s.studentId) === String(user?.id));
      
      // Add submission status to each assignment
      const assignmentsWithStatus = myAssignments.map(assignment => {
        const submission = mySubmissions.find(s => 
          String(s.assignmentId) === String(assignment.id)
        );
        
        return {
          ...assignment,
          submitted: !!submission,
          submissionId: submission?.id,
          graded: submission?.gradeValue !== null,
          grade: submission?.gradeValue
        };
      });
      
      setAssignments(assignmentsWithStatus);
    } catch (error) {
      console.error("Error loading assignments:", error);
    } finally {
      setLoading(false);
    }
  }

  // Helper function to get course title
  const getCourseTitle = (courseId) => {
    const course = courses.find(c => c.id === courseId);
    return course ? course.title : "Unknown Course";
  };

  // Group assignments by course
  const assignmentsByCourse = {};
  assignments.forEach(assignment => {
    const courseId = assignment.courseId;
    if (!assignmentsByCourse[courseId]) {
      assignmentsByCourse[courseId] = [];
    }
    assignmentsByCourse[courseId].push(assignment);
  });

  if (loading) return <div className="p-6">Loading assignments...</div>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">My Assignments</h2>
      
      {Object.keys(assignmentsByCourse).length === 0 ? (
        <div className="bg-white p-6 rounded shadow">
          <p className="text-gray-600">
            You don't have any assignments yet. Enroll in courses to see assignments.
          </p>
          <Link to="/courses" className="text-indigo-600 hover:underline mt-2 inline-block">
            Browse Courses
          </Link>
        </div>
      ) : (
        Object.keys(assignmentsByCourse).map(courseId => (
          <div key={courseId} className="bg-white p-6 rounded shadow mb-6">
            <h3 className="text-xl font-semibold mb-4">{getCourseTitle(parseInt(courseId))}</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left text-xs text-gray-600">
                  <tr>
                    <th className="px-4 py-3">Assignment</th>
                    <th className="px-4 py-3">Due Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Grade</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {assignmentsByCourse[courseId].map(assignment => (
                    <tr key={assignment.id} className="border-t">
                      <td className="px-4 py-3 font-medium">{assignment.title}</td>
                      <td className="px-4 py-3">
                        {assignment.dueDate 
                          ? new Date(assignment.dueDate).toLocaleDateString() 
                          : "No due date"}
                      </td>
                      <td className="px-4 py-3">
                        {assignment.submitted ? (
                          <span className="text-green-600 font-medium">Submitted</span>
                        ) : (
                          <span className="text-amber-600 font-medium">Not Submitted</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {assignment.graded ? (
                          <span className="font-medium">{assignment.grade}</span>
                        ) : (
                          <span className="text-gray-500">Not graded</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {assignment.submitted ? (
                          <Link 
                            to={`/submissions/${assignment.submissionId}`}
                            className="text-indigo-600 hover:underline"
                          >
                            View Submission
                          </Link>
                        ) : (
                          <Link 
                            to={`/assignments/${assignment.id}/submit`}
                            className="text-indigo-600 hover:underline"
                          >
                            Submit
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </div>
  );
}