export type SkillSet = string[];

// Maps human-readable recommended skills to a standardized internal skill set
export const RECOMMENDED_SKILL_MAP: Record<string, SkillSet> = {
  // From your gaps JSON examples
  'SQL Querying': ['SQL', 'Databases', 'Joins', 'Aggregations', 'Filtering', 'GROUP BY'],
  'Python Programming': ['Python', 'Pandas', 'Data Wrangling', 'Functions', 'Loops'],
  // Common categories from IBM DA
  'Data Analysis': ['EDA', 'Pandas', 'Descriptive Stats', 'Visualization'],
  'Data Visualization': ['Matplotlib', 'Seaborn', 'Cognos', 'Dashboards'],
  'Data Cleaning': ['Missing Data', 'dropna()', 'fillna()', 'Outliers'],
  'Cloud Fundamentals': ['AWS Basics', 'Compute', 'Storage', 'Networking'],
  'CI/CD / Tools': ['CI/CD', 'Jenkins', 'Pipelines', 'Docker Basics'],
  // Programming-focused additions
  'Java Programming': ['Java', 'OOP', 'Collections', 'Streams', 'Exceptions'],
  'Java OOP': ['OOP', 'Encapsulation', 'Inheritance', 'Polymorphism', 'Abstraction'],
  'Object-Oriented Programming': ['OOP', 'Encapsulation', 'Inheritance', 'Polymorphism'],
  'Data Structures & Algorithms': ['DSA', 'Arrays', 'Linked Lists', 'Stacks/Queues', 'Trees', 'Sorting'],
};

export function toSkillSet(name: string): SkillSet {
  return RECOMMENDED_SKILL_MAP[name] || [name];
}
