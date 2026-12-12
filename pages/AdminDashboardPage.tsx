import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import RelatedDomainConceptsWidget from '../components/RelatedDomainConceptsWidget';

import { API_BASE as _API_BASE } from '../utils/apiBase';
const API = _API_BASE;

// ─── Icons ────────────────────────────────────────────────────────────────────
const UsersIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
const MailIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>;
const DoctorIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z" /><path d="M16 3v4M8 3v4M12 12v4M10 14h4" /></svg>;
const RxIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4m0 0h18" /></svg>;
const TrashIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6M9 6V4h6v2" /></svg>;
const RefundIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 .49-3.01" /></svg>;
const SearchIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>;
const ChevronDown = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>;
const ShieldIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>;

// ─── Types ────────────────────────────────────────────────────────────────────
interface FullStats {
    totalLearners: number; totalPharmacists: number;
    totalDoctors: number; totalClients: number;
    unreadContacts: number; totalContacts: number;
    totalPrescriptions: number; pendingPrescriptions: number;
    paidPrescriptions: number; cancelledPrescriptions: number;
    dispensedPrescriptions: number; totalRevenue: number; refundedAmount: number;
}
interface UserRow {
    id: string; name: string; email: string; user_type: string;
    specialization?: string; license_no?: string; hospital?: string;
    company_name?: string; target_role?: string;
    age?: number; gender?: string; blood_group?: string; phone?: string;
    created_at: string;
}
interface PrescriptionRow {
    id: string; patient_name: string; patient_email: string;
    doctor_name_full: string; doctor_specialization?: string;
    icd_code: string; icd_name: string; tm2_code?: string;
    diagnosis_notes?: string; total_cost: number;
    status: string; paid: number; paid_at?: string;
    dispensed_at?: string; created_at: string;
    items: { medicine_name: string; dosage: string; frequency: string; duration: string; unit_cost: number }[];
}
interface ContactMsg {
    id: string; name: string; email: string;
    subject?: string; message: string; is_read: number; created_at: string;
}
interface DoctorVerification {
    id: string; name: string; email: string;
    specialization?: string; license_no?: string; hospital?: string;
    gender?: string; age?: number;
    verification_status: 'pending' | 'verified' | 'rejected';
    verification_notes?: string; verified_at?: string; verified_by?: string;
    created_at: string;
}

// ─── Status Badges ────────────────────────────────────────────────────────────
const STATUS_STYLE: Record<string, string> = {
    dispensed: 'bg-green-100 text-green-800 border-green-200',
    paid: 'bg-blue-100 text-blue-800 border-blue-200',
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    cancelled: 'bg-red-100 text-red-800 border-red-200',
};
const STATUS_ICON: Record<string, string> = { dispensed: '✅', paid: '💳', pending: '⏳', cancelled: '❌' };

const USER_TYPE_STYLE: Record<string, string> = {
    learner: 'bg-purple-100 text-purple-700 border-purple-200',
    doctor: 'bg-green-100 text-green-700 border-green-200',
    pharmacist: 'bg-blue-100 text-blue-700 border-blue-200',
    client: 'bg-teal-100 text-teal-700 border-teal-200',
};

const Badge: React.FC<{ label: string; cls: string }> = ({ label, cls }) => (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>{label}</span>
);

// ─── Stat Card ────────────────────────────────────────────────────────────────
const StatCard: React.FC<{ title: string; value: number | string; icon: React.ReactNode; color: string; sub?: string }> = ({ title, value, icon, color, sub }) => (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex items-center gap-4">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>{icon}</div>
        <div>
            <p className="text-gray-500 text-xs font-medium">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </div>
    </div>
);

type Tab = 'users' | 'prescriptions' | 'contacts' | 'verifications';

// ─── Main Component ───────────────────────────────────────────────────────────
const AdminDashboardPage: React.FC = () => {
    const { user } = useAuth();
    const token = localStorage.getItem('skillstack_token');
    const authH = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

    const [activeTab, setActiveTab] = useState<Tab>('users');
    const [stats, setStats] = useState<FullStats | null>(null);
    const [users, setUsers] = useState<UserRow[]>([]);
    const [prescriptions, setPrescriptions] = useState<PrescriptionRow[]>([]);
    const [contacts, setContacts] = useState<ContactMsg[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [userSearch, setUserSearch] = useState('');
    const [userTypeFilter, setUserTypeFilter] = useState('all');
    const [rxSearch, setRxSearch] = useState('');
    const [rxStatusFilter, setRxStatusFilter] = useState('all');
    const [expandedRx, setExpandedRx] = useState<string | null>(null);
    const [expandedMsg, setExpandedMsg] = useState<string | null>(null);

    // Verification states
    const [verifications, setVerifications] = useState<DoctorVerification[]>([]);
    const [verifyActionLoading, setVerifyActionLoading] = useState('');
    const [rejectingId, setRejectingId] = useState<string | null>(null);
    const [rejectNotes, setRejectNotes] = useState('');

    // Action states
    const [cancellingId, setCancellingId] = useState<string | null>(null);
    const [cancelReason, setCancelReason] = useState('');
    const [actionLoading, setActionLoading] = useState('');
    const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

    const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    };

    const loadAll = useCallback(async () => {
        setLoading(true);
        try {
            const [sRes, uRes, pRes, cRes, vRes] = await Promise.all([
                fetch(`${API}/api/admin/stats/full`, { headers: authH }),
                fetch(`${API}/api/admin/users`, { headers: authH }),
                fetch(`${API}/api/admin/prescriptions`, { headers: authH }),
                fetch(`${API}/api/admin/contacts`, { headers: authH }),
                fetch(`${API}/api/admin/doctor-verifications`, { headers: authH }),
            ]);
            if (sRes.ok) setStats(await sRes.json());
            if (uRes.ok) setUsers(await uRes.json());
            if (pRes.ok) setPrescriptions(await pRes.json());
            if (cRes.ok) setContacts(await cRes.json());
            if (vRes.ok) setVerifications(await vRes.json());
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    }, [token]);

    useEffect(() => { loadAll(); }, [loadAll]);

    const fmt = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const fmtTime = (d: string) => new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

    // ── Users filtered ────────────────────────────────────────────────────────
    const filteredUsers = users.filter(u => {
        const matchType = userTypeFilter === 'all' || u.user_type === userTypeFilter;
        const q = userSearch.toLowerCase();
        const matchQ = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
            || (u.user_type || '').includes(q) || (u.hospital || '').toLowerCase().includes(q)
            || (u.specialization || '').toLowerCase().includes(q);
        return matchType && matchQ;
    });

    // ── Prescriptions filtered ────────────────────────────────────────────────
    const filteredRx = prescriptions.filter(p => {
        const matchStatus = rxStatusFilter === 'all' || p.status === rxStatusFilter;
        const q = rxSearch.toLowerCase();
        const matchQ = !q || p.patient_name.toLowerCase().includes(q) || p.doctor_name_full.toLowerCase().includes(q)
            || p.icd_code.toLowerCase().includes(q) || p.icd_name.toLowerCase().includes(q);
        return matchStatus && matchQ;
    });

    // ── Cancel prescription ───────────────────────────────────────────────────
    const handleCancel = async (id: string) => {
        setActionLoading(id);
        const res = await fetch(`${API}/api/admin/prescriptions/${id}/cancel`, {
            method: 'PATCH', headers: authH,
            body: JSON.stringify({ reason: cancelReason || 'Cancelled by Admin' }),
        });
        const data = await res.json();
        if (res.ok) {
            showToast(data.message, 'success');
            setPrescriptions(prev => prev.map(p => p.id === id ? { ...p, status: 'cancelled' } : p));
        } else {
            showToast(data.error || 'Failed to cancel', 'error');
        }
        setCancellingId(null);
        setCancelReason('');
        setActionLoading('');
    };

    // ── Mark contact read ─────────────────────────────────────────────────────
    const markRead = async (id: string) => {
        await fetch(`${API}/api/admin/contacts/${id}/read`, { method: 'PATCH', headers: authH });
        setContacts(prev => prev.map(m => m.id === id ? { ...m, is_read: 1 } : m));
        setStats(prev => prev ? { ...prev, unreadContacts: Math.max(0, prev.unreadContacts - 1) } : prev);
    };
    const deleteMsg = async (id: string) => {
        if (!confirm('Delete this message?')) return;
        await fetch(`${API}/api/admin/contacts/${id}`, { method: 'DELETE', headers: authH });
        setContacts(prev => prev.filter(m => m.id !== id));
    };

    // ── Doctor Verification handlers ──────────────────────────────────────────
    const handleVerify = async (id: string) => {
        setVerifyActionLoading(id);
        const res = await fetch(`${API}/api/admin/doctor-verifications/${id}`, {
            method: 'PATCH', headers: authH,
            body: JSON.stringify({ status: 'verified', notes: 'Credentials verified by admin.' }),
        });
        const data = await res.json();
        if (res.ok) {
            showToast('✅ Doctor verified successfully. Notification email sent.', 'success');
            setVerifications(prev => prev.map(d => d.id === id ? { ...d, verification_status: 'verified' } : d));
        } else {
            showToast(data.error || 'Failed to verify', 'error');
        }
        setVerifyActionLoading('');
    };

    const handleReject = async (id: string) => {
        setVerifyActionLoading(id);
        const res = await fetch(`${API}/api/admin/doctor-verifications/${id}`, {
            method: 'PATCH', headers: authH,
            body: JSON.stringify({ status: 'rejected', notes: rejectNotes || 'Credentials could not be verified.' }),
        });
        const data = await res.json();
        if (res.ok) {
            showToast('Doctor verification rejected. Notification sent.', 'success');
            setVerifications(prev => prev.map(d => d.id === id ? { ...d, verification_status: 'rejected' } : d));
        } else {
            showToast(data.error || 'Failed to reject', 'error');
        }
        setRejectingId(null);
        setRejectNotes('');
        setVerifyActionLoading('');
    };

    const unreadMsgs = contacts.filter(m => !m.is_read);
    const readMsgs = contacts.filter(m => m.is_read);
    const pendingVerifications = verifications.filter(d => d.verification_status === 'pending');

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="text-center">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-gray-500">Loading admin data…</p>
            </div>
        </div>
    );

    const tabBtn = (id: Tab, label: string, count?: number, badge?: number) => (
        <button
            id={`admin-tab-${id}`}
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === id
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
            {label}
            {count !== undefined && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{count}</span>}
            {badge! > 0 && <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full">{badge} new</span>}
        </button>
    );

    return (
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6 pb-10">
            {/* Toast */}
            {toast && (
                <div className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-semibold text-white transition-all ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
                    {toast.type === 'success' ? '✅' : '❌'} {toast.msg}
                </div>
            )}

            {/* ── Header ────────────────────────────────────────────────────── */}
            <div className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-purple-700 to-blue-800 rounded-2xl p-5 sm:p-7 text-white shadow-lg">
                <div className="absolute -top-8 -right-8 w-48 h-48 bg-white/10 rounded-full" />
                <div className="absolute -bottom-10 -left-4 w-32 h-32 bg-white/5 rounded-full" />
                <div className="relative flex items-start justify-between gap-4 flex-wrap">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="bg-white/20 p-2.5 rounded-xl"><ShieldIcon /></div>
                            <div>
                                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Admin Control Panel</h1>
                                <p className="text-indigo-200 text-xs sm:text-sm">Welcome, {user?.name} · Full system access</p>
                            </div>
                        </div>
                        {stats && (
                            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-md sm:max-w-lg">
                                <div className="text-center"><p className="text-xl sm:text-2xl font-bold">{stats.totalLearners + stats.totalPharmacists + stats.totalDoctors + stats.totalClients}</p><p className="text-[10px] sm:text-xs text-indigo-200">Total Users</p></div>
                                <div className="text-center border-l border-white/20"><p className="text-xl sm:text-2xl font-bold">{stats.totalPrescriptions}</p><p className="text-[10px] sm:text-xs text-indigo-200">Prescriptions</p></div>
                                <div className="text-center sm:border-l border-white/20"><p className="text-xl sm:text-2xl font-bold">₹{stats.totalRevenue.toFixed(0)}</p><p className="text-[10px] sm:text-xs text-indigo-200">Revenue</p></div>
                                <div className="text-center border-l border-white/20"><p className="text-xl sm:text-2xl font-bold text-red-300">₹{stats.refundedAmount.toFixed(0)}</p><p className="text-[10px] sm:text-xs text-indigo-200">Refunded</p></div>
                            </div>
                        )}
                    </div>
                    <button onClick={loadAll} className="flex-shrink-0 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-semibold transition-colors backdrop-blur-sm relative z-10 border border-white/10">
                        🔄 Refresh
                    </button>
                </div>
            </div>

            {/* Personalized Medical Domain Concepts Widget */}
            <RelatedDomainConceptsWidget className="mb-6" />

            {/* ── Stat Cards ────────────────────────────────────────────────── */}
            {stats && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    <StatCard title="Learners" value={stats.totalLearners} icon={<UsersIcon />} color="bg-purple-100 text-purple-600" />
                    <StatCard title="Doctors" value={stats.totalDoctors} icon={<DoctorIcon />} color="bg-green-100 text-green-600" />
                    <StatCard title="Pharmacists" value={stats.totalPharmacists} icon={<ShieldIcon />} color="bg-blue-100 text-blue-600" />
                    <StatCard title="Patients" value={stats.totalClients} icon={<UsersIcon />} color="bg-teal-100 text-teal-600" />
                    <StatCard title="Rx Pending" value={stats.pendingPrescriptions} icon={<RxIcon />} color="bg-yellow-100 text-yellow-600" sub={`${stats.cancelledPrescriptions} cancelled`} />
                    <StatCard title="Contacts" value={stats.totalContacts} icon={<MailIcon />} color="bg-orange-100 text-orange-600" sub={stats.unreadContacts > 0 ? `${stats.unreadContacts} unread` : 'All read'} />
                </div>
            )}

            {/* ── Tabs ──────────────────────────────────────────────────────── */}
            <div className="flex border-b border-gray-200 gap-1 overflow-x-auto">
                {tabBtn('users', '👥 All Users', filteredUsers.length)}
                {tabBtn('verifications', '🛡️ Doctor Verifications', verifications.length, pendingVerifications.length)}
                {tabBtn('prescriptions', '💊 Prescriptions & Refunds', filteredRx.length, stats?.cancelledPrescriptions)}
                {tabBtn('contacts', '📬 Contact Requests', contacts.length, stats?.unreadContacts)}
            </div>

            {/* ══════════════════════════════════════════════════════════════════
                TAB: DOCTOR VERIFICATIONS
            ══════════════════════════════════════════════════════════════════ */}
            {activeTab === 'verifications' && (
                <div className="space-y-4">
                    {/* Summary */}
                    <div className="grid grid-cols-3 gap-3">
                        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
                            <p className="text-2xl font-bold text-yellow-700">{pendingVerifications.length}</p>
                            <p className="text-xs text-yellow-600 font-medium">Pending Review</p>
                        </div>
                        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
                            <p className="text-2xl font-bold text-green-700">{verifications.filter(d => d.verification_status === 'verified').length}</p>
                            <p className="text-xs text-green-600 font-medium">Verified</p>
                        </div>
                        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
                            <p className="text-2xl font-bold text-red-700">{verifications.filter(d => d.verification_status === 'rejected').length}</p>
                            <p className="text-xs text-red-600 font-medium">Rejected</p>
                        </div>
                    </div>

                    {verifications.length === 0 ? (
                        <div className="bg-white rounded-xl border border-gray-200 p-16 text-center text-gray-400">
                            <div className="text-5xl mb-4">🛡️</div>
                            <p className="font-semibold">No doctors registered yet.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {verifications.map(doc => (
                                <div key={doc.id} className={`bg-white rounded-xl border shadow-sm overflow-hidden ${
                                    doc.verification_status === 'pending' ? 'border-yellow-300 ring-1 ring-yellow-200'
                                    : doc.verification_status === 'verified' ? 'border-green-200'
                                    : 'border-red-200'
                                }`}>
                                    <div className="p-4 flex flex-wrap items-start gap-4">
                                        {/* Avatar + Status */}
                                        <div className="flex-shrink-0">
                                            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold ${
                                                doc.verification_status === 'pending' ? 'bg-yellow-100 text-yellow-700'
                                                : doc.verification_status === 'verified' ? 'bg-green-100 text-green-700'
                                                : 'bg-red-100 text-red-700'
                                            }`}>
                                                {doc.name.charAt(0).toUpperCase()}
                                            </div>
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap mb-1">
                                                <p className="font-bold text-gray-900">{doc.name.toLowerCase().startsWith('dr.') ? doc.name : `Dr. ${doc.name}`}</p>
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                                                    doc.verification_status === 'pending' ? 'bg-yellow-100 text-yellow-800 border-yellow-300'
                                                    : doc.verification_status === 'verified' ? 'bg-green-100 text-green-800 border-green-200'
                                                    : 'bg-red-100 text-red-800 border-red-200'
                                                }`}>
                                                    {doc.verification_status === 'pending' ? '⏳ Pending' : doc.verification_status === 'verified' ? '✅ Verified' : '❌ Rejected'}
                                                </span>
                                            </div>
                                            <p className="text-gray-500 text-sm">{doc.email}</p>
                                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                                                {doc.specialization && <span>🩺 {doc.specialization}</span>}
                                                {doc.hospital && <span>🏥 {doc.hospital}</span>}
                                                {doc.license_no && <span className="font-mono text-indigo-600">📋 #{doc.license_no}</span>}
                                                {doc.age && <span>👤 {doc.age}y{doc.gender ? `, ${doc.gender}` : ''}</span>}
                                                <span className="text-gray-400">Joined: {fmt(doc.created_at)}</span>
                                            </div>
                                            {(doc.verification_status === 'verified' || doc.verification_status === 'rejected') && (
                                                <div className="mt-2 text-xs text-gray-400">
                                                    {doc.verified_at && <span>{doc.verification_status === 'verified' ? '✅ Verified' : '❌ Rejected'} {fmt(doc.verified_at)} by {doc.verified_by}</span>}
                                                    {doc.verification_notes && <span className="ml-2 italic">— {doc.verification_notes}</span>}
                                                </div>
                                            )}
                                        </div>

                                        {/* Actions */}
                                        <div className="flex-shrink-0 flex items-center gap-2">
                                            {doc.verification_status !== 'verified' && (
                                                <button
                                                    id={`verify-btn-${doc.id}`}
                                                    onClick={() => handleVerify(doc.id)}
                                                    disabled={verifyActionLoading === doc.id}
                                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-60"
                                                >
                                                    {verifyActionLoading === doc.id ? <span className="animate-spin w-3 h-3 border-2 border-white border-t-transparent rounded-full inline-block"/> : '✅'}
                                                    Verify
                                                </button>
                                            )}
                                            {doc.verification_status !== 'rejected' && (
                                                <button
                                                    id={`reject-btn-${doc.id}`}
                                                    onClick={() => { setRejectingId(doc.id); setRejectNotes(''); }}
                                                    disabled={verifyActionLoading === doc.id}
                                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-red-300 hover:bg-red-50 text-red-600 text-xs font-semibold rounded-lg transition-colors disabled:opacity-60"
                                                >
                                                    ❌ {doc.verification_status === 'verified' ? 'Revoke' : 'Reject'}
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Reject reason form */}
                                    {rejectingId === doc.id && (
                                        <div className="mx-4 mb-4 p-4 bg-red-50 border border-red-200 rounded-xl">
                                            <p className="text-sm font-semibold text-red-800 mb-2">
                                                ⚠️ {doc.verification_status === 'verified' ? 'Revoke verification for' : 'Reject application from'} {doc.name.toLowerCase().startsWith('dr.') ? doc.name : `Dr. ${doc.name}`}?
                                            </p>
                                            <input
                                                type="text" value={rejectNotes}
                                                onChange={e => setRejectNotes(e.target.value)}
                                                placeholder="Reason (optional, will be sent via email)"
                                                className="w-full px-3 py-2 border border-red-200 rounded-lg text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-red-400"
                                            />
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleReject(doc.id)}
                                                    disabled={verifyActionLoading === doc.id}
                                                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-60"
                                                >
                                                    {verifyActionLoading === doc.id ? 'Processing…' : '✅ Confirm Reject'}
                                                </button>
                                                <button
                                                    onClick={() => setRejectingId(null)}
                                                    className="px-4 py-2 bg-white border border-gray-200 text-gray-600 text-xs font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ══════════════════════════════════════════════════════════════════
                TAB 1 — ALL USERS
            ══════════════════════════════════════════════════════════════════ */}
            {activeTab === 'users' && (
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    {/* Toolbar */}
                    <div className="p-4 border-b border-gray-100 flex flex-wrap items-center gap-3">
                        <div className="relative flex-1 min-w-[200px]">
                            <span className="absolute inset-y-0 left-3 flex items-center text-gray-400"><SearchIcon /></span>
                            <input id="admin-user-search" type="text" value={userSearch} onChange={e => setUserSearch(e.target.value)}
                                placeholder="Search name, email, hospital…"
                                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                        </div>
                        <select id="admin-user-type-filter" value={userTypeFilter} onChange={e => setUserTypeFilter(e.target.value)}
                            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none">
                            <option value="all">All Roles</option>
                            <option value="learner">Learners</option>
                            <option value="doctor">Doctors</option>
                            <option value="pharmacist">Pharmacists</option>
                            <option value="client">Patients</option>
                        </select>
                        <span className="text-sm text-gray-400">{filteredUsers.length} of {users.length} users</span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    {['#', 'User', 'Email', 'Role', 'Details', 'Phone', 'Joined'].map(h => (
                                        <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredUsers.length === 0 ? (
                                    <tr><td colSpan={7} className="text-center py-12 text-gray-400">No users found.</td></tr>
                                ) : filteredUsers.map((u, i) => (
                                    <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3 text-gray-400 text-sm">{i + 1}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${USER_TYPE_STYLE[u.user_type] || 'bg-gray-100 text-gray-600'}`}>
                                                    {u.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900 text-sm">{u.name}</p>
                                                    {u.gender && <p className="text-xs text-gray-400 capitalize">{u.gender}{u.age ? `, ${u.age}y` : ''}</p>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-gray-500 text-sm">{u.email}</td>
                                        <td className="px-4 py-3">
                                            <Badge label={u.user_type.charAt(0).toUpperCase() + u.user_type.slice(1)} cls={USER_TYPE_STYLE[u.user_type] || 'bg-gray-100 text-gray-600 border-gray-200'} />
                                        </td>
                                        <td className="px-4 py-3 text-gray-500 text-xs space-y-0.5 min-w-[140px]">
                                            {u.specialization && <p>🩺 {u.specialization}</p>}
                                            {u.hospital && <p>🏥 {u.hospital}</p>}
                                            {u.company_name && <p>🏢 {u.company_name}</p>}
                                            {u.target_role && <p>🎯 {u.target_role}</p>}
                                            {u.blood_group && <p>🩸 {u.blood_group}</p>}
                                            {u.license_no && <p className="font-mono text-xs text-indigo-600">#{u.license_no}</p>}
                                        </td>
                                        <td className="px-4 py-3 text-gray-500 text-sm">{u.phone || '—'}</td>
                                        <td className="px-4 py-3 text-gray-400 text-xs">{fmt(u.created_at)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ══════════════════════════════════════════════════════════════════
                TAB 2 — PRESCRIPTIONS & REFUNDS
            ══════════════════════════════════════════════════════════════════ */}
            {activeTab === 'prescriptions' && (
                <div className="space-y-4">
                    {/* Toolbar */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-wrap items-center gap-3">
                        <div className="relative flex-1 min-w-[200px]">
                            <span className="absolute inset-y-0 left-3 flex items-center text-gray-400"><SearchIcon /></span>
                            <input id="admin-rx-search" type="text" value={rxSearch} onChange={e => setRxSearch(e.target.value)}
                                placeholder="Search patient, doctor, ICD code…"
                                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                        </div>
                        <select id="admin-rx-status-filter" value={rxStatusFilter} onChange={e => setRxStatusFilter(e.target.value)}
                            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none">
                            <option value="all">All Statuses</option>
                            <option value="pending">⏳ Pending</option>
                            <option value="paid">💳 Paid</option>
                            <option value="dispensed">✅ Dispensed</option>
                            <option value="cancelled">❌ Cancelled / Refunded</option>
                        </select>

                        {/* Summary badges */}
                        {stats && (
                            <div className="flex gap-2 flex-wrap ml-auto">
                                {['pending', 'paid', 'dispensed', 'cancelled'].map(s => (
                                    <button key={s} onClick={() => setRxStatusFilter(s === rxStatusFilter ? 'all' : s)}
                                        className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${rxStatusFilter === s ? STATUS_STYLE[s] : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-400'}`}>
                                        {STATUS_ICON[s]} {s.charAt(0).toUpperCase() + s.slice(1)} &nbsp;
                                        {s === 'pending' ? stats.pendingPrescriptions : s === 'paid' ? stats.paidPrescriptions : s === 'dispensed' ? stats.dispensedPrescriptions : stats.cancelledPrescriptions}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {filteredRx.length === 0 ? (
                        <div className="bg-white rounded-xl border border-gray-200 p-16 text-center text-gray-400">
                            <div className="text-5xl mb-4">💊</div>
                            <p className="font-semibold">No prescriptions found.</p>
                            <p className="text-sm mt-1">Adjust the filters above.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {filteredRx.map(p => (
                                <div key={p.id} className={`bg-white rounded-xl border shadow-sm overflow-hidden transition-all ${p.status === 'cancelled' ? 'border-red-200 bg-red-50/30' : 'border-gray-200'}`}>
                                    {/* Row header */}
                                    <div className="p-4 flex flex-wrap items-start gap-4">
                                        {/* Status */}
                                        <div className="flex-shrink-0">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${STATUS_STYLE[p.status] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                                                {STATUS_ICON[p.status]} {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                                            </span>
                                            {p.paid === 1 && p.status !== 'cancelled' && (
                                                <span className="ml-2 text-xs text-green-600 font-semibold">💰 Paid ₹{p.total_cost.toFixed(2)}</span>
                                            )}
                                            {p.status === 'cancelled' && p.paid === 1 && (
                                                <span className="ml-2 text-xs text-red-600 font-semibold">↩ Refund ₹{p.total_cost.toFixed(2)}</span>
                                            )}
                                        </div>

                                        {/* Detail */}
                                        <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            <div>
                                                <p className="text-xs text-gray-400 font-medium">Patient</p>
                                                <p className="text-sm font-semibold text-gray-900">{p.patient_name}</p>
                                                <p className="text-xs text-gray-400">{p.patient_email}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-400 font-medium">Doctor</p>
                                                <p className="text-sm font-semibold text-gray-900">{p.doctor_name_full}</p>
                                                {p.doctor_specialization && <p className="text-xs text-gray-400">{p.doctor_specialization}</p>}
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-400 font-medium">Diagnosis</p>
                                                <p className="text-sm font-semibold text-indigo-700">{p.icd_code}</p>
                                                <p className="text-xs text-gray-500 truncate">{p.icd_name}</p>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex flex-col items-end gap-2 flex-shrink-0">
                                            <p className="text-xs text-gray-400">{fmtTime(p.created_at)}</p>
                                            <div className="flex gap-2">
                                                <button onClick={() => setExpandedRx(expandedRx === p.id ? null : p.id)}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-semibold rounded-lg transition-colors">
                                                    <ChevronDown /> {expandedRx === p.id ? 'Hide' : 'Details'}
                                                </button>
                                                {p.status !== 'cancelled' && p.status !== 'dispensed' && (
                                                    <button onClick={() => { setCancellingId(p.id); setCancelReason(''); }}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold rounded-lg transition-colors">
                                                        <RefundIcon /> Cancel & Refund
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Cancel confirm popup */}
                                    {cancellingId === p.id && (
                                        <div className="mx-4 mb-4 p-4 bg-red-50 border border-red-200 rounded-xl">
                                            <p className="text-sm font-semibold text-red-800 mb-2">
                                                ⚠️ Cancel this prescription{p.paid ? ` and initiate refund of ₹${p.total_cost.toFixed(2)}` : ''}?
                                            </p>
                                            <input type="text" value={cancelReason} onChange={e => setCancelReason(e.target.value)}
                                                placeholder="Reason for cancellation (optional)"
                                                className="w-full px-3 py-2 border border-red-200 rounded-lg text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-red-400" />
                                            <div className="flex gap-2">
                                                <button onClick={() => handleCancel(p.id)} disabled={actionLoading === p.id}
                                                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-60">
                                                    {actionLoading === p.id ? 'Processing…' : '✅ Confirm Cancel & Refund'}
                                                </button>
                                                <button onClick={() => setCancellingId(null)}
                                                    className="px-4 py-2 bg-white border border-gray-200 text-gray-600 text-xs font-semibold rounded-lg hover:bg-gray-50 transition-colors">
                                                    Keep
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Expanded details */}
                                    {expandedRx === p.id && (
                                        <div className="border-t border-gray-100 px-4 py-4 bg-gray-50/50">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-3">
                                                {p.diagnosis_notes && (
                                                    <div>
                                                        <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Notes</p>
                                                        <p className="text-sm text-gray-700 bg-white border border-gray-200 rounded-lg p-3 leading-relaxed">{p.diagnosis_notes}</p>
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Timeline</p>
                                                    <div className="space-y-1 text-xs text-gray-500 bg-white border border-gray-200 rounded-lg p-3">
                                                        <p>📅 Created: {fmtTime(p.created_at)}</p>
                                                        {p.paid_at && <p>💳 Paid: {fmtTime(p.paid_at)}</p>}
                                                        {p.dispensed_at && <p>✅ Dispensed: {fmtTime(p.dispensed_at)}</p>}
                                                        <p className={`font-semibold ${p.paid ? 'text-green-600' : 'text-yellow-600'}`}>
                                                            {p.paid ? `💰 Total paid: ₹${p.total_cost.toFixed(2)}` : '⏳ Payment pending'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                            {p.items.length > 0 && (
                                                <div>
                                                    <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Medicines ({p.items.length})</p>
                                                    <div className="overflow-x-auto rounded-lg border border-gray-200">
                                                        <table className="w-full text-xs">
                                                            <thead className="bg-gray-100">
                                                                <tr>
                                                                    {['Medicine', 'Dosage', 'Frequency', 'Duration', 'Cost'].map(h => (
                                                                        <th key={h} className="px-3 py-2 text-left text-gray-500 font-semibold">{h}</th>
                                                                    ))}
                                                                </tr>
                                                            </thead>
                                                            <tbody className="divide-y divide-gray-100 bg-white">
                                                                {p.items.map((item, idx) => (
                                                                    <tr key={idx}>
                                                                        <td className="px-3 py-2 font-semibold text-gray-900">{item.medicine_name}</td>
                                                                        <td className="px-3 py-2 text-gray-600">{item.dosage}</td>
                                                                        <td className="px-3 py-2 text-gray-600">{item.frequency}</td>
                                                                        <td className="px-3 py-2 text-gray-600">{item.duration}</td>
                                                                        <td className="px-3 py-2 font-semibold text-indigo-700">₹{item.unit_cost}</td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ══════════════════════════════════════════════════════════════════
                TAB 3 — CONTACT MESSAGES
            ══════════════════════════════════════════════════════════════════ */}
            {activeTab === 'contacts' && (
                <div className="space-y-4">
                    {unreadMsgs.length > 0 && (
                        <div className="bg-white rounded-xl border border-orange-200 shadow-sm overflow-hidden">
                            <div className="px-5 py-3 bg-orange-50 border-b border-orange-100 flex items-center gap-2">
                                <span className="text-orange-600 font-semibold text-sm">🔔 Unread Messages ({unreadMsgs.length})</span>
                            </div>
                            <div className="divide-y divide-gray-100">
                                {unreadMsgs.map(msg => (
                                    <MsgCard key={msg.id} msg={msg} expanded={expandedMsg === msg.id}
                                        onExpand={() => { setExpandedMsg(expandedMsg === msg.id ? null : msg.id); if (!msg.is_read) markRead(msg.id); }}
                                        onDelete={() => deleteMsg(msg.id)} fmtTime={fmtTime} isUnread />
                                ))}
                            </div>
                        </div>
                    )}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
                            <span className="font-semibold text-gray-800 text-sm">{readMsgs.length > 0 ? `Read Messages (${readMsgs.length})` : 'No messages yet'}</span>
                        </div>
                        {readMsgs.length === 0 && unreadMsgs.length === 0 ? (
                            <div className="text-center py-16 text-gray-400">
                                <div className="text-5xl mb-4">📭</div>
                                <p className="font-semibold">No contact requests yet.</p>
                                <p className="text-sm mt-1">Messages from the Contact page will appear here.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-50">
                                {readMsgs.map(msg => (
                                    <MsgCard key={msg.id} msg={msg} expanded={expandedMsg === msg.id}
                                        onExpand={() => setExpandedMsg(expandedMsg === msg.id ? null : msg.id)}
                                        onDelete={() => deleteMsg(msg.id)} fmtTime={fmtTime} isUnread={false} />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

// ─── Message Card ─────────────────────────────────────────────────────────────
const MsgCard: React.FC<{ msg: ContactMsg; expanded: boolean; onExpand: () => void; onDelete: () => void; fmtTime: (d: string) => string; isUnread: boolean }> = ({ msg, expanded, onExpand, onDelete, fmtTime, isUnread }) => (
    <div className={isUnread ? 'bg-orange-50/30' : 'bg-white'}>
        <button onClick={onExpand} className="w-full px-5 py-4 text-left flex items-start justify-between gap-4 hover:bg-gray-50 transition-colors">
            <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${isUnread ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-500'}`}>
                    {msg.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-gray-900 text-sm">{msg.name}</span>
                        {isUnread && <span className="px-2 py-0.5 bg-orange-500 text-white text-xs rounded-full font-semibold">New</span>}
                    </div>
                    <p className="text-gray-400 text-xs mt-0.5">{msg.email}</p>
                    {msg.subject && <p className="text-gray-700 text-sm mt-1 font-medium truncate max-w-xs">{msg.subject}</p>}
                    {!expanded && <p className="text-gray-400 text-xs mt-1 truncate max-w-md">{msg.message}</p>}
                </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 mt-0.5 text-gray-400 text-xs">
                <span>{fmtTime(msg.created_at)}</span>
                <span>{expanded ? '▲' : '▼'}</span>
            </div>
        </button>
        {expanded && (
            <div className="px-5 pb-4 ml-12">
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{msg.message}</div>
                <div className="flex gap-2 mt-3">
                    <a href={`mailto:${msg.email}?subject=Re: ${msg.subject || 'Your message'}`}
                        className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 transition-colors">✉️ Reply</a>
                    <button onClick={onDelete}
                        className="px-3 py-1.5 bg-white border border-red-200 text-red-600 text-xs font-semibold rounded-lg hover:bg-red-50 transition-colors flex items-center gap-1">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" /></svg>
                        Delete
                    </button>
                </div>
            </div>
        )}
    </div>
);

export default AdminDashboardPage;
