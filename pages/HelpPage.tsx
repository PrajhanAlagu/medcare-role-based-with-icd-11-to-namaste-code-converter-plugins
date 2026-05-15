import React from 'react';

const FaqItem: React.FC<{ question: string; answer: string }> = ({ question, answer }) => (
  <details className="border-b border-border py-4 group">
    <summary className="font-semibold text-lg cursor-pointer text-text-primary hover:text-primary transition-colors list-none flex justify-between items-center">
      {question}
      <svg className="w-5 h-5 group-open:rotate-180 transition-transform" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
    </summary>
    <p className="mt-2 text-text-secondary pl-2">
      {answer}
    </p>
  </details>
);

const HelpPage: React.FC = () => {
  const faqs = [
    {
      question: 'What is SkillStack?',
      answer: 'SkillStack is a micro-credential aggregator platform that allows you to collect all your digital certificates in one place, get them verified, and showcase them to potential employers.',
    },
    {
      question: 'What is NSQF?',
      answer: 'The National Skill Qualifications Framework (NSQF) is a quality assurance framework that organizes qualifications according to a series of levels of knowledge, skills, and aptitude. Mapping your credentials to NSQF levels makes your skills easily understandable to employers across India.',
    },
    {
      question: 'How do I add a new credential?',
      answer: 'As a learner, log in to your dashboard and click the "Add Credential" button in the sidebar. You will be prompted to fill in the details of your credential and upload the certificate file for verification.',
    },
    {
      question: 'How long does verification take?',
      answer: 'Verification times can vary depending on the issuing provider. You can check the status of your submissions on the "Verification Status" page in your dashboard. You will see a "Pending", "Verified", or "Rejected" status for each credential.',
    },
    {
      question: 'How can employers find me?',
      answer: 'Employers use the platform to search for candidates with specific skills and NSQF levels. When your credentials are verified, your public profile becomes discoverable to employers whose search criteria match your skills.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-lg border border-border">
      <h1 className="text-4xl font-bold text-text-primary mb-6 text-center">Frequently Asked Questions</h1>
      <div className="divide-y divide-border">
        {faqs.map((faq, index) => (
          <FaqItem key={index} question={faq.question} answer={faq.answer} />
        ))}
      </div>
    </div>
  );
};

export default HelpPage;
