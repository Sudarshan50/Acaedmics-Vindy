import React, { useState, useEffect } from 'react';
import { Settings, Link as LinkIcon, Key, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const InputSection = ({ onConfigUpdate }) => {
  const [fullUrl, setFullUrl] = useState('https://eacademics.iitd.ac.in/sportal/getCommonQueryWithId/b5cdcde8-cb9a-11ec-8bf3-005056b25364?drive=1&action=2&userid=162371&_=1764179786714');
  const [cookie, setCookie] = useState('A23F22289F35AEDBB5CF13EA1D5CE4D2');

  // Helper to format cookie
  const formatCookie = (c) => {
    const trimmed = c.trim();
    return trimmed.startsWith('JSESSIONID=') ? trimmed : `JSESSIONID=${trimmed}`;
  };

  // Initialize config on mount
  useEffect(() => {
    onConfigUpdate(fullUrl, formatCookie(cookie));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfigUpdate(fullUrl, formatCookie(cookie));
    toast.success("Configuration updated successfully!");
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
          <p className="text-xs text-blue-300/70 mt-1">
            Find this in DevTools (F12) &rarr; Application &rarr; Cookies. Look for <code>JSESSIONID</code>.
          </p>
        </div>

        <button
          type="submit"
          className="w-full bg-white/10 hover:bg-white/20 text-white font-semibold py-3 px-6 rounded-lg border border-white/10 transition-all flex items-center justify-center gap-2"
        >
          <Save size={18} />
          Update Configuration
        </button>
      </form>
    </div>
  );
};

export default InputSection;
