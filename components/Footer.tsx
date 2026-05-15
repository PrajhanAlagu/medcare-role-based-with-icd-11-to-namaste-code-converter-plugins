import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="mt-auto" style={{ backgroundColor: 'var(--color-footer-bg, #F9FAFB)', borderTop: '1px solid var(--color-border, transparent)' }}>
      <div className="container mx-auto px-4 py-6 text-center" style={{ color: 'var(--color-text-secondary)' }}>
        <p>&copy; {new Date().getFullYear()} SkillStack. All rights reserved.</p>
        <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-2 mt-4">
          <Link to="/about" className="hover:underline" style={{ color: 'var(--color-text-secondary)' }}>About Us</Link>
          <Link to="/contact" className="hover:underline" style={{ color: 'var(--color-text-secondary)' }}>Contact</Link>
          <Link to="/help" className="hover:underline" style={{ color: 'var(--color-text-secondary)' }}>FAQ</Link>
          <Link to="/login/admin" className="hover:underline" style={{ color: 'var(--color-text-secondary)' }}>Admin Login</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;