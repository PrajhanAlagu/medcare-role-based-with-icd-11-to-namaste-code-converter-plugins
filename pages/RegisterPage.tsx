import React, { useState } from 'react';
import { useNavigate, Link, useParams, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserType } from '../types';
import ThemePicker from '../components/ThemePicker';

// ─── Icons ────────────────────────────────────────────────────────────────────
const EyeIcon = ({ open }: { open: boolean }) =>
  open ? (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  );

const SpinnerIcon = () => (
  <svg className="animate-spin w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 text-green-500">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><path d="m9 11 3 3L22 4" />
  </svg>
);

// ─── Role Configs ─────────────────────────────────────────────────────────────
const ROLE_CONFIG = {
  [UserType.Learner]: {
    label: 'Learner',
    gradient: 'from-emerald-500 to-teal-600',
    lightBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    accentBorder: 'border-emerald-200',
    accentRing: 'focus:ring-emerald-400',
    tagline: 'Build your verified skill portfolio',
    benefits: ['Upload & verify certificates', 'NSQF skill mapping', 'AI skill gap analysis', 'ICD-11 & AYUSH code integration'],
    extraFields: ['targetRole'],
    dashPath: '/dashboard/learner',
  },
  [UserType.Pharmacist]: {
    label: 'Pharmacist',
    gradient: 'from-blue-500 to-indigo-600',
    lightBg: 'bg-blue-50',
    accentText: 'text-blue-700',
    accentBorder: 'border-blue-200',
    accentRing: 'focus:ring-blue-400',
    tagline: 'Dispense medicines from doctor prescriptions',
    benefits: ['View ICD/TM2 coded prescriptions', 'Verify patient identity securely', 'Track dispensed medicines', 'Integrated with hospital workflow'],
    extraFields: ['pharmacyName', 'licenseNo', 'hospital'],
    dashPath: '/dashboard/pharmacist',
  },
  [UserType.Client]: {
    label: 'Client / Patient',
    gradient: 'from-rose-500 to-pink-600',
    lightBg: 'bg-rose-50',
    accentText: 'text-rose-700',
    accentBorder: 'border-rose-200',
    accentRing: 'focus:ring-rose-400',
    tagline: 'Track your health with ICD-11 codes',
    benefits: ['Log symptoms with ICD-11 codes', 'AYUSH NAMASTE code support', 'Secure health record', 'Reviewed by your doctor'],
    extraFields: ['age', 'gender', 'bloodGroup', 'phone'],
    dashPath: '/dashboard/client',
  },
  [UserType.Doctor]: {
    label: 'Doctor / Physician',
    gradient: 'from-violet-500 to-purple-700',
    lightBg: 'bg-violet-50',
    accentText: 'text-violet-700',
    accentBorder: 'border-violet-200',
    accentRing: 'focus:ring-violet-400',
    tagline: 'Manage patient medical records',
    benefits: ['View all patient records', 'Add ICD-11 coded diagnoses', 'Monitor symptom history', 'Secure medical dashboard'],
    extraFields: ['specialization', 'licenseNo', 'hospital'],
    dashPath: '/dashboard/doctor',
  },
};

function getStrength(pw: string): { level: number; label: string; color: string } {
  if (!pw) return { level: 0, label: '', color: 'bg-gray-200' };
  if (pw.length < 6) return { level: 1, label: 'Weak', color: 'bg-red-400' };
  if (pw.length < 10) return { level: 2, label: 'Fair', color: 'bg-amber-400' };
  return /[A-Z]/.test(pw) && /[0-9]/.test(pw)
    ? { level: 4, label: 'Strong', color: 'bg-emerald-500' }
    : { level: 3, label: 'Good', color: 'bg-blue-400' };
}

// ─── Role Selector (shown if no userType in URL) ──────────────────────────────
const RoleSelector: React.FC = () => (
  <div className="min-h-screen flex flex-col justify-center items-center px-6 py-12" style={{ background: 'linear-gradient(135deg, var(--color-bg-main, #F9FAFB), var(--color-bg-card, #fff))' }}>
    <div className="flex justify-end w-full max-w-2xl mb-4">
      <ThemePicker />
    </div>
    <Link to="/" className="text-2xl font-extrabold mb-10 block text-center" style={{ color: 'var(--color-primary, #10B981)' }}>UpCred-X</Link>
    <h1 className="text-3xl font-extrabold mb-2 text-center" style={{ color: 'var(--color-text-primary, #111827)' }}>Create your account</h1>
    <p className="text-center mb-10" style={{ color: 'var(--color-text-secondary, #6B7280)' }}>Choose your role to get started</p>
    <div className="grid sm:grid-cols-2 gap-5 w-full max-w-2xl">
      {[
        { type: UserType.Learner, icon: '🎓', desc: 'Build a verified skills portfolio' },
        { type: UserType.Pharmacist, icon: '💊', desc: 'Dispense medicines from doctor prescriptions' },
        { type: UserType.Client, icon: '🩺', desc: 'Track your health with ICD-11 codes' },
        { type: UserType.Doctor, icon: '👨‍⚕️', desc: 'Manage patient medical records' },
      ].map(({ type, icon, desc }) => {
        const cfg = ROLE_CONFIG[type];
        return (
          <Link key={type} to={`/register/${type}`}
            className={`group p-6 bg-white rounded-2xl border-2 border-gray-200 hover:border-transparent hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}>
            <div className={`text-3xl mb-3`}>{icon}</div>
            <h3 className={`text-base font-bold text-gray-900 mb-1`}>{cfg.label}</h3>
            <p className="text-sm text-gray-500">{desc}</p>
            <span className={`mt-4 inline-block text-xs font-bold ${cfg.accentText} group-hover:underline`}>Get started →</span>
          </Link>
        );
      })}
    </div>
    <p className="text-sm text-gray-500 mt-8">
      Already have an account?{' '}
      <Link to="/login/learner" className="text-primary font-semibold hover:underline">Sign in</Link>
    </p>
  </div>
);

// ─── Register Form ────────────────────────────────────────────────────────────
const RegisterPage: React.FC = () => {
  const { userType: userTypeParam } = useParams<{ userType?: string }>();
  const userType = userTypeParam as UserType | undefined;

  if (userType === UserType.Admin) return <Navigate to="/" replace />;
  if (!userType || !ROLE_CONFIG[userType]) return <RoleSelector />;

  const cfg = ROLE_CONFIG[userType];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [pharmacyName, setPharmacyName] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [hospital, setHospital] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();
  const { register, serverOnline } = useAuth();
  const strength = getStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true); setError('');
    const result = await register(name, email, password, userType, {
      companyName: companyName || undefined,
      targetRole: targetRole || undefined,
      specialization: specialization || undefined,
      licenseNo: licenseNo || undefined,
      hospital: hospital || undefined,
      age: age ? Number(age) : undefined,
      gender: gender || undefined,
      bloodGroup: bloodGroup || undefined,
      phone: phone || undefined,
      pharmacyName: pharmacyName || undefined,
    } as any);
    setLoading(false);
    if (result.success) {
      setSuccess(true);
      setTimeout(() => navigate(cfg.dashPath), 1200);
    } else {
      setError(result.error ?? 'Registration failed.');
    }
  };

  const inputClass = `w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 hover:bg-white focus:outline-none focus:ring-2 ${cfg.accentRing} focus:border-transparent transition-all`;

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className={`hidden lg:flex lg:w-5/12 flex-col justify-between p-12 bg-gradient-to-br ${cfg.gradient} text-white relative overflow-hidden`}>
        <div className="absolute -top-16 -right-16 w-72 h-72 bg-white/10 rounded-full" />
        <div className="absolute -bottom-20 -left-10 w-56 h-56 bg-white/10 rounded-full" />
        <Link to="/" className="relative text-2xl font-extrabold">UpCred-X</Link>
        <div className="relative space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full mb-4 inline-block">
              {cfg.label} Account
            </span>
            <h2 className="text-4xl font-extrabold leading-tight mb-2">{cfg.tagline}</h2>
          </div>
          <ul className="space-y-3">
            {cfg.benefits.map(b => (
              <li key={b} className="flex items-start gap-3 text-sm text-white/90">
                <span className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-xs">✓</span>
                {b}
              </li>
            ))}
          </ul>
          <div className="pt-4">
            <p className="text-xs text-white/60">Switching role?</p>
            <Link to="/register" className="text-sm text-white font-semibold hover:underline">Choose a different role →</Link>
          </div>
        </div>
        <p className="relative text-xs text-white/40">© 2025 UpCred-X</p>
      </div>

      {/* Right Form */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 overflow-y-auto" style={{ backgroundColor: 'var(--color-bg-main, #fff)' }}>
        <div className="w-full max-w-md">
          {/* Theme Picker */}
          <div className="flex justify-end mb-4">
            <ThemePicker />
          </div>
          <Link to="/" className="lg:hidden block text-2xl font-extrabold text-primary mb-6 text-center">UpCred-X</Link>

          {success ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4"><CheckCircleIcon /></div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Account Created! 🎉</h2>
              <p className="text-gray-500 text-sm">Redirecting to your dashboard…</p>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="text-3xl font-extrabold text-gray-900 mb-1">{cfg.label} Registration</h1>
                <p className="text-gray-500 text-sm">Create your free account below.</p>
              </div>

              {!serverOnline && (
                <div className="flex gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl mb-5">
                  <span className="text-amber-500">⚠️</span>
                  <p className="text-xs text-amber-700"><strong>Server offline.</strong> Start <code>node server/server.js</code> to enable real registration.</p>
                </div>
              )}

              {error && <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded-xl mb-5 text-sm text-red-700">⚠ {error}</div>}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    {userType === UserType.Doctor ? 'Dr. Full Name' : 'Full Name'}
                  </label>
                  <input id="reg-name" type="text" value={name} onChange={e => setName(e.target.value)} required
                    placeholder={userType === UserType.Doctor ? 'Dr. Your Name' : 'Your full name'}
                    className={inputClass} />
                </div>

                {/* Company (Employer) */}
                {cfg.extraFields.includes('companyName') && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Company Name</label>
                    <input type="text" value={companyName} onChange={e => setCompanyName(e.target.value)} required
                      placeholder="e.g. Infosys Ltd." className={inputClass} />
                  </div>
                )}

                {/* Pharmacy Name (Pharmacist) */}
                {cfg.extraFields.includes('pharmacyName') && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Pharmacy / Hospital Name</label>
                    <input type="text" value={pharmacyName} onChange={e => setPharmacyName(e.target.value)} required
                      placeholder="e.g. City Pharmacy, Apollo Hospital" className={inputClass} />
                  </div>
                )}

                {/* Target Role (Learner) */}
                {cfg.extraFields.includes('targetRole') && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Target Career <span className="text-gray-400 font-normal">(optional)</span></label>
                    <input type="text" value={targetRole} onChange={e => setTargetRole(e.target.value)}
                      placeholder="e.g. Data Scientist, Healthcare Worker" className={inputClass} />
                  </div>
                )}

                {/* Doctor fields */}
                {cfg.extraFields.includes('specialization') && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Specialization</label>
                      <input type="text" value={specialization} onChange={e => setSpecialization(e.target.value)}
                        placeholder="e.g. General Physician, Cardiologist" className={inputClass} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">License / Reg. No. <span className="text-gray-400 font-normal">(optional)</span></label>
                        <input type="text" value={licenseNo} onChange={e => setLicenseNo(e.target.value)}
                          placeholder="MCI-XXXX" className={inputClass} />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Hospital <span className="text-gray-400 font-normal">(optional)</span></label>
                        <input type="text" value={hospital} onChange={e => setHospital(e.target.value)}
                          placeholder="Hospital name" className={inputClass} />
                      </div>
                    </div>
                  </>
                )}

                {/* Client fields */}
                {cfg.extraFields.includes('age') && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Age <span className="text-gray-400 font-normal">(optional)</span></label>
                      <input type="number" min={1} max={120} value={age} onChange={e => setAge(e.target.value)}
                        placeholder="e.g. 28" className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Gender <span className="text-gray-400 font-normal">(optional)</span></label>
                      <select value={gender} onChange={e => setGender(e.target.value)} className={inputClass}>
                        <option value="">Select</option>
                        <option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
                      </select>
                    </div>
                  </div>
                )}
                {cfg.extraFields.includes('bloodGroup') && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Blood Group <span className="text-gray-400 font-normal">(optional)</span></label>
                      <select value={bloodGroup} onChange={e => setBloodGroup(e.target.value)} className={inputClass}>
                        <option value="">Select</option>
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(b => <option key={b}>{b}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone <span className="text-gray-400 font-normal">(optional)</span></label>
                      <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                        placeholder="+91 XXXXXXXXXX" className={inputClass} />
                    </div>
                  </div>
                )}

                {/* Email */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
                  <input id="reg-email" type="email" value={email} onChange={e => setEmail(e.target.value)} required
                    placeholder="you@example.com" className={inputClass} />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                  <div className="relative">
                    <input id="reg-password" type={showPwd ? 'text' : 'password'} value={password}
                      onChange={e => setPassword(e.target.value)} required placeholder="Min. 6 characters"
                      className={`${inputClass} pr-12`} />
                    <button type="button" onClick={() => setShowPwd(!showPwd)}
                      className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-gray-600">
                      <EyeIcon open={showPwd} />
                    </button>
                  </div>
                  {password.length > 0 && (
                    <div className="mt-2">
                      <div className="flex gap-1 h-1.5">
                        {[1, 2, 3, 4].map(l => (
                          <div key={l} className={`flex-1 rounded-full transition-all ${l <= strength.level ? strength.color : 'bg-gray-200'}`} />
                        ))}
                      </div>
                      <p className="text-xs text-gray-400 mt-1">Strength: <strong className="text-gray-600">{strength.label}</strong></p>
                    </div>
                  )}
                </div>

                <button id="reg-submit" type="submit" disabled={loading || !serverOnline}
                  className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r ${cfg.gradient} hover:opacity-90 active:scale-[0.98] transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed`}>
                  {loading ? <><SpinnerIcon /> Creating account…</> : `Create ${cfg.label} Account`}
                </button>
              </form>

              <p className="text-center text-sm text-gray-500 mt-5">
                Already have an account?{' '}
                <Link to={`/login/${userType}`} className={`font-semibold ${cfg.accentText} hover:underline`}>Sign in</Link>
              </p>
              <p className="text-center text-xs text-gray-400 mt-2">
                <Link to="/register" className="hover:text-gray-600">← Choose different role</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
