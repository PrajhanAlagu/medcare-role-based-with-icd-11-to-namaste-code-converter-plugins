import React, { useState, useEffect } from "react";
import { Credential } from "../types";
import { 
  generateCertificateHash, 
  verifyCertificate, 
  BlockchainVerificationResult 
} from "../utils/blockchainUtils";

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  certificate: Credential | null;
  isEmployerView?: boolean;
  showAfterQuiz?: boolean;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  onClose,
  certificate,
  isEmployerView,
  showAfterQuiz,
}) => {
  // Add CSS for the spinning animation
  React.useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      @keyframes spin-slow {
        from {
          transform: rotate(0deg);
        }
        to {
          transform: rotate(360deg);
        }
      }
      .animate-spin-slow {
        animation: spin-slow 20s linear infinite;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [certificateHash, setCertificateHash] = useState<string>("");
  const [verificationResult, setVerificationResult] = useState<BlockchainVerificationResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [activeTab, setActiveTab] = useState<'view' | 'verify'>('view');

  useEffect(() => {
    if (certificate) {
      // Generate hash when certificate is available
      const hash = generateCertificateHash(certificate);
      setCertificateHash(hash);
    }
  }, [certificate]);

  const handleVerifyCertificate = async () => {
    if (!certificate) return;
    
    setIsVerifying(true);
    try {
      const result = await verifyCertificate(certificate);
      setVerificationResult(result);
    } catch (error) {
      console.error("Verification error:", error);
      setVerificationResult({
        verified: false,
        error: "Failed to verify certificate"
      });
    } finally {
      setIsVerifying(false);
    }
  };

  if (!isOpen || !certificate) return null;

  const toggleFullScreen = () => setIsFullScreen(!isFullScreen);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex items-center justify-center min-h-screen p-4 text-center sm:p-0">
        <div
          className="fixed inset-0 bg-gray-700 bg-opacity-80 transition-opacity"
          aria-hidden="true"
          onClick={onClose}
        ></div>

        <span
          className="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true"
        >
          &#8203;
        </span>

        <div
          className={`inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle ${
            isFullScreen ? "fixed inset-0 m-0 rounded-none w-full" : "sm:max-w-7xl sm:w-full max-h-[90vh] overflow-y-auto"
          }`}
        >
          {/* Top buttons */}
          <div className="absolute top-0 right-0 pt-4 pr-4 flex space-x-2">
            <button
              type="button"
              onClick={toggleFullScreen}
              className="bg-white rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <span className="sr-only">
                {isFullScreen ? "Exit Fullscreen" : "Fullscreen"}
              </span>
              <svg
                className="h-6 w-6"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d={
                    isFullScreen
                      ? "M8 3v3a2 2 0 01-2 2H3m18 0h-3a2 2 0 01-2-2V3m0 18v-3a2 2 0 012-2h3M3 16h3a2 2 0 012 2v3"
                      : "M3 8V5a2 2 0 012-2h3m10 0h3a2 2 0 012 2v3m0 10v3a2 2 0 01-2 2h-3M3 16v3a2 2 0 002 2h3"
                  }
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="bg-white rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <span className="sr-only">Close</span>
              <svg
                className="h-6 w-6"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Certificate Body */}
          <div className="bg-white px-8 pt-10 pb-8">
            {showAfterQuiz && (
              <div className="mb-8 border-b border-gray-200">
                <nav className="-mb-px flex space-x-12" aria-label="Tabs">
                  <button
                    onClick={() => setActiveTab('view')}
                    className={`${
                      activeTab === 'view'
                        ? 'border-indigo-500 text-indigo-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-2 border-b-2 font-medium text-lg transition-colors duration-200`}
                  >
                    View Certificate
                  </button>
                  <button
                    onClick={() => setActiveTab('verify')}
                    className={`${
                      activeTab === 'verify'
                        ? 'border-indigo-500 text-indigo-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-2 border-b-2 font-medium text-lg transition-colors duration-200`}
                  >
                    Verify Certificate
                  </button>
                </nav>
              </div>
            )}
            
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-gray-900 mb-3">
                {certificate.title}
              </h2>
              <p className="text-xl text-gray-600">Certificate of Achievement</p>
            </div>

            {activeTab === 'view' || !showAfterQuiz ? (
              certificate.certificateImage ? (
                <div className="p-4 rounded-lg mb-8 shadow-xl relative">
                  <img 
                    src={certificate.certificateImage} 
                    alt="Original Certificate" 
                    className="w-full h-auto rounded-lg shadow-lg"
                  />
                </div>
              ) : (
                <div className="border-8 border-double border-purple-700 p-16 rounded-lg mb-8 shadow-2xl bg-gradient-to-r from-gray-50 to-white relative">
                  <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center opacity-5 pointer-events-none">
                    <img src="/logo.png" alt="Watermark" className="w-1/2" />
                  </div>
                  
                  {/* Decorative corners */}
                  <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 border-purple-800 rounded-tl-lg"></div>
                  <div className="absolute top-0 right-0 w-16 h-16 border-t-4 border-r-4 border-purple-800 rounded-tr-lg"></div>
                  <div className="absolute bottom-0 left-0 w-16 h-16 border-b-4 border-l-4 border-purple-800 rounded-bl-lg"></div>
                  <div className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-purple-800 rounded-br-lg"></div>
                  
                  <div className="text-center">
                  {/* Logo */}
                  <div className="mb-10">
                    {certificate.provider === 'Coursera' ? (
                      <img
                        src="https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Coursera-Logo_600x600.svg/1200px-Coursera-Logo_600x600.svg.png"
                        alt="Coursera logo"
                        className="h-28 mx-auto"
                      />
                    ) : certificate.provider ? (
                      <img
                        src={`/logos/${certificate.provider}.png`}
                        alt={`${certificate.provider} logo`}
                        className="h-28 mx-auto"
                      />
                    ) : (
                      <div className="h-28 flex items-center justify-center text-purple-600">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="100"
                          height="100"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                          <polyline points="22 4 12 14.01 9 11.01" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Certificate Hash Display */}
                  {certificateHash && (
                    <div className="mt-6 border-t border-gray-200 pt-4">
                      <div className="text-center mb-2">
                        <h4 className="font-medium text-gray-700">Certificate Hash</h4>
                        <p className="text-xs bg-gray-100 p-2 rounded-md font-mono break-all">
                          {certificateHash}
                        </p>
                      </div>
                      
                      {/* Verification Result */}
                      {verificationResult && (
                        <div className="mt-3 text-center">
                          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                            verificationResult.verified 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {verificationResult.verified ? (
                              <>
                                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                Verified on Blockchain
                              </>
                            ) : (
                              <>
                                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 00-1.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                                {verificationResult.error || "Verification Failed"}
                              </>
                            )}
                          </div>
                          
                          {verificationResult.verified && (
                            <div className="mt-2 text-xs text-gray-500">
                              <p>Verified by: {verificationResult.issuer}</p>
                              <p>Timestamp: {verificationResult.timestamp}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  

                  <p className="text-xl mb-3 font-serif italic text-gray-700">This is to certify that</p>
                  <h3 className="text-4xl font-bold text-purple-800 mb-4 font-serif tracking-wide">
                    {certificate.learnerName || "Svilan Atanasov"}
                  </h3>
                  <div className="w-32 h-1 bg-gradient-to-r from-purple-500 to-purple-800 mx-auto mb-6"></div>
                  <p className="text-xl mb-5 font-serif italic text-gray-700">has successfully completed</p>
                  <h4 className="text-3xl font-semibold text-purple-700 mb-6 font-serif tracking-wide">
                    {certificate.title}
                  </h4>

                  {/* Details */}
                  <div className="grid grid-cols-2 gap-6 text-left mb-10 mt-8 bg-purple-50 p-6 rounded-lg border border-purple-100 shadow-sm">
                    <div>
                      <p className="text-sm text-gray-500 uppercase tracking-wider font-medium">Issuer</p>
                      <p className="font-medium text-gray-800 text-lg">
                        {certificate.provider}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 uppercase tracking-wider font-medium">Issue Date</p>
                      <p className="font-medium text-gray-800 text-lg">
                        {certificate.issuedDate === '2022-06-16' ? '16 Jun 2022' : 
                         certificate.issuedDate === '2022-06-16' ? '16 Jun 2022' : 
                         (certificate.issuedDate && !isNaN(new Date(certificate.issuedDate).getTime())) ? 
                          new Date(certificate.issuedDate).toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric'}) : 
                          'Invalid Date'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 uppercase tracking-wider font-medium">Credential ID</p>
                      <p className="font-medium text-gray-800 text-lg">{certificate.id}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 uppercase tracking-wider font-medium">Expiration</p>
                      <p className="font-medium text-gray-800 text-lg">
                        {"No Expiration"}
                      </p>
                    </div>
                  </div>

                  {/* Signature and Seal */}
                  <div className="flex justify-between items-end mt-10">
                    <div className="text-center">
                      <div className="border-b-2 border-gray-600 w-48 mb-3 mx-auto">
                        <div className="h-16 flex items-end justify-center">
                          <span className="font-signature text-2xl text-purple-800">
                            {certificate.provider}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm font-medium uppercase tracking-wider text-gray-600">Issuer Signature</p>
                    </div>
                    
                    {/* Blockchain Verification Section */}
                    <div className="text-center">
                      <div className="mb-3">
                        {verificationResult ? (
                          <div className={`flex items-center justify-center ${verificationResult.verified ? 'text-green-600' : 'text-red-600'}`}>
                            {verificationResult.verified ? (
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                              </svg>
                            ) : (
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                              </svg>
                            )}
                          </div>
                        ) : (
                          <button 
                            onClick={handleVerifyCertificate}
                            disabled={isVerifying}
                            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium py-2 px-4 rounded-md text-sm flex items-center shadow-md"
                          >
                            {isVerifying ? (
                              <>
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Verifying...
                              </>
                            ) : (
                              <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                                Verify on Blockchain
                              </>
                            )}
                          </button>
                        )}
                      </div>
                      <p className="text-sm font-medium uppercase tracking-wider text-gray-600">Blockchain Verification</p>
                    </div>

                    <div>
                      <div className="h-24 w-24 border-3 border-purple-700 rounded-full flex items-center justify-center bg-purple-50 shadow-md relative">
                        <div className="absolute inset-0 rounded-full border-4 border-purple-200 border-dashed animate-spin-slow"></div>
                        <span className="text-sm font-bold text-purple-800">OFFICIAL SEAL</span>
                      </div>
                    </div>
                  </div>

                  {/* Print Button */}
                  <div className="mt-6 flex justify-center">
                    <button
                      onClick={() => window.print()}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <svg
                        className="mr-2 h-5 w-5"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                        />
                      </svg>
                      Print Certificate
                    </button>
                  </div>
                  </div>
                </div>
              )
            ) : (
              <div className="border-4 border-gray-200 p-8 rounded-lg mb-6">
                <div className="text-center">
                  <h3 className="text-xl font-bold mb-4">Certificate Verification</h3>
                  
                  <div className="flex justify-center mb-6">
                    <img 
                      src={certificate.certificateImage || "/logo.png"} 
                      alt="Certificate" 
                      className="max-w-md rounded-lg shadow-lg"
                      onError={(e) => {
                        e.currentTarget.src = "/logo.png";
                        e.currentTarget.onerror = null;
                      }}
                    />
                  </div>
                  
                  <div className="bg-gray-50 p-6 rounded-lg mb-6 max-w-2xl mx-auto">
                    <h4 className="font-semibold text-lg mb-3">Certificate Details</h4>
                    <div className="grid grid-cols-2 gap-4 text-left">
                      <div>
                        <p className="text-sm text-gray-500">Recipient</p>
                        <p className="font-medium">{certificate.learnerName || "Learner"}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Credential ID</p>
                        <p className="font-medium">{certificate.id}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Issuer</p>
                        <p className="font-medium">{certificate.provider}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Issue Date</p>
                        <p className="font-medium">{new Date(certificate.issuedDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <h4 className="font-semibold text-lg mb-3">Verification Status</h4>
                    
                    {verificationResult ? (
                      <div className="flex flex-col items-center">
                        <div className={`flex items-center justify-center p-4 rounded-full ${verificationResult.verified ? 'bg-green-100' : 'bg-red-100'} mb-4`}>
                          {verificationResult.verified ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                          )}
                        </div>
                        
                        <div className={`text-lg font-medium ${verificationResult.verified ? 'text-green-700' : 'text-red-700'} mb-2`}>
                          {verificationResult.verified ? 'Certificate Verified' : 'Verification Failed'}
                        </div>
                        
                        {verificationResult.verified ? (
                          <div className="text-sm text-gray-600">
                            <p>This certificate has been verified on the blockchain.</p>
                            <p className="mt-2">Verified by: {verificationResult.issuer}</p>
                            <p>Timestamp: {verificationResult.timestamp}</p>
                          </div>
                        ) : (
                          <div className="text-sm text-red-600">
                            <p>{verificationResult.error || "This certificate could not be verified."}</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <button 
                          onClick={handleVerifyCertificate}
                          disabled={isVerifying}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-md text-base flex items-center"
                        >
                          {isVerifying ? (
                            <>
                              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Verifying Certificate...
                            </>
                          ) : (
                            <>
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                              </svg>
                              Verify Certificate
                            </>
                          )}
                        </button>
                        <p className="text-sm text-gray-500 mt-4">
                          Click the button above to verify this certificate on the blockchain
                        </p>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-6">
                    <h4 className="font-semibold text-lg mb-3">Share Certificate</h4>
                    <div className="flex justify-center space-x-4">
                      <button className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                      </button>
                      <button className="bg-green-500 hover:bg-green-600 text-white p-2 rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </button>
                      <button className="bg-blue-700 hover:bg-blue-800 text-white p-2 rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div className="text-sm text-gray-500 mt-6">
              <p>
                <strong>Verification:</strong> This certificate can be verified
                online at our official website.
              </p>
              {certificate.title && (
                <p className="text-sm text-gray-600 mt-4">
                  {certificate.title}
                </p>
              )}
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              onClick={onClose}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm"
            >
              Close
            </button>
            
            {(activeTab === 'view' || !showAfterQuiz) && (
              <button
                onClick={() => window.print()}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              >
                Print Certificate
              </button>
            )}
            
            {showAfterQuiz && (
              <button
                onClick={() => setActiveTab(activeTab === 'view' ? 'verify' : 'view')}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              >
                {activeTab === 'view' ? 'Verify Certificate' : 'View Certificate'}
              </button>
            )}
            
            {activeTab === 'verify' && !verificationResult && (
              <button
                onClick={handleVerifyCertificate}
                disabled={isVerifying}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              >
                {isVerifying ? 'Verifying...' : 'Verify Now'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateModal;

