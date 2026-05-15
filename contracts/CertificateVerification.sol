// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title CertificateVerification
 * @dev Smart contract for verifying educational certificates on the blockchain
 */
contract CertificateVerification {
    address public owner;
    
    // Structure to store certificate data
    struct Certificate {
        string certificateHash;
        address issuer;
        uint256 timestamp;
        bool isValid;
    }
    
    // Mapping from certificate hash to Certificate struct
    mapping(string => Certificate) public certificates;
    
    // Events
    event CertificateIssued(string certificateHash, address issuer, uint256 timestamp);
    event CertificateRevoked(string certificateHash, address issuer, uint256 timestamp);
    
    // Constructor
    constructor() {
        owner = msg.sender;
    }
    
    // Modifier to restrict functions to contract owner
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }
    
    // Modifier to restrict functions to authorized issuers
    modifier onlyIssuer(string memory certificateHash) {
        require(
            msg.sender == certificates[certificateHash].issuer || msg.sender == owner,
            "Only the issuer or owner can modify this certificate"
        );
        _;
    }
    
    /**
     * @dev Issue a new certificate
     * @param certificateHash The hash of the certificate data
     */
    function issueCertificate(string memory certificateHash) public {
        require(bytes(certificates[certificateHash].certificateHash).length == 0, "Certificate already exists");
        
        certificates[certificateHash] = Certificate({
            certificateHash: certificateHash,
            issuer: msg.sender,
            timestamp: block.timestamp,
            isValid: true
        });
        
        emit CertificateIssued(certificateHash, msg.sender, block.timestamp);
    }
    
    /**
     * @dev Revoke an existing certificate
     * @param certificateHash The hash of the certificate to revoke
     */
    function revokeCertificate(string memory certificateHash) public onlyIssuer(certificateHash) {
        require(certificates[certificateHash].isValid, "Certificate is already invalid or doesn't exist");
        
        certificates[certificateHash].isValid = false;
        
        emit CertificateRevoked(certificateHash, msg.sender, block.timestamp);
    }
    
    /**
     * @dev Verify if a certificate is valid
     * @param certificateHash The hash of the certificate to verify
     * @return isValid Whether the certificate is valid
     * @return issuer The address of the certificate issuer
     * @return timestamp The timestamp when the certificate was issued
     */
    function verifyCertificate(string memory certificateHash) public view returns (bool isValid, address issuer, uint256 timestamp) {
        Certificate memory cert = certificates[certificateHash];
        
        // Check if certificate exists
        if (bytes(cert.certificateHash).length == 0) {
            return (false, address(0), 0);
        }
        
        return (cert.isValid, cert.issuer, cert.timestamp);
    }
    
    /**
     * @dev Transfer ownership of the contract
     * @param newOwner The address of the new owner
     */
    function transferOwnership(address newOwner) public onlyOwner {
        require(newOwner != address(0), "New owner cannot be the zero address");
        owner = newOwner;
    }
}