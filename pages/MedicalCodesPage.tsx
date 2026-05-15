import React, { useState, useMemo, useCallback } from 'react';
import { AYUSH_CODES, AYUSH_CATEGORIES, AYUSH_SYSTEMS, SYSTEM_COLORS, type AyushCode, type AyushSystem } from '../constants/ayushCodes';

// ─── Icons ──────────────────────────────────────────────────────────────────
const SearchIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
    </svg>
);
const CopyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
        <rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
);
const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
        <path d="M20 6 9 17l-5-5" />
    </svg>
);
const ExternalLinkIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
        <path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
);
const FilterIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
);
const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M18 6 6 18M6 6l12 12" />
    </svg>
);
const InfoIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" />
    </svg>
);
const ICD11Icon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
);
const AyushIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M12 2a10 10 0 0 1 10 10c0 5-4 9-9 10v-2" /><path d="M12 22C6.5 22 2 17.5 2 12a10 10 0 0 1 2-6" /><path d="M12 9c0-2.5-2-4.5-5-5 0 3 1.5 5 4 6" /><path d="M12 9c0-2.5 2-4.5 5-5 0 3-1.5 5-4 6" />
    </svg>
);
const BookIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    </svg>
);

// ─── Types ───────────────────────────────────────────────────────────────────
type ActiveTab = 'ayush' | 'icd11';

// ─── CodeCard ────────────────────────────────────────────────────────────────
const CodeCard: React.FC<{ code: AyushCode; onCopy: (text: string) => void; copied: string }> = ({ code, onCopy, copied }) => {
    const [expanded, setExpanded] = useState(false);
    const colors = SYSTEM_COLORS[code.system];

    return (
        <div
            className={`bg-white border rounded-xl overflow-hidden transition-all duration-300 hover:shadow-md ${colors.border} group`}
            style={{ borderLeftWidth: '4px' }}
        >
            <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                        {/* Badges row */}
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${colors.badge}`}>
                                {code.system}
                            </span>
                            <span className="inline-flex items-center text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                                {code.category}
                            </span>
                        </div>
                        {/* Code + Name */}
                        <div className="flex items-baseline gap-2">
                            <code className={`text-sm font-mono font-bold ${colors.text}`}>{code.code}</code>
                            <h3 className="font-semibold text-gray-900 text-sm leading-snug truncate">{code.name}</h3>
                        </div>
                        {/* Description */}
                        <p className={`mt-1.5 text-xs text-gray-500 leading-relaxed ${expanded ? '' : 'line-clamp-2'}`}>
                            {code.description}
                        </p>
                    </div>

                    {/* Copy button */}
                    <button
                        id={`copy-btn-${code.code}`}
                        onClick={() => onCopy(code.code)}
                        className={`flex-shrink-0 p-2 rounded-lg border transition-all duration-200 ${copied === code.code
                            ? 'bg-green-50 border-green-300 text-green-600'
                            : 'border-gray-200 text-gray-400 hover:border-gray-300 hover:text-gray-600'
                            }`}
                        title="Copy code"
                    >
                        {copied === code.code ? <CheckIcon /> : <CopyIcon />}
                    </button>
                </div>

                {/* Footer */}
                <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {code.icdEquivalent && (
                            <a
                                href={`https://icd.who.int/browse/2025-01/mms/en#${code.icdEquivalent}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                            >
                                <ExternalLinkIcon />
                                <span>ICD-11: {code.icdEquivalent}</span>
                            </a>
                        )}
                    </div>
                    {(code.symptoms && code.symptoms.length > 0) && (
                        <button
                            onClick={() => setExpanded(!expanded)}
                            className="text-xs font-medium text-primary hover:text-primary-hover transition-colors"
                        >
                            {expanded ? 'Less ▲' : 'Symptoms ▼'}
                        </button>
                    )}
                </div>

                {/* Symptoms */}
                {expanded && code.symptoms && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Common Symptoms</p>
                        <div className="flex flex-wrap gap-1.5">
                            {code.symptoms.map(s => (
                                <span key={s} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{s}</span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// ─── StatsCard ────────────────────────────────────────────────────────────────
const StatsCard: React.FC<{ system: AyushSystem; count: number; onClick: () => void; active: boolean }> = ({ system, count, onClick, active }) => {
    const colors = SYSTEM_COLORS[system];
    return (
        <button
            onClick={onClick}
            className={`flex-1 min-w-[120px] rounded-xl p-3 text-left border-2 transition-all duration-200 ${active
                ? `${colors.bg} ${colors.border} shadow-sm`
                : 'bg-gray-50 border-transparent hover:border-gray-200'
                }`}
        >
            <p className={`text-xl font-bold ${active ? colors.text : 'text-gray-700'}`}>{count}</p>
            <p className="text-xs text-gray-500 mt-0.5 leading-snug">{system}</p>
        </button>
    );
};

// ─── ICD11Panel ─────────────────────────────────────────────────────────────
const ICD11Panel: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [iframeLoaded, setIframeLoaded] = useState(false);

    const icdSearchUrl = searchTerm.trim()
        ? `https://icd.who.int/browse/2025-01/mms/en#${encodeURIComponent(searchTerm.trim())}`
        : 'https://icd.who.int/browse/2025-01/mms/en';

    const quickLinks = [
        { label: 'Infectious Diseases', code: 'Chapter 01', url: 'https://icd.who.int/browse/2025-01/mms/en#1435254666' },
        { label: 'Neoplasms', code: 'Chapter 02', url: 'https://icd.who.int/browse/2025-01/mms/en#1630407678' },
        { label: 'Blood Disorders', code: 'Chapter 03', url: 'https://icd.who.int/browse/2025-01/mms/en#1766440644' },
        { label: 'Endocrine/Metabolic', code: 'Chapter 05', url: 'https://icd.who.int/browse/2025-01/mms/en#30659757' },
        { label: 'Mental Disorders', code: 'Chapter 06', url: 'https://icd.who.int/browse/2025-01/mms/en#334423054' },
        { label: 'Digestive System', code: 'Chapter 13', url: 'https://icd.who.int/browse/2025-01/mms/en#1296093776' },
        { label: 'Musculoskeletal', code: 'Chapter 15', url: 'https://icd.who.int/browse/2025-01/mms/en#1421026938' },
        { label: 'Traditional Medicine TM2', code: 'Chapter 26', url: 'https://icd.who.int/browse/2025-01/mms/en#2045648998' },
    ];

    return (
        <div className="space-y-6">
            {/* Header Banner */}
            <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white">
                <div className="absolute top-0 right-0 opacity-10">
                    <svg width="200" height="200" viewBox="0 0 200 200" fill="white">
                        <circle cx="150" cy="50" r="100" />
                    </svg>
                </div>
                <div className="relative flex items-center gap-4">
                    <div className="bg-white/20 p-3 rounded-xl">
                        <ICD11Icon />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold">WHO ICD-11 Browser</h2>
                        <p className="text-blue-100 text-sm mt-0.5">
                            International Classification of Diseases, 11th Revision (2025)
                        </p>
                    </div>
                </div>
                <p className="relative mt-4 text-sm text-blue-100 leading-relaxed">
                    Browse the complete ICD-11 hierarchy including the new <strong>TM2 module</strong> — Traditional Medicine chapter integrating AYUSH morbidity codes into the global classification system.
                </p>
            </div>

            {/* Quick Chapter Links */}
            <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Quick Chapter Access</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {quickLinks.map(link => (
                        <a
                            key={link.code}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-2 p-3 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 hover:shadow-sm transition-all duration-200 group"
                        >
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-blue-600">{link.code}</p>
                                <p className="text-xs text-gray-600 truncate leading-snug mt-0.5">{link.label}</p>
                            </div>
                            <span className="flex-shrink-0 text-gray-300 group-hover:text-blue-400 transition-colors">
                                <ExternalLinkIcon />
                            </span>
                        </a>
                    ))}
                </div>
            </div>

            {/* Info box */}
            <div className="flex gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <span className="flex-shrink-0 text-amber-600 mt-0.5"><InfoIcon /></span>
                <div>
                    <p className="text-sm font-semibold text-amber-800 mb-0.5">AYUSH Integration in ICD-11</p>
                    <p className="text-xs text-amber-700 leading-relaxed">
                        The Ministry of AYUSH collaborated with WHO to incorporate Indian traditional medicine morbidity codes into ICD-11 under the new <strong>Chapter 26 (TM2 module)</strong>. This enables global standardisation of Ayurveda, Siddha, and Unani diagnostic terminologies. Access the ICD-11 browser directly to explore these codes.
                    </p>
                </div>
            </div>

            {/* External ICD-11 browser link */}
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <BookIcon />
                        <span className="font-semibold text-gray-800">Open ICD-11 Browser</span>
                    </div>
                    <a
                        href="https://icd.who.int/browse/2025-01/mms/en"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
                    >
                        <ExternalLinkIcon />
                        Open in New Tab
                    </a>
                </div>
                <div className="p-6 text-center">
                    <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ICD11Icon />
                    </div>
                    <h3 className="font-semibold text-gray-800 mb-2">WHO ICD-11 Classification Browser</h3>
                    <p className="text-sm text-gray-500 mb-4 max-w-md mx-auto">
                        Access the full ICD-11 browser on WHO's official platform. Search for specific diseases, browse the complete classification hierarchy, and explore the TM2 Traditional Medicine module with AYUSH codes.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3">
                        <a
                            href="https://icd.who.int/browse/2025-01/mms/en"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
                        >
                            <ExternalLinkIcon />
                            Browse ICD-11
                        </a>
                        <a
                            href="https://icd.who.int/browse/2025-01/mms/en#2045648998"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors"
                        >
                            <AyushIcon />
                            Explore TM2 Module
                        </a>
                        <a
                            href="https://icd.who.int/icdapi"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-lg transition-colors"
                        >
                            ICD API Docs
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ─── Main Page ───────────────────────────────────────────────────────────────
const MedicalCodesPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<ActiveTab>('ayush');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSystem, setSelectedSystem] = useState<AyushSystem | 'All'>('All');
    const [selectedCategory, setSelectedCategory] = useState('All Categories');
    const [copiedCode, setCopiedCode] = useState('');

    const handleCopy = useCallback((code: string) => {
        navigator.clipboard.writeText(code).catch(() => {
            /* fallback */
            const el = document.createElement('textarea');
            el.value = code;
            document.body.appendChild(el);
            el.select();
            document.execCommand('copy');
            document.body.removeChild(el);
        });
        setCopiedCode(code);
        setTimeout(() => setCopiedCode(''), 2000);
    }, []);

    const filteredCodes = useMemo(() => {
        return AYUSH_CODES.filter(c => {
            const matchSystem = selectedSystem === 'All' || c.system === selectedSystem;
            const matchCategory = selectedCategory === 'All Categories' || c.category === selectedCategory;
            const q = searchQuery.toLowerCase();
            const matchSearch = !q || (
                c.name.toLowerCase().includes(q) ||
                c.code.toLowerCase().includes(q) ||
                c.description.toLowerCase().includes(q) ||
                c.category.toLowerCase().includes(q) ||
                (c.icdEquivalent?.toLowerCase().includes(q) ?? false) ||
                (c.symptoms?.some(s => s.toLowerCase().includes(q)) ?? false)
            );
            return matchSystem && matchCategory && matchSearch;
        });
    }, [searchQuery, selectedSystem, selectedCategory]);

    const systemCounts = useMemo(() => {
        const counts: Record<string, number> = {};
        AYUSH_SYSTEMS.forEach(sys => {
            counts[sys] = AYUSH_CODES.filter(c => c.system === sys).length;
        });
        return counts;
    }, []);

    const clearFilters = () => {
        setSearchQuery('');
        setSelectedSystem('All');
        setSelectedCategory('All Categories');
    };

    const hasActiveFilters = searchQuery || selectedSystem !== 'All' || selectedCategory !== 'All Categories';

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">

            {/* ─── Page Header ─── */}
            <div className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-green-700 to-teal-800 rounded-2xl p-8 text-white shadow-lg">
                {/* Decorative circles */}
                <div className="absolute -top-8 -right-8 w-48 h-48 bg-white/10 rounded-full" />
                <div className="absolute -bottom-12 -left-4 w-36 h-36 bg-white/5 rounded-full" />

                <div className="relative">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-sm">
                            <AyushIcon />
                        </div>
                        <div>
                            <h1 className="text-2xl font-extrabold tracking-tight">Medical Code Integration</h1>
                            <p className="text-green-100 text-sm">ICD-11 &amp; AYUSH NAMASTE Code Browser</p>
                        </div>
                    </div>
                    <p className="text-green-50 text-sm leading-relaxed max-w-2xl">
                        Browse and integrate <strong>WHO ICD-11</strong> global disease classification codes alongside <strong>AYUSH NAMASTE</strong> traditional Indian medicine codes (Ayurveda, Siddha, Unani, Homeopathy &amp; Yoga) into your health credentials.
                    </p>

                    {/* Summary stats */}
                    <div className="mt-5 grid grid-cols-3 gap-4 max-w-sm">
                        <div className="text-center">
                            <p className="text-2xl font-bold">{AYUSH_CODES.length}</p>
                            <p className="text-xs text-green-200">NAMASTE Codes</p>
                        </div>
                        <div className="text-center border-x border-white/20">
                            <p className="text-2xl font-bold">5</p>
                            <p className="text-xs text-green-200">AYUSH Systems</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold">ICD-11</p>
                            <p className="text-xs text-green-200">WHO 2025</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── Tab Switcher ─── */}
            <div className="flex gap-2 bg-gray-100 p-1 rounded-xl w-fit">
                <button
                    id="tab-ayush-namaste"
                    onClick={() => setActiveTab('ayush')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === 'ayush'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                        }`}
                >
                    <AyushIcon />
                    AYUSH NAMASTE Codes
                </button>
                <button
                    id="tab-icd11"
                    onClick={() => setActiveTab('icd11')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === 'icd11'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                        }`}
                >
                    <ICD11Icon />
                    WHO ICD-11 Browser
                </button>
            </div>

            {/* ─── AYUSH Tab ─── */}
            {activeTab === 'ayush' && (
                <div className="space-y-6">

                    {/* System Stats Row */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Filter by System</h3>
                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={() => setSelectedSystem('All')}
                                className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all duration-200 ${selectedSystem === 'All'
                                    ? 'bg-gray-900 text-white border-gray-900'
                                    : 'bg-gray-50 text-gray-600 border-transparent hover:border-gray-300'
                                    }`}
                            >
                                All Systems ({AYUSH_CODES.length})
                            </button>
                            {AYUSH_SYSTEMS.map(sys => {
                                const colors = SYSTEM_COLORS[sys];
                                const isActive = selectedSystem === sys;
                                return (
                                    <button
                                        key={sys}
                                        onClick={() => setSelectedSystem(sys)}
                                        className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all duration-200 ${isActive
                                            ? `${colors.bg} ${colors.text} ${colors.border}`
                                            : 'bg-gray-50 text-gray-600 border-transparent hover:border-gray-300'
                                            }`}
                                    >
                                        {sys} ({systemCounts[sys]})
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Search & Category Filter */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        {/* Search */}
                        <div className="relative flex-1">
                            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
                                <SearchIcon />
                            </div>
                            <input
                                id="ayush-search-input"
                                type="text"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                placeholder="Search by name, code, symptom, or ICD-11 code..."
                                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                                >
                                    <CloseIcon />
                                </button>
                            )}
                        </div>

                        {/* Category Filter */}
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                                <FilterIcon />
                            </div>
                            <select
                                id="ayush-category-filter"
                                value={selectedCategory}
                                onChange={e => setSelectedCategory(e.target.value)}
                                className="pl-10 pr-8 py-3 bg-white border border-gray-200 rounded-xl text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all min-w-[200px]"
                            >
                                {AYUSH_CATEGORIES.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Active filters indicator */}
                    {hasActiveFilters && (
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-gray-500">
                                Showing <strong className="text-gray-900">{filteredCodes.length}</strong> of {AYUSH_CODES.length} codes
                            </span>
                            <button
                                onClick={clearFilters}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-full transition-colors"
                            >
                                <CloseIcon />
                                Clear filters
                            </button>
                        </div>
                    )}

                    {/* Code Grid */}
                    {filteredCodes.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {filteredCodes.map(code => (
                                <CodeCard
                                    key={code.code}
                                    code={code}
                                    onCopy={handleCopy}
                                    copied={copiedCode}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                                <SearchIcon />
                            </div>
                            <h3 className="font-semibold text-gray-700 mb-1">No codes found</h3>
                            <p className="text-sm text-gray-400">Try adjusting your search or filters.</p>
                            <button onClick={clearFilters} className="mt-4 text-sm text-primary hover:underline">
                                Clear all filters
                            </button>
                        </div>
                    )}

                    {/* NAMASTE Portal Link */}
                    <div className="bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="flex-1">
                            <h3 className="font-bold text-emerald-800 mb-1">NAMASTE Portal — Ministry of AYUSH</h3>
                            <p className="text-sm text-emerald-700">
                                Access the complete official AYUSH morbidity terminologies on the National AYUSH Morbidity and Standardized Terminologies Electronic Portal.
                            </p>
                        </div>
                        <a
                            href="https://namaste.ayush.gov.in/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-colors whitespace-nowrap"
                        >
                            <ExternalLinkIcon />
                            Visit NAMASTE Portal
                        </a>
                    </div>
                </div>
            )}

            {/* ─── ICD-11 Tab ─── */}
            {activeTab === 'icd11' && <ICD11Panel />}
        </div>
    );
};

export default MedicalCodesPage;
