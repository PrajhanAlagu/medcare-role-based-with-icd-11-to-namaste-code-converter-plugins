import { LearnerProfile, Credential, EmployerProfile, AdminProfile } from './types';

export const DUMMY_CREDENTIALS: Credential[] = [];

// Base learner data in rich structure
const RAW_LEARNERS: LearnerProfile[] = [
    {
      id: "learner_001",
      name: "Svilen Atanasov",
      email: 'svilen.atanasov@example.com',
      password: 'password123',
      target_role: "Data Scientist",
      average_nsqf: 5.8,
      target_nsqf: 7,
      categories: [
        {
          id: "cat_prog",
          name: "Programming",
          avg_nsqf: 4.5,
          completion_pct: 70,
          skills: [
            {
              id: "skill_python",
              name: "Python Programming",
              nsqf: 5,
              status: "warning",
              description: "Basic Python coding and scripting",
              certificates: [
                {
                  id: "cert_python",
                  title: "Python for Everybody",
                  provider: "Coursera",
                  verified: true,
                  completion_date: "2024-06",
                  description: "Introduction to Python, variables, loops, functions, APIs."
                }
              ]
            },
            {
              id: "skill_sql",
              name: "SQL Querying",
              nsqf: 4,
              status: "error",
              description: "Querying and aggregating data",
              certificates: [
                {
                  id: "cert_sql",
                  title: "SQL for Data Analysis",
                  provider: "Udemy",
                  verified: false,
                  completion_date: "2025-04",
                  description: "Intermediate SQL queries, joins, aggregations."
                }
              ]
            }
          ]
        },
        {
          id: "cat_ds",
          name: "Data Science",
          avg_nsqf: 5.3,
          completion_pct: 80,
          skills: [
            {
              id: "skill_data_analysis",
              name: "Data Analysis",
              nsqf: 6,
              status: "verified",
              description: "Data wrangling and analysis",
              certificates: [
                {
                  id: "cert_ml",
                  title: "Machine Learning",
                  provider: "Coursera",
                  verified: true,
                  completion_date: "2024-11",
                  description: "Supervised learning, regression, clustering."
                },
                {
                  id: "cert_stats_r",
                  title: "Statistics with R",
                  provider: "NPTEL",
                  verified: true,
                  completion_date: "2025-03",
                  description: "Probability, stats, data visualization using R."
                }
              ]
            },
            {
              id: "skill_stat_model",
              name: "Statistical Modeling",
              nsqf: 5,
              status: "verified",
              description: "Understanding statistical models",
              certificates: [
                {
                  id: "cert_stats_r",
                  title: "Statistics with R",
                  provider: "NPTEL",
                  verified: true,
                  completion_date: "2025-03",
                  description: "Probability, stats, data visualization using R."
                }
              ]
            },
            {
              id: "skill_data_eng",
              name: "Data Engineering",
              nsqf: 6,
              status: "verified",
              description: "ETL pipelines, cloud data processing",
              certificates: [
                {
                  id: "cert_data_eng",
                  title: "Data Engineering on Google Cloud",
                  provider: "Coursera",
                  verified: true,
                  completion_date: "2025-07",
                  description: "ETL, pipelines, BigQuery, cloud data management."
                }
              ]
            }
          ]
        }
      ],
      gaps: [
        {
          skill: "SQL Querying",
          current_nsqf: 4,
          target_nsqf: 6,
          suggestion: "SQL for Advanced Data Analysis - NPTEL"
        },
        {
          skill: "Python Programming",
          current_nsqf: 5,
          target_nsqf: 6,
          suggestion: "Intermediate Python for Data Science - DataCamp"
        },
        {
          skill: "Java Programming",
          current_nsqf: 4,
          target_nsqf: 6,
          suggestion: "Object-Oriented Programming in Java - Coursera"
        },
        {
          skill: "Data Structures & Algorithms",
          current_nsqf: 4,
          target_nsqf: 6,
          suggestion: "Data Structures and Algorithms - Udacity"
        }
      ]
    },
    {
      id: "learner_002",
      name: "Priya Sharma",
      email: 'priya.sharma@example.com',
      password: 'password123',
      target_role: "Cloud Architect",
      average_nsqf: 5.2,
      target_nsqf: 6,
      categories: [
        {
          id: "cat_cloud",
          name: "Cloud Computing",
          avg_nsqf: 5,
          completion_pct: 75,
          skills: [
            {
              id: "skill_cloud_fund",
              name: "Cloud Fundamentals",
              nsqf: 5,
              status: "warning",
              description: "Basic cloud concepts and services",
              certificates: [
                {
                  id: "cert_aws_cloud",
                  title: "AWS Cloud Practitioner Essentials",
                  provider: "AWS Academy",
                  verified: true,
                  completion_date: "2024-08",
                  description: "Introduction to AWS services, pricing, and cloud architecture."
                }
              ]
            }
          ]
        },
        {
          id: "cat_devops",
          name: "DevOps",
          avg_nsqf: 5.7,
          completion_pct: 80,
          skills: [
            {
              id: "skill_ci_cd",
              name: "CI/CD / Tools",
              nsqf: 6,
              status: "verified",
              description: "Continuous integration and delivery",
              certificates: [
                {
                  id: "cert_devops",
                  title: "DevOps Fundamentals",
                  provider: "Coursera",
                  verified: true,
                  completion_date: "2025-04",
                  description: "CI/CD, Docker basics, Jenkins pipelines."
                }
              ]
            }
          ]
        }
      ],
      gaps: [
        {
          skill: "Infrastructure Automation",
          current_nsqf: 5,
          target_nsqf: 6,
          suggestion: "Advanced Terraform for Cloud Engineers - Coursera"
        },
        {
          skill: "Cloud Security",
          current_nsqf: 5,
          target_nsqf: 6,
          suggestion: "AWS Security Specialty - AWS Academy"
        }
      ]
    }
  ];

// Helper to derive legacy Credential[] and nsqfLevel from RAW_LEARNERS
function deriveCredentials(learner: LearnerProfile): Credential[] {
  const creds: Credential[] = [];
  learner.categories.forEach(cat => {
    cat.skills.forEach(skill => {
      skill.certificates.forEach(cert => {
        creds.push({
          id: cert.id,
          title: cert.title,
          provider: cert.provider,
          nsqfLevel: null,
          status: cert.verified ? 'Verified' : 'Pending',
          issuedDate: cert.completion_date + '-01',
          learnerId: learner.id,
          learnerName: learner.name,
        });
      });
    });
  });
  return creds;
}

// Export normalized learners preserving rich fields while adding legacy ones used by pages
export const DUMMY_LEARNERS: LearnerProfile[] = RAW_LEARNERS.map(l => ({
  ...l,
  nsqfLevel: Math.round(l.average_nsqf) as number,
  credentials: deriveCredentials(l),
}));

export const DUMMY_EMPLOYERS: EmployerProfile[] = [
    {
        id: 'e1',
        companyName: 'Tech Solutions Inc.',
        email: 'hr@techsolutions.com',
        password: 'password123',
    }
];

export const DUMMY_ADMINS: AdminProfile[] = [
    {
        id: 'a1',
        name: 'Admin User',
        email: 'admin@skillstack.com',
        password: 'password123',
    }
];
