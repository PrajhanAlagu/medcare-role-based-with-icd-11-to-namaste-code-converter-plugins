require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const DB_PATH = path.join(__dirname, 'skillstack.db');
const db = new Database(DB_PATH);
const JWT_SECRET = process.env.JWT_SECRET || 'skillstack_super_secret_jwt_key_2025';

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ─── Schema Setup ─────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    password      TEXT NOT NULL,
    user_type     TEXT NOT NULL,
    company_name  TEXT,
    target_role   TEXT DEFAULT 'Professional',
    specialization TEXT,
    license_no    TEXT,
    hospital      TEXT,
    age           INTEGER,
    gender        TEXT,
    blood_group   TEXT,
    phone         TEXT,
    address       TEXT,
    created_at    TEXT DEFAULT (datetime('now')),
    updated_at    TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS client_medical_issues (
    id              TEXT PRIMARY KEY,
    client_id       TEXT NOT NULL,
    symptom         TEXT NOT NULL,
    icd_code        TEXT NOT NULL,
    icd_name        TEXT NOT NULL,
    icd_description TEXT,
    icd_chapter     TEXT,
    severity        TEXT DEFAULT 'Mild',
    notes           TEXT,
    added_by        TEXT DEFAULT 'self',
    added_by_name   TEXT,
    added_at        TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (client_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id         TEXT PRIMARY KEY,
    name       TEXT NOT NULL,
    email      TEXT NOT NULL,
    subject    TEXT,
    message    TEXT NOT NULL,
    is_read    INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS prescriptions (
    id              TEXT PRIMARY KEY,
    patient_id      TEXT NOT NULL,
    doctor_id       TEXT NOT NULL,
    doctor_name     TEXT,
    icd_code        TEXT NOT NULL,
    icd_name        TEXT NOT NULL,
    tm2_code        TEXT,
    diagnosis_notes TEXT,
    total_cost      REAL DEFAULT 0,
    status          TEXT DEFAULT 'pending',
    paid            INTEGER DEFAULT 0,
    paid_at         TEXT,
    dispensed_at    TEXT,
    created_at      TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (patient_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS prescription_items (
    id              TEXT PRIMARY KEY,
    prescription_id TEXT NOT NULL,
    medicine_name   TEXT NOT NULL,
    dosage          TEXT NOT NULL,
    frequency       TEXT NOT NULL,
    duration        TEXT NOT NULL,
    unit_cost       REAL DEFAULT 0,
    notes           TEXT,
    FOREIGN KEY (prescription_id) REFERENCES prescriptions(id)
  );

  CREATE TABLE IF NOT EXISTS medical_codes (
    id          TEXT PRIMARY KEY,
    code        TEXT NOT NULL,
    name        TEXT NOT NULL,
    system      TEXT NOT NULL,
    category    TEXT NOT NULL,
    description TEXT,
    icd_equivalent TEXT,
    symptoms    TEXT,
    source_url  TEXT,
    created_at  TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS consultations (
    id              TEXT PRIMARY KEY,
    client_id       TEXT NOT NULL,
    client_name     TEXT NOT NULL,
    doctor_id       TEXT NOT NULL,
    medical_system  TEXT NOT NULL,
    message         TEXT,
    status          TEXT DEFAULT 'pending',
    responded_at    TEXT,
    created_at      TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (client_id) REFERENCES users(id),
    FOREIGN KEY (doctor_id) REFERENCES users(id)
  );
`);

// ── Run column migrations (safe: fails silently if column already exists) ──
const migrations = [
  'ALTER TABLE users ADD COLUMN specialization TEXT',
  'ALTER TABLE users ADD COLUMN license_no TEXT',
  'ALTER TABLE users ADD COLUMN hospital TEXT',
  'ALTER TABLE users ADD COLUMN age INTEGER',
  'ALTER TABLE users ADD COLUMN gender TEXT',
  'ALTER TABLE users ADD COLUMN blood_group TEXT',
  'ALTER TABLE users ADD COLUMN phone TEXT',
  'ALTER TABLE users ADD COLUMN address TEXT',
];
for (const m of migrations) {
  try { db.exec(m); } catch (_) { /* column already exists */ }
}

// ─── Seed Medical Codes (ICD-11 + AYUSH NAMASTE) ────────────────────────────
const MEDICAL_CODE_SEEDS = [
  // ── ICD-11 codes ──────────────────────────────────────────────────────────
  { id: 'icd-MG26', code: 'MG26', name: 'Fever, unspecified', system: 'ICD-11', category: 'General Symptoms', description: 'Abnormal body temperature elevation above normal range (>37.5°C).', icd_equivalent: null, symptoms: 'fever,high temperature,pyrexia', source_url: 'https://icd.who.int/browse/2025-01/mms/en#409780982' },
  { id: 'icd-MG30', code: 'MG30', name: 'Headache, unspecified', system: 'ICD-11', category: 'Neurological', description: 'Pain in the head, often presenting as throbbing, pressure, or constant ache.', icd_equivalent: null, symptoms: 'headache,head pain,migraine', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-8A80', code: '8A80', name: 'Migraine', system: 'ICD-11', category: 'Neurological', description: 'Recurrent headache disorder with moderate to severe throbbing pain, often with nausea and sensitivity to light.', icd_equivalent: null, symptoms: 'migraine,aura,visual disturbance', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-MB48', code: 'MB48', name: 'Dizziness and giddiness', system: 'ICD-11', category: 'Neurological', description: 'Sensation of whirling or loss of balance with or without rotational sensation.', icd_equivalent: null, symptoms: 'dizziness,vertigo,lightheaded', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-8A61', code: '8A61', name: 'Epilepsy, unspecified', system: 'ICD-11', category: 'Neurological', description: 'Recurrent unprovoked seizures due to abnormal brain electrical activity.', icd_equivalent: null, symptoms: 'seizure,epilepsy,convulsion,fits', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-8B20', code: '8B20', name: 'Stroke', system: 'ICD-11', category: 'Neurological', description: 'Sudden disruption of blood supply to part of the brain causing neurological deficits.', icd_equivalent: null, symptoms: 'stroke,cva,brain attack,paralysis', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-8A00', code: '8A00', name: 'Parkinson disease', system: 'ICD-11', category: 'Neurological', description: 'Progressive neurodegenerative disorder causing tremor, rigidity, and bradykinesia.', icd_equivalent: null, symptoms: 'parkinson,tremor,rigidity,bradykinesia', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-8A20', code: '8A20', name: 'Alzheimer disease', system: 'ICD-11', category: 'Neurological', description: 'Most common form of dementia with progressive decline in memory and cognitive function.', icd_equivalent: null, symptoms: 'alzheimer,dementia,memory loss,forgetfulness', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-8A40', code: '8A40', name: 'Multiple sclerosis', system: 'ICD-11', category: 'Neurological', description: 'Chronic autoimmune demyelinating disease of the CNS.', icd_equivalent: null, symptoms: 'multiple sclerosis,ms disease,demyelinating', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-8C10', code: '8C10', name: 'Carpal tunnel syndrome', system: 'ICD-11', category: 'Neurological', description: 'Compression of the median nerve at the wrist causing numbness and tingling in the hand.', icd_equivalent: null, symptoms: 'carpal tunnel,wrist numbness,median nerve', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-MD11', code: 'MD11', name: 'Cough', system: 'ICD-11', category: 'Respiratory', description: 'Sudden expulsion of air from the lungs, commonly caused by irritation of the airways.', icd_equivalent: null, symptoms: 'cough,coughing,dry cough,wet cough', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-CA23', code: 'CA23', name: 'Asthma, unspecified', system: 'ICD-11', category: 'Respiratory', description: 'Chronic inflammatory disease of the airways characterised by episodic wheezing and breathlessness.', icd_equivalent: null, symptoms: 'asthma,wheezing,breathlessness,bronchospasm', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-CA22', code: 'CA22', name: 'Chronic obstructive pulmonary disease', system: 'ICD-11', category: 'Respiratory', description: 'Chronic inflammatory lung disease causing obstructed airflow.', icd_equivalent: null, symptoms: 'copd,emphysema,chronic bronchitis', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-CA05', code: 'CA05', name: 'Acute nasopharyngitis (Common cold)', system: 'ICD-11', category: 'Respiratory', description: 'Viral infection of the upper respiratory tract.', icd_equivalent: null, symptoms: 'cold,runny nose,nasal congestion,sneezing', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-CA40', code: 'CA40', name: 'Pneumonia, unspecified', system: 'ICD-11', category: 'Respiratory', description: 'Infection of the lung tissue with inflammation of the alveoli.', icd_equivalent: null, symptoms: 'pneumonia,chest infection,lung infection', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-CA09', code: 'CA09', name: 'Acute sinusitis, unspecified', system: 'ICD-11', category: 'Respiratory', description: 'Inflammation of sinuses caused by infection, allergy, or autoimmune issues.', icd_equivalent: null, symptoms: 'sinusitis,sinus infection,sinus congestion', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-1E31', code: '1E31', name: 'Influenza', system: 'ICD-11', category: 'Infectious Diseases', description: 'Acute viral respiratory infection with fever, muscle aches, headache and fatigue.', icd_equivalent: null, symptoms: 'flu,influenza,flu-like,body ache fever', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-1F40', code: '1F40', name: 'Malaria, unspecified', system: 'ICD-11', category: 'Infectious Diseases', description: 'Parasitic disease transmitted by Anopheles mosquitoes.', icd_equivalent: null, symptoms: 'malaria,malarial fever', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-1D20', code: '1D20', name: 'Dengue fever', system: 'ICD-11', category: 'Infectious Diseases', description: 'Mosquito-borne viral infection causing high fever, severe headache, and joint pain.', icd_equivalent: null, symptoms: 'dengue,dengue fever,breakbone fever', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-1A07', code: '1A07', name: 'Typhoid fever', system: 'ICD-11', category: 'Infectious Diseases', description: 'Systemic infection caused by Salmonella Typhi.', icd_equivalent: null, symptoms: 'typhoid,typhoid fever,enteric fever', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-1B10', code: '1B10', name: 'Pulmonary tuberculosis', system: 'ICD-11', category: 'Infectious Diseases', description: 'Infectious disease caused by Mycobacterium tuberculosis, primarily affecting the lungs.', icd_equivalent: null, symptoms: 'tuberculosis,tb,pulmonary tb,phthisis', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-1C62', code: '1C62', name: 'HIV disease', system: 'ICD-11', category: 'Infectious Diseases', description: 'Infection by the Human Immunodeficiency Virus causing progressive immune deficiency.', icd_equivalent: null, symptoms: 'hiv,aids,hiv positive', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-RA01', code: 'RA01', name: 'COVID-19', system: 'ICD-11', category: 'Infectious Diseases', description: 'Infectious disease caused by SARS-CoV-2 virus with respiratory and systemic manifestations.', icd_equivalent: null, symptoms: 'covid,covid-19,coronavirus,sars-cov-2', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-1E90', code: '1E90', name: 'Varicella (Chickenpox)', system: 'ICD-11', category: 'Infectious Diseases', description: 'Highly contagious viral disease caused by Varicella-Zoster virus with blister-like rash.', icd_equivalent: null, symptoms: 'chickenpox,varicella,chicken pox', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-1F03', code: '1F03', name: 'Measles', system: 'ICD-11', category: 'Infectious Diseases', description: 'Highly contagious viral infection causing fever, rash, and respiratory symptoms.', icd_equivalent: null, symptoms: 'measles,rubeola', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-1A00', code: '1A00', name: 'Cholera', system: 'ICD-11', category: 'Infectious Diseases', description: 'Acute diarrhoeal infection caused by Vibrio cholerae leading to severe dehydration.', icd_equivalent: null, symptoms: 'cholera,rice water stool', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-BA00', code: 'BA00', name: 'Essential hypertension', system: 'ICD-11', category: 'Cardiovascular', description: 'Persistently elevated arterial blood pressure (≥140/90 mmHg) with no identifiable cause.', icd_equivalent: null, symptoms: 'hypertension,high blood pressure,elevated bp', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-BA80', code: 'BA80', name: 'Acute myocardial infarction', system: 'ICD-11', category: 'Cardiovascular', description: 'Blockage of blood supply to part of the heart muscle, causing tissue death.', icd_equivalent: null, symptoms: 'heart attack,myocardial infarction,cardiac arrest', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-BD10', code: 'BD10', name: 'Heart failure, unspecified', system: 'ICD-11', category: 'Cardiovascular', description: "The heart's inability to pump sufficient blood to meet the body's needs.", icd_equivalent: null, symptoms: 'heart failure,cardiac failure,congestive heart failure,chf', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-BC81', code: 'BC81', name: 'Atrial fibrillation', system: 'ICD-11', category: 'Cardiovascular', description: 'Irregular and rapid heart rhythm with disorganised electrical signals in the atria.', icd_equivalent: null, symptoms: 'atrial fibrillation,af,afib,irregular heartbeat', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-BD70', code: 'BD70', name: 'Varicose veins of lower extremities', system: 'ICD-11', category: 'Cardiovascular', description: 'Enlarged, twisted veins predominantly in the legs and feet.', icd_equivalent: null, symptoms: 'varicose veins,leg veins swollen,spider veins', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-5A10', code: '5A10', name: 'Type 2 diabetes mellitus', system: 'ICD-11', category: 'Endocrine & Metabolic', description: 'Metabolic disorder characterised by high blood sugar, insulin resistance and relative lack of insulin.', icd_equivalent: null, symptoms: 'diabetes,high blood sugar,excessive thirst,polyuria', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-5A00', code: '5A00', name: 'Thyroid / Type 1 diabetes', system: 'ICD-11', category: 'Endocrine & Metabolic', description: 'Type 1 diabetes mellitus and thyroid disorders.', icd_equivalent: null, symptoms: 'thyroid,hypothyroid,hyperthyroid,goitre', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-5B80', code: '5B80', name: 'Obesity, unspecified', system: 'ICD-11', category: 'Endocrine & Metabolic', description: 'Excessive body fat accumulation (BMI ≥30) that may impair health.', icd_equivalent: null, symptoms: 'obesity,overweight,obese,high bmi', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-5C80', code: '5C80', name: 'Hyperlipidaemia, unspecified', system: 'ICD-11', category: 'Endocrine & Metabolic', description: 'Elevated levels of lipids (cholesterol, triglycerides) in the bloodstream.', icd_equivalent: null, symptoms: 'high cholesterol,hyperlipidaemia,dyslipidaemia', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-5B57', code: '5B57', name: 'Vitamin D deficiency', system: 'ICD-11', category: 'Endocrine & Metabolic', description: 'Inadequate levels of vitamin D leading to bone pain and muscle weakness.', icd_equivalent: null, symptoms: 'vitamin d deficiency,rickets,osteomalacia', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-FA25', code: 'FA25', name: 'Gout', system: 'ICD-11', category: 'Musculoskeletal', description: 'Inflammatory arthritis caused by deposition of uric acid crystals in joints.', icd_equivalent: null, symptoms: 'gout,uric acid,hyperuricaemia,gouty arthritis', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-FA01', code: 'FA01', name: 'Arthralgia (Joint pain)', system: 'ICD-11', category: 'Musculoskeletal', description: 'Pain in one or more joints without confirmed inflammatory disease.', icd_equivalent: null, symptoms: 'joint pain,arthritis,knee pain,hip pain,arthralgia', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-FA20', code: 'FA20', name: 'Rheumatoid arthritis', system: 'ICD-11', category: 'Musculoskeletal', description: 'Autoimmune inflammatory joint disease causing symmetrical synovitis.', icd_equivalent: null, symptoms: 'rheumatoid arthritis,joint swelling,morning stiffness', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-ME84', code: 'ME84', name: 'Back pain, unspecified', system: 'ICD-11', category: 'Musculoskeletal', description: 'Pain in the lumbar, thoracic or cervical region of the spine.', icd_equivalent: null, symptoms: 'back pain,lower back pain,backache,lumbago', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-FA71', code: 'FA71', name: 'Cervicalgia (Neck pain)', system: 'ICD-11', category: 'Musculoskeletal', description: 'Pain in the neck region often caused by muscle strain or disc disease.', icd_equivalent: null, symptoms: 'neck pain,cervical pain,cervical spondylosis,stiff neck', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-FB83', code: 'FB83', name: 'Osteoporosis, unspecified', system: 'ICD-11', category: 'Musculoskeletal', description: 'Reduced bone density leading to increased fracture risk.', icd_equivalent: null, symptoms: 'osteoporosis,brittle bones,bone density low', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-FA84', code: 'FA84', name: 'Lumbosacral radiculopathy (Sciatica)', system: 'ICD-11', category: 'Musculoskeletal', description: 'Pain radiating along the sciatic nerve pathway from lower back to leg.', icd_equivalent: null, symptoms: 'sciatica,sciatic nerve pain,radiculopathy,disc prolapse', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-3A00', code: '3A00', name: 'Anaemia, unspecified', system: 'ICD-11', category: 'Blood Disorders', description: 'Deficiency of red blood cells or haemoglobin causing tissue hypoxia.', icd_equivalent: null, symptoms: 'anaemia,anemia,low haemoglobin,pallor,pale', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-3A80', code: '3A80', name: 'Iron deficiency anaemia', system: 'ICD-11', category: 'Blood Disorders', description: 'Anaemia caused by insufficient iron for haemoglobin synthesis.', icd_equivalent: null, symptoms: 'iron deficiency,low iron,ferritin low', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-3A51', code: '3A51', name: 'Sickle cell disease', system: 'ICD-11', category: 'Blood Disorders', description: 'Inherited blood disorder with abnormal haemoglobin causing vaso-occlusive crises.', icd_equivalent: null, symptoms: 'sickle cell,sickle cell anaemia', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-3A50', code: '3A50', name: 'Thalassaemia', system: 'ICD-11', category: 'Blood Disorders', description: 'Inherited blood disorder with reduced or absent haemoglobin production.', icd_equivalent: null, symptoms: 'thalassaemia,thalassemia,beta thalassaemia', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-2B30', code: '2B30', name: 'Leukaemia, unspecified', system: 'ICD-11', category: 'Neoplasms', description: 'Cancer of the blood-forming tissues, affecting white blood cells.', icd_equivalent: null, symptoms: 'leukaemia,leukemia,blood cancer,lymphoma,myeloma', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-2C60', code: '2C60', name: 'Malignant neoplasm of breast', system: 'ICD-11', category: 'Neoplasms', description: 'Cancer arising in the breast tissue, most common cancer in women.', icd_equivalent: null, symptoms: 'breast cancer,breast tumour,breast lump', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-2C25', code: '2C25', name: 'Malignant neoplasm of lung', system: 'ICD-11', category: 'Neoplasms', description: 'Cancer of the lung or bronchus.', icd_equivalent: null, symptoms: 'lung cancer,lung tumour,bronchogenic carcinoma', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-2C76', code: '2C76', name: 'Malignant neoplasm of cervix uteri', system: 'ICD-11', category: 'Neoplasms', description: 'Cancer of the uterine cervix, commonly associated with HPV infection.', icd_equivalent: null, symptoms: 'cervical cancer,cervix cancer', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-6A70', code: '6A70', name: 'Single episode depressive disorder', system: 'ICD-11', category: 'Mental Health', description: 'Persistent low mood, loss of interest and pleasure, reduced energy lasting ≥2 weeks.', icd_equivalent: null, symptoms: 'depression,depressed,sadness,low mood,hopelessness', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-6B00', code: '6B00', name: 'Generalised anxiety disorder', system: 'ICD-11', category: 'Mental Health', description: 'Persistent excessive worry about various everyday matters.', icd_equivalent: null, symptoms: 'anxiety,anxious,worry,panic attack,nervousness', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-6A60', code: '6A60', name: 'Bipolar type I disorder', system: 'ICD-11', category: 'Mental Health', description: 'Mood disorder characterised by alternating manic and depressive episodes.', icd_equivalent: null, symptoms: 'bipolar,bipolar disorder,manic depression,mania', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-6A20', code: '6A20', name: 'Schizophrenia', system: 'ICD-11', category: 'Mental Health', description: 'Severe mental disorder with persistent psychosis, hallucinations, and disorganised thinking.', icd_equivalent: null, symptoms: 'schizophrenia,psychosis,hallucination,delusion', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-6B40', code: '6B40', name: 'Post-traumatic stress disorder', system: 'ICD-11', category: 'Mental Health', description: 'Trauma-related disorder with flashbacks, hyperarousal, and avoidance after a traumatic event.', icd_equivalent: null, symptoms: 'ptsd,post traumatic,flashback,trauma reaction', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-6B20', code: '6B20', name: 'Obsessive-compulsive disorder', system: 'ICD-11', category: 'Mental Health', description: 'Disorder with recurring unwanted thoughts and repetitive behaviours.', icd_equivalent: null, symptoms: 'ocd,obsessive compulsive,compulsion,obsession', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-6A02', code: '6A02', name: 'Autism spectrum disorder', system: 'ICD-11', category: 'Mental Health', description: 'Neurodevelopmental condition with impaired social communication.', icd_equivalent: null, symptoms: 'autism,autism spectrum,asd,autistic', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-6A05', code: '6A05', name: 'Attention deficit hyperactivity disorder', system: 'ICD-11', category: 'Mental Health', description: 'Neurodevelopmental disorder characterised by inattention, hyperactivity, and impulsivity.', icd_equivalent: null, symptoms: 'adhd,attention deficit,hyperactivity', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-7A00', code: '7A00', name: 'Chronic insomnia', system: 'ICD-11', category: 'Sleep Disorders', description: 'Persistent difficulty initiating or maintaining sleep occurring ≥3 nights/week for ≥3 months.', icd_equivalent: null, symptoms: 'insomnia,sleep problem,cant sleep,sleeplessness', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-7A40', code: '7A40', name: 'Obstructive sleep apnoea', system: 'ICD-11', category: 'Sleep Disorders', description: 'Repeated episodes of upper airway collapse during sleep causing oxygen desaturation.', icd_equivalent: null, symptoms: 'sleep apnoea,sleep apnea,snoring,breathing stops sleep', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-DA91', code: 'DA91', name: 'Diarrhoea, unspecified', system: 'ICD-11', category: 'Digestive', description: 'Frequent passage of loose, watery stools (≥3 times/day).', icd_equivalent: null, symptoms: 'diarrhoea,diarrhea,loose stools,loose motions', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-DA30', code: 'DA30', name: 'Constipation, unspecified', system: 'ICD-11', category: 'Digestive', description: 'Infrequent bowel movements or difficult defecation with hard dry stools.', icd_equivalent: null, symptoms: 'constipation,constipated,difficulty passing stool,hard stool', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-DA40', code: 'DA40', name: 'Gastro-oesophageal reflux disease', system: 'ICD-11', category: 'Digestive', description: 'Reflux of stomach acid into the oesophagus causing burning sensation.', icd_equivalent: null, symptoms: 'heartburn,acid reflux,gerd,indigestion,acidity', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-DA62', code: 'DA62', name: 'Peptic ulcer disease', system: 'ICD-11', category: 'Digestive', description: 'Open sores that develop on the inner lining of the stomach or duodenum.', icd_equivalent: null, symptoms: 'peptic ulcer,stomach ulcer,duodenal ulcer,gastric ulcer', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-DA93', code: 'DA93', name: 'Irritable bowel syndrome', system: 'ICD-11', category: 'Digestive', description: 'Functional GI disorder with abdominal pain, bloating, and altered bowel habits.', icd_equivalent: null, symptoms: 'ibs,irritable bowel syndrome,spastic colon', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-DA90', code: 'DA90', name: 'Crohn disease', system: 'ICD-11', category: 'Digestive', description: 'Chronic inflammatory bowel disease affecting any part of the GI tract.', icd_equivalent: null, symptoms: 'crohns disease,inflammatory bowel disease,ibd', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-DB64', code: 'DB64', name: 'Haemorrhoids', system: 'ICD-11', category: 'Digestive', description: 'Swollen veins in the rectum or anus.', icd_equivalent: null, symptoms: 'haemorrhoids,hemorrhoids,piles,rectal bleeding', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-DC10', code: 'DC10', name: 'Cholecystolithiasis (Gallstones)', system: 'ICD-11', category: 'Digestive', description: 'Formation of stones in the gallbladder, potentially causing biliary colic.', icd_equivalent: null, symptoms: 'gallstones,cholelithiasis,gall stones', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-DB93', code: 'DB93', name: 'Cirrhosis of liver, unspecified', system: 'ICD-11', category: 'Digestive', description: 'Chronic scarring and damage to the liver.', icd_equivalent: null, symptoms: 'cirrhosis,liver cirrhosis,liver damage,fatty liver', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-ME05', code: 'ME05', name: 'Jaundice, unspecified', system: 'ICD-11', category: 'Digestive', description: 'Yellowing of the skin and whites of the eyes due to elevated bilirubin levels.', icd_equivalent: null, symptoms: 'jaundice,yellow skin,yellow eyes,icterus', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-GC13', code: 'GC13', name: 'Dysuria (Painful urination)', system: 'ICD-11', category: 'Urogenital', description: 'Pain, discomfort or burning sensation during urination, commonly caused by UTI.', icd_equivalent: null, symptoms: 'dysuria,painful urination,burning urination,uti', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-GB70', code: 'GB70', name: 'Calculus of kidney', system: 'ICD-11', category: 'Urogenital', description: 'Hard deposits (stones) formed inside the kidneys from minerals and salts.', icd_equivalent: null, symptoms: 'kidney stone,renal calculi,nephrolithiasis', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-GB61', code: 'GB61', name: 'Chronic kidney disease', system: 'ICD-11', category: 'Urogenital', description: 'Progressive loss of kidney function over months or years.', icd_equivalent: null, symptoms: 'chronic kidney disease,ckd,kidney failure,renal failure', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-GA34', code: 'GA34', name: 'Dysmenorrhoea', system: 'ICD-11', category: 'Reproductive & Gynecological', description: 'Painful menstrual cramps, either primary or secondary.', icd_equivalent: null, symptoms: 'dysmenorrhoea,painful periods,period pain,period cramps', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-GA31', code: 'GA31', name: 'Polycystic ovarian syndrome', system: 'ICD-11', category: 'Reproductive & Gynecological', description: 'Hormonal disorder with enlarged ovaries containing small cysts.', icd_equivalent: null, symptoms: 'pcos,polycystic ovary,polycystic ovarian syndrome', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-GA10', code: 'GA10', name: 'Endometriosis', system: 'ICD-11', category: 'Reproductive & Gynecological', description: 'Condition where tissue similar to the uterine lining grows outside the uterus.', icd_equivalent: null, symptoms: 'endometriosis,chronic pelvic pain', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-9A00', code: '9A00', name: 'Conjunctivitis, unspecified', system: 'ICD-11', category: 'Eye Disorders', description: 'Inflammation of the conjunctiva causing redness, pain and discharge.', icd_equivalent: null, symptoms: 'conjunctivitis,pink eye,red eye,eye discharge', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-9B10', code: '9B10', name: 'Cataract, unspecified', system: 'ICD-11', category: 'Eye Disorders', description: 'Clouding of the eye lens causing blurred vision and eventual blindness.', icd_equivalent: null, symptoms: 'cataract,cloudy lens,lens opacity', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-9C60', code: '9C60', name: 'Glaucoma, unspecified', system: 'ICD-11', category: 'Eye Disorders', description: 'Group of eye diseases causing damage to the optic nerve.', icd_equivalent: null, symptoms: 'glaucoma,eye pressure,intraocular pressure', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-9B70', code: '9B70', name: 'Diabetic retinopathy', system: 'ICD-11', category: 'Eye Disorders', description: 'Damage to retinal blood vessels due to chronic diabetes.', icd_equivalent: null, symptoms: 'diabetic retinopathy,retina damage diabetes', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-AB54', code: 'AB54', name: 'Hearing loss, unspecified', system: 'ICD-11', category: 'Ear Disorders', description: 'Reduced ability to hear sounds in one or both ears.', icd_equivalent: null, symptoms: 'hearing loss,deafness,hard of hearing,tinnitus', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-AB31', code: 'AB31', name: 'Ménière disease', system: 'ICD-11', category: 'Ear Disorders', description: 'Inner ear disorder causing episodes of vertigo, tinnitus, and hearing loss.', icd_equivalent: null, symptoms: 'meniere,labyrinthitis,vertigo,bppv', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-EA90', code: 'EA90', name: 'Rash and skin eruption', system: 'ICD-11', category: 'Dermatological', description: 'Sudden appearance of spots, redness or other changes in skin texture/colour.', icd_equivalent: null, symptoms: 'rash,skin rash,hives,urticaria,skin irritation', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-EA80', code: 'EA80', name: 'Atopic dermatitis (Eczema)', system: 'ICD-11', category: 'Dermatological', description: 'Chronic inflammatory skin disease with itch, eczematous lesions, and dry skin.', icd_equivalent: null, symptoms: 'eczema,dermatitis,atopic eczema,dry itchy skin', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-EE30', code: 'EE30', name: 'Acne vulgaris', system: 'ICD-11', category: 'Dermatological', description: 'Common skin condition causing pimples, blackheads, and whiteheads.', icd_equivalent: null, symptoms: 'acne,pimples,blackheads,whiteheads', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-ED50', code: 'ED50', name: 'Vitiligo', system: 'ICD-11', category: 'Dermatological', description: 'Autoimmune condition causing loss of skin pigmentation in patches.', icd_equivalent: null, symptoms: 'vitiligo,depigmentation,white patches,leucoderma', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-EA59', code: 'EA59', name: 'Dermatophytosis (Ringworm / Tinea)', system: 'ICD-11', category: 'Dermatological', description: 'Superficial fungal infection of the skin, hair, or nails.', icd_equivalent: null, symptoms: 'fungal infection,ringworm,tinea,athletes foot', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-ED90', code: 'ED90', name: 'Alopecia, unspecified', system: 'ICD-11', category: 'Dermatological', description: 'Partial or complete loss of hair from the scalp or body.', icd_equivalent: null, symptoms: 'hair loss,alopecia,baldness,hair fall', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  { id: 'icd-NE80', code: 'NE80', name: 'Fracture of bone, unspecified', system: 'ICD-11', category: 'Injury & Trauma', description: 'Break in the continuity of a bone due to trauma or pathological conditions.', icd_equivalent: null, symptoms: 'fracture,broken bone,bone fracture', source_url: 'https://icd.who.int/browse/2025-01/mms/en' },
  // ── Ayurveda codes ────────────────────────────────────────────────────────
  { id: 'ayu-AYU-001', code: 'AYU-001', name: 'Jwara (Fever)', system: 'Ayurveda', category: 'Infectious & Parasitic Diseases', description: 'A condition characterised by elevated body temperature and associated symptoms as described in Ayurvedic classics.', icd_equivalent: 'MG26', symptoms: 'Elevated body temperature,Chills,Fatigue,Body ache', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'ayu-AYU-002', code: 'AYU-002', name: 'Atisara (Diarrhoea)', system: 'Ayurveda', category: 'Digestive System Disorders', description: 'Frequent passage of loose or watery stools, including choleric, bilious, phlegmatic, and other forms.', icd_equivalent: 'DA91', symptoms: 'Loose stools,Abdominal cramps,Dehydration', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'ayu-AYU-003', code: 'AYU-003', name: 'Prameha (Urinary Disorders/Diabetes)', system: 'Ayurveda', category: 'Metabolic Disorders', description: 'A group of 20 urinary disorders broadly classified under Kapha, Pitta, and Vata Prameha.', icd_equivalent: '5A10', symptoms: 'Excessive urination,Turbid urine,Fatigue,Thirst', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'ayu-AYU-005', code: 'AYU-005', name: 'Amavata (Rheumatoid Arthritis)', system: 'Ayurveda', category: 'Musculoskeletal Disorders', description: 'A disease caused by the combination of Ama (toxins) and Vata dosha leading to joint inflammation.', icd_equivalent: 'FA20', symptoms: 'Joint pain,Morning stiffness,Swollen joints,Fever', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'ayu-AYU-009', code: 'AYU-009', name: 'Shwasa (Asthma/Dyspnoea)', system: 'Ayurveda', category: 'Respiratory Disorders', description: 'Difficulty in breathing caused by obstruction of Prana Vata in respiratory channels.', icd_equivalent: 'CA23', symptoms: 'Breathlessness,Wheezing,Chest tightness', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'ayu-AYU-010', code: 'AYU-010', name: 'Pandu (Anaemia)', system: 'Ayurveda', category: 'Blood Disorders', description: 'A condition of pallor and weakness caused by deficiency of Rakta Dhatu (blood tissue).', icd_equivalent: '3A00', symptoms: 'Pallor,Fatigue,Breathlessness,Dizziness', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'ayu-AYU-012', code: 'AYU-012', name: 'Unmada (Psychiatric Disorders)', system: 'Ayurveda', category: 'Mental & Behavioural Disorders', description: 'Mental disorders characterised by disturbed intellect, memory, and behaviour due to dosha imbalance.', icd_equivalent: '6A00', symptoms: 'Behavioural changes,Memory disturbance,Altered perception', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'ayu-AYU-016', code: 'AYU-016', name: 'Vatarakta (Gout)', system: 'Ayurveda', category: 'Musculoskeletal Disorders', description: 'Joint disorder caused by vitiation of both Vata and Rakta (blood), presenting as acute joint inflammation.', icd_equivalent: 'FA25', symptoms: 'Acute joint pain,Redness,Warmth,Swelling', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'ayu-AYU-017', code: 'AYU-017', name: 'Apasmara (Epilepsy)', system: 'Ayurveda', category: 'Neurological Disorders', description: 'Episodic loss of consciousness and convulsions caused by vitiation of all three doshas.', icd_equivalent: '8A61', symptoms: 'Convulsions,Loss of consciousness,Frothing', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'ayu-AYU-028', code: 'AYU-028', name: 'Pakshaghat (Stroke/Paralysis)', system: 'Ayurveda', category: 'Neurological Disorders', description: 'Motor and sensory impairment caused by Vata dosha obstructing channels in the brain.', icd_equivalent: '8B20', symptoms: 'Sudden weakness,Speech impairment,Loss of coordination', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'ayu-AYU-029', code: 'AYU-029', name: 'Sthoulya (Obesity)', system: 'Ayurveda', category: 'Metabolic Disorders', description: 'Excess body fat accumulation caused by excessive Kapha dosha.', icd_equivalent: '5B80', symptoms: 'Excessive weight,Lethargy,Breathlessness on exertion', source_url: 'https://namaste.ayush.gov.in/' },
  // ── Siddha codes ──────────────────────────────────────────────────────────
  { id: 'sid-SID-001', code: 'SID-001', name: 'Vatha Noi (Vata Diseases)', system: 'Siddha', category: 'Musculoskeletal Disorders', description: 'A group of 80 diseases caused by imbalance of Vata humour in Siddha medicine.', icd_equivalent: 'FA20', symptoms: 'Joint pain,Nerve pain,Restricted movement,Tremors', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'sid-SID-004', code: 'SID-004', name: 'Neerizhal Noi (Diabetes)', system: 'Siddha', category: 'Metabolic Disorders', description: 'Corresponds to Madhumegam in Siddha — a condition of excessive sweet urine.', icd_equivalent: '5A10', symptoms: 'Excessive urination,Thirst,Weight loss,Fatigue', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'sid-SID-006', code: 'SID-006', name: 'Venpulli (Leucoderma/Vitiligo)', system: 'Siddha', category: 'Skin Disorders', description: 'White patches on skin caused by the destruction of melanocytes.', icd_equivalent: 'ED50', symptoms: 'White patches,Skin depigmentation', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'sid-SID-009', code: 'SID-009', name: 'Magaradochham (Epilepsy)', system: 'Siddha', category: 'Neurological Disorders', description: 'Convulsive disorder classified under Vatha Noi in Siddha.', icd_equivalent: '8A61', symptoms: 'Convulsions,Unconsciousness,Frothing,Tongue biting', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'sid-SID-013', code: 'SID-013', name: 'Karappan (Psoriasis/Eczema)', system: 'Siddha', category: 'Skin Disorders', description: 'Chronic skin condition characterised by scaly patches, redness, and itching.', icd_equivalent: 'EA90', symptoms: 'Scaly patches,Redness,Itching,Skin thickening', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'sid-SID-018', code: 'SID-018', name: 'Suvar Noi (Hypertension)', system: 'Siddha', category: 'Circulatory System Disorders', description: 'Elevated blood pressure correlating with disorders of Pitha humour.', icd_equivalent: 'BA00', symptoms: 'Headache,Dizziness,Visual disturbance,Elevated BP', source_url: 'https://namaste.ayush.gov.in/' },
  // ── Unani codes ───────────────────────────────────────────────────────────
  { id: 'una-UNA-001', code: 'UNA-001', name: 'Humma (Fever)', system: 'Unani', category: 'Infectious & Parasitic Diseases', description: 'Fever arising from imbalance in the four humours (Akhlat).', icd_equivalent: 'MG26', symptoms: 'Elevated temperature,Chills,Sweating,Weakness', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'una-UNA-003', code: 'UNA-003', name: 'Waja-ul-Mafasil (Arthritis)', system: 'Unani', category: 'Musculoskeletal Disorders', description: 'Joint pain and inflammation caused by accumulation of morbid humours in joints.', icd_equivalent: 'FA20', symptoms: 'Joint pain,Swelling,Redness,Stiffness', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'una-UNA-005', code: 'UNA-005', name: 'Dama (Asthma)', system: 'Unani', category: 'Respiratory Disorders', description: 'Difficulty in breathing due to obstruction in respiratory passages.', icd_equivalent: 'CA23', symptoms: 'Breathlessness,Wheezing,Cough,Chest tightness', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'una-UNA-007', code: 'UNA-007', name: 'Suda (Headache)', system: 'Unani', category: 'Neurological Disorders', description: 'Headache caused by the accumulation of harmful humours or vapors affecting the brain.', icd_equivalent: 'MG30', symptoms: 'Headache,Throbbing pain,Sensitivity to light', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'una-UNA-012', code: 'UNA-012', name: 'Qand (Diabetes Mellitus)', system: 'Unani', category: 'Metabolic Disorders', description: 'Excessive sweet urine disease caused by weakness of retentive faculty of the kidney.', icd_equivalent: '5A10', symptoms: 'Polyuria,Polydipsia,Weight loss,Fatigue', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'una-UNA-013', code: 'UNA-013', name: 'Nazla (Common Cold/Catarrh)', system: 'Unani', category: 'Ear, Nose & Throat Disorders', description: 'Excessive mucus secretion from nasal passages caused by vitiated Balgham humour.', icd_equivalent: 'CA05', symptoms: 'Nasal discharge,Sneezing,Mild fever,Throat irritation', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'una-UNA-017', code: 'UNA-017', name: 'Yaraqan (Jaundice)', system: 'Unani', category: 'Digestive System Disorders', description: 'Yellow discolouration caused by excess Safra (yellow bile) spreading in blood and tissues.', icd_equivalent: 'ME05', symptoms: 'Yellow skin,Yellow eyes,Dark urine,Itching', source_url: 'https://namaste.ayush.gov.in/' },
  { id: 'una-UNA-018', code: 'UNA-018', name: 'Waja-ul-Raas (Migraine)', system: 'Unani', category: 'Neurological Disorders', description: 'Headache classified into several types including Shaqiqa (migraine).', icd_equivalent: '8A80', symptoms: 'Intense headache,One-sided pain,Nausea,Visual aura', source_url: 'https://namaste.ayush.gov.in/' },
];

const insertMedCode = db.prepare(`
  INSERT OR IGNORE INTO medical_codes (id, code, name, system, category, description, icd_equivalent, symptoms, source_url)
  VALUES (@id, @code, @name, @system, @category, @description, @icd_equivalent, @symptoms, @source_url)
`);
const seedMedCodes = db.transaction(() => {
  for (const c of MEDICAL_CODE_SEEDS) insertMedCode.run(c);
});
seedMedCodes();
console.log(`✅ Medical codes seeded: ${MEDICAL_CODE_SEEDS.length} entries`);


const seedUsers = [
  // ── Core accounts ──────────────────────────────────────────────────────────
  { id: 'admin_001', name: 'Admin User', email: 'admin@healthsystem.com', password: bcrypt.hashSync('password123', 10), user_type: 'admin', company_name: null, target_role: 'Platform Administrator', specialization: null, license_no: null, hospital: null },
  { id: 'pharmacist_001', name: 'Ravi Kumar', email: 'ravi.kumar@citypharmacy.com', password: bcrypt.hashSync('password123', 10), user_type: 'pharmacist', company_name: 'City Hospital Pharmacy', target_role: null, specialization: null, license_no: 'PCI-2020-MH-7832', hospital: 'City Health Hub' },
  { id: 'client_001', name: 'Rohan Mehta', email: 'rohan.mehta@example.com', password: bcrypt.hashSync('password123', 10), user_type: 'client', company_name: null, target_role: null, specialization: null, license_no: null, hospital: null },
  { id: 'learner_001', name: 'Priya Sharma', email: 'priya.sharma@example.com', password: bcrypt.hashSync('password123', 10), user_type: 'learner', company_name: null, target_role: 'Medical Terminology Specialist', specialization: null, license_no: null, hospital: null },
  // ── Allopathy doctors ──────────────────────────────────────────────────────
  { id: 'doctor_001', name: 'Dr. Anjali Rao', email: 'dr.anjali@healthhub.com', password: bcrypt.hashSync('password123', 10), user_type: 'doctor', company_name: null, target_role: null, specialization: 'General Physician', license_no: 'MCI-2019-GH-4521', hospital: 'City Health Hub' },
  { id: 'doctor_002', name: 'Dr. Vikram Nair', email: 'dr.vikram@cityhospital.com', password: bcrypt.hashSync('password123', 10), user_type: 'doctor', company_name: null, target_role: null, specialization: 'Cardiologist', license_no: 'MCI-2017-CR-9812', hospital: 'Apollo Hospitals' },
  { id: 'doctor_003', name: 'Dr. Meera Singh', email: 'dr.meera@neurocare.com', password: bcrypt.hashSync('password123', 10), user_type: 'doctor', company_name: null, target_role: null, specialization: 'Neurologist', license_no: 'MCI-2018-NR-3341', hospital: 'Fortis Neuro Centre' },
  { id: 'doctor_004', name: 'Dr. Arjun Patel', email: 'dr.arjun@orthocare.com', password: bcrypt.hashSync('password123', 10), user_type: 'doctor', company_name: null, target_role: null, specialization: 'Orthopedic Surgeon', license_no: 'MCI-2016-OR-7723', hospital: 'Bone & Joint Clinic' },
  { id: 'doctor_005', name: 'Dr. Sneha Reddy', email: 'dr.sneha@dermaclinic.com', password: bcrypt.hashSync('password123', 10), user_type: 'doctor', company_name: null, target_role: null, specialization: 'Dermatologist', license_no: 'MCI-2020-DM-1154', hospital: 'Skin Care Centre' },
  // ── Ayurveda doctors ───────────────────────────────────────────────────────
  { id: 'doctor_006', name: 'Dr. Ramesh Sharma', email: 'dr.ramesh@ayurveda.com', password: bcrypt.hashSync('password123', 10), user_type: 'doctor', company_name: null, target_role: null, specialization: 'Ayurveda – Kayachikitsa', license_no: 'BAMS-2015-KA-4421', hospital: 'Ayur Veda Wellness' },
  { id: 'doctor_007', name: 'Dr. Kavitha Iyer', email: 'dr.kavitha@ayushcentre.com', password: bcrypt.hashSync('password123', 10), user_type: 'doctor', company_name: null, target_role: null, specialization: 'Ayurveda – Panchakarma', license_no: 'BAMS-2018-KA-6672', hospital: 'Ayush Healing Centre' },
  { id: 'doctor_008', name: 'Dr. Suresh Pillai', email: 'dr.suresh@keralaayur.com', password: bcrypt.hashSync('password123', 10), user_type: 'doctor', company_name: null, target_role: null, specialization: 'Ayurveda – Shalyatantra', license_no: 'BAMS-2013-KL-3310', hospital: 'Kerala Ayurveda Hospital' },
  // ── Homeopathy doctors ─────────────────────────────────────────────────────
  { id: 'doctor_009', name: 'Dr. Anita Gupta', email: 'dr.anita@homeo.com', password: bcrypt.hashSync('password123', 10), user_type: 'doctor', company_name: null, target_role: null, specialization: 'Homeopathy – Classical', license_no: 'BHMS-2016-MH-8891', hospital: 'Gupta Homeo Clinic' },
  { id: 'doctor_010', name: 'Dr. Rajesh Joshi', email: 'dr.rajesh@homocare.com', password: bcrypt.hashSync('password123', 10), user_type: 'doctor', company_name: null, target_role: null, specialization: 'Homeopathy – Pediatric', license_no: 'BHMS-2019-GJ-2234', hospital: 'HomoCare Institute' },
  // ── Siddha doctors ─────────────────────────────────────────────────────────
  { id: 'doctor_011', name: 'Dr. Murugan Vel', email: 'dr.murugan@siddhamed.com', password: bcrypt.hashSync('password123', 10), user_type: 'doctor', company_name: null, target_role: null, specialization: 'Siddha Medicine', license_no: 'BSMS-2014-TN-5512', hospital: 'Tamil Nadu Siddha Hospital' },
  { id: 'doctor_012', name: 'Dr. Tamilarasi K', email: 'dr.tamilarasi@siddhapath.com', password: bcrypt.hashSync('password123', 10), user_type: 'doctor', company_name: null, target_role: null, specialization: 'Siddha – Kudineer', license_no: 'BSMS-2017-TN-7743', hospital: 'Siddha Healing Path' },
  // ── Unani doctors ──────────────────────────────────────────────────────────
  { id: 'doctor_013', name: 'Dr. Aslam Khan', email: 'dr.aslam@unanicentre.com', password: bcrypt.hashSync('password123', 10), user_type: 'doctor', company_name: null, target_role: null, specialization: 'Unani Medicine', license_no: 'BUMS-2015-UP-3387', hospital: 'Unani Medical Centre' },
  { id: 'doctor_014', name: 'Dr. Fatima Shaikh', email: 'dr.fatima@hamdard.com', password: bcrypt.hashSync('password123', 10), user_type: 'doctor', company_name: null, target_role: null, specialization: 'Unani – Ilaj-bil-Tadbeer', license_no: 'BUMS-2018-DL-9921', hospital: 'Hamdard Wellness' },
  // ── Naturopathy / Yoga doctors ─────────────────────────────────────────────
  { id: 'doctor_015', name: 'Dr. Priya Menon', email: 'dr.priya@naturo.com', password: bcrypt.hashSync('password123', 10), user_type: 'doctor', company_name: null, target_role: null, specialization: 'Naturopathy & Yoga', license_no: 'BNYS-2017-KL-6643', hospital: 'Nature Cure Institute' },
  { id: 'doctor_016', name: 'Dr. Sanjay Bhat', email: 'dr.sanjay@yogahealth.com', password: bcrypt.hashSync('password123', 10), user_type: 'doctor', company_name: null, target_role: null, specialization: 'Yoga & Naturopathy', license_no: 'BNYS-2019-KA-5521', hospital: 'Yoga Health Retreat' },
];

const insertUser = db.prepare(`
  INSERT OR IGNORE INTO users (id, name, email, password, user_type, company_name, target_role, specialization, license_no, hospital)
  VALUES (@id, @name, @email, @password, @user_type, @company_name, @target_role, @specialization, @license_no, @hospital)
`);
seedUsers.forEach(u => insertUser.run(u));

// Seed some demo medical issues for client_001
const insertIssue = db.prepare(`
  INSERT OR IGNORE INTO client_medical_issues (id, client_id, symptom, icd_code, icd_name, icd_description, icd_chapter, severity, notes, added_by, added_by_name)
  VALUES (@id, @client_id, @symptom, @icd_code, @icd_name, @icd_description, @icd_chapter, @severity, @notes, @added_by, @added_by_name)
`);
[
  { id: 'issue_001', client_id: 'client_001', symptom: 'fever', icd_code: 'MG26', icd_name: 'Fever, unspecified', icd_description: 'Abnormal body temperature elevation above normal range.', icd_chapter: 'Symptoms & Signs — General', severity: 'Mild', notes: 'Started 2 days ago. On paracetamol.', added_by: 'self', added_by_name: null },
  { id: 'issue_002', client_id: 'client_001', symptom: 'headache', icd_code: 'MG30', icd_name: 'Headache, unspecified', icd_description: 'Pain in the head.', icd_chapter: 'Symptoms & Signs — Nervous System', severity: 'Moderate', notes: 'Throbbing. Worse at night.', added_by: 'doctor_001', added_by_name: 'Dr. Anjali Rao' },
].forEach(i => insertIssue.run(i));

// ─── Auth Middleware ──────────────────────────────────────────────────────────
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access token required' });
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = decoded;
    next();
  });
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.userType)) {
      return res.status(403).json({ error: `Access restricted to: ${roles.join(', ')}` });
    }
    next();
  };
}

// ─── Auth: Register ───────────────────────────────────────────────────────────
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, userType, companyName, targetRole, specialization, licenseNo, hospital, age, gender, bloodGroup, phone } = req.body;

  const VALID_TYPES = ['learner', 'pharmacist', 'client', 'doctor'];
  if (!name || !email || !password || !userType) {
    return res.status(400).json({ error: 'Name, email, password, and userType are required.' });
  }
  if (!VALID_TYPES.includes(userType)) {
    return res.status(400).json({ error: `Invalid user type. Must be one of: ${VALID_TYPES.join(', ')}.` });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return res.status(409).json({ error: 'An account with this email already exists.' });

  const hashedPassword = bcrypt.hashSync(password, 10);
  const userId = `${userType}_${Date.now()}`;

  db.prepare(`
    INSERT INTO users (id, name, email, password, user_type, company_name, target_role, specialization, license_no, hospital, age, gender, blood_group, phone)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(userId, name, email, hashedPassword, userType,
    companyName || null, targetRole || 'Professional',
    specialization || null, licenseNo || null, hospital || null,
    age || null, gender || null, bloodGroup || null, phone || null
  );

  const token = jwt.sign({ id: userId, email, userType }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({
    message: 'Registration successful!',
    token,
    user: { id: userId, name, email, userType, companyName, targetRole, specialization, licenseNo, hospital, age, gender, bloodGroup },
  });
});

// ─── Auth: Login ─────────────────────────────────────────────────────────────
app.post('/api/auth/login', (req, res) => {
  const { email, password, userType } = req.body;
  if (!email || !password || !userType) {
    return res.status(400).json({ error: 'Email, password, and userType are required.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ? AND user_type = ?').get(email, userType);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, userType: user.user_type }, JWT_SECRET, { expiresIn: '7d' });
  res.json({
    message: 'Login successful!',
    token,
    user: {
      id: user.id, name: user.name, email: user.email, userType: user.user_type,
      companyName: user.company_name, targetRole: user.target_role,
      specialization: user.specialization, licenseNo: user.license_no,
      hospital: user.hospital, age: user.age, gender: user.gender,
      bloodGroup: user.blood_group, phone: user.phone,
    },
  });
});

// ─── Auth: Me ─────────────────────────────────────────────────────────────────
app.get('/api/auth/me', authenticateToken, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user.id, name: user.name, email: user.email, userType: user.user_type, specialization: user.specialization, hospital: user.hospital, age: user.age });
});

// ─── Medical Issues: Add (Client or Doctor) ───────────────────────────────────
app.post('/api/medical-issues', authenticateToken, requireRole('client', 'doctor'), (req, res) => {
  const { clientId, symptom, icdCode, icdName, icdDescription, icdChapter, severity, notes } = req.body;

  if (!clientId || !symptom || !icdCode || !icdName) {
    return res.status(400).json({ error: 'clientId, symptom, icdCode, and icdName are required.' });
  }

  // Clients can only add to their own record
  if (req.user.userType === 'client' && req.user.id !== clientId) {
    return res.status(403).json({ error: 'Clients can only add medical issues to their own record.' });
  }

  // Verify client exists
  const client = db.prepare("SELECT id, name FROM users WHERE id = ? AND user_type = 'client'").get(clientId);
  if (!client) return res.status(404).json({ error: 'Client not found.' });

  const issueId = `issue_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  const addedByName = req.user.userType === 'doctor'
    ? db.prepare('SELECT name FROM users WHERE id = ?').get(req.user.id)?.name
    : null;

  db.prepare(`
    INSERT INTO client_medical_issues (id, client_id, symptom, icd_code, icd_name, icd_description, icd_chapter, severity, notes, added_by, added_by_name)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(issueId, clientId, symptom, icdCode, icdName,
    icdDescription || null, icdChapter || null,
    severity || 'Mild', notes || null,
    req.user.userType === 'doctor' ? req.user.id : 'self', addedByName
  );

  res.status(201).json({ message: 'Medical issue added successfully.', id: issueId });
});

// ─── Medical Codes: Search & Filter (public) ──────────────────────────────────
app.get('/api/medical-codes', (req, res) => {
  const { q = '', system = 'all', category = 'all', limit = 100, offset = 0 } = req.query;
  const searchTerm = `%${q.toLowerCase()}%`;

  let whereClauses = [];
  let params = [];

  if (q) {
    whereClauses.push(`(LOWER(name) LIKE ? OR LOWER(code) LIKE ? OR LOWER(description) LIKE ? OR LOWER(symptoms) LIKE ? OR LOWER(category) LIKE ?)`);
    params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
  }
  if (system && system !== 'all') {
    whereClauses.push(`LOWER(system) = LOWER(?)`);
    params.push(system);
  }
  if (category && category !== 'all') {
    whereClauses.push(`LOWER(category) = LOWER(?)`);
    params.push(category);
  }

  const whereSQL = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
  const rows = db.prepare(`SELECT * FROM medical_codes ${whereSQL} ORDER BY system, code LIMIT ? OFFSET ?`).all(...params, parseInt(limit), parseInt(offset));
  const total = db.prepare(`SELECT COUNT(*) as c FROM medical_codes ${whereSQL}`).get(...params).c;

  res.json({ total, results: rows.map(r => ({ ...r, symptoms: r.symptoms ? r.symptoms.split(',').map(s => s.trim()) : [] })) });
});

// ─── Medical Codes: Stats ─────────────────────────────────────────────────────
app.get('/api/medical-codes/stats', (req, res) => {
  const systems = db.prepare(`SELECT system, COUNT(*) as count FROM medical_codes GROUP BY system`).all();
  const categories = db.prepare(`SELECT category, COUNT(*) as count FROM medical_codes GROUP BY category ORDER BY count DESC`).all();
  const total = db.prepare(`SELECT COUNT(*) as c FROM medical_codes`).get().c;
  res.json({ total, systems, categories });
});

// ─── Medical Codes: Single Code ───────────────────────────────────────────────
app.get('/api/medical-codes/:codeId', (req, res) => {
  const row = db.prepare(`SELECT * FROM medical_codes WHERE id = ? OR LOWER(code) = LOWER(?)`).get(req.params.codeId, req.params.codeId);
  if (!row) return res.status(404).json({ error: 'Medical code not found.' });
  res.json({ ...row, symptoms: row.symptoms ? row.symptoms.split(',').map(s => s.trim()) : [] });
});

// ─── Medical Codes: Cross-Reference (ICD ↔ NAMASTE) ──────────────────────────
// GET /api/medical-codes/crossref/MG26  → returns the ICD code + all NAMASTE mappings
// GET /api/medical-codes/crossref/AYU-001 → returns the NAMASTE code + its ICD-11 equivalent
app.get('/api/crossref/:code', (req, res) => {
  const code = req.params.code.toUpperCase();

  // Find the code (ICD or NAMASTE)
  const sourceRow = db.prepare(`SELECT * FROM medical_codes WHERE UPPER(code) = ?`).get(code);
  if (!sourceRow) return res.status(404).json({ error: `Code "${code}" not found.` });

  const fmt = (r) => r ? { ...r, symptoms: r.symptoms ? r.symptoms.split(',').map(s => s.trim()) : [] } : null;

  if (sourceRow.system === 'ICD-11') {
    // ICD → NAMASTE: find all NAMASTE codes whose icd_equivalent = this code
    const namasteMappings = db.prepare(`
      SELECT * FROM medical_codes
      WHERE UPPER(icd_equivalent) = ? AND system != 'ICD-11'
      ORDER BY system, code
    `).all(code).map(fmt);

    return res.json({
      direction: 'ICD-11 → NAMASTE',
      source: fmt(sourceRow),
      mappings: namasteMappings,
      count: namasteMappings.length,
    });
  } else {
    // NAMASTE → ICD: look up the icd_equivalent
    const icdCode = sourceRow.icd_equivalent;
    const icdRecord = icdCode
      ? db.prepare(`SELECT * FROM medical_codes WHERE UPPER(code) = ? AND system = 'ICD-11'`).get(icdCode)
      : null;

    // Also find sibling NAMASTE codes that share the same ICD equivalent
    const siblings = icdCode
      ? db.prepare(`SELECT * FROM medical_codes WHERE UPPER(icd_equivalent) = ? AND system != 'ICD-11' AND UPPER(code) != ?`).all(icdCode, code).map(fmt)
      : [];

    return res.json({
      direction: 'NAMASTE → ICD-11',
      source: fmt(sourceRow),
      icdEquivalent: fmt(icdRecord),
      siblings,
      count: icdRecord ? 1 : 0,
    });
  }
});

// ─── Medical Codes: Symptom-based NAMASTE Suggestions ──────────────────────
// GET /api/namaste-suggest?symptom=fever  → ICD match + mapped NAMASTE codes
app.get('/api/namaste-suggest', (req, res) => {
  const { symptom = '' } = req.query;
  if (!symptom) return res.status(400).json({ error: 'symptom query param required.' });

  const q = `%${symptom.toLowerCase()}%`;

  // Find ICD codes matching the symptom
  const icdMatches = db.prepare(`
    SELECT * FROM medical_codes
    WHERE system = 'ICD-11'
      AND (LOWER(symptoms) LIKE ? OR LOWER(name) LIKE ? OR LOWER(description) LIKE ?)
    ORDER BY name LIMIT 5
  `).all(q, q, q);

  const fmt = (r) => ({ ...r, symptoms: r.symptoms ? r.symptoms.split(',').map(s => s.trim()) : [] });

  const results = icdMatches.map(icd => {
    const namaste = db.prepare(`
      SELECT * FROM medical_codes
      WHERE UPPER(icd_equivalent) = ? AND system != 'ICD-11'
      ORDER BY system, code
    `).all(icd.code.toUpperCase());
    return { icd: fmt(icd), namaste: namaste.map(fmt) };
  });

  res.json({ symptom, results });
});

// ─── Medical Issues: Get for a Client ─────────────────────────────────────────

app.get('/api/medical-issues/:clientId', authenticateToken, (req, res) => {
  const { clientId } = req.params;

  // Clients can only view their own; doctors can view any client's
  if (req.user.userType === 'client' && req.user.id !== clientId) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const issues = db.prepare(`
    SELECT cmi.*, u.name AS client_name
    FROM client_medical_issues cmi
    JOIN users u ON u.id = cmi.client_id
    WHERE cmi.client_id = ?
    ORDER BY cmi.added_at DESC
  `).all(clientId);

  res.json(issues);
});

// ─── Medical Issues: Delete ────────────────────────────────────────────────────
app.delete('/api/medical-issues/:issueId', authenticateToken, (req, res) => {
  const { issueId } = req.params;
  const issue = db.prepare('SELECT * FROM client_medical_issues WHERE id = ?').get(issueId);
  if (!issue) return res.status(404).json({ error: 'Issue not found.' });

  // Only the client (self-added) or any doctor can delete
  const canDelete =
    req.user.userType === 'doctor' ||
    (req.user.userType === 'client' && issue.client_id === req.user.id);
  if (!canDelete) return res.status(403).json({ error: 'Access denied.' });

  db.prepare('DELETE FROM client_medical_issues WHERE id = ?').run(issueId);
  res.json({ message: 'Medical issue deleted.' });
});

// ─── Clients List (Doctor only) ───────────────────────────────────────────────
app.get('/api/clients', authenticateToken, requireRole('doctor', 'admin'), (req, res) => {
  const clients = db.prepare(`
    SELECT u.id, u.name, u.email, u.age, u.gender, u.blood_group, u.phone, u.created_at,
           COUNT(cmi.id) AS issue_count
    FROM users u
    LEFT JOIN client_medical_issues cmi ON cmi.client_id = u.id
    WHERE u.user_type = 'client'
    GROUP BY u.id
    ORDER BY u.created_at DESC
  `).all();
  res.json(clients);
});

// ─── Client Detail (Doctor/Admin only) ───────────────────────────────────────
app.get('/api/clients/:id', authenticateToken, requireRole('doctor', 'admin'), (req, res) => {
  const client = db.prepare("SELECT id, name, email, age, gender, blood_group, phone, address, created_at FROM users WHERE id = ? AND user_type = 'client'").get(req.params.id);
  if (!client) return res.status(404).json({ error: 'Client not found.' });
  const issues = db.prepare('SELECT * FROM client_medical_issues WHERE client_id = ? ORDER BY added_at DESC').all(req.params.id);
  res.json({ ...client, medical_issues: issues });
});

// ─── OCR Endpoint ─────────────────────────────────────────────────────────────
let visionClient;
try {
  const { ImageAnnotatorClient } = require('@google-cloud/vision');
  visionClient = new ImageAnnotatorClient();
} catch (_) { console.warn('⚠ Google Vision not available. OCR is disabled.'); }

const upload = multer({ storage: multer.memoryStorage() });
app.post('/api/ocr', upload.single('certificate'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });
  if (!visionClient) return res.status(503).json({ error: 'OCR service unavailable.' });
  try {
    const [result] = await visionClient.textDetection({ image: { content: req.file.buffer.toString('base64') } });
    const d = result.textAnnotations;
    if (d && d.length > 0) res.json({ text: d[0].description });
    else res.status(404).json({ error: 'No text found.' });
  } catch (e) { res.status(500).json({ error: 'OCR failed.' }); }
});

// ─── Contact: Submit (public) ────────────────────────────────────────────────
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }
  const id = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  db.prepare(`
    INSERT INTO contact_messages (id, name, email, subject, message)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, name.trim(), email.trim(), subject?.trim() || null, message.trim());
  res.status(201).json({ message: 'Message received. We will get back to you shortly.' });
});

// ─── Admin: Stats ─────────────────────────────────────────────────────────────
app.get('/api/admin/stats', authenticateToken, requireRole('admin'), (req, res) => {
  const totalLearners = db.prepare("SELECT COUNT(*) as c FROM users WHERE user_type = 'learner'").get().c;
  const totalPharmacists = db.prepare("SELECT COUNT(*) as c FROM users WHERE user_type = 'pharmacist'").get().c;
  const totalDoctors = db.prepare("SELECT COUNT(*) as c FROM users WHERE user_type = 'doctor'").get().c;
  const totalClients = db.prepare("SELECT COUNT(*) as c FROM users WHERE user_type = 'client'").get().c;
  const unreadContacts = db.prepare('SELECT COUNT(*) as c FROM contact_messages WHERE is_read = 0').get().c;
  const totalContacts = db.prepare('SELECT COUNT(*) as c FROM contact_messages').get().c;
  res.json({ totalLearners, totalPharmacists, totalDoctors, totalClients, unreadContacts, totalContacts });
});

// ─── Admin: Learners List ─────────────────────────────────────────────────────
app.get('/api/admin/learners', authenticateToken, requireRole('admin'), (req, res) => {
  const learners = db.prepare(`
    SELECT id, name, email, target_role, phone, gender, created_at
    FROM users
    WHERE user_type = 'learner'
    ORDER BY created_at DESC
  `).all();
  res.json(learners);
});

// ─── Admin: Contact Messages ──────────────────────────────────────────────────
app.get('/api/admin/contacts', authenticateToken, requireRole('admin'), (req, res) => {
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all();
  res.json(messages);
});

app.patch('/api/admin/contacts/:id/read', authenticateToken, requireRole('admin'), (req, res) => {
  db.prepare('UPDATE contact_messages SET is_read = 1 WHERE id = ?').run(req.params.id);
  res.json({ message: 'Marked as read.' });
});

app.delete('/api/admin/contacts/:id', authenticateToken, requireRole('admin'), (req, res) => {
  db.prepare('DELETE FROM contact_messages WHERE id = ?').run(req.params.id);
  res.json({ message: 'Message deleted.' });
});

// ─── Admin: All Users (all types) ─────────────────────────────────────────────
app.get('/api/admin/users', authenticateToken, requireRole('admin'), (req, res) => {
  const users = db.prepare(`
    SELECT id, name, email, user_type, specialization, license_no, hospital,
           company_name, target_role, age, gender, blood_group, phone, created_at
    FROM users
    WHERE user_type != 'admin'
    ORDER BY created_at DESC
  `).all();
  res.json(users);
});

// ─── Admin: Enhanced Stats ─────────────────────────────────────────────────────
app.get('/api/admin/stats/full', authenticateToken, requireRole('admin'), (req, res) => {
  const totalLearners = db.prepare("SELECT COUNT(*) as c FROM users WHERE user_type='learner'").get().c;
  const totalPharmacists = db.prepare("SELECT COUNT(*) as c FROM users WHERE user_type='pharmacist'").get().c;
  const totalDoctors = db.prepare("SELECT COUNT(*) as c FROM users WHERE user_type='doctor'").get().c;
  const totalClients = db.prepare("SELECT COUNT(*) as c FROM users WHERE user_type='client'").get().c;
  const unreadContacts = db.prepare("SELECT COUNT(*) as c FROM contact_messages WHERE is_read=0").get().c;
  const totalContacts = db.prepare("SELECT COUNT(*) as c FROM contact_messages").get().c;
  const totalPrescriptions = db.prepare("SELECT COUNT(*) as c FROM prescriptions").get().c;
  const pendingPrescriptions = db.prepare("SELECT COUNT(*) as c FROM prescriptions WHERE status='pending'").get().c;
  const paidPrescriptions = db.prepare("SELECT COUNT(*) as c FROM prescriptions WHERE status='paid'").get().c;
  const cancelledPrescriptions = db.prepare("SELECT COUNT(*) as c FROM prescriptions WHERE status='cancelled'").get().c;
  const dispensedPrescriptions = db.prepare("SELECT COUNT(*) as c FROM prescriptions WHERE status='dispensed'").get().c;
  const totalRevenue = db.prepare("SELECT COALESCE(SUM(total_cost),0) as s FROM prescriptions WHERE paid=1").get().s;
  const refundedAmount = db.prepare("SELECT COALESCE(SUM(total_cost),0) as s FROM prescriptions WHERE status='cancelled' AND paid=1").get().s;
  res.json({
    totalLearners, totalPharmacists, totalDoctors, totalClients,
    unreadContacts, totalContacts,
    totalPrescriptions, pendingPrescriptions, paidPrescriptions,
    cancelledPrescriptions, dispensedPrescriptions,
    totalRevenue, refundedAmount,
  });
});

// ─── Admin: All Prescriptions (with refund/cancel status) ─────────────────────
app.get('/api/admin/prescriptions', authenticateToken, requireRole('admin'), (req, res) => {
  const rows = db.prepare(`
    SELECT p.*,
           u.name  AS patient_name,  u.email AS patient_email,
           d.name  AS doctor_name_full, d.specialization AS doctor_specialization
    FROM prescriptions p
    JOIN users u ON p.patient_id = u.id
    JOIN users d ON p.doctor_id  = d.id
    ORDER BY p.created_at DESC
  `).all();
  const result = rows.map(p => ({
    ...p,
    items: db.prepare('SELECT * FROM prescription_items WHERE prescription_id = ?').all(p.id),
  }));
  res.json(result);
});

// ─── Admin: Cancel / Refund a Prescription ───────────────────────────────────
app.patch('/api/admin/prescriptions/:id/cancel', authenticateToken, requireRole('admin'), (req, res) => {
  const { reason } = req.body;
  const pres = db.prepare('SELECT * FROM prescriptions WHERE id = ?').get(req.params.id);
  if (!pres) return res.status(404).json({ error: 'Prescription not found.' });
  if (pres.status === 'dispensed') return res.status(400).json({ error: 'Cannot cancel an already dispensed prescription.' });
  if (pres.status === 'cancelled') return res.status(400).json({ error: 'Already cancelled.' });

  db.prepare(`UPDATE prescriptions SET status='cancelled', diagnosis_notes=COALESCE(diagnosis_notes,'')||' [CANCELLED by Admin: '||?||']' WHERE id=?`)
    .run(reason || 'No reason provided', req.params.id);

  res.json({
    success: true,
    message: `Prescription cancelled.${pres.paid ? ' Refund of ₹' + pres.total_cost.toFixed(2) + ' initiated.' : ''}`,
    refundAmount: pres.paid ? pres.total_cost : 0,
  });
});

// ─── Admin: Override Prescription Status ─────────────────────────────────────
app.patch('/api/admin/prescriptions/:id/status', authenticateToken, requireRole('admin'), (req, res) => {
  const { status } = req.body;
  const allowed = ['pending', 'paid', 'dispensed', 'cancelled'];
  if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status.' });
  const pres = db.prepare('SELECT * FROM prescriptions WHERE id = ?').get(req.params.id);
  if (!pres) return res.status(404).json({ error: 'Prescription not found.' });
  db.prepare(`UPDATE prescriptions SET status=? WHERE id=?`).run(status, req.params.id);
  res.json({ success: true, message: `Status updated to ${status}.` });
});



// ─── ICD → Best Medicine Lookup ───────────────────────────────────────────────
const ICD_MEDICINE_MAP = {
  'CA40': [{ medicine_name: 'Paracetamol 500mg', dosage: '1 tab', frequency: 'TID', duration: '3 days', unit_cost: 12 }],
  'CA41': [{ medicine_name: 'Paracetamol 500mg', dosage: '1 tab', frequency: 'TID', duration: '5 days', unit_cost: 12 }, { medicine_name: 'ORS Sachet', dosage: '1 sachet in 1L water', frequency: 'BID', duration: '3 days', unit_cost: 5 }],
  'MD31': [{ medicine_name: 'Ibuprofen 400mg', dosage: '1 tab', frequency: 'BID after food', duration: '5 days', unit_cost: 18 }, { medicine_name: 'Sumatriptan 50mg', dosage: '1 tab', frequency: 'As needed', duration: '3 days', unit_cost: 65 }],
  'JA00': [{ medicine_name: 'Amoxicillin 500mg', dosage: '1 cap', frequency: 'TID', duration: '7 days', unit_cost: 25 }, { medicine_name: 'Mucinex 600mg', dosage: '1 tab', frequency: 'BID', duration: '5 days', unit_cost: 35 }],
  'MB43': [{ medicine_name: 'Ibuprofen 400mg', dosage: '1 tab', frequency: 'BID after food', duration: '5 days', unit_cost: 18 }, { medicine_name: 'Diclofenac Gel', dosage: 'Apply topically', frequency: 'TID', duration: '7 days', unit_cost: 40 }],
  'BD10': [{ medicine_name: 'Metformin 500mg', dosage: '1 tab', frequency: 'BID with meals', duration: '30 days', unit_cost: 8 }],
  'BA80': [{ medicine_name: 'Amlodipine 5mg', dosage: '1 tab', frequency: 'OD morning', duration: '30 days', unit_cost: 15 }],
  'FA24': [{ medicine_name: 'Antacid Syrup', dosage: '15ml', frequency: 'TID after meals', duration: '7 days', unit_cost: 45 }],
  'GA30': [{ medicine_name: 'Ranitidine 150mg', dosage: '1 tab', frequency: 'BID', duration: '14 days', unit_cost: 12 }],
  'MG20': [{ medicine_name: 'Ibuprofen 400mg', dosage: '1 tab', frequency: 'TID', duration: '5 days', unit_cost: 18 }],
  'MG30': [{ medicine_name: 'Clonazepam 0.5mg', dosage: '1 tab', frequency: 'At bedtime', duration: '7 days', unit_cost: 22 }],
  '6A00': [{ medicine_name: 'Sertraline 50mg', dosage: '1 tab', frequency: 'OD morning', duration: '30 days', unit_cost: 35 }],
  '6B00': [{ medicine_name: 'Alprazolam 0.25mg', dosage: '1 tab', frequency: 'BID', duration: '14 days', unit_cost: 28 }],
  'DA91': [{ medicine_name: 'Hydrocortisone Cream 1%', dosage: 'Apply thin layer', frequency: 'BID', duration: '7 days', unit_cost: 55 }, { medicine_name: 'Cetirizine 10mg', dosage: '1 tab', frequency: 'OD night', duration: '7 days', unit_cost: 10 }],
  'CB01': [{ medicine_name: 'Salbutamol Inhaler', dosage: '2 puffs', frequency: 'QID', duration: '14 days', unit_cost: 180 }],
  'JD9Z': [{ medicine_name: 'Betamethasone Ear Drops', dosage: '3 drops each ear', frequency: 'BID', duration: '5 days', unit_cost: 45 }],
};
const DEFAULT_MEDICINES = [
  { medicine_name: 'Paracetamol 500mg', dosage: '1 tab', frequency: 'TID', duration: '5 days', unit_cost: 12 },
  { medicine_name: 'Vitamin C 500mg', dosage: '1 tab', frequency: 'OD', duration: '7 days', unit_cost: 8 },
];

// ─── Prescriptions: Doctor creates ───────────────────────────────────────────
app.post('/api/prescriptions', authenticateToken, requireRole('doctor'), (req, res) => {
  const { patientId, icdCode, icdName, tm2Code, diagnosisNotes, medicines } = req.body;
  if (!patientId || !icdCode) return res.status(400).json({ error: 'patientId and icdCode required.' });

  const patient = db.prepare('SELECT id FROM users WHERE id = ? AND user_type = ?').get(patientId, 'client');
  if (!patient) return res.status(404).json({ error: 'Patient not found.' });

  // Use provided medicines, fall back to ICD lookup, fall back to defaults
  let items = medicines && medicines.length > 0
    ? medicines
    : (ICD_MEDICINE_MAP[icdCode] ?? DEFAULT_MEDICINES);

  const totalCost = items.reduce((s, m) => s + (m.unit_cost || 0), 0);
  const presId = `pres_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

  db.prepare(`
    INSERT INTO prescriptions (id, patient_id, doctor_id, doctor_name, icd_code, icd_name, tm2_code, diagnosis_notes, total_cost)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(presId, patientId, req.user.id, req.user.name, icdCode, icdName, tm2Code || null, diagnosisNotes || null, totalCost);

  const insertItem = db.prepare(`
    INSERT INTO prescription_items (id, prescription_id, medicine_name, dosage, frequency, duration, unit_cost, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const m of items) {
    const itemId = `item_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    insertItem.run(itemId, presId, m.medicine_name, m.dosage, m.frequency, m.duration, m.unit_cost || 0, m.notes || null);
  }
  res.status(201).json({ message: 'Prescription created.', prescriptionId: presId, totalCost });
});

// ─── Prescriptions: Doctor views his own ─────────────────────────────────────
app.get('/api/prescriptions/mine', authenticateToken, requireRole('doctor'), (req, res) => {
  const rows = db.prepare(`
    SELECT p.*, u.name AS patient_name, u.email AS patient_email
    FROM prescriptions p JOIN users u ON p.patient_id = u.id
    WHERE p.doctor_id = ? ORDER BY p.created_at DESC
  `).all(req.user.id);
  const result = rows.map(p => ({
    ...p,
    items: db.prepare('SELECT * FROM prescription_items WHERE prescription_id = ?').all(p.id),
  }));
  res.json(result);
});

// ─── Prescriptions: ICD medicine suggestions (doctor) ─────────────────────────
app.get('/api/prescriptions/medicines/:icdCode', authenticateToken, (req, res) => {
  const meds = ICD_MEDICINE_MAP[req.params.icdCode] ?? DEFAULT_MEDICINES;
  res.json(meds);
});

// ─── Prescriptions: Patient views own prescriptions ──────────────────────────
app.get('/api/prescriptions/patient', authenticateToken, requireRole('client'), (req, res) => {
  const rows = db.prepare(`
    SELECT p.*, u.name AS doctor_name_full, u.specialization AS doctor_specialization
    FROM prescriptions p JOIN users u ON p.doctor_id = u.id
    WHERE p.patient_id = ? ORDER BY p.created_at DESC
  `).all(req.user.id);
  const result = rows.map(p => ({
    ...p,
    items: db.prepare('SELECT * FROM prescription_items WHERE prescription_id = ?').all(p.id),
  }));
  res.json(result);
});

// ─── Prescriptions: Pharmacist views all pending/paid ─────────────────────────
app.get('/api/prescriptions/pharmacy', authenticateToken, requireRole('pharmacist'), (req, res) => {
  const status = req.query.status || 'paid'; // paid = ready to dispense
  const rows = db.prepare(`
    SELECT p.*, u.name AS patient_name, u.email AS patient_email, u.id AS patient_ref_id
    FROM prescriptions p JOIN users u ON p.patient_id = u.id
    WHERE p.status = ? ORDER BY p.created_at DESC
  `).all(status);
  const result = rows.map(p => ({
    ...p,
    items: db.prepare('SELECT * FROM prescription_items WHERE prescription_id = ?').all(p.id),
  }));
  res.json(result);
});

// ─── Payment: Patient pays for prescription (mock gateway) ────────────────────
app.post('/api/prescriptions/:id/pay', authenticateToken, requireRole('client'), (req, res) => {
  const pres = db.prepare('SELECT * FROM prescriptions WHERE id = ?').get(req.params.id);
  if (!pres) return res.status(404).json({ error: 'Prescription not found.' });
  if (pres.patient_id !== req.user.id) return res.status(403).json({ error: 'This prescription does not belong to you.' });
  if (pres.paid) return res.status(400).json({ error: 'Already paid.' });

  const { paymentMethod } = req.body;
  // Mock: simulate payment success
  const txnId = `TXN${Date.now()}`;
  db.prepare(`UPDATE prescriptions SET paid = 1, paid_at = datetime('now'), status = 'paid' WHERE id = ?`).run(req.params.id);
  res.json({
    success: true,
    message: `Payment of ₹${pres.total_cost.toFixed(2)} successful.`,
    transactionId: txnId,
    method: paymentMethod ?? 'UPI',
  });
});

// ─── Dispense: Pharmacist verifies clientId + dispenses ───────────────────────
app.patch('/api/prescriptions/:id/dispense', authenticateToken, requireRole('pharmacist'), (req, res) => {
  const { clientId } = req.body;
  if (!clientId) return res.status(400).json({ error: 'clientId is required for verification.' });

  const pres = db.prepare('SELECT * FROM prescriptions WHERE id = ?').get(req.params.id);
  if (!pres) return res.status(404).json({ error: 'Prescription not found.' });
  if (pres.patient_id !== clientId) return res.status(403).json({ error: '❌ Patient ID does not match. Cannot dispense.' });
  if (!pres.paid) return res.status(402).json({ error: 'Payment pending. Patient must pay before medicine is dispensed.' });
  if (pres.status === 'dispensed') return res.status(400).json({ error: 'Already dispensed.' });

  db.prepare(`UPDATE prescriptions SET status = 'dispensed', dispensed_at = datetime('now') WHERE id = ?`).run(req.params.id);
  res.json({ success: true, message: '✅ Medicine dispensed successfully.' });
});

// ─── Doctors: List by medical system ────────────────────────────────────────
// Maps UI medical-system names → LIKE patterns against specialization column
const SYSTEM_KEYWORD_MAP = {
  'Allopathy': ['general physician', 'cardiolog', 'neurolog', 'dermatolog', 'orthoped', 'pediatr', 'psychiatr', 'gynecolog', 'surgeon', 'mbbs', 'md –', 'ms –'],
  'Ayurveda': ['ayurveda', 'ayurvedic', 'bams', 'panchakarma', 'kayachikitsa', 'shalyatantra'],
  'Homeopathy': ['homeopathy', 'homoeopathy', 'homeo', 'bhms'],
  'Siddha': ['siddha', 'bsms', 'kudineer'],
  'Unani': ['unani', 'bums', 'ilaj'],
  'Naturopathy': ['naturopath', 'yoga', 'bnys', 'nature cure'],
};

app.get('/api/doctors', authenticateToken, (req, res) => {
  const { system } = req.query;
  const keywords = system ? SYSTEM_KEYWORD_MAP[system] : null;

  let sql = `SELECT id, name, email, specialization, hospital, license_no, gender, age
             FROM users WHERE user_type = 'doctor'`;
  let params = [];

  if (keywords && keywords.length > 0) {
    const conditions = keywords.map(() => 'LOWER(specialization) LIKE ?').join(' OR ');
    sql += ` AND (${conditions})`;
    params = keywords.map(k => `%${k}%`);
  }

  sql += ' ORDER BY name ASC';
  const doctors = db.prepare(sql).all(...params);
  res.json(doctors);
});

// ─── Consultations: Client requests a consultation ───────────────────────────
// Ensure table exists (safe to call even if already created)
db.exec(`
  CREATE TABLE IF NOT EXISTS consultations (
    id              TEXT PRIMARY KEY,
    client_id       TEXT NOT NULL,
    client_name     TEXT NOT NULL,
    doctor_id       TEXT NOT NULL,
    medical_system  TEXT NOT NULL,
    message         TEXT,
    status          TEXT DEFAULT 'pending',
    responded_at    TEXT,
    created_at      TEXT DEFAULT (datetime('now'))
  );
`);

app.post('/api/consultations', authenticateToken, requireRole('client'), (req, res) => {
  try {
    const { doctorId, medicalSystem, message } = req.body;
    if (!doctorId || !medicalSystem) {
      return res.status(400).json({ error: 'doctorId and medicalSystem are required.' });
    }
    const doctor = db.prepare("SELECT id FROM users WHERE id = ? AND user_type = 'doctor'").get(doctorId);
    if (!doctor) return res.status(404).json({ error: 'Doctor not found.' });

    const client = db.prepare('SELECT id, name FROM users WHERE id = ?').get(req.user.id);
    const id = `consult_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    db.prepare(`
      INSERT INTO consultations (id, client_id, client_name, doctor_id, medical_system, message)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, req.user.id, client?.name ?? 'Unknown', doctorId, medicalSystem, message?.trim() || null);

    res.status(201).json({ message: '\u2705 Consultation request sent successfully!', id });
  } catch (err) {
    console.error('POST /api/consultations error:', err.message);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// ─── Consultations: Doctor views their requests ───────────────────────────────
app.get('/api/consultations/doctor', authenticateToken, requireRole('doctor'), (req, res) => {
  try {
    const rows = db.prepare(`
      SELECT c.id, c.client_id, c.client_name, c.medical_system, c.message, c.status, c.created_at, c.responded_at,
             u.email AS client_email, u.age, u.gender, u.blood_group, u.phone
      FROM consultations c
      JOIN users u ON u.id = c.client_id
      WHERE c.doctor_id = ?
      ORDER BY c.created_at DESC
    `).all(req.user.id);
    res.json(rows);
  } catch (err) {
    console.error('GET /api/consultations/doctor error:', err.message);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// ─── Consultations: Doctor accepts / rejects ──────────────────────────────────
app.patch('/api/consultations/:id/status', authenticateToken, requireRole('doctor'), (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['accepted', 'rejected'];
    if (!allowed.includes(status)) return res.status(400).json({ error: 'Status must be accepted or rejected.' });
    const consult = db.prepare('SELECT * FROM consultations WHERE id = ?').get(req.params.id);
    if (!consult) return res.status(404).json({ error: 'Consultation not found.' });
    if (consult.doctor_id !== req.user.id) return res.status(403).json({ error: 'Access denied.' });
    db.prepare(`UPDATE consultations SET status=?, responded_at=datetime('now') WHERE id=?`).run(status, req.params.id);
    res.json({ success: true, message: `Consultation ${status}.` });
  } catch (err) {
    console.error('PATCH /api/consultations/:id/status error:', err.message);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// ─── Consultations: Client views their own requests ───────────────────────────
app.get('/api/consultations/mine', authenticateToken, requireRole('client'), (req, res) => {
  try {
    const rows = db.prepare(`
      SELECT c.id, c.medical_system, c.message, c.status, c.created_at, c.responded_at,
             u.name AS doctor_name, u.specialization, u.hospital
      FROM consultations c
      JOIN users u ON u.id = c.doctor_id
      WHERE c.client_id = ?
      ORDER BY c.created_at DESC
    `).all(req.user.id);
    res.json(rows);
  } catch (err) {
    console.error('GET /api/consultations/mine error:', err.message);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// ─── Health ───────────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ status: 'ok', db: DB_PATH, timestamp: new Date().toISOString() }));

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n🏥 HealthBridge API  →  http://localhost:${PORT}`);
  console.log(`📦 Database          →  ${DB_PATH}`);
  console.log(`🔑 JWT Auth Enabled`);
  console.log(`👤 Roles: patient | doctor | pharmacist | learner | admin`);
  console.log(`🩺 Medical Issues:   /api/medical-issues`);
  console.log(`👥 Clients:          /api/clients\n`);
});
