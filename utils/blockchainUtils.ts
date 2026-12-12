import { API_BASE as _API_BASE } from './apiBase';
import CryptoJS from 'crypto-js';

/**
 * Blockchain utility functions for certificate hashing and verification
 */

/**
 * Generate a hash for a certificate
 * @param certificate - The certificate object to hash
 * @returns The hash string
 */
export const generateCertificateHash = (certificate: any): string => {
  const certificateData = JSON.stringify({
    id: certificate.id,
    credential_id: certificate.credential_id || certificate.certificateId,
    recipient_name: certificate.recipient_name,
    recipient_id: certificate.recipient_id,
    title: certificate.title,
    issuer: certificate.issuer,
    provider: certificate.provider,
    issue_date: certificate.issue_date || certificate.issuedDate,
    skills: certificate.skills,
    nsqf_level: certificate.nsqf_level || certificate.nsqfLevel,
  });

  return CryptoJS.SHA256(certificateData).toString();
};

/**
 * Interface for blockchain verification result
 */
export interface BlockchainVerificationResult {
  verified: boolean;
  transactionId?: string;
  timestamp?: string;
  issuer?: string;
  error?: string;
}

/**
 * Complete process to hash and store a certificate on blockchain
 * @param certificate - The certificate to process
 * @returns Promise with the result
 */
export const processCertificateForBlockchain = async (
  certificate: any
): Promise<BlockchainVerificationResult> => {
  try {
    const res = await fetch(_API_BASE + '/api/blockchain/verify-certificate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ certificate }),
    });
    const data = await res.json();
    if (res.ok && data.found) {
      return {
        verified: data.blockchainVerified,
        transactionId: data.blockHash,
        timestamp: data.timestamp,
        issuer: 'UpCred-X Trust Ledger'
      };
    } else {
      throw new Error(data.error || 'Failed to verify certificate.');
    }
  } catch (error) {
    console.error('Error processing certificate for blockchain:', error);
    return {
      verified: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

/**
 * Verify a certificate using its hash
 * @param certificate - The certificate to verify
 * @returns Promise with verification result
 */
export const verifyCertificate = async (
  certificate: any
): Promise<BlockchainVerificationResult> => {
  try {
    const res = await fetch(_API_BASE + '/api/blockchain/verify-certificate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ certificate }),
    });
    const data = await res.json();
    if (res.ok && data.found) {
      return {
        verified: data.blockchainVerified,
        transactionId: data.blockHash,
        timestamp: data.timestamp,
        issuer: 'UpCred-X Trust Ledger'
      };
    } else {
      throw new Error(data.error || 'Failed to verify certificate.');
    }
  } catch (error) {
    console.error('Error verifying certificate:', error);
    return {
      verified: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

/**
 * Verify a prescription using the blockchain trust ledger
 * @param prescriptionId - The prescription ID to verify
 */
export const verifyPrescriptionOnBlockchain = async (
  prescriptionId: string
): Promise<any> => {
  try {
    const res = await fetch(`\${_API_BASE}/api/blockchain/verify-prescription/${prescriptionId}`);
    const data = await res.json();
    return data;
  } catch (error) {
    console.error('Error verifying prescription on blockchain:', error);
    return {
      found: false,
      blockchainVerified: false,
      error: error instanceof Error ? error.message : 'Network error'
    };
  }
};