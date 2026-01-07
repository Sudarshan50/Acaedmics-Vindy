import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Settings, Link as LinkIcon, Key, Save, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const InputSection = ({ onConfigUpdate }) => {
  const [fullUrl, setFullUrl] = useState('https://eacademics.iitd.ac.in/sportal/getCommonQueryWithId/5e7770ae-a21b-11e7-be40-3860777b8b41?drive=2&action=1&userid=162406&_=1767771439419');
  const [cookie, setCookie] = useState('A23F22289F35AEDBB5CF13EA1D5CE4D2');
  const [isUpdating, setIsUpdating] = useState(false);

  // Helper to format cookie
  const formatCookie = (c) => {
    const trimmed = c.trim();
    return trimmed.startsWith('JSESSIONID=') ? trimmed : `JSESSIONID=${trimmed}`;
  };

  // Initialize config on mount
  useEffect(() => {
    onConfigUpdate(fullUrl, formatCookie(cookie));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    
    const toastId = toast.loading("Updating...");
    
    try {
      // Call update-cookie endpoint to validate and cache grades
      const response = await axios.post(import.meta.env.VITE_API_URL || '/api/proxy', {
        action: 'update-cookie',
        cookie: cookie.trim()
      });
      
      const data = response.data;
      
      if (data.status === 'success') {
        onConfigUpdate(fullUrl, formatCookie(cookie));
        toast.success("Cookie updated successfully", { id: toastId });
      } else {
        toast.error(data.error || "Failed to update cookie", { id: toastId });
      }
    } catch (err) {
      console.error("Cookie update error:", err);
      toast.error(
        "It seems that your cookie is invalid. Try copy-pasting it again.",
        { id: toastId }
      );
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-white/10 backdrop-blur-md rounded-xl p-6 shadow-xl border border-white/20 mb-8">
      <div className="flex items-center gap-2 mb-4 text-blue-300">
        <Settings size={20} />
        <h2 className="font-semibold">Configuration</h2>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label className="block text-sm font-medium text-blue-200 mb-2 flex items-center gap-2">
              <LinkIcon size={16} />
              Full Request URL
            </label>
            <input
              type="text"
              value={fullUrl}
              onChange={(e) => setFullUrl(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="Paste the full URL..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-200 mb-2 flex items-center gap-2">
              <Key size={16} />
              Cookie
            </label>
            <input
              type="text"
              value={cookie}
              onChange={(e) => setCookie(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="Paste the ID (e.g., 416D...)"
              required
            />
          </div>
          
          {/* How to use tip */}
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-3 bg-amber-500/20 border border-amber-400/40 rounded-lg animate-pulse">
            <span className="text-amber-300 text-lg">💡</span>
            <p className="text-xs sm:text-sm text-amber-200">
              <strong className="text-amber-100">How to use:</strong> Login to <a href="https://eacademics.iitd.ac.in" target="_blank" rel="noopener noreferrer" className="underline text-amber-300 hover:text-amber-100">eAcads</a> → DevTools (F12) → Application → Cookies → Copy <code className="bg-amber-400/30 px-1.5 py-0.5 rounded font-bold text-amber-100">JSESSIONID</code>
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={isUpdating}
          className="w-full bg-white/10 hover:bg-white/20 text-white font-semibold py-3 px-6 rounded-lg border border-white/10 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUpdating ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          {isUpdating ? 'Updating...' : 'Update Configuration'}
        </button>
      </form>
    </div>
  );
};

export default InputSection;
