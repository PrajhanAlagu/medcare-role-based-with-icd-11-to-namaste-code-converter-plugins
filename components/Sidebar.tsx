import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserType } from '../types';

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
const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>


const NavItem: React.FC<{ to: string; icon: React.ReactNode; children: React.ReactNode }> = ({ to, icon, children }) => {
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 nav-item-themed ${isActive ? 'nav-item-active' : 'nav-item-inactive'}`
            }
            style={({ isActive }) => ({
                backgroundColor: isActive ? 'var(--color-sidebar-active-bg)' : 'transparent',
                color: isActive ? 'var(--color-sidebar-active-text)' : 'var(--color-sidebar-text)',
            })}
        >
            {icon}
            <span className="font-semibold">{children}</span>
        </NavLink>
    );
};

interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
    const { user, authUser, userType, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const renderNavLinks = () => {
        switch (userType) {
            case UserType.Learner:
                return (
                    <>
                        <NavItem to="/dashboard/learner" icon={<DashboardIcon />}>Dashboard</NavItem>
                        <NavItem to="/skill-set" icon={<SkillSetIcon />}>On-Demand Skill Set</NavItem>
                        <NavItem to="/add-credential" icon={<AddIcon />}>Add Credential</NavItem>
                        <NavItem to="/verification-status" icon={<VerifyIcon />}>Verification Status</NavItem>
                        <NavItem to="/nsqf-path" icon={<PathIcon />}>NSQF Pathway</NavItem>
                        <NavItem to="/medical-codes" icon={<MedicalIcon />}>ICD-11 &amp; AYUSH Codes</NavItem>
                    </>
                );
            case UserType.Employer:
                return (
                    <>
                        <NavItem to="/dashboard/employer" icon={<SearchIcon />}>Find Talent</NavItem>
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
                        <NavItem to="/dashboard/client" icon={<HeartPulseIcon />}>Symptom Checker</NavItem>
                        <NavItem to="/medical-codes" icon={<MedicalIcon />}>ICD-11 &amp; AYUSH Codes</NavItem>
                    </>
                );
            case UserType.Doctor:
                return (
                    <>
                        <NavItem to="/dashboard/doctor" icon={<UserGroupIcon />}>Patient Records</NavItem>
                        <NavItem to="/medical-codes" icon={<MedicalIcon />}>ICD-11 Browser</NavItem>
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

            <aside className={`fixed inset-y-0 left-0 w-64 flex-shrink-0 flex flex-col p-4 z-40 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:sticky lg:top-0 h-screen overflow-y-auto`} style={{ backgroundColor: 'var(--color-bg-sidebar, #fff)', borderRight: '1px solid var(--color-border-light)' }}>
                <div className="flex items-center justify-between mb-8">
                    <div className="text-2xl font-extrabold" style={{ color: 'var(--color-primary)' }}>
                        UpCred-X
                    </div>
                    <button onClick={() => setIsOpen(false)} className="lg:hidden p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg transition-colors">
                        <CloseIcon />
                    </button>
                </div>

                <nav className="flex-grow space-y-2">
                    {renderNavLinks()}
                </nav>

                <div className="mt-auto">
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