import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const SecurityPage: React.FC = () => {
  const { authUser, token, updateAuthUser } = useAuth();
  const [mfaEnabled, setMfaEnabled] = useState(authUser?.mfaEnabled || false);
  const [setupData, setSetupData] = useState<{ secret: string; qrCodeUrl: string } | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Sync state if authUser changes
  useEffect(() => {
    if (authUser) {
      setMfaEnabled(!!authUser.mfaEnabled);
    }
  }, [authUser]);

  const handleSetupMfa = async () => {
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch(_API_BASE + '/api/auth/mfa/setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setSetupData(data);
      } else {
        setError(data.error || 'Failed to setup MFA.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
    setLoading(false);
  };

  const handleEnableMfa = async () => {
    if (!verifyCode) {
      setError('Please enter the 6-digit code.');
      return;
    }
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch(_API_BASE + '/api/auth/mfa/enable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ code: verifyCode })
      });
      const data = await res.json();
      if (res.ok) {
        setMfaEnabled(true);
        setSetupData(null);
        setMessage('Two-Factor Authentication successfully enabled!');
        setVerifyCode('');
        updateAuthUser({ mfaEnabled: true });
      } else {
        setError(data.error || 'Failed to verify code.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
    setLoading(false);
  };

  const handleDisableMfa = async () => {
    if (!window.confirm('Are you sure you want to disable Two-Factor Authentication? This will reduce your account security.')) {
      return;
    }
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch(_API_BASE + '/api/auth/mfa/disable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setMfaEnabled(false);
        setMessage('Two-Factor Authentication has been disabled.');
        updateAuthUser({ mfaEnabled: false });
      } else {
        setError(data.error || 'Failed to disable MFA.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold" style={{ color: 'var(--color-text-primary)' }}>Security & Two-Factor Authentication</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
          Protect your account with an extra layer of security using Google Authenticator or Authy.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
          <span>⚠</span> {error}
        </div>
      )}

      {message && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-center gap-2">
          <span>✓</span> {message}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border p-6 md:p-8" style={{ borderColor: 'var(--color-border-light)' }}>
        <div className="flex items-start justify-between border-b pb-6 mb-6" style={{ borderColor: 'var(--color-border-light)' }}>
          <div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>Authenticator App</h2>
            <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
              {mfaEnabled 
                ? 'Two-Factor Authentication is currently enabled on your account.'
                : 'Use an authenticator app (like Google Authenticator or Authy) to generate one-time security codes.'}
            </p>
          </div>
          <div>
            {mfaEnabled ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full">
                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                ENABLED
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-800 text-xs font-bold rounded-full">
                DISABLED
              </span>
            )}
          </div>
        </div>

        {/* ─── MFA NOT ENABLED & NOT IN SETUP ─── */}
        {!mfaEnabled && !setupData && (
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <button
              onClick={handleSetupMfa}
              disabled={loading}
              className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50"
            >
              {loading ? 'Setting up...' : 'Set Up Authenticator App'}
            </button>
          </div>
        )}

        {/* ─── MFA SETUP IN PROGRESS ─── */}
        {!mfaEnabled && setupData && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-8">
              <div className="flex-1 space-y-4">
                <h3 className="font-bold text-lg" style={{ color: 'var(--color-text-primary)' }}>1. Scan this QR code</h3>
                <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  Open your authenticator app and scan the QR code to the right. If you can't scan it, you can manually enter this setup key:
                </p>
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 font-mono text-sm break-all text-gray-800">
                  {setupData.secret}
                </div>
              </div>
              <div className="flex-shrink-0 flex items-center justify-center p-4 bg-white border border-gray-200 rounded-xl shadow-sm">
                <img src={setupData.qrCodeUrl} alt="MFA QR Code" className="w-48 h-48" />
              </div>
            </div>

            <div className="pt-6 border-t" style={{ borderColor: 'var(--color-border-light)' }}>
              <h3 className="font-bold text-lg mb-4" style={{ color: 'var(--color-text-primary)' }}>2. Verify the code</h3>
              <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>
                Enter the 6-digit code generated by your app to verify and enable Two-Factor Authentication.
              </p>
              <div className="flex max-w-sm gap-3">
                <input
                  type="text"
                  maxLength={6}
                  value={verifyCode}
                  onChange={e => setVerifyCode(e.target.value)}
                  placeholder="123456"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-gray-300 font-mono text-center tracking-widest focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
                <button
                  onClick={handleEnableMfa}
                  disabled={loading || verifyCode.length !== 6}
                  className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-all"
                >
                  Verify
                </button>
              </div>
            </div>
            
            <div className="pt-2">
              <button 
                onClick={() => setSetupData(null)}
                className="text-sm text-gray-500 hover:text-gray-800 hover:underline"
              >
                Cancel Setup
              </button>
            </div>
          </div>
        )}

        {/* ─── MFA ENABLED ─── */}
        {mfaEnabled && (
          <div>
            <p className="text-sm mb-6" style={{ color: 'var(--color-text-secondary)' }}>
              Your account is currently protected. You will be required to enter a code from your authenticator app every time you log in.
            </p>
            <button
              onClick={handleDisableMfa}
              disabled={loading}
              className="px-6 py-2.5 bg-red-50 text-red-600 border border-red-200 font-bold rounded-xl hover:bg-red-100 active:scale-95 transition-all disabled:opacity-50"
            >
              {loading ? 'Disabling...' : 'Disable Two-Factor Authentication'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SecurityPage;
