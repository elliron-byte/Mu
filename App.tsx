
import React, { useState, useEffect, useLayoutEffect } from 'react';
import LoginPage from './components/LoginPage';
import SignUpPage from './components/SignUpPage';
import HomePage from './components/HomePage';
import ProjectPage from './components/ProjectPage';
import MinePage from './components/MinePage';
import TeamPage from './components/TeamPage';
import { HomeIcon, ProjectIcon, TeamIcon, MineIcon } from './components/Icons';
import NotificationModal from './components/NotificationModal';
import RechargeModal from './components/RechargeModal';
import RepaymentPage from './components/RepaymentPage';
import RechargePage from './components/RechargePage';
import RechargeRecordsPage from './components/RechargeRecordsPage';
import WithdrawalRecordsPage from './components/WithdrawalRecordsPage';
import ProductDetailsPage from './components/ProductDetailsPage';
import type { Product } from './components/ProductDetailsPage';
import { addUser, findUser, updateUser, initializeStorage, addRechargeRecord, getBonusCodes, saveBonusCodes, getUsers, syncData } from './components/storageService';
import type { User, Investment, Wallet, Withdrawal } from './components/storageService';
import Toast from './components/Toast';
import WithdrawalPage from './components/WithdrawalPage';
import ManageWalletsPage from './components/ManageWalletsPage';
import AddWalletPage from './components/AddWalletPage';
import CustomerServicePage from './components/CustomerServicePage';
import BonusCodePage from './components/BonusCodePage';
import AdminLoginPage from './components/AdminLoginPage';
import AdminDashboardPage from './components/AdminDashboardPage';
import SessionConflictModal from './components/SessionConflictModal';

type ActiveTab = 'home' | 'project' | 'team' | 'mine';
type Page = 'login' | 'signup';

const App: React.FC = () => {
  // Initialize storage immediately
  useLayoutEffect(() => {
    initializeStorage();
  }, []);

  // Admin Mode State
  const [isAdminMode, setIsAdminMode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('path') === 'admin' || window.location.pathname.endsWith('admin.html');
  });
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminError, setAdminError] = useState('');

  const [currentPage, setCurrentPage] = useState<Page>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('ref') ? 'signup' : 'login';
  });
  const [loginError, setLoginError] = useState<string>('');
  const [isNotificationVisible, setIsNotificationVisible] = useState(false);
  const [isRechargeModalVisible, setIsRechargeModalVisible] = useState(false);
  const [showRepaymentPage, setShowRepaymentPage] = useState(false);
  const [showRechargePage, setShowRechargePage] = useState(false);
  const [showRechargeRecords, setShowRechargeRecords] = useState(false);
  const [showWithdrawalRecords, setShowWithdrawalRecords] = useState(false);
  const [showWithdrawalPage, setShowWithdrawalPage] = useState(false);
  const [showCustomerService, setShowCustomerService] = useState(false);
  const [showBonusCodePage, setShowBonusCodePage] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [rechargeAmount, setRechargeAmount] = useState<number>(60);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Session Management
  const [showSessionConflictModal, setShowSessionConflictModal] = useState(false);
  const [pendingLoginCredentials, setPendingLoginCredentials] = useState<User | null>(null);

  // Wallet Management State
  const [showManageWalletsPage, setShowManageWalletsPage] = useState(false);
  const [showAddWalletPage, setShowAddWalletPage] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<Wallet | null>(null);
  const [walletPageSource, setWalletPageSource] = useState<'mine' | 'withdrawal' | null>(null);


  useEffect(() => {
    // Perform an initial sync (PULL ONLY) on app load from Supabase
    syncData(false, true).catch(err => console.warn("Initial sync warning:", err));
  }, []);

  // Listen for background sync updates to keep UI fresh and monitor session validity
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
        if (e.key === 'airbnb_investment_users') {
            const users = getUsers();
            if (currentUser) {
                const updatedMe = users.find(u => u.mobile === currentUser.mobile);
                
                // Session Check Logic:
                // If I am logged in, but the storage says my token is different (and not empty),
                // it means someone else forced a login.
                if (updatedMe && currentUser.sessionToken && updatedMe.sessionToken !== currentUser.sessionToken) {
                    // Force Logout
                    setIsLoggedIn(false);
                    setCurrentUser(null);
                    showToast('You have been logged out because this account was opened on another device.', 'error');
                    navigateToLogin();
                    return;
                }

                // Standard Data Update
                // If the storage has a newer version of me (e.g. from Admin funding or sync), update state
                // Checking lastUpdated ensures we don't revert to older state
                if (updatedMe && (updatedMe.lastUpdated || 0) > (currentUser.lastUpdated || 0)) {
                    setCurrentUser(updatedMe);
                }
            }
        }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [currentUser]);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  };

  const closeToast = () => {
    setToast(null);
  };

  // Centralized income crediting logic
  useEffect(() => {
    if (!isLoggedIn) return;

    const creditInterval = setInterval(() => {
      setCurrentUser(prevUser => {
        if (!prevUser || !prevUser.investments || prevUser.investments.length === 0) {
          return prevUser;
        }

        let totalIncomeToCredit = 0;
        const now = Date.now();
        const msInDay = 24 * 60 * 60 * 1000;
        const maxCredits = 30;

        const updatedInvestments = prevUser.investments.map(inv => {
          if (inv.creditsReceived >= maxCredits) return inv;

          const daysPassed = Math.floor((now - inv.purchaseTimestamp) / msInDay);
          const creditsDue = Math.min(maxCredits, daysPassed) - inv.creditsReceived;
          
          if (creditsDue > 0) {
            totalIncomeToCredit += creditsDue * inv.product.dailyIncome;
            return { ...inv, creditsReceived: inv.creditsReceived + creditsDue };
          }
          return inv;
        });
        
        if (totalIncomeToCredit > 0) {
          const updatedUser = {
            ...prevUser,
            balance: prevUser.balance + totalIncomeToCredit,
            investments: updatedInvestments,
          };
          // This call triggers updateUser which sets timestamp and syncs to Supabase
          updateUser(updatedUser);
          return updatedUser;
        }

        return prevUser;
      });
    }, 10000); // Check every 10 seconds

    return () => clearInterval(creditInterval);
  }, [isLoggedIn]);


  const navigateToSignUp = () => {
    setLoginError('');
    setCurrentPage('signup');
  };
  const navigateToLogin = () => {
    setLoginError('');
    setCurrentPage('login');
  };

  const navigateToProject = () => setActiveTab('project');

  const handleSignUp = async (newUser: { mobile: string; password: string; invitationCode: string }): Promise<boolean> => {
    // Using async addUser to ensure sync happens
    const success = await addUser(newUser);
    if (success) {
      showToast('Sign up successful! Please log in.', 'success');
      navigateToLogin();
    }
    return success;
  };

  // Helper to perform the final login steps and generate a session token
  const performLogin = (user: User) => {
    const newSessionToken = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const updatedUser = { ...user, sessionToken: newSessionToken };
    
    // Update DB with new token. This will trigger storage events on other devices.
    updateUser(updatedUser);
    
    setLoginError('');
    setIsLoggedIn(true);
    setCurrentUser(updatedUser);
    setSelectedWallet(updatedUser.wallets?.[0] || null);
    setIsNotificationVisible(true);
    setActiveTab('home');
    setPendingLoginCredentials(null);
    setShowSessionConflictModal(false);
  };

  const handleLogin = (credentials: { mobile: string; password: string }) => {
    // Note: Admin login is now ONLY accessible via ?path=admin query parameter

    const user = findUser(credentials);
    if (user) {
        // Check for existing session conflict
        if (user.sessionToken && user.sessionToken.length > 0) {
            setPendingLoginCredentials(user);
            setShowSessionConflictModal(true);
        } else {
            // No conflict, proceed
            performLogin(user);
        }
    } else {
      setLoginError('Invalid mobile number or password.');
    }
  };

  const handleForceLogin = () => {
      if (pendingLoginCredentials) {
          performLogin(pendingLoginCredentials);
      }
  };

  const handleLogout = () => {
    if (currentUser) {
        // Clear session token on logout
        const updatedUser = { ...currentUser, sessionToken: '' };
        updateUser(updatedUser);
    }
    setIsLoggedIn(false);
    setCurrentUser(null);
    navigateToLogin();
  };

  const handleCloseNotification = () => {
    setIsNotificationVisible(false);
  };
  
  const openRechargePage = () => setShowRechargePage(true);
  const closeRechargePage = () => setShowRechargePage(false);

  const openRechargeModal = () => setIsRechargeModalVisible(true);
  const closeRechargeModal = () => setIsRechargeModalVisible(false);
  
  const openRechargeRecords = () => setShowRechargeRecords(true);
  const closeRechargeRecords = () => setShowRechargeRecords(false);

  const openWithdrawalRecords = () => setShowWithdrawalRecords(true);
  const closeWithdrawalRecords = () => setShowWithdrawalRecords(false);
  
  const openWithdrawalPage = () => setShowWithdrawalPage(true);
  const closeWithdrawalPage = () => {
    setShowWithdrawalPage(false);
    setSelectedWallet(currentUser?.wallets?.[0] || null); // Reset to default on close
  };
  
  const handleDeposit = (amount: string) => {
    setRechargeAmount(parseInt(amount, 10));
    openRechargeModal();
  };
  
  const openCustomerService = () => setShowCustomerService(true);
  const closeCustomerService = () => setShowCustomerService(false);

  const handleContinueToRepay = () => {
    setIsRechargeModalVisible(false);
    setShowRechargePage(false);
    setShowRepaymentPage(true);
  };
  const closeRepaymentPage = () => setShowRepaymentPage(false);

  const handleRechargeSubmit = (txnId: string) => {
    if (!currentUser) return;
    addRechargeRecord({
      userMobile: currentUser.mobile,
      amount: rechargeAmount,
      txnId: txnId,
    });
    showToast('Recharge submitted for review.', 'success');
    setShowRepaymentPage(false);
    setShowRechargeRecords(true);
  };

  const handleBuyProduct = (product: Product) => {
    setSelectedProduct(product);
  };
  
  const handleConfirmPurchase = (product: Product) => {
    if (!currentUser) return;

    if (currentUser.balance < product.price) {
        showToast('Insufficient balance', 'error');
        return;
    }

    const isFirstInvestment = !currentUser.investments || currentUser.investments.length === 0;

    const newInvestment: Investment = {
        productId: product.vip,
        purchaseTimestamp: Date.now(),
        creditsReceived: 0,
        product: product,
    };

    const updatedUser: User = {
        ...currentUser,
        balance: currentUser.balance - product.price,
        investments: [...(currentUser.investments || []), newInvestment],
    };

    setCurrentUser(updatedUser);
    updateUser(updatedUser);

    // Referral Bonus Logic
    if (isFirstInvestment && updatedUser.referredBy) {
      const allUsers = getUsers();
      const referrer = allUsers.find(u => u.referralCode === updatedUser.referredBy);
      
      if (referrer) {
        const bonus = product.price * 0.05;
        const updatedReferrer: User = {
          ...referrer,
          balance: referrer.balance + bonus,
          referralIncome: (referrer.referralIncome || 0) + bonus,
        };
        updateUser(updatedReferrer);
      }
    }

    setSelectedProduct(null);
    setActiveTab('project');
    showToast('Purchase successful!', 'success');
  };

  const handleProcessWithdrawal = (amount: number) => {
    if (!currentUser || !selectedWallet) return;
    
    const newWithdrawal: Withdrawal = {
      amount,
      date: Date.now(),
      status: 'pending',
      wallet: selectedWallet,
    };

    const updatedUser: User = {
      ...currentUser,
      balance: currentUser.balance - amount,
      withdrawals: [...(currentUser.withdrawals || []), newWithdrawal],
    };

    setCurrentUser(updatedUser);
    updateUser(updatedUser);
    showToast(`Withdrawal of GHS ${amount.toFixed(2)} is pending.`, 'success');
    closeWithdrawalPage();
  };


  const handleCloseProductDetails = () => {
    setSelectedProduct(null);
  };
  
    // Wallet Management Handlers
  const openManageWallets = (source: 'mine' | 'withdrawal') => {
    setWalletPageSource(source);
    setShowManageWalletsPage(true);
  };

  const closeManageWallets = () => {
    setShowManageWalletsPage(false);
    setWalletPageSource(null);
  };

  const openAddWallet = () => {
    setShowAddWalletPage(true);
  };

  const closeAddWallet = () => {
    setShowAddWalletPage(false);
  };

  const handleAddWallet = (newWallet: Wallet) => {
    if (!currentUser) return;
    const updatedUser = {
      ...currentUser,
      wallets: [...(currentUser.wallets || []), newWallet],
    };
    setCurrentUser(updatedUser);
    updateUser(updatedUser);
    closeAddWallet();
  };

  const handleSelectWallet = (wallet: Wallet) => {
    setSelectedWallet(wallet);
    closeManageWallets();
  };

  // Bonus Code Handlers
  const openBonusCodePage = () => setShowBonusCodePage(true);
  const closeBonusCodePage = () => setShowBonusCodePage(false);

  const handleRedeemBonusCode = (code: string) => {
    if (!currentUser) return;

    const BONUS_AMOUNT = 1;

    if (currentUser.bonusRedeemed) {
      showToast('You have already redeemed a bonus code.', 'error');
      return;
    }

    const allCodes = getBonusCodes();
    const codeIndex = allCodes.findIndex(c => c.code === code);

    if (codeIndex === -1) {
        showToast('Invalid bonus code.', 'error');
        return;
    }

    const targetCode = allCodes[codeIndex];
    if (targetCode.uses >= targetCode.maxUses) {
        showToast('This bonus code has reached its usage limit.', 'error');
        return;
    }

    // Success: Update user
    const updatedUser: User = {
      ...currentUser,
      balance: currentUser.balance + BONUS_AMOUNT,
      bonusRedeemed: true,
    };
    setCurrentUser(updatedUser);
    updateUser(updatedUser);

    // Update code usage
    allCodes[codeIndex] = { ...targetCode, uses: targetCode.uses + 1 };
    saveBonusCodes(allCodes);

    // Notify and close
    showToast(`Bonus of GHS ${BONUS_AMOUNT.toFixed(2)} credited!`, 'success');
    closeBonusCodePage();
  };

  // --- ADMIN HANDLERS ---
  const handleAdminLogin = (credentials: { mobile: string; pass: string }) => {
    if (credentials.mobile === '0256414239' && credentials.pass === '1mymomisBerniceAbenaBentum') {
        setIsAdminLoggedIn(true);
        setAdminError('');
    } else {
        setAdminError('Invalid admin credentials.');
    }
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    setIsAdminMode(false); // Completely exit admin mode
    setCurrentPage('login'); // Return to login page
    // Clear url query params
    const url = new URL(window.location.href);
    url.searchParams.delete('path');
    window.history.pushState({}, '', url.toString());
  }

  const navigateToUserApp = () => {
    setIsAdminMode(false);
    setCurrentPage('login');
    const url = new URL(window.location.href);
    url.searchParams.delete('path');
    window.history.pushState({}, '', url.toString());
  }


  if (isAdminMode) {
      // Authentic and unique background for Admin Dashboard
      // Deep Slate to Indigo gradient
      const adminBgClass = "bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#312E81]";

      if (isAdminLoggedIn) {
          return (
             <div className={`${adminBgClass} min-h-screen text-white font-sans`}>
                <AdminDashboardPage onLogout={handleAdminLogout} />
             </div>
          );
      }
      return (
         <div className={`${adminBgClass} min-h-screen flex items-center justify-center font-sans`}>
            <AdminLoginPage 
                onLogin={handleAdminLogin} 
                error={adminError} 
                onNavigateToUserLogin={navigateToUserApp}
            />
         </div>
      );
  }

  // --- USER APP RENDER ---

  const renderLoggedInContent = () => {
    if (showBonusCodePage) {
        return <BonusCodePage onClose={closeBonusCodePage} onRedeem={handleRedeemBonusCode} />
    }
    if (showCustomerService) {
      return <CustomerServicePage onClose={closeCustomerService} />
    }
    if (showAddWalletPage) {
        return <AddWalletPage onClose={closeAddWallet} onAddWallet={handleAddWallet} />;
    }
    if (showManageWalletsPage) {
        return <ManageWalletsPage user={currentUser} onClose={closeManageWallets} onAdd={openAddWallet} onSelectWallet={handleSelectWallet} />;
    }
    if (showWithdrawalPage) {
        return <WithdrawalPage user={currentUser} onClose={closeWithdrawalPage} onShowToast={showToast} selectedWallet={selectedWallet} onManageWallets={() => openManageWallets('withdrawal')} onProcessWithdrawal={handleProcessWithdrawal} />;
    }
    if (selectedProduct) {
      return <ProductDetailsPage product={selectedProduct} onClose={handleCloseProductDetails} onConfirm={handleConfirmPurchase} />;
    }
    if (showRechargePage) {
        return <RechargePage onClose={closeRechargePage} onDeposit={handleDeposit} onShowToast={showToast} />
    }
     if (showRepaymentPage) {
        return <RepaymentPage onClose={closeRepaymentPage} amount={rechargeAmount} onShowToast={showToast} onSubmit={handleRechargeSubmit} />
    }
    if (showRechargeRecords) {
        return <RechargeRecordsPage onClose={closeRechargeRecords} user={currentUser} />;
    }
    if (showWithdrawalRecords) {
        return <WithdrawalRecordsPage onClose={closeWithdrawalRecords} user={currentUser} />;
    }

    switch (activeTab) {
      case 'home':
        return <HomePage onRechargeClick={openRechargePage} onWithdrawalClick={openWithdrawalPage} onBuyClick={handleBuyProduct} onOpenCustomerService={openCustomerService} />;
      case 'project':
        return <ProjectPage user={currentUser} />;
      case 'team':
        return <TeamPage user={currentUser} onShowToast={showToast} />;
      case 'mine':
        return currentUser ? (
          <MinePage 
            user={currentUser} 
            onLogout={handleLogout} 
            onRechargeClick={openRechargePage}
            onWithdrawalClick={openWithdrawalPage}
            onNavigateToProject={navigateToProject} 
            onOpenRechargeRecords={openRechargeRecords}
            onOpenWithdrawalRecords={openWithdrawalRecords}
            onShowToast={showToast}
            onManageWallets={() => openManageWallets('mine')}
            onOpenCustomerService={openCustomerService}
            onOpenBonusCodePage={openBonusCodePage}
          />
        ) : <LoginPage onNavigateToSignUp={navigateToSignUp} onLogin={handleLogin} error={loginError} onShowToast={showToast} />;
      default:
        return <HomePage onRechargeClick={openRechargePage} onWithdrawalClick={openWithdrawalPage} onBuyClick={handleBuyProduct} onOpenCustomerService={openCustomerService}/>;
    }
  };

  const NavButton: React.FC<{ tab: ActiveTab; label: string; icon: React.ReactNode }> = ({ tab, label, icon }) => (
    <button 
      className={`flex flex-col items-center transition-colors ${activeTab === tab ? 'text-[#FF5A5F]' : 'text-gray-500'}`}
      onClick={() => setActiveTab(tab)}
    >
      {icon}
      <span className={`text-xs ${activeTab === tab ? 'font-bold' : ''}`}>{label}</span>
    </button>
  );

  const showNav = !showRechargePage && !showRepaymentPage && !showRechargeRecords && !showWithdrawalRecords && !selectedProduct && !showWithdrawalPage && !showManageWalletsPage && !showAddWalletPage && !showCustomerService && !showBonusCodePage;

  const backgroundClass = 'bg-gradient-to-br from-[#ff8a8e] to-[#ff5a5f]';

  return (
    <div className={`${backgroundClass} min-h-screen font-sans text-gray-800`}>
      {isLoggedIn ? (
        <div className="relative min-h-screen bg-gray-50">
          {renderLoggedInContent()}
          <NotificationModal 
            isOpen={isNotificationVisible}
            onClose={handleCloseNotification}
            onOpenCustomerService={openCustomerService}
          />
          <RechargeModal
            isOpen={isRechargeModalVisible}
            onClose={closeRechargeModal}
            onConfirm={handleContinueToRepay}
          />
          {showNav && (
            <nav className="fixed bottom-0 left-0 right-0 bg-white shadow-[0_-2px_5px_rgba(0,0,0,0.1)] flex justify-around items-center p-2">
               <NavButton tab="home" label="Home" icon={<HomeIcon className="w-6 h-6 mb-0.5" />} />
               <NavButton tab="project" label="Project" icon={<ProjectIcon className="w-6 h-6 mb-0.5" />} />
               <NavButton tab="team" label="Team" icon={<TeamIcon className="w-6 h-6 mb-0.5" />} />
               <NavButton tab="mine" label="Mine" icon={<MineIcon className="w-6 h-6 mb-0.5" />} />
            </nav>
          )}
        </div>
      ) : (
        <>
          {currentPage === 'login' && (
            <>
                <LoginPage 
                onNavigateToSignUp={navigateToSignUp}
                onLogin={handleLogin}
                error={loginError}
                onShowToast={showToast}
                />
                <SessionConflictModal
                    isOpen={showSessionConflictModal}
                    onCancel={() => setShowSessionConflictModal(false)}
                    onConfirmForceLogin={handleForceLogin}
                />
            </>
          )}
           {currentPage === 'signup' && (
            <SignUpPage 
              onNavigateToLogin={navigateToLogin}
              onSignUp={handleSignUp}
            />
          )}
        </>
      )}
      {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}
    </div>
  );
};

export default App;
