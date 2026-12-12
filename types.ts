export enum UserType {
  Learner = 'learner',
  Pharmacist = 'pharmacist',   // renamed from 'employer' — dispenses medicines per prescription
  Employer = 'pharmacist',     // legacy compatibility for Sidebar
  Admin = 'admin',
  Client = 'client',       // patient
  Doctor = 'doctor',
}

export type CredentialStatus = 'Verified' | 'Pending' | 'Rejected' | 'Approved';

export interface Credential {
  id: string;
  title: string;
  provider: string;
  nsqfLevel: number | null;
  status: CredentialStatus;
  issuedDate: string;
  learnerId?: string;
  learnerName?: string;
  certificateImage?: string;
  verified?: boolean;
  dateAdded?: string;
  viewable?: boolean;
  blockchain_hash?: string;
  blockchain_verified?: boolean;
  blockchain_timestamp?: string;
}

export interface CertificateDetail {
  id: string;
  title: string;
  provider: string;
  verified: boolean;
  completion_date: string;
  description: string;
}

export interface Skill {
  id: string;
  name: string;
  nsqf: number;
  status: string;
  description: string;
  certificates: CertificateDetail[];
}

export interface Category {
  id: string;
  name: string;
  avg_nsqf: number;
  completion_pct: number;
  skills: Skill[];
}

export interface Gap {
  skill: string;
  current_nsqf: number;
  target_nsqf: number;
  suggestion: string;
}

export interface LearnerProfile {
  id: string;
  name: string;
  email: string;
  password?: string;
  target_role: string;
  average_nsqf: number;
  target_nsqf: number;
  categories: Category[];
  gaps: Gap[];
  nsqfLevel?: number;
  credentials?: Credential[];
}

export interface PharmacistProfile {
  id: string;
  name?: string;               // optional for dummy employers compatibility
  email: string;
  password?: string;
  pharmacy_name?: string;    // name of pharmacy / hospital pharmacy dept
  license_no?: string;       // pharmacist license number
  hospital?: string;         // affiliated hospital
  companyName?: string;      // legacy companyName support
}

// Keep EmployerProfile as alias for backward compat (some components may reference it)
export type EmployerProfile = PharmacistProfile;

export interface AdminProfile {
  id: string;
  name: string;
  email: string;
  password?: string;
}

// ─── Medical / Health Profiles ────────────────────────────────────────────────
export interface ClientProfile {
  id: string;
  name: string;
  email: string;
  password?: string;
  age?: number;
  gender?: string;
  blood_group?: string;
  phone?: string;
  address?: string;
  created_at?: string;
}

export interface DoctorProfile {
  id: string;
  name: string;
  email: string;
  password?: string;
  specialization?: string;
  license_no?: string;
  hospital?: string;
  created_at?: string;
}

export type SeverityLevel = 'Mild' | 'Moderate' | 'Severe' | 'Critical';

export interface MedicalIssue {
  id: string;
  client_id: string;
  client_name?: string;
  symptom: string;
  icd_code: string;
  icd_name: string;
  icd_description?: string;
  icd_chapter?: string;
  severity: SeverityLevel;
  notes?: string;
  added_by: string;        // 'self' or doctor_id
  added_by_name?: string;  // doctor name if added by doctor
  added_at: string;
}

// ─── Prescription ─────────────────────────────────────────────────────────────
// Created by Doctor, fulfilled by Pharmacist
export interface Prescription {
  id: string;
  patient_id: string;
  patient_name?: string;
  doctor_id: string;
  doctor_name?: string;
  icd_code: string;
  icd_name: string;
  tm2_code?: string;         // AYUSH/TM2 code if traditional medicine
  medicines: PrescriptionItem[];
  notes?: string;
  status: 'pending' | 'dispensed' | 'cancelled';
  created_at: string;
  dispensed_at?: string;
}

export interface PrescriptionItem {
  medicine_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes?: string;
}

export interface SymptomIcdMatch {
  icd_code: string;
  icd_name: string;
  icd_description: string;
  icd_chapter: string;
  confidence: 'exact' | 'high' | 'medium' | 'low';
  keywords: string[];
}
