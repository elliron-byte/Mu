
import React, { useState, useEffect } from 'react';
import { getUsers, updateUser, syncData } from './storageService';
import type { User } from './storageService';
import FundAccountModal from './FundAccountModal';
import UserRechargePage from './UserRechargePage';
import { RefreshIcon } from './Icons';

interface AdminDashboardPageProps {
    onLogout: () => void;
}

const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onLogout }) => {
    const [users, setUsers] = useState<User[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isFundModalOpen, setIsFundModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [adminView, setAdminView] = useState<'users' | 'recharges'>('users');
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
    
    const fetchUsers = () => {
        setUsers(getUsers());
    };

    useEffect(() => {
        fetchUsers();

        // LIVE UPDATE: Poll every 10 seconds
        const intervalId = setInterval(() => {
            fetchUsers();
            // Suppress background warnings
            syncData(false, true).then(success => {
                 if(success) {
                     fetchUsers(); 
                     setLastSyncTime(new Date());
                 }
            }).catch(() => {});
        }, 10000);

        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'airbnb_investment_users') {
                fetchUsers();
            }
        };
        window.addEventListener('storage', handleStorageChange);

        return () => {
            clearInterval(intervalId);
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    const handleRefresh = async () => {
        setIsRefreshing(true);
        // Manual refresh: Pull newest data
        await syncData(false, true).catch(() => {});
        fetchUsers();
        setLastSyncTime(new Date());
        setTimeout(() => setIsRefreshing(false), 500);
    };

    const handleOpenFundModal = (user: User) => {
        setSelectedUser(user);
        setIsFundModalOpen(true);
    };

    const handleCloseFundModal = () => {
        setSelectedUser(null);
        setIsFundModalOpen(false);
    };

    const handleFundAccount = (amount: number) => {
        if (!selectedUser) return;

        const updatedUser = {
            ...selectedUser,
            balance: selectedUser.balance + amount,
        };
        
        // updateUser automatically handles timestamp and background push
        updateUser(updatedUser);

        setUsers(prevUsers => 
            prevUsers.map(u => u.mobile === updatedUser.mobile ? updatedUser : u)
        );

        handleCloseFundModal();
    };

    const filteredUsers = users.filter(user =>
        user.mobile.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    return (
        <div className="min-h-screen text-gray-100 p-4 sm:p-6 lg:p-8">
            <header className="flex justify-between items-center mb-6 pb-4 border-b border-white/10 backdrop-blur-sm">
                <div className="flex items-center space-x-4">
                    <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Admin Portal</h1>
                    <div className="flex flex-col">
                        <div className="flex items-center space-x-2 text-xs text-emerald-300 bg-emerald-900/40 px-3 py-1 rounded-full border border-emerald-500/30 backdrop-blur-sm shadow-sm">
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            <span className="font-semibold">Live Sync</span>
                        </div>
                        {lastSyncTime && (
                            <span className="text-[10px] text-gray-400 mt-1 pl-2">
                                {lastSyncTime.toLocaleTimeString()}
                            </span>
                        )}
                    </div>
                    <button
                        onClick={handleRefresh}
                        className="p-2 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-all focus:outline-none"
                        aria-label="Refresh data"
                    >
                        <RefreshIcon className={`w-6 h-6 transition-transform ${isRefreshing ? 'animate-spin' : ''}`} />
                    </button>
                </div>
                <button
                    onClick={onLogout}
                    className="px-5 py-2 text-sm font-semibold rounded-lg text-white bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md transition-all focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                    Logout
                </button>
            </header>

            <nav className="mb-6 flex space-x-2 sm:space-x-4">
                <button 
                    onClick={() => setAdminView('users')}
                    className={`px-4 py-2.5 text-sm font-semibold rounded-lg transition-all ${adminView === 'users' ? 'bg-white/20 text-white shadow-lg backdrop-blur-md border border-white/10' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}
                >
                    User Management
                </button>
                <button 
                    onClick={() => setAdminView('recharges')}
                    className={`px-4 py-2.5 text-sm font-semibold rounded-lg transition-all ${adminView === 'recharges' ? 'bg-white/20 text-white shadow-lg backdrop-blur-md border border-white/10' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}
                >
                    Recharge Requests
                </button>
            </nav>

            {adminView === 'users' && (
                <>
                    <div className="mb-6">
                        <input
                            type="text"
                            placeholder="Search by mobile number..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full max-w-lg px-4 py-3 bg-white/5 border border-white/10 text-white placeholder-gray-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white/10 transition-all backdrop-blur-sm shadow-inner"
                        />
                    </div>

                    <div className="bg-white/5 backdrop-blur-md border border-white/10 shadow-2xl rounded-2xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-white/10">
                                <thead className="bg-black/20">
                                    <tr>
                                        <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Mobile Number</th>
                                        <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Balance (GHS)</th>
                                        <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Investments</th>
                                        <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Wallets</th>
                                        <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {filteredUsers.length > 0 ? (
                                        filteredUsers.map((user) => (
                                            <tr key={user.mobile} className="hover:bg-white/5 transition-colors duration-150">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-white">{user.mobile}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 font-mono">{user.balance.toFixed(2)}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{user.investments?.length || 0}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{user.wallets?.length || 0}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <button 
                                                        onClick={() => handleOpenFundModal(user)}
                                                        className="text-purple-300 hover:text-purple-100 font-semibold bg-purple-500/20 px-3 py-1 rounded-md border border-purple-500/30 hover:bg-purple-500/40 transition-all"
                                                    >
                                                        Fund Account
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-400 italic">
                                                No users found matching your search.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

            {adminView === 'recharges' && <UserRechargePage />}
            
            <FundAccountModal 
                isOpen={isFundModalOpen}
                onClose={handleCloseFundModal}
                onConfirm={handleFundAccount}
                user={selectedUser}
            />
        </div>
    );
};

export default AdminDashboardPage;
