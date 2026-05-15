import React from 'react';

const AboutPage: React.FC = () => {
  return (
    <div className="bg-white p-8 rounded-xl shadow-lg border border-border max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold text-text-primary mb-4 text-center">About SkillStack</h1>
      <p className="text-lg text-text-secondary mb-8 text-center max-w-2xl mx-auto">
        Our mission is to empower India's workforce by creating a unified, trustworthy, and accessible digital ecosystem for all micro-credentials.
      </p>

      <div className="space-y-6">
        <div className="p-6 bg-light-bg rounded-lg border border-border">
          <h2 className="text-2xl font-semibold text-primary mb-2">Our Vision</h2>
          <p className="text-text-secondary">
            SkillStack is designed to bridge the gap between learners, educational institutions, and employers. By aggregating micro-credentials and mapping them to the National Skill Qualifications Framework (NSQF), we provide a clear, standardized representation of a learner's capabilities. This brings transparency and credibility to the skills landscape, helping employers find the right talent and enabling learners to showcase their verified achievements.
          </p>
        </div>

        <div className="p-6 bg-light-bg rounded-lg border border-border">
          <h2 className="text-2xl font-semibold text-primary mb-2">Alignment with National Goals</h2>
          <p className="text-text-secondary">
            Our platform is developed in close alignment with the goals of the National Council for Vocational Education and Training (NCVET) and the Ministry of Skill Development and Entrepreneurship (MSDE). We are committed to supporting the Skill India mission by providing the digital infrastructure needed to manage, verify, and recognize skills acquired through formal and informal learning pathways.
          </p>
        </div>

        <div className="p-6 bg-light-bg rounded-lg border border-border">
          <h2 className="text-2xl font-semibold text-primary mb-2">How It Works</h2>
          <p className="text-text-secondary">
            Learners can upload credentials from various providers. Our system then works to verify these credentials against issuing authorities. Once verified, they are added to the learner's unified portfolio and mapped to an NSQF level. Employers can then search for candidates based on specific skills and NSQF levels, confident in the knowledge that the credentials they see are authentic and verified.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
