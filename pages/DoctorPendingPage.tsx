import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import ThemePicker from '../components/ThemePicker';

import { API_BASE as _API_BASE } from '../utils/apiBase';
const API_BASE = _API_BASE + '/api';

// ─── Score Gauge ──────────────────────────────────────────────────────────────
const ScoreGauge = ({ score }: { score: number }) => {
  const clamped = Math.min(100, Math.max(0, score));
  const angle = (clamped / 100) * 180 - 90; // -90 to 90 degrees
  const color = clamped >= 90 ? '#10b981' : clamped >= 75 ? '#f59e0b' : '#ef4444';
  const trackColor = clamped >= 90 ? '#d1fae5' : clamped >= 75 ? '#fef3c7' : '#fee2e2';
  const label = clamped >= 90 ? 'Approved' : clamped >= 75 ? 'Admin Review' : 'Rejected';

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-40 h-20 overflow-hidden">
        {/* Track arc */}
        <svg viewBox="0 0 160 80" className="w-40 h-20 absolute top-0 left-0">
          <path d="M10 80 A70 70 0 0 1 150 80" fill="none" stroke={trackColor} strokeWidth="14" strokeLinecap="round" />
          <path d="M10 80 A70 70 0 0 1 150 80" fill="none" stroke={color}
            strokeWidth="14" strokeLinecap="round"
            strokeDasharray={`${(clamped / 100) * 220} 220`} />
        </svg>
        {/* Needle */}
        <svg viewBox="0 0 160 80" className="w-40 h-20 absolute top-0 left-0">
          <g transform={`rotate(${angle}, 80, 80)`}>
            <line x1="80" y1="80" x2="80" y2="18" stroke={color} strokeWidth="3" strokeLinecap="round" />
          </g>
          <circle cx="80" cy="80" r="6" fill={color} />
        </svg>
      </div>
      <div className="text-center -mt-2">
        <span className="text-3xl font-extrabold font-mono" style={{ color }}>{clamped}</span>
        <span className="text-gray-400 text-sm">/100</span>
        <p className="text-xs font-bold mt-0.5" style={{ color }}>{label}</p>
      </div>
    </div>
  );
};

// ─── Check Item ───────────────────────────────────────────────────────────────
const CheckItem = ({ label, value }: { label: string; value: string }) => {
  const isYes = value === 'Yes';
  const isPartial = value.startsWith('Partial');
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-gray-100 last:border-0">
      <span className="text-xs text-gray-500">{label}</span>
      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
        isYes ? 'bg-emerald-100 text-emerald-700'
        : isPartial ? 'bg-amber-100 text-amber-700'
        : 'bg-red-100 text-red-700'
      }`}>
        {isYes ? '✓ ' : isPartial ? '~ ' : '✗ '}{value}
      </span>
    </div>
  );
};

const DoctorPendingPage: React.FC = () => {
  const { token, authUser, logout } = useAuth();

  // Form states initialized with current doctor vitals
  const [name, setName] = useState(authUser?.name || '');
  const [specialization, setSpecialization] = useState(authUser?.specialization || '');
  const [licenseNo, setLicenseNo] = useState(authUser?.licenseNo || '');
  const [hospital, setHospital] = useState(authUser?.hospital || '');

  // Identity verification fields
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [degreeCertificate, setDegreeCertificate] = useState('');
  const [registrationDetails, setRegistrationDetails] = useState('');
  const [identityDoc, setIdentityDoc] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [newScore, setNewScore] = useState<number | null>(null);

  // Inline validation
  const aadhaarClean = aadhaarNumber.replace(/\s/g, '');
  const aadhaarValid = /^[2-9]\d{11}$/.test(aadhaarClean);
  const panClean = panNumber.trim().toUpperCase();
  const panValid = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panClean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch(`${API_BASE}/auth/reverify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          specialization,
          licenseNo,
          hospital,
          aadhaarNumber,
          panNumber,
          degreeCertificate,
          registrationDetails,
          identityDoc,
        })
      });

      const data = await res.json();
      setNewScore(data.verificationScore || 0);

      if (res.ok && data.isVerified) {
        setSuccess('Credentials approved! Redirecting to doctor workspace…');

        const savedUserStr = localStorage.getItem('skillstack_user');
        if (savedUserStr) {
          const au = JSON.parse(savedUserStr);
          au.name = name;
          au.specialization = specialization;
          au.licenseNo = licenseNo;
          au.hospital = hospital;
          au.isVerified = true;
          au.verificationStatus = 'approved';
          au.verificationScore = data.verificationScore;
          au.verificationLog = data.verificationLog;
          localStorage.setItem('skillstack_user', JSON.stringify(au));
        }

        setTimeout(() => {
          window.location.href = '#/dashboard/doctor';
          window.location.reload();
        }, 1500);
      } else {
        setError(data.message || 'Verification did not pass. Please check your details and try again.');

        const savedUserStr = localStorage.getItem('skillstack_user');
        if (savedUserStr) {
          const au = JSON.parse(savedUserStr);
          au.isVerified = false;
          au.verificationStatus = data.verificationStatus || 'pending';
          au.verificationScore = data.verificationScore;
          au.verificationLog = data.verificationLog;
          localStorage.setItem('skillstack_user', JSON.stringify(au));
        }
      }
    } catch {
      setError('Network error. Unable to contact verification service.');
    } finally {
      setLoading(false);
    }
  };

  // Parse verification log
  const logStr = authUser?.verificationLog || 'Verification Status: Pending\nConfidence Score: 0%\nAadhaar Verified: No\nPAN Verified: No\nMedical Registration Verified: No\nDegree Verified: No\nIdentity Match: Yes\nWarnings: Awaiting first resubmission.\nReason: Submit your documents to begin verification.';

  const parseLogLine = (label: string) => {
    const match = logStr.split('\n').find(line => line.startsWith(label));
    return match ? match.replace(`${label}:`, '').trim() : 'N/A';
  };

  const verificationStatus = parseLogLine('Verification Status');
  const confidenceScoreRaw = parseLogLine('Confidence Score');
  const confidenceScore = parseInt(confidenceScoreRaw) || authUser?.verificationScore || 0;
  const aadhaarVerified = parseLogLine('Aadhaar Verified');
  const panVerified = parseLogLine('PAN Verified');
  const degreeVerified = parseLogLine('Degree Verified');
  const regVerified = parseLogLine('Medical Registration Verified');
  const identityMatch = parseLogLine('Identity Match');
  const warnings = parseLogLine('Warnings');
  const reason = parseLogLine('Reason');

  const displayScore = newScore !== null ? newScore : confidenceScore;
  const scoreColor = displayScore >= 90 ? 'text-emerald-600' : displayScore >= 75 ? 'text-amber-600' : 'text-red-600';
  const scoreBg = displayScore >= 90 ? 'bg-emerald-50 border-emerald-200' : displayScore >= 75 ? 'bg-amber-50 border-amber-200' : 'bg-red-50 border-red-200';

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between" style={{ fontFamily: 'var(--font-family, "Outfit", sans-serif)' }}>
      {/* Top Navbar */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="text-xl font-extrabold text-violet-600 tracking-tight">UpCred-X CDSS</span>
          <span className="bg-violet-100 text-violet-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Identity Gate</span>
        </div>
        <div className="flex items-center gap-4">
          <ThemePicker />
          <button onClick={logout} className="text-xs font-bold text-red-500 hover:text-red-700 transition-colors">
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Workspace Grid */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 grid md:grid-cols-12 gap-6 items-start">

        {/* ── Left: Verification Status ─────────────────────────────────────── */}
        <section className="md:col-span-5 space-y-4">

          {/* Score Card */}
          <div className={`bg-white border-2 rounded-2xl p-6 shadow-sm ${scoreBg}`}>
            <div className="text-center mb-4">
              <h2 className="text-base font-extrabold text-gray-900">AI Verification Score</h2>
              <p className="text-xs text-gray-500 mt-0.5">Doctor identity verification result</p>
            </div>
            <ScoreGauge score={displayScore} />
            <div className={`mt-4 text-center text-xs font-semibold ${scoreColor}`}>
              {displayScore >= 90 && '✅ Full access granted'}
              {displayScore >= 75 && displayScore < 90 && '⚠️ Admin review required — or re-upload documents below'}
              {displayScore < 75 && '❌ Please verify all your info are correct'}
            </div>
          </div>

          {/* Document Check Breakdown */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
            <h3 className="text-xs font-bold text-gray-700 mb-3 uppercase tracking-wide">Document Checks</h3>
            <CheckItem label="Aadhaar Verification" value={aadhaarVerified} />
            <CheckItem label="PAN Verification" value={panVerified} />
            <CheckItem label="Medical License" value={regVerified} />
            <CheckItem label="Medical Degree" value={degreeVerified} />
            <CheckItem label="Identity Name Match" value={identityMatch} />
            {authUser?.aadhaarMasked && (
              <div className="mt-2 text-[10px] text-gray-400 flex justify-between">
                <span>Aadhaar on file:</span><span className="font-mono">{authUser.aadhaarMasked}</span>
              </div>
            )}
            {authUser?.panMasked && (
              <div className="text-[10px] text-gray-400 flex justify-between">
                <span>PAN on file:</span><span className="font-mono">{authUser.panMasked}</span>
              </div>
            )}
          </div>

          {/* Warnings */}
          {warnings !== 'None' && warnings !== 'N/A' && (
            <div className="bg-red-50 border border-red-200 text-red-900 text-xs p-4 rounded-xl">
              <strong className="font-bold block mb-1">🚨 AI Warnings:</strong>
              <p className="leading-relaxed">{warnings}</p>
            </div>
          )}

          {/* AI Decision Log */}
          <div className="bg-violet-50/60 border border-violet-200 p-4 rounded-xl text-xs text-violet-900">
            <strong className="font-bold block mb-1">🤖 AI Decision:</strong>
            <p className="italic leading-relaxed">{reason}</p>
          </div>

          {/* Access Level Guide */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs space-y-2">
            <p className="font-bold text-gray-700 mb-2">Access Levels:</p>
            <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" /><span className="text-gray-600"><strong>90–100:</strong> Full dashboard access</span></div>
            <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" /><span className="text-gray-600"><strong>75–89:</strong> Admin review / re-upload</span></div>
            <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" /><span className="text-gray-600"><strong>0–74:</strong> Access denied</span></div>
          </div>
        </section>

        {/* ── Right: Re-submit Form or Admin Rejection State ──────────────────── */}
        {authUser?.adminRejected === 1 ? (
          <section className="md:col-span-7 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center text-center space-y-4 min-h-[400px]">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center text-red-600 text-3xl font-bold">
              ❌
            </div>
            <h3 className="text-lg font-bold text-gray-900">Account Rejected by Administrator</h3>
            <p className="text-xs text-gray-500 max-w-md">
              Your account was manually reviewed and rejected by the admin panel. 
              Automatic credential re-verification is disabled. Please contact the admin support team to appeal this decision or update your status.
            </p>
            <div className="bg-red-50 border border-red-200 text-red-950 p-4 rounded-xl text-left w-full text-xs">
              <strong>Reason/Notes from Admin:</strong>
              <p className="mt-1 italic">"{reason || 'No specific reasons provided.'}"</p>
            </div>
          </section>
        ) : (
          <section className="md:col-span-7 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-gray-800 mb-1">Resubmit Identity & Credentials</h3>
            <p className="text-xs text-gray-400 mb-5">Update your Aadhaar, PAN, and medical credentials to re-run the AI verification agent.</p>

            {error && <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-semibold mb-4">⚠️ {error}</div>}
            {success && <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold mb-4">✓ {success}</div>}
            {newScore !== null && !success && (
              <div className={`p-3.5 border rounded-xl text-xs font-semibold mb-4 ${newScore >= 90 ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : newScore >= 75 ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                New Score: <strong>{newScore}/100</strong> — {newScore >= 90 ? 'Approved!' : newScore >= 75 ? 'Admin review required' : 'Please verify all your info are correct'}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Dr. Full Name:</label>
                  <input type="text" required value={name} onChange={e => setName(e.target.value)}
                    placeholder="Dr. Your Name"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-1 focus:ring-violet-500 outline-none bg-gray-50 focus:bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Medical Specialization:</label>
                  <input type="text" required value={specialization} onChange={e => setSpecialization(e.target.value)}
                    placeholder="e.g. General Physician"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-1 focus:ring-violet-500 outline-none bg-gray-50 focus:bg-white" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">License / Reg No (MCI/State):</label>
                  <input type="text" required value={licenseNo} onChange={e => setLicenseNo(e.target.value)}
                    placeholder="e.g. MCI-2019-GH-4521"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-1 focus:ring-violet-500 outline-none bg-gray-50 focus:bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Primary Hospital Workplace:</label>
                  <input type="text" required value={hospital} onChange={e => setHospital(e.target.value)}
                    placeholder="Hospital Name"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-1 focus:ring-violet-500 outline-none bg-gray-50 focus:bg-white" />
                </div>
              </div>

              <hr className="border-dashed border-violet-200 my-1" />

              {/* Identity Documents */}
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm">🔐</span>
                <p className="text-xs font-bold text-violet-800">Identity Documents (Aadhaar & PAN)</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">
                    Aadhaar Number <span className="text-red-500">*</span>:
                  </label>
                  <input type="text" inputMode="numeric" value={aadhaarNumber}
                    onChange={e => setAadhaarNumber(e.target.value.replace(/[^\d\s]/g, ''))}
                    required maxLength={14} placeholder="XXXX XXXX XXXX"
                    className={`w-full px-3 py-2 border rounded-lg text-xs focus:ring-1 focus:ring-violet-500 outline-none bg-gray-50 focus:bg-white ${aadhaarNumber ? (aadhaarValid ? 'border-emerald-400' : 'border-red-300') : 'border-gray-300'}`} />
                  {aadhaarNumber && (
                    <p className={`text-[10px] mt-0.5 ${aadhaarValid ? 'text-emerald-600' : 'text-red-500'}`}>
                      {aadhaarValid ? '✓ Valid format' : '✗ 12 digits, not starting 0 or 1'}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">
                    PAN Number <span className="text-red-500">*</span>:
                  </label>
                  <input type="text" value={panNumber}
                    onChange={e => setPanNumber(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                    required maxLength={10} placeholder="ABCDE1234F"
                    className={`w-full px-3 py-2 border rounded-lg text-xs font-mono tracking-widest focus:ring-1 focus:ring-violet-500 outline-none bg-gray-50 focus:bg-white ${panNumber ? (panValid ? 'border-emerald-400' : 'border-red-300') : 'border-gray-300'}`} />
                  {panNumber && (
                    <p className={`text-[10px] mt-0.5 ${panValid ? 'text-emerald-600' : 'text-red-500'}`}>
                      {panValid ? '✓ Valid PAN format' : '✗ Format: AAAAA9999A'}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">
                  Medical Degree Certificate <span className="text-red-500">*</span>:
                </label>
                <input type="text" required value={degreeCertificate} onChange={e => setDegreeCertificate(e.target.value)}
                  placeholder="e.g. MBBS, Government Medical College, 2019"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-1 focus:ring-violet-500 outline-none bg-gray-50 focus:bg-white" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">
                    Medical Registration Details <span className="text-red-500">*</span>:
                  </label>
                  <input type="text" required value={registrationDetails} onChange={e => setRegistrationDetails(e.target.value)}
                    placeholder="e.g. Active — MCI Council 2026"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-1 focus:ring-violet-500 outline-none bg-gray-50 focus:bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Identity Reference (Passport/Other):</label>
                  <input type="text" value={identityDoc} onChange={e => setIdentityDoc(e.target.value)}
                    placeholder="e.g. Passport IN984210"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-1 focus:ring-violet-500 outline-none bg-gray-50 focus:bg-white" />
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="w-full bg-gradient-to-r from-violet-600 to-purple-700 hover:from-violet-700 hover:to-purple-800 text-white font-bold py-3 rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <svg className="animate-spin w-4 h-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Running AI Verification Agent…
                  </>
                ) : '🔐 Submit & Re-run Verification'}
              </button>
            </form>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-3 text-center text-[10px] text-gray-400 flex-shrink-0">
        © 2026 UpCred-X Healthcare Identity Infrastructure · AI-powered Doctor Verification
      </footer>
    </div>
  );
};

export default DoctorPendingPage;
