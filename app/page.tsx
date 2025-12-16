"use client";

import React, { useState } from 'react';
import { Check, Upload, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

interface CompanyInfo {
  uen: string;
  name: string;
}

interface ApplicantInfo {
  fullName: string;
  position: string;
  email: string;
  confirmEmail: string;
  mobile: string;
}

interface UploadedFile {
  id: string;
  name: string;
  status: 'success' | 'error';
  size: string;
  file?: File; // Added to store the actual file object
}

type Step = 1 | 2 | 3 | 4;

const App: React.FC = () => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [showSubmissions, setShowSubmissions] = useState(false);
  
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>({
    uen: '',
    name: ''
  });
  const [companyInfoTouched, setCompanyInfoTouched] = useState({
    uen: false,
    name: false
  });

  const [applicantInfo, setApplicantInfo] = useState<ApplicantInfo>({
    fullName: '',
    position: '',
    email: '',
    confirmEmail: '',
    mobile: ''
  });
  const [applicantInfoTouched, setApplicantInfoTouched] = useState({
    fullName: false,
    position: false,
    email: false,
    confirmEmail: false,
    mobile: false
  });

  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [termsAccepted, setTermsAccepted] = useState({
    authorized: false,
    matching: false,
    understanding: false,
    terms: false
  });

  const areAllTermsChecked = Object.values(termsAccepted).every(Boolean);

  const handleMasterCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = e.target.checked;
    setTermsAccepted({
      authorized: isChecked,
      matching: isChecked,
      understanding: isChecked,
      terms: isChecked,
    });
  };

  // Validation functions
  const validateUEN = (uen: string): boolean => {
    const uenRegex = /^\d{8}[A-Z]$/;
    return uenRegex.test(uen);
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateSingaporeMobile = (mobile: string): boolean => {
    const cleanMobile = mobile.replace(/\\s/g, '');
    const sgMobileRegex = /^(\+65)?[689]\d{7}$/;
    return sgMobileRegex.test(cleanMobile);
  };

  const isStep1Valid = (): boolean => {
    return validateUEN(companyInfo.uen) && companyInfo.name.trim() !== '';
  };

  const isStep2Valid = (): boolean => {
    return (
      applicantInfo.fullName.trim() !== '' &&
      applicantInfo.position.trim() !== '' &&
      validateEmail(applicantInfo.email) &&
      applicantInfo.email === applicantInfo.confirmEmail &&
      validateSingaporeMobile(applicantInfo.mobile)
    );
  };

  const isStep3Valid = (): boolean => {
    return uploadedFiles.length > 0 && uploadedFiles.every(f => f.status === 'success' && f.file);
  };

  const isStep4Valid = (): boolean => {
    return areAllTermsChecked;
  };

  const canProceedToStep = (step: Step): boolean => {
    if (step <= 1) return true;
    if (step === 2) return isStep1Valid();
    if (step === 3) return isStep1Valid() && isStep2Valid();
    if (step === 4) return isStep1Valid() && isStep2Valid() && isStep3Valid();
    return false;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles: UploadedFile[] = [];
    
    for (let i = 0; i < files.length && uploadedFiles.length + newFiles.length < 6; i++) {
      const file = files[i];
      const isPDF = file.type === 'application/pdf';
      
      newFiles.push({
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        status: isPDF ? 'success' : 'error',
        size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        file: file // Store the actual file object
      });
    }

    setUploadedFiles([...uploadedFiles, ...newFiles]);
  };

  const removeFile = (id: string) => {
    setUploadedFiles(uploadedFiles.filter(f => f.id !== id));
  };

  const handleSubmit = async () => {

    const formData = new FormData();
    formData.append('companyName', companyInfo.name);
    formData.append('companyUen', companyInfo.uen);
    formData.append('fullName', applicantInfo.fullName);
    formData.append('positionWithCompany', applicantInfo.position);
    formData.append('email', applicantInfo.email);
    formData.append('mobile', applicantInfo.mobile);

    uploadedFiles.forEach((file) => {
      if (file.file) {
        formData.append('files', file.file);
      }
    });

    try {
      const response = await axios.post('http://localhost:3001/api/sme-health-check', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log('Submission successful:', response.data);
      router.push('/submitted-health-checks'); // Redirect on success
    } catch (error) {
      console.error('Submission failed:', error);
      alert('Submission failed. Please try again.');
    }
  };



  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#000051] text-white py-6 px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="text-3xl font-bold">
              Credilinq<span className="text-pink-500">.</span>
            </div>
          </div>
          <h1 className="text-xl font-semibold">SME HealthCheck - Get Started</h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto py-8 px-4">
        <div className="bg-white rounded-lg shadow-lg p-8">
          
          {/* Step 1: Company Information */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4 bg-pink-50 p-4 rounded-lg">
              <div className="flex-shrink-0 w-8 h-8 bg-pink-500 text-white rounded-full flex items-center justify-center font-bold">
                1
              </div>
              <h2 className="text-xl font-bold text-pink-600">Company Information</h2>
            </div>
            
            <div className={`grid grid-cols-2 gap-6 ml-11 ${currentStep < 1 ? 'pointer-events-none opacity-50' : ''}`}>              <div>
                <input
                  type="text"
                  placeholder="Company UEN"
                  value={companyInfo.uen}
                  onChange={(e) => setCompanyInfo({ ...companyInfo, uen: e.target.value.toUpperCase() })}
                  onBlur={() => setCompanyInfoTouched(prev => ({ ...prev, uen: true }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  disabled={currentStep < 1}
                />
                {companyInfo.uen && !validateUEN(companyInfo.uen) && companyInfoTouched.uen && (
                  <p className="text-red-500 text-sm mt-1">Invalid UEN number</p>
                )}
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Company Name"
                  value={companyInfo.name}
                  onChange={(e) => setCompanyInfo({ ...companyInfo, name: e.target.value })}
                  onBlur={() => setCompanyInfoTouched(prev => ({ ...prev, name: true }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  disabled={currentStep < 1}
                />
                {companyInfo.name.trim() === '' && companyInfoTouched.name && (
                  <p className="text-red-500 text-sm mt-1">Company name cannot be empty</p>
                )}
              </div>
            </div>
          </div>

          {/* Step 2: Applicant Information */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4 bg-pink-50 p-4 rounded-lg">
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                canProceedToStep(2) ? 'bg-pink-500 text-white' : 'bg-gray-300 text-gray-500'
              }`}>
                2
              </div>
              <h2 className={`text-xl font-bold ${canProceedToStep(2) ? 'text-pink-600' : 'text-gray-400'}`}>
                Applicant Information
              </h2>
            </div>
            
            <div className={`ml-11 space-y-4 ${!canProceedToStep(2) ? 'pointer-events-none opacity-50' : ''}`}>              <div className="grid grid-cols-2 gap-6">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={applicantInfo.fullName}
                  onChange={(e) => setApplicantInfo({ ...applicantInfo, fullName: e.target.value })}
                  onBlur={() => setApplicantInfoTouched(prev => ({ ...prev, fullName: true }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  disabled={!canProceedToStep(2)}
                />
                {applicantInfo.fullName.trim() === '' && applicantInfoTouched.fullName && (
                  <p className="text-red-500 text-sm mt-1">Full name cannot be empty</p>
                )}
                <input
                  type="text"
                  placeholder="Position within company"
                  value={applicantInfo.position}
                  onChange={(e) => setApplicantInfo({ ...applicantInfo, position: e.target.value })}
                  onBlur={() => setApplicantInfoTouched(prev => ({ ...prev, position: true }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  disabled={!canProceedToStep(2)}
                />
                {applicantInfo.position.trim() === '' && applicantInfoTouched.position && (
                  <p className="text-red-500 text-sm mt-1">Position cannot be empty</p>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <input
                  type="email"
                  placeholder="Email Address"
                  value={applicantInfo.email}
                  onChange={(e) => setApplicantInfo({ ...applicantInfo, email: e.target.value })}
                  onBlur={() => setApplicantInfoTouched(prev => ({ ...prev, email: true }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  disabled={!canProceedToStep(2)}
                />
                {applicantInfo.email && !validateEmail(applicantInfo.email) && applicantInfoTouched.email && (
                  <p className="text-red-500 text-sm mt-1">Invalid email format</p>
                )}
                </div>
                <div>
                  <input
                  type="email"
                  placeholder="Re-enter Email Address"
                  value={applicantInfo.confirmEmail}
                  onChange={(e) => setApplicantInfo({ ...applicantInfo, confirmEmail: e.target.value })}
                  onBlur={() => setApplicantInfoTouched(prev => ({ ...prev, confirmEmail: true }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  disabled={!canProceedToStep(2)}
                />
                {applicantInfo.confirmEmail && applicantInfo.email !== applicantInfo.confirmEmail && applicantInfoTouched.confirmEmail && (
                  <p className="text-red-500 text-sm mt-1">Emails do not match</p>
                )}
                </div>
              </div>
              
              <p className="text-sm text-blue-600">The report will be delivered on this email address</p>
              
              <div className="w-1/2">
                <label className="block text-sm text-gray-600 mb-1">Mobile Number</label>
                <div className="flex gap-2">
                  <div className="flex items-center gap-2 px-3 py-3 border border-gray-300 rounded bg-gray-50">
                    <span className="text-xl">🇸🇬</span>
                    <span className="text-sm">+65</span>
                  </div>
                    <input
                      type="tel"
                      value={applicantInfo.mobile}
                      onChange={(e) => setApplicantInfo({ ...applicantInfo, mobile: e.target.value })}
                      onBlur={() => setApplicantInfoTouched(prev => ({ ...prev, mobile: true }))}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                      disabled={!canProceedToStep(2)}
                    />
                  </div>
                  {applicantInfo.mobile && !validateSingaporeMobile(applicantInfo.mobile) && applicantInfoTouched.mobile && (
                    <p className="text-red-500 text-sm mt-1">Invalid Singapore mobile number</p>
                  )}
              </div>
            </div>
          </div>

          {/* Step 3: Upload Documents */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4 bg-pink-50 p-4 rounded-lg">
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                canProceedToStep(3) ? 'bg-pink-500 text-white' : 'bg-gray-300 text-gray-500'
              }`}>
                3
              </div>
              <h2 className={`text-xl font-bold ${canProceedToStep(3) ? 'text-pink-600' : 'text-gray-400'}`}>
                Upload Documents
              </h2>
            </div>
            
            <div className={`ml-11 ${!canProceedToStep(3) ? 'pointer-events-none opacity-50' : ''}`}>              <div className="grid grid-cols-2 gap-6">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-pink-500 transition">
                  <input
                    type="file"
                    accept=".pdf"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                    disabled={uploadedFiles.length >= 6 || !canProceedToStep(3)}
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">Click to upload or drag and drop Bank Statements</p>
                    <p className="text-sm text-gray-400 mt-1">PDF only, max 6 files</p>
                  </label>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-start gap-2 text-sm text-gray-600">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <p>PDFs (not scanned copies) of company's operating bank current account(s) statements for the past 6 months. Example: If today is 16 Dec 25, then please upload bank statements from Jun 25 to Nov 25 (both months inclusive)</p>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-gray-600">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <p>If your company is multi-banked, then please upload 6 months bank statements for each bank account</p>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-gray-600">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <p>If your file is password protected, we request you to remove the password and upload the file to avoid submission failure</p>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-gray-600">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <p>In case if you are facing any issue while uploading bank statements. Please contact us on support@credilinq.ai</p>
                  </div>
                </div>
              </div>
              
              {uploadedFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  {uploadedFiles.map((file) => (
                    <div
                      key={file.id}
                      className={`flex items-center justify-between p-3 rounded ${
                        file.status === 'success' ? 'bg-green-50' : 'bg-red-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {file.status === 'success' ? (
                          <Check className="w-5 h-5 text-green-600" />
                        ) : (
                          <X className="w-5 h-5 text-red-600" />
                        )}
                        <span className={`text-sm ${file.status === 'success' ? 'text-green-700' : 'text-red-700'}`}>
                          {file.name} ({file.size})
                        </span>
                      </div>
                      <button
                        onClick={() => removeFile(file.id)}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>

          {/* Step 4: Terms & Conditions */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4 bg-pink-50 p-4 rounded-lg">
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                canProceedToStep(4) ? 'bg-pink-500 text-white' : 'bg-gray-300 text-gray-500'
              }`}>
                4
              </div>
              <h2 className={`text-xl font-bold ${canProceedToStep(4) ? 'text-pink-600' : 'text-gray-400'}`}>
                Terms & Conditions
              </h2>
            </div>
            
            <div className={`ml-11 space-y-4 ${!canProceedToStep(4) ? 'pointer-events-none opacity-50' : ''}`}>              <label className="flex items-start gap-3 cursor-pointer mb-4">
                <input
                  type="checkbox"
                  checked={areAllTermsChecked}
                  onChange={handleMasterCheckboxChange}
                  className="mt-1 w-4 h-4 text-pink-500 rounded focus:ring-pink-500"
                  disabled={!canProceedToStep(4)}
                />
                <span className="text-gray-700 font-semibold">Accept All Terms and Conditions</span>
              </label>
              
              <p className="text-gray-600 mb-4">
                By ticking, you are confirming that you have understood and are agreeing to the details mentioned:
              </p>
              
              <div className="flex items-start gap-3">
                {areAllTermsChecked ? <Check className="w-5 h-5 text-black-500 mt-1" /> : <div className="w-5 h-5 mt-1" />}
                <span className="text-gray-700">I confirm that I am the authorized person to upload bank statements on behalf of my company</span>
              </div>
              
              <div className="flex items-start gap-3">
                {areAllTermsChecked ? <Check className="w-5 h-5 text-black-500 mt-1" /> : <div className="w-5 h-5 mt-1" />}
                <span className="text-gray-700">I assure you that uploaded bank statements and provided company information match and are of the same company, if there is a mismatch then my report will not be generated</span>
              </div>
              
              <div className="flex items-start gap-3">
                {areAllTermsChecked ? <Check className="w-5 h-5 text-black-500 mt-1" /> : <div className="w-5 h-5 mt-1" />}
                <span className="text-gray-700">I understand that this is a general report based on the bank statements and Credilinq is not providing a solution or guiding me for my business growth</span>
              </div>
              
              <div className="flex items-start gap-3">
                {areAllTermsChecked ? <Check className="w-5 h-5 text-black-500 mt-1" /> : <div className="w-5 h-5 mt-1" />}
                <span className="text-gray-700">
                  I have read and understand the{' '}
                  <a
                    href="https://smehealthcheck.credilinq.ai/terms-and-conditions"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Terms & Conditions
                  </a>
                </span>
              </div>
            </div>
          </div>


          {/* Navigation Buttons */}
          <div className="flex justify-end items-center pt-6 border-t">
            
            { 
              <button
                onClick={handleSubmit}
                disabled={
                  (currentStep === 1 && !isStep1Valid()) ||
                  (currentStep === 2 && !isStep2Valid()) ||
                  (currentStep === 3 && !isStep3Valid())
                }
                className={`px-6 py-2 rounded font-medium ${
                  (currentStep === 1 && !isStep1Valid()) ||
                  (currentStep === 2 && !isStep2Valid()) ||
                  (currentStep === 3 && !isStep3Valid())
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-pink-500 text-white hover:bg-pink-600'
                }`}
              >
                Submit
              </button>
            
          
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
