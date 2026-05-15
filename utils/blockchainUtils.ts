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
  // Create a string representation of the certificate data
  // Include all important fields that should be part of the verification
  const certificateData = JSON.stringify({
    id: certificate.id,
    credential_id: certificate.credential_id,
    recipient_name: certificate.recipient_name,
    recipient_id: certificate.recipient_id,
    title: certificate.title,
    issuer: certificate.issuer,
    provider: certificate.provider,
    issue_date: certificate.issue_date,
    skills: certificate.skills,
    nsqf_level: certificate.nsqf_level,
    timestamp: new Date().toISOString(), // Add timestamp for uniqueness
  });

  // Generate SHA-256 hash
  return CryptoJS.SHA256(certificateData).toString();
};

/**
 * Mock function to store certificate hash on blockchain
 * In a real implementation, this would interact with a blockchain network
 * @param certificateHash - The hash to store
 * @returns Promise with transaction ID
 */
export const storeCertificateOnBlockchain = async (
  certificateHash: string,
  certificateId: string
): Promise<string> => {
  // This is a mock implementation
  // In a real-world scenario, this would interact with a blockchain network
  console.log(`Storing certificate ${certificateId} with hash ${certificateHash} on blockchain`);
  
  // Simulate blockchain transaction delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Return a mock transaction ID
  return `tx_${Math.random().toString(36).substring(2, 15)}`;
};

/**
 * Mock function to verify certificate hash on blockchain
 * In a real implementation, this would check against a blockchain network
 * @param certificateHash - The hash to verify
 * @param certificateId - The certificate ID
 * @returns Promise with verification result
 */
export const verifyCertificateOnBlockchain = async (
  certificateHash: string,
  certificateId: string
): Promise<{ verified: boolean; timestamp?: string; issuer?: string }> => {
  // This is a mock implementation
  // In a real-world scenario, this would check the hash against the blockchain
  console.log(`Verifying certificate ${certificateId} with hash ${certificateHash}`);
  
  // Simulate blockchain verification delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // For demo purposes, we'll consider all certificates valid
  // In a real implementation, this would check if the hash exists on the blockchain
  return {
    verified: true,
    timestamp: new Date().toISOString(),
    issuer: 'NCVET Blockchain Network'
  };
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
    // Generate hash
    const hash = generateCertificateHash(certificate);
    
    // Store on blockchain
    const transactionId = await storeCertificateOnBlockchain(hash, certificate.credential_id);
    
    return {
      verified: true,
      transactionId,
      timestamp: new Date().toISOString(),
      issuer: 'NCVET Blockchain Network'
    };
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
    // Generate hash from current certificate data
    const hash = generateCertificateHash(certificate);
    
    // Verify on blockchain
    const result = await verifyCertificateOnBlockchain(hash, certificate.credential_id);
    
    return {
      verified: result.verified,
      timestamp: result.timestamp,
      issuer: result.issuer
    };
  } catch (error) {
    console.error('Error verifying certificate:', error);
    return {
      verified: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};