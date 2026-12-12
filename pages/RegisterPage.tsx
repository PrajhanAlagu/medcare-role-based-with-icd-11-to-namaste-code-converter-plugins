import React, { useState, useRef } from 'react';
import { useNavigate, Link, useParams, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserType } from '../types';
import logo from '../assets/logo.png';
import ThemePicker from '../components/ThemePicker';

import { API_BASE as _API_BASE } from '../utils/apiBase';
const API = _API_BASE;

// Icons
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

// Medical domains for selector
const MEDICAL_DOMAINS = [
  { id: 'cloud_health',       label: 'Healthcare Cloud ☁️' },
  { id: 'cybersecurity',      label: 'Cybersecurity 🛡️' },
  { id: 'telemedicine',       label: 'Telemedicine 📱' },
  { id: 'genomics',           label: 'Genomics & Bioinformatics 🧬' },
  { id: 'radiology_ai',       label: 'Radiology & Imaging AI 🔬' },
  { id: 'pharma_rnd',         label: 'Pharma R&D 💊' },
  { id: 'mental_health_tech', label: 'Mental Health Tech 🧠' },
  { id: 'emergency',          label: 'Emergency & Critical Care 🚑' },
  { id: 'public_health',      label: 'Public Health 🌍' },
  { id: 'pediatrics_ai',      label: 'Pediatrics & Neonatology 👶' },
  { id: 'geriatrics',         label: 'Geriatrics & Ageing 👴' },
  { id: 'medical_robotics',   label: 'Medical Robotics & IoMT 🤖' },
];

const ROLE_CONFIG = {
  [UserType.Learner]: {
    label: 'Learner', gradient: 'from-emerald-500 to-teal-600',
    lightBg: 'bg-emerald-50', accentText: 'text-emerald-700',
    accentBorder: 'border-emerald-200', accentRing: 'focus:ring-emerald-400',
    tagline: 'Build your verified skill portfolio',
    benefits: ['Upload & verify certificates', 'NSQF skill mapping', 'AI skill gap analysis', 'ICD-11 & AYUSH code integration'],
    extraFields: ['targetRole', 'phone', 'domain'], dashPath: '/dashboard/learner',
  },
  [UserType.Pharmacist]: {
    label: 'Pharmacist', gradient: 'from-blue-500 to-indigo-600',
    lightBg: 'bg-blue-50', accentText: 'text-blue-700',
    accentBorder: 'border-blue-200', accentRing: 'focus:ring-blue-400',
    tagline: 'Dispense medicines from verified prescriptions',
    benefits: ['PCI license verified via Pharmacy Council registry', 'OTP to document-linked mobile', 'View ICD/TM2 coded prescriptions', 'Secure pharmacy workflow'],
    extraFields: ['pharmacyName', 'licenseNo', 'hospital', 'pharmVerify', 'domain'], dashPath: '/dashboard/pharmacist',
  },
  [UserType.Client]: {
    label: 'Client / Patient', gradient: 'from-rose-500 to-pink-600',
    lightBg: 'bg-rose-50', accentText: 'text-rose-700',
    accentBorder: 'border-rose-200', accentRing: 'focus:ring-rose-400',
    tagline: 'Track your health with ICD-11 codes',
    benefits: ['Log symptoms with ICD-11 codes', 'AYUSH NAMASTE code support', 'Secure health record', 'Reviewed by your doctor'],
    extraFields: ['age', 'gender', 'bloodGroup', 'phone', 'domain'], dashPath: '/dashboard/client',
  },
  [UserType.Doctor]: {
    label: 'Doctor / Physician', gradient: 'from-violet-500 to-purple-700',
    lightBg: 'bg-violet-50', accentText: 'text-violet-700',
    accentBorder: 'border-violet-200', accentRing: 'focus:ring-violet-400',
    tagline: 'Manage patient medical records — AI + OTP verified',
    benefits: ['AI identity scoring (Aadhaar + PAN + NMC)', 'OTP to Aadhaar-linked mobile via UIDAI', 'Document upload fallback for manual review', 'Multi-domain medical specialization'],
    extraFields: ['specialization', 'licenseNo', 'hospital', 'aadhaar', 'pan', 'degree', 'council', 'domain'],
    dashPath: '/dashboard/doctor',
  },
  [UserType.Admin]: {
    label: 'Admin', gradient: 'from-slate-600 to-gray-800',
    lightBg: 'bg-slate-50', accentText: 'text-slate-700',
    accentBorder: 'border-slate-200', accentRing: 'focus:ring-slate-400',
    tagline: 'Platform management & oversight — approval required',
    benefits: ['Approve/reject user registrations', 'Review doctor verification scores', 'Send daily emails & manage news', 'Full platform analytics access'],
    extraFields: ['adminReason', 'domain'], dashPath: '/dashboard/admin',
  },
};


function getStrength(pw: string) {
  if (!pw) return { level: 0, label: '', color: 'bg-gray-200' };
  if (pw.length < 6) return { level: 1, label: 'Weak', color: 'bg-red-400' };
  if (pw.length < 10) return { level: 2, label: 'Fair', color: 'bg-amber-400' };
  return /[A-Z]/.test(pw) && /[0-9]/.test(pw)
    ? { level: 4, label: 'Strong', color: 'bg-emerald-500' }
    : { level: 3, label: 'Good', color: 'bg-blue-400' };
}

const ScoreBadge = ({ score }: { score: number }) => {
  const color = score >= 90 ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
    : score >= 75 ? 'bg-amber-100 border-amber-300 text-amber-800'
    : 'bg-red-100 border-red-300 text-red-800';
  const label = score >= 90 ? '✅ Approved' : score >= 75 ? '⚠️ Admin Review' : '❌ Needs Improvement';
  return (
    <div className={'flex items-center gap-3 p-4 border-2 rounded-xl ' + color}>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-bold">{label}</span>
          <span className="text-lg font-extrabold font-mono">{score}/100</span>
        </div>
        <div className="h-2 rounded-full bg-white/60 overflow-hidden">
          <div className={'h-full rounded-full transition-all duration-700 ' + (score >= 90 ? 'bg-emerald-500' : score >= 75 ? 'bg-amber-500' : 'bg-red-500')} style={{ width: score + '%' }} />
        </div>
        <p className="text-xs mt-1 opacity-80">
          {score >= 90 ? 'All credentials verified. Redirecting…' : score >= 75 ? 'Needs admin review. Consider re-uploading documents.' : 'Please ensure your information is correct and retry.'}
        </p>
      </div>
    </div>
  );
};

// ─── Role Selector Page ───────────────────────────────────────────────────────
const RoleSelector: React.FC = () => (
  <div className="min-h-screen flex flex-col justify-center items-center px-6 py-12 bg-gradient-to-br from-slate-50 to-white">
    <div className="flex justify-end w-full max-w-2xl mb-4"><ThemePicker /></div>
    <Link to="/" className="flex flex-col items-center gap-3 mb-10">
      <img src={logo} alt="UpCred-X" className="w-36 h-36 rounded-3xl object-contain bg-white p-2 shadow-lg" />
      <span className="text-2xl font-extrabold text-gray-900">UpCred-X</span>
    </Link>
    <h1 className="text-3xl font-extrabold mb-2 text-center text-gray-900">Create your account</h1>
    <p className="text-center text-gray-500 mb-10">Choose your role to get started</p>
    <div className="grid sm:grid-cols-2 gap-5 w-full max-w-2xl">
      {[
        { type: UserType.Learner,    icon: '🎓', desc: 'Build a verified skills portfolio with NSQF mapping' },
        { type: UserType.Pharmacist, icon: '💊', desc: 'Dispense medicines — PCI license + OTP verified' },
        { type: UserType.Client,     icon: '🩺', desc: 'Track your health records with ICD-11 codes' },
        { type: UserType.Doctor,     icon: '👨‍⚕️', desc: 'AI-verified doctor portal (Aadhaar + PAN + NMC)' },
        { type: UserType.Admin,      icon: '🛡️', desc: 'Platform admin access — requires existing admin approval' },
      ].map(({ type, icon, desc }) => {
        const cfg = ROLE_CONFIG[type];
        const isAdmin = type === UserType.Admin;
        return (
          <Link key={type} to={'/register/' + type}
            className={`group p-6 bg-white rounded-2xl border-2 hover:border-transparent hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${isAdmin ? 'border-slate-300 sm:col-span-2' : 'border-gray-200'}`}>
            <div className="flex items-start gap-4">
              <div className="text-3xl">{icon}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-base font-bold text-gray-900">{cfg.label}</h3>
                  {isAdmin && <span className="text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">Admin Approval Required</span>}
                </div>
                <p className="text-sm text-gray-500">{desc}</p>
                <span className={'mt-3 inline-block text-xs font-bold ' + cfg.accentText + ' group-hover:underline'}>Get started →</span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
    <p className="text-sm text-gray-500 mt-8">Already have an account?{' '}<Link to="/login/learner" className="font-semibold text-violet-600 hover:underline">Sign in</Link></p>
  </div>
);


// ─── OTP Step Component ───────────────────────────────────────────────────────
interface OtpStepProps {
  label: string; description: string; phone: string; docType: string; docNumber?: string;
  email: string; accentClasses: string;
  onVerified: () => void; onSkip?: () => void;
}

const OtpStep: React.FC<OtpStepProps> = ({ label, description, phone, docType, docNumber, email, accentClasses, onVerified, onSkip }) => {
  const [phase, setPhase] = useState<'idle' | 'sent'>('idle');
  const [otpValue, setOtpValue] = useState('');
  const [txnId, setTxnId] = useState('');
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [localErr, setLocalErr] = useState('');
  const [sentMsg, setSentMsg] = useState('');
  const [regEnding, setRegEnding] = useState('');
  const [registryInfo, setRegistryInfo] = useState('');

  const handleSend = async () => {
    setSending(true); setLocalErr('');
    try {
      const r = await fetch(API + '/api/auth/doc-otp/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ docPhone: phone, docType, docNumber: docNumber || phone, txnKey: email || phone, email }),
      });
      const d = await r.json();
      if (d.success) {
        setTxnId(d.txnId);
        setPhase('sent');
        if (d.endingDigits) setRegEnding(d.endingDigits);
        if (d.foundInRegistry && d.registryName) setRegistryInfo(`${d.registryName}${d.registeredName ? ` — ${d.registeredName}` : ''}`);
        setSentMsg(d.message || `OTP dispatched to registered mobile number.`);
      } else setLocalErr(d.error || 'Failed to send OTP.');
    } catch { setLocalErr('Network error. Please try again.'); }
    setSending(false);
  };

  const handleVerify = async () => {
    if (otpValue.length !== 6) { setLocalErr('Enter the 6-digit OTP.'); return; }
    setVerifying(true); setLocalErr('');
    try {
      const r = await fetch(API + '/api/auth/doc-otp/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ txnId, otp: otpValue }),
      });
      const d = await r.json();
      if (d.success) onVerified();
      else { setLocalErr(d.error || 'Invalid OTP.'); }
    } catch { setLocalErr('Network error.'); }
    setVerifying(false);
  };

  const cleanPhone = String(phone || '').replace(/\D/g, '');
  const ending2 = regEnding || (cleanPhone.length >= 2 ? cleanPhone.slice(-2) : 'XX');

  return (
    <div className={'rounded-2xl border-2 p-4 space-y-3 ' + accentClasses}>
      <div className="flex items-center gap-2">
        <span className="text-xl">📱</span>
        <div>
          <p className="text-sm font-bold">{label}</p>
          <p className="text-xs text-gray-500">{description} (registered mobile ending in <strong>••••••••{ending2}</strong>)</p>
        </div>
      </div>
      {localErr && <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">⚠ {localErr}</p>}
      {phase === 'sent' && (
        <div className="p-3 bg-emerald-50 border-2 border-emerald-300 rounded-xl text-xs text-emerald-800 font-medium flex items-start gap-2.5 shadow-sm">
          <span className="text-lg">📲</span>
          <div>
            <p className="font-bold text-emerald-900">OTP Sent Successfully!</p>
            {registryInfo && <p className="text-[11px] text-emerald-700 font-semibold mb-0.5">🏛️ {registryInfo}</p>}
            <p className="mt-0.5">
              OTP sent to registered mobile number ending in <strong className="font-mono text-sm underline tracking-wider bg-emerald-100 px-1.5 py-0.5 rounded">••••••••{ending2}</strong> and your registered email. Enter the 6-digit code below.
            </p>
          </div>
        </div>
      )}
      {phase === 'idle' && (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleSend} disabled={sending || !phone}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-white border-2 border-current rounded-xl text-xs font-bold hover:shadow-md transition-all disabled:opacity-50">
            {sending ? <SpinnerIcon /> : '📲'} {sending ? 'Sending OTP…' : 'Send OTP to registered mobile'}
          </button>
          {onSkip && (
            <button type="button" onClick={onSkip} className="px-3 py-2 text-xs text-gray-400 hover:text-gray-600 underline">
              Skip — submit document instead
            </button>
          )}
        </div>
      )}
      {phase === 'sent' && (
        <div className="space-y-2">
          <div className="flex gap-2">
            <input type="text" inputMode="numeric" maxLength={6} value={otpValue}
              onChange={e => setOtpValue(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter 6-digit OTP"
              className="flex-1 px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm font-mono tracking-[0.3em] focus:outline-none focus:ring-2 focus:ring-current bg-white" />
            <button type="button" onClick={handleVerify} disabled={verifying}
              className="px-4 py-2 bg-white border-2 border-current rounded-xl text-xs font-bold hover:shadow-md transition-all disabled:opacity-50 flex items-center gap-1.5">
              {verifying ? <SpinnerIcon /> : '✓ Verify'}
            </button>
          </div>
          <button type="button" onClick={handleSend} disabled={sending} className="text-xs text-gray-400 hover:underline">
            {sending ? 'Resending…' : 'Resend OTP to registered mobile'}
          </button>
        </div>
      )}
    </div>
  );
};

// ─── Document Upload Fallback ─────────────────────────────────────────────────
interface DocUploadProps { userType: 'doctor' | 'pharmacist'; accentClasses: string; onSubmitted: () => void; }
const DocUploadFallback: React.FC<DocUploadProps> = ({ userType, accentClasses, onSubmitted }) => {
  const [docType, setDocType] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const docOptions = userType === 'doctor'
    ? ['Aadhaar Card', 'PAN Card', 'MCI Registration Certificate', 'Medical Degree Certificate', 'State Medical Council Certificate']
    : ['D.Pharm Certificate', 'B.Pharm Degree', 'PCI Registration Certificate', 'State Pharmacy Council License', 'Pharmacy Practice Certificate'];

  const handleSubmit = async () => {
    if (!docType) return;
    setSubmitting(true);
    let docData: string | undefined;
    if (file) {
      docData = await new Promise<string>(res => {
        const reader = new FileReader();
        reader.onload = e => res(e.target?.result as string);
        reader.readAsDataURL(file);
      });
    }
    try {
      const token = localStorage.getItem('skillstack_token');
      if (!token) { setSubmitting(false); return; }
      const r = await fetch(API + '/api/auth/submit-document', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ docType, docNumber, docData }),
      });
      const d = await r.json();
      if (d.success) { setDone(true); onSubmitted(); }
    } catch {}
    setSubmitting(false);
  };

  if (done) return <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700 font-medium">✅ Document submitted for admin review. You'll be notified once verified.</div>;

  return (
    <div className={'rounded-2xl border-2 p-4 space-y-3 ' + accentClasses}>
      <div className="flex items-start gap-2">
        <span className="text-xl">📋</span>
        <div>
          <p className="text-sm font-bold">Submit Document for Verification</p>
          <p className="text-xs text-gray-500">An admin will verify your document and approve your account.</p>
        </div>
      </div>
      <select value={docType} onChange={e => setDocType(e.target.value)}
        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-current">
        <option value="">Select document type…</option>
        {docOptions.map(d => <option key={d} value={d}>{d}</option>)}
      </select>
      <input type="text" value={docNumber} onChange={e => setDocNumber(e.target.value)}
        placeholder="Document / Registration number"
        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-current" />
      <div>
        <input ref={fileRef} type="file" accept="image/*,.pdf" className="hidden" onChange={e => setFile(e.target.files?.[0] || null)} />
        <button type="button" onClick={() => fileRef.current?.click()}
          className="w-full px-3 py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-500 hover:border-current transition-all text-left">
          {file ? ('📎 ' + file.name) : '📁 Upload Document (PDF/Image) — optional'}
        </button>
      </div>
      <button type="button" onClick={handleSubmit} disabled={submitting || !docType}
        className="w-full py-2.5 rounded-xl text-sm font-bold bg-white border-2 border-current hover:shadow-md transition-all disabled:opacity-50 flex items-center justify-center gap-2">
        {submitting ? <><SpinnerIcon />Submitting…</> : '📤 Submit Document for Review'}
      </button>
    </div>
  );
};

// ─── Main Register Page ───────────────────────────────────────────────────────
const RegisterPage: React.FC = () => {
  const { userType: userTypeParam } = useParams<{ userType?: string }>();
  const userType = userTypeParam as UserType | undefined;

  if (!userType || !ROLE_CONFIG[userType as keyof typeof ROLE_CONFIG]) return <RoleSelector />;



  const cfg = ROLE_CONFIG[userType as keyof typeof ROLE_CONFIG];

  // Core
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  // Role-specific
  const [pharmacyName, setPharmacyName] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [hospital, setHospital] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedDomains, setSelectedDomains] = useState<string[]>([]);

  // Doctor identity
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [degreeCertificate, setDegreeCertificate] = useState('');
  const [registrationDetails, setRegistrationDetails] = useState('');

  // Pharmacist PCI check
  const [pharmLicenseStatus, setPharmLicenseStatus] = useState<'idle'|'checking'|'found'|'not_found'>('idle');
  const [pharmLicenseInfo, setPharmLicenseInfo] = useState<any>(null);

  // Verification flow
  const [doctorOtpVerified, setDoctorOtpVerified] = useState(false);
  const [panOtpVerified, setPanOtpVerified] = useState(false);
  const [mciOtpVerified, setMciOtpVerified] = useState(false);
  const [pharmOtpVerified, setPharmOtpVerified] = useState(false);
  const [showDocUpload, setShowDocUpload] = useState(false);
  const [showPharmDocUpload, setShowPharmDocUpload] = useState(false);
  const [docSubmitted, setDocSubmitted] = useState(false);

  // Form state
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [adminPending, setAdminPending] = useState(false);
  const [verificationScore, setVerificationScore] = useState<number | null>(null);
  const [verificationStatus, setVerificationStatus] = useState<string | null>(null);

  // Admin-specific
  const [adminReason, setAdminReason] = useState('');


  const navigate = useNavigate();
  const { register, serverOnline } = useAuth();
  const strength = getStrength(password);

  const aadhaarClean = aadhaarNumber.replace(/\s/g, '');
  const aadhaarValid = /^[2-9]\d{11}$/.test(aadhaarClean);
  const panClean = panNumber.trim().toUpperCase();
  const panValid = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panClean);

  const toggleDomain = (id: string) => setSelectedDomains(prev => prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]);

  const checkPharmLicense = async () => {
    if (!licenseNo) return;
    setPharmLicenseStatus('checking');
    try {
      const r = await fetch(API + '/api/auth/check-pharmacist-license', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseNo, name }),
      });
      const d = await r.json();
      setPharmLicenseStatus(d.found ? 'found' : 'not_found');
      setPharmLicenseInfo(d);
      if (d.found && d.linkedPhone) setPhone(d.linkedPhone);
    } catch { setPharmLicenseStatus('idle'); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (userType === UserType.Doctor) {
      if (!aadhaarValid) { setError('Please enter a valid 12-digit Aadhaar number.'); return; }
      if (!panValid) { setError('Please enter a valid PAN number (format: ABCDE1234F).'); return; }
    }
    setLoading(true); setError('');

    // Admin registration handled separately
    if (userType === UserType.Admin) {
      try {
        const r = await fetch(API + '/api/auth/register', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, userType: 'admin', phone: phone || undefined, adminReason }),
        });
        const d = await r.json();
        if (r.ok) { setAdminPending(true); }
        else { setError(d.error || 'Registration failed.'); }
      } catch { setError('Network error. Please try again.'); }
      setLoading(false);
      return;
    }


    const result = await register(name, email, password, userType, {
      companyName: pharmacyName || undefined,
      targetRole: targetRole || undefined,
      specialization: specialization || undefined,
      licenseNo: licenseNo || undefined,
      hospital: hospital || undefined,
      age: age ? Number(age) : undefined,
      gender: gender || undefined,
      bloodGroup: bloodGroup || undefined,
      phone: phone || undefined,
      aadhaarNumber: aadhaarNumber || undefined,
      panNumber: panNumber || undefined,
      degreeCertificate: degreeCertificate || undefined,
      registrationDetails: registrationDetails || undefined,
      domainFocus: selectedDomains.join(',') || undefined,
    } as any);

    setLoading(false);

    if (result.success) {
      if (userType !== UserType.Doctor) { setSuccess(true); setTimeout(() => navigate(cfg.dashPath), 1200); return; }
      try {
        const raw = await fetch(API + '/api/auth/me', { headers: { Authorization: 'Bearer ' + localStorage.getItem('skillstack_token') } });
        const data = await raw.json();
        const score = data.verificationScore || 0;
        const status = data.verificationStatus || 'pending';
        setVerificationScore(score); setVerificationStatus(status);
        if (status === 'approved') { setSuccess(true); setTimeout(() => navigate('/dashboard/doctor'), 1500); }
        else setTimeout(() => navigate('/doctor-pending'), 2500);
      } catch { setSuccess(true); setTimeout(() => navigate(cfg.dashPath), 1200); }
    } else { setError(result.error ?? 'Registration failed.'); }
  };

  const inputClass = 'w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 hover:bg-white focus:outline-none focus:ring-2 ' + cfg.accentRing + ' focus:border-transparent transition-all';

  return (
    <div className="min-h-screen flex">
      {/* Left Info Panel */}
      <div className={'hidden lg:flex lg:w-5/12 flex-col justify-between p-12 bg-gradient-to-br ' + cfg.gradient + ' text-white relative overflow-hidden sticky top-0 h-screen flex-shrink-0'}>
        <div className="absolute -top-16 -right-16 w-72 h-72 bg-white/10 rounded-full" />
        <div className="absolute -bottom-20 -left-10 w-56 h-56 bg-white/10 rounded-full" />
        <Link to="/" className="relative flex flex-col items-center gap-3">
          <img src={logo} alt="UpCred-X" className="w-36 h-36 rounded-3xl object-contain bg-white p-2 shadow-lg" />
          <span className="text-2xl font-extrabold">UpCred-X</span>
        </Link>
        <div className="relative space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full mb-4 inline-block">{cfg.label}</span>
            <h2 className="text-3xl font-extrabold leading-tight mb-2">{cfg.tagline}</h2>
          </div>
          <ul className="space-y-3">
            {cfg.benefits.map(b => (
              <li key={b} className="flex items-start gap-3 text-sm text-white/90">
                <span className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-xs">✓</span>
                {b}
              </li>
            ))}
          </ul>
          {(userType === UserType.Doctor || userType === UserType.Pharmacist) && (
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20 text-xs space-y-2">
              <p className="font-bold text-white">🔐 Verification Flow</p>
              <div className="flex items-center gap-2 text-white/80"><span className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center text-[10px]">1</span><span>Enter document number(s)</span></div>
              <div className="flex items-center gap-2 text-white/80"><span className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center text-[10px]">2</span><span>OTP sent to linked mobile</span></div>
              <div className="flex items-center gap-2 text-white/80"><span className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center text-[10px]">3</span><span>If OTP fails → upload document for admin review</span></div>
            </div>
          )}
          <Link to="/register" className="text-sm text-white/80 hover:text-white">← Choose a different role</Link>
        </div>
        <p className="relative text-xs text-white/40">© 2025 UpCred-X HealthBridge</p>
      </div>

      {/* Right Form */}
      <div className="flex-1 flex flex-col items-center px-6 py-12 bg-white min-h-screen">
        <div className="w-full max-w-md">
          <div className="flex justify-end mb-4"><ThemePicker /></div>
          <Link to="/" className="lg:hidden flex flex-col items-center gap-3 mb-6">
            <img src={logo} alt="UpCred-X" className="w-28 h-28 rounded-3xl object-contain bg-white p-2 shadow-md" />
            <span className="text-xl font-extrabold text-gray-900">UpCred-X</span>
          </Link>

          {adminPending ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">🕐</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Submitted!</h2>
              <p className="text-gray-500 text-sm mb-4">Your admin access request has been sent to the existing administrator for review.</p>
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-left text-sm text-amber-800 space-y-1 mb-6">
                <p className="font-bold">⏳ What happens next?</p>
                <p>• An administrator will review your request.</p>
                <p>• You'll receive an approval email at <strong>{email}</strong>.</p>
                <p>• Once approved, you can log in at the Admin portal.</p>
              </div>
              <Link to="/login/admin" className="text-sm text-violet-600 hover:underline font-semibold">Go to Admin Login →</Link>
            </div>
          ) : success ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4"><CheckCircleIcon /></div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Account Created! 🎉</h2>
              <p className="text-gray-500 text-sm mb-4">Redirecting to your dashboard…</p>
              {selectedDomains.length > 0 && (
                <div className="flex flex-wrap gap-2 justify-center">
                  {selectedDomains.map(id => { const d = MEDICAL_DOMAINS.find(m => m.id === id); return d ? <span key={id} className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full">{d.label}</span> : null; })}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="text-3xl font-extrabold text-gray-900 mb-1">{cfg.label} Registration</h1>
                <p className="text-gray-500 text-sm">Create your free account below.</p>
              </div>

              {!serverOnline && (
                <div className="flex gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl mb-5">
                  <span className="text-amber-500 text-lg">⚠️</span>
                  <p className="text-xs text-amber-700"><strong>Server offline.</strong> Start <code className="bg-amber-100 px-1 rounded">node server/server.js</code> to enable real registration.</p>
                </div>
              )}
              {error && <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded-xl mb-5 text-sm text-red-700">⚠ {error}</div>}
              {verificationScore !== null && verificationStatus && (
                <div className="mb-5"><ScoreBadge score={verificationScore} /></div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {/* Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">{userType === UserType.Doctor ? 'Dr. Full Name' : 'Full Name'}</label>
                  <input id="reg-name" type="text" value={name} onChange={e => setName(e.target.value)} required placeholder={userType === UserType.Doctor ? 'Dr. Your Name' : 'Your full name'} className={inputClass} />
                </div>

                {/* ═══ ADMIN FORM SECTION ═══════════════════════════════════════ */}
                {userType === UserType.Admin && (
                  <div className="border-t-2 border-dashed border-slate-100 pt-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">🛡️</span>
                      <div>
                        <p className="text-sm font-bold text-slate-800">Admin Access Request</p>
                        <p className="text-xs text-gray-400">Your request must be approved by an existing administrator before you can access the admin panel.</p>
                      </div>
                    </div>
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                      ⚠️ <strong>Approval Required:</strong> After registering, an existing admin will review your request. You'll receive an email once approved.
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number <span className="text-red-500">*</span></label>
                      <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 XXXXXXXXXX" required className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Reason for Admin Access <span className="text-gray-400 font-normal">(helps admins review faster)</span></label>
                      <textarea value={adminReason} onChange={e => setAdminReason(e.target.value)} rows={3}
                        placeholder="e.g. I am the IT administrator responsible for managing this platform..."
                        className={inputClass + ' resize-none'} />
                    </div>
                  </div>
                )}


                {/* Pharmacy Name */}
                {cfg.extraFields.includes('pharmacyName') && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Pharmacy / Hospital Name</label>
                    <input type="text" value={pharmacyName} onChange={e => setPharmacyName(e.target.value)} required placeholder="e.g. City Pharmacy" className={inputClass} />
                  </div>
                )}

                {/* Target Role (Learner) */}
                {cfg.extraFields.includes('targetRole') && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Target Career <span className="text-gray-400 font-normal">(optional)</span></label>
                    <input type="text" value={targetRole} onChange={e => setTargetRole(e.target.value)} placeholder="e.g. Data Scientist, Healthcare Worker" className={inputClass} />
                  </div>
                )}

                {/* Phone for Learner */}
                {cfg.extraFields.includes('phone') && userType === UserType.Learner && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number <span className="text-gray-400 font-normal">(optional)</span></label>
                    <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 XXXXXXXXXX" className={inputClass} />
                  </div>
                )}

                {/* ═══ PHARMACIST VERIFICATION SECTION ═══════════════════════════ */}
                {userType === UserType.Pharmacist && (
                  <div className="border-t-2 border-dashed border-blue-100 pt-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">💊</span>
                      <div>
                        <p className="text-sm font-bold text-blue-800">PCI License Verification</p>
                        <p className="text-xs text-gray-400">Verify with the Pharmacy Council of India registry.</p>
                      </div>
                    </div>

                    {/* PCI License Input + Check */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">PCI License Number <span className="text-red-500">*</span></label>
                      <div className="flex gap-2">
                        <input type="text" value={licenseNo} onChange={e => { setLicenseNo(e.target.value); setPharmLicenseStatus('idle'); setPharmLicenseInfo(null); }}
                          placeholder="e.g. PCI-2020-MH-7832" className={inputClass + ' flex-1'} />
                        <button type="button" onClick={checkPharmLicense} disabled={pharmLicenseStatus === 'checking' || !licenseNo}
                          className="px-3 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-all flex items-center gap-1">
                          {pharmLicenseStatus === 'checking' ? <SpinnerIcon /> : '🔍'} Check
                        </button>
                      </div>
                    </div>

                    {/* License result badge */}
                    {pharmLicenseStatus === 'found' && pharmLicenseInfo && (
                      <div className={'p-3 rounded-xl text-xs border-2 ' + (pharmLicenseInfo.nameMatch ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-amber-300 bg-amber-50 text-amber-700')}>
                        <p className="font-bold">{pharmLicenseInfo.nameMatch ? '✅ License Verified in Registry' : '⚠️ License Found — Name Mismatch'}</p>
                        <p>{pharmLicenseInfo.message}</p>
                        {pharmLicenseInfo.linkedPhone && <p className="mt-1 text-gray-500">OTP → mobile linked to PCI doc: ••••{String(pharmLicenseInfo.linkedPhone).slice(-4)}</p>}
                      </div>
                    )}
                    {pharmLicenseStatus === 'not_found' && (
                      <div className="p-3 rounded-xl text-xs border-2 border-amber-300 bg-amber-50 text-amber-700">
                        <p className="font-bold">⚠️ License Not Found in Registry</p>
                        <p>You can still register by uploading your document for manual admin verification.</p>
                      </div>
                    )}

                    {/* Phone for OTP */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone (linked to PCI document)</label>
                      <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 XXXXXXXXXX" className={inputClass} />
                    </div>

                    {/* Pharmacist OTP step */}
                    {!pharmOtpVerified && !showPharmDocUpload && (phone || licenseNo) && (
                      <OtpStep
                        label="PCI Document-Linked Mobile OTP"
                        description="OTP will be sent to mobile registered with your PCI license in the Pharmacy Council database."
                        phone={phone} docType="PCI Pharmacist License" docNumber={licenseNo} email={email}
                        accentClasses="border-blue-200 bg-blue-50"
                        onVerified={() => setPharmOtpVerified(true)}
                        onSkip={() => setShowPharmDocUpload(true)}
                      />
                    )}
                    {pharmOtpVerified && (
                      <div className="p-3 rounded-xl border-2 border-emerald-300 bg-emerald-50 text-emerald-700 text-xs font-bold">
                        ✅ Mobile OTP Verified — PCI license confirmed.
                      </div>
                    )}

                    {/* Pharmacist document upload fallback (shown after registration since token needed) */}
                    {showPharmDocUpload && !pharmOtpVerified && (
                      <div className="p-3 rounded-xl border-2 border-blue-200 bg-blue-50 text-xs text-blue-700">
                        <p className="font-bold mb-1">📋 Manual Document Verification</p>
                        <p>Complete registration first. Then visit <strong>Document Verification</strong> to upload your PCI certificate for admin review.</p>
                        <button type="button" onClick={() => setShowPharmDocUpload(false)} className="mt-1 text-blue-600 underline">Try OTP again</button>
                      </div>
                    )}

                    {/* Hospital */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Hospital / Pharmacy <span className="text-gray-400 font-normal">(optional)</span></label>
                      <input type="text" value={hospital} onChange={e => setHospital(e.target.value)} placeholder="e.g. Apollo Hospital Pharmacy" className={inputClass} />
                    </div>
                  </div>
                )}

                {/* ═══ DOCTOR FIELDS ══════════════════════════════════════════════ */}
                {cfg.extraFields.includes('specialization') && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Specialization</label>
                      <input type="text" value={specialization} onChange={e => setSpecialization(e.target.value)} placeholder="e.g. General Physician, Cardiologist" className={inputClass} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">License No. <span className="text-xs text-gray-400">(MCI format)</span></label>
                        <input type="text" value={licenseNo} onChange={e => setLicenseNo(e.target.value)} placeholder="MCI-2020-GH-4521" className={inputClass} />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Hospital</label>
                        <input type="text" value={hospital} onChange={e => setHospital(e.target.value)} placeholder="Hospital name" className={inputClass} />
                      </div>
                    </div>
                  </div>
                )}

                {/* ═══ DOCTOR IDENTITY DOCS ══════════════════════════════════════ */}
                {cfg.extraFields.includes('aadhaar') && (
                  <div className="border-t-2 border-dashed border-violet-100 pt-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">🔐</span>
                      <div>
                        <p className="text-sm font-bold text-violet-800">Identity Verification Documents</p>
                        <p className="text-xs text-gray-400">Required for AI scoring. Numbers are masked before storage.</p>
                      </div>
                    </div>

                    {/* Aadhaar */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Aadhaar Number <span className="text-red-500">*</span></label>
                      <input id="reg-aadhaar" type="text" inputMode="numeric" value={aadhaarNumber}
                        onChange={e => setAadhaarNumber(e.target.value.replace(/[^\d\s]/g, ''))}
                        maxLength={14} placeholder="XXXX XXXX XXXX"
                        className={inputClass + ' ' + (aadhaarNumber ? (aadhaarValid ? 'border-emerald-300 !bg-emerald-50' : 'border-red-300 !bg-red-50') : '')} />
                      {aadhaarNumber && <p className={'text-xs mt-1 ' + (aadhaarValid ? 'text-emerald-600' : 'text-red-500')}>{aadhaarValid ? '✓ Valid Aadhaar format' : '✗ Must be 12 digits, not starting with 0 or 1'}</p>}
                      <p className="text-[10px] text-gray-400 mt-0.5">Only last 4 digits stored (XXXX-XXXX-NNNN)</p>
                    </div>

                    {/* Doctor OTP (triggered when Aadhaar is valid) */}
                    {aadhaarValid && !doctorOtpVerified && !showDocUpload && (
                      <OtpStep
                        label="Aadhaar-Linked Mobile OTP"
                        description="OTP sent to mobile registered with your Aadhaar in UIDAI official database."
                        phone={aadhaarClean} docType="Aadhaar eKYC" docNumber={aadhaarClean} email={email}
                        accentClasses="border-violet-200 bg-violet-50"
                        onVerified={() => setDoctorOtpVerified(true)}
                        onSkip={() => setShowDocUpload(true)}
                      />
                    )}
                    {doctorOtpVerified && (
                      <div className="p-3 rounded-xl border-2 border-emerald-300 bg-emerald-50 text-emerald-700 text-xs font-bold">
                        ✅ Aadhaar OTP Verified — identity confirmed in UIDAI database.
                      </div>
                    )}

                    {/* PAN */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">PAN Number <span className="text-red-500">*</span></label>
                      <input id="reg-pan" type="text" value={panNumber}
                        onChange={e => setPanNumber(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                        maxLength={10} placeholder="ABCDE1234F"
                        className={inputClass + ' tracking-widest font-mono ' + (panNumber ? (panValid ? 'border-emerald-300 !bg-emerald-50' : 'border-red-300 !bg-red-50') : '')} />
                      {panNumber && <p className={'text-xs mt-1 ' + (panValid ? 'text-emerald-600' : 'text-red-500')}>{panValid ? '✓ Valid PAN format' : '✗ Format: ABCDE1234F (5 letters, 4 digits, 1 letter)'}</p>}
                    </div>

                    {/* PAN OTP Step */}
                    {panValid && !panOtpVerified && !showDocUpload && (
                      <OtpStep
                        label="PAN-Linked Mobile OTP"
                        description="OTP sent to mobile registered with your PAN in NSDL / ITD database."
                        phone={phone || panClean} docType="PAN Card Verification" docNumber={panClean} email={email}
                        accentClasses="border-indigo-200 bg-indigo-50"
                        onVerified={() => setPanOtpVerified(true)}
                        onSkip={() => setShowDocUpload(true)}
                      />
                    )}
                    {panOtpVerified && (
                      <div className="p-3 rounded-xl border-2 border-emerald-300 bg-emerald-50 text-emerald-700 text-xs font-bold">
                        ✅ PAN OTP Verified — PAN identity confirmed in NSDL database.
                      </div>
                    )}

                    {/* Degree */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Medical Degree Certificate <span className="text-red-500">*</span></label>
                      <input type="text" value={degreeCertificate} onChange={e => setDegreeCertificate(e.target.value)} required placeholder="e.g. MBBS, Govt. Medical College, 2019" className={inputClass} />
                    </div>

                    {/* Council */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Medical Council Registration <span className="text-red-500">*</span></label>
                      <input type="text" value={registrationDetails} onChange={e => setRegistrationDetails(e.target.value)} required placeholder="e.g. Active — MCI 2026" className={inputClass} />
                    </div>

                    {/* Medical Council Registration OTP Step */}
                    {(licenseNo || registrationDetails.length > 3) && !mciOtpVerified && !showDocUpload && (
                      <OtpStep
                        label="MCI / State Medical Council OTP"
                        description="OTP sent to registered mobile number linked with your Medical Council ID in NMC database."
                        phone={phone || licenseNo || registrationDetails} docType="MCI Council Registration" docNumber={licenseNo || registrationDetails} email={email}
                        accentClasses="border-purple-200 bg-purple-50"
                        onVerified={() => setMciOtpVerified(true)}
                        onSkip={() => setShowDocUpload(true)}
                      />
                    )}
                    {mciOtpVerified && (
                      <div className="p-3 rounded-xl border-2 border-emerald-300 bg-emerald-50 text-emerald-700 text-xs font-bold">
                        ✅ Council OTP Verified — NMC / State Council ID confirmed in Medical Register.
                      </div>
                    )}

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Contact Phone</label>
                      <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 XXXXXXXXXX" className={inputClass} />
                    </div>

                    {/* Doctor document upload fallback */}
                    {showDocUpload && (
                      <div className="p-3 rounded-xl border-2 border-violet-200 bg-violet-50 text-xs text-violet-700 space-y-2">
                        <p className="font-bold">📋 Document Upload — Post Registration</p>
                        <p>After creating your account, visit <strong>Document Verification</strong> in your dashboard sidebar to upload your identity documents for admin review.</p>
                        <button type="button" onClick={() => setShowDocUpload(false)} className="text-violet-600 underline">Try OTP again</button>
                      </div>
                    )}

                    {/* Scoring hint */}
                    <div className="bg-violet-50 border border-violet-100 rounded-xl p-3 text-xs text-violet-700">
                      <strong>⭐ Scoring:</strong> MCI License (required) + OTP verified (+15 pts). Score ≥90 = immediate access. 75–89 = admin review.
                    </div>
                  </div>
                )}

                {/* ═══ DOMAIN SELECTOR (Doctor & Pharmacist) ═════════════════════ */}
                {cfg.extraFields.includes('domain') && (
                  <div className="border-t-2 border-dashed border-gray-100 pt-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">🏥 Medical Domain Focus <span className="text-gray-400 font-normal">(select areas)</span></label>
                    <div className="grid grid-cols-2 gap-2">
                      {MEDICAL_DOMAINS.map(d => (
                        <button key={d.id} type="button" onClick={() => toggleDomain(d.id)}
                          className={'text-left px-3 py-2.5 rounded-xl border-2 text-xs font-semibold transition-all ' + (selectedDomains.includes(d.id) ? 'border-violet-400 bg-violet-50 text-violet-700 shadow-sm' : 'border-gray-200 bg-gray-50 hover:border-gray-300 text-gray-600')}>
                          {d.label}
                        </button>
                      ))}
                    </div>
                    {selectedDomains.length > 0 && <p className="text-xs text-gray-400 mt-1.5">{selectedDomains.length} domain{selectedDomains.length > 1 ? 's' : ''} selected</p>}
                  </div>
                )}

                {/* ═══ CLIENT FIELDS ══════════════════════════════════════════════ */}
                {cfg.extraFields.includes('age') && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Age <span className="text-gray-400 font-normal">(optional)</span></label>
                      <input type="number" min={1} max={120} value={age} onChange={e => setAge(e.target.value)} placeholder="e.g. 28" className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Gender <span className="text-gray-400 font-normal">(optional)</span></label>
                      <select value={gender} onChange={e => setGender(e.target.value)} className={inputClass}>
                        <option value="">Select</option><option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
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
                        {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b => <option key={b}>{b}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone <span className="text-gray-400 font-normal">(optional)</span></label>
                      <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 XXXXXXXXXX" className={inputClass} />
                    </div>
                  </div>
                )}

                {/* Email */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
                  <input id="reg-email" type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com" className={inputClass} />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                  <div className="relative">
                    <input id="reg-password" type={showPwd ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required placeholder="Min. 6 characters" className={inputClass + ' pr-12'} />
                    <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-gray-600">
                      <EyeIcon open={showPwd} />
                    </button>
                  </div>
                  {password.length > 0 && (
                    <div className="mt-2">
                      <div className="flex gap-1 h-1.5">{[1,2,3,4].map(l => <div key={l} className={'flex-1 rounded-full transition-all ' + (l <= strength.level ? strength.color : 'bg-gray-200')} />)}</div>
                      <p className="text-xs text-gray-400 mt-1">Strength: <strong className="text-gray-600">{strength.label}</strong></p>
                    </div>
                  )}
                </div>

                <button id="reg-submit" type="submit" disabled={loading || !serverOnline}
                  className={'w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r ' + cfg.gradient + ' hover:opacity-90 active:scale-[0.98] transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed'}>
                  {loading
                    ? <><SpinnerIcon />{userType === UserType.Doctor ? 'Running AI Verification…' : 'Creating account…'}</>
                    : userType === UserType.Doctor ? '🔐 Register & Verify Identity' : ('Create ' + cfg.label + ' Account')}
                </button>
              </form>

              <p className="text-center text-sm text-gray-500 mt-5">
                Already have an account?{' '}
                <Link to={'/login/' + userType} className={'font-semibold ' + cfg.accentText + ' hover:underline'}>Sign in</Link>
              </p>
              <p className="text-center text-xs text-gray-400 mt-2">
                <Link to="/register" className="hover:text-gray-600">← Choose a different role</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
