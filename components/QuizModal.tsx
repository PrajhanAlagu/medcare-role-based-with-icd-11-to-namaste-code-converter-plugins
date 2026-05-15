import React, { useState, useEffect } from 'react';
import { MOCK_QUIZ_DATA, MCQ } from '../constants/quizData';
import { CertificateModal } from './CertificateModal';

interface QuizModalProps {
  onClose: () => void;
}

const QuizModal: React.FC<QuizModalProps> = ({ onClose }) => {
  const [questions, setQuestions] = useState<MCQ[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: string]: string }>({});
  const [score, setScore] = useState<number | null>(null);
  const [showCertificate, setShowCertificate] = useState(false);
  const [certificate, setCertificate] = useState(null);
  const [blockchainStatus, setBlockchainStatus] = useState<{
    status: 'idle' | 'processing' | 'success' | 'error';
    message: string;
    hash?: string;
  }>({ status: 'idle', message: '' });

  // Create a recent ISO timestamp with random offset (up to maxDays)
  const randomRecentISO = (maxDays = 7) => {
    const ms = Math.floor(Math.random() * maxDays * 24 * 60 * 60 * 1000) // random days
            + Math.floor(Math.random() * 6 * 60 * 60 * 1000); // plus up to 6 hours
    return new Date(Date.now() - ms).toISOString();
  };

  useEffect(() => {
    // Shuffle questions for a random order
    setQuestions(MOCK_QUIZ_DATA.sort(() => Math.random() - 0.5));
  }, []);

  const handleAnswerSelect = (questionId: string, answer: string) => {
    setSelectedAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = () => {
    let correctAnswers = 0;
    questions.forEach(q => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correctAnswers++;
      }
    });
    const finalScore = (correctAnswers / questions.length) * 100;
    setScore(finalScore);

    // Persist mock assessment details
    try {
      const assessmentsRaw = localStorage.getItem('mockAssessments');
      const assessments = assessmentsRaw ? JSON.parse(assessmentsRaw) : [];
      assessments.push({
        id: `assess_${Date.now()}`,
        certificateTitle: 'IBM Data Analyst',
        scorePct: Math.round(finalScore),
        dateISO: randomRecentISO(7),
      });
      localStorage.setItem('mockAssessments', JSON.stringify(assessments));

      // Persist per-skill score snapshot
      const bySkill: Record<string, { correct: number; total: number }> = {};
      questions.forEach(q => {
        if (!bySkill[q.skillArea]) bySkill[q.skillArea] = { correct: 0, total: 0 };
        bySkill[q.skillArea].total += 1;
        if (selectedAnswers[q.id] === q.correctAnswer) bySkill[q.skillArea].correct += 1;
      });
      const skillScoresEntry = Object.keys(bySkill).map(skill => ({
        id: `skill_${skill}_${Date.now()}`,
        skill,
        scorePct: Math.round((bySkill[skill].correct / bySkill[skill].total) * 100),
        dateISO: randomRecentISO(10),
      }));
      const skillScoresRaw = localStorage.getItem('skillScores');
      const skillScores = skillScoresRaw ? JSON.parse(skillScoresRaw) : [];
      localStorage.setItem('skillScores', JSON.stringify([...skillScores, ...skillScoresEntry]));

      // If strong score (>= 80), add a verified credential to be shown on dashboard
      if (finalScore >= 80) {
        const addedCredsRaw = localStorage.getItem('addedCredentials');
        const addedCreds = addedCredsRaw ? JSON.parse(addedCredsRaw) : [];
        
        // Create credential with unique ID
        const credentialId = `c_mock_${Date.now()}`;
        const newCredential = {
          id: credentialId,
          credential_id: credentialId,
          title: 'IBM Data Analyst',
          provider: 'Coursera',
          issuer: 'NCVET',
          recipient_name: localStorage.getItem('userName') || 'Current User',
          recipient_id: localStorage.getItem('userId') || `user_${Date.now()}`,
          nsqf_level: 6,
          status: 'Verified',
          issue_date: '2022-06-16', // Fixed date: 16 Jun 2022
          issuedDate: '2022-06-16', // Adding issuedDate field for compatibility
          skills: ['Data Analysis', 'SQL', 'Data Visualization', 'Statistics'],
          blockchain_hash: '',
          blockchain_verified: false,
          blockchain_timestamp: '',
          certificate_image: ''  // Removed the certificate image
        };
        
        // Set the certificate to show in the modal
        setCertificate(newCredential);
        
        // Import blockchain utilities
        import('../utils/blockchainUtils').then(async ({ processCertificateForBlockchain }) => {
          try {
            // Show blockchain verification in progress
            setBlockchainStatus({ status: 'processing', message: 'Generating certificate hash...' });
            
            // Process certificate for blockchain
            const blockchainResult = await processCertificateForBlockchain(newCredential);
            
            // Add blockchain verification data to credential
            newCredential.blockchain_hash = blockchainResult.transactionId;
            newCredential.blockchain_verified = blockchainResult.verified;
            newCredential.blockchain_timestamp = blockchainResult.timestamp;
            
            // Update blockchain verification status
            setBlockchainStatus({ 
              status: blockchainResult.verified ? 'success' : 'error',
              message: blockchainResult.verified 
                ? 'Certificate successfully verified on blockchain!' 
                : 'Certificate verification failed.',
              hash: blockchainResult.transactionId
            });
            
            // Save updated credential
            addedCreds.push(newCredential);
            localStorage.setItem('addedCredentials', JSON.stringify(addedCreds));
            
            console.log('Certificate created and verified on blockchain:', blockchainResult);
          } catch (error) {
            console.error('Error processing certificate for blockchain:', error);
            // Still save the credential even if blockchain verification fails
            addedCreds.push(newCredential);
            localStorage.setItem('addedCredentials', JSON.stringify(addedCreds));
          }
        });
      }
    } catch {}
  };

  const getFeedback = () => {
    if (score === null) return null;
    if (score >= 80) return { message: 'Excellent! Your skills are strong.', color: 'text-green-500' };
    if (score >= 50) return { message: 'Good effort! Some skills may need reinforcement.', color: 'text-yellow-500' };
    return { message: 'Needs improvement. We recommend reviewing the material.', color: 'text-red-500' };
  };

  if (questions.length === 0) {
    return null; // Or a loading spinner
  }

  const currentQuestion = questions[currentQuestionIndex];
  const feedback = getFeedback();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-2xl transform transition-all duration-300 scale-100">
        {score === null ? (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Knowledge Check</h2>
            <p className='text-gray-600 mb-6'>Based on the "IBM Data Analyst" certificate, here is a quick assessment.</p>
            
            <div className='mb-6'>
              <p className="font-semibold text-lg text-gray-700">{currentQuestion.question}</p>
              <p className='text-sm text-gray-500 mb-4'>Skill Area: {currentQuestion.skillArea}</p>
              <div className="space-y-3">
                {currentQuestion.options.map(option => (
                  <label key={option} className={`block w-full p-4 rounded-lg border cursor-pointer transition-all duration-200 ${selectedAnswers[currentQuestion.id] === option ? 'bg-blue-100 border-blue-500' : 'bg-gray-50 hover:bg-gray-100 border-gray-200'}`}>
                    <input
                      type="radio"
                      name={currentQuestion.id}
                      value={option}
                      checked={selectedAnswers[currentQuestion.id] === option}
                      onChange={() => handleAnswerSelect(currentQuestion.id, option)}
                      className="hidden"
                    />
                    {option}
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center">
              <p className='text-gray-500'>Question {currentQuestionIndex + 1} of {questions.length}</p>
              {
                currentQuestionIndex < questions.length - 1 ? (
                  <button 
                    onClick={() => setCurrentQuestionIndex(i => i + 1)}
                    className="px-6 py-2.5 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm"
                    disabled={!selectedAnswers[currentQuestion.id]}>
                      Next
                  </button>
                ) : (
                  <button 
                    onClick={handleSubmit}
                    className="px-6 py-2.5 rounded-lg font-semibold text-white bg-green-600 hover:bg-green-700 transition-colors shadow-sm"
                    disabled={!selectedAnswers[currentQuestion.id]}>
                      Submit
                  </button>
                )
              }
            </div>
          </div>
        ) : (
          <div className='text-center'>
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Assessment Complete!</h2>
            <p className='text-5xl font-bold mb-4'>{score.toFixed(0)}%</p>
            {feedback && <p className={`text-lg font-semibold ${feedback.color}`}>{feedback.message}</p>}
            
            {score >= 80 && (
              <div className="mt-6">
                <p className="text-green-600 font-medium mb-4">Congratulations! You've earned a certificate.</p>
                <button 
                  onClick={() => setShowCertificate(true)} 
                  className="px-6 py-2.5 rounded-lg font-semibold text-white bg-green-600 hover:bg-green-700 transition-colors shadow-sm"
                >
                  View Certificate
                </button>
              </div>
            )}
            
            <button onClick={onClose} className="mt-8 px-8 py-3 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-md">
              Close
            </button>
            
            {/* Certificate Modal */}
            {certificate && (
              <CertificateModal
                isOpen={showCertificate}
                onClose={() => setShowCertificate(false)}
                certificate={certificate}
                showAfterQuiz={true}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizModal;
