import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { LearnerProfile, Credential } from '../types';
import { toSkillSet } from '../constants/skillTaxonomy';
import StatCard from '../components/StatCard';
import SuggestionBox from '../components/SuggestionBox';
import CleanCharts from '../components/CleanCharts';
import { Link } from 'react-router-dom';
import Lottie from 'lottie-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import CertificateModal from '../components/CertificateModal';
import RelatedDomainConceptsWidget from '../components/RelatedDomainConceptsWidget';
import suggestionAnimation from '../assets/Manager.json';

const AwardIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="7" />
    <polyline points="8.21 13.89 7 23 12 17 17 23 15.79 13.88" />
  </svg>
);
const TargetIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);
const TrendingIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const LearnerDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [learner, setLearner] = useState<LearnerProfile | null>(null);
  const [addedCredentials, setAddedCredentials] = useState<Credential[]>([]);
  const [assessments, setAssessments] = useState<Array<{ id: string; certificateTitle: string; scorePct: number; dateISO: string }>>([]);
  const [skillScores, setSkillScores] = useState<Array<{ id: string; skill: string; scorePct: number; dateISO: string }>>([]);
  const [selectedCertificate, setSelectedCertificate] = useState<Credential | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setLearner(user as LearnerProfile);
    }
  }, [user]);

  // Load persisted mock data
  useEffect(() => {
    try {
      const acRaw = localStorage.getItem('addedCredentials');
      const ac: Credential[] = acRaw ? JSON.parse(acRaw) : [];
      setAddedCredentials(ac);
    } catch {}
    try {
      const asRaw = localStorage.getItem('mockAssessments');
      const as = asRaw ? JSON.parse(asRaw) : [];
      // newest first
      as.sort((a: any, b: any) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime());
      setAssessments(as);
    } catch {}
    try {
      const ssRaw = localStorage.getItem('skillScores');
      const ss = ssRaw ? JSON.parse(ssRaw) : [];
      ss.sort((a: any, b: any) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime());
      setSkillScores(ss);
    } catch {}
  }, []);

  // If no recent per-skill scores exist, seed mock scores for each visible skill (demo mode)
  useEffect(() => {
    if (!learner) return;
    if (skillScores.length > 0) return;
    try {
      const seeded: Array<{ id: string; skill: string; scorePct: number; dateISO: string }> = [];
      learner.categories.forEach(cat => {
        cat.skills.forEach(skill => {
          // deterministic but varied demo scores by skill name hash
          const base = Array.from(skill.name).reduce<number>((s, ch) => s + (ch as string).charCodeAt(0), 0);
          const pct = 60 + (base % 41); // 60-100
          seeded.push({
            id: `seed_${skill.id}`,
            skill: skill.name,
            scorePct: Math.min(100, pct),
            dateISO: new Date().toISOString(),
          });
        });
      });
      localStorage.setItem('skillScores', JSON.stringify(seeded));
      setSkillScores(seeded);
    } catch {}
  }, [learner, skillScores.length]);

  if (!learner) {
    return <div>Loading...</div>;
  }

  const totalCerts = learner.categories.reduce((sum, cat) =>
    sum + cat.skills.reduce((s, skill) => s + skill.certificates.length, 0), 0
  );

  // Credentials to display = normalized credentials + any added mock credentials
  const displayedCredentials: Credential[] = [
    ...(learner?.credentials || []),
    ...addedCredentials,
  ];

  // Helpers to show latest per-skill score
  const getLatestSkillScore = (skillName: string): number | undefined => {
    const entry = skillScores.find(s => s.skill === skillName);
    return entry?.scorePct;
  };
  const scoreBadgeClass = (pct: number) => pct >= 80 ? 'bg-green-100 text-green-700 border-green-200' : pct >= 50 ? 'bg-yellow-100 text-yellow-700 border-yellow-200' : 'bg-red-100 text-red-700 border-red-200';

  // Relevance scoring between a gap (recommendation) and a specific skill card
  const gapRelevance = (gapSkill: string, skillName: string, skillDesc: string): number => {
    const tags = toSkillSet(gapSkill).map(t => t.toLowerCase());
    const text = `${skillName} ${skillDesc}`.toLowerCase();
    const skillNameLower = skillName.toLowerCase();
    let score = 0;
    // tag overlap
    tags.forEach(tag => { if (text.includes(tag)) score += 2; });
    // keyword nudges
    if (/python/.test(text) && /python/.test(gapSkill.toLowerCase())) score += 3;
    if (/sql|database|query/.test(text) && /sql/.test(gapSkill.toLowerCase())) score += 3;
    if (/statistics|statistical|model/.test(text) && /statistics|model/.test(gapSkill.toLowerCase())) score += 1;
    if (/data analysis|analysis|analytics/.test(text) && /analysis|analytics/.test(gapSkill.toLowerCase())) score += 1;
    // category-based boosts for common pairings
    if (skillNameLower.includes('skill gap')) {
      if (/python/.test(gapSkill.toLowerCase())) score += 2;
      if (/sql/.test(gapSkill.toLowerCase())) score += 2;
    }
    if (skillNameLower.includes('programming')) {
      if (/python/.test(gapSkill.toLowerCase())) score += 2;
    }
    return score;
  };

  // Given a skill, return a short list of tags to focus on to reach 100%, sized by recent score band
  const getCompletionTips = (skillName: string): string[] => {
    const tags = toSkillSet(skillName);
    const score = getLatestSkillScore(skillName) ?? 0;
    // number of tips needed increases as score is lower
    const n = score >= 90 ? 2 : score >= 75 ? 3 : 4;
    return tags.slice(0, Math.max(1, Math.min(n, tags.length)));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-2xl mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <h1 className="text-4xl font-semibold text-gray-800 mb-4">
            Welcome back, {learner.name}
          </h1>
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-gray-100 rounded-full">
            <span className="text-gray-600">Target Role:</span>
            <span className="font-semibold text-gray-800">{learner.target_role}</span>
          </div>
        </div>

        <div className="flex justify-center mb-12">
          <Lottie animationData={suggestionAnimation} loop autoplay style={{ width: 300, height: 300 }} />
        </div>

        <SuggestionBox learner={learner} />

        {/* Clean Analytics Charts */}
        <CleanCharts learner={learner} skillScores={skillScores} assessments={assessments} />

        {/* Modern Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition-all duration-200 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Total Certificates</p>
                <p className="text-3xl font-semibold text-gray-800">{totalCerts}</p>
                <p className="text-xs text-gray-400 mt-1">Verified achievements</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-xl group-hover:bg-gray-200 transition-colors">
                <AwardIcon />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition-all duration-200 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Current NSQF Avg</p>
                <p className="text-3xl font-semibold text-gray-800">{learner.average_nsqf.toFixed(1)}</p>
                <p className="text-xs text-gray-400 mt-1">Current level</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-xl group-hover:bg-gray-200 transition-colors">
                <TrendingIcon />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition-all duration-200 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Target NSQF</p>
                <p className="text-3xl font-semibold text-gray-800">{learner.target_nsqf}</p>
                <p className="text-xs text-gray-400 mt-1">Professional goal</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-xl group-hover:bg-gray-200 transition-colors">
                <TargetIcon />
              </div>
            </div>
          </div>
        </div>

        {/* Personalized Domain Concepts Widget */}
        <RelatedDomainConceptsWidget className="mb-6" />

        {/* Recent Skill Scores */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-gray-100 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 11H5a2 2 0 0 0-2 2v3c0 1.1.9 2 2 2h4m0-7v7m0-7h10a2 2 0 0 1 2 2v3c0 1.1-.9 2-2 2H9m0-7V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-800">Recent Skill Scores</h2>
          </div>
          {skillScores.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="py-4 px-4 font-medium text-gray-500 text-sm uppercase tracking-wide">Skill</th>
                    <th className="py-4 px-4 font-medium text-gray-500 text-sm uppercase tracking-wide">Score</th>
                    <th className="py-4 px-4 font-medium text-gray-500 text-sm uppercase tracking-wide">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {skillScores.slice(0, 5).map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50 transition-colors border-b border-gray-50">
                      <td className="py-4 px-4 font-medium text-gray-800">{s.skill}</td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          s.scorePct >= 80 ? 'bg-gray-100 text-gray-700' :
                          s.scorePct >= 60 ? 'bg-gray-100 text-gray-600' :
                          'bg-gray-100 text-gray-500'
                        }`}>
                          {s.scorePct}%
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-500 text-sm">{new Date(s.dateISO).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-600 text-center py-8">No skill scores yet. Complete a quiz to see per-skill results here.</p>
          )}
        </div>

        {/* Categories Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {learner.categories.map(category => (
            <div key={category.id} className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition-all duration-200">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">{category.name}</h2>
                  <p className="text-gray-600">Avg NSQF: {category.avg_nsqf}</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-green-600">{category.completion_pct}%</div>
                  <div className="text-sm text-gray-600">Complete</div>
                </div>
              </div>
              <div className="h-2 bg-gray-200 rounded-full mb-6">
                <div
                  className="h-2 bg-green-600 rounded-full transition-all duration-500"
                  style={{ width: `${category.completion_pct}%` }}
                />
              </div>

              <div className="space-y-4">
                {category.skills.map(skill => (
                  <div key={skill.id} className="p-4 bg-gray-50 rounded-lg transition-all duration-200 hover:bg-gray-100">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold text-black flex items-center gap-2 mb-1">
                          {skill.name}
                          {skill.status === 'verified' ? (
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                              <polyline points="22 4 12 14.01 9 11.01" />
                            </svg>
                          ) : skill.status === 'warning' ? (
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-600">
                              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                              <line x1="12" y1="9" x2="12" y2="13" />
                              <line x1="12" y1="17" x2="12.01" y2="17" />
                            </svg>
                          ) : skill.status === 'error' ? (
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-600">
                              <circle cx="12" cy="12" r="10" />
                              <line x1="15" y1="9" x2="9" y2="15" />
                              <line x1="9" y1="9" x2="15" y2="15" />
                            </svg>
                          ) : null}
                        </h3>
                        <p className="text-sm text-gray-600">{skill.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-semibold">
                          NSQF {skill.nsqf}
                        </span>
                        {(() => { const s = getLatestSkillScore(skill.name); return (
                          s !== undefined ? (
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              s >= 80 ? 'bg-primary/10 text-primary' :
                              s >= 60 ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {s}%
                            </span>
                          ) : null);
                        })()}
                      </div>
                    </div>
                    <div className="text-sm text-gray-500 mb-2">
                      {skill.certificates.length} certificate{skill.certificates.length !== 1 ? 's' : ''} available
                    </div>
                    
                    {skill.certificates.length > 0 && (
                      <div className="mt-2 space-y-2">
                        {skill.certificates.map(cert => (
                          <div 
                            key={cert.id} 
                            className="bg-white p-3 rounded-lg shadow-sm hover:shadow-md cursor-pointer transition-all"
                            onClick={() => {
                              setSelectedCertificate({
                                ...cert,
                                learnerName: learner.name,
                                nsqfLevel: 0,
                                status: 'Verified',
                                issuedDate: cert.completion_date || new Date().toISOString()
                              });
                              setIsModalOpen(true);
                            }}
                          >
                            <div className="flex justify-between">
                              <div className="font-medium text-gray-800">{cert.title}</div>
                              {cert.verified ? (
                                <span className="text-green-600 text-xs font-semibold flex items-center">
                                  Verified 
                                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-1">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                    <polyline points="22 4 12 14.01 9 11.01" />
                                  </svg>
                                </span>
                              ) : (
                                <span className="text-yellow-600 text-xs font-semibold">Pending</span>
                              )}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">Click to view full certificate</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Category Recommendations (relevance-based from learner.gaps) */}
              {(() => {
                const ctx = category.skills.map(s => `${s.name} ${s.description}`).join(' ').toLowerCase();
                const isProgramming = category.name.toLowerCase() === 'programming';
                const baseGaps = isProgramming
                  ? learner.gaps.filter(g => /python/.test(g.skill.toLowerCase()))
                  : learner.gaps;
                let scored = baseGaps
                  .map(gap => ({ gap, score: gapRelevance(gap.skill, category.name, ctx) }))
                  .filter(x => x.score >= 2)
                  .sort((a, b) => b.score - a.score)
                  .slice(0, 3);
                if (scored.length === 0) {
                  scored = baseGaps
                    .map(gap => ({ gap, score: gapRelevance(gap.skill, category.name, ctx) }))
                    .sort((a, b) => b.score - a.score)
                    .slice(0, 2);
                }
                if (scored.length === 0) return null;
                return (
                  <div className="mt-6 bg-gray-50 p-5 rounded-lg">
                    <h4 className="font-bold text-black mb-4 flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                        <path d="M9 12l2 2 4-4" />
                        <path d="M21 12c-1 0-3-1-3-3s2-3 3-3 3 1 3 3-2 3-3 3" />
                        <path d="M3 12c1 0 3-1 3-3s-2-3-3-3-3 1-3 3 2 3 3 3" />
                        <path d="M12 3c0 1-1 3-3 3s-3-2-3-3 1-3 3-3 3 2 3 3" />
                        <path d="M12 21c0-1 1-3 3-3s3 2 3 3-1 3-3 3-3-2-3-3" />
                      </svg>
                      Missing Pieces
                    </h4>
                    <div className="flex flex-col md:flex-row gap-6">
                      <div className="w-full md:w-1/3">
                        <div style={{ width: '100%', height: 200 }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={[
                                  { name: 'Completed', value: 2, color: '#10B981' },
                                  { name: 'Remaining', value: 1, color: '#F59E0B' }
                                ]}
                                cx="50%"
                                cy="50%"
                                innerRadius={40}
                                outerRadius={70}
                                paddingAngle={2}
                                dataKey="value"
                              >
                                <Cell key="cell-0" fill="#10B981" />
                                <Cell key="cell-1" fill="#F59E0B" />
                              </Pie>
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: 'white',
                                  border: '1px solid #E5E7EB',
                                  borderRadius: '8px',
                                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                                  fontSize: '12px'
                                }}
                                formatter={(value, name, props) => [`Gap: ${value}`, props.payload.name]}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="flex flex-wrap justify-center gap-2 mt-2">
                          {scored.map((item, index) => (
                            <div key={index} className="flex items-center space-x-1">
                              <div
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: ['#10B981', '#F59E0B', '#EF4444', '#6366F1', '#8B5CF6'][index % 5] }}
                              />
                              <span className="text-xs text-gray-600">{item.gap.skill.length > 10 ? item.gap.skill.substring(0, 10) + '...' : item.gap.skill}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="w-full md:w-2/3 space-y-3">
                        {scored.map(({ gap }, idx) => {
                          const bestTarget = category.skills
                            .map(s => ({ s, sScore: gapRelevance(gap.skill, s.name, s.description) }))
                            .sort((a, b) => b.sScore - a.sScore)[0]?.s;
                          return (
                            <div key={idx} className="flex items-start justify-between gap-4 bg-white p-4 rounded-lg">
                              <div className="flex-1">
                                <div className="font-semibold text-black mb-1">{gap.skill}</div>
                                <div className="text-sm text-gray-600 mb-2">{gap.suggestion}</div>
                                {bestTarget && (
                                  <div className="text-xs text-primary mb-2">
                                    Suggested for: <span className="font-semibold">{bestTarget.name}</span>
                                  </div>
                                )}
                                <div className="flex flex-wrap gap-2">
                                  {toSkillSet(gap.skill).map(tag => (
                                    <span key={tag} className="px-2 py-1 rounded-full text-xs bg-primary/10 text-primary">{tag}</span>
                                  ))}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-xs text-gray-500 mb-1">Current → Target</div>
                                <div className="font-semibold text-green-700">NSQF {gap.current_nsqf} → {gap.target_nsqf}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          ))}
        </div>

        {/* Recent Credentials */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-gray-100 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 17 17 23 15.79 13.88"/>
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-800">Recent Credentials</h2>
          </div>
          {displayedCredentials.length === 0 ? (
            <div className="text-gray-500 text-center py-4">
              No credentials added yet.
              <Link to="/add-credential" className="text-primary hover:underline ml-1">
                Add your first credential
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {displayedCredentials.map((cred, idx) => (
                <div key={idx} className="flex items-start border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                  <div className="bg-primary/10 p-2 rounded-lg mr-4">
                    <AwardIcon />
                  </div>
                  <div className="flex-grow">
                    <h4 className="font-medium">{cred.title}</h4>
                    <p className="text-sm text-gray-500">{cred.provider}</p>
                    <div className="flex items-center mt-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${cred.verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        Verification {cred.verified ? 'Complete' : 'Pending'}
                      </span>
                    </div>
                    {cred.certificateImage && (
                      <div className="mt-3">
                        <div className="relative group">
                          <img
                            src={cred.certificateImage}
                            alt={`${cred.title} Certificate`}
                            className="h-20 object-cover rounded-md border border-gray-200 cursor-pointer transition-all duration-300 group-hover:shadow-md"
                            onClick={() => {
                              setSelectedCertificate(cred);
                              setIsModalOpen(true);
                            }}
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 flex items-center justify-center transition-all duration-300 rounded-md">
                            <span className="text-white opacity-0 group-hover:opacity-100 text-xs font-medium">View Certificate</span>
                          </div>
                        </div>
                        <div className="mt-2 flex items-center space-x-2">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            cred.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                              cred.status === 'Verified' || cred.status === 'Approved' ? 'bg-green-100 text-green-800' :
                                'bg-red-100 text-red-800'
                          }`}>
                            {cred.status}
                          </span>
                          <span className="text-xs text-gray-500">
                            {cred.dateAdded ? new Date(cred.dateAdded).toLocaleDateString() : ''}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Recent Assessments */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-gray-100 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14,2 14,8 20,8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <polyline points="10,9 9,9 8,9"/>
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-800">Recent Assessments</h2>
          </div>
          {assessments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="py-4 px-4 font-medium text-gray-500 text-sm uppercase tracking-wide">Certificate</th>
                    <th className="py-4 px-4 font-medium text-gray-500 text-sm uppercase tracking-wide">Score</th>
                    <th className="py-4 px-4 font-medium text-gray-500 text-sm uppercase tracking-wide">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {assessments.slice(0, 5).map((a) => (
                    <tr key={a.id} className="hover:bg-gray-50 transition-colors border-b border-gray-50">
                      <td className="py-4 px-4 font-medium text-gray-800">{a.certificateTitle}</td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          a.scorePct >= 80 ? 'bg-gray-100 text-gray-700' :
                          a.scorePct >= 60 ? 'bg-gray-100 text-gray-600' :
                          'bg-gray-100 text-gray-500'
                        }`}>
                          {a.scorePct}%
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-500 text-sm">{new Date(a.dateISO).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-600 text-center py-8">No assessments yet. Upload a certificate to start a quick knowledge check.</p>
          )}
        </div>

        {/* Modern Quick Actions */}
        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            to="/add-credential"
            className="px-8 py-4 bg-gray-800 text-white rounded-xl font-medium hover:bg-gray-900 transition-all duration-200 shadow-sm hover:shadow-md flex items-center space-x-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Add New Credential</span>
          </Link>
          <Link
            to="/skill-set"
            className="px-8 py-4 bg-gray-100 text-gray-800 rounded-xl font-medium hover:bg-gray-200 transition-all duration-200 shadow-sm hover:shadow-md flex items-center space-x-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
            <span>On-Demand Skills</span>
          </Link>
          <Link
            to="/nsqf-path"
            className="px-8 py-4 bg-gray-100 text-gray-800 rounded-xl font-medium hover:bg-gray-200 transition-all duration-200 shadow-sm hover:shadow-md flex items-center space-x-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="6" />
              <circle cx="12" cy="12" r="2" />
            </svg>
            <span>NSQF Path</span>
          </Link>
        </div>
      </div>

      {/* Certificate modal lives at the same top level so overlay/backdrop works properly */}
      {selectedCertificate && (
        <CertificateModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedCertificate(null);
          }}
          certificate={selectedCertificate}
        />
      )}
    </div>
  );
};

export default LearnerDashboardPage;
