import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QuizModal from '../components/QuizModal';

const AddCredentialPage: React.FC = () => {
  const [title, setTitle] = useState('');
  const [provider, setProvider] = useState('');
  const issuers = ['Coursera', 'Udemy', 'edX', 'Udacity', 'LinkedIn Learning', 'Pluralsight', 'Codecademy', 'FutureLearn', 'Khan Academy', 'Other'];
  const [certificateId, setCertificateId] = useState('');
  const [issuedDate, setIssuedDate] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [ocrText, setOcrText] = useState('');
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const [ocrError, setOcrError] = useState('');
  const [showQuiz, setShowQuiz] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files ? e.target.files[0] : null;
    setFile(selectedFile);

    if (selectedFile) {
      setIsOcrLoading(true);
      setOcrError('');
      setOcrText('');

      // Mock OCR API call with a 2-second delay
      setTimeout(() => {
        const mockExtractedText = `
Jun 17, 2022

Svilen Atanasov

has successfully completed the online, non-credit Professional
Certificate

IBM Data Analyst

This IBM Professional Certificate is earned after successfully
completing 9 courses on various topics in Data Analytics. The learner
understands the core principles of data analysis and has worked
hands-on with a variety of data sources, project scenarios, and data
analysis tools, including Excel, SQL, Relational Databases, Python,
Jupyter Notebooks, and Cognos Analytics, gaining practical experience
with data manipulation, data analysis, and data visualization. The
earner of this Certificate has demonstrated proficiency in applying
different analytical techniques by analyzing real-world datasets,
creating visualizations & interactive dashboards, and presenting
reports to share findings of data analysis, and is now equipped with
skills for an entry-level role in data analytics.

Rav Ahuja, Program
Director, IBM Skills
Network

Verify this certificate at:
https://coursera.org/verify/professional-cert/QWDVM2DLJNYP
        `.trim();

        setOcrText(mockExtractedText);
        setIsOcrLoading(false);
        
        // Parse OCR text to extract relevant information
        const parseOcrText = (text: string) => {
          // Extract certificate title - usually after "completed" and before explanation
          const titleMatch = text.match(/completed.*?\n\n(.*?)\n/s);
          const extractedTitle = titleMatch ? titleMatch[1].trim() : '';
          
          // Extract provider - usually the organization name before "Certificate"
          const providerMatch = text.match(/(.*?)\s+(?:Professional\s+)?Certificate/i);
          const extractedProvider = providerMatch ? providerMatch[1].trim() : '';
          
          // Extract certificate ID - usually after "verify" and contains alphanumeric characters
          const certIdMatch = text.match(/verify.*?([A-Z0-9]{10,})/i);
          const extractedCertId = certIdMatch ? certIdMatch[1].trim() : '';
          
          // Extract date - look for date format
          const dateMatch = text.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}(?:,)?\s+\d{4}/i);
          let extractedDate = '';
          if (dateMatch) {
            // Ensure the date string has a comma for proper parsing
            let dateStr = dateMatch[0];
            if (!dateStr.includes(',')) {
              const parts = dateStr.split(' ');
              if (parts.length >= 3) {
                dateStr = `${parts[0]} ${parts[1]}, ${parts[2]}`;
              }
            }
            
            const date = new Date(dateStr);
            if (!isNaN(date.getTime())) {
              extractedDate = date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
            } else {
              // Manual parsing as fallback
              const months = {Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11};
              const parts = dateStr.split(/[\s,]+/);
              if (parts.length >= 3) {
                const month = months[parts[0] as keyof typeof months];
                const day = parseInt(parts[1]);
                const year = parseInt(parts[2]);
                if (month !== undefined && !isNaN(day) && !isNaN(year)) {
                  const manualDate = new Date(year, month, day);
                  extractedDate = manualDate.toISOString().split('T')[0];
                }
              }
            }
          }
          
          return {
            title: extractedTitle,
            provider: extractedProvider,
            certificateId: extractedCertId,
            issuedDate: extractedDate
          };
        };
        
        // Extract information and auto-fill form fields
        const extractedInfo = parseOcrText(mockExtractedText);
        
        if (extractedInfo.title) setTitle(extractedInfo.title);
        // Set provider to Coursera after certificate upload
        setProvider("Coursera");
        if (extractedInfo.certificateId) setCertificateId(extractedInfo.certificateId);
        if (extractedInfo.issuedDate) setIssuedDate(extractedInfo.issuedDate);
        
        // Trigger the quiz after OCR is 'done'
        setShowQuiz(true);
      }, 2000);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file) {
      alert('Please upload a certificate image');
      return;
    }
    
    // Create a certificate image URL (in a real app, this would be an upload to a server)
    // For demo purposes, we'll convert the file to a data URL to ensure it persists
    const reader = new FileReader();
    reader.onload = (event) => {
      const certificateImageUrl = event.target?.result as string;
      
      // Create a new credential object
      const newCredential: any = {
        id: `cred_${Date.now()}`,
        title,
        provider,
        certificateId,
        issuedDate,
        certificateImage: certificateImageUrl,
        verified: false,
        status: 'Pending',
        nsqfLevel: 5, // Default level
        dateAdded: new Date().toISOString(),
        viewable: true // Flag to indicate this certificate can be viewed
      };
      
      console.log('New credential added:', newCredential);
      
      // Save to localStorage (in a real app, this would be an API call)
      try {
        const existingCredsRaw = localStorage.getItem('addedCredentials');
        const existingCreds = existingCredsRaw ? JSON.parse(existingCredsRaw) : [];
        const updatedCreds = [...existingCreds, newCredential];
        localStorage.setItem('addedCredentials', JSON.stringify(updatedCreds));
      } catch (err) {
        console.error('Failed to save credential:', err);
      }
      
      alert('Credential submitted for verification!');
      navigate('/dashboard/learner');
    };
    
    reader.readAsDataURL(file);
  };

  return (
    <>
      {showQuiz && <QuizModal onClose={() => setShowQuiz(false)} />}
      <div className="max-w-3xl mx-auto bg-white p-8">
        <h1 className="text-4xl font-bold text-black mb-8 text-center">Add New Credential</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {[ 
            { label: 'Credential Title', value: title, setter: setTitle, placeholder: 'e.g., Python for Everybody', type: 'text' },
            // Provider is now handled separately with a dropdown
            { label: 'Certificate ID (Optional)', value: certificateId, setter: setCertificateId, placeholder: 'Enter the certificate identifier', type: 'text' },
            { label: 'Date Issued', value: issuedDate, setter: setIssuedDate, placeholder: '', type: 'date' },
          ].map(field => (
            <div key={field.label}>
              <label className="block text-black font-medium mb-2">{field.label}</label>
              <input
                type={field.type}
                value={field.value}
                onChange={(e) => field.setter(e.target.value)}
                className="w-full p-3.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-300 hover:border-gray-400"
                placeholder={field.placeholder}
                required={field.label !== 'Certificate ID (Optional)'}
              />
            </div>
          ))}
          
          {/* Provider/Issuer Text Input */}
          <div>
            <label className="block text-black font-medium mb-2">Provider / Issuer</label>
            <input
              type="text"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full p-3.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-300 hover:border-gray-400"
              required
              placeholder="Certificate issuer"
            />
          </div>

          <div>
            <label className="block text-black font-medium mb-2">Upload Certificate (PDF, JPG)</label>
            <input
              type="file"
              onChange={handleFileChange}
              className="w-full text-sm text-gray-500 file:mr-4 file:py-3 file:px-5 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary-hover transition-colors duration-300 cursor-pointer"
              accept=".pdf,.jpg,.jpeg,.png"
            />
          </div>

          {(isOcrLoading || ocrText || ocrError) && (
            <div className="pt-2">
              <label className="block text-black font-medium mb-2">Extracted Text (from OCR)</label>
              {isOcrLoading && <div className="flex items-center text-gray-500"><div className='animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-3'></div>Extracting text...</div>}
              {ocrError && <p className="text-red-500">{ocrError}</p>}
              {ocrText && (
                <textarea
                  readOnly
                  value={ocrText}
                  className="w-full p-3.5 border border-gray-300 rounded-lg bg-gray-50 h-40 resize-none mt-1 focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-300"
                />
              )}
            </div>
          )}

          <div className="flex justify-end space-x-4 pt-6">
              <button type="button" onClick={() => navigate(-1)} className="px-8 py-3 rounded-lg font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 transition-all duration-300">
                  Cancel
              </button>
              <button type="submit" className="px-8 py-3 rounded-lg font-semibold text-white bg-primary hover:bg-primary-hover transition-all duration-300">
                  Submit for Verification
              </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default AddCredentialPage;
