import React, { useState, useRef, useEffect } from 'react';
import { useTheme, ThemeDefinition } from '../context/ThemeContext';

// ─── Palette icon SVG ─────────────────────────────────────────────────────────
const PaletteIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
    <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
    <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
    <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
    <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.555C21.965 6.012 17.461 2 12 2z" />
  </svg>
);

const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
    <path d="m5 12 5 5L20 7" />
  </svg>
);

// ─── Theme Option Card ────────────────────────────────────────────────────────
const ThemeOption: React.FC<{
  theme: ThemeDefinition;
  isActive: boolean;
  onSelect: () => void;
}> = ({ theme, isActive, onSelect }) => (
  <button
    onClick={onSelect}
    className="theme-option-btn"
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      width: '100%',
      padding: '10px 14px',
      borderRadius: '12px',
      border: `2px solid ${isActive ? theme.colors.primary : 'var(--color-border, #E5E7EB)'}`,
      backgroundColor: isActive ? theme.colors.primaryLight : 'var(--color-bg-card, #fff)',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      textAlign: 'left',
      position: 'relative',
      overflow: 'hidden',
    }}
    title={`Switch to ${theme.name} theme`}
  >
    {/* Color swatches */}
    <div style={{ display: 'flex', gap: '3px', flexShrink: 0 }}>
      {theme.previewColors.map((color, i) => (
        <div
          key={i}
          style={{
            width: '16px',
            height: '16px',
            borderRadius: '50%',
            backgroundColor: color,
            border: '1.5px solid rgba(0,0,0,0.1)',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}
        />
      ))}
    </div>
    {/* Labels */}
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{
        fontSize: '13px',
        fontWeight: 700,
        color: 'var(--color-text-primary, #111827)',
        lineHeight: 1.3,
      }}>
        {theme.emoji} {theme.name}
      </div>
      <div style={{
        fontSize: '11px',
        color: 'var(--color-text-muted, #9CA3AF)',
        lineHeight: 1.3,
      }}>
        {theme.description}
      </div>
    </div>
    {/* Active check */}
    {isActive && (
      <div style={{
        width: '20px',
        height: '20px',
        borderRadius: '50%',
        backgroundColor: theme.colors.primary,
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}>
        <CheckIcon />
      </div>
    )}
  </button>
);

// ─── Main ThemePicker Component ───────────────────────────────────────────────
const ThemePicker: React.FC = () => {
  const { currentTheme, setThemeById, themes } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  return (
    <div ref={dropdownRef} style={{ position: 'relative', zIndex: 100 }}>
      {/* Toggle Button */}
      <button
        id="theme-picker-toggle"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 16px',
          borderRadius: '12px',
          border: '1.5px solid var(--color-border, #E5E7EB)',
          backgroundColor: 'var(--color-bg-card, #fff)',
          color: 'var(--color-text-primary, #111827)',
          cursor: 'pointer',
          fontSize: '13px',
          fontWeight: 600,
          transition: 'all 0.25s ease',
          boxShadow: isOpen ? `0 0 0 3px ${currentTheme.colors.shadowColor}` : '0 1px 3px rgba(0,0,0,0.06)',
        }}
        title="Change application theme"
      >
        <PaletteIcon />
        <span>{currentTheme.emoji} {currentTheme.name}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            width: '14px',
            height: '14px',
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
          }}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          className="theme-picker-dropdown"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            width: '280px',
            padding: '8px',
            borderRadius: '16px',
            backgroundColor: 'var(--color-bg-card, #fff)',
            border: '1px solid var(--color-border, #E5E7EB)',
            boxShadow: '0 20px 60px -10px rgba(0,0,0,0.15), 0 4px 20px -4px rgba(0,0,0,0.1)',
            animation: 'themeDropdownIn 0.2s ease-out',
          }}
        >
          {/* Header */}
          <div style={{
            padding: '8px 10px 12px',
            borderBottom: '1px solid var(--color-border-light, #F3F4F6)',
            marginBottom: '6px',
          }}>
            <div style={{
              fontSize: '12px',
              fontWeight: 800,
              textTransform: 'uppercase' as const,
              letterSpacing: '0.05em',
              color: 'var(--color-text-muted, #9CA3AF)',
            }}>
              🎨 Choose Theme
            </div>
          </div>

          {/* Theme list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {themes.map(theme => (
              <ThemeOption
                key={theme.id}
                theme={theme}
                isActive={currentTheme.id === theme.id}
                onSelect={() => {
                  setThemeById(theme.id);
                  setIsOpen(false);
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThemePicker;
