import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserType } from '../types';
import logo from '../assets/logo.png';
import { useTheme } from '../context/ThemeContext';

const iconSize = "w-6 h-6";

// Icons
const DashboardIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><rect width="7" height="9" x="3" y="3" rx="1" /><rect width="7" height="5" x="14" y="3" rx="1" /><rect width="7" height="9" x="14" y="12" rx="1" /><rect width="7" height="5" x="3" y="16" rx="1" /></svg>;
const AddIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><path d="M5 12h14" /><path d="M12 5v14" /></svg>;
const VerifyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><path d="M19.5 12c0-1.232-.313-2.404-.88-3.454a8.003 8.003 0 0 0-13.24 0A8.003 8.003 0 0 0 4.5 12c0 4.418 3.582 8 8 8s8-3.582 8-8Z" /><path d="m9 12 2 2 4-4" /></svg>;
const PathIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><path d="M4 15h16" /><path d="M4 15v-2.5A2.5 2.5 0 0 1 6.5 10h11A2.5 2.5 0 0 1 20 12.5V15" /><path d="M12 10V5" /><path d="m15 8-3-3-3 3" /></svg>;
const SkillSetIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><path d="M9 12l2 2 4-4" /><path d="M21 12c-1 0-3-1-3-3s2-3 3-3 3 1 3 3-2 3-3 3" /><path d="M3 12c1 0 3-1 3-3s-2-3-3-3-3 1-3 3 2 3 3 3" /><path d="M12 3c0 1-1 3-3 3s-3-2-3-3 1-3 3-3 3 2 3 3" /><path d="M12 21c0-1 1-3 3-3s3 2 3 3-1 3-3 3-3-2-3-3" /></svg>;
const MedicalIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>;
const HeartPulseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>;
const UserGroupIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
const SearchIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>;
const AdminIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M12 8v8" /><path d="M8 12h8" /></svg>;
const LogoutIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>;
const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;
const ChatIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
const ClockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
const CheckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><polyline points="20 6 9 17 4 12" /></svg>;
const CancelIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>;
const SecurityIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>;
const LedgerIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18" /><path d="M16 8h-4" /><path d="M16 12h-4" /><path d="M16 16h-4" /></svg>;
const GlobeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></svg>;
const ShieldCheckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSize}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>;

// Collapsible nav group
const NavGroup: React.FC<{ label: string; icon: React.ReactNode; children: React.ReactNode }> = ({ label, icon, children }) => {
    const [open, setOpen] = useState(true);
    return (
        <div>
            <button onClick={() => setOpen(o => !o)}
                className="w-full flex items-center justify-between px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all"
                style={{ color: 'var(--color-sidebar-text)', opacity: 0.6 }}>
                <span className="flex items-center gap-2">{icon}{label}</span>
                <span className={'transition-transform duration-200 ' + (open ? 'rotate-180' : '')}>▾</span>
            </button>
            {open && <div className="space-y-1 mt-1">{children}</div>}
        </div>
    );
};

const NavItem: React.FC<{ to: string; icon: React.ReactNode; children: React.ReactNode }> = ({ to, icon, children }) => {
    const navigate = useNavigate();
    const location = useLocation();

    // Custom active matching logic that supports query parameters
    const checkActive = () => {
        const currentUrl = location.pathname + location.search;
        if (currentUrl === to) return true;
        // Default fallback: if to ends with ?tab=queue and currentUrl has no params, mark as active
        if (to.endsWith('?tab=queue') && currentUrl === to.split('?')[0]) return true;
        return false;
    };

    const isActive = checkActive();

    return (
        <button
            onClick={() => navigate(to)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 nav-item-themed ${isActive ? 'nav-item-active' : 'nav-item-inactive'}`}
            style={{
                backgroundColor: isActive ? 'var(--color-sidebar-active-bg)' : 'transparent',
                color: isActive ? 'var(--color-sidebar-active-text)' : 'var(--color-sidebar-text)',
                textAlign: 'left'
            }}
        >
            {icon}
            <span className="font-semibold">{children}</span>
        </button>
    );
};

interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
    const { user, authUser, userType, logout } = useAuth();
    const { currentTheme } = useTheme();
    const navigate = useNavigate();

    const isDark = currentTheme.colors.colorScheme === 'dark';

    const getSidebarBg = () => {
        if (isDark) {
            switch (userType) {
                case UserType.Doctor: return '#0B2F1D'; // Deep Green
                case UserType.Pharmacist:
                case UserType.Employer: return '#0E2340'; // Deep Blue
                case UserType.Learner: return '#1E112C'; // Deep Purple
                case UserType.Client: return '#082830'; // Deep Cyan
                case UserType.Admin: return '#1F2023'; // Deep Slate
                default: return 'var(--color-bg-sidebar, #12111F)';
            }
        } else {
            switch (userType) {
                case UserType.Doctor: return '#E6F4EA'; // Soft Mint Green
                case UserType.Pharmacist:
                case UserType.Employer: return '#E8F0FE'; // Soft Blue
                case UserType.Learner: return '#F3E8FF'; // Soft Lavender
                case UserType.Client: return '#E0F7FA'; // Soft Cyan
                case UserType.Admin: return '#F1F3F4'; // Soft Gray
                default: return 'var(--color-bg-sidebar, #FFFFFF)';
            }
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const renderNavLinks = () => {
        switch (userType) {
            case UserType.Learner:
                return (
                    <>
                        <NavGroup label="Skills" icon={<SkillSetIcon />}>
                            <NavItem to="/dashboard/learner" icon={<DashboardIcon />}>Dashboard</NavItem>
                            <NavItem to="/skill-set" icon={<SkillSetIcon />}>On-Demand Skill Set</NavItem>
                            <NavItem to="/add-credential" icon={<AddIcon />}>Add Credential</NavItem>
                            <NavItem to="/verification-status" icon={<VerifyIcon />}>Verification Status</NavItem>
                            <NavItem to="/nsqf-path" icon={<PathIcon />}>NSQF Pathway</NavItem>
                        </NavGroup>
                        <NavGroup label="Medical" icon={<GlobeIcon />}>
                            <NavItem to="/medical-codes" icon={<MedicalIcon />}>ICD-11 &amp; AYUSH Codes</NavItem>
                            <NavItem to="/medical-domains" icon={<GlobeIcon />}>Medical Domains Hub</NavItem>
                        </NavGroup>
                    </>
                );
            case UserType.Pharmacist:
            case UserType.Employer:
                return (
                    <>
                        <NavGroup label="Pharmacy" icon={<CheckIcon />}>
                            <NavItem to="/dashboard/pharmacist?tab=queue" icon={<ClockIcon />}>Dispense Queue</NavItem>
                            <NavItem to="/dashboard/pharmacist?tab=dispensed" icon={<CheckIcon />}>Dispensed Medicines</NavItem>
                            <NavItem to="/dashboard/pharmacist?tab=cancelled" icon={<CancelIcon />}>Cancelled (Refunded)</NavItem>
                        </NavGroup>
                        <NavGroup label="Medical Domains" icon={<GlobeIcon />}>
                            <NavItem to="/medical-domains" icon={<GlobeIcon />}>Domain Hub</NavItem>
                            <NavItem to="/doc-verification" icon={<ShieldCheckIcon />}>Doc Verification</NavItem>
                        </NavGroup>
                    </>
                );
            case UserType.Admin:
                return (
                    <>
                        <NavItem to="/dashboard/admin" icon={<AdminIcon />}>Admin Dashboard</NavItem>
                    </>
                );
            case UserType.Client:
                return (
                    <>
                        <NavGroup label="Health" icon={<HeartPulseIcon />}>
                            <NavItem to="/dashboard/client" icon={<HeartPulseIcon />}>Symptom Checker</NavItem>
                            <NavItem to="/prescription-chatbot" icon={<ChatIcon />}>AI CDSS Chatbot</NavItem>
                        </NavGroup>
                        <NavGroup label="Medical" icon={<GlobeIcon />}>
                            <NavItem to="/medical-codes" icon={<MedicalIcon />}>ICD-11 &amp; AYUSH Codes</NavItem>
                            <NavItem to="/medical-domains" icon={<GlobeIcon />}>Medical Domains Hub</NavItem>
                        </NavGroup>
                    </>
                );
            case UserType.Doctor:
                return (
                    <>
                        <NavGroup label="Clinical" icon={<UserGroupIcon />}>
                            <NavItem to="/dashboard/doctor" icon={<UserGroupIcon />}>Patient Records</NavItem>
                            <NavItem to="/prescription-chatbot" icon={<ChatIcon />}>AI CDSS Assistant</NavItem>
                            <NavItem to="/medical-codes" icon={<MedicalIcon />}>ICD-11 Browser</NavItem>
                        </NavGroup>
                        <NavGroup label="Medical Domains" icon={<GlobeIcon />}>
                            <NavItem to="/medical-domains" icon={<GlobeIcon />}>Domain Hub 🏥</NavItem>
                            <NavItem to="/doc-verification" icon={<ShieldCheckIcon />}>Doc Verification</NavItem>
                        </NavGroup>
                    </>
                );
            default:
                return null;
        }
    };

    const getUserName = () => {
        if (authUser?.name) return authUser.name;
        if (!user) return '';
        if ('name' in user) return (user as any).name;
        if ('companyName' in user) return (user as any).companyName;
        return 'User';
    };

    return (
        <>
            {/* Overlay for mobile */}
            <div
                className={`fixed inset-0 bg-black/50 z-30 lg:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={() => setIsOpen(false)}
                aria-hidden="true"
            ></div>

            <aside className={`fixed inset-y-0 left-0 w-64 flex-shrink-0 flex flex-col p-4 z-40 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:sticky lg:top-0 h-screen overflow-y-auto`} style={{ backgroundColor: getSidebarBg(), borderRight: '1px solid var(--color-border-light)' }}>
                <div className="relative flex flex-col items-center mb-6 pt-1">
                    <button onClick={() => setIsOpen(false)} className="lg:hidden absolute top-0 right-0 p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg transition-colors">
                        <CloseIcon />
                    </button>
                    <div className="flex flex-col items-center text-center gap-1.5">
                        <img src={logo} alt="UpCred-X" className="w-32 h-24 rounded-xl object-contain bg-white p-1.5 shadow-md mb-1" />
                        <span className="text-xl font-extrabold tracking-tight" style={{ color: 'var(--color-primary)' }}>
                            UpCred-X
                        </span>
                    </div>
                </div>

                <nav className="flex-grow space-y-2">
                    {renderNavLinks()}
                </nav>

                <div className="mt-auto">
                    <div className="mb-2">
                        <NavItem to="/blockchain-explorer" icon={<LedgerIcon />}>Trust Ledger</NavItem>
                    </div>
                    <div className="mb-2">
                        <NavItem to="/security" icon={<SecurityIcon />}>Security & 2FA</NavItem>
                    </div>
                    <div className="px-4 py-3 mb-3 rounded-lg" style={{ backgroundColor: 'var(--color-bg-input)', color: 'var(--color-text-primary)' }}>
                        <p className="font-bold truncate">{getUserName()}</p>
                        <p className="text-sm truncate" style={{ color: 'var(--color-text-secondary)' }}>{user?.email}</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-red-50 hover:text-red-600 transition-all duration-200"
                    >
                        <LogoutIcon />
                        <span className="font-semibold">Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;