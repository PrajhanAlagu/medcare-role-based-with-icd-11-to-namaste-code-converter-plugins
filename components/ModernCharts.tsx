import React from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Modern Icons
const TrendingUpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
    <polyline points="17 6 23 6 23 12"/>
  </svg>
);

const BarChartIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="20" x2="12" y2="10"/>
    <line x1="18" y1="20" x2="18" y2="4"/>
    <line x1="6" y1="20" x2="6" y2="16"/>
  </svg>
);

const PieChartIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21.21 15.89A10 10 0 1 1 8 2.83"/>
    <path d="M22 12A10 10 0 0 0 12 2v10z"/>
  </svg>
);

const TargetIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <circle cx="12" cy="12" r="6"/>
    <circle cx="12" cy="12" r="2"/>
  </svg>
);

interface SkillProgressData {
  name: string;
  current: number;
  target: number;
  completion: number;
}

interface CategoryData {
  name: string;
  completion: number;
  avgNsqf: number;
  skills: number;
}

interface TimeSeriesData {
  month: string;
  skills: number;
  certificates: number;
  assessments: number;
}

interface ModernChartsProps {
  learner: any;
  skillScores: Array<{id: string; skill: string; scorePct: number; dateISO: string;}>;
  assessments: Array<{id: string; certificateTitle: string; scorePct: number; dateISO: string;}>;
}

const ModernCharts: React.FC<ModernChartsProps> = ({ learner, skillScores, assessments }) => {
  // Prepare data for charts
  const skillProgressData: SkillProgressData[] = learner.categories.flatMap(category =>
    category.skills.map(skill => ({
      name: skill.name.length > 15 ? skill.name.substring(0, 15) + '...' : skill.name,
      current: skill.nsqf,
      target: learner.target_nsqf,
      completion: Math.min(100, (skill.nsqf / learner.target_nsqf) * 100)
    }))
  ).slice(0, 8);

  const categoryData: CategoryData[] = learner.categories.map(category => ({
    name: category.name,
    completion: category.completion_pct,
    avgNsqf: category.avg_nsqf,
    skills: category.skills.length
  }));

  const timeSeriesData: TimeSeriesData[] = [
    { month: 'Jan', skills: 12, certificates: 8, assessments: 15 },
    { month: 'Feb', skills: 18, certificates: 12, assessments: 22 },
    { month: 'Mar', skills: 25, certificates: 18, assessments: 28 },
    { month: 'Apr', skills: 32, certificates: 25, assessments: 35 },
    { month: 'May', skills: 38, certificates: 32, assessments: 42 },
    { month: 'Jun', skills: 45, certificates: 38, assessments: 48 }
  ];

  const pieData = [
    { name: 'Completed', value: learner.categories.reduce((sum: number, cat: any) => sum + cat.completion_pct, 0) / learner.categories.length, color: '#10B981' },
    { name: 'In Progress', value: 100 - (learner.categories.reduce((sum: number, cat: any) => sum + cat.completion_pct, 0) / learner.categories.length), color: '#F59E0B' }
  ];

  const COLORS = ['#6366F1', '#8B5CF6', '#EC4899', '#EF4444', '#F59E0B', '#10B981', '#06B6D4', '#84CC16'];

  return (
    <div className="space-y-8">
      {/* Chart Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          Analytics Dashboard
        </h2>
        <p className="text-gray-600">Track your progress and performance with beautiful visualizations</p>
      </div>

      {/* Two Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Skill Progress Bar Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-green-600 rounded-lg text-white">
              <BarChartIcon />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">Skill Progress</h3>
              <p className="text-sm text-gray-600">Current vs Target NSQF Levels</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={skillProgressData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis 
                dataKey="name" 
                stroke="#6B7280"
                fontSize={12}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis stroke="#6B7280" fontSize={12} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Bar dataKey="current" fill="#10B981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="target" fill="#059669" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Completion Pie Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-green-600 rounded-lg text-white">
              <PieChartIcon />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">Overall Progress</h3>
              <p className="text-sm text-gray-600">Completion Status</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center space-x-6 mt-4">
            {pieData.map((item, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-gray-600">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModernCharts;
