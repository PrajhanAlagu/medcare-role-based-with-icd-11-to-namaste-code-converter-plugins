import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedDomainConceptsWidget from '../components/RelatedDomainConceptsWidget';

import { API_BASE as _API_BASE } from '../utils/apiBase';
const API = _API_BASE;

const ICON_MAP: Record<string, string> = {
  cloud: '☁️', shield: '🛡️', phone: '📱', dna: '🧬', scan: '🔬',
  flask: '💊', brain: '🧠', ambulance: '🚑', globe: '🌍', baby: '👶',
  elder: '👴', robot: '🤖',
};

const COLOR_GRADIENT: Record<string, { from: string; to: string; bg: string; badge: string }> = {
  'from-sky-500 to-blue-600':      { from: '#0ea5e9', to: '#2563eb', bg: '#f0f9ff', badge: '#0ea5e9' },
  'from-red-500 to-rose-600':      { from: '#ef4444', to: '#e11d48', bg: '#fff1f2', badge: '#ef4444' },
  'from-emerald-500 to-teal-600':  { from: '#10b981', to: '#0d9488', bg: '#f0fdf4', badge: '#10b981' },
  'from-purple-500 to-violet-600': { from: '#a855f7', to: '#7c3aed', bg: '#faf5ff', badge: '#a855f7' },
  'from-amber-500 to-orange-600':  { from: '#f59e0b', to: '#ea580c', bg: '#fffbeb', badge: '#f59e0b' },
  'from-indigo-500 to-blue-700':   { from: '#6366f1', to: '#1d4ed8', bg: '#eef2ff', badge: '#6366f1' },
  'from-pink-500 to-rose-500':     { from: '#ec4899', to: '#f43f5e', bg: '#fdf2f8', badge: '#ec4899' },
  'from-red-600 to-orange-500':    { from: '#dc2626', to: '#f97316', bg: '#fff7ed', badge: '#dc2626' },
  'from-green-500 to-lime-600':    { from: '#22c55e', to: '#65a30d', bg: '#f7fee7', badge: '#22c55e' },
  'from-yellow-400 to-orange-400': { from: '#facc15', to: '#fb923c', bg: '#fefce8', badge: '#facc15' },
  'from-slate-500 to-gray-600':    { from: '#64748b', to: '#4b5563', bg: '#f8fafc', badge: '#64748b' },
  'from-cyan-500 to-teal-500':     { from: '#06b6d4', to: '#14b8a6', bg: '#ecfeff', badge: '#06b6d4' },
};

interface Domain {
  id: string; icon: string; title: string; color: string;
  desc: string; tags: string[]; icdCodes: string[]; careers: string[];
}

const DomainCard: React.FC<{ domain: Domain; expanded: boolean; onToggle: () => void }> = ({ domain, expanded, onToggle }) => {
  const colors = COLOR_GRADIENT[domain.color] || { from: '#6366f1', to: '#7c3aed', bg: '#faf5ff', badge: '#6366f1' };
  const icon = ICON_MAP[domain.icon] || '🏥';

  return (
    <div
      onClick={onToggle}
      className="group cursor-pointer rounded-2xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
      style={{ background: expanded ? colors.bg : '#fff' }}>
      {/* Card header */}
      <div className="p-5" style={{ background: expanded ? `linear-gradient(135deg, ${colors.from}18, ${colors.to}10)` : 'white' }}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${colors.from}, ${colors.to})` }}>
              {icon}
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-sm leading-tight">{domain.title}</h3>
              <div className="flex flex-wrap gap-1 mt-1.5">
                {domain.tags.slice(0, 3).map(t => (
                  <span key={t} className="px-2 py-0.5 rounded-full text-[10px] font-semibold text-white"
                    style={{ background: colors.badge }}>{t}</span>
                ))}
                {domain.tags.length > 3 && <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-500">+{domain.tags.length - 3}</span>}
              </div>
            </div>
          </div>
          <span className={`text-gray-400 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}>▾</span>
        </div>
        <p className="text-xs text-gray-500 mt-3 leading-relaxed">{domain.desc}</p>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="px-5 pb-5 space-y-4">
          <hr className="border-gray-100" />

          {domain.tags.length > 3 && (
            <div>
              <p className="text-xs font-bold text-gray-600 mb-2">🔧 All Technologies & Standards</p>
              <div className="flex flex-wrap gap-1.5">
                {domain.tags.map(t => (
                  <span key={t} className="px-2.5 py-1 rounded-full text-xs font-semibold text-white"
                    style={{ background: colors.badge }}>{t}</span>
                ))}
              </div>
            </div>
          )}

          {domain.icdCodes.length > 0 && (
            <div>
              <p className="text-xs font-bold text-gray-600 mb-2">🏷️ Related ICD-11 Codes</p>
              <div className="flex flex-wrap gap-2">
                {domain.icdCodes.map(code => (
                  <a key={code} href={`https://icd.who.int/browse/2024-01/mms/en#${code}`} target="_blank" rel="noreferrer"
                    onClick={e => e.stopPropagation()}
                    className="px-3 py-1 rounded-lg text-xs font-mono font-bold border bg-white hover:shadow-sm transition-all"
                    style={{ borderColor: colors.from, color: colors.from }}>
                    {code}
                  </a>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-bold text-gray-600 mb-2">💼 Career Paths</p>
            <ul className="space-y-1.5">
              {domain.careers.map(c => (
                <li key={c} className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: colors.badge }} />
                  {c}
                </li>
              ))}
            </ul>
          </div>

          <Link to="/dashboard/doctor" onClick={e => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white transition-all hover:opacity-90"
            style={{ background: `linear-gradient(135deg, ${colors.from}, ${colors.to})` }}>
            Explore domain resources →
          </Link>
        </div>
      )}
    </div>
  );
};

const MedicalDomainsPage: React.FC = () => {
  const [domains, setDomains] = useState<Domain[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeTag, setActiveTag] = useState<string | null>(null);

  useEffect(() => {
    fetch(API + '/api/medical-domains')
      .then(r => r.json())
      .then(d => { setDomains(d.domains || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = domains.filter(d => {
    const q = search.toLowerCase();
    const matchSearch = !q || d.title.toLowerCase().includes(q) || d.desc.toLowerCase().includes(q) || d.tags.some(t => t.toLowerCase().includes(q));
    const matchTag = !activeTag || d.tags.some(t => t.toLowerCase().includes(activeTag.toLowerCase()));
    return matchSearch && matchTag;
  });

  const allTags = Array.from(new Set(domains.flatMap(d => d.tags))).slice(0, 20);

  return (
    <div className="min-h-full pb-12">
      {/* Hero */}
      <div className="rounded-3xl overflow-hidden mb-8" style={{ background: 'linear-gradient(135deg, #7c3aed, #0ea5e9)' }}>
        <div className="px-8 py-10 text-white">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-4xl">🏥</span>
            <div>
              <h1 className="text-3xl font-extrabold">Medical Industry Domains Hub</h1>
              <p className="text-white/70 text-sm mt-1">12 specialized domains across cloud, cybersecurity, genomics, AI, and more</p>
            </div>
          </div>
          {/* Search */}
          <div className="relative mt-4 max-w-lg">
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search domains, technologies, careers…"
              className="w-full px-5 py-3 rounded-2xl bg-white/20 backdrop-blur-sm text-white placeholder-white/60 border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 text-sm" />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50">🔍</span>
          </div>
        </div>
      </div>

      {/* Personalized Concepts Widget for Logged-In User */}
      <RelatedDomainConceptsWidget className="mb-8" />

      {/* Tag Filter Bar */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setActiveTag(null)}
          className={`px-3 py-1.5 rounded-full text-xs font-bold border-2 transition-all ${!activeTag ? 'border-violet-500 bg-violet-500 text-white' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
          All Domains
        </button>
        {allTags.map(tag => (
          <button key={tag} onClick={() => setActiveTag(activeTag === tag ? null : tag)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border-2 transition-all ${activeTag === tag ? 'border-violet-500 bg-violet-500 text-white' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
            {tag}
          </button>
        ))}
      </div>

      {/* Results count */}
      <p className="text-sm text-gray-400 mb-4">{filtered.length} of {domains.length} domains shown</p>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-gray-100 p-5 animate-pulse">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-2xl bg-gray-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-100 rounded-lg w-3/4" />
                  <div className="h-3 bg-gray-100 rounded-lg w-1/2" />
                </div>
              </div>
              <div className="h-3 bg-gray-100 rounded-lg w-full mb-2" />
              <div className="h-3 bg-gray-100 rounded-lg w-4/5" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <span className="text-5xl mb-4 block">🔍</span>
          <p className="text-gray-500 text-lg font-semibold">No domains found for "{search}"</p>
          <button onClick={() => { setSearch(''); setActiveTag(null); }} className="mt-4 text-violet-600 hover:underline text-sm">Clear filters</button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(domain => (
            <DomainCard key={domain.id} domain={domain}
              expanded={expandedId === domain.id}
              onToggle={() => setExpandedId(expandedId === domain.id ? null : domain.id)} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MedicalDomainsPage;
