import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DUMMY_LEARNERS } from '../constants';

const EmployerDashboardPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [skillScores, setSkillScores] = useState<Array<{id: string; skill: string; scorePct: number; dateISO: string;}>>([]);

  useEffect(() => {
    try {
      const ssRaw = localStorage.getItem('skillScores');
      const ss = ssRaw ? JSON.parse(ssRaw) : [];
      ss.sort((a: any, b: any) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime());
      setSkillScores(ss);
    } catch {}
  }, []);

  const filteredLearners = useMemo(() => {
    if (!searchQuery && !levelFilter) {
      return DUMMY_LEARNERS;
    }

    return DUMMY_LEARNERS.filter(learner => {
      const matchesLevel = levelFilter ? learner.nsqfLevel >= parseInt(levelFilter, 10) : true;
      
      const matchesQuery = searchQuery.toLowerCase()
        ? learner.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          learner.credentials.some(cred =>
            cred.title.toLowerCase().includes(searchQuery.toLowerCase())
          )
        : true;
        
      return matchesLevel && matchesQuery;
    });
  }, [searchQuery, levelFilter]);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-text-primary">Find Verified Talent</h1>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-border">
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <input
            type="text"
            placeholder="Search by name or skill (e.g., Web Development)"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full p-3 border border-border rounded-lg md:col-span-2 focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <select
            value={levelFilter}
            onChange={e => setLevelFilter(e.target.value)}
            className="w-full p-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white"
          >
            <option value="">Any NSQF Level</option>
            {[...Array(10)].map((_, i) => (
              <option key={i + 1} value={i + 1}>Level {i + 1}+</option>
            ))}
          </select>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-border bg-light-bg">
              <tr>
                <th className="p-3 text-sm font-semibold text-text-secondary">Name</th>
                <th className="p-3 text-sm font-semibold text-text-secondary">Top Verified Skills</th>
                <th className="p-3 text-sm font-semibold text-text-secondary">Highest NSQF Level</th>
                <th className="p-3 text-sm font-semibold text-text-secondary">Profile</th>
              </tr>
            </thead>
            <tbody>
              {filteredLearners.map(learner => (
                <tr key={learner.id} className="border-b border-border hover:bg-light-bg">
                  <td className="p-3 font-medium text-text-primary">{learner.name}</td>
                  <td className="p-3 text-text-secondary">
                    {learner.credentials
                      .filter(c => c.status === 'Verified')
                      .slice(0, 2)
                      .map(c => c.title)
                      .join(', ')}
                  </td>
                  <td className="p-3">
                    <span className="bg-primary/10 text-primary px-3 py-1 font-semibold rounded-full text-xs">
                      Level {learner.nsqfLevel}
                    </span>
                  </td>
                  <td className="p-3">
                    <Link 
                      to={`/profile/${learner.id}`} 
                      className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white rounded-lg shadow-sm hover:bg-primary/90 transition-colors duration-200"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      View Portfolio
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredLearners.length === 0 && (
            <p className="text-center text-text-secondary py-8">No learners found matching your criteria.</p>
          )}
        </div>
      </div>


    </div>
  );
};

export default EmployerDashboardPage;
