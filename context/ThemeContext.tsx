import React, { createContext, useState, useContext, useEffect, useCallback, ReactNode } from 'react';

// ─── Utility: HSL ↔ HEX ──────────────────────────────────────────────────────

export function hexToHsl(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

export function hslToHex(h: number, s: number, l: number): string {
  s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x: number) => Math.round(x * 255).toString(16).padStart(2, '0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

/** Returns relative luminance (0–1) for a hex color */
export function luminance(hex: string): number {
  const c = [hex.slice(1, 3), hex.slice(3, 5), hex.slice(5, 7)].map(h => {
    const v = parseInt(h, 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

/** WCAG contrast ratio between two hex colors */
export function contrastRatio(a: string, b: string): number {
  const l1 = luminance(a), l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/** Auto-pick white or black text for best readability */
export function autoTextColor(bg: string): string {
  return luminance(bg) > 0.179 ? '#111827' : '#F9FAFB';
}

/** Darken a hex by `amount` percentage points of lightness */
export function darken(hex: string, amount: number): string {
  const [h, s, l] = hexToHsl(hex);
  return hslToHex(h, s, Math.max(0, l - amount));
}

/** Lighten a hex by `amount` percentage points of lightness */
export function lighten(hex: string, amount: number): string {
  const [h, s, l] = hexToHsl(hex);
  return hslToHex(h, s, Math.min(100, l + amount));
}

/** Derive a semi-transparent shadow from a color */
export function shadowFrom(hex: string, alpha = 0.18): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// ─── Theme Color Shape ────────────────────────────────────────────────────────

export interface ThemeColors {
  /** Primary accent */
  primary: string;
  primaryHover: string;
  primaryLight: string;
  primaryGradientFrom: string;
  primaryGradientTo: string;
  /** Backgrounds */
  bgMain: string;
  bgCard: string;
  bgSidebar: string;
  bgInput: string;
  bgInputHover: string;
  /** Text */
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  /** Borders */
  borderColor: string;
  borderLight: string;
  /** Sidebar */
  sidebarText: string;
  sidebarActiveText: string;
  sidebarActiveBg: string;
  sidebarHoverBg: string;
  /** Misc */
  shadowColor: string;
  navBg: string;
  footerBg: string;
  /** Scheme */
  colorScheme: 'light' | 'dark';
}

export interface ThemeDefinition {
  id: string;
  name: string;
  emoji: string;
  description: string;
  previewColors: [string, string, string];
  colors: ThemeColors;
  isCustom?: boolean;
}

// ─── Preset Themes ────────────────────────────────────────────────────────────

export const PRESET_THEMES: ThemeDefinition[] = [
  {
    id: 'emerald',
    name: 'Emerald',
    emoji: '🌿',
    description: 'Fresh & professional',
    previewColors: ['#10B981', '#0D9488', '#ECFDF5'],
    colors: {
      primary: '#10B981', primaryHover: '#059669', primaryLight: '#ECFDF5',
      primaryGradientFrom: '#10B981', primaryGradientTo: '#0D9488',
      bgMain: '#FFFFFF', bgCard: '#FFFFFF', bgSidebar: '#FFFFFF',
      bgInput: '#F9FAFB', bgInputHover: '#FFFFFF',
      textPrimary: '#111827', textSecondary: '#6B7280', textMuted: '#9CA3AF',
      borderColor: '#E5E7EB', borderLight: '#F3F4F6',
      sidebarText: '#4B5563', sidebarActiveText: '#FFFFFF',
      sidebarActiveBg: '#10B981', sidebarHoverBg: '#F3F4F6',
      shadowColor: 'rgba(16,185,129,0.15)', navBg: '#FFFFFF', footerBg: '#F9FAFB',
      colorScheme: 'light',
    },
  },
  {
    id: 'ocean',
    name: 'Ocean Blue',
    emoji: '🌊',
    description: 'Calm & trustworthy',
    previewColors: ['#3B82F6', '#1D4ED8', '#EFF6FF'],
    colors: {
      primary: '#3B82F6', primaryHover: '#2563EB', primaryLight: '#EFF6FF',
      primaryGradientFrom: '#3B82F6', primaryGradientTo: '#1D4ED8',
      bgMain: '#FFFFFF', bgCard: '#FFFFFF', bgSidebar: '#FFFFFF',
      bgInput: '#F8FAFC', bgInputHover: '#FFFFFF',
      textPrimary: '#0F172A', textSecondary: '#64748B', textMuted: '#94A3B8',
      borderColor: '#E2E8F0', borderLight: '#F1F5F9',
      sidebarText: '#475569', sidebarActiveText: '#FFFFFF',
      sidebarActiveBg: '#3B82F6', sidebarHoverBg: '#F1F5F9',
      shadowColor: 'rgba(59,130,246,0.15)', navBg: '#FFFFFF', footerBg: '#F8FAFC',
      colorScheme: 'light',
    },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    emoji: '🌅',
    description: 'Warm & energetic',
    previewColors: ['#F59E0B', '#F97316', '#FFFBEB'],
    colors: {
      primary: '#F59E0B', primaryHover: '#D97706', primaryLight: '#FFFBEB',
      primaryGradientFrom: '#F59E0B', primaryGradientTo: '#F97316',
      bgMain: '#FFFCF5', bgCard: '#FFFFFF', bgSidebar: '#FFFDF7',
      bgInput: '#FFFBEB', bgInputHover: '#FFFFFF',
      textPrimary: '#1C1917', textSecondary: '#78716C', textMuted: '#A8A29E',
      borderColor: '#F5E6D3', borderLight: '#FEF3C7',
      sidebarText: '#57534E', sidebarActiveText: '#FFFFFF',
      sidebarActiveBg: '#F59E0B', sidebarHoverBg: '#FEF3C7',
      shadowColor: 'rgba(245,158,11,0.15)', navBg: '#FFFDF7', footerBg: '#FFFBEB',
      colorScheme: 'light',
    },
  },
  {
    id: 'midnight',
    name: 'Midnight',
    emoji: '🌙',
    description: 'Dark & elegant',
    previewColors: ['#818CF8', '#1E1B4B', '#0F0E1A'],
    colors: {
      primary: '#818CF8', primaryHover: '#6366F1', primaryLight: '#1E1B4B',
      primaryGradientFrom: '#818CF8', primaryGradientTo: '#6366F1',
      bgMain: '#0F0E1A', bgCard: '#1A1830', bgSidebar: '#12111F',
      bgInput: '#1E1B4B', bgInputHover: '#252350',
      textPrimary: '#F1F0FF', textSecondary: '#A5B4FC', textMuted: '#6366F1',
      borderColor: '#312E81', borderLight: '#1E1B4B',
      sidebarText: '#A5B4FC', sidebarActiveText: '#FFFFFF',
      sidebarActiveBg: '#6366F1', sidebarHoverBg: '#1E1B4B',
      shadowColor: 'rgba(99,102,241,0.25)', navBg: '#12111F', footerBg: '#0D0C18',
      colorScheme: 'dark',
    },
  },
  {
    id: 'rose',
    name: 'Rose Gold',
    emoji: '🌸',
    description: 'Soft & luxurious',
    previewColors: ['#F43F5E', '#E11D48', '#FFF1F2'],
    colors: {
      primary: '#F43F5E', primaryHover: '#E11D48', primaryLight: '#FFF1F2',
      primaryGradientFrom: '#F43F5E', primaryGradientTo: '#E11D48',
      bgMain: '#FFFBFC', bgCard: '#FFFFFF', bgSidebar: '#FFFBFC',
      bgInput: '#FFF1F2', bgInputHover: '#FFFFFF',
      textPrimary: '#1C1017', textSecondary: '#9F7F8D', textMuted: '#C4A0AD',
      borderColor: '#FECDD3', borderLight: '#FFE4E6',
      sidebarText: '#9F1239', sidebarActiveText: '#FFFFFF',
      sidebarActiveBg: '#F43F5E', sidebarHoverBg: '#FFE4E6',
      shadowColor: 'rgba(244,63,94,0.15)', navBg: '#FFFBFC', footerBg: '#FFF1F2',
      colorScheme: 'light',
    },
  },
  {
    id: 'cyberpunk',
    name: 'Cyber Noir',
    emoji: '⚡',
    description: 'Bold & futuristic',
    previewColors: ['#22D3EE', '#06B6D4', '#0C0A14'],
    colors: {
      primary: '#22D3EE', primaryHover: '#06B6D4', primaryLight: '#164E63',
      primaryGradientFrom: '#22D3EE', primaryGradientTo: '#06B6D4',
      bgMain: '#0C0A14', bgCard: '#14121F', bgSidebar: '#0E0C17',
      bgInput: '#1A1826', bgInputHover: '#201E2E',
      textPrimary: '#E0FDFF', textSecondary: '#67E8F9', textMuted: '#155E75',
      borderColor: '#1E3A5F', borderLight: '#164E63',
      sidebarText: '#67E8F9', sidebarActiveText: '#0C0A14',
      sidebarActiveBg: '#22D3EE', sidebarHoverBg: '#164E63',
      shadowColor: 'rgba(34,211,238,0.2)', navBg: '#0E0C17', footerBg: '#080710',
      colorScheme: 'dark',
    },
  },
];

// ─── Generate a full ThemeColors from a single primary + dark/light mode ──────

export function buildThemeFromPrimary(primary: string, dark: boolean): ThemeColors {
  const [h, s] = hexToHsl(primary);
  const isDark = dark;
  const bgMain   = isDark ? hslToHex(h, 15, 8)  : '#FFFFFF';
  const bgCard   = isDark ? hslToHex(h, 15, 11) : '#FFFFFF';
  const bgSidebar= isDark ? hslToHex(h, 15, 9)  : '#FFFFFF';
  const bgInput  = isDark ? hslToHex(h, 15, 13) : hslToHex(h, 10, 97);
  const textPrimary    = isDark ? hslToHex(h, 20, 95) : '#111827';
  const textSecondary  = isDark ? hslToHex(h, 15, 65) : '#6B7280';
  const textMuted      = isDark ? hslToHex(h, 10, 45) : '#9CA3AF';
  const borderColor    = isDark ? hslToHex(h, 20, 20) : hslToHex(h, 15, 90);
  const borderLight    = isDark ? hslToHex(h, 15, 15) : hslToHex(h, 10, 95);
  const sidebarHoverBg = isDark ? hslToHex(h, 15, 15) : hslToHex(h, 15, 96);
  const primaryHover   = darken(primary, 8);
  const primaryLight   = isDark ? hslToHex(h, Math.min(s, 40), 20) : hslToHex(h, Math.min(s, 30), 96);
  const activeText     = autoTextColor(primary);

  return {
    primary, primaryHover, primaryLight,
    primaryGradientFrom: primary,
    primaryGradientTo: hslToHex(h + 15, Math.min(s + 5, 100), Math.max(hexToHsl(primary)[2] - 10, 20)),
    bgMain, bgCard, bgSidebar,
    bgInput, bgInputHover: isDark ? hslToHex(h, 15, 16) : '#FFFFFF',
    textPrimary, textSecondary, textMuted,
    borderColor, borderLight,
    sidebarText: isDark ? textSecondary : '#4B5563',
    sidebarActiveText: activeText,
    sidebarActiveBg: primary,
    sidebarHoverBg,
    shadowColor: shadowFrom(primary),
    navBg: isDark ? hslToHex(h, 15, 9) : '#FFFFFF',
    footerBg: isDark ? hslToHex(h, 15, 7) : hslToHex(h, 10, 98),
    colorScheme: isDark ? 'dark' : 'light',
  };
}

// ─── Random theme generator ───────────────────────────────────────────────────

const RANDOM_NAMES = [
  'Aurora','Nebula','Coral','Lagoon','Dusk','Frost','Ember','Sage','Plum','Copper',
  'Arctic','Crimson','Jade','Amber','Violet','Slate','Teal','Indigo','Scarlet','Moss',
];

export function generateRandomTheme(): ThemeDefinition {
  const h = Math.floor(Math.random() * 360);
  const s = 55 + Math.floor(Math.random() * 35);
  const l = 40 + Math.floor(Math.random() * 20);
  const primary = hslToHex(h, s, l);
  const dark = Math.random() > 0.5;
  const name = RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
  const colors = buildThemeFromPrimary(primary, dark);
  return {
    id: `custom-${Date.now()}`,
    name,
    emoji: '🎨',
    description: `${dark ? 'Dark' : 'Light'} custom theme`,
    previewColors: [primary, colors.primaryGradientTo, colors.bgCard],
    colors,
    isCustom: true,
  };
}

// ─── Apply theme to DOM via CSS variables ─────────────────────────────────────

export function applyThemeToDOM(theme: ThemeDefinition) {
  const root = document.documentElement;
  const c = theme.colors;
  const vars: Record<string, string> = {
    '--color-primary':              c.primary,
    '--color-primary-hover':        c.primaryHover,
    '--color-primary-light':        c.primaryLight,
    '--color-primary-gradient-from':c.primaryGradientFrom,
    '--color-primary-gradient-to':  c.primaryGradientTo,
    '--color-bg-main':              c.bgMain,
    '--color-bg-card':              c.bgCard,
    '--color-bg-sidebar':           c.bgSidebar,
    '--color-bg-input':             c.bgInput,
    '--color-bg-input-hover':       c.bgInputHover,
    '--color-text-primary':         c.textPrimary,
    '--color-text-secondary':       c.textSecondary,
    '--color-text-muted':           c.textMuted,
    '--color-border':               c.borderColor,
    '--color-border-light':         c.borderLight,
    '--color-sidebar-text':         c.sidebarText,
    '--color-sidebar-active-text':  c.sidebarActiveText,
    '--color-sidebar-active-bg':    c.sidebarActiveBg,
    '--color-sidebar-hover-bg':     c.sidebarHoverBg,
    '--color-shadow':               c.shadowColor,
    '--color-nav-bg':               c.navBg,
    '--color-footer-bg':            c.footerBg,
  };
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
  root.style.setProperty('color-scheme', c.colorScheme);
  root.setAttribute('data-theme', theme.id);
}

// ─── Storage helpers ──────────────────────────────────────────────────────────

const STORAGE_THEME_ID  = 'upcredx_theme';
const STORAGE_CUSTOM    = 'upcredx_custom_themes';

function loadCustomThemes(): ThemeDefinition[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_CUSTOM) ?? '[]');
  } catch { return []; }
}

function saveCustomThemes(themes: ThemeDefinition[]) {
  localStorage.setItem(STORAGE_CUSTOM, JSON.stringify(themes));
}

// ─── Context shape ────────────────────────────────────────────────────────────

export interface ThemeContextType {
  /** Currently active theme */
  currentTheme: ThemeDefinition;
  /** All preset themes */
  presetThemes: ThemeDefinition[];
  /** User-saved custom themes */
  customThemes: ThemeDefinition[];
  /** All themes combined */
  allThemes: ThemeDefinition[];

  /** Select theme by id (preset or custom) */
  setThemeById: (id: string) => void;
  /** Apply a full ThemeDefinition directly (used by custom builder) */
  applyTheme: (theme: ThemeDefinition) => void;
  /** Save current custom theme to the custom list */
  saveCustomTheme: (theme: ThemeDefinition) => void;
  /** Delete a saved custom theme */
  deleteCustomTheme: (id: string) => void;

  /** Generate & apply random theme */
  randomTheme: () => ThemeDefinition;

  /** Export current theme as JSON string */
  exportTheme: (theme: ThemeDefinition) => string;
  /** Import a theme from JSON string; returns theme or null on error */
  importTheme: (json: string) => ThemeDefinition | null;

  /** WCAG contrast ratio between two colors */
  checkContrast: (fg: string, bg: string) => number;

  /** Legacy alias – kept for backward compat */
  themes: ThemeDefinition[];
  setThemeById_legacy: (id: string) => void;
}

// ─── Provider ─────────────────────────────────────────────────────────────────

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [customThemes, setCustomThemes] = useState<ThemeDefinition[]>(loadCustomThemes);

  const [currentTheme, setCurrentThemeState] = useState<ThemeDefinition>(() => {
    const savedId = localStorage.getItem(STORAGE_THEME_ID);
    const allSaved = [...PRESET_THEMES, ...loadCustomThemes()];
    return allSaved.find(t => t.id === savedId) ?? PRESET_THEMES[0];
  });

  // Apply whenever currentTheme changes
  useEffect(() => {
    applyThemeToDOM(currentTheme);
    localStorage.setItem(STORAGE_THEME_ID, currentTheme.id);
  }, [currentTheme]);

  const allThemes = [...PRESET_THEMES, ...customThemes];

  const setThemeById = useCallback((id: string) => {
    const found = allThemes.find(t => t.id === id);
    if (found) setCurrentThemeState(found);
  }, [allThemes]);

  const applyTheme = useCallback((theme: ThemeDefinition) => {
    setCurrentThemeState(theme);
  }, []);

  const saveCustomTheme = useCallback((theme: ThemeDefinition) => {
    setCustomThemes(prev => {
      const updated = [...prev.filter(t => t.id !== theme.id), theme];
      saveCustomThemes(updated);
      return updated;
    });
    setCurrentThemeState(theme);
  }, []);

  const deleteCustomTheme = useCallback((id: string) => {
    setCustomThemes(prev => {
      const updated = prev.filter(t => t.id !== id);
      saveCustomThemes(updated);
      return updated;
    });
    if (currentTheme.id === id) setCurrentThemeState(PRESET_THEMES[0]);
  }, [currentTheme.id]);

  const randomTheme = useCallback((): ThemeDefinition => {
    const theme = generateRandomTheme();
    setCurrentThemeState(theme);
    return theme;
  }, []);

  const exportTheme = useCallback((theme: ThemeDefinition): string => {
    return JSON.stringify(theme, null, 2);
  }, []);

  const importTheme = useCallback((json: string): ThemeDefinition | null => {
    try {
      const parsed = JSON.parse(json) as ThemeDefinition;
      if (!parsed.id || !parsed.colors || !parsed.name) return null;
      const imported: ThemeDefinition = {
        ...parsed,
        id: `imported-${Date.now()}`,
        isCustom: true,
      };
      saveCustomTheme(imported);
      return imported;
    } catch { return null; }
  }, [saveCustomTheme]);

  const checkContrast = useCallback((fg: string, bg: string): number => {
    return contrastRatio(fg, bg);
  }, []);

  const value: ThemeContextType = {
    currentTheme,
    presetThemes: PRESET_THEMES,
    customThemes,
    allThemes,
    setThemeById,
    applyTheme,
    saveCustomTheme,
    deleteCustomTheme,
    randomTheme,
    exportTheme,
    importTheme,
    checkContrast,
    // Legacy compat
    themes: allThemes,
    setThemeById_legacy: setThemeById,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useTheme = (): ThemeContextType => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
};
