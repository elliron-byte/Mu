
import React, { useState } from 'react';
import { UserIcon, LockIcon } from './Icons';

interface LoginPageProps {
  onNavigateToSignUp: () => void;
  onLogin: (credentials: { mobile: string; password: string }) => void;
  error: string;
  onShowToast: (message: string, type: 'success' | 'error') => void;
}

const CustomCheckbox: React.FC<{ checked: boolean; onChange: (checked: boolean) => void; label: string; }> = ({ checked, onChange, label }) => {
  return (
    <label className="flex items-center cursor-pointer text-sm text-gray-600">
      <div className="relative">
        <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <div className={`w-5 h-5 border-2 rounded ${checked ? 'bg-[#FF5A5F] border-[#FF5A5F]' : 'bg-white border-gray-300'}`}>
          {checked && (
            <svg className="w-full h-full text-white p-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </div>
      </div>
      <span className="ml-2">{label}</span>
    </label>
  );
};


const LoginPage: React.FC<LoginPageProps> = ({ onNavigateToSignUp, onLogin, error, onShowToast }) => {
  const [remember, setRemember] = useState(false);
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin({ mobile, password });
  };

  return (
    <main className="relative flex flex-col items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-sm">
        <h1 className="text-5xl font-bold text-white text-center mb-10">Welcome</h1>
        
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="relative flex items-center bg-white rounded-lg shadow-sm p-3">
            <UserIcon className="w-5 h-5 text-gray-400" />
            <span className="text-gray-600 pl-3 pr-2 border-r border-gray-300">+233</span>
            <input 
              type="text" 
              placeholder="Please enter your mobile" 
              className="w-full pl-3 bg-transparent focus:outline-none text-gray-700 placeholder-gray-400"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              required
            />
          </div>

          <div className="relative flex items-center bg-white rounded-lg shadow-sm p-3">
            <LockIcon className="w-5 h-5 text-gray-400" />
            <input 
              type="password" 
              placeholder="Please enter your password" 
              className="w-full pl-3 bg-transparent focus:outline-none text-gray-700 placeholder-gray-400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-3">
            <CustomCheckbox checked={remember} onChange={setRemember} label="Remember password" />
          </div>

          {error && <p className="text-center text-red-500 font-bold">{error}</p>}

          <button type="submit" className="w-full text-white font-bold py-3 px-4 rounded-lg bg-gradient-to-r from-[#ff5a5f] to-[#e04045] hover:from-[#e04045] hover:to-[#c43237] shadow-lg transition-all duration-300 ease-in-out">
            Log in now
          </button>
        </form>

        <p className="text-center text-white mt-8">
          No account? <button type="button" onClick={onNavigateToSignUp} className="font-semibold underline hover:text-red-100 transition-colors">Create an account</button>
        </p>
      </div>
    </main>
  );
};

export default LoginPage;
