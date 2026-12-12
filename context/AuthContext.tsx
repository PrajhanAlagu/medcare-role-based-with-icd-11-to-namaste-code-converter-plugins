import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { UserType, LearnerProfile, PharmacistProfile, AdminProfile } from '../types';
import { DUMMY_LEARNERS, DUMMY_EMPLOYERS, DUMMY_ADMINS } from '../constants';
import { API_BASE as _API_BASE } from '../utils/apiBase';

const API_BASE = `${_API_BASE}/api`;
const TOKEN_KEY = 'skillstack_token';
const USER_KEY = 'skillstack_user';
const TYPE_KEY = 'skillstack_type';

export interface AuthUser {
  id: string;
  name?: string;
  email: string;
  userType: UserType;
  companyName?: string;
  targetRole?: string;
  specialization?: string;
  licenseNo?: string;
  hospital?: string;
  age?: number;
  gender?: string;
  bloodGroup?: string;
  phone?: string;
  isVerified?: boolean;
  verificationLog?: string;
  verificationStatus?: string;    // 'approved' | 'admin_review' | 'rejected' | 'pending'
  verificationScore?: number;     // 0-100
  adminRejected?: number;
  aadhaarMasked?: string;         // masked Aadhaar stored for display
  panMasked?: string;             // masked PAN stored for display
  mfaEnabled?: boolean;
  phoneVerified?: boolean;        // true when doctor's phone has been SMS-OTP verified
}

interface AuthContextType {
  user: LearnerProfile | PharmacistProfile | AdminProfile | null;
  authUser: AuthUser | null;           // Rich API user
  userType: UserType | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, pass: string, type: UserType) => Promise<{ success: boolean; mfaRequired?: boolean; userId?: string; error?: string }>;
  verifyMfa: (userId: string, code: string, type: UserType) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, pass: string, type: UserType, extra?: Record<string, unknown>) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateAuthUser: (fields: Partial<AuthUser>) => void;
  /** Whether the API server is reachable */
  serverOnline: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper: map API user to the legacy profile shape used by pages
function toProfile(au: AuthUser): LearnerProfile | PharmacistProfile | AdminProfile {
  if (au.userType === UserType.Learner) {
    // Try to find rich dummy data first so dashboards keep working
    const rich = DUMMY_LEARNERS.find(l => l.email === au.email);
    if (rich) return rich;
    return {
      id: au.id,
      name: au.name ?? au.email,
      email: au.email,
      target_role: au.targetRole ?? 'Professional',
      average_nsqf: 0,
      target_nsqf: 5,
      categories: [],
      gaps: [],
    } as LearnerProfile;
  }
  if (au.userType === UserType.Pharmacist) {
    return {
      id: au.id,
      name: au.name ?? 'Pharmacist',
      email: au.email,
      pharmacy_name: au.companyName ?? 'Hospital Pharmacy',
      hospital: au.hospital,
      license_no: au.licenseNo,
    } as PharmacistProfile;
  }
  return { id: au.id, name: au.name ?? 'Admin', email: au.email } as AdminProfile;
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [user, setUser] = useState<LearnerProfile | PharmacistProfile | AdminProfile | null>(null);
  const [userType, setUserType] = useState<UserType | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [serverOnline, setServerOnline] = useState(true);

  // ─── Restore session on mount ──────────────────────────────────────────────
  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    const savedUser = localStorage.getItem(USER_KEY);
    const savedType = localStorage.getItem(TYPE_KEY) as UserType | null;

    if (savedToken && savedUser && savedType) {
      try {
        const au: AuthUser = JSON.parse(savedUser);
        setToken(savedToken);
        setAuthUser(au);
        setUserType(savedType);
        setUser(toProfile(au));
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(TYPE_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  // ─── Check server availability ─────────────────────────────────────────────
  useEffect(() => {
    fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(3000) })
      .then(r => setServerOnline(r.ok))
      .catch(() => setServerOnline(false));
  }, []);

  // ─── Persist session ───────────────────────────────────────────────────────
  function persistSession(au: AuthUser, t: string) {
    localStorage.setItem(TOKEN_KEY, t);
    localStorage.setItem(USER_KEY, JSON.stringify(au));
    localStorage.setItem(TYPE_KEY, au.userType);
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TYPE_KEY);
  }

  // ─── Login ─────────────────────────────────────────────────────────────────
  const login = async (email: string, pass: string, type: UserType): Promise<{ success: boolean; mfaRequired?: boolean; userId?: string; error?: string }> => {
    // ── Try API first ──
    if (serverOnline) {
      try {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password: pass, userType: type }),
        });
        const data = await res.json();
        if (res.status === 403 && data.verificationStatus === 'rejected') {
          // Doctor blocked due to low verification score
          return { success: false, error: data.error ?? 'Please verify all your info are correct.' };
        }
        if (res.ok && data.mfaRequired) {
          return { success: true, mfaRequired: true, userId: data.userId };
        }
        if (res.ok && data.token) {
          const au: AuthUser = { ...data.user, userType: type };
          persistSession(au, data.token);
          setToken(data.token);
          setAuthUser(au);
          setUserType(type);
          setUser(toProfile(au));
          return { success: true };
        }
        return { success: false, error: data.error ?? 'Login failed.' };
      } catch {
        setServerOnline(false);
      }
    }

    // ── Fallback: dummy data login (server offline) ──
    let foundUser: LearnerProfile | PharmacistProfile | AdminProfile | undefined;
    if (type === UserType.Learner) foundUser = DUMMY_LEARNERS.find(u => u.email === email && u.password === pass);
    if (type === UserType.Pharmacist) foundUser = DUMMY_EMPLOYERS.find(u => u.email === email && u.password === pass);
    if (type === UserType.Admin) foundUser = DUMMY_ADMINS.find(u => u.email === email && u.password === pass);

    if (foundUser) {
      const name = 'name' in foundUser ? (foundUser as any).name : 'User';
      const au: AuthUser = { id: foundUser.id, name, email, userType: type };
      setAuthUser(au);
      setUserType(type);
      setUser(foundUser);
      return { success: true };
    }
    return { success: false, error: 'Invalid email or password.' };
  };

  // ─── Verify MFA ────────────────────────────────────────────────────────────
  const verifyMfa = async (userId: string, code: string, type: UserType): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`${API_BASE}/auth/verify-mfa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, code }),
      });
      const data = await res.json();
      if (res.ok && data.token) {
        const au: AuthUser = { ...data.user, userType: type };
        persistSession(au, data.token);
        setToken(data.token);
        setAuthUser(au);
        setUserType(type);
        setUser(toProfile(au));
        return { success: true };
      }
      return { success: false, error: data.error ?? 'Invalid authenticator code.' };
    } catch {
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  // ─── Register ──────────────────────────────────────────────────────────────
  const register = async (
    name: string,
    email: string,
    pass: string,
    type: UserType,
    extra?: { companyName?: string; targetRole?: string },
  ): Promise<{ success: boolean; error?: string }> => {
    if (!serverOnline) {
      return { success: false, error: 'Server is offline. Please start the backend server and try again.' };
    }
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password: pass, userType: type, ...extra }),
      });
      const data = await res.json();
      if (res.status === 403 && data.verificationStatus === 'rejected') {
        // Doctor rejected by AI scoring — do not log them in
        return { success: false, error: data.error ?? 'Please verify all your info are correct.' };
      }
      if (res.ok && data.token) {
        const au: AuthUser = { ...data.user, userType: type };
        persistSession(au, data.token);
        setToken(data.token);
        setAuthUser(au);
        setUserType(type);
        setUser(toProfile(au));
        return { success: true };
      }
      return { success: false, error: data.error ?? 'Registration failed.' };
    } catch {
      setServerOnline(false);
      return { success: false, error: 'Could not reach the server. Please make sure the backend is running.' };
    }
  };

  // ─── Logout ────────────────────────────────────────────────────────────────
  const logout = () => {
    clearSession();
    setToken(null);
    setAuthUser(null);
    setUserType(null);
    setUser(null);
  };

  const updateAuthUser = (fields: Partial<AuthUser>) => {
    if (!authUser) return;
    const updated = { ...authUser, ...fields };
    setAuthUser(updated);
    localStorage.setItem(USER_KEY, JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, authUser, userType, token, isLoading, login, verifyMfa, register, logout, serverOnline, updateAuthUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
