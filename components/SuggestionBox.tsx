import React, { useState, useEffect } from 'react';
import { LearnerProfile } from '../types';
import { toSkillSet } from '../constants/skillTaxonomy';

// Modern Icons
const LightbulbIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1z"/>
    <path d="M12 2C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"/>
  </svg>
);

const TrendingUpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
    <polyline points="17 6 23 6 23 12"/>
  </svg>
);

const TargetIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <circle cx="12" cy="12" r="6"/>
    <circle cx="12" cy="12" r="2"/>
  </svg>
);

const StarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/>
  </svg>
);

const ArrowRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/>
    <polyline points="12,5 19,12 12,19"/>
  </svg>
);

interface SuggestionBoxProps {
  learner: LearnerProfile;
}

interface PersonalizedSuggestion {
  id: string;
  title: string;
  description: string;
  type: 'skill_gap' | 'career_boost' | 'trending' | 'completion';
  priority: 'high' | 'medium' | 'low';
  actionText: string;
  actionUrl: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  tags: string[];
}

const SuggestionBox: React.FC<SuggestionBoxProps> = ({ learner }) => {
  const [suggestions, setSuggestions] = useState<PersonalizedSuggestion[]>([]);
  const [currentSuggestionIndex, setCurrentSuggestionIndex] = useState(0);

  useEffect(() => {
    generatePersonalizedSuggestions();
  }, [learner]);

  const generatePersonalizedSuggestions = () => {
    const newSuggestions: PersonalizedSuggestion[] = [];

    // Skill Gap Suggestions
    learner.gaps.slice(0, 3).forEach((gap, index) => {
      newSuggestions.push({
        id: `gap-${index}`,
        title: `Master ${gap.skill}`,
        description: gap.suggestion,
        type: 'skill_gap',
        priority: gap.target_nsqf - gap.current_nsqf > 3 ? 'high' : 'medium',
        actionText: 'Explore Skills',
        actionUrl: '/skill-set',
        icon: <TargetIcon />,
        color: 'text-primary',
        bgColor: 'bg-gray-50',
        tags: toSkillSet(gap.skill)
      });
    });

    // Career Boost Suggestions
    const targetRoleLower = learner.target_role.toLowerCase();
    if (targetRoleLower.includes('data')) {
      newSuggestions.push({
        id: 'career-data',
        title: 'Data Science Mastery',
        description: 'Boost your data science skills with advanced analytics and machine learning techniques.',
        type: 'career_boost',
        priority: 'high',
        actionText: 'View Path',
        actionUrl: '/nsqf-path',
        icon: <TrendingUpIcon />,
        color: 'text-primary',
        bgColor: 'bg-gray-50',
        tags: ['Python', 'Machine Learning', 'Statistics', 'Data Visualization']
      });
    }

    if (targetRoleLower.includes('developer')) {
      newSuggestions.push({
        id: 'career-dev',
        title: 'Full-Stack Development',
        description: 'Complete your development journey with modern frameworks and cloud technologies.',
        type: 'career_boost',
        priority: 'high',
        actionText: 'Explore Skills',
        actionUrl: '/skill-set',
        icon: <TrendingUpIcon />,
        color: 'text-primary',
        bgColor: 'bg-gray-50',
        tags: ['React', 'Node.js', 'Cloud Computing', 'DevOps']
      });
    }

    // Completion Suggestions
    const lowCompletionCategories = learner.categories.filter(cat => cat.completion_pct < 50);
    if (lowCompletionCategories.length > 0) {
      const category = lowCompletionCategories[0];
      newSuggestions.push({
        id: 'completion',
        title: `Complete ${category.name}`,
        description: `You're ${category.completion_pct}% complete. Focus on this category to boost your overall progress.`,
        type: 'completion',
        priority: 'medium',
        actionText: 'View Progress',
        actionUrl: '/skill-set',
        icon: <StarIcon />,
        color: 'text-primary',
        bgColor: 'bg-gray-50',
        tags: [category.name, 'Progress', 'Completion']
      });
    }

    // Trending Skills
    newSuggestions.push({
      id: 'trending',
      title: 'AI & Machine Learning',
      description: 'Stay ahead with cutting-edge AI skills that are in high demand across industries.',
      type: 'trending',
      priority: 'medium',
      actionText: 'Learn More',
      actionUrl: '/skill-set',
      icon: <LightbulbIcon />,
      color: 'text-primary',
      bgColor: 'bg-gray-50',
      tags: ['AI', 'Machine Learning', 'Deep Learning', 'Neural Networks']
    });

    setSuggestions(newSuggestions);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-primary';
      case 'medium': return 'border-l-primary';
      case 'low': return 'border-l-primary';
      default: return 'border-l-gray-500';
    }
  };

  const nextSuggestion = () => {
    setCurrentSuggestionIndex((prev) => (prev + 1) % suggestions.length);
  };

  const prevSuggestion = () => {
    setCurrentSuggestionIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
  };

  if (suggestions.length === 0) {
    return null;
  }

  const currentSuggestion = suggestions[currentSuggestionIndex];

  return (
    <div className="bg-white rounded-xl p-6 mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-primary rounded-lg text-white">
            <LightbulbIcon />
          </div>
          <div>
            <h2 className="text-xl font-bold text-black">Personalized Recommendations</h2>
            <p className="text-sm text-gray-600">AI-powered suggestions for your career growth</p>
          </div>
        </div>
        
        {suggestions.length > 1 && (
          <div className="flex items-center space-x-2">
            <button
              onClick={prevSuggestion}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowRightIcon />
            </button>
            <span className="text-sm text-gray-500">
              {currentSuggestionIndex + 1} / {suggestions.length}
            </span>
            <button
              onClick={nextSuggestion}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors rotate-180"
            >
              <ArrowRightIcon />
            </button>
          </div>
        )}
      </div>

      <div className={`border-l-4 ${getPriorityColor(currentSuggestion.priority)} ${currentSuggestion.bgColor} p-4 rounded-r-xl`}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <div className={currentSuggestion.color}>
                {currentSuggestion.icon}
              </div>
              <h3 className="text-lg font-semibold text-black">{currentSuggestion.title}</h3>
              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                currentSuggestion.priority === 'high' ? 'bg-primary/10 text-primary' :
                currentSuggestion.priority === 'medium' ? 'bg-primary/10 text-primary' :
                'bg-primary/10 text-primary'
              }`}>
                {currentSuggestion.priority} priority
              </span>
            </div>
            
            <p className="text-gray-600 mb-4 leading-relaxed">
              {currentSuggestion.description}
            </p>

            <div className="flex flex-wrap gap-2 mb-4">
              {currentSuggestion.tags.slice(0, 4).map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-white text-gray-600 text-sm rounded-full border border-gray-300"
                >
                  {tag}
                </span>
              ))}
            </div>

            <a
              href={currentSuggestion.actionUrl}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-all duration-200"
            >
              <span className="font-medium">{currentSuggestion.actionText}</span>
              <ArrowRightIcon />
            </a>
          </div>
        </div>
      </div>

      {/* Progress Dots */}
      {suggestions.length > 1 && (
        <div className="flex justify-center space-x-2 mt-4">
          {suggestions.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSuggestionIndex(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentSuggestionIndex 
                  ? 'bg-primary w-6' 
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SuggestionBox;
