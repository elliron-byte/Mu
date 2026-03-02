
import React from 'react';
import { ArrowLeftIcon, ChevronRightIcon } from './Icons';

interface CustomerServicePageProps {
  onClose: () => void;
}

interface ListItemProps {
    icon: React.ReactNode;
    label: string;
    onClick?: () => void;
    href?: string;
}

const ListItem: React.FC<ListItemProps> = ({ icon, label, onClick, href }) => (
  <a 
    href={href || "#"} 
    target={href ? "_blank" : undefined}
    rel={href ? "noopener noreferrer" : undefined}
    onClick={(e) => { 
        if (!href) {
            e.preventDefault(); 
            onClick?.(); 
        }
    }} 
    className="w-full flex items-center justify-between text-left p-4 bg-white hover:bg-gray-50 transition-colors rounded-lg shadow-sm"
  >
    <div className="flex items-center">
      {icon}
      <span className="ml-4 text-gray-800 font-semibold">{label}</span>
    </div>
    <ChevronRightIcon className="w-5 h-5 text-gray-400" />
  </a>
);

const CustomerServicePage: React.FC<CustomerServicePageProps> = ({ onClose }) => {
  const telegramImage = "https://iili.io/fFXMMq7.png";

  return (
    <div className="bg-gray-100 min-h-screen">
      <header className="bg-white flex items-center p-4 border-b sticky top-0 z-10">
        <button onClick={onClose} className="p-2 -ml-2">
          <ArrowLeftIcon className="w-6 h-6 text-gray-800" />
        </button>
        <h1 className="text-lg font-semibold text-gray-800 text-center flex-grow -ml-6">Customer Service</h1>
      </header>

      <main className="p-4 space-y-4">
        <div className="rounded-lg shadow-md overflow-hidden">
          <img 
            src="https://images.unsplash.com/photo-1556740772-1a741367b93e?q=80&w=800&auto=format&fit=crop" 
            alt="Customer service representative" 
            className="w-full h-40 object-cover" 
          />
        </div>

        <a href="#" onClick={(e) => e.preventDefault()} className="flex items-center p-4 bg-white rounded-lg shadow-sm text-left">
          <div className="w-12 h-12 rounded-full overflow-hidden mr-4 flex-shrink-0">
            <img src={telegramImage} alt="Telegram" className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="font-bold text-gray-800">Telegram</p>
            <p className="text-sm text-gray-500">Customer Service</p>
          </div>
        </a>
        
        <div className="bg-white rounded-lg shadow-sm p-4 text-center">
            <h2 className="text-3xl font-bold text-gray-800">9:00-18:00</h2>
            <p className="text-sm text-gray-500 mt-1">Pickup hours: 24 hours.</p>
            <p className="text-sm text-gray-500">Customer service hours: 9 a.m. - 6 p.m.</p>
        </div>

        <div className="space-y-3">
             <ListItem 
                icon={
                    <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                        <img src={telegramImage} alt="Channel" className="w-full h-full object-cover" />
                    </div>
                }
                label="Telegram Channel" 
                href="https://t.me/+mvn_RdtLNu41NGJk"
             />
             <ListItem 
                icon={
                    <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                        <img src={telegramImage} alt="Group" className="w-full h-full object-cover" />
                    </div>
                }
                label="Telegram Group" 
                href="https://t.me/+rgfp453Ze1g2N2Zk"
             />
        </div>
      </main>
    </div>
  );
};

export default CustomerServicePage;
