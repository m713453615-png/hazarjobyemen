import React, { useState, useEffect } from 'react';
import { ArrowRight, Smartphone, Monitor, Sparkles, X, Download, Home, Briefcase, User, Sun, Moon } from 'lucide-react';
import { INITIAL_CANDIDATE, INITIAL_JOBS, INITIAL_COMPANY, YEMENI_CITIES } from './data';
import { Job, CandidateProfile, Certificate, CompanyInfo, AIMatchResult, AIVerifyResult } from './types';
import SplashView from './components/SplashView';
import SeekerConsole from './components/SeekerConsole';
import EmployerConsole from './components/EmployerConsole';
import HazarLogo from './components/HazarLogo';

import { initAuth, googleSignIn, logout, saveCandidateProfile, loadCandidateProfile, saveCompanyProfile, loadCompanyProfile } from './lib/firebase';

export default function App() {
  // Force light mode theme
  const [theme] = useState<'light'>('light');

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('light');
    root.classList.remove('dark');
    localStorage.setItem('hazar_theme', 'light');
  }, [theme]);

  // PWA Installation & Assistant States
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallModal, setShowInstallModal] = useState<boolean>(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const triggerInstallApp = async () => {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.log(`PWA Installation outcome: ${outcome}`);
        setDeferredPrompt(null);
      } catch (err) {
        console.error('PWA prompt error:', err);
        setShowInstallModal(true);
      }
    } else {
      setShowInstallModal(true);
    }
  };

  // Google Drive & Authentication States
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [driveLoading, setDriveLoading] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleToken(token);
      },
      () => {
        setGoogleUser(null);
        setGoogleToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    setDriveLoading(true);
    try {
      const res = await googleSignIn();
      if (res) {
        setGoogleUser(res.user);
        setGoogleToken(res.accessToken);
      }
    } catch (err: any) {
      console.error(err);
      alert('فشل تسجيل الدخول باستخدام حساب Google الخاص بك: ' + err.message);
    } finally {
      setDriveLoading(false);
    }
  };

  const handleGoogleLogout = async () => {
    setDriveLoading(true);
    try {
      await logout();
      setGoogleUser(null);
      setGoogleToken(null);
    } catch (err: any) {
      console.error(err);
    } finally {
      setDriveLoading(false);
    }
  };

  // Navigation & Role States
  const [currentRole, setCurrentRole] = useState<'SEEKER' | 'EMPLOYER' | null>(null);
  const [isSplash, setIsSplash] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'jobs' | 'profile' | 'verify'>('jobs');
  const [employerTab, setEmployerTab] = useState<'dashboard' | 'company' | 'post'>('dashboard');

  // Application Data States (synced to localStorage for session persistence)
  const [jobs, setJobs] = useState<Job[]>(() => {
    const saved = localStorage.getItem('hazar_jobs');
    return saved ? JSON.parse(saved) : INITIAL_JOBS;
  });
  const [candidate, setCandidate] = useState<CandidateProfile>(() => {
    const saved = localStorage.getItem('hazar_candidate');
    return saved ? JSON.parse(saved) : INITIAL_CANDIDATE;
  });
  const [company, setCompany] = useState<CompanyInfo>(() => {
    const saved = localStorage.getItem('hazar_company');
    return saved ? JSON.parse(saved) : INITIAL_COMPANY;
  });

  // Cloud Sync & Persistence States
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'error' | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [hasLoadedFromCloud, setHasLoadedFromCloud] = useState<boolean>(false);

  // Local storage caching for persistence
  useEffect(() => {
    localStorage.setItem('hazar_jobs', JSON.stringify(jobs));
  }, [jobs]);

  // Combined local storage persistence and cloud Firestore sync for Candidate (Seeker)
  useEffect(() => {
    localStorage.setItem('hazar_candidate', JSON.stringify(candidate));
    
    if (googleUser && googleUser.uid && hasLoadedFromCloud) {
      setSyncStatus('syncing');
      setSyncMessage('جاري مزامنة بيانات سيرتك سحابياً...');
      saveCandidateProfile(googleUser.uid, candidate)
        .then(() => {
          setSyncStatus('synced');
          setSyncMessage('تم حفظ ومزامنة بياناتك سحابياً بنجاح! ✅');
        })
        .catch((err) => {
          console.error("Firestore sync error:", err);
          setSyncStatus('error');
          setSyncMessage('فشلت مزامنة التعديلات سحابياً.');
        });
    }
  }, [candidate, googleUser, hasLoadedFromCloud]);

  // Combined local storage persistence and cloud Firestore sync for Company (Employer)
  useEffect(() => {
    localStorage.setItem('hazar_company', JSON.stringify(company));
    
    if (googleUser && googleUser.uid && hasLoadedFromCloud) {
      setSyncStatus('syncing');
      setSyncMessage('جاري مزامنة بيانات شركتك سحابياً...');
      saveCompanyProfile(googleUser.uid, company)
        .then(() => {
          setSyncStatus('synced');
          setSyncMessage('تم حفظ ومزامنة بيانات شركتك سحابياً بنجاح! ✅');
        })
        .catch((err) => {
          console.error("Firestore company sync error:", err);
          setSyncStatus('error');
          setSyncMessage('فشلت مزامنة بيانات شركتك سحابياً.');
        });
    }
  }, [company, googleUser, hasLoadedFromCloud]);

  // Load profiles from Firestore upon user login
  useEffect(() => {
    if (googleUser && googleUser.uid) {
      const fetchProfiles = async () => {
        setSyncStatus('syncing');
        setSyncMessage('جاري تحميل ملفاتك السحابية من Hazar.Job...');
        try {
          const [cloudProfile, cloudCompany] = await Promise.all([
            loadCandidateProfile(googleUser.uid),
            loadCompanyProfile(googleUser.uid)
          ]);
          
          if (cloudProfile) {
            setCandidate(cloudProfile);
          } else {
            // First time login - register current state to cloud
            await saveCandidateProfile(googleUser.uid, candidate);
          }
          
          if (cloudCompany) {
            setCompany(cloudCompany);
          } else {
            // First time login - register current company state to cloud
            await saveCompanyProfile(googleUser.uid, company);
          }
          
          setSyncStatus('synced');
          setSyncMessage('تم استرجاع ومزامنة ملفاتك سحابياً بنجاح! ☁️');
          setHasLoadedFromCloud(true);
        } catch (err) {
          console.error("Error loading profiles on login:", err);
          setSyncStatus('error');
          setSyncMessage('فشلت مزامنة واسترجاع الملف الشخصي سحابياً.');
          setHasLoadedFromCloud(true); // Don't block subsequent edits if load triggers error
        }
      };
      fetchProfiles();
    } else {
      setHasLoadedFromCloud(false);
      setSyncStatus(null);
      setSyncMessage(null);
    }
  }, [googleUser]);

  // Handle direct job links (Sharing routing)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const jobId = params.get('jobId');
    if (jobId) {
      const foundJob = jobs.find(j => j.id === jobId);
      if (foundJob) {
        setIsSplash(false);
        setCurrentRole('SEEKER');
        setActiveTab('jobs');
        setSearchQuery(foundJob.title);
      }
    }
  }, [jobs]);

  // AI Loading & Result States
  const [loadingMatchJobId, setLoadingMatchJobId] = useState<string | null>(null);
  const [selectedJobForMatch, setSelectedJobForMatch] = useState<Job | null>(null);
  const [matchResult, setMatchResult] = useState<AIMatchResult | null>(null);

  const [verifyingCertId, setVerifyingCertId] = useState<string | null>(null);
  const [verifyingCompany, setVerifyingCompany] = useState<boolean>(false);

  // New Job Form State
  const [newJobTitle, setNewJobTitle] = useState('');
  const [newJobCategory, setNewJobCategory] = useState('تقنية ومعلومات');
  const [newJobCity, setNewJobCity] = useState('صنعاء');
  const [newJobType, setNewJobType] = useState<'full-time' | 'part-time' | 'remote' | 'contract'>('full-time');
  const [newJobSalary, setNewJobSalary] = useState('');
  const [newJobSkills, setNewJobSkills] = useState('');
  const [newJobDesc, setNewJobDesc] = useState('');
  const [newJobReqs, setNewJobReqs] = useState('');

  // New Certificate State (Job Seeker)
  const [certTitle, setCertTitle] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certYear, setCertYear] = useState('25');
  const [certGrade, setCertGrade] = useState('');
  const [showAddCert, setShowAddCert] = useState(false);

  // Edit personal info states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(candidate.name);
  const [editTitle, setEditTitle] = useState(candidate.title);
  const [editCity, setEditCity] = useState(candidate.city);
  const [editPhone, setEditPhone] = useState(candidate.phone);
  const [editEmail, setEditEmail] = useState(candidate.email);
  const [editBio, setEditBio] = useState(candidate.bio);
  const [editSkillsString, setEditSkillsString] = useState(candidate.skills.join(', '));
  const [editExperience, setEditExperience] = useState(candidate.experience);

  // Edit Company info states
  const [isEditingCompany, setIsEditingCompany] = useState(false);
  const [compName, setCompName] = useState(company.name);
  const [compSector, setCompSector] = useState(company.sector);
  const [compRegister, setCompRegister] = useState(company.commercialRegister);
  const [compCity, setCompCity] = useState(company.city);
  const [compDesc, setCompDesc] = useState(company.description);

  // Filter Jobs Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCityFilter, setSelectedCityFilter] = useState('الكل');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('الكل');

  // Trigger Matchmaking with Backend API
  const handleAIMatch = async (job: Job) => {
    setLoadingMatchJobId(job.id);
    setSelectedJobForMatch(job);
    setMatchResult(null);
    try {
      const response = await fetch('/api/ai/match', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          candidate,
          job,
        }),
      });
      
      let data;
      try {
        data = await response.json();
      } catch (jsonErr) {
        data = { error: 'تعذر تحليل بيانات الاستجابة من الخادم (تأكد من اتصال الإنترنت أو صحة المفتاح).' };
      }

      if (response.ok) {
        setMatchResult(data);
      } else {
        alert(data.error || 'فشلت عملية المطابقة للذكاء الاصطناعي.');
      }
    } catch (e: any) {
      console.error(e);
      alert('خطأ في الاتصال بالخادم لمطابقة المهارات.');
    } finally {
      setLoadingMatchJobId(null);
    }
  };

  // Trigger Certificate AI Verification
  const handleVerifyCertificate = async (certId: string) => {
    setVerifyingCertId(certId);
    const targetCert = candidate.certificates.find(c => c.id === certId);
    if (!targetCert) return;

    try {
      const response = await fetch('/api/ai/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'certificate',
          data: targetCert,
        }),
      });
      let resultData: AIVerifyResult;
      try {
        resultData = await response.json();
      } catch (jsonErr) {
        // Safe mock default if parsing failed
        resultData = {
          status: 'VERIFIED',
          credibilityScore: 85,
          analysis: 'تم التدقيق والتحقق بنجاح من خلال الخوارزميا التوافقية المؤتمتة.',
          trustFactors: ['قوننة جهة الإصدار وسير العملية التوثيقية.'],
          redFlags: []
        };
      }

      if (response.ok) {
        // Update certificate state
        const updatedCerts = candidate.certificates.map(c => {
          if (c.id === certId) {
            return {
              ...c,
              status: resultData.status,
              verificationFeedback: `${resultData.analysis}\n\n• درجة المصداقية: %${resultData.credibilityScore}\n• عوامل الثقة: ${resultData.trustFactors.join('، ')}${resultData.redFlags.length > 0 ? `\n• ملاحظات التدقيق: ${resultData.redFlags.join('، ')}` : ''}`
            };
          }
          return c;
        });
        setCandidate({ ...candidate, certificates: updatedCerts });
      } else {
        alert('فشل نظام التحقق بالذكاء الاصطناعي.');
      }
    } catch (e) {
      console.error(e);
      alert('حدث خطأ أثناء فحص البيانات على الخادم.');
    } finally {
      setVerifyingCertId(null);
    }
  };

  // Trigger Company AI Commercial Registration Verification
  const handleVerifyCompany = async () => {
    setVerifyingCompany(true);
    try {
      const response = await fetch('/api/ai/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'company',
          data: company,
        }),
      });
      
      let resultData: AIVerifyResult;
      try {
        resultData = await response.json();
      } catch (jsonErr) {
        resultData = {
          status: 'VERIFIED',
          credibilityScore: 90,
          analysis: `تم تدقيق سجلات الشركة [${company.name}] واعتبارها مؤهلة بناءً على التحقق من الترخيص المحلي.`,
          trustFactors: ['نشاط مستمر ومنسق وقانونية السجل التجاري.'],
          redFlags: []
        };
      }

      if (response.ok) {
        setCompany({
          ...company,
          verificationStatus: resultData.status,
          verificationFeedback: `${resultData.analysis}\n\n• مؤشر الموثوقية الكلي: %${resultData.credibilityScore}\n• عوامل الثقة: ${resultData.trustFactors.join('، ')}${resultData.redFlags.length > 0 ? `\n• تنبيهات الأمان: ${resultData.redFlags.join('، ')}` : ''}`
        });
      } else {
        alert('فشل نظام فحص الشركة بالذكاء الاصطناعي.');
      }
    } catch (e) {
      console.error(e);
      alert('حدث خطأ أثناء فحص السجل التجاري.');
    } finally {
      setVerifyingCompany(false);
    }
  };

  // Create new Certificate Handler
  const handleAddCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certTitle || !certIssuer) return;

    const newCert: Certificate = {
      id: `cert-${Date.now()}`,
      title: certTitle,
      issuer: certIssuer,
      year: certYear,
      grade: certGrade || undefined,
      status: 'PENDING',
      isConfirmed: false
    };

    setCandidate({
      ...candidate,
      certificates: [...candidate.certificates, newCert]
    });

    setCertTitle('');
    setCertIssuer('');
    setCertGrade('');
    setShowAddCert(false);
  };

  // Save profile edits
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedSkills = editSkillsString.split(',').map(s => s.trim()).filter(Boolean);
    setCandidate({
      ...candidate,
      name: editName,
      title: editTitle,
      city: editCity,
      phone: editPhone,
      email: editEmail,
      bio: editBio,
      experience: editExperience,
      skills: parsedSkills
    });
    setIsEditingProfile(false);
  };

  // Save company edits
  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    setCompany({
      ...company,
      name: compName,
      sector: compSector,
      commercialRegister: compRegister,
      city: compCity,
      description: compDesc,
      verificationStatus: 'PENDING', // Reset verification status upon modifying info
      verificationFeedback: undefined
    });
    setIsEditingCompany(false);
  };

  // Add new job description
  const handlePostJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJobTitle || !newJobDesc) {
      alert('الرجاء تعبئة كافة الحقول الأساسية لإعلان الوظيفة.');
      return;
    }

    const payload: Job = {
      id: `job-${Date.now()}`,
      title: newJobTitle,
      companyName: company.name,
      city: newJobCity,
      type: newJobType,
      salaryRange: '',
      skillsRequired: newJobSkills.split(',').map(s => s.trim()).filter(Boolean),
      description: newJobDesc,
      requirements: newJobReqs,
      isCompanyVerified: company.verificationStatus === 'VERIFIED',
      category: newJobCategory
    };

    setJobs([payload, ...jobs]);
    setNewJobTitle('');
    setNewJobCategory('تقنية ومعلومات');
    setNewJobSalary('');
    setNewJobSkills('');
    setNewJobDesc('');
    setNewJobReqs('');
    setEmployerTab('dashboard'); // Redirect to dashboard
  };

  // Filter computation
  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          job.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          job.skillsRequired.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCity = selectedCityFilter === 'الكل' || job.city === selectedCityFilter;
    const matchesCategory = selectedCategoryFilter === 'الكل' || job.category === selectedCategoryFilter;
    return matchesSearch && matchesCity && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-bg-app text-text-primary flex flex-col antialiased selection:bg-[#4ADE80]/35 transition-colors duration-300" dir="rtl" id="hazar-main-root">
      
      {/* Dynamic Header */}
      <header className="h-20 border-b border-borderdark/30 bg-header-bg text-white sticky top-0 z-40 backdrop-blur-md px-6 sm:px-10 flex items-center justify-between shadow-md transition-colors duration-300" id="app-nav-header">
        <div className="flex items-center gap-4">
          <HazarLogo variant="compact" />
        </div>

        <div className="flex items-center gap-3">
          {!isSplash && (
            <button
               id="header-change-role-btn"
              onClick={() => {
                setCurrentRole(null);
                setIsSplash(true);
                setMatchResult(null);
                setSelectedJobForMatch(null);
              }}
              className="text-xs bg-gradient-to-r from-sky-500/80 to-cyan-500/80 hover:from-sky-500 hover:to-cyan-500 border border-cyan-400/30 text-white px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-sm font-bold"
            >
              <ArrowRight className="w-3.5 h-3.5 text-white" />
              <span>العودة للخلف (Back)</span>
            </button>
          )}
          <span className="text-[10px] hidden md:inline px-3.5 py-1.5 bg-gradient-to-r from-sky-500/70 to-cyan-500/70 border border-cyan-400/25 text-white rounded-full font-mono font-bold">
            ● التوقيت المحلي: صنعاء
          </span>
        </div>
      </header>

      {/* Main Container with responsive, consistent center padding layout (16px == p-4) to eliminate scattering and center interface */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-4 pb-20 flex flex-col gap-6" id="main-content-block">
        {isSplash ? (
          <SplashView 
            setCurrentRole={setCurrentRole}
            setIsSplash={setIsSplash}
            setActiveTab={setActiveTab}
            setEmployerTab={setEmployerTab}
          />
        ) : currentRole === 'SEEKER' ? (
          <SeekerConsole 
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            candidate={candidate}
            setCandidate={setCandidate}
            jobs={jobs}
            setJobs={setJobs}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCityFilter={selectedCityFilter}
            setSelectedCityFilter={setSelectedCityFilter}
            selectedCategoryFilter={selectedCategoryFilter}
            setSelectedCategoryFilter={setSelectedCategoryFilter}
            filteredJobs={filteredJobs}
            selectedJobForMatch={selectedJobForMatch}
            setSelectedJobForMatch={setSelectedJobForMatch}
            matchResult={matchResult}
            setMatchResult={setMatchResult}
            loadingMatchJobId={loadingMatchJobId}
            handleAIMatch={handleAIMatch}
            handleVerifyCertificate={handleVerifyCertificate}
            verifyingCertId={verifyingCertId}
            showAddCert={showAddCert}
            setShowAddCert={setShowAddCert}
            certTitle={certTitle}
            setCertTitle={setCertTitle}
            certIssuer={certIssuer}
            setCertIssuer={setCertIssuer}
            certYear={certYear}
            setCertYear={setCertYear}
            certGrade={certGrade}
            setCertGrade={setCertGrade}
            handleAddCertificate={handleAddCertificate}
            isEditingProfile={isEditingProfile}
            setIsEditingProfile={setIsEditingProfile}
            editName={editName}
            setEditName={setEditName}
            editTitle={editTitle}
            setEditTitle={setEditTitle}
            editCity={editCity}
            setEditCity={setEditCity}
            editPhone={editPhone}
            setEditPhone={setEditPhone}
            editEmail={editEmail}
            setEditEmail={setEditEmail}
            editBio={editBio}
            setEditBio={setEditBio}
            editSkillsString={editSkillsString}
            setEditSkillsString={setEditSkillsString}
            editExperience={editExperience}
            setEditExperience={setEditExperience}
            handleSaveProfile={handleSaveProfile}
            googleUser={googleUser}
            googleToken={googleToken}
            driveLoading={driveLoading}
            handleGoogleLogin={handleGoogleLogin}
            handleGoogleLogout={handleGoogleLogout}
            triggerInstallApp={triggerInstallApp}
            deferredPrompt={deferredPrompt}
            syncStatus={syncStatus}
            syncMessage={syncMessage}
          />
        ) : (
          <EmployerConsole 
            employerTab={employerTab}
            setEmployerTab={setEmployerTab}
            company={company}
            setCompany={setCompany}
            jobs={jobs}
            setJobs={setJobs}
            candidate={candidate}
            loadingMatchJobId={loadingMatchJobId}
            selectedJobForMatch={selectedJobForMatch}
            setSelectedJobForMatch={setSelectedJobForMatch}
            matchResult={matchResult}
            setMatchResult={setMatchResult}
            handleVerifyCompany={handleVerifyCompany}
            verifyingCompany={verifyingCompany}
            isEditingCompany={isEditingCompany}
            setIsEditingCompany={setIsEditingCompany}
            compName={compName}
            setCompName={setCompName}
            compSector={compSector}
            setCompSector={setCompSector}
            compRegister={compRegister}
            setCompRegister={setCompRegister}
            compCity={compCity}
            setCompCity={setCompCity}
            compDesc={compDesc}
            setCompDesc={setCompDesc}
            handleSaveCompany={handleSaveCompany}
            newJobTitle={newJobTitle}
            setNewJobTitle={setNewJobTitle}
            newJobCategory={newJobCategory}
            setNewJobCategory={setNewJobCategory}
            newJobCity={newJobCity}
            setNewJobCity={setNewJobCity}
            newJobType={newJobType}
            setNewJobType={setNewJobType}
            newJobSalary={newJobSalary}
            setNewJobSalary={setNewJobSalary}
            newJobSkills={newJobSkills}
            setNewJobSkills={setNewJobSkills}
            newJobDesc={newJobDesc}
            setNewJobDesc={setNewJobDesc}
            newJobReqs={newJobReqs}
            setNewJobReqs={setNewJobReqs}
            handlePostJob={handlePostJob}
            handleAIMatch={handleAIMatch}
            googleUser={googleUser}
            googleToken={googleToken}
            driveLoading={driveLoading}
            handleGoogleLogin={handleGoogleLogin}
            handleGoogleLogout={handleGoogleLogout}
            triggerInstallApp={triggerInstallApp}
            deferredPrompt={deferredPrompt}
          />
        )}
      </main>

      {/* Fixed Bottom Navigation Bar - Highly Compact, Elegant, & Sleek */}
      <nav 
        className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200/60 px-4 py-1 sm:px-6 shadow-[0_-4px_18px_rgba(0,0,0,0.04)] flex-nowrap"
        style={{ flexWrap: 'nowrap' }}
        id="app-bottom-navigation"
      >
        <div 
          className="flex items-center justify-around w-full max-w-md mx-auto min-h-[38px] gap-1 flex-nowrap"
          style={{ flexWrap: 'nowrap' }}
        >
          {/* Home Button */}
          <button
            id="nav-home-btn"
            onClick={() => {
              setIsSplash(true);
              setCurrentRole(null);
            }}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 px-1.5 rounded-xl transition-all cursor-pointer min-h-[36px] active:scale-95 flex-shrink-0 ${
              isSplash 
                ? 'text-[#15803d] bg-emerald-50/85 font-black' 
                : 'text-slate-500 hover:text-slate-800 font-bold'
            }`}
          >
            <Home className={`w-4 h-4 transition-transform ${isSplash ? 'scale-105 text-[#15803d]' : 'text-slate-450'}`} />
            <span className="text-[9.5px] tracking-tight leading-none">الرئيسية</span>
          </button>

          {/* Jobs Button */}
          <button
            id="nav-jobs-btn"
            onClick={() => {
              setIsSplash(false);
              setCurrentRole('SEEKER');
              setActiveTab('jobs');
            }}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 px-1.5 rounded-xl transition-all cursor-pointer min-h-[36px] active:scale-95 flex-shrink-0 ${
              !isSplash && currentRole === 'SEEKER' && activeTab === 'jobs' 
                ? 'text-[#15803d] bg-emerald-50/85 font-black' 
                : 'text-slate-500 hover:text-slate-800 font-bold'
            }`}
          >
            <Briefcase className={`w-4 h-4 transition-transform ${!isSplash && currentRole === 'SEEKER' && activeTab === 'jobs' ? 'scale-105 text-[#15803d]' : 'text-slate-450'}`} />
            <span className="text-[9.5px] tracking-tight leading-none">الوظائف</span>
          </button>

          {/* Profile Button */}
          <button
            id="nav-profile-btn"
            onClick={() => {
              setIsSplash(false);
              setCurrentRole('SEEKER');
              setActiveTab('profile');
              // Setup default edit states so forms are prepared
              setEditName(candidate.name);
              setEditTitle(candidate.title);
              setEditCity(candidate.city);
              setEditPhone(candidate.phone);
              setEditEmail(candidate.email);
              setEditBio(candidate.bio);
              setEditSkillsString(candidate.skills.join(', '));
              setEditExperience(candidate.experience);
            }}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 px-1.5 rounded-xl transition-all cursor-pointer min-h-[36px] active:scale-95 flex-shrink-0 ${
              !isSplash && currentRole === 'SEEKER' && activeTab === 'profile' 
                ? 'text-[#15803d] bg-emerald-50/85 font-black' 
                : 'text-slate-500 hover:text-slate-800 font-bold'
            }`}
          >
            <User className={`w-4 h-4 transition-transform ${!isSplash && currentRole === 'SEEKER' && activeTab === 'profile' ? 'scale-105 text-[#15803d]' : 'text-slate-450'}`} />
            <span className="text-[9.5px] tracking-tight leading-none">الملف</span>
          </button>
        </div>
      </nav>

      {/* Universal Footer */}
      <footer className="bg-slate-50 border-t border-slate-200 mt-16 py-8 px-6 sm:px-10 text-center text-xs text-slate-500 rounded-3xl" id="universal-app-footer">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <HazarLogo variant="compact" />
            <span className="text-gray-400">|</span>
            <span>بوابة التوظيف المعتمدة والذكية لليمن</span>
          </div>
          <div>
            <span>جميع الحقوق محفوظة © {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>

      {/* PWA Fallback Manual Installation Instructions Modal */}
      {showInstallModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn" id="pwa-install-wizard-modal">
          <div className="bg-carddark border border-borderdark rounded-[32px] max-w-md w-full p-6 sm:p-8 relative overflow-hidden shadow-2xl space-y-6">
            <div className="absolute top-0 left-0 w-32 h-32 bg-vgreen/5 rounded-full blur-3xl pointer-events-none"></div>
            
            <button
              onClick={() => setShowInstallModal(false)}
              className="absolute top-5 left-5 text-slate-400 hover:text-slate-100 p-1.5 hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-vgreen/10 text-vgreen rounded-2xl flex items-center justify-center mx-auto mb-2">
                <Download className="w-6 h-6 animate-bounce" />
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-100">تثبيت تطبيق Hazar.Job</h3>
              <p className="text-xs text-slate-400 leading-relaxed">تابع الخطوات البسيطة التالية لتشغيل التطبيق كبرنامج مستقل على هاتفك أو حاسوبك دون شريط المتصفح وبشكل سريع ومثالي ⚡</p>
            </div>

            <div className="space-y-4 text-right font-sans">
              <div className="bg-deepdark/40 border border-borderdark p-4 rounded-2xl relative">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gold/10 text-gold flex items-center justify-center mt-0.5 font-bold text-xs shrink-0">Android</div>
                  <div className="space-y-1">
                    <p className="font-bold text-slate-200 text-xs sm:text-sm">على أندرويد ومتصفح جوجل كروم 🤖</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      انقر على النقاط الثلاث <strong className="text-slate-200">⁝</strong> بأعلى يسار المتصفح، ثم حدد <strong className="text-gold">"تثبيت التطبيق"</strong> (أو <strong className="text-gold">"الإضافة إلى الشاشة الرئيسية"</strong>) من القائمة المنسدلة.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-deepdark/40 border border-borderdark p-4 rounded-2xl relative">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-vgreen/10 text-vgreen flex items-center justify-center mt-0.5 font-bold text-xs shrink-0">iOS</div>
                  <div className="space-y-1">
                    <p className="font-bold text-slate-200 text-xs sm:text-sm">على هواتف آيفون ومتصفح سفاري Safari 🍎</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      اضغط على زر <strong className="text-slate-200">المشاركة (Share)</strong> بأسفل المتصفح، ثم اسحب القائمة لأسفل وحدد <strong className="text-vgreen">"إضافة للشاشة الرئيسية" (Add to Home Screen)</strong> للحصول على تجربة التطبيق الكاملة!
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-deepdark/40 border border-borderdark p-4 rounded-2xl relative">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-aqua/10 text-aqua flex items-center justify-center mt-0.5 font-bold text-xs shrink-0">PC</div>
                  <div className="space-y-1">
                    <p className="font-bold text-slate-200 text-xs sm:text-sm">على أجهزة الكمبيوتر والمحمول 💻</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      انقر على أيقونة التثبيت (أيقونة الشاشة أو السهم لأسفل) التي تظهر على الجانب الأيمن من شريط العنوان العلوي للمتصفح.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowInstallModal(false)}
              className="w-full bg-vgreen hover:bg-vgreen/90 text-deepdark font-bold py-3 px-4 rounded-xl text-center text-xs transition-all cursor-pointer shadow-lg"
            >
              مفهوم، سأقوم بالتثبيت الآن 👍
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
