
import React from 'react';
import { ExclamationCircleIcon } from './Icons';

interface SessionConflictModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirmForceLogin: () => void;
}

const SessionConflictModal: React.FC<SessionConflictModalProps> = ({ isOpen, onCancel, onConfirmForceLogin }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4" aria-modal="true" role="dialog">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6 relative animate-fade-in-up">
        <div className="flex flex-col items-center text-center">
            <div className="bg-red-100 p-3 rounded-full mb-4">
                <ExclamationCircleIcon className="w-8 h-8 text-[#FF5A5F]" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Account Active Elsewhere</h2>
            <p className="text-gray-600 text-sm mb-6">
                You have already opened an account on another device. Are you sure you want to log in? This will close the account opened elsewhere.
            </p>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirmForceLogin}
            className="flex-1 px-4 py-2 bg-gradient-to-r from-[#ff7478] to-[#ff5a5f] text-white font-semibold rounded-lg hover:from-[#ff5a5f] hover:to-[#e04045] shadow-md transition-colors"
          >
            Yes, Log Me In
          </button>
        </div>
      </div>
    </div>
  );
};

export default SessionConflictModal;
