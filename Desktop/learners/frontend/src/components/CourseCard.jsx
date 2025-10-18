// src/components/CourseCard.jsx
import React from "react";
import { Link } from "react-router-dom";

export default function CourseCard({ course }) {
  return (
    <article className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-xl transition transform hover:-translate-y-1">
      <div className="p-6">
        <h3 className="text-lg font-semibold text-indigo-700 dark:text-indigo-400 mb-1">
          <Link to={`/courses/${course.id}`} className="hover:underline">
            {course.title}
          </Link>
        </h3>

        <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">{course.description || "No description provided."}</p>

        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <div>
            {course.teacher ? `👨‍🏫 ${course.teacher.name}` : "👨‍🏫 Teacher info not available"}
          </div>
          <div>
            {course.duration || "6 weeks"}
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <Link
            to={`/courses/${course.id}`}
            className="px-3 py-2 bg-indigo-600 text-white rounded-md text-sm hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
          >
            View Course
          </Link>
        </div>
      </div>
    </article>
  );
}
