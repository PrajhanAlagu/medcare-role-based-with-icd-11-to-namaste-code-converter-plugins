import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';

import { API_BASE as _API_BASE } from '../utils/apiBase';
const API = _API_BASE;

const SpinnerIcon = () => (
  <svg className="animate-spin w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
  </svg>
);

// ─── Countdown Timer Hook ─────────────────────────────────────────────────────
function useCountdown(initialSeconds: number) {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = useCallback((secs: number) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setSecondsLeft(secs);
    intervalRef.current = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) { clearInterval(intervalRef.current!); intervalRef.current = null; return 0; }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const reset = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setSecondsLeft(0);
  }, []);

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  const mmss = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;
  return { secondsLeft, start, reset, mmss };
}

// ─── Registry-Verified SMS OTP Section ───────────────────────────────────────
// The backend resolves the phone from the MCI/UIDAI registry — the doctor does NOT
// enter a phone number here. This enforces the registry-authoritative flow.
interface SmsOtpSectionProps {
  token: string | null;
  onVerified: () => void;
}

const SmsOtpSection: React.FC<SmsOtpSectionProps> = ({ token, onVerified }) => {
  const OTP_DURATION    = 5 * 60;
  const RESEND_COOLDOWN = 60;

  type Phase = 'idle' | 'sent' | 'verified' | 'registry_error' | 'requires_kyc';

  const [phase, setPhase] = useState<Phase>('idle');
  const [otp, setOtp]     = useState('');

  // From backend — never from user input
  const [maskedPhone, setMaskedPhone] = useState('');
  const [source, setSource]           = useState('');
  const [smsSent, setSmsSent]         = useState(false);

  const [sending, setSending]   = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [err, setErr]           = useState('');
  const [attemptsLeft, setAttemptsLeft] = useState(5);

  const otpCountdown   = useCountdown(OTP_DURATION);
  const resendCooldown = useCountdown(RESEND_COOLDOWN);
  const otpInputRef    = useRef<HTMLInputElement>(null);

  const handleSendOtp = async () => {
    setSending(true);
    setErr('');
    try {
      // NOTE: No phoneNumber in request body — the backend resolves it from the registry
      const r = await fetch(API + '/api/auth/phone-otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({}),
      });
      const d = await r.json();

      if (r.status === 429) {
        const wait = d.waitSeconds || RESEND_COOLDOWN;
        resendCooldown.start(wait);
        setErr(d.message);
      } else if (r.status === 409) {
        // Already verified
        setPhase('verified');
      } else if (r.status === 422 && d.requiresAadhaarKyc) {
        setPhase('requires_kyc');
        setErr(d.message);
      } else if (r.status === 422) {
        setPhase('registry_error');
        setErr(d.message || 'Could not find your registry-linked mobile number.');
      } else if (d.success) {
        setMaskedPhone(d.maskedPhone || '••••••XXXX');
        setSource(d.source || 'authorized registry');
        setSmsSent(d.smsSent || false);
        setPhase('sent');
        setOtp('');
        setAttemptsLeft(5);
        otpCountdown.start(d.expiresInSeconds || OTP_DURATION);
        resendCooldown.start(RESEND_COOLDOWN);
        setTimeout(() => otpInputRef.current?.focus(), 100);
      } else {
        setErr(d.message || 'Failed to send OTP. Please try again.');
      }
    } catch {
      setErr('Network error. Please check your connection and try again.');
    }
    setSending(false);
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 6) { setErr('Enter the 6-digit OTP.'); return; }
    setVerifying(true);
    setErr('');
    try {
      const r = await fetch(API + '/api/auth/phone-otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ otp }),
      });
      const d = await r.json();

      if (d.success && d.verified) {
        otpCountdown.reset();
        resendCooldown.reset();
        setPhase('verified');
        onVerified();
      } else if (d.expired) {
        otpCountdown.reset();
        setPhase('idle');
        setErr('OTP expired. Please request a new OTP.');
      } else if (d.tooManyAttempts) {
        setPhase('idle');
        otpCountdown.reset();
        setErr(d.message || 'Too many incorrect attempts. Please request a new OTP.');
      } else if (d.noSession) {
        setPhase('idle');
        setErr('Session expired. Please request a new OTP.');
      } else {
        setAttemptsLeft(d.attemptsLeft ?? Math.max(0, attemptsLeft - 1));
        setErr(d.message || 'Incorrect OTP. Please try again.');
      }
    } catch {
      setErr('Network error. Please try again.');
    }
    setVerifying(false);
  };

  // ── Verified ──────────────────────────────────────────────────────────────
  if (phase === 'verified') {
    return (
      <div className="p-5 bg-emerald-50 border-2 border-emerald-300 rounded-2xl">
        <div className="flex items-center gap-3">
          <span className="text-2xl">✅</span>
          <div>
            <p className="font-bold text-emerald-800">Registry-Linked Mobile Verified!</p>
            <p className="text-xs text-emerald-600 mt-0.5">
              Your mobile number <strong className="font-mono">{maskedPhone || '••••••XXXX'}</strong> has been verified via the authorized government registry.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ── Registry Error ────────────────────────────────────────────────────────
  if (phase === 'registry_error' || phase === 'requires_kyc') {
    return (
      <div className="rounded-2xl border border-gray-200 p-6 space-y-4 bg-white shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-xl">⚠️</div>
          <div>
            <h2 className="font-bold text-gray-900">Mobile Verification — Registry Lookup</h2>
            <p className="text-xs text-gray-500">Your mobile number is resolved from the MCI/UIDAI registry.</p>
          </div>
        </div>
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800 space-y-2">
          <p className="font-bold">Registry lookup result:</p>
          <p>{err}</p>
          {phase === 'requires_kyc' && (
            <p className="text-xs text-amber-700 mt-2">
              💡 To verify your Aadhaar-linked mobile, complete the <strong>Aadhaar eKYC OTP</strong> step in the identity documents section above. That flow uses your Aadhaar number to send an OTP directly to your UIDAI-registered mobile.
            </p>
          )}
        </div>
        <button
          onClick={() => { setPhase('idle'); setErr(''); }}
          className="text-sm text-violet-600 hover:underline font-semibold"
        >
          ← Try again
        </button>
      </div>
    );
  }

  // ── Idle / Sent ───────────────────────────────────────────────────────────
  return (
    <div className="rounded-2xl border border-gray-200 p-6 space-y-4 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center text-xl">📱</div>
        <div>
          <h2 className="font-bold text-gray-900">Step 1: Registry-Linked Mobile OTP</h2>
          <p className="text-xs text-gray-500">
            OTP is sent to the mobile number registered with your Medical Council license in the authorized government registry.
          </p>
        </div>
      </div>

      {/* Info box */}
      <div className="p-3 bg-violet-50 border border-violet-100 rounded-xl text-xs text-violet-700 space-y-1">
        <p className="font-semibold">🏛️ How this works:</p>
        <p>Your mobile number is fetched from the <strong>MCI/NMC Doctor Registry</strong> or <strong>UIDAI Aadhaar Registry</strong> using your Medical Council registration number. You do not enter a phone number manually.</p>
      </div>

      {/* Error */}
      {err && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
          <span className="text-sm flex-shrink-0">⚠</span>
          <span>{err}</span>
        </div>
      )}

      {/* Sent state */}
      {phase === 'sent' && (
        <div className="space-y-4">
          {/* Dispatch notice */}
          <div className="p-3 bg-violet-50 border-2 border-violet-200 rounded-xl text-xs text-violet-800 space-y-1.5">
            <p className="font-bold text-violet-900 flex items-center gap-1.5">
              <span>📲</span> OTP Dispatched!
            </p>
            <p>
              {smsSent
                ? <>Real SMS sent to registry-verified mobile <strong className="font-mono">{maskedPhone}</strong>.</>
                : <>OTP sent to your <strong>registered email</strong>. Check email or server logs (development mode).</>
              }
            </p>
            {source && <p className="text-violet-600 text-[11px]">Source: {source}</p>}
          </div>

          {/* Countdown */}
          <div className="flex items-center justify-between text-xs px-1">
            <span>
              {otpCountdown.secondsLeft > 0
                ? <span className="text-gray-600">⏱ OTP expires in <strong className="font-mono text-violet-700">{otpCountdown.mmss}</strong></span>
                : <span className="text-red-600 font-semibold">⏰ OTP expired — request a new one below</span>
              }
            </span>
            {attemptsLeft < 5 && (
              <span className="text-amber-600 font-semibold">{attemptsLeft} attempt{attemptsLeft !== 1 ? 's' : ''} left</span>
            )}
          </div>

          {/* OTP input */}
          {otpCountdown.secondsLeft > 0 && (
            <div className="flex gap-2">
              <input
                ref={otpInputRef}
                id="sms-otp-code-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={e => { setOtp(e.target.value.replace(/\D/g, '')); setErr(''); }}
                onKeyDown={e => { if (e.key === 'Enter' && otp.length === 6) handleVerifyOtp(); }}
                placeholder="______"
                className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl text-base font-mono tracking-[0.6em] text-center focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-violet-400 bg-white transition-all"
              />
              <button
                id="sms-otp-verify-btn"
                onClick={handleVerifyOtp}
                disabled={verifying || otp.length !== 6}
                className="px-5 py-3 bg-violet-600 text-white text-sm font-bold rounded-xl hover:bg-violet-700 transition-all disabled:opacity-50 flex items-center gap-2 min-w-[100px] justify-center"
              >
                {verifying ? <SpinnerIcon /> : '✓ Verify'}
              </button>
            </div>
          )}

          {/* Resend */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400">
              Didn't receive?{' '}
              {resendCooldown.secondsLeft > 0
                ? <span className="font-semibold text-gray-500">Resend in <span className="font-mono">{resendCooldown.mmss}</span></span>
                : (
                  <button
                    id="sms-otp-resend-btn"
                    onClick={handleSendOtp}
                    disabled={sending}
                    className="text-violet-600 font-semibold hover:underline disabled:opacity-50"
                  >
                    {sending ? 'Sending…' : 'Resend OTP'}
                  </button>
                )
              }
            </span>
            <span className="text-gray-400 text-[11px]">
              {smsSent ? '📨 Via SMS' : '📧 Via Email'}
            </span>
          </div>
        </div>
      )}

      {/* Send OTP button (idle or after expiry) */}
      {(phase === 'idle' || (phase === 'sent' && otpCountdown.secondsLeft === 0)) && (
        <button
          id="sms-otp-send-btn"
          onClick={handleSendOtp}
          disabled={sending || resendCooldown.secondsLeft > 0}
          className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white text-sm font-bold rounded-xl hover:bg-violet-700 transition-all disabled:opacity-50 shadow-sm"
        >
          {sending ? <SpinnerIcon /> : '📲'}
          {sending
            ? 'Looking up registry…'
            : resendCooldown.secondsLeft > 0
            ? `Wait ${resendCooldown.mmss}`
            : phase === 'idle'
            ? 'Send OTP to Registry-Linked Mobile'
            : 'Request New OTP'}
        </button>
      )}
    </div>
  );
};

// ─── Main DocVerificationPage ─────────────────────────────────────────────────
const DocVerificationPage: React.FC = () => {
  const { authUser, userType, token, updateAuthUser } = useAuth();
  const isDr    = userType === 'doctor';
  const isPharm = userType === 'pharmacist';

  const [phoneOtpVerified, setPhoneOtpVerified] = useState(!!(authUser as any)?.phoneVerified);

  // Doc-OTP state (existing system for gov registry OTP during doc submission)
  const [otpPhone, setOtpPhone]         = useState('');
  const [otpDocType, setOtpDocType]     = useState(isDr ? 'Aadhaar eKYC' : 'PCI Pharmacist License');
  const [otpValue, setOtpValue]         = useState('');
  const [txnId, setTxnId]               = useState('');
  const [otpPhase, setOtpPhase]         = useState<'idle'|'sent'|'verified'>('idle');
  const [otpSending, setOtpSending]     = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpErr, setOtpErr]             = useState('');
  const [otpRegEnding, setOtpRegEnding] = useState('');
  const [otpRegistryName, setOtpRegistryName] = useState('');

  // Doc upload state
  const [docType, setDocType]     = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [file, setFile]           = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded]   = useState(false);
  const [uploadErr, setUploadErr] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const status = authUser?.verificationStatus || 'approved';
  const score  = authUser?.verificationScore || 0;

  const statusConfig = {
    approved:     { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', label: '✅ Approved', desc: 'Your credentials are fully verified. Full platform access granted.' },
    admin_review: { bg: 'bg-amber-50',   border: 'border-amber-200',   text: 'text-amber-700',   label: '⏳ Under Admin Review', desc: 'Your documents are being reviewed by an administrator.' },
    pending:      { bg: 'bg-blue-50',    border: 'border-blue-200',    text: 'text-blue-700',    label: '🕐 Pending Verification', desc: 'Complete the steps below to verify your professional identity.' },
    rejected:     { bg: 'bg-red-50',     border: 'border-red-200',     text: 'text-red-700',     label: '❌ Rejected', desc: 'Your account was rejected. Please contact support or re-upload documents.' },
  };
  const sc = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;

  const docOptions = isDr
    ? ['Aadhaar Card', 'PAN Card', 'MCI Registration Certificate', 'Medical Degree Certificate', 'State Medical Council Certificate']
    : ['D.Pharm Certificate', 'B.Pharm Degree', 'PCI Registration Certificate', 'State Pharmacy Council License'];

  const handleSendOtp = async () => {
    if (!otpPhone) { setOtpErr('Enter the document number or phone number linked to your document.'); return; }
    setOtpSending(true); setOtpErr('');
    try {
      const r = await fetch(API + '/api/auth/doc-otp/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ docPhone: otpPhone, docType: otpDocType, docNumber: otpPhone, txnKey: authUser?.email || otpPhone, email: authUser?.email }),
      });
      const d = await r.json();
      if (d.success) {
        setTxnId(d.txnId);
        setOtpPhase('sent');
        if (d.endingDigits) setOtpRegEnding(d.endingDigits);
        if (d.foundInRegistry && d.registryName) setOtpRegistryName(`${d.registryName}${d.registeredName ? ` — ${d.registeredName}` : ''}`);
      } else setOtpErr(d.error || 'Failed to send OTP.');
    } catch { setOtpErr('Network error.'); }
    setOtpSending(false);
  };

  const handleVerifyOtp = async () => {
    if (otpValue.length !== 6) { setOtpErr('Enter the 6-digit OTP.'); return; }
    setOtpVerifying(true); setOtpErr('');
    try {
      const r = await fetch(API + '/api/auth/doc-otp/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ txnId, otp: otpValue }),
      });
      const d = await r.json();
      if (d.success) setOtpPhase('verified');
      else setOtpErr(d.error || 'Invalid OTP.');
    } catch { setOtpErr('Network error.'); }
    setOtpVerifying(false);
  };

  const handleDocUpload = async () => {
    if (!docType) { setUploadErr('Select a document type.'); return; }
    setUploading(true); setUploadErr('');
    let docData: string | undefined;
    if (file) {
      docData = await new Promise<string>(res => {
        const reader = new FileReader();
        reader.onload = e => res(e.target?.result as string);
        reader.readAsDataURL(file);
      });
    }
    try {
      const savedToken = localStorage.getItem('skillstack_token');
      const r = await fetch(API + '/api/auth/submit-document', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + savedToken },
        body: JSON.stringify({ docType, docNumber, docData }),
      });
      const d = await r.json();
      if (d.success) setUploaded(true);
      else setUploadErr(d.error || 'Failed to submit.');
    } catch { setUploadErr('Network error.'); }
    setUploading(false);
  };

  return (
    <div className="max-w-2xl mx-auto pb-12 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Document Verification</h1>
        <p className="text-sm text-gray-500">Verify your professional identity to unlock full platform access.</p>
      </div>

      {/* Status Card */}
      <div className={`rounded-2xl border-2 p-6 ${sc.bg} ${sc.border}`}>
        <div className="flex items-start justify-between">
          <div>
            <p className={`text-lg font-bold ${sc.text}`}>{sc.label}</p>
            <p className={`text-sm mt-1 ${sc.text} opacity-80`}>{sc.desc}</p>
          </div>
          <div className="text-right">
            <div className={`text-3xl font-extrabold font-mono ${sc.text}`}>{score}</div>
            <div className={`text-xs ${sc.text} opacity-60`}>/ 100 score</div>
          </div>
        </div>
        {score > 0 && (
          <div className="mt-4 h-2 bg-white/60 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${score >= 90 ? 'bg-emerald-500' : score >= 75 ? 'bg-amber-500' : 'bg-red-400'}`}
              style={{ width: score + '%' }}
            />
          </div>
        )}
      </div>

      {/* ── Step 1: Registry-Linked SMS OTP (Doctors only) ─────────────────── */}
      {isDr && status !== 'approved' && (
        <>
          {phoneOtpVerified ? (
            <div className="rounded-2xl border border-gray-200 p-6 bg-white shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-xl">✅</div>
                <div>
                  <h2 className="font-bold text-gray-900">Step 1: Registry-Linked Mobile OTP</h2>
                  <p className="text-xs text-emerald-600 font-semibold mt-0.5">Registry-verified mobile confirmed — phone identity authenticated.</p>
                </div>
              </div>
            </div>
          ) : (
            <SmsOtpSection
              token={token}
              onVerified={() => {
                setPhoneOtpVerified(true);
                updateAuthUser({ phoneVerified: true } as any);
              }}
            />
          )}
        </>
      )}

      {/* ── Step 2: Government Registry Doc-OTP (existing system) ──────────── */}
      {(isDr || isPharm) && status !== 'approved' && (
        <div className="rounded-2xl border border-gray-200 p-6 space-y-4 bg-white shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center text-xl">🏛️</div>
            <div>
              <h2 className="font-bold text-gray-900">{isDr ? 'Step 2' : 'Step 1'}: Government Registry OTP</h2>
              <p className="text-xs text-gray-500">Verify your identity via OTP sent to the mobile linked in the official registry.</p>
            </div>
          </div>

          {otpPhase === 'verified' ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 font-bold text-sm">
              ✅ Registry OTP Verified — document-linked mobile confirmed.
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Document Type</label>
                <select value={otpDocType} onChange={e => setOtpDocType(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-violet-400">
                  {(isDr
                    ? ['Aadhaar eKYC', 'PAN Card Verification', 'MCI Council Registration', 'State Medical Council Certificate']
                    : ['PCI Pharmacist License', 'State Pharmacy Council License', 'D.Pharm / B.Pharm Certificate']
                  ).map(o => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Document / License Number</label>
                <input type="tel" value={otpPhone} onChange={e => setOtpPhone(e.target.value)}
                  placeholder="e.g. MCI-2020-GH-4521 or Aadhaar number"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-violet-400" />
              </div>

              {otpErr && <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg p-2">⚠ {otpErr}</p>}

              {otpPhase === 'sent' && (
                <div className="p-3 bg-emerald-50 border-2 border-emerald-300 rounded-xl text-xs text-emerald-800 font-medium flex items-start gap-2.5">
                  <span className="text-lg">📲</span>
                  <div>
                    <p className="font-bold text-emerald-900">OTP Dispatched!</p>
                    {otpRegistryName && <p className="text-[11px] text-emerald-700 mb-0.5">🏛️ {otpRegistryName}</p>}
                    <p className="mt-0.5">
                      OTP sent to registered mobile ending in <strong className="font-mono bg-emerald-100 px-1.5 py-0.5 rounded">••••••{otpRegEnding || 'XX'}</strong> linked with <strong>{otpDocType}</strong>.
                    </p>
                  </div>
                </div>
              )}

              {otpPhase === 'idle' ? (
                <button onClick={handleSendOtp} disabled={otpSending || !otpPhone}
                  className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white text-sm font-bold rounded-xl hover:bg-violet-700 transition-all disabled:opacity-50">
                  {otpSending ? <SpinnerIcon /> : '📲'} {otpSending ? 'Sending…' : 'Send OTP to linked mobile'}
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input type="text" inputMode="numeric" maxLength={6} value={otpValue}
                      onChange={e => setOtpValue(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 6-digit OTP"
                      className="flex-1 px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm font-mono tracking-[0.3em] focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white" />
                    <button onClick={handleVerifyOtp} disabled={otpVerifying}
                      className="px-5 py-2.5 bg-violet-600 text-white text-sm font-bold rounded-xl hover:bg-violet-700 transition-all disabled:opacity-50 flex items-center gap-2">
                      {otpVerifying ? <SpinnerIcon /> : '✓ Verify'}
                    </button>
                  </div>
                  <button onClick={handleSendOtp} disabled={otpSending} className="text-xs text-gray-400 hover:underline">
                    {otpSending ? 'Resending…' : 'Resend OTP'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Step 3: Document Upload (existing) ─────────────────────────────── */}
      {status !== 'approved' && (
        <div className="rounded-2xl border border-gray-200 p-6 space-y-4 bg-white shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-xl">📋</div>
            <div>
              <h2 className="font-bold text-gray-900">{isDr ? 'Step 3' : 'Step 2'}: Upload Document for Admin Review</h2>
              <p className="text-xs text-gray-500">Upload a credential document. An admin will verify within 24 hours.</p>
            </div>
          </div>

          {uploaded ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 font-bold text-sm">
              ✅ Document submitted. An admin will verify your account within 24 hours.
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Document Type <span className="text-red-500">*</span></label>
                <select value={docType} onChange={e => setDocType(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400">
                  <option value="">Select document type…</option>
                  {docOptions.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Document / Registration Number</label>
                <input type="text" value={docNumber} onChange={e => setDocNumber(e.target.value)} placeholder="e.g. MCI-2020-GH-4521"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400" />
              </div>
              <div>
                <input ref={fileRef} type="file" accept="image/*,.pdf" className="hidden" onChange={e => setFile(e.target.files?.[0] || null)} />
                <button onClick={() => fileRef.current?.click()}
                  className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-500 hover:border-blue-400 hover:text-blue-600 transition-all text-left px-4">
                  {file ? `📎 ${file.name} (${(file.size / 1024).toFixed(0)} KB)` : '📁 Attach Document (PDF or Image) — optional'}
                </button>
              </div>
              {uploadErr && <p className="text-xs text-red-600">⚠ {uploadErr}</p>}
              <button onClick={handleDocUpload} disabled={uploading || !docType}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-all disabled:opacity-50">
                {uploading ? <SpinnerIcon /> : '📤'} {uploading ? 'Submitting…' : 'Submit for Admin Review'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Info */}
      <div className="rounded-2xl bg-gray-50 border border-gray-100 p-5 text-xs text-gray-500 space-y-2">
        <p className="font-bold text-gray-700">ℹ️ Verification Flow</p>
        {isDr && (
          <>
            <p>• <strong>Registry OTP</strong> — The backend fetches your MCI/NMC-registered mobile number from the National Medical Commission registry and sends a 6-digit OTP. Valid for 5 minutes. Max 5 attempts.</p>
            <p>• <strong>No arbitrary phone input</strong> — You cannot enter a phone number manually. The system uses only the registry-authorized number.</p>
          </>
        )}
        <p>• <strong>Document OTP</strong> — Verifies the mobile number linked to your Aadhaar / PCI license in official government records.</p>
        <p>• <strong>Document upload</strong> — An admin reviews your uploaded certificate within 24 hours.</p>
        <p>• <strong>Score threshold</strong> — Score ≥ 90 grants immediate access. Scores 75–89 go to admin review.</p>
      </div>
    </div>
  );
};

export default DocVerificationPage;
