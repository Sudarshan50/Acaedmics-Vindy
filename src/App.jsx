import React, { useState } from 'react';
import axios from 'axios';
import { Toaster, toast } from 'react-hot-toast';
import InputSection from './components/InputSection';
import UserResult from './components/UserResult';
import { parseCourseData, generateCreditSummary, generateSlotSummary } from './utils/parser';
import { USERS } from './data/users';
import { GraduationCap, Play, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';

function App() {
  const [config, setConfig] = useState({ url: '', cookie: '' });
  const [results, setResults] = useState({}); // { [uid]: { data, error } }
  const [loadingStates, setLoadingStates] = useState({}); // { [uid]: boolean }
  const [expandedUsers, setExpandedUsers] = useState({}); // { [uid]: boolean }

  const handleConfigUpdate = (url, cookie) => {
    setConfig({ url, cookie });
  };

  const toggleExpand = (uid) => {
    setExpandedUsers(prev => ({ ...prev, [uid]: !prev[uid] }));
  };

  const fetchUser = async (user) => {
    if (!config.url) {
      toast.error("Please configure the URL first.");
      return;
    }

    const toastId = toast.loading(`Fetching data for ${user.name}...`);
    setLoadingStates(prev => ({ ...prev, [user.uid]: true }));
    setExpandedUsers(prev => ({ ...prev, [user.uid]: true })); // Auto-expand on fetch

    try {
      const urlObj = new URL(config.url);
      urlObj.searchParams.set('userid', user.uid);

      const response = await axios.post(import.meta.env.VITE_API_URL || '/api/proxy', {
        url: urlObj.toString(),
        cookie: config.cookie
      });

      const jsonData = response.data;
      const courses = parseCourseData(jsonData);
      const creditSummary = generateCreditSummary(courses);
      const slotSummary = generateSlotSummary(courses);

      setResults(prev => ({
        ...prev,
        [user.uid]: {
          user,
          courses,
          creditSummary,
          slotSummary,
          error: null
        }
      }));
      
      toast.success(`Successfully fetched data for ${user.name}`, { id: toastId });

    } catch (err) {
      console.error(`Error fetching for ${user.name}:`, err);
      let errorMessage = err.message;
      if (axios.isAxiosError(err)) {
          if (err.code === "ERR_NETWORK") {
              errorMessage = "CORS/Network Error: Check Proxy.";
          } else if (err.response) {
              if (err.response.status === 302) {
                  errorMessage = "Session Expired (302): Please update your Cookie.";
              } else {
                  errorMessage = `HTTP Error: ${err.response.status}`;
              }
          }
      }
      
      setResults(prev => ({
        ...prev,
        [user.uid]: { user, error: errorMessage }
      }));
      
      toast.error(`Failed to fetch for ${user.name}: ${errorMessage}`, { id: toastId });
    } finally {
      setLoadingStates(prev => ({ ...prev, [user.uid]: false }));
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white font-sans selection:bg-blue-500/30 pb-20">
      <Toaster position="top-right" />
      {/* Background Gradients */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12">
        <header className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-white/5 rounded-2xl mb-4 border border-white/10 shadow-2xl">
            <GraduationCap size={40} className="text-blue-400" />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 tracking-tight mb-4">
            Vindy Chemical Course Viewer
          </h1>
          <p className="text-gray-400 text-base sm:text-lg max-w-2xl mx-auto mb-6">
            Configure the session and fetch data for students individually.
          </p>
          
          {/* Privacy Disclaimer */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-full animate-pulse">
            <span className="w-2 h-2 bg-emerald-400 rounded-full"></span>
            <p className="text-emerald-300 text-xs sm:text-sm font-medium">
              🔒 Your data is safe — we don't collect or store any information from eAcads.
            </p>
          </div>
        </header>

        <InputSection onConfigUpdate={handleConfigUpdate} />

        <div className="max-w-4xl mx-auto space-y-4">
          {USERS.map((user) => {
            const result = results[user.uid];
            const isLoading = loadingStates[user.uid];
            const isExpanded = expandedUsers[user.uid];
            const hasData = !!result;

            return (
              <div key={user.uid} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden transition-all hover:border-white/20">
                <div className="p-4 flex flex-col md:flex-row md:items-center justify-between bg-black/20 gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold shrink-0">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{user.name}</h3>
                      <p className="text-sm text-gray-400 font-mono">{user.uid}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end md:self-auto">
                    {hasData && !result.error && (
                       <span className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded border border-green-500/30 whitespace-nowrap">
                         {result.courses.length} Courses
                       </span>
                    )}
                    {result?.error && (
                       <span className="text-xs bg-red-500/20 text-red-300 px-2 py-1 rounded border border-red-500/30 whitespace-nowrap">
                         Error
                       </span>
                    )}

                    <button
                      onClick={() => fetchUser(user)}
                      disabled={isLoading}
                      className="p-2 rounded-lg bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 transition-colors disabled:opacity-50"
                      title="Fetch Data"
                    >
                      {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Play size={20} />}
                    </button>

                    {hasData && (
                      <button
                        onClick={() => toggleExpand(user.uid)}
                        className="p-2 rounded-lg hover:bg-white/10 text-gray-400 transition-colors"
                      >
                        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>
                    )}
                  </div>
                </div>

                {isExpanded && result && (
                  <div className="border-t border-white/10 bg-black/10 p-2 md:p-4 animate-in fade-in slide-in-from-top-2 duration-200 overflow-x-auto">
                    <UserResult {...result} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default App;
