import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserType } from '../types';

// ─── Interfaces ───────────────────────────────────────────────────────────────
interface Medicine {
  medicine_name: string; dosage: string; frequency: string;
  duration: string; unit_cost: number; notes?: string;
}
interface Diagnosis {
  code: string; name: string; system: string;
  category?: string; description?: string; cause?: string;
}
interface Prediction { condition: string; confidence: string; }
interface DosageCalculation {
  evaluated: boolean; patientType: string; formulaApplied: string;
  calculations: { drug: string; weight: string; multiplier: string; result: string }[];
}
interface AlertItem { severity: string; alert: string; }
interface CrossCode { system: string; code: string; name: string; }

interface Message {
  id: string; sender: 'user' | 'bot'; text: string; timestamp: Date;
  diagnosis?: Diagnosis; medicines?: Medicine[]; cost?: number; sample_notes?: string;
  system?: string; predictions?: Prediction[]; dosageCalculation?: DosageCalculation;
  interactionAlerts?: AlertItem[]; allergyAlerts?: AlertItem[]; tests?: string[];
  followUp?: string; egfr?: number; renalAlerts?: AlertItem[];
  crossSystemCodes?: CrossCode[]; icdCode?: string;
}
interface DoctorCard { id: string; name: string; email: string; specialization?: string; hospital?: string; }
interface FilteredDoctors { generalPhysicians: DoctorCard[]; specialists: DoctorCard[]; others: DoctorCard[]; total: number; }

// ─── MAR Schedule ─────────────────────────────────────────────────────────────
const parseMARSchedule = (meds: Medicine[]) => {
  const m: Medicine[] = [], a: Medicine[] = [], e: Medicine[] = [], b: Medicine[] = [];
  meds.forEach(med => {
    const f = med.frequency.toLowerCase();
    const isStat = f.includes('stat') || f.includes('immediate');
    if (f.includes('morning')||f.includes('bid')||f.includes('tid')||f.includes('qid')||f.includes('od')||isStat) m.push(med);
    if (f.includes('afternoon')||f.includes('tid')||f.includes('qid')||isStat) a.push(med);
    if (f.includes('evening')||f.includes('bid')||f.includes('tid')||f.includes('qid')||isStat) e.push(med);
    if (f.includes('bedtime')||f.includes('night')||f.includes('qid')||isStat) b.push(med);
  });
  return { morning: m, afternoon: a, evening: e, bedtime: b };
};

import { API_BASE as _API_BASE } from '../utils/apiBase';
const API = _API_BASE + '/api';

const QUICK_SYMPTOMS = [
  'Fever','Cough','Cold','Headache','Body Pain','Sore Throat',
  'Nausea','Vomiting','Diarrhea','Fatigue','Dizziness','Rash',
  'Chest Pain','Back Pain','Joint Pain','Shortness of Breath',
  'Stomach Ache','Eye Irritation','Ear Pain','Anxiety','Insomnia',
];

const SYSTEM_COLORS: Record<string, { badge: string; icon: string; accent: string }> = {
  'ICD-11 (Allopathy)': { badge: '#1d4ed8', icon: '🏥', accent: '#eff6ff' },
  'NAMASTE (Ayurveda)': { badge: '#059669', icon: '🌿', accent: '#f0fdf4' },
  'Homeopathy':         { badge: '#0d9488', icon: '💧', accent: '#f0fdfa' },
  'Siddha':             { badge: '#d97706', icon: '⚗️', accent: '#fffbeb' },
  'Unani':              { badge: '#7c3aed', icon: '🧪', accent: '#f5f3ff' },
  'Yoga & Naturopathy': { badge: '#db2777', icon: '🧘', accent: '#fdf2f8' },
};

const getSystemColor = (s: string) =>
  SYSTEM_COLORS[s] || SYSTEM_COLORS[Object.keys(SYSTEM_COLORS).find(k => s.includes(k.split(' ')[0])) || ''] || { badge: '#475569', icon: '🩺', accent: '#f8fafc' };

// ─── Consult Doctor Modal ─────────────────────────────────────────────────────
interface ConsultModalProps {
  msg: Message; onClose: () => void; token: string | null;
  selectedSystem: string; allergies: string; currentMedicines: string;
}
const ConsultDoctorModal: React.FC<ConsultModalProps> = ({ msg, onClose, token, selectedSystem, allergies, currentMedicines }) => {
  const [filteredDoctors, setFilteredDoctors] = useState<FilteredDoctors | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [consultText, setConsultText] = useState('');
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState<'general'|'specialist'|'all'>('general');

  useEffect(() => {
    fetch(API + '/doctors/filtered?system=' + encodeURIComponent(selectedSystem) + '&symptoms=' + encodeURIComponent(msg.text) + '&diagnosis=' + encodeURIComponent(msg.diagnosis?.name || ''),
      { headers: { Authorization: 'Bearer ' + token } })
      .then(r => r.ok ? r.json() : { generalPhysicians:[], specialists:[], others:[], total:0 })
      .then(d => { setFilteredDoctors(d); setLoading(false); })
      .catch(() => { setFilteredDoctors({ generalPhysicians:[], specialists:[], others:[], total:0 }); setLoading(false); });
    setConsultText('Hi Doctor, I have been experiencing: ' + msg.text + '. The AI suggested ' + (msg.diagnosis?.name || 'a treatment') + ' (' + (msg.diagnosis?.code || '') + ') under ' + selectedSystem + ' system. Allergies: ' + (allergies||'none') + '. Current medicines: ' + (currentMedicines||'none') + '. Please review.');
  }, []);

  const handleSend = async () => {
    if (!selectedDoctorId) { setError('Please select a doctor.'); return; }
    setSending(true); setError(''); setSuccess('');
    try {
      const res = await fetch(API + '/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ doctorId: selectedDoctorId, medicalSystem: selectedSystem, message: consultText })
      });
      const data = await res.json();
      if (res.ok) { setSuccess('Consultation request sent! The doctor will respond shortly.'); setTimeout(onClose, 3000); }
      else setError(data.error || 'Failed.');
    } catch { setError('Network error.'); }
    finally { setSending(false); }
  };

  const currentList = () => {
    if (!filteredDoctors) return [];
    if (activeSection === 'general') return filteredDoctors.generalPhysicians;
    if (activeSection === 'specialist') return filteredDoctors.specialists;
    return [...filteredDoctors.generalPhysicians, ...filteredDoctors.specialists, ...filteredDoctors.others];
  };

  const tabs = [
    { key: 'general' as const, label: '👨‍⚕️ General', count: filteredDoctors?.generalPhysicians.length ?? 0 },
    { key: 'specialist' as const, label: '🔬 Specialists', count: filteredDoctors?.specialists.length ?? 0 },
    { key: 'all' as const, label: '📋 All', count: filteredDoctors?.total ?? 0 },
  ];

  return (
    <div style={{ position:'fixed', inset:0, zIndex:50, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem', background:'rgba(15,23,42,0.78)', backdropFilter:'blur(6px)' }}>
      <div style={{ background:'white', borderRadius:'1.5rem', boxShadow:'0 25px 50px rgba(0,0,0,0.28)', width:'100%', maxWidth:'42rem', maxHeight:'90vh', display:'flex', flexDirection:'column', overflow:'hidden', border:'1px solid #e2e8f0' }}>
        <div style={{ background:'linear-gradient(135deg,#7c3aed,#4f46e5)', padding:'1.25rem', flexShrink:0 }}>
          <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between' }}>
            <div>
              <h2 style={{ color:'white', fontWeight:800, fontSize:'1.1rem', margin:0 }}>🩺 Consult with a Doctor</h2>
              <p style={{ color:'rgba(221,214,254,0.9)', fontSize:'0.7rem', marginTop:'0.25rem', marginBottom:0 }}>{selectedSystem} · {msg.diagnosis?.name || 'General'}</p>
            </div>
            <button onClick={onClose} style={{ color:'rgba(221,214,254,0.8)', background:'none', border:'none', fontSize:'1.25rem', fontWeight:700, cursor:'pointer', padding:0 }}>✕</button>
          </div>
          <div style={{ display:'flex', gap:'0.5rem', marginTop:'1rem', flexWrap:'wrap' }}>
            {tabs.map(tab => (
              <button key={tab.key} onClick={() => setActiveSection(tab.key)} style={{ padding:'0.375rem 0.75rem', borderRadius:'0.75rem', fontSize:'0.7rem', fontWeight:700, border:'none', cursor:'pointer', background: activeSection === tab.key ? 'white' : 'rgba(109,40,217,0.4)', color: activeSection === tab.key ? '#6d28d9' : 'white' }}>
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
        </div>
        <div style={{ flex:1, overflowY:'auto', padding:'1rem', display:'flex', flexDirection:'column', gap:'0.5rem' }}>
          {loading ? (
            <div style={{ textAlign:'center', padding:'3rem', color:'#94a3b8' }}>
              <div style={{ width:'2rem', height:'2rem', border:'3px solid #e2e8f0', borderTopColor:'#7c3aed', borderRadius:'50%', animation:'rx-spin 0.8s linear infinite', margin:'0 auto 0.75rem' }}></div>
              <p style={{ fontSize:'0.875rem', margin:0 }}>Finding relevant doctors...</p>
            </div>
          ) : currentList().length === 0 ? (
            <div style={{ textAlign:'center', padding:'2.5rem', color:'#94a3b8' }}>
              <div style={{ fontSize:'2.5rem', marginBottom:'0.75rem' }}>🔍</div>
              <p style={{ fontWeight:600, margin:'0 0 0.25rem' }}>No doctors in this category</p>
              <p style={{ fontSize:'0.7rem', margin:0 }}>Try the All tab.</p>
            </div>
          ) : currentList().map(doc => (
            <button key={doc.id} onClick={() => setSelectedDoctorId(doc.id)} style={{ width:'100%', textAlign:'left', padding:'0.875rem', borderRadius:'1rem', border:'2px solid '+(selectedDoctorId===doc.id?'#7c3aed':'#f1f5f9'), background:selectedDoctorId===doc.id?'#f5f3ff':'#f8fafc', cursor:'pointer', display:'flex', alignItems:'center', gap:'0.75rem' }}>
              <div style={{ width:'2.5rem', height:'2.5rem', borderRadius:'0.75rem', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.1rem', fontWeight:700, flexShrink:0, background:selectedDoctorId===doc.id?'#7c3aed':'white', color:selectedDoctorId===doc.id?'white':'#7c3aed', border:'1px solid #e2e8f0' }}>
                {doc.name.charAt(0).toUpperCase()}
              </div>
              <div style={{ minWidth:0, flex:1 }}>
                <p style={{ fontWeight:700, color:'#1e293b', fontSize:'0.875rem', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>Dr. {doc.name}</p>
                <p style={{ color:'#7c3aed', fontSize:'0.7rem', fontWeight:600, margin:'0.125rem 0 0', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{doc.specialization||'General Physician'}</p>
                {doc.hospital && <p style={{ color:'#94a3b8', fontSize:'0.65rem', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>🏥 {doc.hospital}</p>}
              </div>
              {selectedDoctorId===doc.id && <div style={{ width:'1.25rem', height:'1.25rem', borderRadius:'50%', background:'#7c3aed', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}><svg style={{ width:'0.75rem', height:'0.75rem' }} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg></div>}
            </button>
          ))}
        </div>
        <div style={{ padding:'1rem', borderTop:'1px solid #f1f5f9', background:'#f8fafc', flexShrink:0 }}>
          <label style={{ fontSize:'0.7rem', fontWeight:700, color:'#64748b', display:'block', marginBottom:'0.375rem' }}>Message to Doctor:</label>
          <textarea value={consultText} onChange={e => setConsultText(e.target.value)} rows={3} style={{ width:'100%', border:'1px solid #e2e8f0', borderRadius:'0.75rem', padding:'0.625rem', fontSize:'0.7rem', color:'#374151', resize:'none', outline:'none', background:'white', boxSizing:'border-box', fontFamily:'inherit' }} />
          {error && <p style={{ color:'#dc2626', fontSize:'0.7rem', fontWeight:600, background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'0.5rem', padding:'0.5rem', margin:'0.5rem 0 0' }}>{error}</p>}
          {success && <p style={{ color:'#059669', fontSize:'0.7rem', fontWeight:600, background:'#f0fdf4', border:'1px solid #a7f3d0', borderRadius:'0.5rem', padding:'0.5rem', margin:'0.5rem 0 0' }}>✅ {success}</p>}
          <div style={{ display:'flex', gap:'0.5rem', justifyContent:'flex-end', marginTop:'0.75rem' }}>
            <button onClick={onClose} style={{ padding:'0.5rem 1rem', borderRadius:'0.75rem', background:'#f1f5f9', border:'none', color:'#475569', fontWeight:700, fontSize:'0.75rem', cursor:'pointer' }}>Cancel</button>
            <button onClick={handleSend} disabled={sending||!selectedDoctorId} style={{ padding:'0.5rem 1.25rem', borderRadius:'0.75rem', border:'none', background:(sending||!selectedDoctorId)?'#c4b5fd':'linear-gradient(135deg,#7c3aed,#4f46e5)', color:'white', fontWeight:700, fontSize:'0.75rem', cursor:(sending||!selectedDoctorId)?'not-allowed':'pointer' }}>
              {sending ? '⏳ Sending...' : '📤 Send Request'}
            </button>
          </div>
        </div>
      </div>
      <style>{`@keyframes rx-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

// ─── Compact Input Panel ───────────────────────────────────────────────────────
interface InputPanelProps {
  selectedChips: string[]; toggleChip: (c: string) => void;
  symptoms: string; setSymptoms: (v: string) => void;
  age: string; setAge: (v: string) => void;
  gender: string; setGender: (v: string) => void;
  allergies: string; setAllergies: (v: string) => void;
  currentMedicines: string; setCurrentMedicines: (v: string) => void;
  selectedSystem: string; setSelectedSystem: (v: string) => void;
  onSubmit: () => void; isLoading: boolean;
  serverOnline: boolean; buildQuery: () => string;
  compact?: boolean;
}
const InputPanel: React.FC<InputPanelProps> = ({
  selectedChips, toggleChip, symptoms, setSymptoms,
  age, setAge, gender, setGender,
  allergies, setAllergies, currentMedicines, setCurrentMedicines,
  selectedSystem, setSelectedSystem, onSubmit, isLoading, serverOnline, buildQuery, compact
}) => {
  const [symptomDropOpen, setSymptomDropOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (dropRef.current && !dropRef.current.contains(e.target as Node)) setSymptomDropOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const systemOptions = [
    { value:'Allopathy',    label:'Allopathy',    sub:'ICD-11',          icon:'🏥' },
    { value:'Ayurveda',     label:'Ayurveda',     sub:'NAMASTE',         icon:'🌿' },
    { value:'Homeopathy',   label:'Homeopathy',   sub:'Traditional',     icon:'💧' },
    { value:'Siddha',       label:'Siddha',        sub:'Classical',       icon:'⚗️' },
    { value:'Unani',        label:'Unani',         sub:'Tibb',            icon:'🧪' },
    { value:'Naturopathy',  label:'Naturopathy',  sub:'Yoga & Nature',   icon:'🧘' },
  ];

  const canSubmit = !isLoading && (selectedChips.length > 0 || symptoms.trim());

  return (
    <div style={{ display:'flex', flexDirection:'column', gap: compact ? '0.875rem' : '1.25rem', padding: compact ? '1rem' : '1.5rem' }}>

      {/* Medical System — horizontal pill selector */}
      <div>
        <label style={{ fontSize:'0.65rem', fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.05em', display:'block', marginBottom:'0.5rem' }}>🏥 Medical System</label>
        <div style={{ display:'flex', gap:'0.375rem', flexWrap:'wrap' }}>
          {systemOptions.map(s => (
            <button key={s.value} onClick={() => setSelectedSystem(s.value)} style={{ display:'flex', alignItems:'center', gap:'0.3rem', padding:'0.375rem 0.75rem', borderRadius:'9999px', border:'2px solid '+(selectedSystem===s.value?'#7c3aed':'#e2e8f0'), background:selectedSystem===s.value?'linear-gradient(135deg,#7c3aed,#4f46e5)':'#f8fafc', color:selectedSystem===s.value?'white':'#374151', fontWeight:700, fontSize:'0.7rem', cursor:'pointer', transition:'all 0.15s', whiteSpace:'nowrap' }}>
              <span>{s.icon}</span>{s.label}
              {selectedSystem===s.value && <span style={{ fontSize:'0.55rem', background:'rgba(255,255,255,0.25)', borderRadius:'9999px', padding:'0.1rem 0.35rem' }}>{s.sub}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Patient row — all in one line */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:'0.5rem' }}>
        <div>
          <label style={{ fontSize:'0.6rem', color:'#94a3b8', fontWeight:600, display:'block', marginBottom:'0.25rem' }}>Age</label>
          <input type="number" value={age} onChange={e => setAge(e.target.value)} style={{ width:'100%', border:'1px solid #e2e8f0', borderRadius:'0.625rem', padding:'0.45rem 0.625rem', fontSize:'0.75rem', color:'#374151', outline:'none', background:'#f8fafc', boxSizing:'border-box' }} />
        </div>
        <div>
          <label style={{ fontSize:'0.6rem', color:'#94a3b8', fontWeight:600, display:'block', marginBottom:'0.25rem' }}>Gender</label>
          <select value={gender} onChange={e => setGender(e.target.value)} style={{ width:'100%', border:'1px solid #e2e8f0', borderRadius:'0.625rem', padding:'0.45rem 0.625rem', fontSize:'0.75rem', color:'#374151', outline:'none', background:'#f8fafc', boxSizing:'border-box' }}>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label style={{ fontSize:'0.6rem', color:'#94a3b8', fontWeight:600, display:'block', marginBottom:'0.25rem' }}>Allergies</label>
          <input type="text" value={allergies} onChange={e => setAllergies(e.target.value)} placeholder="Penicillin..." style={{ width:'100%', border:'1px solid #e2e8f0', borderRadius:'0.625rem', padding:'0.45rem 0.625rem', fontSize:'0.75rem', color:'#374151', outline:'none', background:'#f8fafc', boxSizing:'border-box' }} />
        </div>
        <div>
          <label style={{ fontSize:'0.6rem', color:'#94a3b8', fontWeight:600, display:'block', marginBottom:'0.25rem' }}>Current Meds</label>
          <input type="text" value={currentMedicines} onChange={e => setCurrentMedicines(e.target.value)} placeholder="Metformin..." style={{ width:'100%', border:'1px solid #e2e8f0', borderRadius:'0.625rem', padding:'0.45rem 0.625rem', fontSize:'0.75rem', color:'#374151', outline:'none', background:'#f8fafc', boxSizing:'border-box' }} />
        </div>
      </div>

      {/* Symptoms — dropdown multiselect + freeform in one row */}
      <div style={{ display:'flex', gap:'0.5rem', alignItems:'flex-start' }}>
        {/* Dropdown */}
        <div style={{ flex:'0 0 auto', position:'relative' }} ref={dropRef}>
          <label style={{ fontSize:'0.6rem', color:'#94a3b8', fontWeight:600, display:'block', marginBottom:'0.25rem' }}>⚡ Quick Symptoms</label>
          <button
            onClick={() => setSymptomDropOpen(p => !p)}
            style={{ display:'flex', alignItems:'center', gap:'0.5rem', padding:'0.5rem 0.875rem', borderRadius:'0.625rem', border:'2px solid '+(symptomDropOpen?'#7c3aed':'#e2e8f0'), background:selectedChips.length?'#f5f3ff':'white', color:'#374151', fontWeight:600, fontSize:'0.75rem', cursor:'pointer', whiteSpace:'nowrap', minWidth:'10rem' }}
          >
            {selectedChips.length > 0
              ? <span style={{ color:'#6d28d9' }}>✓ {selectedChips.length} selected</span>
              : <span style={{ color:'#94a3b8' }}>Choose symptoms…</span>}
            <svg style={{ marginLeft:'auto', width:'0.875rem', height:'0.875rem', color:'#94a3b8', transform: symptomDropOpen?'rotate(180deg)':'none', transition:'transform 0.2s' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/></svg>
          </button>

          {symptomDropOpen && (
            <div style={{ position:'absolute', top:'calc(100% + 0.375rem)', left:0, zIndex:30, background:'white', borderRadius:'1rem', boxShadow:'0 10px 40px rgba(0,0,0,0.15)', border:'1px solid #e2e8f0', padding:'0.75rem', minWidth:'18rem', maxHeight:'16rem', overflowY:'auto' }}>
              <div style={{ display:'flex', flexWrap:'wrap', gap:'0.375rem' }}>
                {QUICK_SYMPTOMS.map(chip => (
                  <button key={chip} onClick={() => toggleChip(chip)} style={{ fontSize:'0.7rem', padding:'0.3rem 0.625rem', borderRadius:'9999px', border:'1px solid '+(selectedChips.includes(chip)?'#7c3aed':'#e2e8f0'), background:selectedChips.includes(chip)?'#7c3aed':'#f8fafc', color:selectedChips.includes(chip)?'white':'#475569', fontWeight:600, cursor:'pointer', transition:'all 0.12s' }}>
                    {chip}
                  </button>
                ))}
              </div>
              {selectedChips.length > 0 && (
                <button style={{ width:'100%', marginTop:'0.625rem', padding:'0.375rem', borderRadius:'0.625rem', border:'none', background:'#fef2f2', color:'#dc2626', fontWeight:700, fontSize:'0.65rem', cursor:'pointer' }}
                  onClick={() => { QUICK_SYMPTOMS.forEach(c => { if(selectedChips.includes(c)) toggleChip(c); }); }}>
                  ✕ Clear all
                </button>
              )}
            </div>
          )}
        </div>

        {/* Freeform text */}
        <div style={{ flex:1 }}>
          <label style={{ fontSize:'0.6rem', color:'#94a3b8', fontWeight:600, display:'block', marginBottom:'0.25rem' }}>📝 Additional Details</label>
          <textarea
            value={symptoms} onChange={e => setSymptoms(e.target.value)} rows={2}
            placeholder="Describe duration, severity, other symptoms... (e.g. 'high fever for 3 days with chills')"
            style={{ width:'100%', border:'1px solid #e2e8f0', borderRadius:'0.625rem', padding:'0.5rem 0.75rem', fontSize:'0.75rem', color:'#374151', outline:'none', background:'#f8fafc', resize:'none', boxSizing:'border-box', fontFamily:'inherit' }}
          />
        </div>
      </div>

      {/* Selected chips preview row */}
      {selectedChips.length > 0 && (
        <div style={{ display:'flex', flexWrap:'wrap', gap:'0.375rem', alignItems:'center' }}>
          <span style={{ fontSize:'0.65rem', color:'#94a3b8', fontWeight:600, marginRight:'0.25rem' }}>Selected:</span>
          {selectedChips.map(c => (
            <span key={c} style={{ fontSize:'0.7rem', padding:'0.2rem 0.5rem', borderRadius:'9999px', background:'#7c3aed', color:'white', fontWeight:600, display:'flex', alignItems:'center', gap:'0.25rem' }}>
              {c}
              <button onClick={() => toggleChip(c)} style={{ background:'none', border:'none', color:'rgba(255,255,255,0.7)', cursor:'pointer', fontSize:'0.75rem', padding:0, lineHeight:1 }}>×</button>
            </span>
          ))}
        </div>
      )}

      {/* CTA */}
      <button
        id="get-prescription-btn"
        onClick={onSubmit}
        disabled={!canSubmit}
        style={{ width:'100%', padding: compact ? '0.75rem' : '1rem', borderRadius:'1rem', border:'none', background: canSubmit ? 'linear-gradient(135deg,#7c3aed 0%,#4f46e5 100%)' : '#c4b5fd', color:'white', fontWeight:800, fontSize: compact ? '0.875rem' : '1rem', cursor: canSubmit ? 'pointer' : 'not-allowed', boxShadow: canSubmit ? '0 4px 16px rgba(124,58,237,0.4)' : 'none', transition:'all 0.2s', letterSpacing:'0.01em' }}
      >
        {isLoading
          ? <span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem' }}><span style={{ width:'1rem', height:'1rem', border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'white', borderRadius:'50%', display:'inline-block', animation:'rx-spin 0.8s linear infinite' }}></span>Analyzing…</span>
          : '💊 Get AI Prescription'}
      </button>

      {!serverOnline && (
        <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'0.75rem', padding:'0.75rem', fontSize:'0.7rem', color:'#7f1d1d', fontWeight:600 }}>
          ⚠️ Backend server is offline. Start the server to use prescriptions.
        </div>
      )}
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const PrescriptionChatbotPage: React.FC = () => {
  const { token, userType, serverOnline } = useAuth();

  const [selectedChips, setSelectedChips] = useState<string[]>([]);
  const [symptoms, setSymptoms] = useState('');
  const [age, setAge] = useState('28');
  const [gender, setGender] = useState('Male');
  const [allergies, setAllergies] = useState('');
  const [currentMedicines, setCurrentMedicines] = useState('');
  const [selectedSystem, setSelectedSystem] = useState('Allopathy');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeAgentIndex, setActiveAgentIndex] = useState(-1);
  const [consultMsg, setConsultMsg] = useState<Message | null>(null);

  const [clients, setClients] = useState<{ id: string; name: string; email: string }[]>([]);
  const [activePrescribingMsgId, setActivePrescribingMsgId] = useState<string | null>(null);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [diagNotes, setDiagNotes] = useState('');
  const [activeMedicines, setActiveMedicines] = useState<Medicine[]>([]);
  const [isSavingRx, setIsSavingRx] = useState(false);
  const [rxSaveSuccess, setRxSaveSuccess] = useState('');
  const [rxSaveError, setRxSaveError] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const agentSteps = [
    { title: 'Symptom Analysis', desc: 'Parsing symptoms & demographics' },
    { title: 'Diagnosis Matching', desc: 'Matching ICD-11 & system codes' },
    { title: 'Safety Screening', desc: 'Checking allergy & drug interactions' },
    { title: 'Medicine Selection', desc: 'Selecting appropriate remedies' },
    { title: 'Prescription Compile', desc: 'Generating your prescription' },
  ];

  const hasMessages = messages.length > 0 || isLoading;

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isLoading]);

  useEffect(() => {
    if (!token || !serverOnline || userType !== UserType.Doctor) return;
    fetch(API + '/clients', { headers: { Authorization: 'Bearer ' + token } })
      .then(r => r.ok ? r.json() : []).then(setClients).catch(() => {});
  }, [token, userType, serverOnline]);

  const toggleChip = (chip: string) => setSelectedChips(prev => prev.includes(chip) ? prev.filter(c => c !== chip) : [...prev, chip]);

  const buildQuery = () => {
    const parts: string[] = [];
    if (selectedChips.length) parts.push(selectedChips.join(', '));
    if (symptoms.trim()) parts.push(symptoms.trim());
    return parts.join('. ');
  };

  const runAgentAnimation = async () => {
    for (let i = 0; i < agentSteps.length; i++) {
      setActiveAgentIndex(i);
      await new Promise(r => setTimeout(r, 800));
    }
  };

  const handleGetPrescription = async () => {
    const query = buildQuery();
    if (!query.trim() || isLoading) return;
    setMessages(prev => [...prev, { id: 'msg_'+Date.now(), sender: 'user', text: query, timestamp: new Date() }]);
    setIsLoading(true);
    await runAgentAnimation();
    try {
      const res = await fetch(API + '/chatbot/prescribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ message: query, medicalSystem: selectedSystem, age, gender, weight: '70', allergies, currentMedicines, serumCreatinine: '0.9' })
      });
      const data = await res.json();
      if (res.ok) {
        setMessages(prev => [...prev, {
          id: 'bot_'+Date.now(), sender: 'bot', text: data.message, timestamp: new Date(),
          diagnosis: data.diagnosis, medicines: data.medicines, cost: data.cost,
          sample_notes: data.sample_notes, system: data.system, predictions: data.predictions,
          dosageCalculation: data.dosageCalculation, interactionAlerts: data.interactionAlerts,
          allergyAlerts: data.allergyAlerts, tests: data.tests, followUp: data.followUp,
          egfr: data.egfr, renalAlerts: data.renalAlerts,
          crossSystemCodes: data.crossSystemCodes, icdCode: data.icdCode,
        }]);
      } else {
        setMessages(prev => [...prev, { id: 'err_'+Date.now(), sender: 'bot', text: data.error || 'Unable to generate prescription.', timestamp: new Date() }]);
      }
    } catch {
      setMessages(prev => [...prev, { id: 'err_'+Date.now(), sender: 'bot', text: 'Server is unreachable.', timestamp: new Date() }]);
    } finally { setIsLoading(false); setActiveAgentIndex(-1); }
  };

  const handleSavePrescription = async (msg: Message) => {
    if (!selectedClientId || !msg.diagnosis) { setRxSaveError('Please select a patient.'); return; }
    if (activeMedicines.length === 0) { setRxSaveError('Add at least one medicine.'); return; }
    setIsSavingRx(true); setRxSaveError(''); setRxSaveSuccess('');
    try {
      const res = await fetch(API + '/prescriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ patientId: selectedClientId, icdCode: msg.diagnosis.code, icdName: msg.diagnosis.name, tm2Code: msg.diagnosis.system !== 'ICD-11' ? msg.diagnosis.code : undefined, diagnosisNotes: diagNotes, medicines: activeMedicines })
      });
      const data = await res.json();
      if (res.ok) {
        setRxSaveSuccess('Signed & on Blockchain Block #' + (data.blockNumber||0) + '!');
        setTimeout(() => { setActivePrescribingMsgId(null); setRxSaveSuccess(''); setSelectedClientId(''); }, 4000);
      } else { setRxSaveError(data.error || 'Failed.'); }
    } catch { setRxSaveError('Network error.'); }
    finally { setIsSavingRx(false); }
  };

  const inputPanelProps = {
    selectedChips, toggleChip, symptoms, setSymptoms, age, setAge,
    gender, setGender, allergies, setAllergies, currentMedicines, setCurrentMedicines,
    selectedSystem, setSelectedSystem, onSubmit: handleGetPrescription,
    isLoading, serverOnline, buildQuery,
  };

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', height:'calc(100vh - 4rem)', overflow:'hidden', background:'#f8fafc' }}>

      {/* Top bar */}
      <div style={{ background:'white', borderBottom:'1px solid #f1f5f9', padding:'0.75rem 1.5rem', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'space-between', gap:'1rem' }}>
        <div>
          <h1 style={{ margin:0, fontSize:'0.95rem', fontWeight:800, color:'#1e293b' }}>💊 AI Medical Prescription Agent</h1>
          <p style={{ margin:'0.1rem 0 0', fontSize:'0.65rem', color:'#94a3b8' }}>Describe your symptoms · Get AI prescriptions · Consult real doctors</p>
        </div>
        {hasMessages && (
          <button onClick={() => { setMessages([]); setSelectedChips([]); setSymptoms(''); }} style={{ padding:'0.375rem 0.875rem', fontSize:'0.7rem', fontWeight:700, color:'#7c3aed', background:'#f5f3ff', border:'1px solid #ddd6fe', borderRadius:'0.75rem', cursor:'pointer', whiteSpace:'nowrap' }}>
            + New
          </button>
        )}
      </div>

      {/* Body — landing (centered) or chat+sidebar */}
      {!hasMessages ? (
        /* ── LANDING: centered hero with input in middle ── */
        <div style={{ flex:1, overflowY:'auto', display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem 1rem' }}>
          <div style={{ width:'100%', maxWidth:'56rem' }}>
            {/* Hero text */}
            <div style={{ textAlign:'center', marginBottom:'2rem' }}>
              <div style={{ display:'inline-flex', width:'5rem', height:'5rem', borderRadius:'1.5rem', alignItems:'center', justifyContent:'center', fontSize:'2.5rem', background:'linear-gradient(135deg,#ede9fe,#c7d2fe)', marginBottom:'1rem' }}>🩺</div>
              <h2 style={{ fontSize:'1.75rem', fontWeight:900, color:'#1e293b', margin:'0 0 0.5rem', letterSpacing:'-0.02em' }}>Your AI Prescription Assistant</h2>
              <p style={{ fontSize:'0.9rem', color:'#64748b', maxWidth:'32rem', margin:'0 auto' }}>
                Select your medical system, describe your symptoms, and get an AI-generated prescription — then consult a real doctor instantly.
              </p>
            </div>

            {/* Feature chips */}
            <div style={{ display:'flex', justifyContent:'center', gap:'0.75rem', flexWrap:'wrap', marginBottom:'2rem' }}>
              {[
                { icon:'⚡', label:'Instant AI Prescription' },
                { icon:'🔒', label:'Drug Safety Screening' },
                { icon:'🌍', label:'All 6 Medical Systems' },
                { icon:'🩺', label:'Consult Real Doctors' },
              ].map((f, i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:'0.4rem', padding:'0.5rem 1rem', background:'white', borderRadius:'9999px', border:'1px solid #e2e8f0', boxShadow:'0 1px 3px rgba(0,0,0,0.05)', fontSize:'0.75rem', fontWeight:600, color:'#374151' }}>
                  <span>{f.icon}</span>{f.label}
                </div>
              ))}
            </div>

            {/* Input card — centered */}
            <div style={{ background:'white', borderRadius:'1.5rem', boxShadow:'0 8px 40px rgba(0,0,0,0.1)', border:'1px solid #e2e8f0', overflow:'hidden' }}>
              <div style={{ background:'linear-gradient(135deg,#7c3aed,#4f46e5)', padding:'1rem 1.5rem' }}>
                <p style={{ color:'white', fontWeight:700, fontSize:'0.875rem', margin:0 }}>📋 Fill in your details</p>
                <p style={{ color:'rgba(255,255,255,0.7)', fontSize:'0.7rem', margin:'0.25rem 0 0' }}>Select medical system, enter age/gender, pick symptoms, and get your prescription</p>
              </div>
              <InputPanel {...inputPanelProps} compact={false} />
            </div>
          </div>
        </div>
      ) : (
        /* ── CHAT MODE: left chat + right compact sidebar ── */
        <div style={{ flex:1, display:'flex', overflow:'hidden' }}>

          {/* Chat area */}
          <div style={{ flex:1, overflowY:'auto', padding:'1.25rem' }}>
            <div style={{ maxWidth:'52rem', margin:'0 auto', display:'flex', flexDirection:'column', gap:'1.25rem', paddingBottom:'1rem' }}>

              {messages.map(msg => (
                <div key={msg.id} style={{ display:'flex', justifyContent: msg.sender==='user' ? 'flex-end' : 'flex-start' }}>
                  {msg.sender === 'user' ? (
                    <div style={{ maxWidth:'36rem', borderRadius:'1rem 1rem 0.25rem 1rem', padding:'0.875rem 1rem', background:'linear-gradient(135deg,#7c3aed,#4f46e5)', color:'white', boxShadow:'0 2px 8px rgba(124,58,237,0.3)' }}>
                      <p style={{ fontSize:'0.65rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.05em', opacity:0.7, margin:'0 0 0.375rem' }}>Your Symptoms</p>
                      <p style={{ fontSize:'0.875rem', lineHeight:1.6, margin:0 }}>{msg.text}</p>
                      <p style={{ fontSize:'0.65rem', opacity:0.5, margin:'0.375rem 0 0', textAlign:'right' }}>{msg.timestamp.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</p>
                    </div>
                  ) : !msg.diagnosis ? (
                    <div style={{ maxWidth:'36rem', background:'white', borderRadius:'0.25rem 1rem 1rem 1rem', padding:'1rem', border:'1px solid #f1f5f9', boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
                      <p style={{ fontSize:'0.65rem', fontWeight:700, textTransform:'uppercase', color:'#94a3b8', margin:'0 0 0.375rem' }}>AI Response</p>
                      <p style={{ fontSize:'0.875rem', color:'#374151', margin:0 }}>{msg.text}</p>
                    </div>
                  ) : (
                    /* Full Prescription Card */
                    <div style={{ width:'100%', maxWidth:'52rem', background:'white', borderRadius:'0.25rem 1.25rem 1.25rem 1.25rem', border:'1px solid #e2e8f0', boxShadow:'0 4px 20px rgba(0,0,0,0.08)', overflow:'hidden' }}>

                      {/* Diagnosis Header */}
                      <div style={{ padding:'1rem', borderBottom:'1px solid #f1f5f9', background:'linear-gradient(135deg,#f5f3ff,#eff6ff)' }}>
                        <div style={{ display:'flex', flexWrap:'wrap', alignItems:'center', justifyContent:'space-between', gap:'0.75rem' }}>
                          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                            <div style={{ background:'white', borderRadius:'0.625rem', padding:'0.375rem 0.75rem', border:'1px solid #ddd6fe', boxShadow:'0 1px 3px rgba(0,0,0,0.06)' }}>
                              <span style={{ fontSize:'0.7rem', fontFamily:'monospace', fontWeight:700, color:'#6d28d9' }}>{msg.diagnosis.code}</span>
                            </div>
                            <div>
                              <p style={{ fontWeight:800, color:'#1e293b', fontSize:'0.9rem', margin:0 }}>{msg.diagnosis.name}</p>
                              {msg.diagnosis.cause && <p style={{ fontSize:'0.65rem', color:'#64748b', margin:'0.125rem 0 0' }}>{msg.diagnosis.cause}</p>}
                            </div>
                          </div>
                          <span style={{ fontSize:'0.65rem', fontWeight:700, padding:'0.25rem 0.625rem', borderRadius:'9999px', border:'1px solid', display:'inline-block', background: getSystemColor(msg.system||'').accent, color: getSystemColor(msg.system||'').badge, borderColor: getSystemColor(msg.system||'').badge+'44' }}>
                            {getSystemColor(msg.system||'').icon} {msg.system}
                          </span>
                        </div>
                        {msg.diagnosis.description && <p style={{ fontSize:'0.7rem', color:'#64748b', marginTop:'0.625rem', lineHeight:1.5, marginBottom:0 }}>{msg.diagnosis.description}</p>}
                      </div>

                      {/* ── Cross-System Code Mapping ── */}
                      {msg.crossSystemCodes && msg.crossSystemCodes.length > 0 && (
                        <div style={{ padding:'0.75rem 1rem', borderBottom:'1px solid #f1f5f9', background:'#fafafa' }}>
                          <p style={{ fontSize:'0.65rem', fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.05em', margin:'0 0 0.5rem' }}>🔗 Equivalent Codes in Other Systems</p>
                          <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem' }}>
                            {msg.crossSystemCodes.map((cc, i) => {
                              const sc = getSystemColor(cc.system);
                              return (
                                <div key={i} style={{ display:'flex', alignItems:'center', gap:'0.375rem', padding:'0.375rem 0.625rem', borderRadius:'0.625rem', background:sc.accent, border:'1px solid '+sc.badge+'33' }}>
                                  <span style={{ fontSize:'0.8rem' }}>{sc.icon}</span>
                                  <div>
                                    <p style={{ fontSize:'0.55rem', fontWeight:700, color:sc.badge, margin:0, textTransform:'uppercase', letterSpacing:'0.04em' }}>{cc.system}</p>
                                    <p style={{ fontSize:'0.7rem', fontWeight:700, color:'#1e293b', margin:0, fontFamily:'monospace' }}>{cc.code}</p>
                                    <p style={{ fontSize:'0.6rem', color:'#64748b', margin:0, maxWidth:'12rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{cc.name}</p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Medicines Table */}
                      {msg.medicines && msg.medicines.length > 0 && (
                        <div style={{ padding:'1rem', borderBottom:'1px solid #f1f5f9' }}>
                          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'0.75rem', flexWrap:'wrap' }}>
                            <span>💊</span>
                            <h3 style={{ fontWeight:700, color:'#1e293b', fontSize:'0.875rem', margin:0, flex:1 }}>Prescribed Medicines</h3>
                            <span style={{ fontSize:'0.65rem', background:'#fef3c7', color:'#92400e', border:'1px solid #fde68a', padding:'0.25rem 0.5rem', borderRadius:'9999px', fontWeight:600 }}>⚠️ AI Suggestion — Verify with doctor</span>
                          </div>
                          <div style={{ overflowX:'auto', borderRadius:'0.75rem', border:'1px solid #f1f5f9' }}>
                            <table style={{ width:'100%', fontSize:'0.75rem', borderCollapse:'collapse', minWidth:'28rem' }}>
                              <thead>
                                <tr style={{ background:'#f8fafc', color:'#94a3b8', fontSize:'0.65rem', fontWeight:700, textTransform:'uppercase' }}>
                                  <th style={{ padding:'0.5rem 0.75rem', textAlign:'left' }}>Medicine</th>
                                  <th style={{ padding:'0.5rem 0.75rem', textAlign:'left' }}>Dose</th>
                                  <th style={{ padding:'0.5rem 0.75rem', textAlign:'left' }}>Frequency</th>
                                  <th style={{ padding:'0.5rem 0.75rem', textAlign:'left' }}>Duration</th>
                                  <th style={{ padding:'0.5rem 0.75rem', textAlign:'right' }}>Cost</th>
                                </tr>
                              </thead>
                              <tbody>
                                {msg.medicines.map((m, idx) => (
                                  <React.Fragment key={idx}>
                                    <tr style={{ borderTop:'1px solid #f1f5f9' }}>
                                      <td style={{ padding:'0.625rem 0.75rem', fontWeight:600, color:'#1e293b' }}>{m.medicine_name}</td>
                                      <td style={{ padding:'0.625rem 0.75rem', color:'#475569', fontFamily:'monospace' }}>{m.dosage}</td>
                                      <td style={{ padding:'0.625rem 0.75rem', color:'#475569' }}>{m.frequency}</td>
                                      <td style={{ padding:'0.625rem 0.75rem', color:'#475569' }}>{m.duration}</td>
                                      <td style={{ padding:'0.625rem 0.75rem', textAlign:'right', fontWeight:600, color:'#1e293b' }}>₹{m.unit_cost}</td>
                                    </tr>
                                    {m.notes && <tr style={{ background:'#f8fafc' }}><td colSpan={5} style={{ padding:'0.25rem 0.75rem', fontSize:'0.65rem', color:'#94a3b8', fontStyle:'italic' }}>ℹ️ {m.notes}</td></tr>}
                                  </React.Fragment>
                                ))}
                                <tr style={{ borderTop:'1px solid #e2e8f0', background:'#f5f3ff' }}>
                                  <td colSpan={4} style={{ padding:'0.5rem 0.75rem', fontWeight:700, color:'#475569', textAlign:'right', fontSize:'0.75rem' }}>Estimated Total:</td>
                                  <td style={{ padding:'0.5rem 0.75rem', textAlign:'right', fontWeight:800, color:'#6d28d9', fontSize:'0.875rem' }}>₹{msg.cost}</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>

                          {/* Daily Schedule */}
                          {(() => {
                            const { morning, afternoon, evening, bedtime } = parseMARSchedule(msg.medicines!);
                            const slots = [
                              { label:'🌅 Morning', meds:morning, color:'#92400e', bg:'#fffbeb', border:'#fde68a' },
                              { label:'☀️ Afternoon', meds:afternoon, color:'#7c2d12', bg:'#fff7ed', border:'#fed7aa' },
                              { label:'🌇 Evening', meds:evening, color:'#9f1239', bg:'#fff1f2', border:'#fecdd3' },
                              { label:'🌙 Bedtime', meds:bedtime, color:'#312e81', bg:'#eef2ff', border:'#c7d2fe' },
                            ];
                            return (
                              <div style={{ marginTop:'1rem' }}>
                                <p style={{ fontSize:'0.65rem', fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.05em', margin:'0 0 0.5rem' }}>🗓️ Daily Schedule</p>
                                <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'0.5rem' }}>
                                  {slots.map(s => (
                                    <div key={s.label} style={{ padding:'0.625rem', borderRadius:'0.75rem', border:'1px solid '+(s.meds.length?s.border:'#f1f5f9'), background:s.meds.length?s.bg:'#f8fafc', opacity:s.meds.length?1:0.5 }}>
                                      <p style={{ fontSize:'0.6rem', fontWeight:700, textTransform:'uppercase', color:s.meds.length?s.color:'#94a3b8', margin:'0 0 0.25rem' }}>{s.label}</p>
                                      {s.meds.length ? s.meds.map((m,i) => <p key={i} style={{ fontSize:'0.65rem', fontWeight:600, color:'#1e293b', margin:0, lineHeight:1.3 }}>{m.medicine_name}</p>) : <p style={{ fontSize:'0.65rem', color:'#94a3b8', fontStyle:'italic', margin:0 }}>None</p>}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      )}

                      {/* Tests */}
                      {msg.tests && msg.tests.length > 0 && (
                        <div style={{ padding:'0.75rem 1rem', borderBottom:'1px solid #f1f5f9', background:'#eef2ff' }}>
                          <p style={{ fontWeight:700, color:'#312e81', fontSize:'0.75rem', margin:'0 0 0.5rem' }}>📋 Recommended Tests</p>
                          <div style={{ display:'flex', flexWrap:'wrap', gap:'0.375rem' }}>
                            {msg.tests.map((t,i) => <span key={i} style={{ fontSize:'0.65rem', background:'white', border:'1px solid #c7d2fe', color:'#312e81', fontWeight:600, padding:'0.25rem 0.5rem', borderRadius:'0.5rem' }}>{t}</span>)}
                          </div>
                        </div>
                      )}

                      {/* Alerts */}
                      {((msg.allergyAlerts && msg.allergyAlerts.length > 0) || (msg.interactionAlerts && msg.interactionAlerts.length > 0)) && (
                        <div style={{ padding:'0.75rem 1rem', borderBottom:'1px solid #f1f5f9', display:'flex', flexDirection:'column', gap:'0.375rem' }}>
                          {msg.allergyAlerts?.map((a,i) => <div key={i} style={{ fontSize:'0.7rem', background:'#fef2f2', border:'1px solid #fecaca', color:'#7f1d1d', padding:'0.5rem 0.75rem', borderRadius:'0.625rem', fontWeight:600 }}>⚠️ {a.alert}</div>)}
                          {msg.interactionAlerts?.map((a,i) => <div key={i} style={{ fontSize:'0.7rem', background:a.severity==='High'?'#fef2f2':'#fffbeb', border:'1px solid '+(a.severity==='High'?'#fecaca':'#fde68a'), color:a.severity==='High'?'#7f1d1d':'#78350f', padding:'0.5rem 0.75rem', borderRadius:'0.625rem', fontWeight:600 }}>⚡ {a.alert}</div>)}
                        </div>
                      )}

                      {/* Notes */}
                      {msg.sample_notes && (
                        <div style={{ padding:'0.75rem 1rem', borderBottom:'1px solid #f1f5f9' }}>
                          <p style={{ fontWeight:700, color:'#374151', fontSize:'0.75rem', margin:'0 0 0.5rem' }}>📖 Patient Advice</p>
                          <div style={{ fontSize:'0.7rem', color:'#4b5563', lineHeight:1.6, maxHeight:'6rem', overflowY:'auto' }}>
                            {msg.sample_notes.split('\n').slice(0, 8).map((l,i) => <p key={i} style={{ margin:'0.125rem 0' }}>{l}</p>)}
                          </div>
                        </div>
                      )}

                      {/* CTA Footer */}
                      <div style={{ padding:'1rem', background:'linear-gradient(to right,#f8fafc,#f5f3ff)' }}>
                        {userType === UserType.Client ? (
                          <div>
                            <button id={'consult-btn-'+msg.id} onClick={() => setConsultMsg(msg)} style={{ width:'100%', padding:'0.875rem', borderRadius:'1rem', border:'none', background:'linear-gradient(135deg,#059669,#047857)', color:'white', fontWeight:700, fontSize:'0.875rem', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem', boxShadow:'0 4px 12px rgba(5,150,105,0.3)' }}>
                              <span style={{ fontSize:'1.1rem' }}>🩺</span>Consult with a Doctor
                            </button>
                            <p style={{ textAlign:'center', fontSize:'0.65rem', color:'#94a3b8', marginTop:'0.5rem', marginBottom:0 }}>General Physicians and relevant specialists shown based on your diagnosis</p>
                          </div>
                        ) : userType === UserType.Doctor ? (
                          activePrescribingMsgId === msg.id ? (
                            <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem', fontSize:'0.75rem' }}>
                              <div>
                                <label style={{ display:'block', fontWeight:700, color:'#475569', marginBottom:'0.25rem' }}>Select Patient:</label>
                                <select value={selectedClientId} onChange={e => setSelectedClientId(e.target.value)} style={{ width:'100%', border:'1px solid #e2e8f0', borderRadius:'0.75rem', padding:'0.5rem 0.75rem', fontSize:'0.75rem', outline:'none', boxSizing:'border-box' }}>
                                  <option value="">-- Choose Patient --</option>
                                  {clients.map(c => <option key={c.id} value={c.id}>{c.name} ({c.email})</option>)}
                                </select>
                              </div>
                              <div>
                                <label style={{ display:'block', fontWeight:700, color:'#475569', marginBottom:'0.25rem' }}>Clinical Notes:</label>
                                <textarea value={diagNotes} onChange={e => setDiagNotes(e.target.value)} rows={2} style={{ width:'100%', border:'1px solid #e2e8f0', borderRadius:'0.75rem', padding:'0.5rem 0.75rem', fontSize:'0.75rem', resize:'none', outline:'none', fontFamily:'inherit', boxSizing:'border-box' }} />
                              </div>
                              {rxSaveError && <p style={{ color:'#dc2626', fontWeight:600, margin:0 }}>{rxSaveError}</p>}
                              {rxSaveSuccess && <p style={{ color:'#059669', fontWeight:600, margin:0 }}>{rxSaveSuccess}</p>}
                              <div style={{ display:'flex', gap:'0.5rem', justifyContent:'flex-end' }}>
                                <button onClick={() => setActivePrescribingMsgId(null)} style={{ padding:'0.5rem 1rem', borderRadius:'0.75rem', background:'#f1f5f9', border:'none', color:'#475569', fontWeight:700, cursor:'pointer' }}>Cancel</button>
                                <button onClick={() => handleSavePrescription(msg)} disabled={isSavingRx} style={{ padding:'0.5rem 1.25rem', borderRadius:'0.75rem', border:'none', background:'linear-gradient(135deg,#7c3aed,#4f46e5)', color:'white', fontWeight:700, cursor:isSavingRx?'not-allowed':'pointer' }}>
                                  {isSavingRx ? 'Authorizing...' : '✍️ Sign & Authorize'}
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button onClick={() => { setActivePrescribingMsgId(msg.id); setDiagNotes('Verified. Age '+age+'. System: '+msg.system+'. Allergies: '+(allergies||'none')+'.'); setActiveMedicines(msg.medicines ? [...msg.medicines] : []); }} style={{ width:'100%', padding:'0.75rem', borderRadius:'1rem', border:'none', background:'linear-gradient(135deg,#7c3aed,#4f46e5)', color:'white', fontWeight:700, fontSize:'0.875rem', cursor:'pointer' }}>
                              ✍️ Review & Authorize Prescription
                            </button>
                          )
                        ) : null}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* Loading */}
              {isLoading && (
                <div style={{ display:'flex', justifyContent:'flex-start' }}>
                  <div style={{ background:'white', border:'1px solid #f1f5f9', borderRadius:'0.25rem 1rem 1rem 1rem', padding:'1.25rem', boxShadow:'0 2px 8px rgba(0,0,0,0.06)', maxWidth:'28rem', width:'100%', display:'flex', flexDirection:'column', gap:'1rem' }}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', borderBottom:'1px solid #f1f5f9', paddingBottom:'0.625rem' }}>
                      <span style={{ fontSize:'0.7rem', fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.05em' }}>⚙️ AI Prescription Engine...</span>
                      <span style={{ width:'0.625rem', height:'0.625rem', borderRadius:'50%', background:'#7c3aed', display:'inline-block', animation:'rx-ping 1s ease-in-out infinite' }}></span>
                    </div>
                    <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
                      {agentSteps.map((s, idx) => (
                        <div key={idx} style={{ display:'flex', gap:'0.75rem', alignItems:'center', fontSize:'0.75rem' }}>
                          <div style={{ width:'1.5rem', height:'1.5rem', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.65rem', flexShrink:0, background: idx < activeAgentIndex ? '#10b981' : idx === activeAgentIndex ? '#7c3aed' : '#f1f5f9', color:(idx<activeAgentIndex||idx===activeAgentIndex)?'white':'#94a3b8' }}>
                            {idx < activeAgentIndex ? '✓' : idx+1}
                          </div>
                          <div>
                            <p style={{ fontWeight:600, color:idx===activeAgentIndex?'#7c3aed':'#374151', margin:0, fontSize:'0.75rem' }}>{s.title}</p>
                            <p style={{ fontSize:'0.65rem', color:'#94a3b8', margin:0 }}>{s.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Right sidebar — compact input */}
          <div style={{ width:'20rem', background:'white', borderLeft:'1px solid #f1f5f9', flexShrink:0, overflowY:'auto' }}>
            <div style={{ padding:'0.875rem 1rem', borderBottom:'1px solid #f1f5f9', background:'linear-gradient(135deg,#f5f3ff,#eff6ff)' }}>
              <p style={{ fontWeight:800, fontSize:'0.8rem', color:'#6d28d9', margin:0 }}>🔄 New Query</p>
              <p style={{ fontSize:'0.65rem', color:'#94a3b8', margin:'0.125rem 0 0' }}>Adjust inputs & get a new prescription</p>
            </div>
            <InputPanel {...inputPanelProps} compact={true} />
          </div>
        </div>
      )}

      {/* Consult Modal */}
      {consultMsg && (
        <ConsultDoctorModal
          msg={consultMsg}
          onClose={() => setConsultMsg(null)}
          token={token}
          selectedSystem={selectedSystem}
          allergies={allergies}
          currentMedicines={currentMedicines}
        />
      )}

      <style>{`
        @keyframes rx-spin { to { transform: rotate(360deg); } }
        @keyframes rx-ping { 0%, 100% { opacity:1; } 50% { opacity:0.3; } }
      `}</style>
    </div>
  );
};

export default PrescriptionChatbotPage;
