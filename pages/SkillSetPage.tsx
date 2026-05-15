import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { LearnerProfile } from '../types';
import { toSkillSet } from '../constants/skillTaxonomy';

// Beautiful Icons
const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/>
    <path d="m21 21-4.35-4.35"/>
  </svg>
);

const FilterIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46"/>
  </svg>
);

const StarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/>
  </svg>
);

const TrendingUpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
    <polyline points="17 6 23 6 23 12"/>
  </svg>
);

const BookIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
  </svg>
);

const TargetIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <circle cx="12" cy="12" r="6"/>
    <circle cx="12" cy="12" r="2"/>
  </svg>
);

const AwardIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="7"/>
    <polyline points="8.21 13.89 7 23 12 17 17 23 15.79 13.88"/>
  </svg>
);

const LightbulbIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1z"/>
    <path d="M12 2C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"/>
  </svg>
);

const SkillSetPage: React.FC = () => {
  const { user } = useAuth();
  const [learner, setLearner] = useState<LearnerProfile | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('relevance');

  useEffect(() => {
    if (user) {
      setLearner(user as LearnerProfile);
    }
  }, [user]);

  if (!learner) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  // Get all skills from all categories
  const allSkills = learner.categories.flatMap(category => 
    category.skills.map(skill => ({
      ...skill,
      categoryName: category.name,
      categoryId: category.id,
      categoryCompletion: category.completion_pct,
      categoryAvgNsqf: category.avg_nsqf
    }))
  );


  // Define calculateRelevance function first
  const calculateRelevance = (skill: any, learner: LearnerProfile): number => {
    let score = 0;
    
    // Check if skill is mentioned in gaps
    const gapMatch = learner.gaps.find(gap => 
      gap.skill.toLowerCase().includes(skill.name.toLowerCase()) ||
      skill.name.toLowerCase().includes(gap.skill.toLowerCase())
    );
    if (gapMatch) score += 10;
    
    // Check if skill is related to target role
    const targetRoleLower = learner.target_role.toLowerCase();
    if (targetRoleLower.includes('data') && skill.name.toLowerCase().includes('data')) score += 5;
    if (targetRoleLower.includes('developer') && skill.name.toLowerCase().includes('programming')) score += 5;
    if (targetRoleLower.includes('analyst') && skill.name.toLowerCase().includes('analysis')) score += 5;
    
    // Higher NSQF levels get slight boost
    score += skill.nsqf * 0.5;
    
    return score;
  };

  // Filter and sort skills
  let filteredSkills = allSkills
    .filter(skill => {
      const matchesSearch = skill.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          skill.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || skill.categoryName === selectedCategory;
      const matchesLevel = selectedLevel === 'all' || 
                          (selectedLevel === 'beginner' && skill.nsqf <= 3) ||
                          (selectedLevel === 'intermediate' && skill.nsqf > 3 && skill.nsqf <= 6) ||
                          (selectedLevel === 'advanced' && skill.nsqf > 6);
      return matchesSearch && matchesCategory && matchesLevel;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'nsqf':
          return b.nsqf - a.nsqf;
        case 'completion':
          return b.categoryCompletion - a.categoryCompletion;
        case 'relevance':
        default:
          // Sort by relevance to user's target role and gaps
          const aRelevance = calculateRelevance(a, learner);
          const bRelevance = calculateRelevance(b, learner);
          return bRelevance - aRelevance;
      }
    });

  // If no skills match the filter, show all skills
  if (filteredSkills.length === 0 && allSkills.length > 0) {
    filteredSkills = allSkills.sort((a, b) => a.name.localeCompare(b.name));
  }

  const getSkillLevel = (nsqf: number): { label: string; color: string; bgColor: string } => {
    if (nsqf <= 3) return { label: 'Beginner', color: 'text-emerald-700', bgColor: 'bg-emerald-100' };
    if (nsqf <= 6) return { label: 'Intermediate', color: 'text-amber-700', bgColor: 'bg-amber-100' };
    return { label: 'Advanced', color: 'text-red-700', bgColor: 'bg-red-100' };
  };

  const getCategoryColor = (categoryName: string): string => {
    const colors = {
      'Programming': 'from-blue-500 to-cyan-500',
      'Data Science': 'from-purple-500 to-pink-500',
      'Cloud Computing': 'from-green-500 to-emerald-500',
      'DevOps': 'from-orange-500 to-red-500',
      'Cybersecurity': 'from-indigo-500 to-purple-500',
      'AI/ML': 'from-pink-500 to-rose-500',
      'Web Development': 'from-teal-500 to-blue-500',
      'Mobile Development': 'from-violet-500 to-purple-500'
    };
    return colors[categoryName as keyof typeof colors] || 'from-gray-500 to-slate-500';
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Clean Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-6">
            <BookIcon />
          </div>
          <h1 className="text-4xl font-semibold text-black mb-4">
            On-Demand Skill Set
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Discover and explore skills tailored to your career path
          </p>
        </div>

        {/* What "On-Demand Skills" Mean - Clean Design */}
        <div className="bg-gray-50 rounded-2xl p-8 mb-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl mb-4">
                <LightbulbIcon />
              </div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                What "On-Demand Skills" Mean
              </h2>
              <p className="text-gray-500">Understanding the skills that matter most in today's job market</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-xl">
                  <div className="flex-shrink-0 w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                    <TargetIcon />
                  </div>
                  <p className="text-gray-600 leading-relaxed">
                    These are skills employers are actively looking for, often appearing in job ads.
                  </p>
                </div>
                <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-xl">
                  <div className="flex-shrink-0 w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                    <AwardIcon />
                  </div>
                  <p className="text-gray-600 leading-relaxed">
                    They may be technical (hard) skills, like coding or using a tool, or soft skills, like communication or adaptability.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-xl">
                  <div className="flex-shrink-0 w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                    <TrendingUpIcon />
                  </div>
                  <p className="text-gray-600 leading-relaxed">
                    They shift over time, as industries change (new tech emerges, processes evolve).
                  </p>
                </div>
                <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-xl">
                  <div className="flex-shrink-0 w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                    <StarIcon />
                  </div>
                  <p className="text-gray-600 leading-relaxed">
                    Having on-demand skills increases your chance of getting hired, being promoted, or having more job options.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Beautiful Filters and Search */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-gray-100 rounded-lg">
              <FilterIcon />
            </div>
            <h3 className="text-xl font-semibold text-gray-800">Find Your Perfect Skills</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Search */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <SearchIcon />
              </div>
              <input
                type="text"
                placeholder="Search skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-xl focus:ring-2 focus:ring-gray-300 bg-gray-50 focus:bg-white transition-all duration-200 text-gray-700 placeholder-gray-400"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-4 rounded-xl focus:ring-2 focus:ring-gray-300 bg-gray-50 focus:bg-white transition-all duration-200 text-gray-700 appearance-none cursor-pointer"
              >
                <option value="all">All Categories</option>
                {learner.categories.map(category => (
                  <option key={category.id} value={category.name}>{category.name}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            {/* Level Filter */}
            <div className="relative">
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full px-4 py-4 rounded-xl focus:ring-2 focus:ring-gray-300 bg-gray-50 focus:bg-white transition-all duration-200 text-gray-700 appearance-none cursor-pointer"
              >
                <option value="all">All Levels</option>
                <option value="beginner">Beginner (NSQF 1-3)</option>
                <option value="intermediate">Intermediate (NSQF 4-6)</option>
                <option value="advanced">Advanced (NSQF 7+)</option>
              </select>
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            {/* Sort */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-4 py-4 rounded-xl focus:ring-2 focus:ring-gray-300 bg-gray-50 focus:bg-white transition-all duration-200 text-gray-700 appearance-none cursor-pointer"
              >
                <option value="relevance">Sort by Relevance</option>
                <option value="name">Sort by Name</option>
                <option value="nsqf">Sort by NSQF Level</option>
                <option value="completion">Sort by Category Progress</option>
              </select>
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-200">
            <div className="flex items-center">
              <div className="p-3 bg-gray-100 rounded-xl">
                <BookIcon />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Skills</p>
                <p className="text-2xl font-semibold text-gray-800">{allSkills.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-200">
            <div className="flex items-center">
              <div className="p-3 bg-gray-100 rounded-xl">
                <TargetIcon />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Categories</p>
                <p className="text-2xl font-semibold text-gray-800">{learner.categories.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-200">
            <div className="flex items-center">
              <div className="p-3 bg-gray-100 rounded-xl">
                <TrendingUpIcon />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Filtered Results</p>
                <p className="text-2xl font-semibold text-gray-800">{filteredSkills.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Skills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSkills.map((skill) => {
            const level = getSkillLevel(skill.nsqf);
            const categoryGradient = getCategoryColor(skill.categoryName);
            const relevance = calculateRelevance(skill, learner);
            
            return (
              <div
                key={skill.id}
                className="group bg-white rounded-xl p-6 hover:bg-gray-50 transition-all duration-200"
              >
                {/* Category Badge */}
                <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold text-white bg-primary mb-4">
                  {skill.categoryName}
                </div>

                {/* Skill Header */}
                <div className="mb-4">
                  <h3 className="text-xl font-bold text-black mb-2 group-hover:text-primary transition-colors">
                    {skill.name}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {skill.description}
                  </p>
                </div>

                {/* Skill Details */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">NSQF Level</span>
                    <span className="text-lg font-bold text-primary">{skill.nsqf}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">Difficulty</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${level.bgColor} ${level.color}`}>
                      {level.label}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">Certificates</span>
                    <span className="text-sm font-semibold text-gray-700">
                      {skill.certificates.length} available
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-500">Category Progress</span>
                    <span className="text-sm font-semibold text-gray-700">{skill.categoryCompletion}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="h-2 rounded-full bg-primary"
                      style={{ width: `${skill.categoryCompletion}%` }}
                    ></div>
                  </div>
                </div>

                {/* Relevance Score */}
                {relevance > 5 && (
                  <div className="flex items-center justify-between p-3 bg-primary/10 rounded-lg">
                    <span className="text-sm font-medium text-primary">High Relevance</span>
                    <div className="flex items-center">
                      <StarIcon />
                      <span className="ml-1 text-sm font-bold text-primary">{relevance}</span>
                    </div>
                  </div>
                )}

                {/* Skill Tags */}
                <div className="mt-4">
                  <div className="flex flex-wrap gap-2">
                    {toSkillSet(skill.name).slice(0, 3).map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-white text-gray-600 text-xs rounded-full border border-gray-300"
                      >
                        {tag}
                      </span>
                    ))}
                    {toSkillSet(skill.name).length > 3 && (
                      <span className="px-2 py-1 bg-white text-gray-600 text-xs rounded-full border border-gray-300">
                        +{toSkillSet(skill.name).length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Beautiful No Results */}
        {filteredSkills.length === 0 && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full mb-6">
              <SearchIcon />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">
              {allSkills.length === 0 ? 'No skills available' : 'No skills found'}
            </h3>
            <p className="text-gray-600 text-lg max-w-md mx-auto leading-relaxed">
              {allSkills.length === 0 
                ? 'Skills will appear here once they are added to your profile.' 
                : 'Try adjusting your search criteria or filters to find the perfect skills.'
              }
            </p>
            {allSkills.length === 0 && (
              <div className="mt-8">
                <button 
                  onClick={() => window.location.href = '/#/dashboard/learner'}
                  className="px-8 py-4 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:from-green-700 hover:to-green-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-semibold"
                >
                  Go to Dashboard
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SkillSetPage;
