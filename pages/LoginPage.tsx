import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useParams, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserType } from '../types';
import logo from '../assets/logo.png';
import ThemePicker from '../components/ThemePicker';

// ─── Icons ───────────────────────────────────────────────────────────────────
const EyeIcon = ({ open }: { open: boolean }) =>
  open ? (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" /><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" /><line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  );

const LearnerIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
    <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" />
  </svg>
);
const PharmacistIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
    <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4m0 0h18" />
  </svg>
);
const AdminIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);
const SpinnerIcon = () => (
  <svg className="animate-spin w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
  </svg>
);

// ─── Config per userType ──────────────────────────────────────────────────────
const TYPE_CONFIG = {
  [UserType.Learner]: {
    icon: <LearnerIcon />,
    label: 'Learner',
    gradient: 'from-emerald-500 to-teal-600',
    lightBg: 'bg-emerald-50',
    accentText: 'text-emerald-600',
    accentBorder: 'border-emerald-300',
    accentRing: 'focus:ring-emerald-400',
    badgeBg: 'bg-emerald-100 text-emerald-800',
    tagline: 'Showcase your verified skills & credentials',
    features: ['Upload & verify certificates', 'NSQF skill mapping', 'Track your learning journey'],
  },
  [UserType.Pharmacist]: {
    icon: <PharmacistIcon />,
    label: 'Pharmacist',
    gradient: 'from-blue-500 to-cyan-600',
    lightBg: 'bg-blue-50',
    accentText: 'text-blue-600',
    accentBorder: 'border-blue-300',
    accentRing: 'focus:ring-blue-400',
    badgeBg: 'bg-blue-100 text-blue-800',
    tagline: 'Dispense medicines from doctor prescriptions',
    features: ['View ICD/TM2 coded prescriptions', 'Confirm & dispense medicines', 'Track patient medicine history'],
  },
  [UserType.Admin]: {
    icon: <AdminIcon />,
    label: 'Admin',
    gradient: 'from-violet-500 to-purple-700',
    lightBg: 'bg-violet-50',
    accentText: 'text-violet-700',
    accentBorder: 'border-violet-300',
    accentRing: 'focus:ring-violet-400',
    badgeBg: 'bg-violet-100 text-violet-800',
    tagline: 'Platform management & oversight',
    features: ['Manage all users & credentials', 'Review verification requests', 'Platform analytics & settings'],
  },
  [UserType.Client]: {
    icon: <span className="text-2xl">🩺</span>,
    label: 'Client / Patient',
    gradient: 'from-rose-500 to-pink-600',
    lightBg: 'bg-rose-50',
    accentText: 'text-rose-600',
    accentBorder: 'border-rose-300',
    accentRing: 'focus:ring-rose-400',
    badgeBg: 'bg-rose-100 text-rose-800',
    tagline: 'Track your health with ICD-11 codes',
    features: ['Log symptoms with ICD-11 codes', 'AYUSH NAMASTE code support', 'Secure personal health record'],
  },
  [UserType.Doctor]: {
    icon: <span className="text-2xl">👨‍⚕️</span>,
    label: 'Doctor',
    gradient: 'from-violet-600 to-purple-800',
    lightBg: 'bg-violet-50',
    accentText: 'text-violet-700',
    accentBorder: 'border-violet-300',
    accentRing: 'focus:ring-violet-400',
    badgeBg: 'bg-violet-100 text-violet-800',
    tagline: 'Manage patient medical records',
    features: ['View all registered patients', 'Add ICD-11 coded diagnoses', 'Monitor symptom history'],
  },
};

const LoginPage: React.FC = () => {
  const { userType: userTypeParam } = useParams<{ userType: 'learner' | 'employer' | 'admin' }>();
  const userType = userTypeParam as UserType;
  const config = TYPE_CONFIG[userType];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mfaStep, setMfaStep] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [tempUserId, setTempUserId] = useState<string | null>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { login, verifyMfa, serverOnline } = useAuth();

  // Check if redirected here after verification rejection
  const rejectedByVerification = (location.state as any)?.verificationRejected;

  useEffect(() => {
    if (!config) navigate('/');
  }, [userType, navigate, config]);

  if (!config) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    if (mfaStep && tempUserId) {
      const result = await verifyMfa(tempUserId, mfaCode, userType);
      setLoading(false);
      if (result.success) {
        navigate(`/dashboard/${userType}`);
      } else {
        setError(result.error ?? 'MFA verification failed.');
      }
      return;
    }

    const result = await login(email, password, userType);
    setLoading(false);
    if (result.success) {
      if (result.mfaRequired) {
        setMfaStep(true);
        setTempUserId(result.userId ?? null);
      } else {
        navigate(`/dashboard/${userType}`);
      }
    } else {
      setError(result.error ?? 'Login failed. Please try again.');
    }
  };

  const handleQuickFill = (e: React.MouseEvent, em: string, pw: string) => {
    e.preventDefault();
    setEmail(em);
    setPassword(pw);
  };

  const demoMap: Partial<Record<UserType, { email: string; password: string }>> = {
    [UserType.Learner]: { email: 'priya.sharma@example.com', password: 'password123' },
    [UserType.Pharmacist]: { email: 'ravi.kumar@citypharmacy.com', password: 'password123' },
    [UserType.Admin]: { email: 'admin@healthsystem.com', password: 'password123' },
    [UserType.Client]: { email: 'rohan.mehta@example.com', password: 'password123' },
    [UserType.Doctor]: { email: 'dr.anjali@healthhub.com', password: 'password123' },
  };

  return (
    <div className="min-h-screen flex">
      {/* ─── Left visual panel ─── */}
      <div className={`hidden lg:flex lg:w-5/12 flex-col justify-between p-12 bg-gradient-to-br ${config.gradient} text-white relative overflow-hidden sticky top-0 h-screen flex-shrink-0`}>
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full -translate-y-1/3 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-56 h-56 bg-white/10 rounded-full translate-y-1/3 -translate-x-1/3" />

        <div className="relative">
          <Link to="/" className="text-2xl font-extrabold tracking-tight flex flex-col items-center gap-3">
            <img src={logo} alt="UpCred-X" className="w-44 h-44 rounded-3xl object-contain bg-white p-2 shadow-lg" />
            <span>UpCred-X</span>
          </Link>
        </div>

        <div className="relative space-y-8">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
            {config.icon}
          </div>
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full mb-4">
              {config.label} Portal
            </span>
            <h2 className="text-4xl font-extrabold leading-tight mb-3">
              {config.tagline}
            </h2>
            <p className="text-white/80 text-base leading-relaxed">
              Sign in to access your personalised dashboard and manage your profile.
            </p>
          </div>
          <ul className="space-y-3">
            {config.features.map(f => (
              <li key={f} className="flex items-center gap-3 text-sm text-white/90">
                <span className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 text-xs">✓</span>
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative text-xs text-white/50">
          © 2025 UpCred-X · Smart Credential Hub
        </div>
      </div>

      {/* ─── Right form panel ─── */}
      <div className="flex-1 flex flex-col items-center px-6 py-12 min-h-screen" style={{ backgroundColor: 'var(--color-bg-main, #fff)' }}>
        <div className="w-full max-w-md">
          {/* Theme Picker */}
          <div className="flex justify-end mb-4">
            <ThemePicker />
          </div>
          {/* Mobile logo */}
          <Link to="/" className="lg:hidden flex flex-col items-center justify-center gap-3 text-2xl font-extrabold text-primary mb-8 text-center">
            <img src={logo} alt="UpCred-X" className="w-32 h-32 rounded-3xl object-contain bg-white p-1.5 shadow-md" />
            <span>UpCred-X</span>
          </Link>

          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-1">{config.label} Sign In</h1>
            <p className="text-gray-500 text-sm">Welcome back — enter your credentials below.</p>
          </div>

          {/* Server offline warning */}
          {!serverOnline && (
            <div className="flex gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl mb-5">
              <span className="text-amber-500 flex-shrink-0">⚠️</span>
              <p className="text-xs text-amber-700 leading-relaxed">
                <strong>Backend server is offline.</strong> Using demo credentials only. Start <code>server/server.js</code> to enable real accounts.
              </p>
            </div>
          )}

          {/* Demo quick-fill */}
          <div className={`${config.lightBg} border ${config.accentBorder} rounded-xl p-4 mb-6`}>
            <div className="flex items-center justify-between mb-2">
              <p className={`text-xs font-bold ${config.accentText} uppercase tracking-wide`}>Demo Credentials</p>
              <button
                onClick={(e) => handleQuickFill(e, demoMap[userType].email, demoMap[userType].password)}
                className={`text-xs font-semibold ${config.accentText} hover:underline transition-colors`}
              >
                Auto-fill →
              </button>
            </div>
            <p className="text-xs text-gray-600"><span className="font-medium">Email:</span> {demoMap[userType].email}</p>
            <p className="text-xs text-gray-600"><span className="font-medium">Password:</span> {demoMap[userType].password}</p>
          </div>

          {/* Verification Rejected Banner (for doctors blocked by AI scoring) */}
          {rejectedByVerification && (
            <div className="flex gap-3 p-4 bg-red-50 border-2 border-red-300 rounded-xl mb-5">
              <span className="text-2xl flex-shrink-0">🔒</span>
              <div>
                <p className="text-sm font-bold text-red-800">Access Denied — Verification Failed</p>
                <p className="text-xs text-red-700 mt-1 leading-relaxed">
                  Please verify all your info are correct. Your verification score is too low to access the doctor dashboard.
                  Contact support or re-register with valid credentials.
                </p>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded-xl mb-5 text-sm text-red-700">
              <span>⚠</span> {error}
            </div>
          )}

          <form id="login-form" onSubmit={handleSubmit} className="space-y-5">
            {!mfaStep ? (
              <>
                {/* Email */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className={`w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 ${config.accentRing} focus:border-transparent transition-all bg-gray-50 hover:bg-white`}
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPwd ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className={`w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 ${config.accentRing} focus:border-transparent transition-all bg-gray-50 hover:bg-white`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd(!showPwd)}
                      className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <EyeIcon open={showPwd} />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Authenticator Code (6 digits)</label>
                <input
                  id="login-mfa-code"
                  type="text"
                  value={mfaCode}
                  onChange={e => setMfaCode(e.target.value)}
                  placeholder="123456"
                  required
                  maxLength={6}
                  className={`w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 ${config.accentRing} focus:border-transparent transition-all bg-gray-50 hover:bg-white tracking-widest text-center text-lg font-mono`}
                />
              </div>
            )}

            <button
              id="login-submit-btn"
              type="submit"
              disabled={loading}
              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r ${config.gradient} hover:opacity-90 active:scale-[0.98] transition-all duration-200 shadow-lg disabled:opacity-60 disabled:cursor-not-allowed`}
            >
              {loading ? <><SpinnerIcon /> {mfaStep ? 'Verifying…' : 'Signing in…'}</> : (mfaStep ? 'Verify Code' : `Sign In as ${config.label}`)}
            </button>
          </form>

          {/* Switch user type / register */}
          <div className="mt-8 pt-6 border-t border-gray-100 space-y-4">
            {userType !== UserType.Admin && (
              <p className="text-center text-sm text-gray-500">
                Don't have an account?{' '}
                <Link to={`/register/${userType}`} className={`font-semibold ${config.accentText} hover:underline`}>
                  Register here
                </Link>
              </p>
            )}
            <div className="flex items-center justify-center gap-3 flex-wrap text-xs text-gray-400">
              {userType !== UserType.Learner && <Link to="/login/learner" className="hover:text-gray-600">Learner</Link>}
              {userType !== UserType.Pharmacist && <Link to="/login/pharmacist" className="hover:text-gray-600">Pharmacist</Link>}
              {userType !== UserType.Client && <Link to="/login/client" className="hover:text-gray-600">Patient</Link>}
              {userType !== UserType.Doctor && <Link to="/login/doctor" className="hover:text-gray-600">Doctor</Link>}
              {userType !== UserType.Admin && <Link to="/login/admin" className="hover:text-gray-600">Admin</Link>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
