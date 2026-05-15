import { SymptomIcdMatch } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// Comprehensive Symptom → ICD-11 Code Mapping
// Source: WHO ICD-11 (2025 release) & common clinical terminologies
// ─────────────────────────────────────────────────────────────────────────────

export interface SymptomEntry {
    keywords: string[];           // All words that should match this entry
    icd_code: string;
    icd_name: string;
    icd_description: string;
    icd_chapter: string;
}

export const SYMPTOM_ICD_MAP: SymptomEntry[] = [
    // ── Fever & Temperature ──────────────────────────────────────────────────
    {
        keywords: ['fever', 'high temperature', 'pyrexia', 'febrile', 'temperature', 'hot'],
        icd_code: 'MG26',
        icd_name: 'Fever, unspecified',
        icd_description: 'Abnormal body temperature elevation above normal range (>37.5°C / 99.5°F).',
        icd_chapter: 'Symptoms & Signs — General',
    },
    {
        keywords: ['chills', 'shivering', 'rigors', 'rigor'],
        icd_code: 'MG26.0',
        icd_name: 'Fever with chills',
        icd_description: 'Fever accompanied by shaking chills and rigors.',
        icd_chapter: 'Symptoms & Signs — General',
    },
    // ── Head ─────────────────────────────────────────────────────────────────
    {
        keywords: ['headache', 'head pain', 'head ache', 'migraine', 'head hurts', 'throbbing head'],
        icd_code: 'MG30',
        icd_name: 'Headache, unspecified',
        icd_description: 'Pain in the head, often presenting as throbbing, pressure, or constant ache.',
        icd_chapter: 'Symptoms & Signs — Nervous System',
    },
    {
        keywords: ['migraine', 'aura', 'visual disturbance with headache', 'hemiplegic migraine'],
        icd_code: '8A80',
        icd_name: 'Migraine',
        icd_description: 'Recurrent headache disorder with moderate to severe throbbing pain, often with nausea and sensitivity to light.',
        icd_chapter: 'Diseases of the Nervous System',
    },
    {
        keywords: ['dizziness', 'dizzy', 'vertigo', 'spinning', 'lightheaded', 'light headed', 'woozy', 'giddiness'],
        icd_code: 'MB48',
        icd_name: 'Dizziness and giddiness',
        icd_description: 'Sensation of whirling or loss of balance with or without rotational sensation.',
        icd_chapter: 'Symptoms & Signs — Nervous System',
    },
    {
        keywords: ['fainting', 'syncope', 'collapse', 'blackout', 'loss of consciousness', 'passed out', 'faint'],
        icd_code: 'MB40',
        icd_name: 'Syncope and collapse',
        icd_description: 'Sudden temporary loss of consciousness and postural tone due to reduced cerebral blood flow.',
        icd_chapter: 'Symptoms & Signs — Nervous System',
    },
    {
        keywords: ['numbness', 'tingling', 'pins and needles', 'paraesthesia', 'paresthesia', 'numb'],
        icd_code: 'MB52',
        icd_name: 'Abnormal skin sensation',
        icd_description: 'Numbness, tingling, or abnormal skin sensations including paraesthesia.',
        icd_chapter: 'Symptoms & Signs — Nervous System',
    },
    {
        keywords: ['seizure', 'epilepsy', 'convulsion', 'fits', 'fit', 'epileptic'],
        icd_code: '8A61',
        icd_name: 'Epilepsy, unspecified',
        icd_description: 'Recurrent unprovoked seizures due to abnormal brain electrical activity.',
        icd_chapter: 'Diseases of the Nervous System',
    },
    {
        keywords: ['memory loss', 'forgetfulness', 'dementia', 'confusion', 'amnesia', 'forgetting', 'memory problem'],
        icd_code: '6D80',
        icd_name: 'Dementia, unspecified',
        icd_description: 'Progressive decline in memory, language, problem-solving and other cognitive functions.',
        icd_chapter: 'Mental, Behavioural or Neurodevelopmental Disorders',
    },
    // ── Respiratory ──────────────────────────────────────────────────────────
    {
        keywords: ['cough', 'coughing', 'dry cough', 'wet cough', 'productive cough', 'persistent cough'],
        icd_code: 'MD11',
        icd_name: 'Cough',
        icd_description: 'Sudden expulsion of air from the lungs, commonly caused by irritation of the airways.',
        icd_chapter: 'Symptoms & Signs — Respiratory',
    },
    {
        keywords: ['shortness of breath', 'breathlessness', 'dyspnoea', 'dyspnea', 'difficulty breathing', 'cant breathe', "can't breathe", 'breathless'],
        icd_code: 'MD11.0',
        icd_name: 'Dyspnoea (Shortness of breath)',
        icd_description: 'Subjective sensation of breathing discomfort or air hunger.',
        icd_chapter: 'Symptoms & Signs — Respiratory',
    },
    {
        keywords: ['wheezing', 'wheeze', 'asthma', 'bronchospasm'],
        icd_code: 'CA23',
        icd_name: 'Asthma, unspecified',
        icd_description: 'Chronic inflammatory disease of the airways characterised by episodic wheezing and breathlessness.',
        icd_chapter: 'Diseases of the Respiratory System',
    },
    {
        keywords: ['cold', 'common cold', 'runny nose', 'nasal congestion', 'blocked nose', 'sneezing', 'stuffy nose', 'rhinorrhoea', 'rhinorrhea'],
        icd_code: 'CA05',
        icd_name: 'Acute nasopharyngitis (Common cold)',
        icd_description: 'Viral infection of the upper respiratory tract causing runny nose, sneezing and congestion.',
        icd_chapter: 'Diseases of the Respiratory System',
    },
    {
        keywords: ['flu', 'influenza', 'flu like', 'flu-like', 'grippe', 'body ache fever'],
        icd_code: '1E31',
        icd_name: 'Influenza',
        icd_description: 'Acute viral respiratory infection with fever, muscle aches, headache and fatigue.',
        icd_chapter: 'Infectious or Parasitic Diseases',
    },
    {
        keywords: ['sore throat', 'throat pain', 'pharyngitis', 'tonsillitis', 'strep throat', 'throat ache'],
        icd_code: 'CA08',
        icd_name: 'Acute pharyngitis',
        icd_description: 'Inflammation of the pharynx commonly causing pain, redness and difficulty swallowing.',
        icd_chapter: 'Diseases of the Respiratory System',
    },
    {
        keywords: ['pneumonia', 'chest infection', 'lung infection', 'lower respiratory infection'],
        icd_code: 'CA40',
        icd_name: 'Pneumonia, unspecified',
        icd_description: 'Infection of the lung tissue with inflammation of the alveoli.',
        icd_chapter: 'Diseases of the Respiratory System',
    },
    // ── Cardiovascular ───────────────────────────────────────────────────────
    {
        keywords: ['chest pain', 'chest tightness', 'chest pressure', 'chest discomfort', 'angina'],
        icd_code: 'MD81',
        icd_name: 'Chest pain, unspecified',
        icd_description: 'Pain or discomfort in the chest region, which may be cardiac or non-cardiac in origin.',
        icd_chapter: 'Symptoms & Signs — Circulatory',
    },
    {
        keywords: ['high blood pressure', 'hypertension', 'elevated bp', 'blood pressure high', 'htn'],
        icd_code: 'BA00',
        icd_name: 'Essential hypertension',
        icd_description: 'Persistently elevated arterial blood pressure (≥140/90 mmHg) with no identifiable cause.',
        icd_chapter: 'Diseases of the Circulatory System',
    },
    {
        keywords: ['heart attack', 'myocardial infarction', 'cardiac arrest', 'heart failure'],
        icd_code: 'BA80',
        icd_name: 'Acute myocardial infarction',
        icd_description: 'Blockage of blood supply to part of the heart muscle, causing tissue death.',
        icd_chapter: 'Diseases of the Circulatory System',
    },
    {
        keywords: ['palpitation', 'palpitations', 'racing heart', 'fast heart', 'irregular heartbeat', 'heart flutter'],
        icd_code: 'BC11',
        icd_name: 'Palpitations',
        icd_description: 'Awareness of the heartbeat, often described as rapid, pounding, or irregular.',
        icd_chapter: 'Symptoms & Signs — Circulatory',
    },
    // ── Digestive ────────────────────────────────────────────────────────────
    {
        keywords: ['abdominal pain', 'stomach pain', 'tummy ache', 'stomach ache', 'belly pain', 'abdomen pain'],
        icd_code: 'MD81.0',
        icd_name: 'Abdominal pain, unspecified',
        icd_description: 'Pain in the abdominal region which can originate from multiple organ systems.',
        icd_chapter: 'Symptoms & Signs — Digestive',
    },
    {
        keywords: ['nausea', 'nauseous', 'feeling sick', 'queasy', 'stomach upset'],
        icd_code: 'MD90.0',
        icd_name: 'Nausea',
        icd_description: 'Unpleasant sensation in the stomach with an urge to vomit.',
        icd_chapter: 'Symptoms & Signs — Digestive',
    },
    {
        keywords: ['vomiting', 'vomit', 'throwing up', 'emesis', 'retching'],
        icd_code: 'MD90.1',
        icd_name: 'Vomiting',
        icd_description: 'Involuntary forceful expulsion of gastric contents through the mouth.',
        icd_chapter: 'Symptoms & Signs — Digestive',
    },
    {
        keywords: ['diarrhoea', 'diarrhea', 'loose stools', 'loose motions', 'watery stool', 'loose motion', 'runs'],
        icd_code: 'DA91',
        icd_name: 'Diarrhoea, unspecified',
        icd_description: 'Frequent passage of loose, watery stools (≥3 times/day).',
        icd_chapter: 'Diseases of the Digestive System',
    },
    {
        keywords: ['constipation', 'constipated', 'difficulty passing stool', 'no bowel movement', 'hard stool'],
        icd_code: 'DA30',
        icd_name: 'Constipation, unspecified',
        icd_description: 'Infrequent bowel movements or difficult defecation with hard dry stools.',
        icd_chapter: 'Diseases of the Digestive System',
    },
    {
        keywords: ['heartburn', 'acid reflux', 'gerd', 'indigestion', 'acidity', 'burning stomach'],
        icd_code: 'DA40',
        icd_name: 'Gastro-oesophageal reflux disease',
        icd_description: 'Reflux of stomach acid into the oesophagus causing burning sensation (heartburn).',
        icd_chapter: 'Diseases of the Digestive System',
    },
    {
        keywords: ['bloating', 'bloated', 'flatulence', 'gas', 'wind', 'abdominal distension'],
        icd_code: 'DA07',
        icd_name: 'Flatulence and related conditions',
        icd_description: 'Accumulation of gas in the digestive tract causing discomfort, bloating or flatulence.',
        icd_chapter: 'Diseases of the Digestive System',
    },
    {
        keywords: ['jaundice', 'yellow skin', 'yellow eyes', 'icterus', 'yellowing'],
        icd_code: 'ME05',
        icd_name: 'Jaundice, unspecified',
        icd_description: 'Yellowing of the skin and whites of the eyes due to elevated bilirubin levels.',
        icd_chapter: 'Symptoms & Signs — Digestive',
    },
    // ── Musculoskeletal ──────────────────────────────────────────────────────
    {
        keywords: ['back pain', 'lower back pain', 'backache', 'lumbago', 'back ache', 'spine pain'],
        icd_code: 'ME84',
        icd_name: 'Back pain, unspecified',
        icd_description: 'Pain in the lumbar, thoracic or cervical region of the spine.',
        icd_chapter: 'Diseases of the Musculoskeletal System',
    },
    {
        keywords: ['joint pain', 'arthritis', 'joint ache', 'knee pain', 'hip pain', 'shoulder pain', 'joint swelling', 'arthralgia'],
        icd_code: 'FA01',
        icd_name: 'Arthralgia (Joint pain)',
        icd_description: 'Pain in one or more joints without confirmed inflammatory disease.',
        icd_chapter: 'Diseases of the Musculoskeletal System',
    },
    {
        keywords: ['muscle pain', 'myalgia', 'body ache', 'muscle ache', 'muscle soreness', 'muscle cramp', 'cramps'],
        icd_code: 'ME84.1',
        icd_name: 'Myalgia (Muscle pain)',
        icd_description: 'Pain in one or more muscles, commonly associated with infections, overuse or medication.',
        icd_chapter: 'Diseases of the Musculoskeletal System',
    },
    {
        keywords: ['swelling', 'oedema', 'edema', 'swollen', 'water retention', 'puffiness', 'puffy'],
        icd_code: 'ME86',
        icd_name: 'Oedema, unspecified',
        icd_description: 'Accumulation of excess fluid in body tissues causing swelling.',
        icd_chapter: 'Symptoms & Signs — General',
    },
    // ── General / Systemic ───────────────────────────────────────────────────
    {
        keywords: ['fatigue', 'tiredness', 'exhaustion', 'weakness', 'lethargy', 'tired', 'low energy', 'fatigue'],
        icd_code: 'MG22',
        icd_name: 'Fatigue',
        icd_description: 'Persistent physical and/or mental exhaustion not relieved by rest.',
        icd_chapter: 'Symptoms & Signs — General',
    },
    {
        keywords: ['weight loss', 'losing weight', 'unexplained weight loss', 'weight reduction'],
        icd_code: '5B81',
        icd_name: 'Abnormal weight loss',
        icd_description: 'Unexplained reduction in body weight exceeding 5% in 6–12 months.',
        icd_chapter: 'Endocrine, Nutritional or Metabolic Diseases',
    },
    {
        keywords: ['weight gain', 'obesity', 'overweight', 'obese', 'gaining weight'],
        icd_code: '5B80',
        icd_name: 'Obesity, unspecified',
        icd_description: 'Excessive body fat accumulation (BMI ≥30) that may impair health.',
        icd_chapter: 'Endocrine, Nutritional or Metabolic Diseases',
    },
    // ── Metabolic / Endocrine ─────────────────────────────────────────────────
    {
        keywords: ['diabetes', 'diabetic', 'high blood sugar', 'blood sugar', 'hyperglycaemia', 'excessive thirst', 'excessive urination', 'polyuria', 'polydipsia'],
        icd_code: '5A10',
        icd_name: 'Type 2 diabetes mellitus, without complications',
        icd_description: 'Metabolic disorder characterised by high blood sugar, insulin resistance and relative lack of insulin.',
        icd_chapter: 'Endocrine, Nutritional or Metabolic Diseases',
    },
    {
        keywords: ['thyroid', 'hypothyroid', 'hyperthyroid', 'thyroid problem', 'thyroid disorder', 'goitre'],
        icd_code: '5A00',
        icd_name: 'Thyroid disorder, unspecified',
        icd_description: 'Disorders of thyroid gland function including hypothyroidism and hyperthyroidism.',
        icd_chapter: 'Endocrine, Nutritional or Metabolic Diseases',
    },
    // ── Skin ────────────────────────────────────────────────────────────────
    {
        keywords: ['rash', 'skin rash', 'hives', 'urticaria', 'skin irritation', 'redness', 'skin redness'],
        icd_code: 'EA90',
        icd_name: 'Rash and other nonspecific skin eruption',
        icd_description: 'Sudden appearance of spots, redness or other changes in skin texture/colour.',
        icd_chapter: 'Diseases of the Skin',
    },
    {
        keywords: ['itching', 'itchy', 'pruritus', 'itch', 'scratching', 'skin itch'],
        icd_code: 'EK02',
        icd_name: 'Pruritus, unspecified',
        icd_description: 'Sensation that provokes the desire to scratch, originating in the skin.',
        icd_chapter: 'Diseases of the Skin',
    },
    {
        keywords: ['hair loss', 'alopecia', 'baldness', 'losing hair', 'hair fall', 'hairfall'],
        icd_code: 'ED90',
        icd_name: 'Alopecia, unspecified',
        icd_description: 'Partial or complete loss of hair from the scalp or body.',
        icd_chapter: 'Diseases of the Skin',
    },
    // ── Urogenital ──────────────────────────────────────────────────────────
    {
        keywords: ['urination pain', 'painful urination', 'burning urination', 'dysuria', 'uti', 'urinary tract infection'],
        icd_code: 'GC13',
        icd_name: 'Dysuria (Painful urination)',
        icd_description: 'Pain, discomfort or burning sensation during urination, commonly caused by UTI.',
        icd_chapter: 'Diseases of the Genitourinary System',
    },
    {
        keywords: ['frequent urination', 'urinary frequency', 'increased urination', 'urinate often', 'frequent peeing'],
        icd_code: 'MF82',
        icd_name: 'Urinary frequency',
        icd_description: 'Abnormally frequent urination, typically >8 times in 24 hours.',
        icd_chapter: 'Symptoms & Signs — Urogenital',
    },
    // ── Eye ──────────────────────────────────────────────────────────────────
    {
        keywords: ['eye pain', 'eye ache', 'eye redness', 'red eye', 'conjunctivitis', 'pink eye', 'sore eye', 'eye discharge'],
        icd_code: '9A00',
        icd_name: 'Conjunctivitis, unspecified',
        icd_description: 'Inflammation of the conjunctiva causing redness, pain and discharge.',
        icd_chapter: 'Diseases of the Eye or Adnexa',
    },
    {
        keywords: ['blurred vision', 'vision problem', 'blurry vision', 'double vision', 'vision loss', 'visual impairment'],
        icd_code: '9B11',
        icd_name: 'Visual impairment, unspecified',
        icd_description: 'Reduction in visual acuity or visual field affecting daily functioning.',
        icd_chapter: 'Diseases of the Eye or Adnexa',
    },
    // ── Ear ──────────────────────────────────────────────────────────────────
    {
        keywords: ['ear pain', 'earache', 'otalgia', 'ear ache', 'ear infection'],
        icd_code: 'AB10',
        icd_name: 'Otalgia (Ear pain)',
        icd_description: 'Pain in the ear, which may originate from the ear itself or be referred from neighbouring structures.',
        icd_chapter: 'Diseases of the Ear or Mastoid Process',
    },
    {
        keywords: ['hearing loss', 'deafness', 'hard of hearing', 'hearing problem', 'ringing ears', 'tinnitus'],
        icd_code: 'AB54',
        icd_name: 'Hearing loss, unspecified',
        icd_description: 'Reduced ability to hear sounds in one or both ears.',
        icd_chapter: 'Diseases of the Ear or Mastoid Process',
    },
    // ── Mental Health ────────────────────────────────────────────────────────
    {
        keywords: ['anxiety', 'anxious', 'worry', 'panic attack', 'panic', 'restlessness', 'nervousness', 'nervous'],
        icd_code: '6B00',
        icd_name: 'Generalised anxiety disorder',
        icd_description: 'Persistent excessive worry about various everyday matters, difficult to control.',
        icd_chapter: 'Mental, Behavioural or Neurodevelopmental Disorders',
    },
    {
        keywords: ['depression', 'depressed', 'sadness', 'low mood', 'hopelessness', 'feeling sad', 'hopeless', 'suicidal'],
        icd_code: '6A70',
        icd_name: 'Single episode depressive disorder',
        icd_description: 'Persistent low mood, loss of interest and pleasure, reduced energy lasting ≥2 weeks.',
        icd_chapter: 'Mental, Behavioural or Neurodevelopmental Disorders',
    },
    {
        keywords: ['insomnia', 'sleep problem', 'cant sleep', "can't sleep", 'difficulty sleeping', 'sleeplessness', 'sleep disturbance', 'sleep disorder'],
        icd_code: '7A00',
        icd_name: 'Chronic insomnia',
        icd_description: 'Persistent difficulty initiating or maintaining sleep occurring ≥3 nights/week for ≥3 months.',
        icd_chapter: 'Sleep-Wake Disorders',
    },
    // ── Infection ────────────────────────────────────────────────────────────
    {
        keywords: ['covid', 'covid-19', 'coronavirus', 'sars-cov-2', 'covid19'],
        icd_code: 'RA01',
        icd_name: 'COVID-19',
        icd_description: 'Infectious disease caused by SARS-CoV-2 virus with respiratory and systemic manifestations.',
        icd_chapter: 'Infectious or Parasitic Diseases',
    },
    {
        keywords: ['malaria', 'malarial fever', 'paludism'],
        icd_code: '1F40',
        icd_name: 'Malaria, unspecified',
        icd_description: 'Parasitic disease transmitted by Anopheles mosquitoes causing fever and systemic illness.',
        icd_chapter: 'Infectious or Parasitic Diseases',
    },
    {
        keywords: ['dengue', 'dengue fever', 'breakbone fever'],
        icd_code: '1D20',
        icd_name: 'Dengue fever',
        icd_description: 'Mosquito-borne viral infection causing high fever, severe headache, muscle and joint pain.',
        icd_chapter: 'Infectious or Parasitic Diseases',
    },
    {
        keywords: ['typhoid', 'typhoid fever', 'enteric fever'],
        icd_code: '1A07',
        icd_name: 'Typhoid fever',
        icd_description: 'Systemic infection caused by Salmonella Typhi with sustained fever and gastrointestinal symptoms.',
        icd_chapter: 'Infectious or Parasitic Diseases',
    },
    // ── Tuberculosis & Chronic Infections ────────────────────────────────────
    {
        keywords: ['tuberculosis', 'tb', 'pulmonary tb', 'koch disease', 'phthisis'],
        icd_code: '1B10',
        icd_name: 'Pulmonary tuberculosis',
        icd_description: 'Infectious disease caused by Mycobacterium tuberculosis, primarily affecting the lungs.',
        icd_chapter: 'Infectious or Parasitic Diseases',
    },
    {
        keywords: ['hiv', 'aids', 'hiv positive', 'hiv infection', 'human immunodeficiency'],
        icd_code: '1C62',
        icd_name: 'HIV disease',
        icd_description: 'Infection by the Human Immunodeficiency Virus causing progressive immune deficiency.',
        icd_chapter: 'Infectious or Parasitic Diseases',
    },
    {
        keywords: ['hepatitis b', 'hbv', 'hepatitis b virus', 'viral hepatitis b'],
        icd_code: '1E50',
        icd_name: 'Chronic hepatitis B',
        icd_description: 'Persistent infection of the liver caused by Hepatitis B virus.',
        icd_chapter: 'Infectious or Parasitic Diseases',
    },
    {
        keywords: ['hepatitis c', 'hcv', 'hepatitis c virus', 'viral hepatitis c'],
        icd_code: '1E51',
        icd_name: 'Chronic hepatitis C',
        icd_description: 'Persistent infection of the liver caused by Hepatitis C virus.',
        icd_chapter: 'Infectious or Parasitic Diseases',
    },
    {
        keywords: ['chickenpox', 'varicella', 'chicken pox', 'pox'],
        icd_code: '1E90',
        icd_name: 'Varicella (Chickenpox)',
        icd_description: 'Highly contagious viral disease caused by Varicella-Zoster virus with blister-like rash.',
        icd_chapter: 'Infectious or Parasitic Diseases',
    },
    {
        keywords: ['measles', 'rubeola', 'morbilli'],
        icd_code: '1F03',
        icd_name: 'Measles',
        icd_description: 'Highly contagious viral infection causing fever, rash, and respiratory symptoms.',
        icd_chapter: 'Infectious or Parasitic Diseases',
    },
    {
        keywords: ['mumps', 'parotitis', 'mumps virus'],
        icd_code: '1D80',
        icd_name: 'Mumps',
        icd_description: 'Viral infection causing painful swelling of parotid salivary glands.',
        icd_chapter: 'Infectious or Parasitic Diseases',
    },
    {
        keywords: ['cholera', 'rice water stool', 'vibrio cholerae'],
        icd_code: '1A00',
        icd_name: 'Cholera',
        icd_description: 'Acute diarrhoeal infection caused by Vibrio cholerae leading to severe dehydration.',
        icd_chapter: 'Infectious or Parasitic Diseases',
    },
    // ── Neoplasms / Cancer ────────────────────────────────────────────────────
    {
        keywords: ['cancer', 'tumour', 'tumor', 'malignancy', 'carcinoma', 'neoplasm', 'malignant'],
        icd_code: '2C90',
        icd_name: 'Malignant neoplasm, unspecified',
        icd_description: 'Unspecified malignant tumour involving any organ or tissue.',
        icd_chapter: 'Neoplasms',
    },
    {
        keywords: ['breast cancer', 'breast tumour', 'breast lump', 'mammary carcinoma'],
        icd_code: '2C60',
        icd_name: 'Malignant neoplasm of breast',
        icd_description: 'Cancer arising in the breast tissue, most common cancer in women.',
        icd_chapter: 'Neoplasms',
    },
    {
        keywords: ['lung cancer', 'lung tumour', 'bronchogenic carcinoma', 'lung carcinoma'],
        icd_code: '2C25',
        icd_name: 'Malignant neoplasm of lung',
        icd_description: 'Cancer of the lung or bronchus, strongly associated with smoking.',
        icd_chapter: 'Neoplasms',
    },
    {
        keywords: ['colon cancer', 'colorectal cancer', 'bowel cancer', 'rectal cancer'],
        icd_code: '2B91',
        icd_name: 'Malignant neoplasm of colon',
        icd_description: 'Cancer arising in the large intestine (colon) or rectum.',
        icd_chapter: 'Neoplasms',
    },
    {
        keywords: ['cervical cancer', 'cervix cancer', 'uterine cervix cancer'],
        icd_code: '2C76',
        icd_name: 'Malignant neoplasm of cervix uteri',
        icd_description: 'Cancer of the uterine cervix, commonly associated with HPV infection.',
        icd_chapter: 'Neoplasms',
    },
    {
        keywords: ['blood cancer', 'leukaemia', 'leukemia', 'lymphoma', 'myeloma'],
        icd_code: '2B30',
        icd_name: 'Leukaemia, unspecified',
        icd_description: 'Cancer of the blood-forming tissues, affecting white blood cells.',
        icd_chapter: 'Neoplasms',
    },
    // ── Blood & Immune Disorders ──────────────────────────────────────────────
    {
        keywords: ['anaemia', 'anemia', 'low haemoglobin', 'low hemoglobin', 'pale', 'pallor'],
        icd_code: '3A00',
        icd_name: 'Anaemia, unspecified',
        icd_description: 'Deficiency of red blood cells or haemoglobin causing tissue hypoxia.',
        icd_chapter: 'Diseases of the Blood or Blood-forming Organs',
    },
    {
        keywords: ['sickle cell', 'sickle cell anaemia', 'sickle cell disease'],
        icd_code: '3A51',
        icd_name: 'Sickle cell disease',
        icd_description: 'Inherited blood disorder with abnormal haemoglobin causing vaso-occlusive crises.',
        icd_chapter: 'Diseases of the Blood or Blood-forming Organs',
    },
    {
        keywords: ['thalassaemia', 'thalassemia', 'beta thalassaemia'],
        icd_code: '3A50',
        icd_name: 'Thalassaemia',
        icd_description: 'Inherited blood disorder with reduced or absent haemoglobin production.',
        icd_chapter: 'Diseases of the Blood or Blood-forming Organs',
    },
    // ── Endocrine & Metabolic ────────────────────────────────────────────────
    {
        keywords: ['diabetes type 1', 'type 1 diabetes', 'juvenile diabetes', 'insulin dependent'],
        icd_code: '5A00',
        icd_name: 'Type 1 diabetes mellitus',
        icd_description: 'Autoimmune destruction of pancreatic beta cells causing absolute insulin deficiency.',
        icd_chapter: 'Endocrine, Nutritional or Metabolic Diseases',
    },
    {
        keywords: ['gout', 'uric acid', 'hyperuricaemia', 'hyperuricemia', 'gouty arthritis'],
        icd_code: 'FA25',
        icd_name: 'Gout',
        icd_description: 'Inflammatory arthritis caused by deposition of uric acid crystals in joints.',
        icd_chapter: 'Diseases of the Musculoskeletal System',
    },
    {
        keywords: ['high cholesterol', 'hypercholesterolaemia', 'hyperlipidaemia', 'dyslipidaemia', 'cholesterol'],
        icd_code: '5C80',
        icd_name: 'Hyperlipidaemia, unspecified',
        icd_description: 'Elevated levels of lipids (cholesterol, triglycerides) in the bloodstream.',
        icd_chapter: 'Endocrine, Nutritional or Metabolic Diseases',
    },
    {
        keywords: ['vitamin d deficiency', 'low vitamin d', 'rickets', 'osteomalacia'],
        icd_code: '5B57',
        icd_name: 'Vitamin D deficiency',
        icd_description: 'Inadequate levels of vitamin D leading to bone pain, muscle weakness, and skeletal deformity in children.',
        icd_chapter: 'Endocrine, Nutritional or Metabolic Diseases',
    },
    {
        keywords: ['anaemia iron deficiency', 'iron deficiency', 'low iron', 'ferritin low'],
        icd_code: '3A80',
        icd_name: 'Iron deficiency anaemia',
        icd_description: 'Anaemia caused by insufficient iron for haemoglobin synthesis.',
        icd_chapter: 'Diseases of the Blood or Blood-forming Organs',
    },
    // ── Neurological ─────────────────────────────────────────────────────────
    {
        keywords: ['stroke', 'cerebrovascular accident', 'cva', 'brain attack', 'brain stroke'],
        icd_code: '8B20',
        icd_name: 'Stroke, not specified as haemorrhage or infarction',
        icd_description: 'Sudden disruption of blood supply to part of the brain causing neurological deficits.',
        icd_chapter: 'Diseases of the Nervous System',
    },
    {
        keywords: ['parkinson', 'parkinsons disease', "parkinson's", 'tremor resting', 'bradykinesia'],
        icd_code: '8A00',
        icd_name: "Parkinson disease",
        icd_description: 'Progressive neurodegenerative disorder causing tremor, rigidity, and bradykinesia.',
        icd_chapter: 'Diseases of the Nervous System',
    },
    {
        keywords: ['alzheimer', 'alzheimers disease', "alzheimer's disease", 'dementia alzheimer'],
        icd_code: '8A20',
        icd_name: "Alzheimer disease",
        icd_description: 'Most common form of dementia with progressive decline in memory and cognitive function.',
        icd_chapter: 'Diseases of the Nervous System',
    },
    {
        keywords: ['sciatica', 'sciatic nerve pain', 'nerve pain leg', 'radiculopathy', 'disc prolapse'],
        icd_code: 'FA84',
        icd_name: 'Lumbosacral radiculopathy (Sciatica)',
        icd_description: 'Pain radiating along the sciatic nerve pathway from lower back to leg.',
        icd_chapter: 'Diseases of the Musculoskeletal System',
    },
    {
        keywords: ['carpal tunnel', 'wrist numbness', 'wrist pain nerve', 'median nerve compression'],
        icd_code: '8C10',
        icd_name: 'Carpal tunnel syndrome',
        icd_description: 'Compression of the median nerve at the wrist causing numbness and tingling in the hand.',
        icd_chapter: 'Diseases of the Nervous System',
    },
    {
        keywords: ['multiple sclerosis', 'ms disease', 'demyelinating disease'],
        icd_code: '8A40',
        icd_name: 'Multiple sclerosis',
        icd_description: 'Chronic autoimmune demyelinating disease of the CNS causing varied neurological symptoms.',
        icd_chapter: 'Diseases of the Nervous System',
    },
    // ── Mental Health ─────────────────────────────────────────────────────────
    {
        keywords: ['bipolar', 'bipolar disorder', 'manic depression', 'mania', 'manic episode'],
        icd_code: '6A60',
        icd_name: 'Bipolar type I disorder',
        icd_description: 'Mood disorder characterised by alternating manic and depressive episodes.',
        icd_chapter: 'Mental, Behavioural or Neurodevelopmental Disorders',
    },
    {
        keywords: ['schizophrenia', 'psychosis', 'psychotic', 'hallucination', 'delusion'],
        icd_code: '6A20',
        icd_name: 'Schizophrenia',
        icd_description: 'Severe mental disorder with persistent psychosis, hallucinations, and disorganised thinking.',
        icd_chapter: 'Mental, Behavioural or Neurodevelopmental Disorders',
    },
    {
        keywords: ['ocd', 'obsessive compulsive', 'compulsion', 'obsession', 'intrusive thoughts'],
        icd_code: '6B20',
        icd_name: 'Obsessive-compulsive disorder',
        icd_description: 'Disorder with recurring unwanted thoughts and repetitive behaviours.',
        icd_chapter: 'Mental, Behavioural or Neurodevelopmental Disorders',
    },
    {
        keywords: ['ptsd', 'post traumatic', 'post-traumatic stress', 'trauma reaction', 'flashback'],
        icd_code: '6B40',
        icd_name: 'Post-traumatic stress disorder',
        icd_description: 'Trauma-related disorder with flashbacks, hyperarousal, and avoidance after a traumatic event.',
        icd_chapter: 'Mental, Behavioural or Neurodevelopmental Disorders',
    },
    {
        keywords: ['autism', 'autism spectrum', 'asd', 'autistic', 'asperger'],
        icd_code: '6A02',
        icd_name: 'Autism spectrum disorder',
        icd_description: 'Neurodevelopmental condition with impaired social communication and restricted/repetitive behaviours.',
        icd_chapter: 'Mental, Behavioural or Neurodevelopmental Disorders',
    },
    {
        keywords: ['adhd', 'attention deficit', 'hyperactivity', 'attention deficit hyperactivity disorder'],
        icd_code: '6A05',
        icd_name: 'Attention deficit hyperactivity disorder',
        icd_description: 'Neurodevelopmental disorder characterised by inattention, hyperactivity, and impulsivity.',
        icd_chapter: 'Mental, Behavioural or Neurodevelopmental Disorders',
    },
    // ── Musculoskeletal ──────────────────────────────────────────────────────
    {
        keywords: ['fracture', 'broken bone', 'bone fracture', 'stress fracture'],
        icd_code: 'NE80',
        icd_name: 'Fracture of bone, unspecified',
        icd_description: 'Break in the continuity of a bone due to trauma or pathological conditions.',
        icd_chapter: 'Injury, Poisoning or Certain Other Consequences of External Causes',
    },
    {
        keywords: ['osteoporosis', 'brittle bones', 'bone density low', 'fragility fracture'],
        icd_code: 'FB83',
        icd_name: 'Osteoporosis, unspecified',
        icd_description: 'Reduced bone density leading to increased fracture risk.',
        icd_chapter: 'Diseases of the Musculoskeletal System',
    },
    {
        keywords: ['fibromyalgia', 'widespread pain', 'chronic pain syndrome', 'tender points'],
        icd_code: 'MG30.01',
        icd_name: 'Fibromyalgia',
        icd_description: 'Chronic condition with widespread musculoskeletal pain, fatigue, sleep, memory, and mood issues.',
        icd_chapter: 'Diseases of the Musculoskeletal System',
    },
    {
        keywords: ['neck pain', 'cervical pain', 'cervical spondylosis', 'neck ache', 'stiff neck'],
        icd_code: 'FA71',
        icd_name: 'Cervicalgia (Neck pain)',
        icd_description: 'Pain in the neck region often caused by muscle strain, disc disease, or cervical spondylosis.',
        icd_chapter: 'Diseases of the Musculoskeletal System',
    },
    // ── Reproductive & Gynecological ─────────────────────────────────────────
    {
        keywords: ['menstrual pain', 'dysmenorrhoea', 'painful periods', 'period pain', 'period cramps'],
        icd_code: 'GA34',
        icd_name: 'Dysmenorrhoea',
        icd_description: 'Painful menstrual cramps, either primary (no pathological cause) or secondary.',
        icd_chapter: 'Diseases of the Genitourinary System',
    },
    {
        keywords: ['irregular periods', 'menstrual irregularity', 'oligomenorrhoea', 'amenorrhoea', 'missed periods', 'no periods'],
        icd_code: 'GA30',
        icd_name: 'Irregular menstruation, unspecified',
        icd_description: 'Disruption in the normal menstrual cycle pattern.',
        icd_chapter: 'Diseases of the Genitourinary System',
    },
    {
        keywords: ['pcos', 'polycystic ovary', 'polycystic ovarian syndrome', 'ovarian cysts'],
        icd_code: 'GA31',
        icd_name: 'Polycystic ovarian syndrome',
        icd_description: 'Hormonal disorder with enlarged ovaries containing small cysts, causing irregular periods and hormonal imbalances.',
        icd_chapter: 'Diseases of the Genitourinary System',
    },
    {
        keywords: ['endometriosis', 'endometrial tissue outside uterus', 'chronic pelvic pain', 'uterine lining'],
        icd_code: 'GA10',
        icd_name: 'Endometriosis',
        icd_description: 'Condition where tissue similar to the uterine lining grows outside the uterus.',
        icd_chapter: 'Diseases of the Genitourinary System',
    },
    {
        keywords: ['urinary incontinence', 'bladder leakage', 'urine leakage', 'involuntary urination', 'loss of bladder control'],
        icd_code: 'MF83',
        icd_name: 'Urinary incontinence, unspecified',
        icd_description: 'Involuntary leakage of urine.',
        icd_chapter: 'Symptoms & Signs — Urogenital',
    },
    {
        keywords: ['kidney stone', 'renal calculi', 'nephrolithiasis', 'urinary stone', 'stone in kidney'],
        icd_code: 'GB70',
        icd_name: 'Calculus of kidney',
        icd_description: 'Hard deposits (stones) formed inside the kidneys from minerals and salts.',
        icd_chapter: 'Diseases of the Genitourinary System',
    },
    {
        keywords: ['chronic kidney disease', 'ckd', 'kidney failure', 'renal failure', 'kidney disease'],
        icd_code: 'GB61',
        icd_name: 'Chronic kidney disease',
        icd_description: 'Progressive loss of kidney function over months or years.',
        icd_chapter: 'Diseases of the Genitourinary System',
    },
    // ── Eye Disorders ─────────────────────────────────────────────────────────
    {
        keywords: ['cataract', 'cloudy lens', 'lens opacity', 'cataract eye'],
        icd_code: '9B10',
        icd_name: 'Cataract, unspecified',
        icd_description: 'Clouding of the eye lens causing blurred vision and eventual blindness.',
        icd_chapter: 'Diseases of the Eye or Adnexa',
    },
    {
        keywords: ['glaucoma', 'eye pressure', 'intraocular pressure', 'optic nerve damage'],
        icd_code: '9C60',
        icd_name: 'Glaucoma, unspecified',
        icd_description: 'Group of eye diseases causing damage to the optic nerve due to elevated intraocular pressure.',
        icd_chapter: 'Diseases of the Eye or Adnexa',
    },
    {
        keywords: ['diabetic retinopathy', 'retina damage diabetes', 'diabetic eye disease'],
        icd_code: '9B70',
        icd_name: 'Diabetic retinopathy',
        icd_description: 'Damage to retinal blood vessels due to chronic diabetes, leading to vision loss.',
        icd_chapter: 'Diseases of the Eye or Adnexa',
    },
    // ── Ear Disorders ─────────────────────────────────────────────────────────
    {
        keywords: ['vertigo', 'benign positional vertigo', 'bppv', 'labyrinthitis', 'meniere'],
        icd_code: 'AB31',
        icd_name: "Ménière disease",
        icd_description: 'Inner ear disorder causing episodes of vertigo, tinnitus, and hearing loss.',
        icd_chapter: 'Diseases of the Ear or Mastoid Process',
    },
    {
        keywords: ['tinnitus', 'ringing ears', 'ringing in ear', 'buzzing ears', 'ear ringing'],
        icd_code: 'AB63',
        icd_name: 'Tinnitus, unspecified',
        icd_description: 'Perception of ringing, buzzing, or other noise in the ears without external sound.',
        icd_chapter: 'Diseases of the Ear or Mastoid Process',
    },
    // ── Dermatology ──────────────────────────────────────────────────────────
    {
        keywords: ['psoriasis', 'scaly skin', 'plaque psoriasis', 'skin plaques'],
        icd_code: 'EA90.0',
        icd_name: 'Psoriasis vulgaris',
        icd_description: 'Chronic autoimmune skin condition causing raised red scaly plaques.',
        icd_chapter: 'Diseases of the Skin',
    },
    {
        keywords: ['eczema', 'dermatitis', 'atopic dermatitis', 'atopic eczema', 'dry itchy skin'],
        icd_code: 'EA80',
        icd_name: 'Atopic dermatitis (Eczema)',
        icd_description: 'Chronic inflammatory skin disease with itch, eczematous lesions, and dry skin.',
        icd_chapter: 'Diseases of the Skin',
    },
    {
        keywords: ['acne', 'pimples', 'blackheads', 'whiteheads', 'acne vulgaris', 'spots face'],
        icd_code: 'EE30',
        icd_name: 'Acne vulgaris',
        icd_description: 'Common skin condition causing pimples, blackheads, and whiteheads, mainly on the face.',
        icd_chapter: 'Diseases of the Skin',
    },
    {
        keywords: ['urticaria', 'hives', 'allergic skin', 'skin allergy', 'wheals', 'nettle rash'],
        icd_code: 'EA80.0',
        icd_name: 'Urticaria (Hives)',
        icd_description: 'Allergic skin condition causing raised, itchy welts (wheals) on the skin.',
        icd_chapter: 'Diseases of the Skin',
    },
    {
        keywords: ['vitiligo', 'depigmentation', 'skin white patches', 'leucoderma'],
        icd_code: 'ED50',
        icd_name: 'Vitiligo',
        icd_description: 'Autoimmune condition causing loss of skin pigmentation in patches.',
        icd_chapter: 'Diseases of the Skin',
    },
    {
        keywords: ['fungal infection', 'ringworm', 'tinea', 'athletes foot', 'jock itch', 'thrush'],
        icd_code: 'EA59',
        icd_name: 'Dermatophytosis (Ringworm / Tinea)',
        icd_description: 'Superficial fungal infection of the skin, hair, or nails.',
        icd_chapter: 'Diseases of the Skin',
    },
    // ── Cardiovascular ────────────────────────────────────────────────────────
    {
        keywords: ['atrial fibrillation', 'af', 'afib', 'irregular heartbeat', 'heart arrhythmia'],
        icd_code: 'BC81',
        icd_name: 'Atrial fibrillation',
        icd_description: 'Irregular and rapid heart rhythm with disorganised electrical signals in the atria.',
        icd_chapter: 'Diseases of the Circulatory System',
    },
    {
        keywords: ['heart failure', 'cardiac failure', 'congestive heart failure', 'chf', 'left ventricular failure'],
        icd_code: 'BD10',
        icd_name: 'Heart failure, unspecified',
        icd_description: "The heart's inability to pump sufficient blood to meet the body's needs.",
        icd_chapter: 'Diseases of the Circulatory System',
    },
    {
        keywords: ['varicose veins', 'varicosities', 'varicose', 'leg veins swollen', 'spider veins'],
        icd_code: 'BD70',
        icd_name: 'Varicose veins of lower extremities',
        icd_description: 'Enlarged, twisted veins predominantly in the legs and feet.',
        icd_chapter: 'Diseases of the Circulatory System',
    },
    // ── Digestive ─────────────────────────────────────────────────────────────
    {
        keywords: ['peptic ulcer', 'stomach ulcer', 'duodenal ulcer', 'gastric ulcer', 'ulcer stomach'],
        icd_code: 'DA62',
        icd_name: 'Peptic ulcer disease',
        icd_description: 'Open sores that develop on the inner lining of the stomach or duodenum.',
        icd_chapter: 'Diseases of the Digestive System',
    },
    {
        keywords: ['ibs', 'irritable bowel syndrome', 'irritable bowel', 'spastic colon', 'functional bowel'],
        icd_code: 'DA93',
        icd_name: 'Irritable bowel syndrome',
        icd_description: 'Functional GI disorder with abdominal pain, bloating, and altered bowel habits.',
        icd_chapter: 'Diseases of the Digestive System',
    },
    {
        keywords: ['crohns disease', "crohn's disease", 'crohn disease', 'inflammatory bowel disease', 'ibd'],
        icd_code: 'DA90',
        icd_name: "Crohn disease",
        icd_description: 'Chronic inflammatory bowel disease affecting any part of the GI tract.',
        icd_chapter: 'Diseases of the Digestive System',
    },
    {
        keywords: ['gallstones', 'cholelithiasis', 'gall stones', 'billiary colic', 'gall bladder stone'],
        icd_code: 'DC10',
        icd_name: 'Cholecystolithiasis (Gallstones)',
        icd_description: 'Formation of stones in the gallbladder, potentially causing biliary colic.',
        icd_chapter: 'Diseases of the Digestive System',
    },
    {
        keywords: ['liver disease', 'cirrhosis', 'liver cirrhosis', 'liver damage', 'hepatic failure', 'fatty liver', 'nafld'],
        icd_code: 'DB93',
        icd_name: 'Cirrhosis of liver, unspecified',
        icd_description: 'Chronic scarring and damage to the liver replacing normal tissue with fibrous scar tissue.',
        icd_chapter: 'Diseases of the Digestive System',
    },
    // ── Respiratory ───────────────────────────────────────────────────────────
    {
        keywords: ['copd', 'chronic obstructive pulmonary', 'emphysema', 'chronic bronchitis', 'barrel chest'],
        icd_code: 'CA22',
        icd_name: 'Chronic obstructive pulmonary disease',
        icd_description: 'Chronic inflammatory lung disease causing obstructed airflow, including emphysema and chronic bronchitis.',
        icd_chapter: 'Diseases of the Respiratory System',
    },
    {
        keywords: ['sinusitis', 'sinus infection', 'sinus congestion', 'facial pain sinuses', 'paranasal sinus'],
        icd_code: 'CA09',
        icd_name: 'Acute sinusitis, unspecified',
        icd_description: 'Inflammation of sinuses caused by infection, allergy, or autoimmune issues.',
        icd_chapter: 'Diseases of the Respiratory System',
    },
    {
        keywords: ['sleep apnoea', 'sleep apnea', 'obstructive sleep apnea', 'snoring', 'breathing stops sleep'],
        icd_code: '7A40',
        icd_name: 'Obstructive sleep apnoea',
        icd_description: 'Repeated episodes of upper airway collapse during sleep causing oxygen desaturation.',
        icd_chapter: 'Sleep-Wake Disorders',
    },
    // ── General / Miscellaneous ──────────────────────────────────────────────
    {
        keywords: ['dehydration', 'thirst excessive', 'dry mouth severe', 'fluid deficiency'],
        icd_code: '5C70',
        icd_name: 'Dehydration',
        icd_description: 'Abnormal decrease in body fluid volume.',
        icd_chapter: 'Endocrine, Nutritional or Metabolic Diseases',
    },
    {
        keywords: ['fever of unknown origin', 'fuo', 'pyrexia of unknown origin', 'puo'],
        icd_code: 'MG26.1',
        icd_name: 'Fever of unknown origin',
        icd_description: 'Persistent fever without identified cause after thorough investigation.',
        icd_chapter: 'Symptoms & Signs — General',
    },
    {
        keywords: ['low blood pressure', 'hypotension', 'low bp', 'dizziness on standing', 'orthostatic hypotension'],
        icd_code: 'BA80.0',
        icd_name: 'Hypotension',
        icd_description: 'Abnormally low blood pressure causing dizziness, fainting, or shock.',
        icd_chapter: 'Diseases of the Circulatory System',
    },
    {
        keywords: ['night sweats', 'sweating at night', 'nocturnal sweating', 'sweating while sleeping'],
        icd_code: 'MG24',
        icd_name: 'Diaphoresis (Night sweats)',
        icd_description: 'Episodes of excessive sweating during sleep.',
        icd_chapter: 'Symptoms & Signs — General',
    },
    {
        keywords: ['appetite loss', 'no appetite', 'loss of appetite', 'anorexia', 'not hungry', 'poor eating'],
        icd_code: 'MG43',
        icd_name: 'Decreased appetite',
        icd_description: 'Reduced desire to eat, commonly associated with various illnesses.',
        icd_chapter: 'Symptoms & Signs — General',
    },
];

// ─────────────────────────────────────────────────────────────────────────────
// Search Function: matches symptoms to ICD codes
// ─────────────────────────────────────────────────────────────────────────────
export function searchSymptomIcd(symptom: string): SymptomIcdMatch[] {
    if (!symptom.trim()) return [];

    const query = symptom.toLowerCase().trim();
    const words = query.split(/\s+/);
    const results: { entry: SymptomEntry; score: number }[] = [];

    for (const entry of SYMPTOM_ICD_MAP) {
        let score = 0;

        for (const keyword of entry.keywords) {
            // Exact match of full keyword
            if (keyword === query) { score = Math.max(score, 100); break; }
            // Query starts with keyword or keyword starts with query
            if (query.startsWith(keyword) || keyword.startsWith(query)) { score = Math.max(score, 90); }
            // Query contains keyword
            if (query.includes(keyword)) { score = Math.max(score, 80); }
            // Keyword contains query
            if (keyword.includes(query)) { score = Math.max(score, 75); }
            // Word-level match
            const kwWords = keyword.split(/\s+/);
            const wordMatches = words.filter(w => kwWords.some(kw => kw.includes(w) || w.includes(kw)));
            if (wordMatches.length > 0) {
                score = Math.max(score, 60 * (wordMatches.length / words.length));
            }
        }

        if (score > 0) results.push({ entry, score });
    }

    results.sort((a, b) => b.score - a.score);

    return results.slice(0, 5).map(({ entry, score }) => ({
        icd_code: entry.icd_code,
        icd_name: entry.icd_name,
        icd_description: entry.icd_description,
        icd_chapter: entry.icd_chapter,
        confidence: score >= 90 ? 'exact' : score >= 75 ? 'high' : score >= 60 ? 'medium' : 'low',
        keywords: entry.keywords,
    }));
}

// ─────────────────────────────────────────────────────────────────────────────
// Get all unique symptom keywords for autocomplete
// ─────────────────────────────────────────────────────────────────────────────
export const ALL_SYMPTOM_KEYWORDS: string[] = Array.from(
    new Set(SYMPTOM_ICD_MAP.flatMap(e => e.keywords))
).sort();

export const SEVERITY_COLORS = {
    Mild: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200' },
    Moderate: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200' },
    Severe: { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-200' },
    Critical: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200' },
};
