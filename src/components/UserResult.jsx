import React from 'react';
import { BookOpen, Award, Clock } from 'lucide-react';

const UserResult = ({ user, courses, creditSummary, slotSummary, error }) => {
  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 mb-6">
        <h3 className="text-xl font-bold text-red-200 mb-2">{user.name} ({user.uid})</h3>
        <p className="text-red-300">Error: {error}</p>
      </div>
    );
  }

  if (!courses || courses.length === 0) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-6">
        <h3 className="text-xl font-bold text-white mb-2">{user.name} ({user.uid})</h3>
        <p className="text-gray-400">No courses found.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-8 shadow-lg backdrop-blur-sm">
      <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 mb-6">
        {user.name} <span className="text-gray-500 text-lg font-normal">({user.uid})</span>
      </h2>

      {/* Main Course Table */}
      <div className="overflow-x-auto mb-8 rounded-lg border border-white/10">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/10 text-blue-200">
              <th className="p-4 font-semibold">Course Code</th>
              <th className="p-4 font-semibold">Course Name</th>
              <th className="p-4 font-semibold">Credits</th>
              <th className="p-4 font-semibold">Slot</th>
              <th className="p-4 font-semibold">Category</th>
              <th className="p-4 font-semibold">Instructor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-gray-300">
            {courses.map((course, idx) => (
              <tr 
                key={idx} 
                className={`transition-colors ${
                  course.is_dropped 
                    ? 'bg-red-950/30 opacity-60 hover:opacity-80' 
                    : 'hover:bg-white/5'
                }`}
              >
                <td className={`p-4 font-mono ${course.is_dropped ? 'text-red-400 line-through' : 'text-blue-300'}`}>
                  {course.course_code}
                </td>
                <td className={`p-4 ${course.is_dropped ? 'line-through' : ''}`}>
                  {course.course_name}
                  {course.is_dropped && (
                    <span className="ml-2 px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/30 text-red-300 border border-red-500/40 uppercase tracking-wide">
                      Dropped
                    </span>
                  )}
                </td>
                <td className={`p-4 ${course.is_dropped ? 'line-through text-gray-500' : ''}`}>{course.total_credit}</td>
                <td className={`p-4 font-mono ${course.is_dropped ? 'text-gray-500 line-through' : 'text-yellow-300'}`}>{course.slot_name}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${
                    course.is_dropped 
                      ? 'bg-red-500/10 text-red-400 border-red-500/20' 
                      : 'bg-white/10 border-white/10'
                  }`}>
                    {course.course_type_code}
                  </span>
                </td>
                <td className={`p-4 text-sm ${course.is_dropped ? 'text-gray-600' : 'text-gray-400'}`}>{course.instructor_name}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-white/5 text-gray-300 border-t-2 border-white/10">
             {/* Credit Summary Row */}
             <tr>
                <td colSpan={2} className="p-4 font-bold text-right text-blue-200 align-top md:align-middle">Credit Summary:</td>
                <td colSpan={4} className="p-4">
                    <div className="flex flex-col md:flex-row flex-wrap gap-x-6 gap-y-3 items-start md:items-center">
                        <div className="flex gap-3">
                          <span className="bg-green-500/20 text-green-300 px-3 py-1 rounded-md border border-green-500/30 whitespace-nowrap">
                              Total: <b className="text-white ml-1">{creditSummary.totalCredits}</b>
                          </span>
                          <span className="bg-gray-500/20 text-gray-300 px-3 py-1 rounded-md border border-gray-500/30 whitespace-nowrap">
                              NR: <b className="text-white ml-1">{creditSummary.nrCredits}</b>
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2 text-sm text-gray-400 md:border-l md:border-white/10 md:pl-4">
                            {Object.entries(creditSummary.categorySummary).map(([k,v]) => (
                                <span key={k} className="bg-white/5 px-2 py-0.5 rounded border border-white/5 whitespace-nowrap">
                                  {k}: <span className="text-white">{v}</span>
                                </span>
                            ))}
                        </div>
                    </div>
                </td>
             </tr>
             {/* Slot Summary Row Removed as per request */}
          </tfoot>
        </table>
      </div>
    </div>
  );
};

export default UserResult;
