import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { LearnerProfile, Credential } from '../types';
import Lottie from 'lottie-react';
import verificationAnimation from '../assets/verification.json';

const BlockchainBadge: React.FC<{ cred: Credential }> = ({ cred }) => {
    const [status, setStatus] = useState<{ loading: boolean; hash?: string }>({ loading: true });

    useEffect(() => {
        if (cred.status !== 'Verified') {
            setStatus({ loading: false });
            return;
        }
        import('../utils/blockchainUtils').then(async ({ verifyCertificate }) => {
            const res = await verifyCertificate(cred);
            if (res.verified) {
                setStatus({ loading: false, hash: res.transactionId });
            } else {
                setStatus({ loading: false });
            }
        }).catch(() => setStatus({ loading: false }));
    }, [cred]);

    if (status.loading) return <div className="text-[10px] text-gray-400 font-mono animate-pulse mt-2 text-left">Connecting to trust ledger...</div>;
    if (!status.hash) return null;

    return (
      <div className="mt-3.5 p-3.5 bg-emerald-50/70 border border-emerald-100 rounded-xl flex items-center justify-between text-xs font-mono text-left animate-in fade-in duration-200">
        <div className="flex items-center gap-2">
          <span className="text-base">⛓️</span>
          <div>
            <p className="font-extrabold text-emerald-800">Secured on Trust Ledger</p>
            <p className="text-[10px] text-gray-400 truncate max-w-[280px] md:max-w-md">Hash: {status.hash}</p>
          </div>
        </div>
        <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full text-[9px] flex-shrink-0 ml-2">
          ON-CHAIN
        </span>
      </div>
    );
};

const StatusIcon: React.FC<{ status: Credential['status'] }> = ({ status }) => {
  const iconMap = {
    Verified: (
      <div className="relative w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
          <polyline points="22 4 12 14.01 9 11.01"/>
        </svg>
      </div>
    ),
    Pending: (
      <div className="relative">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            strokeLinejoin="round" className="text-primary animate-spin">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        </div>
      </div>
    ),
    Rejected: (
      <div className="relative">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            strokeLinejoin="round" className="text-red-600">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
      </div>
    ),
  };
  return iconMap[status];
};

const VerificationStatusPage: React.FC = () => {
  const { user } = useAuth();
  const learner = user as LearnerProfile;

  if (!learner || !learner.credentials) {
    return <div>Loading credentials...</div>;
  }

  const getStatusInfo = (status: Credential['status']) => {
    switch (status) {
      case 'Verified':
        return {
          text: 'Verified',
          color: 'text-success',
          description: 'This credential has been successfully verified.'
        };
      case 'Pending':
        return {
          text: 'Pending',
          color: 'text-yellow-600',
          description: 'This credential is awaiting verification from the issuer.'
        };
      case 'Rejected':
        return {
          text: 'Rejected',
          color: 'text-danger',
          description: 'This credential could not be verified. Please check the details and resubmit.'
        };
      default:
        return {
          text: 'Unknown',
          color: 'text-text-secondary',
          description: 'The status is unknown.'
        };
    }
  };

  // Calculate statistics
  const totalCredentials = learner.credentials.length;
  const verifiedCount = learner.credentials.filter(c => c.status === 'Verified').length;
  const pendingCount = learner.credentials.filter(c => c.status === 'Pending').length;
  const rejectedCount = learner.credentials.filter(c => c.status === 'Rejected').length;
  const verificationRate = totalCredentials > 0 ? Math.round((verifiedCount / totalCredentials) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-2xl mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            strokeLinejoin="round" className="text-primary">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <h1 className="text-4xl font-bold text-black mb-4">Credential Verification Status</h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Track the verification status of all your submitted credentials with real-time updates and detailed insights.
        </p>
      </div>

      <div className="flex justify-center mb-8">
        <Lottie 
          animationData={verificationAnimation} 
          loop 
          autoplay 
          style={{ width: 300, height: 300 }} 
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl text-center hover:shadow-lg transition-shadow">
          <div className="text-3xl font-bold text-black mb-2">{totalCredentials}</div>
          <div className="text-gray-600">Total Credentials</div>
        </div>
        <div className="bg-white p-6 rounded-xl text-center hover:shadow-lg transition-shadow">
          <div className="text-3xl font-bold text-primary mb-2">{verifiedCount}</div>
          <div className="text-gray-600">Verified</div>
        </div>
        <div className="bg-white p-6 rounded-xl text-center hover:shadow-lg transition-shadow">
          <div className="text-3xl font-bold text-yellow-600 mb-2">{pendingCount}</div>
          <div className="text-gray-600">Pending</div>
        </div>
        <div className="bg-white p-6 rounded-xl text-center hover:shadow-lg transition-shadow">
          <div className="text-3xl font-bold text-red-600 mb-2">{rejectedCount}</div>
          <div className="text-gray-600">Rejected</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white p-6 rounded-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-black">Verification Progress</h3>
          <span className="text-2xl font-bold text-primary">{verificationRate}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-primary h-3 rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${verificationRate}%` }}
          ></div>
        </div>
        <p className="text-sm text-gray-600 mt-2">{verifiedCount} of {totalCredentials} credentials verified</p>
      </div>

      {/* Credential List */}
      <div className="bg-white p-6 rounded-xl">
        <h3 className="text-xl font-semibold text-black mb-6">Your Credentials</h3>
        <div className="space-y-4">
          {learner.credentials.map(cred => {
            const statusInfo = getStatusInfo(cred.status);
            return (
              <div key={cred.id} className="p-6 rounded-xl flex items-start space-x-6 bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="flex-shrink-0">
                  <StatusIcon status={cred.status} />
                </div>
                <div className="flex-grow">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-semibold text-black mb-2">{cred.title}</h3>
                      <p className="text-gray-600 mb-3">Provider: {cred.provider}</p>
                      <div className="flex items-center space-x-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          cred.status === 'Verified'
                            ? 'bg-primary/10 text-primary'
                            : cred.status === 'Pending'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {statusInfo.text}
                        </span>
                        <span className="text-sm text-gray-500">
                          {cred.issuedDate
                            ? new Date(cred.issuedDate).toLocaleDateString()
                            : 'Date not available'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-3">{statusInfo.description}</p>
                      <BlockchainBadge cred={cred} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {learner.credentials.length === 0 && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"
                  viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  className="text-gray-400">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-600 mb-2">No Credentials Yet</h3>
              <p className="text-gray-500">
                You haven't added any credentials for verification. Start by adding your first credential!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerificationStatusPage;
