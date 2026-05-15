import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DUMMY_LEARNERS } from '../constants';
import NotFoundPage from './NotFoundPage';
import { Credential } from '../types';
import CertificateModal from '../components/CertificateModal';

const VerifiedBadge: React.FC = () => {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-600">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
      <polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
  );
};

const LearnerProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const learner = DUMMY_LEARNERS.find(l => l.id === id);
  // Mock data with various issuers
  const mockCredentials: Credential[] = [
    {
      id: "cred_udemy_1",
      title: "Advanced JavaScript Development",
      provider: "Udemy",
      verified: true,
      status: "Approved",
      nsqfLevel: 6,
      issuedDate: "2023-08-15",
      dateAdded: "2023-08-20",
      viewable: true
    },
    {
      id: "cred_linkedin_1",
      title: "Project Management Essentials",
      provider: "LinkedIn Learning",
      verified: true,
      status: "Approved",
      nsqfLevel: 5,
      issuedDate: "2023-05-10",
      dateAdded: "2023-05-15",
      viewable: true
    },
    {
      id: "cred_edx_1",
      title: "Data Science Fundamentals",
      provider: "edX",
      verified: false,
      status: "Pending",
      nsqfLevel: 7,
      issuedDate: "2023-11-20",
      dateAdded: "2023-11-25",
      viewable: true
    },
    {
      id: "cred_pluralsight_1",
      title: "Cloud Architecture with AWS",
      provider: "Pluralsight",
      verified: true,
      status: "Approved",
      nsqfLevel: 8,
      issuedDate: "2023-09-05",
      dateAdded: "2023-09-10",
      viewable: true
    }
  ];

  const [addedCredentials, setAddedCredentials] = useState<Credential[]>(mockCredentials);
  const [selectedCertificate, setSelectedCertificate] = useState<Credential | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Load added credentials from localStorage and merge with mock data
  useEffect(() => {
    try {
      const credsRaw = localStorage.getItem('addedCredentials');
      if (credsRaw) {
        const creds = JSON.parse(credsRaw);
        setAddedCredentials([...mockCredentials, ...creds]);
      }
    } catch (err) {
      console.error('Failed to load credentials:', err);
    }
  }, []);

  if (!learner) {
    return <NotFoundPage />;
  }

  return (
    <>
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <Link to="/dashboard/employer" className="inline-flex items-center px-4 py-2 bg-white rounded-lg shadow-sm hover:bg-gray-50 transition-colors duration-200 text-primary font-medium">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
            <path d="m15 18-6-6 6-6"/>
          </svg>
          Back to Search
        </Link>
      </div>
      
      {/* Added Credentials Section */}
      {addedCredentials.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 text-primary">
              <circle cx="12" cy="8" r="7"/>
              <polyline points="8.21 13.89 7 23 12 17 17 23 15.79 13.88"/>
            </svg>
            Uploaded Credentials
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            {addedCredentials.map((cred, idx) => (
              <div key={idx} className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-gray-800">{cred.title}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    cred.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 
                    cred.status === 'Approved' ? 'bg-green-100 text-green-800' : 
                    'bg-red-100 text-red-800'
                  }`}>
                    {cred.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{cred.provider}</p>
                <p className="text-xs text-gray-500 mt-1">Issued: {cred.issuedDate}</p>
                
                {cred.certificateImage && (
                  <div className="mt-3">
                    <div className="relative group">
                      <img 
                        src={cred.certificateImage} 
                        alt={`${cred.title} Certificate`} 
                        className="h-32 w-full object-cover rounded-md border border-gray-200 cursor-pointer transition-all duration-300 group-hover:shadow-md" 
                        onClick={() => window.open(cred.certificateImage, '_blank')}
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 flex items-center justify-center transition-all duration-300 rounded-md">
                        <span className="text-white opacity-0 group-hover:opacity-100 text-sm font-medium">View Certificate</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Profile Header Card */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-6">
        <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-center md:text-left mb-4 md:mb-0">
              <h1 className="text-3xl font-bold text-gray-800">{learner.name}</h1>
              <p className="text-lg text-gray-600 mt-1">
                <span className="font-medium text-primary">{learner.target_role}</span>
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-white rounded-lg shadow-sm p-4 text-center w-32">
                <div className="text-xs text-gray-500 uppercase font-semibold">NSQF Level</div>
                <div className="text-3xl font-bold text-primary mt-1">{learner.average_nsqf.toFixed(1)}</div>
                <div className="text-xs text-gray-500 mt-1">Target: {learner.target_nsqf}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Skills Portfolio */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 text-primary">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
          Skills Portfolio
        </h2>

        <div className="space-y-6">
          {learner.categories.map(category => (
            <div key={category.id} className="border-b border-gray-100 pb-6 last:border-0 last:pb-0">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-800">{category.name}</h3>
                <div className="flex items-center gap-2">
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                    {category.completion_pct}% Complete
                  </span>
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                {category.skills.map(skill => (
                  <div key={skill.id} className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-gray-800 flex items-center gap-1">
                        {skill.name}
                        {skill.status === 'verified' && <VerifiedBadge />}
                      </h4>
                      <span className="bg-primary/10 text-primary px-2 py-1 rounded-full text-xs font-semibold">
                        NSQF {skill.nsqf}
                      </span>
                    </div>
                    
                    {skill.certificates.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {skill.certificates.map(cert => (
                          <div 
                            key={cert.id} 
                            className="bg-white p-3 rounded-lg shadow-sm cursor-pointer hover:shadow-md transition-all duration-300"
                            onClick={() => {
                              setSelectedCertificate({
                                id: cert.id,
                                title: cert.title,
                                provider: cert.provider,
                                nsqfLevel: null, // Setting to null as nsqf doesn't exist on CertificateDetail
                                status: cert.verified ? 'Verified' : 'Pending',
                                issuedDate: cert.completion_date,
                                certificateImage: (cert as any).certificateImage
                              });
                              setIsModalOpen(true);
                            }}
                          >
                            <div className="flex justify-between">
                              <div className="font-medium text-gray-800">{cert.title}</div>
                              {cert.verified ? (
                                <span className="text-green-600 text-xs font-semibold flex items-center">
                                  Verified <VerifiedBadge />
                                </span>
                              ) : (
                                <span className="text-yellow-600 text-xs font-semibold">Pending</span>
                              )}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              {cert.provider} • {cert.completion_date}
                            </div>
                            {/* Certificate Image Display */}
                            {(cert as any).certificateImage && (
                              <div className="mt-3">
                                <div 
                                  className="relative group cursor-pointer" 
                                  onClick={() => {
                                    setSelectedCertificate({
                                      id: cert.id,
                                      title: cert.title,
                                      provider: cert.provider,
                                      nsqfLevel: null, // Setting to null as nsqf doesn't exist on CertificateDetail
                                      status: cert.verified ? 'Verified' : 'Pending',
                                      issuedDate: cert.completion_date,
                                      certificateImage: (cert as any).certificateImage
                                    });
                                    setIsModalOpen(true);
                                  }}
                                >
                                  <img 
                                    src={(cert as any).certificateImage}
                                    alt={`${cert.title} Certificate`} 
                                    className="w-full h-32 object-cover rounded-md border border-gray-200 transition-all duration-300 group-hover:shadow-md" 
                                  />
                                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 flex items-center justify-center transition-all duration-300 rounded-md">
                                    <span className="text-white opacity-0 group-hover:opacity-100 text-sm font-medium px-3 py-1 bg-black bg-opacity-50 rounded-md">
                                      View Certificate
                                    </span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
    
    {selectedCertificate && (
      <CertificateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        certificate={selectedCertificate}
        isEmployerView={true}
      />
    )}
  </>
  );
};

export default LearnerProfilePage;
