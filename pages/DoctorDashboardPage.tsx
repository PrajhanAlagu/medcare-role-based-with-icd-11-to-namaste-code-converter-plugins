import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { MedicalIssue, SeverityLevel } from '../types';
import { searchSymptomIcd, SEVERITY_COLORS } from '../constants/symptomIcdMap';

const API = 'http://localhost:3001/api';

// ─── Icons ────────────────────────────────────────────────────────────────────
const UserIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>;
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M5 12h14" /><path d="M12 5v14" /></svg>;
const PillIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></svg>;
const HeartIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>;
const ChevronIcon = ({ open }: { open: boolean }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`}><path d="m6 9 6 6 6-6" /></svg>;
const SpinnerIcon = () => <svg className="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>;
const SearchIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>;

interface Client {
    id: string; name: string; email: string;
    age?: number; gender?: string; blood_group?: string; phone?: string;
    created_at: string; issue_count: number;
}
interface MedItem { medicine_name: string; dosage: string; frequency: string; duration: string; unit_cost: number; notes?: string; }
interface ConsultRow {
    id: string; client_id: string; client_name: string; client_email: string;
    medical_system: string; message?: string; status: string;
    created_at: string; responded_at?: string;
    age?: number; gender?: string; blood_group?: string;
}

const SEVERITIES: SeverityLevel[] = ['Mild', 'Moderate', 'Severe', 'Critical'];

// ─── Prescription Modal ───────────────────────────────────────────────────────
const PrescribeModal: React.FC<{
    client: Client; token: string; doctorName: string;
    onClose: () => void; onSaved: () => void;
}> = ({ client, token, onClose, onSaved }) => {
    const [issue, setIssue] = useState<MedicalIssue | null>(null);
    const [issues, setIssues] = useState<MedicalIssue[]>([]);
    const [loadIcd, setLoadIcd] = useState(true);
    const [sugMeds, setSugMeds] = useState<MedItem[]>([]);
    const [medicines, setMedicines] = useState<MedItem[]>([]);
    const [diagNotes, setDiagNotes] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [newMed, setNewMed] = useState<MedItem>({ medicine_name: '', dosage: '', frequency: '', duration: '', unit_cost: 0 });
    const [addingMed, setAddingMed] = useState(false);
    const authHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

    useEffect(() => {
        fetch(`${API}/medical-issues/${client.id}`, { headers: { Authorization: `Bearer ${token}` } })
            .then(r => r.json()).then(setIssues).catch(() => { }).finally(() => setLoadIcd(false));
    }, [client.id, token]);

    const selectIssue = async (iss: MedicalIssue) => {
        setIssue(iss);
        const res = await fetch(`${API}/prescriptions/medicines/${iss.icd_code}`, { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) { const meds = await res.json(); setSugMeds(meds); setMedicines(meds); }
    };

    const totalCost = medicines.reduce((s, m) => s + (m.unit_cost || 0), 0);

    const handleSave = async () => {
        if (!issue) { setError('Select a patient medical issue.'); return; }
        setSaving(true); setError('');
        try {
            const res = await fetch(`${API}/prescriptions`, {
                method: 'POST', headers: authHeaders,
                body: JSON.stringify({
                    patientId: client.id,
                    icdCode: issue.icd_code, icdName: issue.icd_name,
                    diagnosisNotes: diagNotes,
                    medicines: medicines.length > 0 ? medicines : undefined,
                }),
            });
            const data = await res.json();
            if (res.ok) { onSaved(); onClose(); }
            else setError(data.error ?? 'Failed to create prescription.');
        } catch { setError('Server offline.'); }
        setSaving(false);
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                <div className="bg-gradient-to-r from-violet-600 to-purple-700 px-6 py-4 text-white flex-shrink-0">
                    <h3 className="font-bold text-lg flex items-center gap-2"><PillIcon />Write Prescription</h3>
                    <p className="text-purple-200 text-sm">Patient: {client.name} · ID: <code className="font-mono text-purple-100 bg-white/10 px-1.5 py-0.5 rounded text-xs">{client.id}</code></p>
                </div>

                <div className="overflow-y-auto flex-1 p-6 space-y-5">
                    {/* Step 1 — Select medical issue */}
                    <div>
                        <p className="text-sm font-bold text-gray-700 mb-2">1. Select Medical Issue / ICD Code</p>
                        {loadIcd ? <div className="text-sm text-gray-400 animate-pulse">Loading issues…</div>
                            : issues.length === 0
                                ? <div className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-xl p-3">No medical issues recorded for this patient yet. Ask them to log symptoms first, or add an issue from the patient card.</div>
                                : (
                                    <div className="space-y-2 max-h-40 overflow-y-auto">
                                        {issues.map(iss => (
                                            <button key={iss.id} onClick={() => selectIssue(iss)}
                                                className={`w-full text-left p-3 rounded-xl border-2 transition-all ${issue?.id === iss.id ? 'border-violet-500 bg-violet-50' : 'border-gray-200 hover:border-violet-200'}`}>
                                                <div className="flex items-center gap-2">
                                                    <code className="text-xs font-mono font-bold text-violet-700 bg-violet-100 px-2 py-0.5 rounded">{iss.icd_code}</code>
                                                    <span className="text-sm font-semibold text-gray-800">{iss.symptom}</span>
                                                    <span className="text-xs text-gray-500">— {iss.icd_name}</span>
                                                    <span className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-full ${SEVERITY_COLORS[iss.severity as SeverityLevel]?.bg} ${SEVERITY_COLORS[iss.severity as SeverityLevel]?.text}`}>{iss.severity}</span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                    </div>

                    {/* Step 2 — Medicines */}
                    {issue && (
                        <>
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-sm font-bold text-gray-700">2. Medicines</p>
                                    <span className="text-xs text-gray-400">Total: <strong className="text-gray-700">₹{totalCost.toFixed(2)}</strong></span>
                                </div>
                                {sugMeds.length > 0 && medicines.length === 0 && (
                                    <div className="mb-2 p-2 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-700">
                                        💡 Auto-loaded best medicines for <strong>{issue.icd_code}</strong>. Edit as needed.
                                    </div>
                                )}
                                <div className="space-y-2">
                                    {medicines.map((m, i) => (
                                        <div key={i} className="flex items-start gap-2 bg-gray-50 border border-gray-200 rounded-xl p-3">
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-gray-800 text-sm">{m.medicine_name}</p>
                                                <p className="text-xs text-gray-500">{m.dosage} · {m.frequency} · {m.duration} · <strong>₹{m.unit_cost}</strong></p>
                                                {m.notes && <p className="text-xs text-gray-400 italic">{m.notes}</p>}
                                            </div>
                                            <button onClick={() => setMedicines(prev => prev.filter((_, j) => j !== i))}
                                                className="text-gray-300 hover:text-red-500 p-1 rounded transition-colors">
                                                <TrashIcon />
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                {/* Add custom medicine */}
                                {addingMed ? (
                                    <div className="border border-violet-200 rounded-xl p-3 mt-2 space-y-2 bg-violet-50">
                                        <div className="grid grid-cols-2 gap-2">
                                            {[['medicine_name', 'Medicine Name'], ['dosage', 'Dosage (e.g. 1 tab)'], ['frequency', 'Frequency (e.g. TID)'], ['duration', 'Duration (e.g. 5 days)']].map(([k, label]) => (
                                                <input key={k} placeholder={label} value={(newMed as any)[k]}
                                                    onChange={e => setNewMed(prev => ({ ...prev, [k]: e.target.value }))}
                                                    className="px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-violet-300" />
                                            ))}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <input type="number" placeholder="Cost (₹)" value={newMed.unit_cost || ''}
                                                onChange={e => setNewMed(prev => ({ ...prev, unit_cost: parseFloat(e.target.value) || 0 }))}
                                                className="w-28 px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-violet-300" />
                                            <button onClick={() => { if (newMed.medicine_name) { setMedicines(p => [...p, newMed]); setNewMed({ medicine_name: '', dosage: '', frequency: '', duration: '', unit_cost: 0 }); setAddingMed(false); } }}
                                                className="px-3 py-2 bg-violet-600 text-white text-xs font-bold rounded-lg hover:bg-violet-700">Add</button>
                                            <button onClick={() => setAddingMed(false)} className="px-3 py-2 text-gray-500 text-xs">Cancel</button>
                                        </div>
                                    </div>
                                ) : (
                                    <button onClick={() => setAddingMed(true)}
                                        className="mt-2 w-full border-2 border-dashed border-gray-300 text-gray-500 text-xs py-2 rounded-xl hover:border-violet-400 hover:text-violet-600 transition-colors flex items-center justify-center gap-1">
                                        <PlusIcon /> Add Custom Medicine
                                    </button>
                                )}
                            </div>

                            {/* Step 3 — Notes */}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">3. Diagnosis Notes</label>
                                <textarea value={diagNotes} onChange={e => setDiagNotes(e.target.value)} rows={3}
                                    placeholder="Clinical findings, treatment plan, follow-up instructions…"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 resize-none" />
                            </div>

                            {/* Cost summary */}
                            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-bold text-emerald-800">💊 Total Medicine Cost</span>
                                    <span className="text-2xl font-extrabold text-emerald-700">₹{totalCost.toFixed(2)}</span>
                                </div>
                                <p className="text-xs text-emerald-600 mt-1">Patient will pay this amount to the pharmacist after online payment.</p>
                            </div>
                        </>
                    )}

                    {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">{error}</p>}
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-gray-100 flex gap-3 flex-shrink-0">
                    <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50">Cancel</button>
                    <button onClick={handleSave} disabled={saving || !issue}
                        className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 text-white font-bold text-sm hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2">
                        {saving ? <><SpinnerIcon /> Saving…</> : <><PillIcon /> Send Prescription</>}
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── Add Issue Modal ──────────────────────────────────────────────────────────
const AddIssueModal: React.FC<{
    client: Client; token: string; doctorName: string;
    onClose: () => void; onSaved: () => void;
}> = ({ client, token, doctorName, onClose, onSaved }) => {
    const [symptom, setSymptom] = useState('');
    const [matches, setMatches] = useState<ReturnType<typeof searchSymptomIcd>>([]);
    const [selected, setSelected] = useState<ReturnType<typeof searchSymptomIcd>[0] | null>(null);
    const [severity, setSeverity] = useState<SeverityLevel>('Mild');
    const [notes, setNotes] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => { if (symptom.length > 1) setMatches(searchSymptomIcd(symptom)); else setMatches([]); }, [symptom]);

    const handleSave = async () => {
        if (!selected) return;
        setSaving(true); setError('');
        try {
            const res = await fetch(`${API}/medical-issues`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ clientId: client.id, symptom, icdCode: selected.icd_code, icdName: selected.icd_name, icdDescription: selected.icd_description, icdChapter: selected.icd_chapter, severity, notes: notes.trim() || undefined }),
            });
            const data = await res.json();
            if (res.ok) { onSaved(); onClose(); } else setError(data.error ?? 'Failed to save.');
        } catch { setError('Server offline.'); }
        setSaving(false);
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-violet-600 to-purple-700 px-6 py-4 text-white">
                    <h3 className="font-bold text-lg">Add Medical Issue</h3>
                    <p className="text-purple-200 text-sm">Patient: {client.name}</p>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Symptom</label>
                        <input type="text" value={symptom} onChange={e => { setSymptom(e.target.value); setSelected(null); }}
                            placeholder="e.g. fever, headache, joint pain…"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
                    </div>
                    {matches.length > 0 && (
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                            {matches.map(m => (
                                <button key={m.icd_code} onClick={() => setSelected(m)}
                                    className={`w-full text-left p-3 rounded-xl border-2 transition-all ${selected?.icd_code === m.icd_code ? 'border-violet-400 bg-violet-50' : 'border-gray-200 hover:border-violet-200'}`}>
                                    <div className="flex items-center gap-2">
                                        <code className="text-xs font-mono font-bold text-violet-700 bg-violet-100 px-2 py-0.5 rounded">{m.icd_code}</code>
                                        <span className="text-sm font-semibold text-gray-800">{m.icd_name}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{m.icd_description}</p>
                                </button>
                            ))}
                        </div>
                    )}
                    {selected && (
                        <>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Severity</label>
                                <div className="flex gap-2">
                                    {SEVERITIES.map(s => {
                                        const c = SEVERITY_COLORS[s]; return (
                                            <button key={s} onClick={() => setSeverity(s)}
                                                className={`flex-1 py-2 rounded-xl text-xs font-bold border-2 transition-all ${severity === s ? `${c.bg} ${c.text} ${c.border}` : 'border-gray-200 text-gray-500'}`}>{s}</button>
                                        );
                                    })}
                                </div>
                            </div>
                            <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Clinical observations…" rows={3}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none" />
                        </>
                    )}
                    {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">{error}</p>}
                </div>
                <div className="px-6 pb-6 flex gap-3">
                    <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50">Cancel</button>
                    <button onClick={handleSave} disabled={saving || !selected}
                        className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 text-white font-bold text-sm hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2">
                        {saving ? <SpinnerIcon /> : <PlusIcon />}{saving ? 'Saving…' : 'Add to Record'}
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── Client Card ──────────────────────────────────────────────────────────────
const ClientCard: React.FC<{ client: Client; token: string; doctorName: string; onIssueAdded: () => void }> = ({ client, token, doctorName, onIssueAdded }) => {
    const [expanded, setExpanded] = useState(false);
    const [issues, setIssues] = useState<MedicalIssue[]>([]);
    const [loading, setLoading] = useState(false);
    const [showAdd, setShowAdd] = useState(false);
    const [showPres, setShowPres] = useState(false);

    const loadIssues = async () => {
        setLoading(true);
        try { const res = await fetch(`${API}/medical-issues/${client.id}`, { headers: { Authorization: `Bearer ${token}` } }); if (res.ok) setIssues(await res.json()); }
        catch { /* offline */ }
        setLoading(false);
    };

    const handleExpand = () => { if (!expanded) loadIssues(); setExpanded(!expanded); };
    const handleDelete = async (id: string) => { setIssues(p => p.filter(i => i.id !== id)); try { await fetch(`${API}/medical-issues/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }); } catch { } };

    return (
        <>
            {showAdd && <AddIssueModal client={client} token={token} doctorName={doctorName} onClose={() => setShowAdd(false)} onSaved={() => { loadIssues(); onIssueAdded(); }} />}
            {showPres && <PrescribeModal client={client} token={token} doctorName={doctorName} onClose={() => setShowPres(false)} onSaved={onIssueAdded} />}

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex items-center gap-4 p-5">
                    <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center text-white flex-shrink-0"><UserIcon /></div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-gray-900">{client.name}</h3>
                            {client.issue_count > 0 && <span className="text-xs font-bold bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">{client.issue_count} issue{client.issue_count !== 1 ? 's' : ''}</span>}
                        </div>
                        <p className="text-sm text-gray-500">{client.email}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                            {client.age && <span>Age: {client.age}</span>}
                            {client.gender && <><span>·</span><span className="capitalize">{client.gender}</span></>}
                            {client.blood_group && <><span>·</span><span>🩸 {client.blood_group}</span></>}
                        </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <button onClick={() => setShowAdd(true)}
                            className="flex items-center gap-1 px-3 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-lg transition-colors">
                            <PlusIcon /> Add Issue
                        </button>
                        <button onClick={() => setShowPres(true)}
                            className="flex items-center gap-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors">
                            <PillIcon /> Prescribe
                        </button>
                        <button onClick={handleExpand} className="p-2 rounded-lg text-gray-400 hover:bg-gray-100">
                            <ChevronIcon open={expanded} />
                        </button>
                    </div>
                </div>

                {expanded && (
                    <div className="border-t border-gray-100 px-5 pb-5 pt-4">
                        {loading ? <div className="flex justify-center py-4 text-gray-400"><SpinnerIcon /></div>
                            : issues.length === 0 ? <p className="text-sm text-gray-400 text-center py-4">No medical issues recorded.</p>
                                : (
                                    <div className="space-y-3">
                                        {issues.map(issue => {
                                            const sev = SEVERITY_COLORS[issue.severity as SeverityLevel] ?? SEVERITY_COLORS.Mild;
                                            return (
                                                <div key={issue.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl group">
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <span className="font-semibold text-gray-900 text-sm capitalize">{issue.symptom}</span>
                                                            <code className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">{issue.icd_code}</code>
                                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${sev.bg} ${sev.text}`}>{issue.severity}</span>
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-0.5">{issue.icd_name}</p>
                                                        {issue.notes && <p className="text-xs text-gray-500 italic mt-1">"{issue.notes}"</p>}
                                                    </div>
                                                    <button onClick={() => handleDelete(issue.id)} className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 p-1 rounded transition-all"><TrashIcon /></button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                    </div>
                )}
            </div>
        </>
    );
};

// ─── Doctor Dashboard Main ────────────────────────────────────────────────────
const DoctorDashboardPage: React.FC = () => {
    const { authUser, token } = useAuth();
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [refreshKey, setRefreshKey] = useState(0);
    const [activeTab, setActiveTab] = useState<'patients' | 'prescriptions' | 'consultations'>('patients');
    const [myPres, setMyPres] = useState<any[]>([]);
    const [presLoading, setPresLoading] = useState(false);
    const [consultations, setConsultations] = useState<ConsultRow[]>([]);
    const [consultLoading, setConsultLoading] = useState(false);
    const [respondingId, setRespondingId] = useState<string | null>(null);
    const [consultError, setConsultError] = useState('');

    const loadClients = useCallback(async () => {
        if (!token) return;
        setLoading(true);
        try { const res = await fetch(`${API}/clients`, { headers: { Authorization: `Bearer ${token}` } }); if (res.ok) setClients(await res.json()); }
        catch { setClients([{ id: 'client_001', name: 'Rohan Mehta', email: 'rohan.mehta@example.com', age: 28, gender: 'Male', blood_group: 'O+', phone: null, created_at: new Date().toISOString(), issue_count: 2 }]); }
        setLoading(false);
    }, [token]);

    const loadPrescriptions = useCallback(async () => {
        if (!token) return;
        setPresLoading(true);
        try { const res = await fetch(`${API}/prescriptions/mine`, { headers: { Authorization: `Bearer ${token}` } }); if (res.ok) setMyPres(await res.json()); }
        catch { }
        setPresLoading(false);
    }, [token]);

    const loadConsultations = useCallback(async () => {
        if (!token) return;
        setConsultLoading(true); setConsultError('');
        try {
            const res = await fetch(`${API}/consultations/doctor`, { headers: { Authorization: `Bearer ${token}` } });
            const data = await res.json();
            if (res.ok) setConsultations(data);
            else setConsultError(data.error ?? 'Failed to load consultations.');
        }
        catch { setConsultError('Cannot reach server. Please restart the backend.'); }
        setConsultLoading(false);
    }, [token]);

    const respondConsult = async (id: string, status: 'accepted' | 'rejected') => {
        if (!token) return;
        setRespondingId(id);
        try {
            const res = await fetch(`${API}/consultations/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ status }),
            });
            if (res.ok) setConsultations(prev => prev.map(c => c.id === id ? { ...c, status } : c));
        } catch { }
        setRespondingId(null);
    };

    useEffect(() => { loadClients(); }, [loadClients, refreshKey]);
    useEffect(() => { if (activeTab === 'prescriptions') loadPrescriptions(); }, [activeTab, loadPrescriptions]);
    useEffect(() => { if (activeTab === 'consultations') loadConsultations(); }, [activeTab, loadConsultations]);

    const filtered = clients.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()));
    const totalIssues = clients.reduce((s, c) => s + c.issue_count, 0);

    return (
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
            {/* Header */}
            <div className="relative overflow-hidden bg-gradient-to-br from-violet-600 to-purple-800 rounded-2xl p-8 text-white shadow-lg">
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/4 translate-x-1/4" />
                <div className="relative">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="bg-white/20 p-2.5 rounded-xl"><HeartIcon /></div>
                        <div>
                            <h1 className="text-2xl font-extrabold">Doctor Dashboard</h1>
                            <p className="text-purple-200 text-sm">Dr. {authUser?.name} · {authUser?.specialization ?? 'General Physician'} · {authUser?.hospital ?? 'City Health Hub'}</p>
                        </div>
                    </div>
                    <div className="mt-5 grid grid-cols-3 gap-4 max-w-xs">
                        <div className="text-center"><p className="text-2xl font-bold">{clients.length}</p><p className="text-xs text-purple-200">Patients</p></div>
                        <div className="text-center border-x border-white/20"><p className="text-2xl font-bold">{totalIssues}</p><p className="text-xs text-purple-200">Issues</p></div>
                        <div className="text-center"><p className="text-2xl font-bold">{myPres.length || '—'}</p><p className="text-xs text-purple-200">Prescriptions</p></div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 gap-1 overflow-x-auto">
                {(['patients', 'prescriptions', 'consultations'] as const).map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)}
                        className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap capitalize ${activeTab === tab ? 'border-violet-600 text-violet-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                        {tab === 'patients' ? `🧑‍⚕️ Patients (${clients.length})`
                            : tab === 'prescriptions' ? `💊 My Prescriptions (${myPres.length})`
                                : `📬 Consultation Requests (${consultations.filter(c => c.status === 'pending').length})`}
                    </button>
                ))}
            </div>

            {/* Patients Tab */}
            {activeTab === 'patients' && (
                <>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-400"><SearchIcon /></div>
                        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                            placeholder="Search patients…"
                            className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
                    </div>
                    {loading ? <div className="flex items-center justify-center py-16 text-gray-400"><SpinnerIcon /><span className="ml-2">Loading patients…</span></div>
                        : filtered.length === 0 ? <div className="text-center py-16 bg-white rounded-2xl border border-gray-100"><div className="w-16 h-16 bg-violet-50 rounded-full flex items-center justify-center mx-auto mb-4 text-violet-400"><UserIcon /></div><p className="text-gray-500">No patients found.</p></div>
                            : (
                                <div className="space-y-4">
                                    <p className="text-sm text-gray-500">{filtered.length} patient{filtered.length !== 1 ? 's' : ''}</p>
                                    {filtered.map(client => (
                                        <ClientCard key={client.id} client={client} token={token!} doctorName={authUser?.name ?? 'Doctor'} onIssueAdded={() => setRefreshKey(k => k + 1)} />
                                    ))}
                                </div>
                            )}
                </>
            )}

            {/* Prescriptions Tab */}
            {activeTab === 'prescriptions' && (
                presLoading ? <div className="flex justify-center py-12 text-gray-400 animate-pulse">Loading prescriptions…</div>
                    : myPres.length === 0 ? (
                        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                            <div className="text-4xl mb-3">💊</div>
                            <p className="font-semibold text-gray-700">No prescriptions written yet</p>
                            <p className="text-sm text-gray-400 mt-1">Click "Prescribe" on a patient card to write one.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {myPres.map((p: any) => (
                                <div key={p.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                                    <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
                                        <div>
                                            <p className="font-bold text-gray-900">{p.patient_name}</p>
                                            <p className="text-xs text-gray-500">{p.patient_email}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${p.status === 'dispensed' ? 'bg-green-100 text-green-700' : p.status === 'paid' ? 'bg-blue-100 text-blue-700' : p.paid ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
                                                {p.status === 'dispensed' ? '✅ Dispensed' : p.paid ? '💳 Paid — awaiting dispense' : '⏳ Pending Payment'}
                                            </span>
                                            <span className="text-xs text-gray-400">{new Date(p.created_at).toLocaleDateString('en-IN')}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 mb-3">
                                        <code className="text-xs font-mono font-bold text-violet-700 bg-violet-100 px-2 py-0.5 rounded">{p.icd_code}</code>
                                        <span className="text-sm text-gray-700">{p.icd_name}</span>
                                        <span className="ml-auto font-bold text-emerald-700">₹{p.total_cost?.toFixed(2)}</span>
                                    </div>
                                    {p.items?.length > 0 && (
                                        <div className="space-y-1.5">
                                            {p.items.map((m: any, i: number) => (
                                                <div key={i} className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
                                                    <span className="font-semibold">{m.medicine_name}</span>
                                                    <span className="text-gray-400">·</span><span>{m.dosage} {m.frequency}</span>
                                                    <span className="text-gray-400">·</span><span>{m.duration}</span>
                                                    <span className="ml-auto font-medium text-gray-700">₹{m.unit_cost}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )
            )}

            {/* Consultation Requests Tab */}
            {activeTab === 'consultations' && (
                consultLoading ? (
                    <div className="flex items-center justify-center py-16 text-gray-400">
                        <svg className="animate-spin w-5 h-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                        Loading requests…
                    </div>
                ) : consultError ? (
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
                        <div className="text-4xl mb-3">⚠️</div>
                        <p className="font-semibold text-red-700 mb-1">Could not load consultations</p>
                        <p className="text-sm text-red-600 mb-4">{consultError}</p>
                        <button onClick={loadConsultations}
                            className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-xl transition-colors">
                            🔄 Retry
                        </button>
                    </div>
                ) : consultations.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
                        <div className="text-5xl mb-4">📬</div>
                        <p className="font-semibold text-gray-700">No consultation requests yet</p>
                        <p className="text-sm text-gray-400 mt-1">Patients will appear here when they request a consultation with you.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <p className="text-sm text-gray-500">{consultations.filter(c => c.status === 'pending').length} pending · {consultations.length} total</p>
                        {consultations.map(c => {
                            const sysConfig = {
                                Allopathy: { emoji: '🏥', cls: 'bg-blue-100 text-blue-800' },
                                Ayurveda: { emoji: '🌿', cls: 'bg-green-100 text-green-800' },
                                Homeopathy: { emoji: '💧', cls: 'bg-cyan-100 text-cyan-800' },
                                Siddha: { emoji: '⚗️', cls: 'bg-orange-100 text-orange-800' },
                                Unani: { emoji: '🧪', cls: 'bg-purple-100 text-purple-800' },
                                Naturopathy: { emoji: '🧘', cls: 'bg-rose-100 text-rose-800' },
                            } as Record<string, { emoji: string; cls: string }>;
                            const sys = sysConfig[c.medical_system] ?? { emoji: '🏥', cls: 'bg-gray-100 text-gray-800' };
                            const statusStyle = c.status === 'accepted'
                                ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                                : c.status === 'rejected'
                                    ? 'bg-red-100 text-red-700 border-red-200'
                                    : 'bg-amber-100 text-amber-700 border-amber-200';
                            return (
                                <div key={c.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
                                    <div className="flex items-start justify-between gap-3 flex-wrap">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-violet-100 rounded-full flex items-center justify-center text-violet-700 font-bold text-sm flex-shrink-0">
                                                {c.client_name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900">{c.client_name}</p>
                                                <p className="text-xs text-gray-500">{c.client_email}</p>
                                                <div className="flex items-center gap-2 mt-1 text-xs text-gray-400 flex-wrap">
                                                    {c.age && <span>Age: {c.age}</span>}
                                                    {c.gender && <><span>·</span><span className="capitalize">{c.gender}</span></>}
                                                    {c.blood_group && <><span>·</span><span>🩸 {c.blood_group}</span></>}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${statusStyle} capitalize`}>
                                                {c.status === 'pending' ? '⏳ Pending' : c.status === 'accepted' ? '✅ Accepted' : '❌ Rejected'}
                                            </span>
                                            <span className="text-xs text-gray-400">{new Date(c.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${sys.cls}`}>{sys.emoji} {c.medical_system}</span>
                                    </div>

                                    {c.message && (
                                        <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
                                            <p className="text-xs font-semibold text-gray-500 mb-1">Patient Message</p>
                                            <p className="text-sm text-gray-700 italic">"{c.message}"</p>
                                        </div>
                                    )}

                                    {c.status === 'pending' && (
                                        <div className="flex gap-3 pt-1">
                                            <button
                                                onClick={() => respondConsult(c.id, 'accepted')}
                                                disabled={respondingId === c.id}
                                                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                                            >
                                                {respondingId === c.id ? '...' : '✅ Accept'}
                                            </button>
                                            <button
                                                onClick={() => respondConsult(c.id, 'rejected')}
                                                disabled={respondingId === c.id}
                                                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-red-400 to-rose-500 text-white text-xs font-bold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                                            >
                                                {respondingId === c.id ? '...' : '❌ Decline'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )
            )}
        </div>
    );
};

export default DoctorDashboardPage;
