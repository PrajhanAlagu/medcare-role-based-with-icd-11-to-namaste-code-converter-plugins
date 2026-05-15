export interface MCQ { 
  id: string;
  skillArea: string;
  question: string;
  options: string[];
  correctAnswer: string;
}

export const MOCK_QUIZ_DATA: MCQ[] = [
  {
    id: 'Q1',
    skillArea: 'Excel',
    question: 'Which function calculates the average of a range in Excel?',
    options: ['SUM', 'AVERAGE', 'COUNT', 'MEDIAN'],
    correctAnswer: 'AVERAGE',
  },
  {
    id: 'Q2',
    skillArea: 'Data Visualization',
    question: 'Which Python library is commonly used for plotting graphs?',
    options: ['NumPy', 'Matplotlib', 'Pandas', 'SciPy'],
    correctAnswer: 'Matplotlib',
  },
  {
    id: 'Q3',
    skillArea: 'SQL',
    question: 'Which SQL statement is used to filter rows?',
    options: ['SELECT', 'WHERE', 'JOIN', 'GROUP BY'],
    correctAnswer: 'WHERE',
  },
  {
    id: 'Q4',
    skillArea: 'Python',
    question: 'Which data type is immutable in Python?',
    options: ['List', 'Set', 'Tuple', 'Dict'],
    correctAnswer: 'Tuple',
  },
  {
    id: 'Q5',
    skillArea: 'Data Cleaning',
    question: 'What method in Pandas drops rows with missing values?',
    options: ['dropna()', 'fillna()', 'remove()', 'delete()'],
    correctAnswer: 'dropna()',
  },
];

export const CERTIFICATE_SKILL_MAPPING: { [key: string]: string[] } = {
  'IBM Data Analyst': [
    'Excel',
    'Data Visualization',
    'SQL',
    'Python',
    'Data Cleaning',
  ],
};
