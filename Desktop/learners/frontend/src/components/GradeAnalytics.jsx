import React from 'react';

export default function GradeAnalytics({ analytics }) {
  if (!analytics) return null;

  const { gradeDistribution, averageGrade, totalSubmissions, gradedSubmissions } = analytics;

  // Calculate percentages for the chart
  const totalGraded = Object.values(gradeDistribution).reduce((sum, count) => sum + count, 0);
  const distributionWithPercentages = Object.entries(gradeDistribution).map(([grade, count]) => ({
    grade,
    count,
    percentage: totalGraded > 0 ? Math.round((count / totalGraded) * 100) : 0
  }));

  const getGradeColor = (grade) => {
    if (grade.includes('A')) return 'bg-green-500';
    if (grade.includes('B')) return 'bg-blue-500';
    if (grade.includes('C')) return 'bg-yellow-500';
    if (grade.includes('D')) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Submissions</p>
              <p className="text-3xl font-bold">{totalSubmissions}</p>
            </div>
            <div className="w-12 h-12 bg-blue-400 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Graded</p>
              <p className="text-3xl font-bold">{gradedSubmissions}</p>
            </div>
            <div className="w-12 h-12 bg-green-400 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Average Grade</p>
              <p className="text-3xl font-bold">{averageGrade}%</p>
            </div>
            <div className="w-12 h-12 bg-purple-400 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Grade Distribution Chart */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Grade Distribution</h3>
        
        {/* Bar Chart */}
        <div className="space-y-4">
          {distributionWithPercentages.map(({ grade, count, percentage }) => (
            <div key={grade} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">{grade}</span>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">{count} students</span>
                  <span className="text-sm font-semibold text-gray-900">{percentage}%</span>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all duration-500 ${getGradeColor(grade)}`}
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>

        {/* Grade Summary */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {distributionWithPercentages.map(({ grade, count, percentage }) => (
              <div key={grade} className="text-center">
                <div className={`w-16 h-16 mx-auto rounded-full ${getGradeColor(grade)} flex items-center justify-center mb-2`}>
                  <span className="text-white font-bold text-lg">{grade.split(' ')[0]}</span>
                </div>
                <div className="text-2xl font-bold text-gray-900">{count}</div>
                <div className="text-sm text-gray-500">{percentage}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Performance Insights */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Grade Distribution</h4>
            <div className="space-y-2">
              {distributionWithPercentages.map(({ grade, count, percentage }) => (
                <div key={grade} className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">{grade}</span>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${getGradeColor(grade)}`}></div>
                    <span className="text-sm font-medium text-gray-900">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Quick Stats</h4>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Completion Rate</span>
                <span className="text-sm font-medium text-gray-900">
                  {totalSubmissions > 0 ? Math.round((gradedSubmissions / totalSubmissions) * 100) : 0}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Pending Reviews</span>
                <span className="text-sm font-medium text-gray-900">{totalSubmissions - gradedSubmissions}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Average Score</span>
                <span className="text-sm font-medium text-gray-900">{averageGrade}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
