
import React, { useState, useEffect } from 'react';
import { UserIcon, LockIcon, ArrowLeftIcon, ShieldCheckIcon, TicketIcon, RefreshIcon } from './Icons';

interface SignUpPageProps {
  onNavigateToLogin: () => void;
  onSignUp: (newUser: { mobile: string; password: string; invitationCode: string }) => Promise<boolean>;
}

const SignUpPage: React.FC<SignUpPageProps> = ({ onNavigateToLogin, onSignUp }) => {
  const [numberCaptcha, setNumberCaptcha] = useState('');

  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Initialize invitation code from URL params if present
  const [invitationCode, setInvitationCode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('ref') || '';
  });
  
  const [numberCaptchaInput, setNumberCaptchaInput] = useState('');
  const [error, setError] = useState('');

  const generateCaptchas = () => {
    const randomNumber = Math.floor(1000 + Math.random() * 9000).toString();
    setNumberCaptcha(randomNumber);
  };

  useEffect(() => {
    generateCaptchas();
    const intervalId = setInterval(generateCaptchas, 45000); // Refresh every 45 seconds
    return () => clearInterval(intervalId); // Cleanup on unmount
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    // Mobile number validation
    const mobileRegex = /^\d{9,10}$/;
    if (!mobileRegex.test(mobile)) {
        setError('Please enter a valid 9 or 10 digit mobile number.');
        setIsSubmitting(false);
        return;
    }
    if (mobile.length === 10 && !mobile.startsWith('0')) {
        setError('A 10-digit number must start with 0.');
        setIsSubmitting(false);
        return;
    }

    // Password validation
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      setIsSubmitting(false);
      return;
    }

    if (password !== repeatPassword) {
      setError('Passwords do not match.');
      setIsSubmitting(false);
      return;
    }
    
    if (numberCaptchaInput !== numberCaptcha) {
      setError('Incorrect number captcha.');
      generateCaptchas(); // regenerate on failure
      setIsSubmitting(false);
      return;
    }

    const success = await onSignUp({ mobile, password, invitationCode });

    if (!success) {
      setError('A user with this mobile number already exists.');
    }
    setIsSubmitting(false);
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-sm relative">
        <button onClick={onNavigateToLogin} className="absolute top-6 left-6 text-white hover:text-red-100 transition-colors">
          <ArrowLeftIcon className="w-6 h-6" />
        </button>

        <img 
          src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Airbnb_Logo_B%C3%A9lo.svg/1024px-Airbnb_Logo_B%C3%A9lo.svg.png"
          alt="Platform Logo" 
          className="w-auto h-20 mx-auto mb-4"
        />

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white">Create an account</h1>
        </div>
        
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
              placeholder="Password" 
              className="w-full pl-3 bg-transparent focus:outline-none text-gray-700 placeholder-gray-400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="relative flex items-center bg-white rounded-lg shadow-sm p-3">
            <LockIcon className="w-5 h-5 text-gray-400" />
            <input 
              type="password" 
              placeholder="Repeat password" 
              className="w-full pl-3 bg-transparent focus:outline-none text-gray-700 placeholder-gray-400"
              value={repeatPassword}
              onChange={(e) => setRepeatPassword(e.target.value)}
              required
            />
          </div>

          <div className="relative flex items-center bg-white rounded-lg shadow-sm p-3">
            <TicketIcon className="w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Please enter invitation code (optional)" 
              className="w-full pl-3 bg-transparent focus:outline-none text-gray-700 placeholder-gray-400"
              value={invitationCode}
              onChange={(e) => setInvitationCode(e.target.value)}
            />
          </div>

          <div className="flex items-center space-x-3">
            <div className="relative flex items-center bg-white rounded-lg shadow-sm p-3 flex-grow">
              <ShieldCheckIcon className="w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Enter number captcha" 
                className="w-full pl-3 bg-transparent focus:outline-none text-gray-700 placeholder-gray-400"
                value={numberCaptchaInput}
                onChange={(e) => setNumberCaptchaInput(e.target.value)}
                required
              />
            </div>
            <div className="bg-gray-800 text-white font-bold tracking-widest text-2xl rounded-lg p-3 select-none" style={{ fontFamily: 'monospace' }}>
              {numberCaptcha}
            </div>
          </div>
          
          {error && <p className="text-center text-red-500 font-bold">{error}</p>}

          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full text-white font-bold py-3 px-4 rounded-lg bg-gradient-to-r from-[#ff5a5f] to-[#e04045] hover:from-[#e04045] hover:to-[#c43237] shadow-lg transition-all duration-300 ease-in-out disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
          >
            {isSubmitting ? (
                <>
                 <RefreshIcon className="w-5 h-5 animate-spin mr-2" />
                 Registering...
                </>
            ) : 'Register now'}
          </button>
        </form>

        <p className="text-center text-white mt-8">
          Already registered? <button type="button" onClick={onNavigateToLogin} className="font-semibold underline hover:text-red-100 transition-colors">Log in</button>
        </p>
      </div>
    </main>
  );
};

export default SignUpPage;
