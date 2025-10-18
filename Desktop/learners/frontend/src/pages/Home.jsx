import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Stat from "../components/ui/Stat";

export default function Home() {
  const { user } = useAuth();
  
  return (
    <div className="w-full">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 text-white py-24 px-4 sm:px-6 rounded-2xl shadow-2xl mb-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-5"></div>
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-white rounded-full opacity-10"></div>
        <div className="absolute -top-20 -left-20 w-60 h-60 bg-white rounded-full opacity-10"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white rounded-full opacity-5"></div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-white/90 text-sm font-medium mb-8">
            <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
            Live Learning Platform
          </div>
          
          <h1 className="text-6xl sm:text-7xl font-black mb-8 tracking-tight bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
            StudySphere
          </h1>
          
          <p className="text-2xl sm:text-3xl mb-12 opacity-90 font-light max-w-3xl mx-auto leading-relaxed">
            Transform your learning journey with our interactive platform designed for students and educators
          </p>
          
          <div className="flex flex-wrap justify-center gap-6">
            {!user ? (
              <>
                <Button
                  as={Link}
                  to="/register"
                  size="xl"
                  className="px-12 py-4 text-lg font-semibold"
                  icon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  }
                >
                  Get Started Free
                </Button>
                <Button
                  as={Link}
                  to="/login"
                  variant="outline"
                  size="xl"
                  className="px-12 py-4 text-lg font-semibold border-white text-white hover:bg-white hover:text-indigo-600"
                >
                  Sign In
                </Button>
              </>
            ) : (
              <Button
                as={Link}
                to={user.role === "student" ? "/student/dashboard" : "/teacher/dashboard"}
                size="xl"
                className="px-12 py-4 text-lg font-semibold"
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                }
              >
                Go to Dashboard
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <Card hover className="border-t-4 border-indigo-500 group">
          <div className="bg-gradient-to-br from-indigo-100 to-indigo-200 text-indigo-600 p-4 rounded-2xl w-20 h-20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
            <svg className="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-4 text-gray-800">Diverse Courses</h2>
          <p className="text-gray-600 leading-relaxed">
            Access a wide range of courses designed to enhance your skills and knowledge with expert-curated content.
          </p>
        </Card>
        
        <Card hover className="border-t-4 border-purple-500 group">
          <div className="bg-gradient-to-br from-purple-100 to-purple-200 text-purple-600 p-4 rounded-2xl w-20 h-20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
            <svg className="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-4 text-gray-800">Expert Instructors</h2>
          <p className="text-gray-600 leading-relaxed">
            Learn from industry professionals and academic experts with years of experience in their respective fields.
          </p>
        </Card>
        
        <Card hover className="border-t-4 border-pink-500 group">
          <div className="bg-gradient-to-br from-pink-100 to-pink-200 text-pink-600 p-4 rounded-2xl w-20 h-20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
            <svg className="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-4 text-gray-800">Interactive Assignments</h2>
          <p className="text-gray-600 leading-relaxed">
            Engage with practical assignments that reinforce your learning experience and provide real-world application.
          </p>
        </Card>
      </div>
      
      {/* Call to Action */}
      <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 text-center border-0 shadow-xl">
        <h2 className="text-4xl font-bold mb-6 text-indigo-800">Ready to start learning?</h2>
        <p className="mb-10 text-gray-600 text-xl max-w-3xl mx-auto leading-relaxed">
          Explore our course catalog and begin your learning journey today with our expert-led interactive courses.
        </p>
        <Button
          as={Link}
          to="/courses"
          size="xl"
          className="px-12 py-4 text-lg font-semibold"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          }
        >
          Browse Courses
        </Button>
      </Card>
    </div>
  );
}
