
import React, { useState } from 'react';

interface AdminLoginPageProps {
  onLogin: (credentials: { mobile: string; pass: string }) => void;
  error: string;
  onNavigateToUserLogin: () => void;
}

const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onLogin, error, onNavigateToUserLogin }) => {
  const [mobile, setMobile] = useState('');
  const [pass, setPass] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin({ mobile, pass });
  };

  return (
    <div className="w-full max-w-md p-8 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl">
        <div className="mb-6 text-center">
          <h2 className="text-3xl font-bold text-white tracking-tight drop-shadow-md">
            Admin Portal
          </h2>
          <p className="text-gray-300 text-sm mt-2">Secure Access Only</p>
        </div>
        
        <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="mobile-number" className="sr-only">Admin Number</label>
              <input
                id="mobile-number"
                name="mobile"
                type="text"
                required
                className="block w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-black/30 transition-all"
                placeholder="Admin number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="block w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-black/30 transition-all"
                placeholder="Password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
              />
            </div>
          </div>
          
          {error && (
            <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-3">
              <p className="text-center text-red-200 text-sm font-medium">{error}</p>
            </div>
          )}

          <button
            type="submit"
            className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500 shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
          >
            Authenticate
          </button>
        </form>
         <div className="mt-6 text-center">
            <button 
                type="button" 
                onClick={onNavigateToUserLogin} 
                className="text-sm font-medium text-gray-400 hover:text-white transition-colors border-b border-transparent hover:border-gray-400 pb-0.5"
            >
                Return to User Application
            </button>
        </div>
    </div>
  );
};

export default AdminLoginPage;
