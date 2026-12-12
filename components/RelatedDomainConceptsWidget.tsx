import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

import { API_BASE as _API_BASE } from '../utils/apiBase';
const API = _API_BASE + '/api';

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

export interface MatchedDomain {
  id: string;
  icon: string;
  title: string;
  color: string;
  desc: string;
  tags: string[];
  icdCodes: string[];
  careers: string[];
}

export interface DomainConceptData {
  userId: string;
  userType: string;
  specialization: string | null;
  domainFocus: string | null;
  matchedDomains: MatchedDomain[];
  relatedConcepts: string[];
  relatedIcdCodes: string[];
  careerPaths: string[];
  allDomains: Array<{ id: string; title: string; icon: string; color: string; desc?: string; tags?: string[] }>;
}

export interface RelatedDomainConceptsWidgetProps {
  compact?: boolean;
  className?: string;
}

const RelatedDomainConceptsWidget: React.FC<RelatedDomainConceptsWidgetProps> = ({ compact = false, className = '' }) => {
  const [data, setData] = useState<DomainConceptData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDomainIds, setSelectedDomainIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'concepts' | 'icd' | 'careers'>('concepts');

  const token = localStorage.getItem('skillstack_token');

  const fetchConcepts = async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`${API}/user/related-domain-concepts`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json: DomainConceptData = await res.json();
        setData(json);
        if (json.domainFocus) {
          setSelectedDomainIds(json.domainFocus.split(',').map(s => s.trim().toLowerCase()));
        } else {
          setSelectedDomainIds(json.matchedDomains.map(d => d.id));
        }
      }
    } catch (err) {
      console.error('Failed to load related domain concepts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConcepts();
  }, [token]);

  const handleSavePreferences = async () => {
    if (!token) return;
    setSaving(true);
    try {
      const res = await fetch(`${API}/user/domain-focus`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ domainFocus: selectedDomainIds.join(',') }),
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchConcepts();
      }
    } catch (err) {
      console.error('Failed to update domain focus:', err);
    } finally {
      setSaving(false);
    }
  };

  const toggleDomainSelection = (id: string) => {
    if (selectedDomainIds.includes(id)) {
      setSelectedDomainIds(selectedDomainIds.filter(d => d !== id));
    } else {
      setSelectedDomainIds([...selectedDomainIds, id]);
    }
  };

  if (loading) {
    return (
      <div className={`p-6 rounded-3xl bg-white border border-gray-100 shadow-sm animate-pulse ${className}`}>
        <div className="h-6 bg-gray-100 rounded-lg w-1/3 mb-4" />
        <div className="h-4 bg-gray-100 rounded-lg w-2/3 mb-6" />
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="h-28 bg-gray-50 rounded-2xl" />
          <div className="h-28 bg-gray-50 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className={`rounded-3xl bg-white border border-violet-100/80 shadow-xl shadow-violet-900/5 p-6 relative overflow-hidden transition-all hover:shadow-2xl ${className}`}>
      {/* Background ambient glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-violet-500/10 via-sky-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center text-2xl shadow-lg shadow-violet-500/30 flex-shrink-0">
            🏥
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-gray-900 leading-snug">
                Related Concepts from Medical Domains Hub
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-violet-100 text-violet-700">
                {data.userType}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Personalized technical standards, ICD-11 mappings, &amp; skills based on your profile
              {data.specialization ? ` (${data.specialization})` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-violet-50 text-violet-700 border border-violet-200 hover:bg-violet-100 transition-all flex items-center gap-1.5"
          >
            <span>⚙️</span> Customize Domains ({data.matchedDomains.length})
          </button>
          <Link
            to="/medical-domains"
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 shadow-md shadow-violet-600/30 transition-all flex items-center gap-1"
          >
            Hub Navigator &rarr;
          </Link>
        </div>
      </div>

      {/* Matched Domain Cards Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mb-6 relative z-10">
        {data.matchedDomains.map(domain => {
          const colors = COLOR_GRADIENT[domain.color] || { from: '#6366f1', to: '#7c3aed', bg: '#faf5ff', badge: '#6366f1' };
          const icon = ICON_MAP[domain.icon] || '🏥';

          return (
            <div
              key={domain.id}
              className="p-4 rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg flex flex-col justify-between"
              style={{
                background: `linear-gradient(135deg, ${colors.bg}, #ffffff)`,
                borderColor: `${colors.from}30`,
              }}
            >
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 text-white shadow-sm"
                    style={{ background: `linear-gradient(135deg, ${colors.from}, ${colors.to})` }}
                  >
                    {icon}
                  </div>
                  <h4 className="font-bold text-xs text-gray-900 leading-tight">{domain.title}</h4>
                </div>
                <p className="text-[11px] text-gray-500 line-clamp-2 mb-3 leading-relaxed">{domain.desc}</p>
              </div>

              {/* Tags summary */}
              <div className="flex flex-wrap gap-1 mt-auto">
                {domain.tags.slice(0, 3).map(t => (
                  <span
                    key={t}
                    className="px-2 py-0.5 rounded-full text-[10px] font-semibold text-white shadow-2xs"
                    style={{ background: colors.badge }}
                  >
                    {t}
                  </span>
                ))}
                {domain.tags.length > 3 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-500">
                    +{domain.tags.length - 3}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabs for Concepts, ICD Codes, and Career Paths */}
      <div className="border-t border-gray-100 pt-5 relative z-10">
        <div className="flex items-center gap-2 mb-4 border-b border-gray-100 pb-2">
          <button
            onClick={() => setActiveTab('concepts')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'concepts'
                ? 'bg-violet-600 text-white shadow-md shadow-violet-600/30'
                : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            ⚡ Related Concepts &amp; Standards ({data.relatedConcepts.length})
          </button>
          <button
            onClick={() => setActiveTab('icd')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'icd'
                ? 'bg-violet-600 text-white shadow-md shadow-violet-600/30'
                : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            🏷️ Related ICD-11 Codes ({data.relatedIcdCodes.length})
          </button>
          <button
            onClick={() => setActiveTab('careers')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'careers'
                ? 'bg-violet-600 text-white shadow-md shadow-violet-600/30'
                : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            💼 Career Paths &amp; Skills ({data.careerPaths.length})
          </button>
        </div>

        {/* Tab content */}
        {activeTab === 'concepts' && (
          <div>
            <div className="flex flex-wrap gap-2">
              {data.relatedConcepts.map(concept => (
                <span
                  key={concept}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold border border-violet-200/80 bg-violet-50/50 text-violet-800 hover:bg-violet-100 transition-all hover:scale-105 cursor-default flex items-center gap-1.5 shadow-2xs"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                  {concept}
                </span>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'icd' && (
          <div>
            {data.relatedIcdCodes.length === 0 ? (
              <p className="text-xs text-gray-400 italic">No direct ICD-11 code mappings for selected domains.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {data.relatedIcdCodes.map(code => (
                  <a
                    key={code}
                    href={`https://icd.who.int/browse/2024-01/mms/en#${code}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 rounded-xl text-xs font-mono font-extrabold border border-sky-300 bg-sky-50 text-sky-700 hover:bg-sky-100 hover:border-sky-400 transition-all shadow-2xs flex items-center gap-1.5"
                  >
                    <span>🌐 ICD-11:</span>
                    <span>{code}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'careers' && (
          <div>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {data.careerPaths.map(career => (
                <li
                  key={career}
                  className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center gap-2 text-xs font-semibold text-gray-700 hover:border-violet-200 transition-all"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  {career}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Modal: Customize Domain Preferences */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-hidden shadow-2xl flex flex-col border border-gray-100">
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-r from-violet-600 to-indigo-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">⚙️</span>
                <div>
                  <h3 className="text-xl font-extrabold">Customize Your Medical Domains</h3>
                  <p className="text-xs text-white/80 mt-0.5">
                    Select domains from the Medical Domains Hub Navigator to personalize your dashboard concepts
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center font-bold text-sm transition-all"
              >
                ✕
              </button>
            </div>

            {/* Modal Body: Grid of all 12 domains */}
            <div className="p-6 overflow-y-auto space-y-3 flex-1">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Available Specialized Domains ({data.allDomains.length})
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                {data.allDomains.map(domain => {
                  const isChecked = selectedDomainIds.includes(domain.id);
                  const icon = ICON_MAP[domain.icon] || '🏥';

                  return (
                    <div
                      key={domain.id}
                      onClick={() => toggleDomainSelection(domain.id)}
                      className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                        isChecked
                          ? 'border-violet-500 bg-violet-50/60 shadow-sm'
                          : 'border-gray-100 bg-white hover:border-gray-200'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}} // handled by parent div onClick
                        className="mt-1 rounded text-violet-600 focus:ring-violet-500 w-4 h-4 cursor-pointer"
                      />
                      <div>
                        <div className="flex items-center gap-1.5 font-bold text-xs text-gray-900">
                          <span>{icon}</span>
                          <span>{domain.title}</span>
                        </div>
                        {domain.desc && <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">{domain.desc}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePreferences}
                disabled={saving}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 shadow-md shadow-violet-600/30 transition-all disabled:opacity-50"
              >
                {saving ? 'Saving Preferences...' : 'Save Preferences'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RelatedDomainConceptsWidget;
