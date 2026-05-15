import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { searchSymptomIcd, ALL_SYMPTOM_KEYWORDS, SEVERITY_COLORS } from '../constants/symptomIcdMap';
import { MedicalIssue, SymptomIcdMatch, SeverityLevel } from '../types';

// ─── Medical Systems Config ───────────────────────────────────────────────────
const MEDICAL_SYSTEMS = [
    {
        id: 'Allopathy',
        label: 'Allopathy',
        emoji: '🏥',
        desc: 'Modern evidence-based medicine. Treats symptoms with drugs, surgery & therapies.',
        color: 'from-blue-500 to-indigo-600',
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        text: 'text-blue-700',
        badge: 'bg-blue-100 text-blue-800',
    },
    {
        id: 'Ayurveda',
        label: 'Ayurveda',
        emoji: '🌿',
        desc: 'Ancient Indian system balancing Vata, Pitta & Kapha through herbs & lifestyle.',
        color: 'from-green-500 to-emerald-600',
        bg: 'bg-green-50',
        border: 'border-green-200',
        text: 'text-green-700',
        badge: 'bg-green-100 text-green-800',
    },
    {
        id: 'Homeopathy',
        label: 'Homeopathy',
        emoji: '💧',
        desc: 'Highly diluted natural substances to stimulate the body\'s self-healing ability.',
        color: 'from-cyan-500 to-teal-600',
        bg: 'bg-cyan-50',
        border: 'border-cyan-200',
        text: 'text-cyan-700',
        badge: 'bg-cyan-100 text-cyan-800',
    },
    {
        id: 'Siddha',
        label: 'Siddha',
        emoji: '⚗️',
        desc: 'Tamil classical medicine using minerals, metals & herbs with Vatha-Pitta-Kapha theory.',
        color: 'from-orange-500 to-amber-600',
        bg: 'bg-orange-50',
        border: 'border-orange-200',
        text: 'text-orange-700',
        badge: 'bg-orange-100 text-orange-800',
    },
    {
        id: 'Unani',
        label: 'Unani',
        emoji: '🧪',
        desc: 'Greco-Islamic system balancing four humours using medicinal plants & foods.',
        color: 'from-purple-500 to-violet-600',
        bg: 'bg-purple-50',
        border: 'border-purple-200',
        text: 'text-purple-700',
        badge: 'bg-purple-100 text-purple-800',
    },
    {
        id: 'Naturopathy',
        label: 'Naturopathy & Yoga',
        emoji: '🧘',
        desc: 'Drug-free healing using diet, exercise, yoga, hydrotherapy & lifestyle changes.',
        color: 'from-rose-500 to-pink-600',
        bg: 'bg-rose-50',
        border: 'border-rose-200',
        text: 'text-rose-700',
        badge: 'bg-rose-100 text-rose-800',
    },
];

interface DoctorRow {
    id: string; name: string; email: string;
    specialization: string; hospital: string;
    license_no: string; gender?: string; age?: number;
}

const API = 'http://localhost:3001/api';

// ─── Icons ────────────────────────────────────────────────────────────────────
const SearchIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>;
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M5 12h14" /><path d="M12 5v14" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>;
const CheckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M20 6 9 17l-5-5" /></svg>;
const SpinnerIcon = () => <svg className="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>;
const HeartIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>;
const InfoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>;
const PillIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></svg>;
const CardIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><rect width="20" height="14" x="2" y="5" rx="2" /><line x1="2" x2="22" y1="10" y2="10" /></svg>;

// ─── Types ────────────────────────────────────────────────────────────────────
interface Prescription {
    id: string;
    doctor_name: string;
    doctor_name_full?: string;
    doctor_specialization?: string;
    icd_code: string;
    icd_name: string;
    tm2_code?: string;
    diagnosis_notes?: string;
    total_cost: number;
    status: 'pending' | 'paid' | 'dispensed';
    paid: number;
    paid_at?: string;
    dispensed_at?: string;
    created_at: string;
    items: PrescriptionItem[];
}
interface PrescriptionItem {
    medicine_name: string;
    dosage: string;
    frequency: string;
    duration: string;
    unit_cost: number;
    notes?: string;
}

// ─── Payment Gateway Modal ────────────────────────────────────────────────────
const PaymentModal: React.FC<{
    prescription: Prescription;
    token: string;
    onClose: () => void;
    onPaid: (id: string, txn: string) => void;
}> = ({ prescription, token, onClose, onPaid }) => {
    const [method, setMethod] = useState<'UPI' | 'Card' | 'NetBanking'>('UPI');
    const [upiId, setUpiId] = useState('');
    const [cardNo, setCardNo] = useState('');
    const [cardName, setCardName] = useState('');
    const [cardExp, setCardExp] = useState('');
    const [cardCvv, setCardCvv] = useState('');
    const [netBank, setNetBank] = useState('SBI');
    const [paying, setPaying] = useState(false);
    const [step, setStep] = useState<'form' | 'processing' | 'success'>('form');
    const [txnId, setTxnId] = useState('');
    const [error, setError] = useState('');

    const handlePay = async () => {
        // Basic validation
        if (method === 'UPI' && !upiId.includes('@')) { setError('Enter a valid UPI ID (e.g. name@upi)'); return; }
        if (method === 'Card' && (cardNo.replace(/\s/g, '').length < 16 || !cardName || !cardExp || cardCvv.length < 3)) { setError('Please fill all card details correctly.'); return; }
        setError('');
        setPaying(true);
        setStep('processing');

        try {
            // Simulate network delay
            await new Promise(r => setTimeout(r, 1800));
            const res = await fetch(`${API}/prescriptions/${prescription.id}/pay`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ paymentMethod: method }),
            });
            const data = await res.json();
            if (res.ok) {
                setTxnId(data.transactionId);
                setStep('success');
                onPaid(prescription.id, data.transactionId);
            } else {
                setError(data.error ?? 'Payment failed. Please try again.');
                setStep('form');
            }
        } catch {
            setError('Server unreachable. Please try again.');
            setStep('form');
        }
        setPaying(false);
    };

    const formatCard = (v: string) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">

                {/* Processing overlay */}
                {step === 'processing' && (
                    <div className="p-16 flex flex-col items-center gap-4">
                        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                        <p className="font-bold text-gray-800 text-lg">Processing Payment…</p>
                        <p className="text-sm text-gray-500">Connecting to secure payment gateway</p>
                    </div>
                )}

                {/* Success */}
                {step === 'success' && (
                    <div className="p-10 flex flex-col items-center gap-4 text-center">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
                        </div>
                        <h3 className="text-2xl font-extrabold text-gray-900">Payment Successful!</h3>
                        <div className="bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 w-full text-left space-y-2">
                            <div className="flex justify-between text-sm"><span className="text-gray-500">Amount Paid</span><span className="font-bold text-gray-900">₹{prescription.total_cost.toFixed(2)}</span></div>
                            <div className="flex justify-between text-sm"><span className="text-gray-500">Payment Method</span><span className="font-semibold">{method}</span></div>
                            <div className="flex justify-between text-sm"><span className="text-gray-500">Transaction ID</span><code className="text-xs font-mono text-blue-700 font-bold">{txnId}</code></div>
                        </div>
                        <p className="text-sm text-gray-500">Visit the pharmacy with your <strong>Patient ID</strong> to collect your medicines.</p>
                        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 w-full">
                            <p className="text-xs text-amber-800">🪪 Show your Patient ID at the counter:</p>
                            <code className="text-sm font-mono font-bold text-amber-900 block mt-1 break-all">{localStorage.getItem('skillstack_user') ? JSON.parse(localStorage.getItem('skillstack_user')!).id : '—'}</code>
                        </div>
                        <button onClick={onClose} className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl hover:opacity-90 transition-opacity">Done</button>
                    </div>
                )}

                {/* Payment Form */}
                {step === 'form' && (
                    <>
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-5 text-white">
                            <h3 className="font-bold text-lg flex items-center gap-2"><CardIcon /> Secure Payment</h3>
                            <p className="text-blue-200 text-sm mt-0.5">{prescription.icd_name} · Dr. {prescription.doctor_name_full ?? prescription.doctor_name}</p>
                            <p className="text-3xl font-extrabold mt-3">₹{prescription.total_cost.toFixed(2)}</p>
                        </div>

                        <div className="p-6 space-y-5">
                            {/* Method selector */}
                            <div>
                                <p className="text-sm font-semibold text-gray-700 mb-2">Payment Method</p>
                                <div className="grid grid-cols-3 gap-2">
                                    {(['UPI', 'Card', 'NetBanking'] as const).map(m => (
                                        <button key={m} onClick={() => setMethod(m)}
                                            className={`py-2.5 text-sm font-semibold rounded-xl border-2 transition-all ${method === m ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                                            {m === 'UPI' ? '📱 UPI' : m === 'Card' ? '💳 Card' : '🏦 Net'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* UPI */}
                            {method === 'UPI' && (
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">UPI ID</label>
                                    <input value={upiId} onChange={e => setUpiId(e.target.value)}
                                        placeholder="yourname@upi" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                    <div className="flex gap-2 mt-2 flex-wrap">
                                        {['@okaxis', '@paytm', '@ybl', '@upi'].map(suffix => (
                                            <button key={suffix} onClick={() => setUpiId(prev => prev.split('@')[0] + suffix)}
                                                className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs rounded-full hover:bg-blue-100 hover:text-blue-700 transition-colors">{suffix}</button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Card */}
                            {method === 'Card' && (
                                <div className="space-y-3">
                                    <input value={formatCard(cardNo)} onChange={e => setCardNo(e.target.value.replace(/\s/g, ''))}
                                        placeholder="1234 5678 9012 3456" maxLength={19}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                    <input value={cardName} onChange={e => setCardName(e.target.value.toUpperCase())}
                                        placeholder="CARDHOLDER NAME"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-semibold tracking-wide focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                    <div className="grid grid-cols-2 gap-3">
                                        <input value={cardExp} onChange={e => { const v = e.target.value.replace(/\D/g, ''); setCardExp(v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2, 4) : v); }}
                                            placeholder="MM/YY" maxLength={5}
                                            className="px-4 py-3 border border-gray-200 rounded-xl text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                        <input value={cardCvv} onChange={e => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                                            placeholder="CVV" type="password" maxLength={3}
                                            className="px-4 py-3 border border-gray-200 rounded-xl text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                    </div>
                                </div>
                            )}

                            {/* Net Banking */}
                            {method === 'NetBanking' && (
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Select Bank</label>
                                    <select value={netBank} onChange={e => setNetBank(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400">
                                        {['SBI', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra', 'Punjab National Bank', 'Bank of Baroda'].map(b => (
                                            <option key={b}>{b}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 p-3 rounded-xl">{error}</p>}

                            {/* Security note */}
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                                256-bit SSL encrypted · PCI-DSS compliant · Demo mode
                            </div>
                        </div>

                        <div className="px-6 pb-6 flex gap-3">
                            <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50">Cancel</button>
                            <button onClick={handlePay} disabled={paying}
                                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white font-bold text-sm hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2">
                                {paying ? <SpinnerIcon /> : <CardIcon />}
                                Pay ₹{prescription.total_cost.toFixed(2)}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

// ─── Prescription Card ────────────────────────────────────────────────────────
const PrescriptionCard: React.FC<{
    pres: Prescription; token: string; clientId: string;
    onPaid: (id: string, txn: string) => void;
}> = ({ pres, token, clientId, onPaid }) => {
    const [showPayment, setShowPayment] = useState(false);
    const statusMap = {
        pending: { label: '⏳ Awaiting Payment', cls: 'bg-amber-100 text-amber-700 border-amber-200' },
        paid: { label: '💳 Paid — Collect at Pharmacy', cls: 'bg-blue-100 text-blue-700 border-blue-200' },
        dispensed: { label: '✅ Dispensed', cls: 'bg-green-100 text-green-700 border-green-200' },
    };
    const st = statusMap[pres.status] ?? statusMap.pending;
    const fmt = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    return (
        <>
            {showPayment && (
                <PaymentModal prescription={pres} token={token} onClose={() => setShowPayment(false)} onPaid={onPaid} />
            )}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {/* Header */}
                <div className="px-5 py-4 border-b border-gray-100 flex items-start justify-between gap-3 flex-wrap">
                    <div>
                        <p className="font-bold text-gray-900">Dr. {pres.doctor_name_full ?? pres.doctor_name}</p>
                        {pres.doctor_specialization && <p className="text-xs text-gray-500">{pres.doctor_specialization}</p>}
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                        <span className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${st.cls}`}>{st.label}</span>
                        <span className="text-xs text-gray-400">{fmt(pres.created_at)}</span>
                    </div>
                </div>

                <div className="px-5 py-4 space-y-3">
                    {/* Diagnosis */}
                    <div className="flex items-center gap-2 flex-wrap">
                        <code className="text-xs font-mono font-bold text-violet-700 bg-violet-100 px-2.5 py-1 rounded-lg">{pres.icd_code}</code>
                        {pres.tm2_code && <code className="text-xs font-mono font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-lg">TM2: {pres.tm2_code}</code>}
                        <span className="text-sm font-semibold text-gray-700">{pres.icd_name}</span>
                    </div>
                    {pres.diagnosis_notes && (
                        <p className="text-xs text-gray-500 italic bg-gray-50 px-3 py-2 rounded-lg">📋 {pres.diagnosis_notes}</p>
                    )}

                    {/* Medicines */}
                    {pres.items?.length > 0 && (
                        <div className="space-y-2">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">💊 Prescribed Medicines</p>
                            {pres.items.map((m, i) => (
                                <div key={i} className="flex items-center justify-between gap-3 bg-gray-50 rounded-xl px-4 py-2.5 text-sm">
                                    <div>
                                        <span className="font-semibold text-gray-800">{m.medicine_name}</span>
                                        <span className="text-gray-400 text-xs ml-2">{m.dosage} · {m.frequency} · {m.duration}</span>
                                        {m.notes && <p className="text-xs text-gray-400 italic mt-0.5">{m.notes}</p>}
                                    </div>
                                    <span className="font-bold text-gray-700 flex-shrink-0">₹{m.unit_cost}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Total + Pay */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                        <div>
                            <p className="text-xs text-gray-500">Total Amount</p>
                            <p className="text-2xl font-extrabold text-gray-900">₹{pres.total_cost.toFixed(2)}</p>
                        </div>
                        {pres.status === 'pending' && (
                            <button onClick={() => setShowPayment(true)}
                                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white font-bold rounded-xl hover:opacity-90 transition-opacity shadow-md">
                                <CardIcon /> Pay Now
                            </button>
                        )}
                        {pres.status === 'dispensed' && pres.dispensed_at && (
                            <div className="text-right">
                                <p className="text-xs text-green-600 font-semibold">Collected on</p>
                                <p className="text-sm font-bold text-green-700">{fmt(pres.dispensed_at)}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

// ─── Issue Row (existing issues display) ──────────────────────────────────────
const IssueRow: React.FC<{ issue: MedicalIssue; onDelete: (id: string) => void }> = ({ issue, onDelete }) => {
    const sev = SEVERITY_COLORS[issue.severity as SeverityLevel] ?? SEVERITY_COLORS.Mild;
    return (
        <div className="flex items-start gap-4 p-4 bg-white rounded-xl border border-gray-100 hover:shadow-sm transition-shadow group">
            <div className="flex-shrink-0 w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center text-rose-400"><HeartIcon /></div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-bold text-gray-900 capitalize">{issue.symptom}</span>
                    <code className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">{issue.icd_code}</code>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${sev.bg} ${sev.text}`}>{issue.severity}</span>
                </div>
                <p className="text-sm text-gray-600 font-medium">{issue.icd_name}</p>
                {issue.notes && <p className="text-xs text-gray-500 mt-1.5 italic bg-gray-50 px-2 py-1 rounded-lg">"{issue.notes}"</p>}
                <p className="text-xs text-gray-400 mt-2">
                    Added by: <strong>{issue.added_by === 'self' ? 'You' : issue.added_by_name ?? 'Doctor'}</strong>
                    {' · '}{new Date(issue.added_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
            </div>
            <button onClick={() => onDelete(issue.id)}
                className="flex-shrink-0 p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all">
                <TrashIcon />
            </button>
        </div>
    );
};

// ─── Confidence Badge ─────────────────────────────────────────────────────────
const ConfidenceBadge: React.FC<{ confidence: SymptomIcdMatch['confidence'] }> = ({ confidence }) => {
    const styles = { exact: 'bg-emerald-100 text-emerald-800', high: 'bg-blue-100 text-blue-800', medium: 'bg-amber-100 text-amber-800', low: 'bg-gray-100 text-gray-600' };
    return <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${styles[confidence]}`}>{confidence} match</span>;
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const SymptomCheckerPage: React.FC = () => {
    const { authUser, token } = useAuth();
    const [activeTab, setActiveTab] = useState<'symptoms' | 'prescriptions' | 'doctors'>('symptoms');
    // Doctor-finder state
    const [selectedSystem, setSelectedSystem] = useState<string | null>(null);
    const [doctors, setDoctors] = useState<DoctorRow[]>([]);
    const [loadingDoctors, setLoadingDoctors] = useState(false);
    const [symptomInput, setSymptomInput] = useState('');
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [matches, setMatches] = useState<SymptomIcdMatch[]>([]);
    const [selected, setSelected] = useState<SymptomIcdMatch | null>(null);
    const [severity, setSeverity] = useState<SeverityLevel>('Mild');
    const [notes, setNotes] = useState('');
    const [saving, setSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [myIssues, setMyIssues] = useState<MedicalIssue[]>([]);
    const [loadingIssues, setLoadingIssues] = useState(true);
    const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
    const [loadingPres, setLoadingPres] = useState(true);
    const [error, setError] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const clientId = authUser?.id;

    // ── Load issues ──────────────────────────────────────────────────────────────
    const loadIssues = useCallback(async () => {
        if (!clientId || !token) return;
        setLoadingIssues(true);
        try { const res = await fetch(`${API}/medical-issues/${clientId}`, { headers: { Authorization: `Bearer ${token}` } }); if (res.ok) setMyIssues(await res.json()); }
        catch { } finally { setLoadingIssues(false); }
    }, [clientId, token]);

    // ── Load prescriptions ───────────────────────────────────────────────────────
    const loadPrescriptions = useCallback(async () => {
        if (!token) return;
        setLoadingPres(true);
        try { const res = await fetch(`${API}/prescriptions/patient`, { headers: { Authorization: `Bearer ${token}` } }); if (res.ok) setPrescriptions(await res.json()); }
        catch { } finally { setLoadingPres(false); }
    }, [token]);

    useEffect(() => { loadIssues(); loadPrescriptions(); }, [loadIssues, loadPrescriptions]);

    // ── Load doctors by chosen medical system ────────────────────────────────────
    const loadDoctors = useCallback(async (system: string) => {
        if (!token) return;
        setLoadingDoctors(true);
        try {
            const res = await fetch(`${API}/doctors?system=${encodeURIComponent(system)}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) setDoctors(await res.json());
            else setDoctors([]);
        } catch { setDoctors([]); }
        finally { setLoadingDoctors(false); }
    }, [token]);

    const handleSelectSystem = (id: string) => {
        setSelectedSystem(id);
        loadDoctors(id);
    };

    // ── Way of Medicine + Consultation ───────────────────────────────────────────
    const [wayOfMedicine, setWayOfMedicine] = useState<string>('Allopathy');
    const [consultMsg, setConsultMsg] = useState('');
    const [consultSending, setConsultSending] = useState(false);
    const [consultSuccess, setConsultSuccess] = useState<string | null>(null);
    const [consultError, setConsultError] = useState('');
    const [consultingDoctorId, setConsultingDoctorId] = useState<string | null>(null);

    const sendConsultation = async (doctorId: string, system: string) => {
        if (!token) return;
        setConsultSending(true); setConsultError(''); setConsultSuccess(null); setConsultingDoctorId(doctorId);
        try {
            const res = await fetch(`${API}/consultations`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ doctorId, medicalSystem: system, message: consultMsg || undefined }),
            });
            const data = await res.json();
            if (res.ok) { setConsultSuccess(data.message); setConsultMsg(''); setTimeout(() => setConsultSuccess(null), 4000); }
            else setConsultError(data.error ?? 'Failed to send.');
        } catch { setConsultError('Server offline.'); }
        setConsultSending(false); setConsultingDoctorId(null);
    };

    // ── Symptom search ───────────────────────────────────────────────────────────
    useEffect(() => {
        const q = symptomInput.toLowerCase().trim();
        if (q.length < 2) { setSuggestions([]); setMatches([]); setSelected(null); return; }
        setSuggestions(ALL_SYMPTOM_KEYWORDS.filter(k => k.includes(q)).slice(0, 6));
        const m = searchSymptomIcd(symptomInput);
        setMatches(m);
        if (m.length === 0) setSelected(null);
    }, [symptomInput]);

    const handleSelectSuggestion = (kw: string) => {
        setSymptomInput(kw); setShowDropdown(false);
        const m = searchSymptomIcd(kw);
        setMatches(m);
        if (m.length > 0) setSelected(m[0]);
        inputRef.current?.blur();
    };

    const handleSave = async () => {
        if (!selected || !clientId) return;
        if (!token) { setError('Not authenticated.'); return; }

        // If user chose 'find-doctor', switch to that tab instead of saving
        if (wayOfMedicine === 'find-doctor') {
            setActiveTab('doctors');
            return;
        }

        setSaving(true); setError('');
        try {
            const res = await fetch(`${API}/medical-issues`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ clientId, symptom: symptomInput, icdCode: selected.icd_code, icdName: selected.icd_name, icdDescription: selected.icd_description, icdChapter: selected.icd_chapter, severity, notes: notes.trim() || undefined }),
            });
            const data = await res.json();
            if (res.ok) {
                setSaveSuccess(true);
                setSymptomInput(''); setMatches([]); setSelected(null); setNotes(''); setSeverity('Mild');
                await loadIssues();
                // Auto-request consultation: Allopathy → doctor_001, others → first from system
                if (wayOfMedicine !== 'Allopathy') {
                    const docRes = await fetch(`${API}/doctors?system=${encodeURIComponent(wayOfMedicine)}`, { headers: { Authorization: `Bearer ${token}` } });
                    if (docRes.ok) {
                        const docs: DoctorRow[] = await docRes.json();
                        const targetDoc = docs[0];
                        if (targetDoc) {
                            await fetch(`${API}/consultations`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                                body: JSON.stringify({ doctorId: targetDoc.id, medicalSystem: wayOfMedicine, message: `Auto-request after saving symptom: ${symptomInput}` }),
                            });
                        }
                    }
                } else {
                    // Default → Dr. Anjali Rao (doctor_001)
                    await fetch(`${API}/consultations`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                        body: JSON.stringify({ doctorId: 'doctor_001', medicalSystem: 'Allopathy', message: `Auto-request after saving symptom: ${symptomInput}` }),
                    }).catch(() => { });
                }
                setTimeout(() => setSaveSuccess(false), 2500);
            }
            else setError(data.error ?? 'Failed to save.');
        } catch {
            const demo: MedicalIssue = { id: `local_${Date.now()}`, client_id: clientId, symptom: symptomInput, icd_code: selected.icd_code, icd_name: selected.icd_name, icd_description: selected.icd_description, icd_chapter: selected.icd_chapter, severity, notes: notes.trim() || undefined, added_by: 'self', added_at: new Date().toISOString() };
            setMyIssues(prev => [demo, ...prev]);
            setSaveSuccess(true); setSymptomInput(''); setMatches([]); setSelected(null); setNotes(''); setSeverity('Mild');
            setTimeout(() => setSaveSuccess(false), 2500);
        }
        setSaving(false);
    };

    const handleDelete = async (issueId: string) => {
        setMyIssues(prev => prev.filter(i => i.id !== issueId));
        if (!token) return;
        try { await fetch(`${API}/medical-issues/${issueId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }); } catch { }
    };

    const handlePaid = (id: string, txnId: string) => {
        setPrescriptions(prev => prev.map(p => p.id === id ? { ...p, paid: 1, status: 'paid' } : p));
    };

    const pendingPres = prescriptions.filter(p => p.status === 'pending');
    const severityOpts: SeverityLevel[] = ['Mild', 'Moderate', 'Severe', 'Critical'];

    return (
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
            {/* Header */}
            <div className="relative overflow-hidden bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl p-8 text-white shadow-lg">
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/4 translate-x-1/4" />
                <div className="relative flex items-start gap-4">
                    <div className="bg-white/20 p-3 rounded-xl"><HeartIcon /></div>
                    <div>
                        <h1 className="text-2xl font-extrabold">My Health Portal</h1>
                        <p className="text-rose-100 text-sm">👤 {authUser?.name} · {myIssues.length} symptom{myIssues.length !== 1 ? 's' : ''} recorded · {prescriptions.length} prescription{prescriptions.length !== 1 ? 's' : ''}</p>
                        {pendingPres.length > 0 && (
                            <div className="mt-2 inline-flex items-center gap-1.5 bg-white/20 border border-white/30 rounded-full px-3 py-1">
                                <span className="w-2 h-2 rounded-full bg-yellow-300 animate-pulse" />
                                <span className="text-xs font-semibold">{pendingPres.length} prescription{pendingPres.length !== 1 ? 's' : ''} awaiting payment</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Patient ID card */}
            <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-5 text-white flex items-center justify-between gap-4">
                <div>
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">Your Patient ID</p>
                    <code className="text-lg font-mono font-bold mt-1 block">{clientId}</code>
                    <p className="text-slate-400 text-xs mt-1">Show this to the pharmacist when collecting medicines</p>
                </div>
                <div className="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5zm6-10.125a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zm1.294 6.336a6.721 6.721 0 01-3.17.789 6.721 6.721 0 01-3.168-.789 3.376 3.376 0 016.338 0z" /></svg>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 gap-1 overflow-x-auto">
                <button onClick={() => setActiveTab('symptoms')}
                    className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'symptoms' ? 'border-rose-500 text-rose-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                    🩺 Symptom Checker
                </button>
                <button onClick={() => { setActiveTab('prescriptions'); loadPrescriptions(); }}
                    className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'prescriptions' ? 'border-rose-500 text-rose-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                    💊 My Prescriptions ({prescriptions.length})
                    {pendingPres.length > 0 && <span className="bg-amber-500 text-white text-xs px-1.5 py-0.5 rounded-full">{pendingPres.length}</span>}
                </button>
                <button onClick={() => setActiveTab('doctors')}
                    className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'doctors' ? 'border-rose-500 text-rose-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                    👨‍⚕️ Find a Doctor
                </button>
            </div>

            {/* ── SYMPTOM TAB ── */}
            {activeTab === 'symptoms' && (
                <>
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
                        <h2 className="text-lg font-bold text-gray-900">Describe your symptom</h2>
                        <div className="relative" onBlur={() => setTimeout(() => setShowDropdown(false), 150)}>
                            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-400"><SearchIcon /></div>
                            <input ref={inputRef} id="symptom-search-input" type="text" value={symptomInput}
                                onChange={e => { setSymptomInput(e.target.value); setSelected(null); setShowDropdown(true); }}
                                onFocus={() => setShowDropdown(true)}
                                placeholder="Type a symptom e.g. fever, headache, chest pain…"
                                className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl text-base focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 transition-all" />
                            {showDropdown && suggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-10 overflow-hidden">
                                    {suggestions.map(kw => (
                                        <button key={kw} onMouseDown={() => handleSelectSuggestion(kw)}
                                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-rose-50 hover:text-rose-700 capitalize transition-colors">{kw}</button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div>
                            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-2">Quick select</p>
                            <div className="flex flex-wrap gap-2">
                                {['fever', 'headache', 'cough', 'chest pain', 'fatigue', 'nausea', 'back pain', 'anxiety', 'dizziness', 'sore throat'].map(tag => (
                                    <button key={tag} onClick={() => handleSelectSuggestion(tag)}
                                        className="px-3 py-1.5 text-xs font-semibold bg-gray-100 text-gray-600 rounded-full hover:bg-rose-100 hover:text-rose-700 transition-colors capitalize">{tag}</button>
                                ))}
                            </div>
                        </div>

                        {matches.length > 0 && (
                            <div className="space-y-2">
                                <p className="text-sm font-semibold text-gray-500">Matched ICD-11 Codes — select the best match:</p>
                                {matches.map(m => (
                                    <button key={m.icd_code} onClick={() => setSelected(m)}
                                        className={`w-full text-left p-4 rounded-xl border-2 transition-all ${selected?.icd_code === m.icd_code ? 'border-rose-400 bg-rose-50 shadow-sm' : 'border-gray-200 bg-white hover:border-rose-200'}`}>
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap mb-1">
                                                    <code className="text-sm font-mono font-bold text-rose-600">{m.icd_code}</code>
                                                    <span className="font-semibold text-gray-900 text-sm">{m.icd_name}</span>
                                                    <ConfidenceBadge confidence={m.confidence} />
                                                </div>
                                                <p className="text-xs text-gray-500 leading-relaxed">{m.icd_description}</p>
                                                <p className="text-xs text-gray-400 mt-1">Chapter: {m.icd_chapter}</p>
                                            </div>
                                            {selected?.icd_code === m.icd_code && <span className="w-5 h-5 bg-rose-500 rounded-full flex items-center justify-center text-white flex-shrink-0"><CheckIcon /></span>}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}

                        {symptomInput.length > 2 && matches.length === 0 && (
                            <div className="flex gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
                                <InfoIcon /><span>No ICD codes found for "<strong>{symptomInput}</strong>". Try another keyword.</span>
                            </div>
                        )}

                        {selected && (
                            <div className="pt-4 border-t border-gray-100 space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Severity</label>
                                    <div className="flex gap-2 flex-wrap">
                                        {severityOpts.map(s => {
                                            const c = SEVERITY_COLORS[s]; return (
                                                <button key={s} onClick={() => setSeverity(s)}
                                                    className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all ${severity === s ? `${c.bg} ${c.text} ${c.border}` : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>{s}</button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Way of Medicine dropdown */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        🏛️ Way of Medicine
                                        <span className="ml-1 text-xs font-normal text-gray-400">(choose treatment system or find a doctor)</span>
                                    </label>
                                    <select
                                        id="way-of-medicine-select"
                                        value={wayOfMedicine}
                                        onChange={e => {
                                            if (e.target.value === 'find-doctor') {
                                                setActiveTab('doctors');
                                            } else {
                                                setWayOfMedicine(e.target.value);
                                            }
                                        }}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 transition-all cursor-pointer"
                                    >
                                        <option value="Allopathy">🏥 Allopathy (Default — Dr. Anjali Rao)</option>
                                        <option value="Ayurveda">🌿 Ayurveda</option>
                                        <option value="Homeopathy">💧 Homeopathy</option>
                                        <option value="Siddha">⚗️ Siddha</option>
                                        <option value="Unani">🧪 Unani</option>
                                        <option value="Naturopathy">🧘 Naturopathy &amp; Yoga</option>
                                        <option value="find-doctor" className="font-semibold">👨‍⚕️ Find a Specific Doctor →</option>
                                    </select>
                                    {wayOfMedicine !== 'Allopathy' && wayOfMedicine !== 'find-doctor' && (
                                        <p className="text-xs text-emerald-600 mt-1.5 flex items-center gap-1">
                                            <span>ℹ️</span> A consultation will be auto-requested to a {wayOfMedicine} doctor when you save.
                                        </p>
                                    )}
                                    {wayOfMedicine === 'Allopathy' && (
                                        <p className="text-xs text-blue-500 mt-1.5 flex items-center gap-1">
                                            <span>ℹ️</span> Default: auto-mapped to Dr. Anjali Rao (General Physician).
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Notes <span className="text-gray-400 font-normal">(optional)</span></label>
                                    <textarea value={notes} onChange={e => setNotes(e.target.value)}
                                        placeholder="Describe when it started, what makes it worse/better…"
                                        rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 resize-none" />
                                </div>
                                {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">{error}</p>}
                                <button id="save-symptom-btn" onClick={handleSave} disabled={saving}
                                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-rose-500 to-pink-600 hover:opacity-90 active:scale-[0.98] transition-all shadow-lg disabled:opacity-50">
                                    {saving ? <><SpinnerIcon /> Saving…</> : saveSuccess ? <><CheckIcon /> Saved!</> : <><PlusIcon /> Save to Health Record</>}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Existing Issues */}
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-gray-900">My Health Record</h2>
                            <span className="text-sm text-gray-400">{myIssues.length} issue{myIssues.length !== 1 ? 's' : ''}</span>
                        </div>
                        {loadingIssues ? (
                            <div className="flex items-center justify-center py-12 text-gray-400"><SpinnerIcon /><span className="ml-2 text-sm">Loading…</span></div>
                        ) : myIssues.length === 0 ? (
                            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                                <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-4 text-rose-400"><HeartIcon /></div>
                                <p className="font-semibold text-gray-700">No symptoms recorded yet</p>
                                <p className="text-sm text-gray-400">Use the checker above to log your first symptom.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">{myIssues.map(i => <IssueRow key={i.id} issue={i} onDelete={handleDelete} />)}</div>
                        )}
                    </div>

                    <div className="flex gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                        <span className="text-blue-400 flex-shrink-0 mt-0.5"><InfoIcon /></span>
                        <p className="text-xs text-blue-700 leading-relaxed">
                            <strong>Medical disclaimer:</strong> This tool is for informational purposes only. Always consult a qualified healthcare professional for diagnosis and treatment.
                        </p>
                    </div>
                </>
            )}

            {/* ── PRESCRIPTIONS TAB ── */}
            {activeTab === 'prescriptions' && (
                <div className="space-y-4">
                    {loadingPres ? (
                        <div className="flex items-center justify-center py-16 text-gray-400"><SpinnerIcon /><span className="ml-2">Loading prescriptions…</span></div>
                    ) : prescriptions.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
                            <div className="text-5xl mb-4">💊</div>
                            <p className="font-semibold text-gray-700">No prescriptions yet</p>
                            <p className="text-sm text-gray-400 mt-1">Your doctor will create prescriptions based on your symptoms.</p>
                        </div>
                    ) : (
                        <>
                            {pendingPres.length > 0 && (
                                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                                    <span className="text-2xl">⚠️</span>
                                    <div>
                                        <p className="font-semibold text-amber-800">You have {pendingPres.length} unpaid prescription{pendingPres.length !== 1 ? 's' : ''}</p>
                                        <p className="text-sm text-amber-700 mt-0.5">Pay online and then collect medicines from the pharmacy by showing your Patient ID.</p>
                                    </div>
                                </div>
                            )}
                            {prescriptions.map(pres => (
                                <PrescriptionCard key={pres.id} pres={pres} token={token!} clientId={clientId!} onPaid={handlePaid} />
                            ))}
                        </>
                    )}
                </div>
            )}

            {/* ── FIND A DOCTOR TAB ── */}
            {activeTab === 'doctors' && (
                <div className="space-y-6">

                    {/* Step 1: Choose medical system */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-1">Choose Your Medical System</h2>
                        <p className="text-sm text-gray-500 mb-5">Select the type of treatment you prefer. We'll show you verified doctors for that system.</p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {MEDICAL_SYSTEMS.map(sys => (
                                <button
                                    key={sys.id}
                                    id={`system-card-${sys.id.toLowerCase()}`}
                                    onClick={() => handleSelectSystem(sys.id)}
                                    className={`relative rounded-2xl border-2 p-4 text-left transition-all duration-200 hover:scale-[1.02] hover:shadow-md ${selectedSystem === sys.id
                                        ? `${sys.border} ${sys.bg} shadow-md ring-2 ring-offset-1 ring-current`
                                        : 'border-gray-200 bg-white hover:border-gray-300'
                                        }`}
                                >
                                    {selectedSystem === sys.id && (
                                        <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-current flex items-center justify-center text-white text-xs">✓</span>
                                    )}
                                    <div className={`text-3xl mb-2`}>{sys.emoji}</div>
                                    <p className={`font-bold text-sm ${selectedSystem === sys.id ? sys.text : 'text-gray-800'}`}>{sys.label}</p>
                                    <p className="text-xs text-gray-500 mt-1 leading-snug line-clamp-2">{sys.desc}</p>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Step 2: Doctor results */}
                    {selectedSystem && (() => {
                        const sys = MEDICAL_SYSTEMS.find(s => s.id === selectedSystem)!;
                        return (
                            <div>
                                {/* Section header */}
                                <div className={`flex items-center gap-3 px-5 py-3 rounded-xl mb-4 bg-gradient-to-r ${sys.color} text-white`}>
                                    <span className="text-2xl">{sys.emoji}</span>
                                    <div>
                                        <p className="font-bold">{sys.label} Doctors</p>
                                        <p className="text-xs opacity-80">
                                            {loadingDoctors ? 'Searching…' : `${doctors.length} doctor${doctors.length !== 1 ? 's' : ''} found`}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => { setSelectedSystem(null); setDoctors([]); }}
                                        className="ml-auto text-white/70 hover:text-white text-xs font-semibold"
                                    >✕ Clear</button>
                                </div>

                                {loadingDoctors ? (
                                    <div className="flex items-center justify-center py-16 text-gray-400">
                                        <SpinnerIcon /><span className="ml-2">Finding doctors…</span>
                                    </div>
                                ) : doctors.length === 0 ? (
                                    <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                                        <div className="text-5xl mb-3">🔍</div>
                                        <p className="font-semibold text-gray-700">No {sys.label} doctors registered yet</p>
                                        <p className="text-sm text-gray-400 mt-1">Check back later or try another system.</p>
                                    </div>
                                ) : (
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        {doctors.map(doc => (
                                            <div
                                                key={doc.id}
                                                className={`bg-white rounded-2xl border-2 ${sys.border} shadow-sm p-5 flex flex-col gap-3 hover:shadow-md transition-shadow`}
                                            >
                                                {/* Avatar + Name */}
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-12 h-12 rounded-full ${sys.bg} flex items-center justify-center text-xl font-bold flex-shrink-0 ${sys.text}`}>
                                                        {doc.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-gray-900 text-sm">{doc.name}</p>
                                                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${sys.badge}`}>
                                                            {doc.specialization}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Details */}
                                                <div className="space-y-1.5 text-xs text-gray-500">
                                                    {doc.hospital && (
                                                        <p className="flex items-center gap-1.5">
                                                            <span>🏥</span>
                                                            <span className="font-medium text-gray-700">{doc.hospital}</span>
                                                        </p>
                                                    )}
                                                    {doc.license_no && (
                                                        <p className="flex items-center gap-1.5">
                                                            <span>🪪</span>
                                                            <code className="font-mono text-indigo-600 font-semibold">{doc.license_no}</code>
                                                        </p>
                                                    )}
                                                    {doc.gender && (
                                                        <p className="flex items-center gap-1.5">
                                                            <span>👤</span>
                                                            <span className="capitalize">{doc.gender}{doc.age ? `, ${doc.age} yrs` : ''}</span>
                                                        </p>
                                                    )}
                                                </div>

                                                {/* Contact / Request Consultation */}
                                                <div className="mt-auto space-y-2">
                                                    <textarea
                                                        placeholder="Optional message to the doctor…"
                                                        value={consultingDoctorId === doc.id ? consultMsg : ''}
                                                        onChange={e => { setConsultingDoctorId(doc.id); setConsultMsg(e.target.value); }}
                                                        rows={2}
                                                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-200 resize-none"
                                                    />
                                                    {consultingDoctorId === doc.id && consultSuccess && (
                                                        <p className="text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">{consultSuccess}</p>
                                                    )}
                                                    {consultingDoctorId === doc.id && consultError && (
                                                        <p className="text-xs text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-xl">{consultError}</p>
                                                    )}
                                                    <button
                                                        onClick={() => sendConsultation(doc.id, selectedSystem!)}
                                                        disabled={consultSending && consultingDoctorId === doc.id}
                                                        className={`w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r ${sys.color} hover:opacity-90 transition-opacity disabled:opacity-50`}
                                                    >
                                                        {consultSending && consultingDoctorId === doc.id ? <SpinnerIcon /> : '✉️'} Request Consultation
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })()}

                    {/* No system selected hint */}
                    {!selectedSystem && (
                        <div className="flex gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                            <span className="text-blue-400 flex-shrink-0 mt-0.5"><InfoIcon /></span>
                            <p className="text-xs text-blue-700 leading-relaxed">
                                <strong>Tip:</strong> Select a medical system above to see matched doctors. You can switch systems anytime to explore different treatment options.
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SymptomCheckerPage;
