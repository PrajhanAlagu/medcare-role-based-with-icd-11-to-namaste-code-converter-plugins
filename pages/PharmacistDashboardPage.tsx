import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RelatedDomainConceptsWidget from '../components/RelatedDomainConceptsWidget';

import { API_BASE as _API_BASE } from '../utils/apiBase';
const API = _API_BASE;

const downloadPrescriptionPDF = async (presId: string, token: string) => {
    try {
        const res = await fetch(`${API}/api/prescriptions/${presId}/pdf`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Failed to generate prescription PDF');
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Prescription_${presId}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
    } catch (error) {
        console.error(error);
        alert('Error downloading prescription PDF');
    }
};

// ─── Icons ────────────────────────────────────────────────────────────────────
const PillIcon = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></svg>;
const UserIcon = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>;
const ShieldIcon = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>;
const ClockIcon = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
const CheckIcon = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>;
const RefreshIcon = () => <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M23 4v6h-6" /><path d="M1 20v-6h6" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>;
const SpinnerIcon = () => <svg className="animate-spin w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>;

// ─── Types ────────────────────────────────────────────────────────────────────
interface PrescriptionItem {
    medicine_name: string; dosage: string;
    frequency: string; duration: string; unit_cost: number; notes?: string;
}
interface Prescription {
    id: string;
    patient_id: string; patient_name: string; patient_email: string;
    doctor_name: string;
    icd_code: string; icd_name: string; tm2_code?: string;
    diagnosis_notes?: string;
    total_cost: number;
    status: 'pending' | 'paid' | 'dispensed' | 'cancelled';
    paid: number; paid_at?: string; dispensed_at?: string; created_at: string;
    items: PrescriptionItem[];
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
const StatCard: React.FC<{ title: string; value: number | string; icon: React.ReactNode; color: string; sub?: string }> = ({ title, value, icon, color, sub }) => (
    <div className="bg-white rounded-xl border border-border shadow-sm p-5 flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>{icon}</div>
        <div>
            <p className="text-text-secondary text-sm">{title}</p>
            <p className="text-2xl font-bold text-text-primary">{value}</p>
            {sub && <p className="text-xs text-text-secondary mt-0.5">{sub}</p>}
        </div>
    </div>
);

// ─── Dispense Verification Modal ──────────────────────────────────────────────
const DispenseModal: React.FC<{
    pres: Prescription; token: string; blockchainValid: boolean;
    onClose: () => void; onDispensed: (id: string) => void;
}> = ({ pres, token, blockchainValid, onClose, onDispensed }) => {
    const [clientId, setClientId] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const authHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

    const handleDispense = async () => {
        if (!clientId.trim()) { setError('Enter the Patient ID to verify identity.'); return; }
        setLoading(true); setError('');
        try {
            const res = await fetch(`${API}/api/prescriptions/${pres.id}/dispense`, {
                method: 'PATCH', headers: authHeaders,
                body: JSON.stringify({ clientId: clientId.trim() }),
            });
            const data = await res.json();
            if (res.ok) { setSuccess(true); setTimeout(() => { onDispensed(pres.id); onClose(); }, 1800); }
            else setError(data.error ?? 'Dispense failed.');
        } catch { setError('Server unreachable.'); }
        setLoading(false);
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
                {success ? (
                    <div className="p-10 flex flex-col items-center gap-4 text-center">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
                        </div>
                        <h3 className="text-2xl font-extrabold text-gray-900">Dispensed!</h3>
                        <p className="text-gray-500 text-sm">Medicines have been successfully handed to the patient.</p>
                    </div>
                ) : (
                    <>
                        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 px-6 py-5 text-white">
                            <div className="flex items-center gap-2 mb-1">
                                <ShieldIcon />
                                <h3 className="font-bold text-lg">Patient Identity Verification</h3>
                            </div>
                            <p className="text-emerald-200 text-sm">Verify the patient before dispensing medicines</p>
                        </div>

                        <div className="p-6 space-y-5">
                            {/* Prescription summary */}
                            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="font-semibold text-gray-800">{pres.patient_name}</span>
                                    <span className="font-bold text-gray-900">₹{pres.total_cost.toFixed(2)}</span>
                                </div>
                                <div className="flex items-center gap-2 flex-wrap">
                                    <code className="text-xs font-mono font-bold text-violet-700 bg-violet-100 px-2 py-0.5 rounded">{pres.icd_code}</code>
                                    <span className="text-sm text-gray-600">{pres.icd_name}</span>
                                </div>
                                <div className="space-y-1">
                                    {pres.items.map((m, i) => (
                                        <p key={i} className="text-xs text-gray-500">💊 {m.medicine_name} · {m.dosage} · {m.frequency} · {m.duration}</p>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">
                                    🪪 Enter Patient ID for Verification
                                </label>
                                <input
                                    type="text"
                                    value={clientId}
                                    onChange={e => { setClientId(e.target.value); setError(''); }}
                                    placeholder="e.g. client_001"
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition-all"
                                />
                                <p className="text-xs text-gray-400 mt-1.5">Ask the patient to show their Patient ID from the Health Portal app.</p>
                            </div>

                            {!blockchainValid && (
                                <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl mb-2">
                                    <span className="text-red-600 text-lg mt-0.5">🚨</span>
                                    <div>
                                        <p className="text-xs font-bold text-red-800">Security Validation Error</p>
                                        <p className="text-[11px] text-red-700 leading-normal mt-0.5">This prescription signature does not match the block ledger database. Dispensing has been disabled by security policy.</p>
                                    </div>
                                </div>
                            )}

                            {error && (
                                <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                                    <span className="text-red-500 text-lg mt-0.5">❌</span>
                                    <p className="text-sm text-red-700 font-medium">{error}</p>
                                </div>
                            )}

                            <div className="flex gap-3">
                                <button onClick={onClose}
                                    className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50 transition-colors">
                                    Cancel
                                </button>
                                <button onClick={handleDispense} disabled={loading || !clientId.trim() || !blockchainValid}
                                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-bold text-sm hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 transition-opacity">
                                    {loading ? <SpinnerIcon /> : <CheckIcon />}
                                    {loading ? 'Verifying…' : 'Verify & Dispense'}
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

// ─── Prescription Card ────────────────────────────────────────────────────────
const PrescriptionRow: React.FC<{
    pres: Prescription; token: string; onDispensed: (id: string) => void; onCancelled: (id: string) => void;
}> = ({ pres, token, onDispensed, onCancelled }) => {
    const [showModal, setShowModal] = useState(false);
    const [showCancelForm, setShowCancelForm] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [cancelLoading, setCancelLoading] = useState(false);
    const [cancelError, setCancelError] = useState('');
    const [downloading, setDownloading] = useState(false);
    const [blockchainStatus, setBlockchainStatus] = useState<{
        checked: boolean;
        valid: boolean;
        blockIndex?: number;
        blockHash?: string;
    }>({ checked: false, valid: false });

    useEffect(() => {
        const verifyPres = async () => {
            try {
                const res = await fetch(`${API}/api/blockchain/verify-prescription/${pres.id}`);
                const data = await res.json();
                if (res.ok && data.found) {
                    setBlockchainStatus({
                        checked: true,
                        valid: data.blockchainVerified,
                        blockIndex: data.blockIndex,
                        blockHash: data.blockHash
                    });
                } else {
                    setBlockchainStatus({ checked: true, valid: false });
                }
            } catch {
                setBlockchainStatus({ checked: true, valid: false });
            }
        };
        verifyPres();
    }, [pres.id]);

    const fmt = (d: string) => new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

    const handleDownload = async () => {
        setDownloading(true);
        await downloadPrescriptionPDF(pres.id, token);
        setDownloading(false);
    };
    const isAyush = pres.icd_code?.startsWith('AYU-') || pres.icd_code?.startsWith('HOM-') || pres.icd_code?.startsWith('SID-') || pres.icd_code?.startsWith('UNA-') || pres.icd_code?.startsWith('YN-') || !!pres.tm2_code;

    const handleCancelAndRefund = async () => {
        setCancelLoading(true);
        setCancelError('');
        try {
            const res = await fetch(`${API}/api/admin/prescriptions/${pres.id}/cancel`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ reason: cancelReason || 'Cancelled by Pharmacist' }),
            });
            const data = await res.json();
            if (res.ok) {
                onCancelled(pres.id);
            } else {
                setCancelError(data.error || 'Failed to cancel prescription.');
            }
        } catch {
            setCancelError('Server is unreachable.');
        } finally {
            setCancelLoading(false);
        }
    };

    return (
        <>
            {showModal && (
                <DispenseModal pres={pres} token={token} blockchainValid={blockchainStatus.valid} onClose={() => setShowModal(false)} onDispensed={onDispensed} />
            )}
            <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                {/* Blockchain Integrity Verification Alert Banner */}
                {blockchainStatus.checked && (
                    <div className={`px-5 py-3 border-b flex items-center justify-between text-xs font-mono transition-all ${
                        blockchainStatus.valid 
                            ? 'bg-emerald-50/65 border-emerald-100 text-emerald-800' 
                            : 'bg-red-50/80 border-red-100 text-red-800 animate-pulse'
                    }`}>
                        <div className="flex items-center gap-2">
                            <span>{blockchainStatus.valid ? '⛓️' : '🚨'}</span>
                            <div className="truncate max-w-[280px] md:max-w-md">
                                <p className="font-extrabold text-left">
                                    {blockchainStatus.valid 
                                        ? `Trust Ledger: SECURED (Block #${blockchainStatus.blockIndex})` 
                                        : 'Trust Ledger: INTEGRITY VIOLATION DETECTED'}
                                </p>
                                <p className="text-[10px] text-gray-400 truncate text-left">
                                    Hash: {blockchainStatus.blockHash || 'N/A'}
                                </p>
                            </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            blockchainStatus.valid ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800 font-bold'
                        }`}>
                            {blockchainStatus.valid ? 'UNALTERED' : 'WARNING'}
                        </span>
                    </div>
                )}
                <div className="px-5 py-4 flex items-start justify-between gap-4 flex-wrap border-b border-border">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm flex-shrink-0">
                            {pres.patient_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <p className="font-bold text-text-primary">{pres.patient_name}</p>
                            <p className="text-xs text-text-secondary">{pres.patient_email}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-full border border-blue-200">
                            💳 Paid · Ready
                        </span>
                        <span className="text-xs text-text-secondary">{fmt(pres.created_at)}</span>
                    </div>
                </div>

                <div className="px-5 py-4 space-y-4">
                    {/* ICD code row */}
                    <div className="flex items-center gap-2 flex-wrap">
                        <code className={`text-xs font-mono font-bold px-2.5 py-1 rounded-lg border ${isAyush ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-violet-50 border-violet-200 text-violet-700'}`}>
                            {pres.icd_code}
                        </code>
                        {pres.tm2_code && <code className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-teal-700">TM2: {pres.tm2_code}</code>}
                        <span className="text-sm text-text-primary font-medium">{pres.icd_name}</span>
                        <span className="ml-auto text-xs text-text-secondary">
                            {pres.doctor_name && pres.doctor_name.toLowerCase().startsWith('dr.') ? pres.doctor_name : `Dr. ${pres.doctor_name}`}
                        </span>
                    </div>

                    {/* Medicines */}
                    <div className="space-y-1.5">
                        {pres.items.map((m, i) => (
                            <div key={i} className="flex items-center justify-between gap-2 bg-light-bg rounded-lg px-3 py-2 text-sm">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-semibold text-text-primary">💊 {m.medicine_name}</span>
                                    <span className="text-text-secondary text-xs">{m.dosage} · {m.frequency} · {m.duration}</span>
                                </div>
                                <span className="font-bold text-text-primary flex-shrink-0">₹{m.unit_cost}</span>
                            </div>
                        ))}
                    </div>

                    {/* Footer Actions */}
                    <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                            <div>
                                <p className="text-xs text-text-secondary">Total Paid</p>
                                <p className="text-xl font-extrabold text-text-primary">₹{pres.total_cost.toFixed(2)}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={handleDownload} disabled={downloading}
                                    className="px-4 py-2 border border-border text-text-secondary font-semibold text-xs rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50">
                                    📄 {downloading ? 'Downloading...' : 'Download PDF'}
                                </button>
                                <button onClick={() => setShowCancelForm(prev => !prev)}
                                    className="px-4 py-2 border border-red-200 text-red-600 font-semibold text-xs rounded-xl hover:bg-red-50 transition-colors">
                                    ❌ Cancel & Refund
                                </button>
                                <button onClick={() => setShowModal(true)}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-bold text-sm rounded-xl hover:opacity-90 transition-opacity shadow-md">
                                    <ShieldIcon /> Verify & Dispense
                                </button>
                            </div>
                        </div>

                        {showCancelForm && (
                            <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
                                <p className="text-xs font-bold text-red-800">⚠️ Cancel prescription for {pres.patient_name} and initiate full refund of ₹{pres.total_cost.toFixed(2)}?</p>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={cancelReason}
                                        onChange={e => { setCancelReason(e.target.value); setCancelError(''); }}
                                        placeholder="Reason (e.g. Out of stock, Patient requested)..."
                                        className="flex-1 px-3 py-2 border border-red-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-red-400 bg-white"
                                    />
                                    <button
                                        onClick={handleCancelAndRefund}
                                        disabled={cancelLoading}
                                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-60"
                                    >
                                        {cancelLoading ? 'Cancelling...' : 'Confirm'}
                                    </button>
                                    <button
                                        onClick={() => { setShowCancelForm(false); setCancelReason(''); setCancelError(''); }}
                                        className="px-3 py-2 bg-white border border-gray-200 text-gray-600 text-xs font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        Back
                                    </button>
                                </div>
                                {cancelError && <p className="text-xs font-bold text-red-600">❌ {cancelError}</p>}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

// ─── Main ─────────────────────────────────────────────────────────────────────
const PharmacistDashboardPage: React.FC = () => {
    const { authUser, token } = useAuth();
    const headers = { Authorization: `Bearer ${token}` };

    const [tab, setTab] = useState<'queue' | 'dispensed' | 'cancelled'>('queue');

    const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
    const [dispensed, setDispensed] = useState<Prescription[]>([]);
    const [cancelled, setCancelled] = useState<Prescription[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const loadQueue = useCallback(async () => {
        setLoading(true);
        try {
            const [qRes, dRes, cRes] = await Promise.all([
                fetch(`${API}/api/prescriptions/pharmacy?status=paid`, { headers }),
                fetch(`${API}/api/prescriptions/pharmacy?status=dispensed`, { headers }),
                fetch(`${API}/api/prescriptions/pharmacy?status=cancelled`, { headers }),
            ]);
            if (qRes.ok) setPrescriptions(await qRes.json());
            if (dRes.ok) setDispensed(await dRes.json());
            if (cRes.ok) setCancelled(await cRes.json());
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    }, [token]);

    useEffect(() => { loadQueue(); }, [loadQueue]);

    const handleDispensed = (id: string) => {
        const p = prescriptions.find(x => x.id === id);
        if (p) { setDispensed(prev => [{ ...p, status: 'dispensed' }, ...prev]); }
        setPrescriptions(prev => prev.filter(x => x.id !== id));
    };

    const handleCancelled = (id: string) => {
        const p = prescriptions.find(x => x.id === id);
        if (p) { setCancelled(prev => [{ ...p, status: 'cancelled' }, ...prev]); }
        setPrescriptions(prev => prev.filter(x => x.id !== id));
    };

    const getRawList = () => {
        if (tab === 'dispensed') return dispensed;
        if (tab === 'cancelled') return cancelled;
        return prescriptions;
    };

    const filtered = getRawList().filter(p =>
        p.patient_name.toLowerCase().includes(search.toLowerCase()) ||
        p.icd_code.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6">
            {/* Header */}
            <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-cyan-800 rounded-2xl p-5 sm:p-8 text-white shadow-lg">
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/4 translate-x-1/4 animate-pulse" style={{ animationDuration: '3s' }} />
                <div className="relative flex items-start justify-between gap-4 flex-wrap">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2.5 rounded-xl flex-shrink-0">
                                <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></svg>
                            </div>
                            <div>
                                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Pharmacy Dashboard</h1>
                                <p className="text-blue-100 text-xs sm:text-sm mt-0.5">
                                    {authUser?.name ?? 'Pharmacist'} · {authUser?.hospital ?? 'Hospital Pharmacy'} · Verify patients &amp; dispense medicines
                                </p>
                            </div>
                        </div>
                    </div>
                    <button onClick={loadQueue} className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-semibold transition-colors backdrop-blur-sm relative z-10 flex items-center gap-1.5 border border-white/10">
                        <RefreshIcon /> Refresh
                    </button>
                </div>
            </div>

            {/* Personalized Medical Domain Concepts Widget */}
            <RelatedDomainConceptsWidget className="mb-6" />

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <StatCard title="Paid — Queue" value={prescriptions.length} icon={<PillIcon />} color="bg-blue-100 text-blue-600" sub="Ready to dispense" />
                <StatCard title="Dispensed" value={dispensed.length} icon={<CheckIcon />} color="bg-green-100 text-green-600" />
                <StatCard title="Total Revenue" value={`₹${dispensed.reduce((s, p) => s + p.total_cost, 0).toFixed(0)}`} icon={<ShieldIcon />} color="bg-purple-100 text-purple-600" sub="from dispensed" />
                <StatCard title="Cancelled (Refunded)" value={cancelled.length} icon={<ClockIcon />} color="bg-red-100 text-red-600" sub={`₹${cancelled.reduce((s, p) => s + p.total_cost, 0).toFixed(0)} refunded`} />
            </div>

            {/* Tabs */}
            <div className="flex border-b border-border gap-1">
                <button onClick={() => setTab('queue')}
                    className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${tab === 'queue' ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-text-secondary hover:text-text-primary'}`}>
                    🕐 Dispense Queue ({prescriptions.length})
                    {prescriptions.length > 0 && <span className="bg-blue-500 text-white text-xs px-1.5 py-0.5 rounded-full">{prescriptions.length}</span>}
                </button>
                <button onClick={() => setTab('dispensed')}
                    className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors ${tab === 'dispensed' ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-text-secondary hover:text-text-primary'}`}>
                    ✅ Dispensed ({dispensed.length})
                </button>
                <button onClick={() => setTab('cancelled')}
                    className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors ${tab === 'cancelled' ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-text-secondary hover:text-text-primary'}`}>
                    ❌ Cancelled &amp; Refunded ({cancelled.length})
                </button>
            </div>

            {/* Search */}
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search by patient name or ICD code…"
                className="w-full px-4 py-2.5 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white shadow-sm" />

            {/* Content */}
            {loading ? (
                <div className="flex items-center justify-center py-20 text-text-secondary animate-pulse"><SpinnerIcon /><span className="ml-2">Loading…</span></div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-xl border border-border">
                    <div className="text-5xl mb-4">{tab === 'queue' ? '📭' : tab === 'dispensed' ? '✅' : '❌'}</div>
                    <p className="font-semibold text-text-primary">
                        {tab === 'queue' ? 'No prescriptions in queue' : tab === 'dispensed' ? 'Nothing dispensed yet' : 'No cancelled prescriptions'}
                    </p>
                    <p className="text-sm text-text-secondary mt-1">
                        {tab === 'queue' ? 'Prescriptions appear here after patients complete payment.' : tab === 'dispensed' ? 'Dispensed prescriptions will show here.' : 'Cancelled & refunded prescriptions will show here.'}
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filtered.map(pres => (
                        tab === 'queue' ? (
                            <PrescriptionRow key={pres.id} pres={pres} token={token} onDispensed={handleDispensed} onCancelled={handleCancelled} />
                        ) : tab === 'dispensed' ? (
                            /* Dispensed view — read-only */
                            <div key={pres.id} className="bg-white rounded-xl border border-green-100 shadow-sm p-5 opacity-80">
                                <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center font-bold text-xs flex-shrink-0">
                                            {pres.patient_name.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="font-semibold text-text-primary">{pres.patient_name}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="bg-green-100 text-green-700 text-xs font-bold px-2.5 py-1 rounded-full">✅ Dispensed</span>
                                        <span className="text-xs text-text-secondary font-bold">₹{pres.total_cost.toFixed(2)}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 text-sm flex-wrap">
                                    <code className="text-xs font-mono text-violet-700 bg-violet-50 px-2 py-0.5 rounded border border-violet-100">{pres.icd_code}</code>
                                    <span className="text-text-secondary">{pres.icd_name}</span>
                                </div>
                                <div className="flex gap-1.5 mt-2 flex-wrap">
                                    {pres.items.map((m, i) => (
                                        <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{m.medicine_name}</span>
                                    ))}
                                </div>
                                {pres.dispensed_at && (
                                    <p className="text-xs text-text-secondary mt-2">Dispensed: {new Date(pres.dispensed_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                                )}
                                <div className="flex justify-end mt-3 pt-2 border-t border-border">
                                    <button onClick={() => downloadPrescriptionPDF(pres.id, token)}
                                        className="px-3 py-1.5 border border-border hover:bg-gray-50 text-text-secondary font-semibold text-xs rounded-lg transition-colors">
                                        📄 Download PDF
                                    </button>
                                </div>
                            </div>
                        ) : (
                            /* Cancelled & Refunded view — read-only */
                            <div key={pres.id} className="bg-white rounded-xl border border-red-100 shadow-sm p-5 opacity-80">
                                <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs flex-shrink-0">
                                            {pres.patient_name.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="font-semibold text-text-primary">{pres.patient_name}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="bg-red-100 text-red-700 text-xs font-bold px-2.5 py-1 rounded-full border border-red-200">❌ Cancelled &amp; Refunded</span>
                                        <span className="text-xs text-text-secondary font-bold">₹{pres.total_cost.toFixed(2)}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 text-sm flex-wrap">
                                    <code className="text-xs font-mono text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-100">{pres.icd_code}</code>
                                    <span className="text-text-secondary">{pres.icd_name}</span>
                                </div>
                                <div className="flex gap-1.5 mt-2 flex-wrap">
                                    {pres.items.map((m, i) => (
                                        <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{m.medicine_name}</span>
                                    ))}
                                </div>
                                {pres.diagnosis_notes && (
                                    <p className="text-xs text-red-700 mt-2 p-2 bg-red-50/50 rounded-lg border border-red-100/50">{pres.diagnosis_notes}</p>
                                )}
                                <div className="flex justify-end mt-3 pt-2 border-t border-border">
                                    <button onClick={() => downloadPrescriptionPDF(pres.id, token)}
                                        className="px-3 py-1.5 border border-border hover:bg-gray-50 text-text-secondary font-semibold text-xs rounded-lg transition-colors">
                                        📄 Download PDF
                                    </button>
                                </div>
                            </div>
                        )
                    ))}
                </div>
            )}
        </div>
    );
};

export default PharmacistDashboardPage;
