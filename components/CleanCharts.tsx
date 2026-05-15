import React from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Clean Icons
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

interface CleanChartsProps {
  learner: any;
  skillScores: Array<{id: string; skill: string; scorePct: number; dateISO: string;}>;
  assessments: Array<{id: string; certificateTitle: string; scorePct: number; dateISO: string;}>;
}

const CleanCharts: React.FC<CleanChartsProps> = ({ learner, skillScores, assessments }) => {
  // Prepare data for charts - matching the clean style from the reference image
  const skillProgressData = learner.categories.flatMap(category =>
    category.skills.map(skill => ({
      name: skill.name.length > 12 ? skill.name.substring(0, 12) + '...' : skill.name,
      current: skill.nsqf,
      target: learner.target_nsqf,
      completion: Math.min(100, (skill.nsqf / learner.target_nsqf) * 100)
    }))
  ).slice(0, 6); // Limit to 6 items for cleaner look

  const categoryData = learner.categories.map(category => ({
    name: category.name,
    completion: category.completion_pct,
    avgNsqf: category.avg_nsqf,
    skills: category.skills.length
  }));

  const pieData = [
    { name: 'Completed', value: learner.categories.reduce((sum: number, cat: any) => sum + cat.completion_pct, 0) / learner.categories.length, color: '#10B981' },
    { name: 'In Progress', value: 100 - (learner.categories.reduce((sum: number, cat: any) => sum + cat.completion_pct, 0) / learner.categories.length), color: '#F59E0B' }
  ];

  return (
    <div className="space-y-8">
      {/* Two Main Charts - Clean Style */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Skill Progress Bar Chart - Clean Style */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">Skill Progress</h3>
              <p className="text-sm text-gray-500">Current vs Target NSQF Levels</p>
            </div>
            <div className="p-2 bg-gray-100 rounded-lg">
              <BarChartIcon />
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={skillProgressData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis 
                dataKey="name" 
                stroke="#9CA3AF"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="#9CA3AF" 
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                  fontSize: '12px'
                }}
              />
              <Bar 
                dataKey="current" 
                fill="#10B981" 
                radius={[2, 2, 0, 0]}
                maxBarSize={30}
              />
              <Bar 
                dataKey="target" 
                fill="#059669" 
                radius={[2, 2, 0, 0]}
                maxBarSize={30}
              />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex justify-center space-x-6 mt-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
              <span className="text-xs text-gray-600">Current</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-700 rounded-sm"></div>
              <span className="text-xs text-gray-600">Target</span>
            </div>
          </div>
        </div>

        {/* Category Completion Pie Chart - Clean Style */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">Overall Progress</h3>
              <p className="text-sm text-gray-500">Completion Status</p>
            </div>
            <div className="p-2 bg-gray-100 rounded-lg">
              <PieChartIcon />
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                  fontSize: '12px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center space-x-6 mt-4">
            {pieData.map((item, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-sm" 
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs text-gray-600">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};

export default CleanCharts;
