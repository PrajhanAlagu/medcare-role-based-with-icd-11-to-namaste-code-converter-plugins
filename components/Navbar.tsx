import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';

const Navbar: React.FC = () => {
  return (
    <header className="border-b sticky top-0 z-50" style={{ backgroundColor: 'var(--color-nav-bg, #fff)', borderColor: 'var(--color-border, transparent)' }}>
      <nav className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--color-primary, #10B981)' }}>
          <img src={logo} alt="UpCred-X" className="w-12 h-12 rounded-xl object-contain bg-white p-0.5 shadow-sm" />
          <span>UpCred-X</span>
        </Link>
        <div>
            <Link to="/register/learner" className="px-5 py-2.5 rounded-lg font-semibold transition-colors duration-200 shadow-sm" style={{ backgroundColor: 'var(--color-primary)', color: '#fff' }}>
                Register Now
            </Link>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;