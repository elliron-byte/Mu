
import type { Product } from './ProductDetailsPage';
import { supabase } from './supabaseClient';

export type Wallet = {
  type: 'MTN' | 'VODAFONE' | 'AIRTELTIGO';
  name: string;
  accountNumber: string;
};

export type Investment = {
  productId: number; // VIP level
  purchaseTimestamp: number;
  creditsReceived: number;
  product: Product;
};

export type Withdrawal = {
  amount: number;
  date: number; // timestamp
  status: 'pending' | 'successful' | 'failed';
  wallet: Wallet;
};

export type RechargeRecord = {
  id: string;
  userMobile: string;
  amount: number;
  txnId: string;
  status: 'pending' | 'successful' | 'failed';
  timestamp: number;
};

export type BonusCode = {
  code: string;
  uses: number;
  maxUses: number;
};

export type User = {
  mobile: string;
  password: string;
  balance: number;
  investments: Investment[];
  wallets: Wallet[];
  withdrawals: Withdrawal[];
  referralCode: string;
  bonusRedeemed: boolean;
  referredBy?: string;
  referrals: string[];
  referralIncome: number;
  sessionToken?: string; // New field for session management
  lastUpdated: number; // Timestamp for sync conflict resolution
};

const USERS_STORAGE_KEY = 'airbnb_investment_users';
const RECHARGE_RECORDS_STORAGE_KEY = 'airbnb_investment_recharge_records';
const BONUS_CODES_STORAGE_KEY = 'airbnb_investment_bonus_codes';

// --- Supabase Interaction Helpers ---

/**
 * Loads data from Supabase tables and updates localStorage cache.
 * Implements "Last Write Wins" based on lastUpdated timestamp to prevent overwriting local progress.
 */
const pullFromSupabase = async () => {
    try {
        // 1. Fetch Users
        const { data: usersData, error: usersError } = await supabase
            .from('app_users')
            .select('user_data');
        
        if (usersError) console.error('Supabase users fetch error:', usersError);
        else if (usersData) {
            const remoteUsers = usersData.map((row: any) => row.user_data) as User[];
            const localUsers = getUsers();
            const localUserMap = new Map(localUsers.map(u => [u.mobile, u]));

            const mergedUsers = remoteUsers.map(remoteUser => {
                const localUser = localUserMap.get(remoteUser.mobile);
                // Intelligent Merge:
                // If we have a local copy and it's newer than the server copy (e.g., just credited income),
                // keep the local copy. This prevents the server from reverting our progress.
                if (localUser && (localUser.lastUpdated || 0) > (remoteUser.lastUpdated || 0)) {
                    return localUser;
                }
                return remoteUser;
            });

            // Ensure we don't lose users created locally but not yet pushed
            localUsers.forEach(localUser => {
                if (!mergedUsers.find(u => u.mobile === localUser.mobile)) {
                    mergedUsers.push(localUser);
                }
            });

            localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(mergedUsers));
            // Dispatch storage event to update Admin Dashboard live
            window.dispatchEvent(new StorageEvent('storage', { key: USERS_STORAGE_KEY }));
        }

        // 2. Fetch Recharge Records
        const { data: rechargeData, error: rechargeError } = await supabase
            .from('app_recharges')
            .select('record_data');

        if (rechargeError) console.error('Supabase recharge fetch error:', rechargeError);
        else if (rechargeData) {
            const remoteRecords = rechargeData.map((row: any) => row.record_data) as RechargeRecord[];
            const localRecords = getRechargeRecords();
            const remoteRecordIds = new Set(remoteRecords.map(r => r.id));
            
            const mergedRecords = [...remoteRecords];
            
            // Keep local records that haven't reached the server yet
            localRecords.forEach(localRecord => {
                if (!remoteRecordIds.has(localRecord.id)) {
                    mergedRecords.push(localRecord);
                }
            });

            localStorage.setItem(RECHARGE_RECORDS_STORAGE_KEY, JSON.stringify(mergedRecords));
            window.dispatchEvent(new StorageEvent('storage', { key: RECHARGE_RECORDS_STORAGE_KEY }));
        }

        // 3. Fetch Bonus Codes
        const { data: bonusData, error: bonusError } = await supabase
            .from('app_bonus_codes')
            .select('code_data');

        if (bonusError) console.error('Supabase bonus fetch error:', bonusError);
        else if (bonusData) {
            const codes = bonusData.map((row: any) => row.code_data);
            localStorage.setItem(BONUS_CODES_STORAGE_KEY, JSON.stringify(codes));
        }

    } catch (err) {
        console.error('Pull from Supabase failed:', err);
    }
};

/**
 * Initialize storage:
 * 1. Pulls latest data from Supabase.
 * 2. If Supabase is empty, seeds it with default data.
 * 3. Starts a poller to keep local cache in sync.
 */
export const initializeStorage = async (): Promise<void> => {
    await pullFromSupabase();

    // Check if empty (First run on new DB)
    const users = getUsers();
    if (users.length === 0) {
        const defaultUser: User = {
            mobile: '123456789',
            password: 'password',
            balance: 50000,
            investments: [],
            wallets: [],
            withdrawals: [],
            referralCode: '12345',
            bonusRedeemed: false,
            referrals: [],
            referralIncome: 0,
            sessionToken: '',
            lastUpdated: Date.now()
        };
        await addUser(defaultUser); // This writes to Supabase + Local
    }

    const bonusCodes = getBonusCodes();
    if (bonusCodes.length === 0) {
        const initialCodes: BonusCode[] = [
            { code: 'AIRBNB2026', uses: 0, maxUses: 30 },
            { code: '28BNBAIR', uses: 0, maxUses: 30 },
            { code: 'ARB2026', uses: 0, maxUses: 30 },
            { code: 'TRIAL2026', uses: 0, maxUses: 30 },
            { code: 'PINK', uses: 0, maxUses: 30 },
            { code: 'CURLEDPINK', uses: 0, maxUses: 30 },
            { code: 'ELLISHM', uses: 0, maxUses: 30 },
            { code: 'GVJ26', uses: 0, maxUses: 30 },
            { code: 'TW2Z6', uses: 0, maxUses: 30 },
        ];
        saveBonusCodes(initialCodes); // Saves local
        // Push codes to Supabase
        for (const c of initialCodes) {
            await supabase.from('app_bonus_codes').upsert({ code: c.code, code_data: c });
        }
    }

    // Start Polling Supabase for changes (Real-time simulation)
    // This ensures Admin Dashboard sees new users created on other devices
    setInterval(() => {
        pullFromSupabase();
    }, 5000); 
};

// --- Sync Placeholder for compatibility ---
export const syncData = async (forcePush: boolean = false, onlyPull: boolean = false): Promise<boolean> => {
    // We map this to pullFromSupabase for the dashboard refresh button
    if (onlyPull) {
        await pullFromSupabase();
        return true;
    }
    // forcePush logic is now handled individually in actions (addUser, etc)
    return true;
};
export const getCloudId = () => "SUPABASE_INTEGRATED";
export const setCloudId = (id: string) => {};


// --- User Operations ---

export const getUsers = (): User[] => {
  try {
    const savedUsers = localStorage.getItem(USERS_STORAGE_KEY);
    return savedUsers ? JSON.parse(savedUsers) : [];
  } catch (error) {
    return [];
  }
};

const saveUsersLocal = (users: User[]): void => {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
};

// Helper function to normalize mobile numbers
const normalizeMobile = (mobile: string): string => {
  const cleaned = mobile.replace(/\s+/g, ''); 
  if (cleaned.length === 10 && cleaned.startsWith('0')) {
    return cleaned.substring(1);
  }
  return cleaned;
};

const generateUniqueReferralCode = (existingUsers: User[]): string => {
    let code: string;
    const existingCodes = new Set(existingUsers.map(u => u.referralCode));
    do {
        code = Math.floor(10000 + Math.random() * 90000).toString();
    } while (existingCodes.has(code));
    return code;
};

export const addUser = async (newUser: { mobile: string; password: string; invitationCode?: string } | User): Promise<boolean> => {
  // Refresh local cache first to ensure uniqueness check is accurate
  await pullFromSupabase();
  
  const users = getUsers();
  const mobileInput = newUser.mobile; // Access strictly
  const normalizedMobile = normalizeMobile(mobileInput);
  
  if (users.some(user => user.mobile === normalizedMobile)) {
    return false;
  }
  
  let userToSave: User;

  if ('balance' in newUser) {
      // It's already a full User object (used in initialization)
      userToSave = { ...newUser, mobile: normalizedMobile };
  } else {
      // It's a registration input
      userToSave = { 
        mobile: normalizedMobile, 
        password: newUser.password, 
        balance: 20, 
        investments: [], 
        wallets: [], 
        withdrawals: [],
        referralCode: generateUniqueReferralCode(users),
        bonusRedeemed: false,
        referredBy: newUser.invitationCode || undefined,
        referrals: [],
        referralIncome: 0,
        sessionToken: '',
        lastUpdated: Date.now()
      };

      if (newUser.invitationCode) {
        const referrerIndex = users.findIndex(u => u.referralCode === newUser.invitationCode);
        if (referrerIndex !== -1) {
          if (!users[referrerIndex].referrals) users[referrerIndex].referrals = [];
          users[referrerIndex].referrals.push(userToSave.mobile);
          users[referrerIndex].lastUpdated = Date.now();
          
          // Update Referrer in Supabase
          await supabase.from('app_users').upsert({
              mobile: users[referrerIndex].mobile,
              user_data: users[referrerIndex],
              last_updated: users[referrerIndex].lastUpdated
          });
        }
      }
  }

  // Update Local
  users.push(userToSave);
  saveUsersLocal(users);

  // Push to Supabase
  const { error } = await supabase.from('app_users').insert({
      mobile: userToSave.mobile,
      user_data: userToSave,
      last_updated: userToSave.lastUpdated
  });

  if (error) {
      console.error("Supabase Add User Error", error);
      // In a real app, rollback local state here or show error
  }

  return true;
};

export const findUser = (credentials: { mobile: string; password: string }): User | undefined => {
  const users = getUsers();
  const normalizedMobile = normalizeMobile(credentials.mobile);
  return users.find(user => user.mobile === normalizedMobile && user.password === credentials.password);
};

export const updateUser = async (updatedUser: User): Promise<void> => {
  const users = getUsers();
  const userIndex = users.findIndex(user => user.mobile === updatedUser.mobile);
  
  if (userIndex !== -1) {
    const userToSave = { ...updatedUser, lastUpdated: Date.now() };
    
    // Optimistic Update: Update Local immediately
    users[userIndex] = userToSave;
    saveUsersLocal(users);

    // Push to Supabase
    const { error } = await supabase.from('app_users').upsert({
        mobile: userToSave.mobile,
        user_data: userToSave,
        last_updated: userToSave.lastUpdated
    });

    if (error) console.error("Supabase Update User Error", error);
  }
};

// --- Recharge Records ---

export const getRechargeRecords = (): RechargeRecord[] => {
  try {
    const savedRecords = localStorage.getItem(RECHARGE_RECORDS_STORAGE_KEY);
    return savedRecords ? JSON.parse(savedRecords) : [];
  } catch (error) {
    return [];
  }
};

const saveRechargeRecordsLocal = (records: RechargeRecord[]): void => {
    localStorage.setItem(RECHARGE_RECORDS_STORAGE_KEY, JSON.stringify(records));
};

export const addRechargeRecord = async (record: Omit<RechargeRecord, 'id' | 'status' | 'timestamp'>): Promise<void> => {
  const records = getRechargeRecords();
  const newRecord: RechargeRecord = {
    ...record,
    id: `rec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    status: 'pending',
    timestamp: Date.now(),
  };
  
  // Optimistic Local Update
  records.push(newRecord);
  saveRechargeRecordsLocal(records);

  // Push to Supabase
  await supabase.from('app_recharges').insert({
      id: newRecord.id,
      record_data: newRecord,
      timestamp: newRecord.timestamp
  });
};

export const updateRechargeRecord = async (updatedRecord: RechargeRecord): Promise<void> => {
  let records = getRechargeRecords();
  const recordIndex = records.findIndex(rec => rec.id === updatedRecord.id);
  
  if (recordIndex !== -1) {
    // Optimistic Local Update
    records[recordIndex] = updatedRecord;
    saveRechargeRecordsLocal(records);

    // Push to Supabase
    await supabase.from('app_recharges').upsert({
        id: updatedRecord.id,
        record_data: updatedRecord,
        timestamp: updatedRecord.timestamp
    });
  }
};

// --- Bonus Codes ---

export const getBonusCodes = (): BonusCode[] => {
  try {
    const savedCodes = localStorage.getItem(BONUS_CODES_STORAGE_KEY);
    return savedCodes ? JSON.parse(savedCodes) : [];
  } catch (error) {
    return [];
  }
};

export const saveBonusCodes = async (codes: BonusCode[]): Promise<void> => {
    localStorage.setItem(BONUS_CODES_STORAGE_KEY, JSON.stringify(codes));
    // Since this function is usually called with the whole array, we iterate to upsert
    // This is less efficient but compatible with existing API structure
    for(const c of codes) {
        await supabase.from('app_bonus_codes').upsert({
            code: c.code,
            code_data: c
        });
    }
};
