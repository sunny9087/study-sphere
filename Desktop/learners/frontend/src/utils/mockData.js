// src/utils/mockData.js
// Mock data for frontend development without backend

export const mockCourses = [
  { id: 1, title: "Introduction to Programming", description: "Learn the basics of programming", teacherId: 1 },
  { id: 2, title: "Web Development", description: "Learn HTML, CSS, and JavaScript", teacherId: 1 },
  { id: 3, title: "Data Structures", description: "Learn about arrays, linked lists, and more", teacherId: 2 }
];

export const mockAssignments = [
  { id: 1, title: "Hello World", description: "Print Hello World", courseId: 1, dueDate: "2023-12-31" },
  { id: 2, title: "Variables", description: "Create and use variables", courseId: 1, dueDate: "2023-12-31" },
  { id: 3, title: "HTML Basics", description: "Create a simple HTML page", courseId: 2, dueDate: "2023-12-31" },
  { id: 4, title: "CSS Styling", description: "Style an HTML page", courseId: 2, dueDate: "2023-12-31" },
  { id: 5, title: "Array Implementation", description: "Implement an array", courseId: 3, dueDate: "2023-12-31" }
];

export const mockEnrollments = [
  { id: 1, userId: 1, courseId: 1 },
  { id: 2, userId: 1, courseId: 2 },
  { id: 3, userId: 1, courseId: 3 }
];

export const mockSubmissions = [
  { id: 1, assignmentId: 1, studentId: 1, submittedAt: "2023-12-15", content: "console.log('Hello World')", grade: 100 },
  { id: 2, assignmentId: 2, studentId: 1, submittedAt: "2023-12-16", content: "let x = 10;", grade: 90 }
];

export const mockUsers = [
  { id: 1, name: "Student User", email: "student@example.com", role: "student" },
  { id: 2, name: "Teacher User", email: "teacher@example.com", role: "teacher" }
];

// Helper function to simulate API responses
export const getMockData = (dataType, params = {}) => {
  // Simulate network delay
  return new Promise((resolve) => {
    setTimeout(() => {
      switch (dataType) {
        case 'courses':
          resolve(mockCourses);
          break;
        case 'assignments':
          if (params.courseId) {
            resolve(mockAssignments.filter(a => a.courseId === params.courseId));
          } else {
            resolve(mockAssignments);
          }
          break;
        case 'enrollments':
          if (params.userId) {
            resolve(mockEnrollments.filter(e => e.userId === params.userId));
          } else {
            resolve(mockEnrollments);
          }
          break;
        case 'submissions':
          if (params.studentId) {
            resolve(mockSubmissions.filter(s => s.studentId === params.studentId));
          } else if (params.assignmentId) {
            resolve(mockSubmissions.filter(s => s.assignmentId === params.assignmentId));
          } else {
            resolve(mockSubmissions);
          }
          break;
        case 'users':
          if (params.id) {
            resolve(mockUsers.find(u => u.id === params.id));
          } else {
            resolve(mockUsers);
          }
          break;
        default:
          resolve([]);
      }
    }, 300); // 300ms delay to simulate network
  });
};

export default {
  getMockData
};