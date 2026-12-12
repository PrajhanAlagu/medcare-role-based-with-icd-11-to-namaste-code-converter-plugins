import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import logo from '../assets/logo.png';

const HamburgerIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

const DashboardLayout: React.FC = () => {
  const { user } = useAuth();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen font-sans" style={{ backgroundColor: 'var(--color-bg-main)', color: 'var(--color-text-primary)' }}>
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} />
      <main className="flex-1 flex flex-col w-full">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-20 p-4 flex items-center justify-between" style={{ backgroundColor: 'var(--color-nav-bg)' }}>
          <div className="flex items-center gap-2 text-xl font-extrabold" style={{ color: 'var(--color-primary)' }}>
            <img src={logo} alt="UpCred-X" className="w-10 h-10 rounded-lg object-contain bg-white p-0.5 shadow-sm" />
            <span>UpCred-X</span>
          </div>
          <button onClick={() => setSidebarOpen(true)} className="p-2 text-gray-600 hover:text-primary hover:bg-gray-100 rounded-lg transition-colors">
            <HamburgerIcon />
          </button>
        </header>

        <div className="flex-grow overflow-y-auto" style={{ backgroundColor: 'var(--color-bg-main)' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;