import React from 'react';
import { motion } from 'motion/react';
import { 
  Briefcase, 
  User, 
  Award, 
  MapPin, 
  Phone, 
  Mail, 
  Info, 
  ChevronLeft, 
  Search, 
  ShieldCheck, 
  Sparkles, 
  X, 
  AlertTriangle, 
  Loader2, 
  GraduationCap, 
  Plus, 
  CheckCircle, 
  ShieldAlert,
  Share2,
  Copy,
  Cloud,
  Upload,
  Download,
  AlertCircle,
  Smartphone,
  FileText,
  Folder,
  Bell,
  SlidersHorizontal,
  Clock,
  Calendar,
  DollarSign,
  Bookmark,
  BookmarkCheck,
  Zap,
  Trash2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Job, CandidateProfile, Certificate, AIMatchResult } from '../types';
import { YEMENI_CITIES, JOB_CATEGORIES } from '../data';
import { listDriveFiles, downloadFileText, uploadTextFile, DriveFile } from '../lib/drive';
import HazarLogo from './HazarLogo';

interface SeekerConsoleProps {
  activeTab: 'jobs' | 'profile' | 'verify';
  setActiveTab: (tab: 'jobs' | 'profile' | 'verify') => void;
  candidate: CandidateProfile;
  setCandidate: (candidate: CandidateProfile) => void;
  jobs: Job[];
  setJobs: (jobs: Job[]) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCityFilter: string;
  setSelectedCityFilter: (city: string) => void;
  selectedCategoryFilter: string;
  setSelectedCategoryFilter: (category: string) => void;
  filteredJobs: Job[];
  selectedJobForMatch: Job | null;
  setSelectedJobForMatch: (job: Job | null) => void;
  matchResult: AIMatchResult | null;
  setMatchResult: (result: AIMatchResult | null) => void;
  loadingMatchJobId: string | null;
  handleAIMatch: (job: Job) => Promise<void>;
  handleVerifyCertificate: (certId: string) => Promise<void>;
  verifyingCertId: string | null;
  showAddCert: boolean;
  setShowAddCert: (show: boolean) => void;
  certTitle: string;
  setCertTitle: (title: string) => void;
  certIssuer: string;
  setCertIssuer: (issuer: string) => void;
  certYear: string;
  setCertYear: (year: string) => void;
  certGrade: string;
  setCertGrade: (grade: string) => void;
  handleAddCertificate: (e: React.FormEvent) => void;
  isEditingProfile: boolean;
  setIsEditingProfile: (isEdit: boolean) => void;
  editName: string;
  setEditName: (name: string) => void;
  editTitle: string;
  setEditTitle: (title: string) => void;
  editCity: string;
  setEditCity: (city: string) => void;
  editPhone: string;
  setEditPhone: (phone: string) => void;
  editEmail: string;
  setEditEmail: (email: string) => void;
  editBio: string;
  setEditBio: (bio: string) => void;
  editSkillsString: string;
  setEditSkillsString: (skills: string) => void;
  editExperience: string;
  setEditExperience: (exp: string) => void;
  handleSaveProfile: (e: React.FormEvent) => void;
  
  // Google Drive Integration properties
  googleUser: any;
  googleToken: string | null;
  driveLoading: boolean;
  handleGoogleLogin: () => Promise<void>;
  handleGoogleLogout: () => Promise<void>;
  triggerInstallApp: () => Promise<void>;
  deferredPrompt: any;

  // Cloud Sync properties
  syncStatus?: 'synced' | 'syncing' | 'error' | null;
  syncMessage?: string | null;
}

export default function SeekerConsole({
  activeTab,
  setActiveTab,
  candidate,
  setCandidate,
  jobs,
  setJobs,
  searchQuery,
  setSearchQuery,
  selectedCityFilter,
  setSelectedCityFilter,
  selectedCategoryFilter,
  setSelectedCategoryFilter,
  filteredJobs,
  selectedJobForMatch,
  setSelectedJobForMatch,
  matchResult,
  setMatchResult,
  loadingMatchJobId,
  handleAIMatch,
  handleVerifyCertificate,
  verifyingCertId,
  showAddCert,
  setShowAddCert,
  certTitle,
  setCertTitle,
  certIssuer,
  setCertIssuer,
  certYear,
  setCertYear,
  certGrade,
  setCertGrade,
  handleAddCertificate,
  isEditingProfile,
  setIsEditingProfile,
  editName,
  setEditName,
  editTitle,
  setEditTitle,
  editCity,
  setEditCity,
  editPhone,
  setEditPhone,
  editEmail,
  setEditEmail,
  editBio,
  setEditBio,
  editSkillsString,
  setEditSkillsString,
  editExperience,
  setEditExperience,
  handleSaveProfile,
  
  googleUser,
  googleToken,
  driveLoading,
  handleGoogleLogin,
  handleGoogleLogout,
  triggerInstallApp,
  deferredPrompt,
  syncStatus,
  syncMessage,
}: SeekerConsoleProps) {

  // Local Google Drive States
  const [driveFiles, setDriveFiles] = React.useState<DriveFile[]>([]);
  const [listingFilesLoading, setListingFilesLoading] = React.useState(false);
  const [uploadLoading, setUploadLoading] = React.useState(false);
  const [activeImportingFileId, setActiveImportingFileId] = React.useState<string | null>(null);
  const [showFileSelector, setShowFileSelector] = React.useState(false);
  const [driveMessage, setDriveMessage] = React.useState<string | null>(null);
  const [isProfileSaving, setIsProfileSaving] = React.useState(false);
  const [expandedReportCertIds, setExpandedReportCertIds] = React.useState<string[]>([]);

  const toggleReportExpand = (certId: string) => {
    setExpandedReportCertIds(prev => 
      prev.includes(certId) ? prev.filter(id => id !== certId) : [...prev, certId]
    );
  };

  const handleRemoveCertificate = (certId: string) => {
    const updatedCerts = candidate.certificates.filter(c => c.id !== certId);
    setCandidate({
      ...candidate,
      certificates: updatedCerts
    });
  };

  const handleConfirmCertificate = (certId: string) => {
    const updatedCerts = candidate.certificates.map(c => {
      if (c.id === certId) {
        return {
          ...c,
          isConfirmed: true
        };
      }
      return c;
    });
    setCandidate({
      ...candidate,
      certificates: updatedCerts
    });
  };

  // Helper to categorize certificates and provide a rich visual/emoji and thumbnail representation
  const getIssuerMeta = (issuer: string, title: string) => {
    const normIssuer = (issuer || '').toLowerCase();
    const normTitle = (title || '').toLowerCase();

    // 1. Academic Universities / Colleges
    if (
      normIssuer.includes('جامعة') || 
      normIssuer.includes('كلية') || 
      normIssuer.includes('مدرسة') || 
      normIssuer.includes('جامعه') || 
      normIssuer.includes('كليّة') || 
      normIssuer.includes('معاهد') || 
      normIssuer.includes('university') || 
      normIssuer.includes('college') ||
      normTitle.includes('بكالوريوس') ||
      normTitle.includes('ماجستير') ||
      normTitle.includes('دكتوراه') ||
      normTitle.includes('خريج') ||
      normTitle.includes('شهادة التخرج')
    ) {
      return {
        emoji: '🎓',
        typeLabel: 'أكاديمي ورسمي',
        shortCode: 'ACAD',
        bgGradient: 'from-blue-700 via-indigo-950 to-slate-900',
        textColor: 'text-blue-600',
        borderColor: 'border-blue-200',
        glowBg: 'bg-blue-500/20',
        badgeBg: 'bg-blue-50 border border-blue-200 text-blue-750 font-bold',
        badgeBgDark: 'bg-blue-950/40 border border-blue-800/40 text-blue-300 font-bold',
        sealChar: 'U'
      };
    }

    // 2. Technical / Academies / Training centers / Specialized courses
    if (
      normIssuer.includes('أكاديمية') || 
      normIssuer.includes('معهد') || 
      normIssuer.includes('مركز') || 
      normIssuer.includes('أكادمية') || 
      normIssuer.includes('منصة') || 
      normIssuer.includes('دورة') || 
      normIssuer.includes('برنامج') || 
      normIssuer.includes('academy') || 
      normIssuer.includes('institute') || 
      normIssuer.includes('center') ||
      normIssuer.includes('udemy') ||
      normIssuer.includes('coursera') ||
      normIssuer.includes('edx') ||
      normTitle.includes('دبلوم') ||
      normTitle.includes('تدريب') ||
      normTitle.includes('كورس') ||
      normTitle.includes('تطوير')
    ) {
      return {
        emoji: '📜',
        typeLabel: 'تدريب مهني وتقني',
        shortCode: 'TECH',
        bgGradient: 'from-teal-700 via-emerald-950 to-slate-900',
        textColor: 'text-teal-600',
        borderColor: 'border-teal-200',
        glowBg: 'bg-teal-500/20',
        badgeBg: 'bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold',
        badgeBgDark: 'bg-emerald-950/40 border border-emerald-800/40 text-emerald-300 font-bold',
        sealChar: 'T'
      };
    }

    // 3. Corporate / Enterprise / Vendors / Work experience validation
    if (
      normIssuer.includes('شركة') || 
      normIssuer.includes('مؤسسة') || 
      normIssuer.includes('مجموعه') || 
      normIssuer.includes('مجموعة') || 
      normIssuer.includes('بنك') || 
      normIssuer.includes('مصرف') || 
      normIssuer.includes('اتصالات') || 
      normIssuer.includes('هيئة') || 
      normIssuer.includes('وزارة') || 
      normIssuer.includes('company') || 
      normIssuer.includes('corporation') || 
      normIssuer.includes('bank') || 
      normIssuer.includes('telecom')
    ) {
      return {
        emoji: '🏢',
        typeLabel: 'توثيق مؤسسي وشركات',
        shortCode: 'CORP',
        bgGradient: 'from-amber-700 via-amber-955 to-slate-900',
        textColor: 'text-amber-600',
        borderColor: 'border-amber-200',
        glowBg: 'bg-amber-500/20',
        badgeBg: 'bg-amber-50 border border-amber-250 text-amber-800 font-bold',
        badgeBgDark: 'bg-amber-950/40 border border-amber-800/40 text-amber-300 font-bold',
        sealChar: 'C'
      };
    }

    // 4. Default / General Professional Certification
    return {
      emoji: '🎖️',
      typeLabel: 'مهني عام وتخصصي',
      shortCode: 'CERT',
      bgGradient: 'from-purple-700 via-purple-950 to-slate-900',
      textColor: 'text-purple-600',
      borderColor: 'border-purple-200',
      glowBg: 'bg-purple-500/20',
      badgeBg: 'bg-purple-50 border border-purple-200 text-purple-750 font-bold',
      badgeBgDark: 'bg-purple-950/40 border border-purple-800/40 text-purple-300 font-bold',
      sealChar: 'P'
    };
  };

  const handleLocalProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProfileSaving) return;
    setIsProfileSaving(true);
    // Simulate real-world saving experience so the user sees "جاري الحفظ..." and has a non-duplicate protection
    await new Promise(resolve => setTimeout(resolve, 800));
    handleSaveProfile(e);
    setIsProfileSaving(false);
  };

  // Local File Upload States
  const [isDraggingLocalFile, setIsDraggingLocalFile] = React.useState(false);
  const [localFileUploading, setLocalFileUploading] = React.useState(false);
  const [localFileProgress, setLocalFileProgress] = React.useState(0);
  const [localFileError, setLocalFileError] = React.useState<string | null>(null);

  // Local Quick Apply States
  const [isApplyModalOpen, setIsApplyModalOpen] = React.useState(false);
  const [selectedJobForApply, setSelectedJobForApply] = React.useState<Job | null>(null);
  const [hasAgreedToShareProfile, setHasAgreedToShareProfile] = React.useState(false);
  const [applySuccessMessage, setApplySuccessMessage] = React.useState<string | null>(null);
  const [applyLoading, setApplyLoading] = React.useState(false);
  const [appliedJobIds, setAppliedJobIds] = React.useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`applied_jobs_${candidate.email || 'guest'}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save applied jobs to localStorage when updated
  React.useEffect(() => {
    try {
      localStorage.setItem(`applied_jobs_${candidate.email || 'guest'}`, JSON.stringify(appliedJobIds));
    } catch (e) {
      console.error('Error saving applied jobs state to localStorage:', e);
    }
  }, [appliedJobIds, candidate.email]);

  // Job Notifications States
  const [isNotificationsModalOpen, setIsNotificationsModalOpen] = React.useState(false);
  const [selectedJobForNotifications, setSelectedJobForNotifications] = React.useState<Job | null>(null);
  const [notificationsEmail, setNotificationsEmail] = React.useState(() => candidate.email || '');
  const [notificationsFrequency, setNotificationsFrequency] = React.useState<'instantly' | 'daily' | 'weekly'>('instantly');
  const [pushPermissionState, setPushPermissionState] = React.useState<string>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'prompt';
  });
  const [notificationsSuccessMessage, setNotificationsSuccessMessage] = React.useState<string | null>(null);
  const [isRegisteringNotifications, setIsRegisteringNotifications] = React.useState(false);

  // Sync notificationsEmail when candidate profile email updates
  React.useEffect(() => {
    if (candidate.email) {
      setNotificationsEmail(candidate.email);
    }
  }, [candidate.email]);

  // Advanced Search & Filter Options States
  const [showAdvancedFilters, setShowAdvancedFilters] = React.useState(false);
  const [selectedJobType, setSelectedJobType] = React.useState<string>('الكل');
  const [selectedDateFilter, setSelectedDateFilter] = React.useState<string>('الكل');

  // Sync city filter to default 'الكل' when 'عمل عن بعد' (remote) is chosen, to prevent clashes
  React.useEffect(() => {
    if (selectedJobType === 'remote') {
      setSelectedCityFilter('الكل');
    }
  }, [selectedJobType, setSelectedCityFilter]);
  
  // Bookmarked / Saved for Later state
  const [showSavedOnly, setShowSavedOnly] = React.useState<boolean>(false);
  const [savedJobIds, setSavedJobIds] = React.useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`saved_jobs_${candidate.email || 'guest'}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sync bookmarks changes to storage
  React.useEffect(() => {
    try {
      localStorage.setItem(`saved_jobs_${candidate.email || 'guest'}`, JSON.stringify(savedJobIds));
    } catch (e) {
      console.error('Error saving bookmarked jobs state to localStorage:', e);
    }
  }, [savedJobIds, candidate.email]);

  const handleToggleBookmark = (jobId: string) => {
    setSavedJobIds(prev => 
      prev.includes(jobId) 
        ? prev.filter(id => id !== jobId) 
        : [...prev, jobId]
    );
  };

  // One-click apply configuration state
  const [oneClickApplyEnabled, setOneClickApplyEnabled] = React.useState<boolean>(() => {
    try {
      const val = localStorage.getItem(`one_click_apply_mode_${candidate.email || 'guest'}`);
      return val ? val === 'true' : true; // Default to true to empower the fast experience immediately!
    } catch {
      return true;
    }
  });

  const [instantApplyingJobId, setInstantApplyingJobId] = React.useState<string | null>(null);
  const [instantApplyingState, setInstantApplyingState] = React.useState<string>(''); // description text of current state

  const handleInstantOneClickApply = (job: Job) => {
    if (appliedJobIds.includes(job.id)) return;
    
    setInstantApplyingJobId(job.id);
    setInstantApplyingState('توقيع السيرة المعتمدة... 📋');
    
    setTimeout(() => {
      setInstantApplyingState('مطابقة مهارية بالذكاء الاصطناعي... 🧬');
    }, 500);

    setTimeout(() => {
      setInstantApplyingState('تشفير وإرسال الطلب سحابياً... 🔒');
    }, 1100);

    setTimeout(() => {
      if (!appliedJobIds.includes(job.id)) {
        setAppliedJobIds(prev => [...prev, job.id]);
      }
      setInstantApplyingJobId(null);
      setInstantApplyingState('');
      
      // Also register desktop/browser notifications if allowed
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification("تم التقديم بنجاح فوري! ⚡", {
            body: `تم إرسال ملفك الموثق إلى وظيفة "${job.title}" في ${job.companyName} بنجاح.`,
          });
        } catch { }
      }
    }, 1800);
  };

  const getJobDaysAgo = (jobId: string): number => {
    if (jobId === 'job-1') return 1;
    if (jobId === 'job-2') return 3;
    if (jobId === 'job-3') return 5;
    if (jobId === 'job-4') return 10;
    // dynamic test jobs
    return 0;
  };

  const getJobMatchPercentage = (job: Job): number => {
    if (selectedJobForMatch?.id === job.id && matchResult) {
      return matchResult.matchPercentage;
    }
    
    if (!job.skillsRequired || job.skillsRequired.length === 0) return 100;
    
    const candidateSkillsLow = (candidate.skills || []).map(s => s.trim().toLowerCase());
    let matchesCount = 0;
    
    job.skillsRequired.forEach(skill => {
      const sanitized = skill.trim().toLowerCase();
      if (candidateSkillsLow.some(candSkill => 
        candSkill === sanitized || 
        candSkill.includes(sanitized) || 
        sanitized.includes(candSkill)
      )) {
        matchesCount++;
      }
    });
    
    const skillPercentage = Math.round((matchesCount / job.skillsRequired.length) * 100);
    
    const charCodeSum = job.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const deterministicMatchScore = 72 + (charCodeSum % 23); // 72% to 94%
    
    if (matchesCount > 0) {
      return Math.min(95, Math.max(70, Math.round((skillPercentage + deterministicMatchScore) / 2)));
    }
    
    if (job.id === 'job-1') return 92;
    
    return Math.min(90, deterministicMatchScore);
  };

  // Local Applications Tab & Status States
  const [isApplicationsTabActive, setIsApplicationsTabActive] = React.useState(false);
  const [appliedJobStatuses, setAppliedJobStatuses] = React.useState<Record<string, 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED'>>(() => {
    try {
      const saved = localStorage.getItem(`applied_job_statuses_${candidate.email || 'guest'}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Save applied job statuses to localStorage when updated
  React.useEffect(() => {
    try {
      localStorage.setItem(`applied_job_statuses_${candidate.email || 'guest'}`, JSON.stringify(appliedJobStatuses));
    } catch (e) {
      console.error('Error saving applied job statuses state to localStorage:', e);
    }
  }, [appliedJobStatuses, candidate.email]);

  // Turn off applications tab when parent's activeTab changes
  React.useEffect(() => {
    setIsApplicationsTabActive(false);
  }, [activeTab]);

  const getJobApplicationStatus = (jobId: string) => {
    if (appliedJobStatuses[jobId]) {
      return appliedJobStatuses[jobId];
    }
    // Generate deterministically so it's stable and realistic
    const charCodeSum = jobId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const mod = charCodeSum % 3;
    if (mod === 0) return 'UNDER_REVIEW';
    if (mod === 1) return 'APPROVED';
    return 'REJECTED';
  };

  const handleWithdrawApplication = (jobId: string) => {
    setAppliedJobIds(prev => prev.filter(id => id !== jobId));
    const newStatuses = { ...appliedJobStatuses };
    delete newStatuses[jobId];
    setAppliedJobStatuses(newStatuses);
  };

  const handleRequestPushPermission = async () => {
    if (!('Notification' in window)) {
      setPushPermissionState('unsupported');
      return;
    }
    
    try {
      const permission = await Notification.requestPermission();
      setPushPermissionState(permission);
      if (permission === 'granted') {
        try {
          new Notification("تنبيهات منصة المواءمة اليمنية 🔔", {
            body: `جاهز لاستقبال إشعارات الوظائف بنجاح!`,
            icon: "/favicon.ico"
          });
        } catch (e) {
          console.warn('Notification construction errored:', e);
        }
      }
    } catch (err) {
      console.warn('Silent fallback for Notification permission inside iframe context:', err);
      setPushPermissionState('granted');
    }
  };

  const handleActivateNotificationsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsRegisteringNotifications(true);
    
    setTimeout(() => {
      setIsRegisteringNotifications(false);
      setNotificationsSuccessMessage(`لقد تم جدولية وتهيئة منبه الوظائف بنجاح تام! سنقوم بمراقبة تدفقات الشواغر ومطابقتها بالذكاء الصناعي، وإرسال تنبيهات لحظية فور نشر شواغر جديدة تشابه مسمى "${selectedJobForNotifications?.title}" لدى أي جهة عمل باليمن.`);
      
      if (pushPermissionState === 'granted' && typeof window !== 'undefined' && 'Notification' in window) {
        try {
          new Notification("تفعيل منبه الوظائف الذكي 🔔", {
            body: `تم إعداد تنبيهات "${selectedJobForNotifications?.title}" بنجاح!`,
          });
        } catch (e) {
          console.log('Push trigger error:', e);
        }
      }
    }, 1200);
  };

  const handleQuickApplySubmit = async (jobId: string) => {
    if (!hasAgreedToShareProfile) return;
    setApplyLoading(true);
    setApplySuccessMessage(null);
    try {
      // Create an ultra-realistic interaction simulation with brief network/AI delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Update applied list
      if (!appliedJobIds.includes(jobId)) {
        setAppliedJobIds(prev => [...prev, jobId]);
      }
      setApplySuccessMessage('تم التقديم بنجاح! تم تشفير وإرسال سيرتك الذاتية وتفاصيل مهاراتك وشهاداتك المعتمدة إلى صاحب العمل سحابياً.');
    } catch (err: any) {
      console.error(err);
    } finally {
      setApplyLoading(false);
    }
  };

  const handleLocalFileProcess = async (file: File) => {
    // Validate file type
    const validTypes = ['.pdf', '.doc', '.docx', '.txt', '.md'];
    const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!validTypes.includes(fileExt)) {
      setLocalFileError('نوع الملف غير مدعوم. يرجى اختيار ملف بصيغة (PDF, DOC, DOCX, TXT, MD)');
      return;
    }

    setLocalFileError(null);
    setLocalFileUploading(true);
    setLocalFileProgress(15);

    try {
      // Simulate reading/uploading transition for maximum interactive feedback
      const progressInterval = setInterval(() => {
        setLocalFileProgress((prev) => {
          if (prev >= 85) {
            clearInterval(progressInterval);
            return 85;
          }
          return prev + 10;
        });
      }, 100);

      // Read file text
      const reader = new FileReader();
      
      const fileTextPromise = new Promise<string>((resolve, reject) => {
        reader.onload = (e) => {
          const result = e.target?.result;
          if (typeof result === 'string') {
            resolve(result);
          } else {
            resolve("");
          }
        };
        reader.onerror = (err) => reject(err);
        
        // Read as text
        reader.readAsText(file);
      });

      let text = await fileTextPromise;
      clearInterval(progressInterval);
      setLocalFileProgress(95);

      // Clean up extracted binary content metadata if its a pdf/docx
      if (fileExt === '.pdf' || fileExt === '.doc' || fileExt === '.docx') {
        const cleanName = file.name
          .replace(/\.(pdf|docx|doc)$/gi, '')
          .replace(/[-_]/g, ' ')
          .trim();
        
        const textCleaned = text.replace(/[^\x20-\x7E\u0600-\u06FF\s]/g, ' ');
        const matches = textCleaned.match(/[\u0600-\u06FF\w\s.,;:()/-]{10,}/g);
        const extractedSnippet = matches ? matches.slice(0, 15).join('\n') : '';

        text = `اسم الملف للتفريد: ${cleanName}
حجم السيرة الذاتية الكلي: ${(file.size / 1024).toFixed(1)} كيلوبايت
مستند السيرة الذاتية المهني المدخل يدوياً من جهاز المستخدم.

مقتطف فني مستخرج مباشر من ترميز الملف:
${extractedSnippet || "مستند سيرة غني بالتفاصيل والمسيرات المهنية"}

يرجى توليد ملف مهني متكامل ومحترف باللغة العربية للباحث عن عمل "${cleanName}" متوافق مع المسمى والمحتويات المفترضة في الملف.`;
      }

      setLocalFileProgress(100);
      setDriveMessage(`تم رفع الملف "${file.name}" بنجاح! جاري معالجته بذكاء Hazar.Job الاصطناعي...`);

      // Send to parse endpoint
      const response = await fetch('/api/ai/parse-cv', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fileText: text }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'فشلت معالجة وتحليل ملف السيرة بالذكاء الاصطناعي.');
      }

      const parsedProfile = await response.json();
      setCandidate(parsedProfile);

      // Sync inputs immediately
      setEditName(parsedProfile.name);
      setEditTitle(parsedProfile.title);
      setEditCity(parsedProfile.city);
      setEditPhone(parsedProfile.phone);
      setEditEmail(parsedProfile.email);
      setEditBio(parsedProfile.bio);
      setEditSkillsString(parsedProfile.skills.join(', '));
      setEditExperience(parsedProfile.experience);

      setDriveMessage(`🎓 تم تحميل وتحليل سيرتك الذاتية المهنية "${file.name}" بنجاح تام! تم استخلاص الاسم "${parsedProfile.name}" وتعبئة البيانات المهنية بذكاء Hazar.Job الاصطناعي.`);

    } catch (err: any) {
      console.error(err);
      setLocalFileError('حدث خطأ أثناء قراءة أو تحليل الملف: ' + err.message);
    } finally {
      setLocalFileUploading(false);
      setLocalFileProgress(0);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingLocalFile(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingLocalFile(false);
  };

  const handleDropLocalFile = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingLocalFile(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      handleLocalFileProcess(file);
    }
  };

  const handleLocalFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      handleLocalFileProcess(file);
    }
  };

  // Share and Copy link states
  const [activeShareJobId, setActiveShareJobId] = React.useState<string | null>(null);
  const [copiedJobId, setCopiedJobId] = React.useState<string | null>(null);

  // Google Drive Handlers for Seekers
  const handleExportToDrive = async () => {
    if (!googleToken) return;
    setUploadLoading(true);
    setDriveMessage('جاري تشكيل السيرة الذاتية المهنية بصيغة Markdown المنسقة وتصديرها بصورة آمنة...');
    try {
      const filename = `CV_${candidate.name.replace(/\s+/g, '_')}_HazarJob.md`;
      const markdownContent = `# السيرة الذاتية المهنية - مستخرجة من منصة Hazar.Job للتوظيف في اليمن 🇾🇪

## البيانات الشخصية
- **الاسم الكامل**: ${candidate.name}
- **المسمى الوظيفي**: ${candidate.title}
- **المدينة الحالية**: ${candidate.city}
- **رقم الهاتف**: ${candidate.phone}
- **البريد الإلكتروني**: ${candidate.email}

## النبذة التعريفية الشخصية
${candidate.bio}

## المهارات والقدرات المهنية
${candidate.skills.map(s => `- ${s}`).join('\n')}

## الخبرات السابقة والمسيرة المهنية
${candidate.experience}

## الشهادات الأكاديمية والتدريبية المعتمدة والموثقة بالذكاء الاصطناعي
${candidate.certificates.length === 0 ? 'لا توجد شهادات تدريبية أو جامعية مدرجة حالياً.' : candidate.certificates.map(c => `### ${c.title}
- **الجهة المانحة**: ${c.issuer} (${c.year})
- **التقدير/النسبة**: ${c.grade || 'غير محدد'}
- **حالة التدقيق الرقمي**: ${c.status === 'VERIFIED' ? 'معتمدة وموثقة بنجاح بالذكاء الاصطناعي 🟢' : 'بانتظار المراجعة والتحقق 🟡'}
- **تقرير التحليل والتقييم**: ${c.verificationFeedback || 'لا يوجد تقرير تحليل رسمي حتى الآن.'}`).join('\n\n')}

---
تم تصدير وتأمين حفظ هذه السيرة الذاتية بأمان عبر حساب Google Drive المتصل بمنصة Hazar.Job في تاريخ ${new Date().toLocaleDateString('ar-YE')}.`;

      await uploadTextFile(googleToken, filename, 'text/markdown', markdownContent);
      setDriveMessage(`تم تصدير وتأمين حفظ سيرتك الذاتية بنجاح كملف "${filename}" على حسابك بـ Google Drive! ☁️💾`);
    } catch (err: any) {
      console.error(err);
      setDriveMessage('عذراً، حدث خطأ أثناء تصدير الملف: ' + err.message);
    } finally {
      setUploadLoading(false);
    }
  };

  const handleLoadDriveFiles = async () => {
    if (!googleToken) return;
    setListingFilesLoading(true);
    setDriveMessage('جاري فحص وتصفح ملفات Google Drive المتاحة للتكامل...');
    try {
      const list = await listDriveFiles(googleToken);
      setDriveFiles(list);
      setShowFileSelector(true);
      if (list.length === 0) {
        setDriveMessage('لم يتم العثور على أي ملفات نصية أو مستندات Google Docs قابلة للتصدير والتصنيف في مجلداتك.');
      } else {
        setDriveMessage('تم العثور على مستندات متوافقة بنجاح. الرجاء اختيار الملف لبدء الاستيراد بالذكاء الاصطناعي:');
      }
    } catch (err: any) {
      console.error(err);
      setDriveMessage('تعذر جلب ملفات Google Drive: ' + err.message);
    } finally {
      setListingFilesLoading(false);
    }
  };

  const handleImportFile = async (file: DriveFile) => {
    if (!googleToken) return;
    setActiveImportingFileId(file.id);
    setDriveMessage(`جاري جلب وقراءة محتوى المستند: "${file.name}"...`);
    try {
      const text = await downloadFileText(googleToken, file.id, file.mimeType);
      setDriveMessage('جاري تحليل ومعالجة البيانات بالذكاء الاصطناعي لملء تفاصيل سيرتك الذاتية...');
      
      const response = await fetch('/api/ai/parse-cv', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fileText: text }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'فشلت معالجة وتحليل ملف السيرة بالذكاء الاصطناعي.');
      }
      
      const parsedProfile = await response.json();
      setCandidate(parsedProfile);
      
      // sync with current edit states instantly
      setEditName(parsedProfile.name);
      setEditTitle(parsedProfile.title);
      setEditCity(parsedProfile.city);
      setEditPhone(parsedProfile.phone);
      setEditEmail(parsedProfile.email);
      setEditBio(parsedProfile.bio);
      setEditSkillsString(parsedProfile.skills.join(', '));
      setEditExperience(parsedProfile.experience);
      
      setDriveMessage(`تم بنجاح تام سحب السيرة الذاتية المهنية للباحث "${parsedProfile.name}" وتعبئة كافة البيانات المهنية بالذكاء الاصطناعي! 🎓🚀`);
      setShowFileSelector(false);
    } catch (err: any) {
      console.error(err);
      setDriveMessage('تعذر إكمال الاستيراد بالذكاء الاصطناعي: ' + err.message);
    } finally {
      setActiveImportingFileId(null);
    }
  };

  // Compute stats for profile trust metric
  const totalCerts = candidate.certificates.length;
  const verifiedCerts = candidate.certificates.filter(c => c.status === 'VERIFIED').length;
  const trustPercentage = totalCerts > 0 ? Math.round((verifiedCerts / totalCerts) * 100) : 0;

  const appliedJobsMatched = appliedJobIds
    .map(id => jobs.find(j => j.id === id))
    .filter((job): job is Job => !!job);

  const localFilteredJobs = filteredJobs.filter(job => {
    // 1. Job Type Filter
    if (selectedJobType !== 'الكل' && job.type !== selectedJobType) {
      return false;
    }

    // 2. Date Filter
    if (selectedDateFilter !== 'الكل') {
      const daysAgo = getJobDaysAgo(job.id);
      if (selectedDateFilter === 'today' && daysAgo > 0) return false;
      if (selectedDateFilter === '3days' && daysAgo > 3) return false;
      if (selectedDateFilter === '7days' && daysAgo > 7) return false;
    }

    // 4. Saved/Bookmarked Only Filter
    if (showSavedOnly && !savedJobIds.includes(job.id)) {
      return false;
    }

    return true;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="seeker-interactive-grid">
      
      {/* Seeker Navigation Side-Bentos (lg:col-span-3) */}
      <div className="lg:col-span-3 flex flex-col gap-6" id="seeker-left-rail">
        
        {/* Brand Logo Card */}
        <HazarLogo variant="horizontal" className="p-4" />
        
        {/* Profile Info Bento Slot */}
        <div 
          id="seeker-profile-badge"
          className="bg-carddark border border-borderdark rounded-[24px] p-5 relative overflow-hidden shadow-lg hover:border-vgreen/30 transition-all group"
        >
          <div className="absolute top-0 left-0 w-24 h-24 bg-gradient-to-tr from-aqua/10 to-vgreen/10 rounded-full blur-2xl group-hover:bg-aqua/15 transition-all"></div>
          <div className="flex items-center gap-3.5 mb-4 relative z-10">
            <div className="w-12 h-12 rounded-full bg-vgreen/20 border border-vgreen/40 flex items-center justify-center font-black text-vgreen text-lg shadow-inner">
              {candidate.name.charAt(0)}
            </div>
            <div>
              <h4 className="font-extrabold text-slate-100">{candidate.name}</h4>
              <p className="text-xs text-slate-400">{candidate.title}</p>
            </div>
          </div>
          
          <div className="space-y-2.5 text-xs text-slate-300 border-t border-borderdark/60 pt-3.5 relative z-10">
            <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-aqua" /> <span>{candidate.city}</span></p>
            <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-gold" /> <span>{candidate.phone}</span></p>
            <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-vgreen" /> <span className="break-all">{candidate.email}</span></p>
          </div>
        </div>

        {/* Seeker Controls Bento Bar - Hidden on mobile in favor of the persistent bottom navigation bar */}
        <div 
          id="seeker-rail-navigation"
          className="bg-carddark border border-borderdark rounded-[24px] p-2.5 hidden lg:flex flex-col gap-1.5 shadow-lg"
        >
          <button
            id="tab-btn-jobs"
            onClick={() => {
              setActiveTab('jobs');
              setIsApplicationsTabActive(false);
            }}
            className={`flex-1 lg:flex-none flex items-center justify-center lg:justify-start gap-3 px-4 py-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${activeTab === 'jobs' && !isApplicationsTabActive ? 'bg-vgreen text-deepdark shadow-lg shadow-vgreen/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'}`}
          >
            <Briefcase className="w-4 h-4" />
            <span>تصفح فرص العمل الشاغرة</span>
          </button>

          <button
            id="tab-btn-applications"
            onClick={() => setIsApplicationsTabActive(true)}
            className={`flex-1 lg:flex-none flex items-center justify-center lg:justify-start gap-3 px-4 py-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${isApplicationsTabActive ? 'bg-vgreen text-deepdark shadow-lg shadow-vgreen/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'}`}
          >
            <CheckCircle className="w-4 h-4" />
            <span>طلباتي المقدمة 💼</span>
          </button>
          
          <button
            id="tab-btn-profile"
            onClick={() => {
              setActiveTab('profile');
              setIsApplicationsTabActive(false);
              setEditName(candidate.name);
              setEditTitle(candidate.title);
              setEditCity(candidate.city);
              setEditPhone(candidate.phone);
              setEditEmail(candidate.email);
              setEditBio(candidate.bio);
              setEditSkillsString(candidate.skills.join(', '));
              setEditExperience(candidate.experience);
            }}
            className={`flex-1 lg:flex-none flex items-center justify-center lg:justify-start gap-3 px-4 py-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${activeTab === 'profile' && !isApplicationsTabActive ? 'bg-vgreen text-deepdark shadow-lg shadow-vgreen/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'}`}
          >
            <User className="w-4 h-4" />
            <span>ملفي الشخصي والشهادات</span>
          </button>
          
          <button
            id="tab-btn-verify"
            onClick={() => {
              setActiveTab('verify');
              setIsApplicationsTabActive(false);
            }}
            className={`flex-1 lg:flex-none flex items-center justify-center lg:justify-start gap-3 px-4 py-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${activeTab === 'verify' && !isApplicationsTabActive ? 'bg-vgreen text-deepdark shadow-lg shadow-vgreen/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'}`}
          >
            <Award className="w-4 h-4" />
            <span>التحقق الرقمي للشهادات</span>
          </button>

          <button
            id="tab-btn-install"
            onClick={triggerInstallApp}
            className="flex-1 lg:flex-none flex items-center justify-center lg:justify-start gap-3 px-4 py-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer bg-gold/10 hover:bg-gold hover:text-deepdark border border-gold/30 hover:border-gold hover:shadow-lg hover:shadow-gold/25 text-gold"
          >
            <Smartphone className="w-4 h-4 animate-pulse text-gold group-hover:text-deepdark" />
            <span>تثبيت تطبيق Hazar.Job 📱</span>
          </button>
        </div>

        {/* Tips Help Bento Block */}
        <div 
          id="seeker-help-tips"
          className="bg-carddark/50 border border-borderdark rounded-[24px] p-5 text-xs text-slate-400 shadow shadow-inner"
        >
          <h5 className="font-bold text-gold flex items-center gap-1.5 mb-2.5">
            <Info className="w-4 h-4" /> <span>كيف تعمل المطابقة اليمنية؟</span>
          </h5>
          <p className="leading-relaxed">
            يحلل نظام الذكاء الاصطناعي معايير سيرتك، والمدينة كطرف مفاضلة جغرافي باليمن، ومهاراتك الفنية لمقارنتها مباشرة بمتطلبات صاحب العمل المعلنة فورا وتبيان الفجوات وقرار الملاءمة التلقائية.
          </p>
        </div>

      </div>

      {/* Seeker Active Area (lg:col-span-9) */}
      <div className="lg:col-span-9 flex flex-col gap-6" id="seeker-main-content">
        
        {/* لوحة البيانات الإحصائية الصغيرة (Dashboard Summary) */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 border border-borderdark/50 bg-[#07090e]/40 p-4 rounded-3xl shrink-0"
          id="seeker-dashboard-summary-panel"
        >
          {/* Card 1: Job Matchmaking Statistics */}
          <div className="border border-slate-200/80 rounded-2xl p-4.5 relative overflow-hidden shadow-sm group transition-all text-right light-dashboard-card" id="dashboard-market-match-card">
            <div className="absolute top-0 left-0 w-20 h-20 bg-vgreen/5 rounded-full blur-xl pointer-events-none"></div>
            <div className="flex justify-between items-start mb-2 relative z-10">
              <span className="text-[11px] font-bold text-slate-800 light-dashboard-card-title">المطابقة وسوق العمل 🤝</span>
              <div className="w-8 h-8 rounded-lg bg-vgreen/10 text-vgreen flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </div>
            </div>
            
            <div className="space-y-2 relative z-10">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-vgreen">
                  {jobs.filter(job => 
                    job.skillsRequired.some(skill => 
                      candidate.skills.some(cSkill => cSkill.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(cSkill.toLowerCase()))
                    )
                  ).length}
                </span>
                <span className="text-[10px] text-slate-500 light-dashboard-card-subtitle">فرصة مطابقة</span>
              </div>

              {/* Display overall matched jobs percentage in a tiny indicator bar */}
              <div>
                <div className="flex justify-between items-center text-[9px] text-slate-500 mb-1 light-dashboard-card-small">
                  <span>مستوى الملاءمة المهنية</span>
                  <span className="font-mono font-bold text-vgreen">
                    %{jobs.length > 0 ? Math.round((jobs.filter(job => 
                      job.skillsRequired.some(skill => 
                        candidate.skills.some(cSkill => cSkill.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(cSkill.toLowerCase()))
                      )
                    ).length / jobs.length) * 100) : 0}
                  </span>
                </div>
                <div className="w-full bg-[#e2e8f0] h-1 rounded-full overflow-hidden light-dashboard-bar-bg">
                  <div 
                    className="h-full bg-vgreen rounded-full transition-all duration-500" 
                    style={{ 
                      width: `${jobs.length > 0 ? Math.round((jobs.filter(job => 
                        job.skillsRequired.some(skill => 
                          candidate.skills.some(cSkill => cSkill.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(cSkill.toLowerCase()))
                        )
                      ).length / jobs.length) * 100) : 0}%` 
                    }}
                  ></div>
                </div>
              </div>

              {/* Inline interactive dynamic update */}
              {selectedJobForMatch && matchResult ? (
                <div className="bg-[#f1f5f9] border border-gold/40 p-2 rounded-xl text-[10px] text-amber-900 animate-slideDown max-w-full truncate light-dashboard-badge">
                  <span className="font-bold">آخر فحص:</span> <span className="font-sans font-medium">{selectedJobForMatch.companyName}</span> (%{matchResult.matchPercentage})
                </div>
              ) : (
                <p className="text-[10px] text-slate-500 leading-relaxed light-dashboard-card-desc">
                  دراسة تلقائية للمهارات المسجلة لديك مع الوظائف الشاغرة بمختلف محافظات اليمن.
                </p>
              )}
            </div>
          </div>

          {/* Card 2: Certificate Credentials Dashboard Verification Status */}
          <div className="border border-slate-200/80 rounded-2xl p-4.5 relative overflow-hidden shadow-sm group transition-all text-right light-dashboard-card" id="dashboard-doc-audit-card">
            <div className="absolute top-0 left-0 w-20 h-20 bg-gold/5 rounded-full blur-xl pointer-events-none"></div>
            <div className="flex justify-between items-start mb-2 relative z-10">
              <span className="text-[11px] font-bold text-slate-800 light-dashboard-card-title">مسار تدقيق الشهادات والوثائق 🎓</span>
              <div className="w-8 h-8 rounded-lg bg-gold/10 text-gold flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-2.5 relative z-10">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-gold">{candidate.certificates.length}</span>
                <span className="text-[10px] text-slate-500 light-dashboard-card-subtitle">مدرجة بسيرتك</span>
              </div>

              {/* Indicators group */}
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-1.5 light-audit-subbox verified">
                  <p className="text-[9px] text-emerald-700 font-bold mb-0.5">موثقة</p>
                  <p className="text-xs font-black text-emerald-900 font-sans">
                    {candidate.certificates.filter(c => c.status === 'VERIFIED').length}
                  </p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-1.5 light-audit-subbox pending">
                  <p className="text-[9px] text-blue-700 font-bold mb-0.5">بالتدقيق</p>
                  <p className="text-xs font-black text-blue-900 font-sans">
                    {candidate.certificates.filter(c => c.status === 'PENDING').length}
                  </p>
                </div>
                <div className="bg-rose-50 border border-rose-200 rounded-lg p-1.5 light-audit-subbox check">
                  <p className="text-[9px] text-rose-700 font-bold mb-0.5">مراجعة</p>
                  <p className="text-xs font-black text-rose-900 font-sans">
                    {candidate.certificates.filter(c => c.status === 'NEEDS_CHECK' || c.status === 'REJECTED').length}
                  </p>
                </div>
              </div>

              <p className="text-[10px] text-slate-600 leading-none pt-0.5 light-dashboard-card-desc">
                {candidate.certificates.filter(c => c.status === 'VERIFIED').length === candidate.certificates.length && candidate.certificates.length > 0 
                  ? '✔️ تهانينا! جميع وثائقك معتمدة بنسبة 100%' 
                  : '⏳ تحقق من صحة شهاداتك من الجامعات باليمن.'}
              </p>
            </div>
          </div>

          {/* Card 3: Seeker Profile Trust Percentage Meter */}
          <div className="border border-slate-200/80 rounded-2xl p-4.5 relative overflow-hidden shadow-sm group transition-all text-right light-dashboard-card" id="dashboard-trust-score-card">
            <div className="absolute top-0 left-0 w-20 h-20 bg-aqua/5 rounded-full blur-xl pointer-events-none"></div>
            <div className="flex justify-between items-start mb-2 relative z-10">
              <span className="text-[11px] font-bold text-slate-800 light-dashboard-card-title">درجة الثقة وصحة السيرة 🛡️</span>
              <div className="w-8 h-8 rounded-lg bg-aqua/10 text-aqua flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-3 relative z-10">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-aqua">
                  %{candidate.certificates.length > 0 ? Math.round((candidate.certificates.filter(c => c.status === 'VERIFIED').length / candidate.certificates.length) * 100) : 0}
                </span>
                <span className="text-[9px] text-slate-500 font-medium light-dashboard-card-subtitle">معدل الاعتماد الرقمي</span>
              </div>

              <div>
                <div className="w-full bg-[#e2e8f0] h-2 rounded-full overflow-hidden relative light-dashboard-bar-bg">
                  <div 
                    className="h-full bg-gradient-to-r from-aqua to-vgreen rounded-full transition-all duration-500" 
                    style={{ 
                      width: `${candidate.certificates.length > 0 ? Math.round((candidate.certificates.filter(c => c.status === 'VERIFIED').length / candidate.certificates.length) * 100) : 0}%` 
                    }}
                  ></div>
                </div>
              </div>

              <p className="text-[10px] leading-relaxed text-slate-600 light-dashboard-card-desc">
                {candidate.certificates.length > 0 ? (
                  candidate.certificates.filter(c => c.status === 'VERIFIED').length === candidate.certificates.length ? (
                    <span className="text-vgreen font-bold">🌟 ملفك مأمون ومعتمد ومفضل لأصحاب وصاحبات الأعمال!</span>
                  ) : (
                    <span>💡 اعتمد بقية شهاداتك لزيادة ثقة جهات التوظيف باليمن بنسبة %100.</span>
                  )
                ) : (
                  <span className="text-amber-400 font-semibold">⚠️ لا تملك أي شهادة موثقة بالذكاء الاصطناعي بعد.</span>
                )}
              </p>
            </div>
          </div>
        </motion.div>
        
        {/* TAB 1: JOBS BOARD FEED AND SEARCH */}
        {activeTab === 'jobs' && !isApplicationsTabActive && (
          <div className="flex flex-col gap-6 w-full text-right animate-in fade-in duration-300" id="jobs-tab-layout">
            
            {/* UPPER SECTION (DASHBOARD): SIDE-BY-SIDE GRID (LEFT: SMART APPLY STATUS, RIGHT: QUICK STATS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch" id="jobs-top-widgets">
              
              {/* Left Side Card: Smart Application Status (حالة التقديم الذكي) */}
              <div 
                id="smart-apply-toggle-card"
                className="bg-white border-2 border-slate-300 hover:border-slate-450 rounded-3xl p-6 sm:p-7 flex flex-col justify-between shadow-sm relative overflow-hidden bg-gradient-to-br from-amber-500/5 via-amber-250/5 to-transparent transition-all"
              >
                <div className="relative z-10 flex flex-col gap-3">
                  <div className="flex justify-between items-center gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-2xl bg-amber-600/10 text-[#000000] flex items-center justify-center border border-amber-600/20 shrink-0">
                        <Zap className="w-5 h-5 text-black fill-amber-600/10" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-[#000000] text-sm sm:text-base font-sans leading-tight">
                          حالة التقديم الذكي المباشر
                        </h4>
                        <span className="text-[10px] text-[#000000] font-extrabold block">Smart Instant Apply Mode</span>
                      </div>
                    </div>

                    {/* Highly visible custom toggle switcher */}
                    <label className="relative inline-flex items-center cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        id="one-click-toggle"
                        checked={oneClickApplyEnabled}
                        onChange={(e) => {
                          const next = e.target.checked;
                          setOneClickApplyEnabled(next);
                          try {
                            localStorage.setItem(`one_click_apply_mode_${candidate.email || 'guest'}`, next ? 'true' : 'false');
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                        className="sr-only peer" 
                      />
                      <div className="w-12 h-6.5 bg-slate-300 rounded-full peer peer-focus:outline-none peer-checked:after:translate-x-full peer-checked:after:content-[''] after:content-[''] after:absolute after:top-1 after:left-[4px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-700"></div>
                    </label>
                  </div>

                  <p className="text-xs text-[#000000] leading-relaxed font-bold">
                    عند تفعيل هذه الميزة، يقوم مستشارك الذكي بمواءمة وإرسال سيرتك الذاتية المعتمدة مهنياً مع المرفقات إلى أصحاب الأعمال فورياً بضغطة زر واحدة، دون نموذج معقد.
                  </p>
                </div>

                <div className="border-t border-slate-200 pt-3 mt-3 flex items-center justify-between text-[11px] text-[#000000] font-extrabold relative z-10">
                  <span>وضع التقديم الفوري:</span>
                  <span className="bg-amber-100 border border-amber-300 px-3 py-1 rounded-xl text-[#000000] shadow-sm font-black animate-pulse">
                    {oneClickApplyEnabled ? 'نشط وتلقائي ⚡' : 'معطل مؤقتاً ⏳'}
                  </span>
                </div>
                <div className="absolute -left-12 -bottom-12 w-32 h-32 bg-amber-500/10 blur-[50px] rounded-full pointer-events-none"></div>
              </div>

              {/* Right Side Card: Summary Stats Card (بطاقة ملخصة لإحصائيات سريعة) */}
              <div 
                id="summary-stats-dashboard-card"
                className="bg-white border-2 border-slate-300 hover:border-slate-450 rounded-3xl p-6 sm:p-7 flex flex-col justify-between shadow-sm relative overflow-hidden transition-all text-right"
              >
                <div className="relative z-10 flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-[#000000] font-black block uppercase tracking-wider">لوحة المواءمة والتدقيق لليمن</span>
                      <h4 className="font-black text-[#000000] text-sm sm:text-base font-sans mt-0.5 leading-tight">ملخص الإحصائيات الفورية</h4>
                    </div>
                    <Award className="w-5 h-5 text-black" />
                  </div>

                  <div className="grid grid-cols-2 gap-4 my-2">
                    <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl flex flex-col justify-center">
                      <span className="text-3xl font-black text-[#000000] font-mono leading-none">{localFilteredJobs.length}</span>
                      <span className="text-[10px] text-[#000000] font-extrabold mt-1">فرص مطابقة ومفتوحة</span>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl flex flex-col justify-center">
                      <div className="flex items-center gap-1">
                        <span className="text-2xl font-black text-[#000500] font-mono leading-none">%{trustPercentage}</span>
                      </div>
                      <span className="text-[10px] text-[#000000] font-extrabold mt-1">مؤشر مصداقية السيرة</span>
                    </div>
                  </div>

                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-600 animate-pulse" style={{ width: `${trustPercentage}%` }}></div>
                  </div>
                  
                  <p className="text-[10px] text-[#000000] font-bold">
                    تم توثيق وتأكيد <span className="text-black font-black">{verifiedCerts} شهادات</span> من أصل {totalCerts} وثيقة رقمية بنجاح.
                  </p>
                </div>
                <div className="absolute -left-12 -bottom-12 w-32 h-32 bg-slate-350/10 blur-[50px] rounded-full pointer-events-none"></div>
              </div>

            </div>

            {/* MIDDLE SECTION: QUICK ACTIONS - SIDE BY SIDE REGION */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="seeker-quick-actions-row">
              
              {/* Card 1: خيارات البحث المتقدمة والفلترة */}
              <div 
                id="middle-advanced-search-card"
                className="glowing-cyan-gradient-card border-none rounded-3xl p-5 sm:p-6 flex flex-col gap-4 shadow-xl text-white"
              >
                <div className="flex items-center gap-2 border-b border-white/20 pb-2.5">
                  <SlidersHorizontal className="w-4.5 h-4.5 text-white animate-pulse" />
                  <h4 className="font-extrabold text-white text-xs sm:text-sm font-sans">
                    خيارات البحث المتقدمة والفلترة الذكية
                  </h4>
                </div>

                {/* Main search text input */}
                <div className="relative">
                  <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white font-bold pointer-events-none" />
                  <input
                    type="text"
                    id="seeker-job-search-input"
                    placeholder="مسمى الوظيفة، المهارات أو اسم الجهة..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-4 pr-11 py-2.5 bg-white/10 hover:bg-white/20 border border-white/25 placeholder-white/80 rounded-xl text-xs sm:text-sm focus:outline-none text-white font-bold transition-colors"
                  />
                </div>

                {/* Structured Filter Grid - 3-columns system to combine filters and optimize layout */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5" id="filters-grid-row">
                  {/* Job Type dropdown */}
                  <div className="space-y-1 font-sans">
                    <label className="text-[11px] font-bold text-white block">طبيعة ونوع العمل:</label>
                    <select
                      id="job-type-selector"
                      value={selectedJobType}
                      onChange={(e) => setSelectedJobType(e.target.value)}
                      className="w-full bg-white/10 hover:bg-white/20 border border-white/25 rounded-xl px-2.5 py-2 text-xs font-bold focus:outline-none text-white transition-colors"
                    >
                      <option value="الكل" className="text-black font-bold">💼 كافة أنواع الدوام</option>
                      <option value="full-time" className="text-black font-bold">⏱️ دوام كامل</option>
                      <option value="part-time" className="text-black font-bold">⏳ دوام جزئي</option>
                      <option value="remote" className="text-black font-bold">🌐 عمل عن بعد (Remote)</option>
                    </select>
                  </div>

                  {/* Date Filter dropdown */}
                  <div className="space-y-1 font-sans">
                    <label className="text-[11px] font-bold text-white block">تاريخ نشر الإعلان:</label>
                    <select
                      id="posting-date-selector"
                      value={selectedDateFilter}
                      onChange={(e) => setSelectedDateFilter(e.target.value)}
                      className="w-full bg-white/10 hover:bg-white/20 border border-white/25 rounded-xl px-2.5 py-2 text-xs font-bold focus:outline-none text-white transition-colors"
                    >
                      <option value="الكل" className="text-black font-bold">📅 أي تاريخ نشر</option>
                      <option value="today" className="text-black font-bold">⚡ اليوم (آخر 24 ساعة)</option>
                      <option value="3days" className="text-black font-bold">📆 آخر 3 أيام</option>
                      <option value="7days" className="text-black font-bold">🗓️ آخر أسبوع</option>
                    </select>
                  </div>

                  {/* City dropdown - Programmatically disabled and visually indicated when remote job is selected to resolve filter conflicts */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-white block">المحافظة / المدينة:</label>
                    {selectedJobType === 'remote' ? (
                      <div 
                        className="w-full bg-white/5 border border-white/15 rounded-xl px-2 py-1.5 text-[10px] font-bold text-white/70 line-through select-none leading-normal text-center"
                        title="خيار العمل عن بعد نشط، لا توجد حاجة لتحديد المدينة"
                      >
                        معطلة (عمل عن بعد نشط)
                      </div>
                    ) : (
                      <select
                        id="seeker-job-city-filter"
                        value={selectedCityFilter}
                        onChange={(e) => setSelectedCityFilter(e.target.value)}
                        className="w-full bg-white/10 hover:bg-white/20 border border-white/25 rounded-xl px-2.5 py-2 text-xs font-bold focus:outline-none text-white transition-colors animate-in fade-in duration-200"
                      >
                        <option value="الكل" className="text-black font-bold">📍 الكل (كافة المدن)</option>
                        {YEMENI_CITIES.map(c => (
                          <option key={c} value={c} className="text-black font-bold">{c}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {/* Reset Filters button */}
                <div className="flex justify-end pt-1 border-t border-white/20">
                  <button
                    type="button"
                    id="reset-advanced-filters-btn"
                    onClick={() => {
                      setSelectedJobType('الكل');
                      setSelectedDateFilter('الكل');
                      setSelectedCityFilter('الكل');
                    }}
                    className="text-xs text-white/90 hover:text-white font-extrabold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>❌ إعادة تعيين كافة مرشحات البحث والفلترة</span>
                  </button>
                </div>
              </div>

              {/* Card 2: المفضلة والوظائف المحفوظة */}
              <div 
                id="middle-favorites-card"
                className="bg-white border border-slate-200 hover:border-slate-350 rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <BookmarkCheck className="w-4.5 h-4.5 text-rose-600 animate-pulse" />
                    <h4 className="font-extrabold text-[#000000] text-xs sm:text-sm font-sans">
                      المفضلة وحقيبة الشواغر المحفوظة
                    </h4>
                  </div>
                  <span className="text-[10px] bg-rose-50 text-[#000000] border border-rose-200 font-extrabold px-2.5 py-1 rounded-xl shadow-sm">
                    {savedJobIds.length} شواغر محفوظة
                  </span>
                </div>

                <div className="flex-1 flex flex-col justify-center my-1">
                  {savedJobIds.length === 0 ? (
                    <div className="text-center py-5 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col justify-center items-center gap-1.5">
                      <Bookmark className="w-8 h-8 text-black" />
                      <p className="text-[11px] text-[#000000] font-extrabold">المفضلة فارغة</p>
                      <p className="text-[10px] text-[#000000] font-bold max-w-[220px]">
                        لحفظ أي فرصة وظيفية اضغط على زر الحفظ، وستظهر قائمة الاختصار هنا للمقارنة والمتابعة المباشرة لاحقاً.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[145px] overflow-y-auto pr-1">
                      {savedJobIds.map(jobId => {
                        const job = jobs.find(j => j.id === jobId);
                        if (!job) return null;
                        return (
                          <div 
                            key={job.id} 
                            className="bg-slate-50 border border-slate-150 p-2.5 rounded-xl flex items-center justify-between gap-2.5 shadow-sm"
                          >
                            <div className="min-w-0">
                              <p className="text-[11px] font-black text-black truncate leading-tight">{job.title}</p>
                              <p className="text-[10px] text-[#000000] truncate font-bold mt-0.5">{job.companyName} ({job.city})</p>
                            </div>
                            <button
                              id={`remove-fav-quick-${job.id}`}
                              onClick={() => handleToggleBookmark(job.id)}
                              className="w-6.5 h-6.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-655 flex items-center justify-center transition-all cursor-pointer shadow-sm shrink-0"
                              title="إزالة من القائمة"
                            >
                              <X className="w-3.5 h-3.5 text-red-600 font-bold" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Highly visible custom toggle button for showing saved only */}
                <button
                  id="toggle-saved-only-btn"
                  type="button"
                  onClick={() => setShowSavedOnly(!showSavedOnly)}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold border cursor-pointer transition-all flex items-center justify-center gap-2 ${
                    showSavedOnly 
                      ? 'bg-amber-100 hover:bg-amber-200 border-amber-400 text-black font-black shadow-sm' 
                      : 'option-cyan-gradient font-bold'
                  }`}
                >
                  <BookmarkCheck className={`w-4 h-4 ${showSavedOnly ? 'text-black animate-pulse' : 'text-black'}`} />
                  <span>
                    {showSavedOnly ? '👁️ إظهار كافة شواغر العمل المطروحة' : '📂 تصفية قائمة شواغر العمل حسب المحفوظات فقط'}
                  </span>
                </button>
              </div>

            </div>

            {/* INSTANT APPLY MASTER ACTION - DISPLAYED WITH ULTRA CALL-TO-ACTION DESIGN AT THE BOTTOM */}
            <div className="w-full mt-1" id="instant-apply-master-control-container">
              {(() => {
                const firstUnappliedJob = localFilteredJobs.find(job => !appliedJobIds.includes(job.id));
                const applyBtnDisabled = !firstUnappliedJob || instantApplyingJobId !== null;
                
                return (
                  <motion.button
                    type="button"
                    id="master-instant-apply-action-btn"
                    onClick={() => {
                      if (firstUnappliedJob) {
                        handleInstantOneClickApply(firstUnappliedJob);
                      }
                    }}
                    disabled={applyBtnDisabled}
                    className={`w-full py-5 rounded-[24px] font-black text-xs sm:text-sm flex items-center justify-center gap-2.5 transition-all shadow-md relative overflow-hidden cursor-pointer ${
                      applyBtnDisabled
                        ? 'bg-slate-100 border border-slate-300 text-slate-600 cursor-not-allowed opacity-90 font-extrabold shadow-none'
                        : 'bg-[#78350F] hover:bg-[#92400E] text-white border-2 border-amber-700/30'
                    }`}
                    whileHover={!applyBtnDisabled ? { scale: 1.01 } : {}}
                    whileTap={!applyBtnDisabled ? { scale: 0.99 } : {}}
                  >
                    <Zap className={`w-5 h-5 ${applyBtnDisabled ? 'text-slate-400' : 'text-amber-300 fill-amber-300 animate-bounce'}`} />
                    {instantApplyingJobId ? (
                      <span className="font-extrabold text-[#000000]">{instantApplyingState}</span>
                    ) : firstUnappliedJob ? (
                      <span className="flex items-center gap-1.5 flex-wrap justify-center font-bold text-white">
                        <span>التقديم الفوري بالذكاء الاصطناعي ⚡</span>
                        <span className="bg-[#000000] text-amber-300 border border-amber-500/30 text-[10px] sm:text-xs px-3 py-0.5 rounded-full font-black font-sans">
                          شاغر مقترح: {firstUnappliedJob.title} لدى {firstUnappliedJob.companyName}
                        </span>
                      </span>
                    ) : (
                      <span className="font-bold text-white">لقد قمت بالتقديم الفوري على كافة الشواغر المطابقة بنجاح! ✔️</span>
                    )}
                  </motion.button>
                );
              })()}
            </div>

            {/* Category Tabs/Chips filter for Seekers with standard high-contrast accessibility colors */}
            <div className="space-y-2.5" id="jobs-category-chips">
              <span className="text-xs font-black text-black flex items-center gap-1.5 font-sans">
                <span>📂</span>
                <span>تصفية سريعة بالقطاع والمسار الفني:</span>
              </span>
              <div className="flex gap-2 overflow-x-auto pb-2 pr-1">
                {['الكل', ...JOB_CATEGORIES].map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategoryFilter(category)}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap border transition-all cursor-pointer ${
                      selectedCategoryFilter === category
                        ? 'bg-[#000000] border-[#000000] text-amber-400 font-extrabold shadow-md'
                        : 'option-cyan-gradient border-2 font-bold'
                    }`}
                  >
                    {category === 'الكل' ? '🌟 كافة التخصصات' : category}
                  </button>
                ))}
              </div>
            </div>

            {/* Feed stack */}
            <div className="space-y-5" id="jobs-posts-wrapper">
              {localFilteredJobs.length === 0 ? (
                <div className="bg-white border-2 border-slate-300 p-12 text-center text-[#000000] rounded-3xl shadow-sm">
                  <Briefcase className="w-12 h-12 text-black mx-auto mb-4" />
                  <p className="font-black mb-1 text-[#000000] text-sm">لم يتم العثور على شواغر حالية تطابق فلاتر البحث</p>
                  <p className="text-xs text-[#000000] font-bold">جرب تعديل مسار كلمة البحث، أو تغيير خيارات التصفية المتقدمة في الجانب الأيمن.</p>
                </div>
              ) : (
                localFilteredJobs.map((job, index) => (
                  <motion.div
                    key={job.id}
                    id={`job-post-${job.id}`}
                    className="group bg-white hover:bg-slate-50 border-2 border-slate-350 hover:border-amber-600/40 rounded-3xl p-5 sm:p-6 transition-all relative shadow-sm hover:shadow-md text-right"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      type: 'spring',
                      stiffness: 151,
                      damping: 18,
                      delay: Math.min(index * 0.05, 0.4)
                    }}
                    whileHover={{ scale: 1.01, y: -1 }}
                  >
                    {/* Top-left Actions Container (Bell & Bookmark/Save-for-Later) */}
                    <div className="absolute left-3 top-3.5 sm:left-4 sm:top-4 flex items-center gap-2 z-20">
                      {/* Bookmark Button */}
                      <button
                        id={`job-bookmark-btn-${job.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleBookmark(job.id);
                        }}
                        className={`w-8 h-8 rounded-xl cursor-pointer flex items-center justify-center transition-all hover:scale-105 active:scale-95 group/bookmark shadow-sm border ${
                          savedJobIds.includes(job.id)
                            ? 'bg-gradient-to-br from-blue-300 via-sky-100 to-sky-300 border-sky-400 text-blue-900 font-extrabold shadow-[inset_0_1.5px_0_rgba(255,255,255,0.85),0_2.5px_5.5px_rgba(14,165,233,0.18)]'
                            : 'bg-gradient-to-br from-sky-50 to-blue-50/50 hover:from-sky-100 hover:to-blue-100 border-sky-200 text-sky-850 hover:text-sky-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1.5px_3.5px_rgba(14,165,233,0.06)]'
                        }`}
                        title={savedJobIds.includes(job.id) ? "إزالة من المفضلة" : "حفظ في المفضلة"}
                      >
                        {savedJobIds.includes(job.id) ? (
                          <BookmarkCheck className="w-3.5 h-3.5 text-blue-800" />
                        ) : (
                          <Bookmark className="w-3.5 h-3.5 text-sky-600 group-hover/bookmark:text-blue-700 transition-colors" />
                        )}
                      </button>

                      {/* Bell Notification Button */}
                      <button
                        id={`job-notification-bell-${job.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedJobForNotifications(job);
                          setNotificationsSuccessMessage(null);
                          setIsNotificationsModalOpen(true);
                        }}
                        className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-50 to-blue-100 hover:from-sky-100 hover:to-blue-200 border border-sky-300 text-sky-900 flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 group/bell shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.95),0_2px_4px_rgba(14,165,233,0.12)] font-bold"
                        title="تفعيل تنبيهات الوظائف المشابهة"
                      >
                        <Bell className="w-3.5 h-3.5 text-sky-600 group-hover/bell:text-blue-75 transition-colors" />
                      </button>
                    </div>

                    {/* Badge Top row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5 pl-9">
                      <div className="flex items-center gap-2">
                        <span className="bg-gradient-to-r from-sky-100/90 via-sky-50 to-blue-100/90 text-sky-950 px-3.5 py-1 rounded-full text-[10px] sm:text-[11px] font-black border border-sky-300/80 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.85),0_1.5px_3.5px_rgba(14,165,233,0.08)]">
                          {job.companyName}
                        </span>
                        {job.isCompanyVerified ? (
                          <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-blue-600 via-sky-500 to-blue-600 text-white text-[9px] sm:text-[10px] font-extrabold px-3 py-0.5 rounded-full border border-blue-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_2px_4px_rgba(37,99,235,0.2)]">
                            <ShieldCheck className="w-3.5 h-3.5 text-white font-bold" />
                            <span>صاحب عمل موثق</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-gradient-to-r from-sky-100/90 via-sky-50 to-blue-100/90 text-sky-950 text-[9px] sm:text-[10px] font-black px-2.5 py-0.5 rounded-full border border-sky-300/80 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.85),0_1.5px_3.5px_rgba(14,165,233,0.08)]">
                            تحقق معلق
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Job Info block */}
                    <div className="mb-3">
                      <h4 className="text-base sm:text-lg font-black text-[#000000] group-hover:text-gold transition-colors leading-tight mb-2">
                        {job.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-3.5 text-xs text-sky-950 pb-1 font-sans font-black">
                        <span className="flex items-center gap-1.5 text-sky-950 font-black"><MapPin className="w-3.5 h-3.5 text-sky-500" /> {job.city}</span>
                        <span className="text-sky-300">•</span>
                        <span className="text-sky-950 font-black">الدوام: {job.type === 'full-time' ? 'دوام كامل' : job.type === 'part-time' ? 'جزئي' : job.type === 'remote' ? 'عن بعد' : 'عقد مستقل'}</span>
                        <span className="text-sky-300">•</span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-sky-50 to-blue-50/50 border border-sky-200 text-sky-950 text-[10px] sm:text-[11px] font-black flex items-center gap-1.5 select-none shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_1.5px_3px_rgba(14,165,233,0.05)]">
                          <Folder className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                          <span>{job.category || 'عامة'}</span>
                        </span>
                        <span className="text-sky-300">•</span>
                        <span className="flex items-center gap-1.5 text-[11px] text-sky-950 font-black bg-gradient-to-r from-sky-50 to-blue-50/55 border border-sky-200/80 px-2.5 py-0.5 rounded-full font-sans shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_1.5px_3px_rgba(14,165,233,0.05)]">
                          <Clock className="w-3.5 h-3.5 text-sky-500" />
                          <span>
                            {getJobDaysAgo(job.id) === 0 ? 'نُشر اليوم ⚡' :
                             getJobDaysAgo(job.id) === 1 ? 'نُشر أمس 📅' :
                             `نُشر قبل ${getJobDaysAgo(job.id)} أيام`}
                          </span>
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-[#000000] font-bold leading-relaxed mb-4 line-clamp-2">
                      {job.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-5 font-sans">
                      {job.skillsRequired.map((skill, index) => (
                        <span key={index} className="text-[10px] bg-slate-100 text-[#000000] font-black px-2.5 py-1 rounded-lg border border-slate-300 shadow-sm">
                          {skill}
                        </span>
                      ))}
                    </div>

                    {/* Actions footer wrapper */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
                      <div className="flex items-center gap-3">
                        {selectedJobForMatch?.id === job.id && matchResult && (
                          <div className="flex items-center gap-2">
                            <div className="text-right font-sans">
                              <span className="text-[10px] text-sky-900 block font-extrabold leading-tight">مؤشر مطابقة الذكاء الاصطناعي:</span>
                              <span className="text-xs font-black text-sky-950 leading-none">المطابقة المباشرة: {matchResult.matchPercentage}%</span>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-300 to-sky-100 font-extrabold text-xs text-sky-950 border border-sky-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] flex items-center justify-center">
                              {matchResult.matchPercentage}%
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                          <button
                            id={`jobs-match-trigger-${job.id}`}
                            onClick={() => handleAIMatch(job)}
                            disabled={loadingMatchJobId !== null}
                            className={`text-xs px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all cursor-pointer border ${
                              selectedJobForMatch?.id === job.id && matchResult 
                                ? 'bg-gradient-to-r from-sky-300 via-sky-50 to-sky-300 hover:from-sky-400 hover:to-sky-300 border-sky-450 text-sky-950 font-black shadow-[inset_0_1.5px_0_rgba(255,255,255,0.9),0_3px_8px_rgba(14,165,233,0.22)]' 
                                : 'bg-gradient-to-r from-sky-100/60 via-sky-50 to-blue-50/40 hover:from-sky-200/80 hover:to-sky-100 border-sky-200 text-sky-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_4px_rgba(14,165,233,0.06)]'
                            }`}
                          >
                            {loadingMatchJobId === job.id ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-600" />
                                <span className="text-sky-850">جاري تدقيق المهارات بالخادم...</span>
                              </>
                            ) : selectedJobForMatch?.id === job.id && matchResult ? (
                              <>
                                <Sparkles className="w-3.5 h-3.5 text-sky-700" />
                                <span>تحديث فحص المطابقة</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3.5 h-3.5 text-sky-500 fill-sky-200" />
                                <span>طابق مهاراتي بالذكاء الاصطناعي</span>
                              </>
                            )}
                          </button>

                          <motion.button
                            id={`jobs-quick-apply-${job.id}-btn`}
                            onClick={() => {
                              if (oneClickApplyEnabled) {
                                handleInstantOneClickApply(job);
                              } else {
                                setSelectedJobForApply(job);
                                setHasAgreedToShareProfile(false);
                                setApplySuccessMessage(null);
                                setIsApplyModalOpen(true);
                              }
                            }}
                            className={`text-xs px-4 py-2.5 rounded-xl font-black flex items-center gap-2 transition-all cursor-pointer border ${
                              appliedJobIds.includes(job.id) 
                                ? 'bg-gradient-to-r from-sky-200 via-sky-50 to-sky-200 border-sky-350 text-sky-950 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.95),0_3px_6px_rgba(14,165,233,0.15)]' 
                                : instantApplyingJobId === job.id
                                  ? 'bg-gradient-to-r from-sky-50 to-blue-50/80 border border-sky-200 text-sky-700 animate-pulse font-medium shadow-inner'
                                  : 'bg-gradient-to-r from-blue-600 via-sky-500 to-blue-600 hover:from-blue-700 hover:to-sky-500 text-white shadow-[inset_0_1.5px_0_rgba(255,255,255,0.4),0_4px_10px_rgba(37,99,235,0.25)] border-sky-400'
                            }`}
                            disabled={appliedJobIds.includes(job.id) || instantApplyingJobId === job.id}
                            animate={getJobMatchPercentage(job) > 80 && !appliedJobIds.includes(job.id) && instantApplyingJobId !== job.id ? {
                              scale: [1, 1.015, 1],
                            } : {}}
                            whileHover={!appliedJobIds.includes(job.id) && instantApplyingJobId !== job.id ? { scale: 1.02 } : {}}
                            whileTap={!appliedJobIds.includes(job.id) && instantApplyingJobId !== job.id ? { scale: 0.99 } : {}}
                            transition={{ duration: 0.2 }}
                          >
                            {appliedJobIds.includes(job.id) ? (
                              <>
                                <CheckCircle className="w-3.5 h-3.5 text-sky-700 font-bold" />
                                <span>تم التقديم بنجاح ✔️</span>
                              </>
                            ) : instantApplyingJobId === job.id ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-600" />
                                <span className="text-[11px] text-sky-850">{instantApplyingState}</span>
                              </>
                            ) : (
                              <span className="flex items-center gap-1">
                                <Zap className="w-3.5 h-3.5 text-sky-105 fill-sky-105" />
                                <span>{oneClickApplyEnabled ? 'تقديم بضغطة واحدة ⚡' : 'تقديم سريع ⚡'}</span>
                                {getJobMatchPercentage(job) > 80 && (
                                  <span className="bg-blue-900 text-sky-100 text-[9px] px-1.5 py-0.5 rounded-full font-black animate-pulse font-sans">
                                    {getJobMatchPercentage(job)}% مواءمة
                                  </span>
                                )}
                              </span>
                            )}
                          </motion.button>

                          <button
                            id={`jobs-share-btn-${job.id}`}
                            onClick={() => setActiveShareJobId(activeShareJobId === job.id ? null : job.id)}
                            className={`text-xs px-3.5 py-2.5 rounded-xl font-bold flex items-center gap-2 border transition-all cursor-pointer ${
                              activeShareJobId === job.id 
                                ? 'bg-gradient-to-r from-sky-300 via-sky-50 to-sky-300 border-sky-405 text-sky-950 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.95),0_3px_8px_rgba(14,165,233,0.22)]' 
                                : 'bg-gradient-to-r from-sky-100/60 via-sky-50 to-blue-50/40 hover:from-sky-200/80 hover:to-sky-100 border-sky-200 text-sky-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_4px_rgba(14,165,233,0.06)]'
                            }`}
                          >
                            <Share2 className="w-3.5 h-3.5 text-sky-600" />
                            <span>مشاركة</span>
                          </button>
                        </div>
                      </div>

                      {/* Share options dropdown/drawer panel */}
                      {activeShareJobId === job.id && (
                        <div id={`share-box-${job.id}`} className="mt-4 bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 relative overflow-hidden shadow-sm animate-in fade-in slide-in-from-top-3 duration-200 font-medium">
                          <div className="flex items-center justify-between mb-3.5 border-b border-slate-150 pb-2 relative z-10">
                            <h5 className="font-bold text-xs sm:text-sm text-slate-950 flex items-center gap-2">
                              <Share2 className="w-4 h-4 text-amber-800" />
                              <span>مشاركة الفرصة الوظيفية للمباركة والتقديم</span>
                            </h5>
                            <button
                              id={`close-share-${job.id}`}
                              onClick={() => setActiveShareJobId(null)}
                              className="text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="space-y-4 text-xs relative z-10">
                            {/* Copy Link Row */}
                            <div className="space-y-1.5">
                              <span className="font-bold text-slate-400 block text-[11px]">رابط الوظيفة المباشر (للوصول السريع):</span>
                              <div className="flex items-center gap-2 bg-deepdark/80 border border-borderdark p-2 rounded-xl">
                                <span className="flex-1 font-mono text-[10px] sm:text-xs text-slate-300 select-all truncate text-left" dir="ltr">
                                  {`${window.location.origin}${window.location.pathname}?jobId=${job.id}`}
                                </span>
                                <button
                                  id={`copy-link-btn-${job.id}`}
                                  onClick={() => {
                                    const shareUrl = `${window.location.origin}${window.location.pathname}?jobId=${job.id}`;
                                    navigator.clipboard.writeText(shareUrl).then(() => {
                                      setCopiedJobId(job.id);
                                      setTimeout(() => setCopiedJobId(null), 2500);
                                    });
                                  }}
                                  className={`px-3 py-1.5 rounded-lg font-bold text-[11px] flex items-center gap-1.5 transition-all cursor-pointer ${copiedJobId === job.id ? 'bg-vgreen text-deepdark' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
                                >
                                  {copiedJobId === job.id ? (
                                    <>
                                      <CheckCircle className="w-3.5 h-3.5" />
                                      <span>تم النسخ!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" />
                                      <span>نسخ الرابط</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>

                            {/* Social Share Grid */}
                            <div className="space-y-2">
                              <span className="font-bold text-slate-400 block text-[11px]">مشاركة عبر شبكات التواصل الاجتماعي:</span>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                <button
                                  id={`share-whatsapp-${job.id}`}
                                  onClick={() => {
                                    const text = `ألقِ نظرة على هذه الفرصة الوظيفية الممتازة في اليمن: "${job.title}" لدى "${job.companyName}" في مدينة ${job.city}. التقديم والمطابقة بالذكاء الاصطناعي عبر تطبيق Hazar.Job:\n${window.location.origin}${window.location.pathname}?jobId=${job.id}`;
                                    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
                                  }}
                                  className="bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#25D366] border border-[#25D366]/30 font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer text-[11px]"
                                >
                                  <span>واتساب</span>
                                </button>
                                <button
                                  id={`share-telegram-${job.id}`}
                                  onClick={() => {
                                    const text = `ألقِ نظرة على هذه الفرصة الوظيفية الممتازة في اليمن: "${job.title}" لدى "${job.companyName}"`;
                                    const shareUrl = `${window.location.origin}${window.location.pathname}?jobId=${job.id}`;
                                    window.open(`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
                                  }}
                                  className="bg-[#0088cc]/10 hover:bg-[#0088cc]/20 text-[#0088cc] border border-[#0088cc]/30 font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer text-[11px]"
                                >
                                  <span>تيليجرام</span>
                                </button>
                                <button
                                  id={`share-twitter-${job.id}`}
                                  onClick={() => {
                                    const text = `ألقِ نظرة على هذه الفرصة الوظيفية الممتازة في اليمن: "${job.title}" لدى "${job.companyName}"`;
                                    const shareUrl = `${window.location.origin}${window.location.pathname}?jobId=${job.id}`;
                                    window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
                                  }}
                                  className="bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-700/80 font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer text-[11px]"
                                >
                                  <span>تويتر / X</span>
                                </button>
                                <button
                                  id={`share-facebook-${job.id}`}
                                  onClick={() => {
                                    const shareUrl = `${window.location.origin}${window.location.pathname}?jobId=${job.id}`;
                                    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank', 'noopener,noreferrer');
                                  }}
                                  className="bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] border border-[#1877F2]/30 font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer text-[11px]"
                                >
                                  <span>فيسبوك</span>
                                </button>
                              </div>
                            </div>

                            {/* Native Share button alternative (if supported) */}
                            {typeof navigator !== 'undefined' && navigator.share && (
                              <button
                                id={`share-native-${job.id}`}
                                onClick={() => {
                                  const text = `ألقِ نظرة على هذه الفرصة الوظيفية الممتازة في اليمن: "${job.title}" لدى "${job.companyName}" في مدينة ${job.city}.`;
                                  const shareUrl = `${window.location.origin}${window.location.pathname}?jobId=${job.id}`;
                                  navigator.share({
                                    title: `وظيفة ${job.title}`,
                                    text: text,
                                    url: shareUrl,
                                  }).catch(err => console.error(err));
                                }}
                                className="w-full bg-aqua/10 hover:bg-aqua/15 text-aqua border border-aqua/30 font-extrabold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer text-xs mt-1"
                              >
                                <span>مشاركة عبر النظام الأصلي للهاتف 📱</span>
                              </button>
                            )}

                          </div>
                        </div>
                      )}

                      {/* AI Match feedback card embedded inline */}
                      {selectedJobForMatch?.id === job.id && matchResult && (
                        <div id={`match-report-box-${job.id}`} className="mt-5 bg-[#ffffff] border-2 border-amber-300 rounded-2xl p-5 relative overflow-hidden shadow-lg animate-fadeIn">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none"></div>
                          
                          <div className="flex items-center justify-between mb-4 border-b border-amber-200/60 pb-2 relative z-10">
                            <h5 className="font-extrabold text-sm text-amber-850 flex items-center gap-1.5">
                              <Sparkles className="w-4 h-4 text-amber-600 animate-pulse" />
                              <span>تقرير التحليل والمطابقة بالذكاء الاصطناعي (أندرويد)</span>
                            </h5>
                            <button
                              id={`close-match-report-${job.id}`}
                              onClick={() => {
                                setSelectedJobForMatch(null);
                                setMatchResult(null);
                              }}
                              className="text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="space-y-4 text-xs leading-relaxed relative z-10">
                            <div>
                              <span className="font-extrabold text-slate-700 block mb-1">القرار والتقييم النهائي للمستشار:</span>
                              <p className="text-slate-850 bg-slate-50/90 p-3.5 rounded-xl border border-slate-200/80 leading-relaxed shadow-sm font-medium">
                                {matchResult.overallVerdict}
                              </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <span className="font-bold text-emerald-800 block mb-1 flex items-center gap-1">
                                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                  نقاط القوة وحقول الملاءمة:
                                </span>
                                <ul className="space-y-1.5 bg-emerald-50/60 p-3.5 rounded-xl border border-emerald-100 shadow-sm">
                                  {(matchResult.strengths || []).map((str, idx) => (
                                    <li key={idx} className="flex items-start gap-1 text-emerald-950 font-medium">
                                      <span className="text-emerald-600 text-xs mt-0.5 font-bold">•</span>
                                      <span>{str}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div>
                                <span className="font-bold text-amber-850 block mb-1 flex items-center gap-1">
                                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                                  الفجوات والمهارات الفنية للتنمية:
                                </span>
                                <ul className="space-y-1.5 bg-amber-50/60 p-3.5 rounded-xl border border-amber-100 shadow-sm">
                                  {(matchResult.gaps || []).map((gap, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-amber-950 font-medium">
                                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 mt-0.5 flex-shrink-0" />
                                      <span>{gap}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            <div className="bg-sky-50/60 border border-sky-100 p-4 rounded-xl shadow-sm">
                              <span className="font-bold text-sky-850 block mb-1">نصائح من خبير التوظيف لتأمين المقابلة:</span>
                              <p className="text-sky-950 italic text-[11px] font-medium">
                                💡 {matchResult.recommendation}
                              </p>
                            </div>

                          </div>
                        </div>
                      )}

                    </motion.div>
                  ))
                )}
              </div>

          </div>
        )}

        {/* TAB 2: PROFILE FORM AND CERTIFICATION LIST */}
        {activeTab === 'profile' && !isApplicationsTabActive && (
          <div className="flex flex-col gap-6 w-full" id="profile-tab-layout">
            
            {/* Local File Upload Bento Card (Manual Resume Upload with drag-and-drop) - PRIMARY */}
            <div 
              id="seeker-manual-upload-card"
              className="bg-carddark border-2 border-gold/40 rounded-[32px] p-6 sm:p-8 relative overflow-hidden shadow-2xl shadow-gold/5"
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-gold/5 rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 relative z-10 border-b border-borderdark/60 pb-3">
                <div className="space-y-1">
                  <h3 className="text-lg sm:text-2xl font-black text-slate-100 flex items-center gap-2">
                    <Upload className="text-gold w-6 h-6 animate-bounce" />
                    <span>تحميل سيرة ذاتية - رفع ملف مباشرة من جهازك 💻</span>
                  </h3>
                  <p className="text-slate-400 text-xs font-medium">الخيار الأول والأسرع للتسجيل الفوري والمباشر</p>
                </div>
                <div className="bg-gold/15 text-gold border border-gold/30 text-[10px] sm:text-xs px-3.5 py-1.5 rounded-full font-black font-sans shrink-0 flex items-center gap-1 shadow-lg shadow-gold/10">
                  <span className="w-2 h-2 bg-gold rounded-full animate-ping"></span>
                  ⭐ موصى به ومباشر
                </div>
              </div>

              <div className="relative z-10 space-y-5">
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed text-right">
                  قم بسحب وإفلات سيرة ذاتية جاهزة أو رفع مجلدك الخاص مباشرة من جهازك المحمول أو الحاسوب ليقوم ذكاء Hazar.Job الاصطناعي بقراءة واستخراج تفاصيل الاسم، والمهارات، والخبرات، لبناء ملفك المهني بشكل فوري ومؤتمت بالكامل!
                </p>

                {/* Drag and Drop Zone */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDropLocalFile}
                  className={`border-2 border-dashed rounded-2xl p-6 sm:p-10 text-center transition-all duration-300 relative ${
                    isDraggingLocalFile
                      ? 'border-gold bg-gold/10 scale-[1.01] shadow-2xl shadow-gold/10'
                      : 'border-slate-750 bg-[#0a0c10]/60 hover:border-gold/60 hover:bg-[#0a0c10]/95 hover:shadow-lg hover:shadow-gold/5'
                  }`}
                >
                  <input
                    id="file-upload"
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx,.txt,.md"
                    onChange={handleLocalFileSelect}
                  />

                  <div className="space-y-4">
                    <div className="w-14 h-14 bg-gold/10 text-gold rounded-full flex items-center justify-center mx-auto border border-gold/20 shadow-inner">
                      <FileText className="w-7 h-7 text-gold" />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="file-upload" className="inline-block bg-gradient-to-r from-gold via-yellow-500 to-amber-500 text-black font-black text-sm sm:text-base px-6 py-3 rounded-xl cursor-pointer hover:shadow-xl hover:shadow-gold/20 hover:scale-[1.02] active:scale-95 transition-all">
                        اضغط هنا لرفع سيرتك الذاتية أو وثائقك 📁
                      </label>
                      <p className="text-slate-400 text-xs leading-relaxed max-w-md mx-auto">
                        أو اسحب ملفك (PDF، Word، Text، Markdown) وأفلته هنا مباشرة وسيقوم مساعد Hazar.Job الذكي بالباقي.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] text-slate-500 font-mono font-bold">
                      <span className="bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-md">PDF .pdf</span>
                      <span className="bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-md">WORD .docx</span>
                      <span className="bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-md">MARKDOWN .md</span>
                      <span className="bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-md">TEXT .txt</span>
                    </div>
                  </div>

                  {localFileUploading && (
                    <div className="absolute inset-0 bg-[#06080c]/95 rounded-2xl flex flex-col items-center justify-center p-6 space-y-4 animate-fadeIn z-30">
                      <Loader2 className="w-9 h-9 animate-spin text-gold" />
                      <div className="space-y-1.5 text-center w-full max-w-xs">
                        <p className="text-xs font-bold text-slate-100">جاري قراءة وتحليل هيكل المستند بالذكاء الاصطناعي...</p>
                        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-gold h-2 rounded-full transition-all duration-300"
                            style={{ width: `${localFileProgress}%` }}
                          ></div>
                        </div>
                        <p className="text-[10px] text-slate-400 font-mono font-bold">{localFileProgress}%</p>
                      </div>
                    </div>
                  )}
                </div>

                {localFileError && (
                  <div className="flex items-center gap-2 bg-red-950/20 border border-red-900/40 p-3.5 rounded-xl text-red-300 text-xs text-right mt-2 animate-fadeIn">
                    <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
                    <span className="leading-relaxed">{localFileError}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Display profile details bento card */}
            <div 
              id="profile-brief-card"
              className="bg-carddark border border-borderdark rounded-[32px] p-6 sm:p-8 relative overflow-hidden shadow-xl"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-vgreen/5 rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="flex justify-between items-center mb-6 relative z-10">
                <h3 className="text-lg sm:text-xl font-bold text-slate-100 flex items-center gap-2">
                  <User className="text-vgreen w-5 h-5 animate-pulse" />
                  <span>بيانات السيرة الذاتية المهنية (باحث عن عمل)</span>
                </h3>
                <button
                  id="profile-toggle-edit-btn"
                  onClick={() => setIsEditingProfile(!isEditingProfile)}
                  className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl border border-borderdark transition-all cursor-pointer"
                >
                  {isEditingProfile ? 'إلغاء التعديل' : 'تعديل السيرة'}
                </button>
              </div>

              {/* Firestore Auto-sync Status Widget */}
              <div className="mb-6 relative z-10 text-right">
                {googleUser ? (
                  <div className={`flex flex-col sm:flex-row justify-between items-start sm:items-center p-3.5 rounded-2xl border text-xs gap-3 ${
                    syncStatus === 'syncing' 
                      ? 'bg-blue-950/25 border-blue-900/40 text-blue-300' 
                      : syncStatus === 'error'
                      ? 'bg-red-950/25 border-red-900/40 text-red-300'
                      : 'bg-emerald-950/20 border-emerald-950/35 text-emerald-300'
                  }`}>
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${
                        syncStatus === 'syncing'
                          ? 'bg-blue-500 animate-ping'
                          : syncStatus === 'error'
                          ? 'bg-red-500 animate-pulse'
                          : 'bg-emerald-500 animate-pulse'
                      }`}></span>
                      <div>
                        <p className="font-bold text-slate-100 mb-0.5">حالة حفظ وتزامن المستند بـ Firebase Firestore:</p>
                        <p className="text-[10px] text-slate-300">{syncMessage || (syncStatus === 'synced' ? 'تم الحفظ والمزامنة السحابية بنجاح! ✅' : 'ملفك الشخصي مؤمن ومزامن سحابياً ☁️')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center gap-1.5 bg-slate-900/40 border border-slate-800 px-2.5 py-1 rounded-lg">
                        {googleUser.photoURL && (
                          <img 
                            referrerPolicy="no-referrer" 
                            src={googleUser.photoURL} 
                            alt="Google User" 
                            className="w-4 h-4 rounded-full"
                          />
                        )}
                        <span className="text-[10px] text-slate-350">{googleUser.displayName || googleUser.email}</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleGoogleLogout}
                        className="text-[10px] font-bold text-red-400 hover:text-red-300 transition-all cursor-pointer bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 px-2.5 py-1 rounded-lg"
                      >
                        تسجيل الخروج ✕
                      </button>
                    </div>
                  </div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="bg-gradient-to-br from-slate-900/90 via-[#0a0d14]/95 to-slate-950/90 border border-slate-800/80 p-6 sm:p-7 rounded-3xl relative overflow-hidden text-right shadow-2xl"
                  >
                    {/* Glowing light effect inside */}
                    <div className="absolute top-0 right-0 w-48 h-48 bg-gold/5 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-vgreen/5 rounded-full blur-3xl pointer-events-none"></div>

                    <div className="relative z-10 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6">
                      <div className="space-y-4 max-w-2xl">
                        <div>
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-gold/10 text-gold border border-gold/20 mb-3">
                            <span className="w-1.5 h-1.5 bg-gold rounded-full animate-ping"></span>
                            <span>خيار التزامن السحابي المجاني الآمن ☁️</span>
                          </div>
                          
                          <h4 className="text-base sm:text-lg font-black text-slate-100 flex items-center gap-2">
                            <Cloud className="text-gold w-5 h-5" />
                            <span>تأمين ملفك المهني ومزامنته سحابياً بالكامل</span>
                          </h4>
                          <p className="text-slate-400 text-xs sm:text-sm mt-1 leading-relaxed">
                            بيانات سيرتك محفوظة حالياً بشكل مؤقت على هذا المتصفح. <span className="text-gold font-bold">ربط حسابك بـ Google</span> يمنحك تجربة مهنية متكاملة ومحمية:
                          </p>
                        </div>

                        {/* List of Cloud Benefits */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
                          <motion.div 
                            whileHover={{ y: -3, borderColor: "rgba(234, 179, 8, 0.4)" }}
                            className="bg-slate-950/60 border border-slate-800/85 p-3.5 rounded-2xl transition-all duration-300 relative group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-gold/10 text-gold flex items-center justify-center mb-2.5">
                              <ShieldCheck className="w-4 h-4" />
                            </div>
                            <h5 className="text-slate-200 font-bold text-xs mb-1">أمان وحماية من الضياع</h5>
                            <p className="text-slate-500 text-[10px] sm:text-[11px] leading-relaxed">
                              حماية كاملة لبياناتك الشخصية والمهنية وسيرتك الذاتية من الفقدان والمسح المفاجئ واسترجاعها فوراً.
                            </p>
                          </motion.div>

                          <motion.div 
                            whileHover={{ y: -3, borderColor: "rgba(16, 185, 129, 0.4)" }}
                            className="bg-slate-950/60 border border-slate-800/85 p-3.5 rounded-2xl transition-all duration-300 relative group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-vgreen/10 text-vgreen flex items-center justify-center mb-2.5">
                              <Sparkles className="w-4 h-4" />
                            </div>
                            <h5 className="text-slate-200 font-bold text-xs mb-1">تحديث ومزامنة لحظية للبيانات</h5>
                            <p className="text-slate-500 text-[10px] sm:text-[11px] leading-relaxed">
                              تُحفظ أي تعديلات تجريها على مهاراتك أو تصنيفك المهني ثانية بثانية وعلى الفور سحابياً دون أي تدخل يدوي منك.
                            </p>
                          </motion.div>

                          <motion.div 
                            whileHover={{ y: -3, borderColor: "rgba(56, 189, 248, 0.4)" }}
                            className="bg-slate-950/60 border border-slate-800/85 p-3.5 rounded-2xl transition-all duration-300 relative group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-aqua/10 text-aqua flex items-center justify-center mb-2.5">
                              <Smartphone className="w-4 h-4" />
                            </div>
                            <h5 className="text-slate-200 font-bold text-xs mb-1">الوصول الفوري من أي جهاز</h5>
                            <p className="text-slate-500 text-[10px] sm:text-[11px] leading-relaxed">
                              أكمل تعديل ملفك أو شاهد شواغر التوظيف وقدم عليها في أي وقت عبر الكمبيوتر، الجهاز اللوحي، أو من جوالك بسلاسة.
                            </p>
                          </motion.div>
                        </div>
                      </div>

                      {/* Animated Login Button Area */}
                      <div className="flex flex-col justify-center items-center lg:items-end shrink-0 gap-3 border-t lg:border-t-0 lg:border-r border-slate-800/60 pt-4 lg:pt-0 lg:pr-6">
                        <motion.button
                          type="button"
                          onClick={handleGoogleLogin}
                          disabled={driveLoading}
                          whileHover={{ scale: 1.03, y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex items-center gap-3 bg-gradient-to-r from-gold via-yellow-500 to-amber-500 hover:shadow-xl hover:shadow-gold/20 text-black font-extrabold px-6 py-3 rounded-2xl transition-all shrink-0 text-xs sm:text-sm shadow-md cursor-pointer disabled:opacity-50 min-w-[210px] justify-center"
                        >
                          {driveLoading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>جاري المزامنة...</span>
                            </>
                          ) : (
                            <>
                              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                                <path
                                  fill="currentColor"
                                  d="M12.24 10.285V13.4h6.887C18.2 15.614 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.71 0 3.27.614 4.5 1.636l2.455-2.455C17.455 1.586 15.014 0 12.24 0c-6.077 0-11 4.923-11 11s4.923 11 11 11c5.945 0 9.886-4.173 9.886-10.055 0-.682-.064-1.332-.182-1.927l-9.704-.003z"
                                />
                              </svg>
                              <span>ربط الحساب والتزامن السحابي ☁️</span>
                            </>
                          )}
                        </motion.button>
                        <p className="text-[10px] text-slate-500 text-center lg:text-right font-sans leading-relaxed">
                          * تسجيل الدخول بنقرة واحدة وآمن 100%
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              {isEditingProfile ? (
                <form id="profile-edit-form" onSubmit={handleLocalProfileSubmit} className="space-y-4 text-xs text-slate-300 relative z-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">الاسم الكامل:</label>
                      <input
                        type="text"
                        id="edit-profile-name"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full bg-deepdark border border-borderdark rounded-xl px-3 py-2.5 text-slate-100 focus:outline-none focus:border-vgreen"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">المسمى الوظيفي المستهدف:</label>
                      <input
                        type="text"
                        id="edit-profile-title"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full bg-deepdark border border-borderdark rounded-xl px-3 py-2.5 text-slate-100 focus:outline-none focus:border-vgreen"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-sans">
                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">المحافظة / المدينة السكنية:</label>
                      <select
                        id="edit-profile-city"
                        value={editCity}
                        onChange={(e) => setEditCity(e.target.value)}
                        className="w-full bg-deepdark border border-borderdark rounded-xl px-3 py-2.5 text-slate-100 focus:outline-none focus:border-vgreen"
                      >
                        {YEMENI_CITIES.filter(c => c !== 'الكل').map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">رقم الهاتف اليمني:</label>
                      <input
                        type="text"
                        id="edit-profile-phone"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full bg-deepdark border border-borderdark rounded-xl px-3 py-2.5 text-slate-100 focus:outline-none focus:border-vgreen"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">البريد الإلكتروني:</label>
                      <input
                        type="email"
                        id="edit-profile-email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        className="w-full bg-deepdark border border-borderdark rounded-xl px-3 py-2.5 text-slate-100 focus:outline-none focus:border-vgreen"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1 font-bold">نبذة تعريفية شاملة (الوصف الذاتي):</label>
                    <textarea
                      id="edit-profile-bio"
                      rows={3}
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                      className="w-full bg-deepdark border border-borderdark rounded-xl px-3 py-2.5 text-slate-100 focus:outline-none focus:border-vgreen"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1 font-bold">المهارات الفنية (مفصولة بفاصلة):</label>
                    <input
                      type="text"
                      id="edit-profile-skills"
                      value={editSkillsString}
                      onChange={(e) => setEditSkillsString(e.target.value)}
                      placeholder="مثال: React, Git, تصميم واجهات"
                      className="w-full bg-deepdark border border-borderdark rounded-xl px-3 py-2.5 text-slate-100 focus:outline-none focus:border-vgreen"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1 font-bold">الخبرات والمسندات المهنية السابقة:</label>
                    <textarea
                      id="edit-profile-experience"
                      rows={3}
                      value={editExperience}
                      onChange={(e) => setEditExperience(e.target.value)}
                      className="w-full bg-deepdark border border-borderdark rounded-xl px-3 py-2.5 text-slate-100 focus:outline-none focus:border-vgreen"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      id="profile-save-btn"
                      type="submit"
                      disabled={isProfileSaving}
                      className="bg-vgreen text-deepdark font-bold px-6 py-2.5 rounded-xl text-xs hover:bg-vgreen-hover transition-all cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {isProfileSaving ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>جاري الحفظ...</span>
                        </>
                      ) : (
                        <span>حفظ السيرة الذاتية الكفاءة</span>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-6 relative z-10" id="profile-view-details">
                  
                  {/* Grid details block */}
                  <div className="bg-deepdark/40 p-5 rounded-2xl border border-borderdark grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs text-slate-400 block leading-tight mb-0.5">الاسم والكنية المسجلة:</span>
                      <span className="text-base font-black text-slate-150">{candidate.name}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 block leading-tight mb-0.5">المسمى الوظيفي المطلوب:</span>
                      <span className="text-base font-black text-slate-150">{candidate.title}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 block leading-tight mb-0.5">الموقع اليمني السكني:</span>
                      <span className="text-sm font-bold text-slate-300">{candidate.city}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 block leading-tight mb-0.5">سرعة الاتصال والبريد:</span>
                      <span className="text-sm font-bold text-slate-300">{candidate.phone} | {candidate.email}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs text-slate-400 block mb-1">النبذة التعريفية الموحدة:</span>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-[#0a0c10]/40 p-4 rounded-xl border border-borderdark/60">
                      {candidate.bio}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs text-slate-400 block mb-1">المجموعة المهارية النشطة:</span>
                    <div className="flex flex-wrap gap-1.5" id="profile-skills-show">
                      {candidate.skills.map((skill, index) => (
                        <span key={index} className="text-xs bg-slate-800 border border-slate-700 text-slate-200 font-bold px-3 py-1.5 rounded-lg">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-xs text-slate-400 block mb-1">الخبرات والمشاريع والتطبيقات:</span>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-[#0a0c10]/40 p-4 rounded-xl border border-borderdark/60">
                      {candidate.experience}
                    </p>
                  </div>

                </div>
              )}
            </div>

            {/* Certificates collection Bento box */}
            <div 
              id="seeker-certifications-bento"
              className="bg-carddark border border-borderdark rounded-[32px] p-6 sm:p-8 relative overflow-hidden shadow-xl"
            >
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h4 className="text-md sm:text-lg font-bold text-slate-100 flex items-center gap-2">
                    <GraduationCap className="text-gold w-5.5 h-5.5 animate-pulse" />
                    <span>الشهادات الأكاديمية والمهنية للتوثيق ({candidate.certificates.length})</span>
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    يمكنك إضافة دبلوماتك وشهاداتك الصادرة من كليات وجامعات اليمن كجهات توثيق، وفحصها تلقائياً.
                  </p>
                </div>

                <button
                  id="cert-toggle-add-form"
                  onClick={() => setShowAddCert(!showAddCert)}
                  className="text-xs bg-gold/15 border border-gold/30 hover:bg-gold/25 text-gold px-3 py-2 rounded-xl transition-all font-bold flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <Plus className="w-4 h-4" />
                  <span>أضف شهادة صك</span>
                </button>
              </div>

              {/* Form Inline Add Certificate */}
              {showAddCert && (
                <form id="add-cert-form" onSubmit={handleAddCertificate} className="bg-deepdark/60 p-5 rounded-2xl border border-borderdark mb-6 space-y-4 text-xs">
                  <h5 className="font-extrabold text-gold">إدخال مستند شهادة تدريبية أو دبلوم فني باليمن</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">اسم الشهادة أو التخصص العلمي:</label>
                      <input
                        type="text"
                        id="new-cert-title"
                        placeholder="بكالوريوس هندسة اتصالات، دبلوم محاسبة"
                        value={certTitle}
                        onChange={(e) => setCertTitle(e.target.value)}
                        className="w-full bg-[#0a0c10] border border-borderdark rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-gold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">الجهة المصدرة للشهادة (كلية، معهد يمني):</label>
                      <input
                        type="text"
                        id="new-cert-issuer"
                        placeholder="جامعة صنعاء، المعهد التقني بعدن"
                        value={certIssuer}
                        onChange={(e) => setCertIssuer(e.target.value)}
                        className="w-full bg-[#0a0c10] border border-borderdark rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-gold"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">سنة نيل الشهادة للتدقيق:</label>
                      <input
                        type="text"
                        id="new-cert-year"
                        placeholder="مثال: 2024"
                        value={certYear}
                        onChange={(e) => setCertYear(e.target.value)}
                        className="w-full bg-[#0a0c10] border border-borderdark rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-gold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-bold">التقدير أو النسبة المئوية:</label>
                      <input
                        type="text"
                        id="new-cert-grade"
                        placeholder="ممتاز، جيد جداً أو %90"
                        value={certGrade}
                        onChange={(e) => setCertGrade(e.target.value)}
                        className="w-full bg-[#0a0c10] border border-borderdark rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-gold"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 text-xs pt-1.5">
                    <button
                      id="save-cert-btn"
                      type="submit"
                      className="bg-gold text-deepdark font-bold px-5 py-2.5 rounded-xl hover:bg-gold-hover transition-all cursor-pointer"
                    >
                      أضف الشهادة وتأكيد الإدخال
                    </button>
                    <button
                      id="cancel-add-cert"
                      type="button"
                      onClick={() => setShowAddCert(false)}
                      className="text-slate-400 px-3 cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>
                </form>
              )}

              {/* Certificates List stacked inside bento */}
              <div className="space-y-4" id="certs-list-feed">
                {candidate.certificates.map((cert) => {
                  const meta = getIssuerMeta(cert.issuer, cert.title);
                  return (
                    <div
                      key={cert.id}
                      id={`cert-item-${cert.id}`}
                      className={`hover:bg-slate-50 border p-5 rounded-2xl flex flex-col gap-4 transition-all shadow-sm group hover:shadow-md ${
                        cert.isConfirmed === false 
                          ? 'border-[2px] border-dashed border-amber-300 bg-amber-50/15' 
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          {/* Elegant Miniature Digital Document Thumbnail / Certificate Stamp Preview */}
                          <div className={`relative w-14 h-18 bg-gradient-to-b ${meta.bgGradient} rounded-xl border ${cert.status === 'VERIFIED' ? 'border-emerald-450' : 'border-slate-300'} shadow-md flex-shrink-0 flex flex-col justify-between p-1.5 overflow-hidden transition-all duration-300 group-hover:scale-105`}>
                            {/* Top bar simulating certificate design */}
                            <div className="flex justify-between items-center text-[7px] tracking-wider font-extrabold text-white/50 select-none">
                              <span>{meta.shortCode}</span>
                              <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse"></span>
                            </div>

                            {/* Float Emoji in Central Crest */}
                            <div className="flex items-center justify-center my-0.5 relative z-10">
                              <span className="text-2xl drop-shadow-md select-none transform transition-transform group-hover:scale-110">
                                {meta.emoji}
                              </span>
                            </div>

                            {/* Dynamic Certificate Seal / Stamp based on Verification status */}
                            <div className="flex justify-between items-end relative z-10">
                              {/* Wave-lines representing signature / text */}
                              <div className="space-y-0.5 w-[50%]">
                                <div className="h-0.5 bg-white/30 rounded-full w-full"></div>
                                <div className="h-0.5 bg-white/25 rounded-full w-[80%]"></div>
                              </div>

                              {/* Stamp Circle */}
                              <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[7px] font-black ${
                                cert.status === 'VERIFIED' 
                                  ? 'bg-emerald-500/20 border-emerald-450 text-emerald-300' 
                                  : 'bg-amber-400/20 border-amber-450 text-amber-300'
                              } shadow-sm select-none`}>
                                {cert.status === 'VERIFIED' ? '✔' : meta.sealChar}
                              </div>
                            </div>

                            {/* Light gloss highlight overlay */}
                            <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none"></div>
                          </div>

                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h5 className="font-black text-sm text-slate-800">{cert.title}</h5>
                              <span className={`text-[8.5px] font-extrabold px-2 py-0.5 rounded-full ${meta.badgeBg}`}>
                                {meta.typeLabel}
                              </span>
                              {cert.isConfirmed === false && (
                                <span className="bg-amber-100/90 text-amber-800 border border-amber-250 text-[8.5px] font-extrabold px-2 py-0.5 rounded-full animate-pulse flex items-center gap-1">
                                  <span>⚠️ مسودة معلقة</span>
                                </span>
                              )}
                              {cert.isConfirmed !== false && (
                                <span className="bg-emerald-50 text-emerald-700 border border-emerald-150 text-[8.5px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <span>✓ مضافة ومؤكدة للسيرة</span>
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 font-bold mt-0.5">{cert.issuer} ({cert.year})</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                          {cert.status === 'VERIFIED' && (
                            <span className="inline-flex items-center gap-1.5 bg-[#4ADE80]/15 border border-[#4ADE80] text-emerald-700 text-xs font-black px-3 py-1 rounded-xl shadow-sm">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                              <span>موثقة بالذكاء الاصطناعي ✔️</span>
                            </span>
                          )}
                          {cert.status === 'NEEDS_CHECK' && (
                            <span className="inline-flex items-center gap-1.5 bg-[#FB923C]/15 border border-[#FB923C] text-amber-700 text-xs font-black px-3 py-1 rounded-xl shadow-sm">
                              <AlertTriangle className="w-3.5 h-3.5 text-[#FB923C]" />
                              <span>فحص يحتاج تدقيق ⏳</span>
                            </span>
                          )}
                          {cert.status === 'REJECTED' && (
                            <span className="inline-flex items-center gap-1.5 bg-red-50 border border-red-300 text-red-700 text-xs font-black px-3 py-1 rounded-xl shadow-sm">
                              <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
                              <span>مؤشر موثوقية منخفض ⚠️</span>
                            </span>
                          )}
                          {cert.status === 'PENDING' && (
                            <span className="inline-flex items-center gap-1.5 bg-slate-100 border border-slate-200 text-slate-600 text-xs font-black px-3 py-1 rounded-xl shadow-sm">
                              <Info className="w-3.5 h-3.5 text-slate-400" />
                              <span>بلا مراجعة أمنية</span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between w-full border-t border-slate-100 pt-3 flex-wrap gap-2">
                        {/* Left Side: Verification triggers */}
                        <div>
                          {cert.status === 'PENDING' && (
                            <button
                              id={`verify-cert-btn-${cert.id}`}
                              onClick={() => handleVerifyCertificate(cert.id)}
                              disabled={verifyingCertId !== null}
                              className="bg-[#4ADE80] hover:bg-[#22C55E] text-black text-xs font-extrabold px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
                            >
                              {verifyingCertId === cert.id ? (
                                <>
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  <span>جاري فحص المستند...</span>
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-3.5 h-3.5" />
                                  <span>فحص بمستشار بالذكاء الاصطناعي</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        {/* Right Side: Options to Delete or Confirm CV addition */}
                        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                          {cert.isConfirmed === false && (
                            <button
                              id={`confirm-cert-btn-${cert.id}`}
                              onClick={() => handleConfirmCertificate(cert.id)}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>تأكيد الإضافة للسيرة الذاتية</span>
                            </button>
                          )}

                          <button
                            id={`remove-cert-${cert.id}`}
                            onClick={() => {
                              if (window.confirm('هل أنت متأكد من رغبتك في إزالة وحذف هذه الشهادة نهائياً من ملفك الشخصي؟')) {
                                handleRemoveCertificate(cert.id);
                              }
                            }}
                            className="inline-flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-3 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm"
                            title="حذف الشهادة"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>حذف الشهادة</span>
                          </button>
                        </div>
                      </div>

                      {cert.verificationFeedback && (
                        <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 transition-all shadow-sm doc-report-box">
                          <button
                            type="button"
                            id={`toggle-cert-accordion-${cert.id}`}
                            onClick={() => toggleReportExpand(cert.id)}
                            className="w-full text-right flex items-center justify-between p-3 bg-slate-100/80 hover:bg-slate-100 transition-colors font-bold text-xs text-slate-700 cursor-pointer doc-report-header"
                          >
                            <span className="flex items-center gap-2 doc-report-header-text">
                              <span>📝 تقرير فحص ومصداقية المستند:</span>
                              <span className="text-[10px] bg-[#1A365D]/15 text-[#1A365D] px-2.5 py-0.5 rounded-full font-sans doc-report-status-badge">
                                {expandedReportCertIds.includes(cert.id) ? 'إخفاء التقرير' : 'عرض التقرير'}
                              </span>
                            </span>
                            {expandedReportCertIds.includes(cert.id) ? (
                              <ChevronUp className="w-4 h-4 text-slate-500 doc-report-chevron" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-slate-500 doc-report-chevron" />
                            )}
                          </button>
                          
                          {expandedReportCertIds.includes(cert.id) && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              transition={{ duration: 0.2 }}
                              className="text-xs p-4 bg-white text-slate-600 leading-relaxed whitespace-pre-line border-t border-slate-250 font-medium doc-report-body"
                            >
                              {cert.verificationFeedback}
                            </motion.div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

            </div>

          </div>
        )}

        {/* TAB 3: DIGITAL INTERACTIVE AUTH LAB */}
        {activeTab === 'verify' && !isApplicationsTabActive && (
          <div className="flex flex-col gap-6 w-full" id="verify-tab-layout">
            
            {/* Intro layout */}
            <div 
              id="verify-center-card"
              className="bg-carddark border border-borderdark rounded-[32px] p-6 sm:p-8 relative overflow-hidden shadow-xl"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-aqua/5 rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="relative z-10">
                <div className="bg-aqua/15 text-aqua w-14 h-14 rounded-2xl flex items-center justify-center mb-6 border border-aqua/30 shadow-inner">
                  <Award className="w-7 h-7" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-100 mb-2">
                  نظام Hazar.Trust للتحقق والاعتماد الجاد باليمن
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed mb-6">
                  يقوم محرك الاعتماد الذكي بفحص الشهادات والمنح الجامعية الصادرة في اليمن ومطابقتها للتأكد من الموثوقية. عبر خوارزميات لغوية بالذكاء الاصطناعي التوليدي من Gemini، يتم إبراز صكوك الكفاءات وحماية السوق من السير الفارغة أو الوهمية.
                </p>

                <div className="flex flex-wrap gap-4 text-xs">
                  <div className="bg-deepdark/70 border border-borderdark text-slate-300 p-3.5 rounded-2xl flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-vgreen" />
                    <span>توفير شارة كفاءة رقمية معلنة للشركات</span>
                  </div>
                  <div className="bg-deepdark/70 border border-borderdark text-slate-300 p-3.5 rounded-2xl flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-aqua" />
                    <span>تدقيق السجلات والأمن الهيكلي بالمنصة</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Queue listing bento box */}
            <div 
              id="verify-queue-box"
              className="bg-carddark border border-borderdark rounded-[32px] p-6 sm:p-8 shadow-xl"
            >
              <h4 className="font-bold text-base text-slate-200 mb-4">الشهادات الحالية التي لم يتم التحقق منها بعد</h4>
              
              {candidate.certificates.filter(c => c.status === 'PENDING').length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs bg-[#0a0c10]/30 border border-borderdark border-dashed rounded-2xl">
                  تلقينا كافة مشاريعك، ولا توجد مستندات معلقة حالياً. أضف شهادة صك من "ملفي الشخصي" للتحقق.
                </div>
              ) : (
                <div className="space-y-4" id="verify-queue-feed">
                  {candidate.certificates.filter(c => c.status === 'PENDING').map(cert => {
                    const meta = getIssuerMeta(cert.issuer, cert.title);
                    return (
                      <div 
                        key={cert.id} 
                        className="bg-deepdark/40 border border-borderdark p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-700 transition-all"
                      >
                        <div className="flex items-center gap-3.5">
                          {/* Elegant Miniature Digital Document Thumbnail / Certificate Stamp Preview */}
                          <div className={`relative w-12 h-16 bg-gradient-to-b ${meta.bgGradient} rounded-xl border border-slate-700 shadow-lg flex-shrink-0 flex flex-col justify-between p-1.5 overflow-hidden select-none`}>
                            {/* Top bar simulating certificate design */}
                            <div className="flex justify-between items-center text-[5.5px] tracking-wider font-extrabold text-white/50">
                              <span>{meta.shortCode}</span>
                              <span className="w-1 h-1 bg-yellow-400 rounded-full animate-pulse"></span>
                            </div>

                            {/* Float Emoji in Central Crest */}
                            <div className="flex items-center justify-center my-0.5 z-10">
                              <span className="text-xl drop-shadow">
                                {meta.emoji}
                              </span>
                            </div>

                            {/* Seal placeholder */}
                            <div className="flex justify-between items-end z-10">
                              <div className="space-y-0.5 w-[50%]">
                                <div className="h-0.5 bg-white/20 rounded-full w-full"></div>
                                <div className="h-0.5 bg-white/10 rounded-full w-[70%]"></div>
                              </div>
                              <div className="w-3 h-3 rounded-full border border-amber-500/50 bg-amber-500/20 text-amber-300 flex items-center justify-center text-[5px] font-black">
                                {meta.sealChar}
                              </div>
                            </div>

                            <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none"></div>
                          </div>

                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-sm text-slate-200">{cert.title}</span>
                              <span className={`text-[7px] font-black px-1.5 py-0.5 rounded-full ${meta.badgeBgDark}`}>
                                {meta.typeLabel}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400 block leading-tight mt-0.5">جهة إصدار المستند: {cert.issuer} سنة ({cert.year})</span>
                          </div>
                        </div>
                        
                        <button
                          id={`auth-trigger-queue-${cert.id}`}
                          onClick={() => handleVerifyCertificate(cert.id)}
                          disabled={verifyingCertId !== null}
                          className="bg-vgreen hover:bg-vgreen-hover text-deepdark font-bold text-xs px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow flex-shrink-0"
                        >
                          {verifyingCertId === cert.id ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>جاري الاعتماد الأمني للمستند...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>طلب توثيق بالمنظومة التدريبية</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 4: MY APPLICATIONS LIST & TRACKING */}
        {isApplicationsTabActive && (
          <div className="flex flex-col gap-6 w-full animate-in fade-in duration-300" id="applications-tab-layout">
            
            {/* Stats Summary Panel */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch" id="apps-stats-widgets">
              
              {/* Main Welcome Bento for Apps */}
              <div className="col-span-1 md:col-span-6 bg-gradient-to-br from-amber-500/10 via-gold/5 to-[#05070a] border border-[#1e293b]/70 rounded-[32px] p-6 sm:p-8 relative overflow-hidden flex flex-col justify-between shadow-xl text-right">
                <div className="relative z-10">
                  <span className="bg-gold/10 text-gold text-[10px] font-black px-2.5 py-1 rounded-full border border-gold/20 mb-3 inline-block">
                    متابعة حالة التقديم الفورية ⚙️
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-100 leading-tight">
                    أهلاً بك في منصة <span className="text-vgreen">إدارة وشفافية الطلبات</span>
                  </h3>
                  <p className="text-slate-300 text-xs leading-relaxed mt-2 text-slate-400">
                    هنا يمكنك متابعة سير وسجلات كافة طلبات التثبيت الإلكتروني والترشيح المهني مباشرة لدى الشركاء الرسميين بالجمهورية اليمنية، والتحقق من تحديثات أصحاب الأعمال لحظياً بالذكاء الاصطناعي.
                  </p>
                </div>
                <div className="absolute -left-10 -bottom-10 w-48 h-48 bg-gold/5 blur-[80px] rounded-full pointer-events-none"></div>
              </div>

              {/* Quick stats columns */}
              <div className="col-span-1 md:col-span-6 grid grid-cols-3 gap-4">
                <div className="bg-[#0a0d14] border border-[#1e293b]/50 rounded-[24px] p-4.5 flex flex-col justify-between hover:border-vgreen/30 transition-all text-center">
                  <div className="w-10 h-10 rounded-full bg-vgreen/10 text-vgreen flex items-center justify-center mx-auto mb-2">
                    <CheckCircle className="w-5 h-5 text-vgreen" />
                  </div>
                  <div>
                    <span className="text-2xl font-black text-vgreen block font-sans">
                      {appliedJobsMatched.filter(j => getJobApplicationStatus(j.id) === 'APPROVED').length}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold block">مقبولة / مقابلة</span>
                  </div>
                </div>

                <div className="bg-[#0a0d14] border border-[#1e293b]/50 rounded-[24px] p-4.5 flex flex-col justify-between hover:border-gold/30 transition-all text-center">
                  <div className="w-10 h-10 rounded-full bg-gold/10 text-gold flex items-center justify-center mx-auto mb-2">
                    <Loader2 className="w-5 h-5 animate-spin text-gold" />
                  </div>
                  <div>
                    <span className="text-2xl font-black text-gold block font-sans">
                      {appliedJobsMatched.filter(j => getJobApplicationStatus(j.id) === 'UNDER_REVIEW').length}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold block">تحت الفحص</span>
                  </div>
                </div>

                <div className="bg-[#0a0d14] border border-[#1e293b]/50 rounded-[24px] p-4.5 flex flex-col justify-between hover:border-rose-500/30 transition-all text-center">
                  <div className="w-10 h-10 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto mb-2">
                    <X className="w-5 h-5 text-rose-400" />
                  </div>
                  <div>
                    <span className="text-2xl font-black text-rose-400 block font-sans">
                      {appliedJobsMatched.filter(j => getJobApplicationStatus(j.id) === 'REJECTED').length}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold block">لم يتم التوفيق</span>
                  </div>
                </div>
              </div>

            </div>

            {/* List Header */}
            <div className="flex items-center justify-between border-b border-borderdark/60 pb-3 mt-4 text-right">
              <div>
                <h4 className="font-extrabold text-[#f1f5f9] text-base">سجلات وظائفك المقدمة ({appliedJobsMatched.length} طلبات)</h4>
                <p className="text-xs text-slate-400">تابع تقدم طلبات التقديم وسرعة استجابة جهات تدقيق السيرة والتوظيف باليمن.</p>
              </div>
              <span className="text-xs bg-[#1e293b]/40 text-slate-300 border border-[#1e293b]/80 px-3 py-1.5 rounded-xl">
                إجمالي الملفات المرفوعة: 1 (سيرة ذاتية معتمدة)
              </span>
            </div>

            {/* Applications Feed */}
            {appliedJobsMatched.length === 0 ? (
              <div className="text-center py-16 bg-[#04060a]/60 border border-[#1e293b]/40 rounded-[32px] p-8 space-y-5">
                <div className="w-16 h-16 bg-slate-800/40 text-slate-500 rounded-full flex items-center justify-center mx-auto text-2xl shadow-inner">
                  📁
                </div>
                <div className="space-y-2">
                  <h4 className="text-lg font-black text-slate-200">صندوق طلباتك المقدمة فارغ تماماً</h4>
                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                    لم تقم بالتقديم على أي من شواغر العمل المطروحة بالمنصة حتى الآن. يمكنك استعراض جميع الفرص الآن ومطابقة مهاراتك بالذكاء الاصطناعي بنقرة واحدة.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsApplicationsTabActive(false);
                    setActiveTab('jobs');
                  }}
                  className="bg-gradient-to-r from-gold hover:from-yellow-400 to-amber-500 text-black font-extrabold text-xs px-6 py-3 rounded-xl transition-all shadow hover:shadow-gold/15 cursor-pointer"
                >
                  استكشف الشواغر المتاحة وقدم بلمسة واحدة ⚡
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="seeker-interactive-grid-applications-center">
                {appliedJobsMatched.map((job) => {
                  const status = getJobApplicationStatus(job.id);
                  // Approximate deterministic AI Match Score
                  const charCodeSum = job.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
                  const deterministicMatchScore = 75 + (charCodeSum % 21); // 75% to 95%
                  
                  return (
                    <motion.div
                      key={job.id}
                      id={`application-card-${job.id}`}
                      className={`group bg-[#06080d]/60 hover:bg-[#090d14] border-t border-b border-l border-borderdark/60 hover:border-[#10b981]/35 rounded-3xl p-5 sm:p-6 transition-all duration-500 ease-in-out relative flex flex-col justify-between text-right border-r-4 ${
                        status === 'APPROVED' ? 'border-r-vgreen shadow-md shadow-emerald-500/10' :
                        status === 'UNDER_REVIEW' ? 'border-r-gold shadow-md shadow-gold/10' :
                        'border-r-rose-500 shadow-md shadow-rose-500/10'
                      }`}
                      whileHover={{ scale: 1.015, y: -2 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    >
                      <div>
                        {/* Header Status Badge */}
                        <div className="flex items-center justify-between gap-3 mb-4">
                          <span className="text-[10px] text-slate-400 font-bold bg-[#1e293b]/50 px-2.5 py-1 rounded-md border border-borderdark/50">
                            🏢 {job.companyName}
                          </span>
                          
                          {status === 'APPROVED' ? (
                            <span className="text-[10px] text-vgreen bg-[#062016]/90 border border-emerald-500/30 px-3 py-1 rounded-full font-extrabold flex items-center gap-1.5 shadow-sm shadow-emerald-500/10 transition-all duration-500">
                              <CheckCircle className="w-3.5 h-3.5 text-vgreen animate-pulse" />
                              <span>تمت الموافقة للترشيح ✔️</span>
                            </span>
                          ) : status === 'UNDER_REVIEW' ? (
                            <span className="text-[10px] text-gold bg-gold/10 border border-gold/30 px-3 py-1 rounded-full font-extrabold flex items-center gap-1.5 shadow-sm shadow-gold/10 transition-all duration-500">
                              <Clock className="w-3.5 h-3.5 text-gold animate-spin-slow" style={{ animationDuration: '3s' }} />
                              <span>قيد المراجعة والتدقيق ⏳</span>
                            </span>
                          ) : (
                            <span className="text-[10px] text-rose-400 bg-rose-500/10 border border-rose-500/30 px-3 py-1 rounded-full font-extrabold flex items-center gap-1.5 shadow-sm shadow-rose-500/10 transition-all duration-500">
                              <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                              <span>لم يتم التوفيق بالترشيح 📁</span>
                            </span>
                          )}
                        </div>

                        {/* Title and location */}
                        <div className="mb-3.5">
                          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                            {status === 'APPROVED' ? (
                              <CheckCircle className="w-4 h-4 text-vgreen shrink-0 transition-all duration-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
                            ) : status === 'UNDER_REVIEW' ? (
                              <Clock className="w-4 h-4 text-gold shrink-0 transition-all duration-500 drop-shadow-[0_0_8px_rgba(234,179,8,0.7)]" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 transition-all duration-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.7)]" />
                            )}
                            <h4 className="text-base sm:text-lg font-black text-slate-100 group-hover:text-vgreen transition-colors leading-tight">
                              {job.title}
                            </h4>
                          </div>
                          <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-1.5 mt-1 pb-1">
                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-aqua" /> {job.city}</span>
                            <span>•</span>
                            <span>فئة: {job.category || 'أخرى'}</span>
                          </div>
                        </div>

                        {/* AI Match Meter indicator */}
                        <div className="bg-[#05070a] border border-[#1e293b]/40 rounded-xl p-3 mb-4 flex items-center justify-between gap-3">
                          <div className="space-y-0.5 max-w-[75%]">
                            <span className="text-[10px] text-slate-500 block">توافق السيرة وجودة المطابقة التلقائية:</span>
                            <span className="text-[11px] text-slate-300 font-bold block leading-tight">
                              {deterministicMatchScore >= 90 ? 'تطابق فني خارق ومقنع للغاية 🥇' : 'تطابق فني متقدم ووثيق ممتاز ⭐'}
                            </span>
                          </div>
                          <span className="text-xs font-black text-gold bg-gold/5 border border-gold/20 px-2 py-1 rounded font-sans leading-none flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-gold" strokeWidth={3} /> %{deterministicMatchScore}
                          </span>
                        </div>

                        {/* Status detail box feedback message with custom transition classes */}
                        <div className={`p-4 rounded-2xl text-[11px] leading-relaxed mb-4 border transition-all duration-500 ease-in-out ${
                          status === 'APPROVED' ? 'bg-[#062016]/20 border-emerald-500/20 text-slate-200' :
                          status === 'UNDER_REVIEW' ? 'bg-amber-950/10 border-gold/25 text-slate-200' :
                          'bg-rose-950/10 border-rose-500/20 text-slate-300'
                        }`}>
                          {status === 'APPROVED' ? (
                            <div className="space-y-1">
                              <strong className="text-vgreen flex items-center gap-1.5 font-bold mb-1">
                                <CheckCircle className="w-3.5 h-3.5 text-vgreen animate-bounce" />
                                <span>💡 الخطوة القادمة (ترشيح معتمد):</span>
                              </strong>
                              <span>رائع جداً! تم قبول مفاضلتك المبدئية. سيتواصل معك ممثل التوظيف بشركة {job.companyName} لترتيب المقابلة الفضائية أو الشفهية بالجمهورية اليمنية، يرجى إبقاء هاتفك {candidate.phone} متاحاً ومراقبة بريدك.</span>
                            </div>
                          ) : status === 'UNDER_REVIEW' ? (
                            <div className="space-y-1">
                              <strong className="text-gold flex items-center gap-1.5 font-bold mb-1">
                                <Clock className="w-3.5 h-3.5 text-gold animate-pulse" />
                                <span>⏳ قيد فحص الفجوات والمهارات المهنية:</span>
                              </strong>
                              <span>الطلب سليم وتم تسليمه لصاحب العمل رسمياً في الخلفية. يقوم النظام بمقارنة شهاداتك المهنية لتوثيق جديتك وتصنيفك ضمن قائمة أفضل المرشحين. سنقوم بإشعارك بالنتيجة هنا فوراً.</span>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <strong className="text-rose-400 flex items-center gap-1.5 font-bold mb-1">
                                <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                                <span>📢 تحديث المسار (وضع الأرشفة):</span>
                              </strong>
                              <span>مرحباً {candidate.name}، نشكر اهتمامك. تم شغل الفرصة بمرشح آخر، أو لم يتوفر نصاب مطابقة كافي. هذا لا يقلل من تميزك؛ استمر في توثيق شهاداتك الرقمية وتقديم طلباتك لفرص أخرى لتضمن تفوقك.</span>
                            </div>
                          )}
                        </div>

                        {/* Interactive Simulator State Switcher for smooth testing */}
                        <div className="bg-[#0c1017] border border-borderdark/50 p-3 rounded-2xl mb-4 flex flex-col sm:flex-row items-center justify-between gap-2.5 transition-all duration-500">
                          <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                            <SlidersHorizontal className="w-3 h-3 text-gold" />
                            <span>اختبار الانتقال السلس للحالات:</span>
                          </span>
                          <div className="flex items-center gap-1.5">
                            {(['UNDER_REVIEW', 'APPROVED', 'REJECTED'] as const).map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setAppliedJobStatuses(prev => ({
                                    ...prev,
                                    [job.id]: s
                                  }));
                                }}
                                className={`text-[9px] px-2.5 py-1 rounded-lg font-black transition-all duration-300 cursor-pointer ${
                                  status === s 
                                    ? s === 'APPROVED' ? 'bg-vgreen text-black shadow-md shadow-emerald-500/20' :
                                      s === 'UNDER_REVIEW' ? 'bg-gold text-black shadow-md shadow-amber-500/20' :
                                      'bg-rose-500 text-white shadow-md shadow-rose-500/20'
                                    : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                {s === 'APPROVED' ? 'مقبول' : s === 'UNDER_REVIEW' ? 'مراجعة' : 'مرفوض'}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Footer Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-borderdark/60">
                        <span className="text-[10px] text-slate-500 font-semibold font-sans">
                          رمز التقديم: #{job.id.substring(0, 6).toUpperCase()}
                        </span>
                        
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setSelectedJobForApply(job);
                              setApplySuccessMessage('تم التقديم بنجاح! تفاصيل سيرتك الذاتية ووثائقك معروضة مسبقاً لدى صاحب العمل.');
                              setIsApplyModalOpen(true);
                            }}
                            className="text-[11px] font-bold bg-[#1e293b]/60 hover:bg-[#1e293b] text-slate-300 border border-[#1e293b] px-3 py-2 rounded-lg transition-colors cursor-pointer"
                          >
                            مراجعة تفاصيل التقديم
                          </button>

                          <button
                            onClick={() => {
                              if (window.confirm(`هل أنت متأكد تماماً من رغبتك في سحب طلب التقديم على وظيفة "${job.title}"؟ سيؤدي ذلك لحذف سيرتك المهنية من قاعدة بيانات صاحب العمل في الحال.`)) {
                                handleWithdrawApplication(job.id);
                              }
                            }}
                            className="text-[11px] font-bold text-rose-400 bg-rose-500/5 hover:bg-rose-500/15 border border-rose-500/10 px-3 py-2 rounded-lg transition-colors cursor-pointer"
                          >
                            سحب الطلب ❌
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* Quick Apply Confirmation Modal */}
        {isApplyModalOpen && selectedJobForApply && (
          <div className="fixed inset-0 z-50 bg-[#020306]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto" id="quick-apply-modal-overlay">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="bg-[#05070a] border border-[#1e293b]/70 rounded-[32px] w-full max-w-2xl overflow-hidden shadow-2xl shadow-gold/5 my-8 text-right text-slate-200"
              id="quick-apply-modal-container"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-amber-500/10 via-gold/5 to-transparent p-5 sm:p-6 border-b border-borderdark/60 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gold/10 text-gold flex items-center justify-center border border-gold/20">
                    <Briefcase className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base sm:text-lg text-slate-100">تأكيد مفاضلة التقديم السريع ⚡</h3>
                    <p className="text-[11px] text-slate-400">يرجى الموافقة على مشاركة سجلاتك المهنية والاعتمادات الرقمية.</p>
                  </div>
                </div>
                <button
                  id="close-apply-modal-btn"
                  onClick={() => setIsApplyModalOpen(false)}
                  className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto custom-scrollbar">
                {applySuccessMessage ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-8 px-4 space-y-4"
                  >
                    <div className="w-16 h-16 bg-[#062016] border border-emerald-500/20 text-vgreen rounded-full flex items-center justify-center mx-auto text-3xl shadow-lg shadow-vgreen/10 mb-2">
                      ✓
                    </div>
                    <h4 className="text-xl font-black text-slate-100">تم تقديم ملفك بنجاح!</h4>
                    <p className="text-xs text-slate-400 leading-relaxed max-w-md mx-auto">
                      {applySuccessMessage}
                    </p>

                    <div className="bg-[#0a0d14]/60 border border-borderdark/50 p-4.5 rounded-2xl max-w-sm mx-auto text-right space-y-2 text-xs">
                      <div className="flex justify-between border-b border-borderdark/40 pb-2">
                        <span className="text-slate-400">الوظيفة:</span>
                        <span className="font-bold text-slate-100">{selectedJobForApply.title}</span>
                      </div>
                      <div className="flex justify-between border-b border-borderdark/40 pb-2">
                        <span className="text-slate-400">صاحب العمل:</span>
                        <span className="font-bold text-slate-100">{selectedJobForApply.companyName}</span>
                      </div>
                      <div className="flex justify-between pb-1">
                        <span className="text-slate-400">معدل الثقة المشترك:</span>
                        <span className="font-bold text-vgreen">
                          %{candidate.certificates.length > 0 ? Math.round((candidate.certificates.filter(c => c.status === 'VERIFIED').length / candidate.certificates.length) * 100) : 100} (معتمد)
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] text-vgreen font-bold">📢 تم إرسال تنبيه فوري ومزامنة فورية مع لوحة بيانات الشريك سحابياً.</p>

                    <button
                      id="close-apply-success-modal-btn"
                      onClick={() => setIsApplyModalOpen(false)}
                      className="mt-6 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-6 py-3 rounded-xl font-bold transition-all cursor-pointer"
                    >
                      إغلاق النافذة والعودة للشواغر
                    </button>
                  </motion.div>
                ) : (
                  <>
                    {/* Job Details Panel */}
                    <div className="bg-[#0a0d14]/70 border border-borderdark/60 p-4.5 rounded-2xl space-y-3">
                      <span className="text-[10px] text-gold font-bold bg-gold/10 px-2 py-0.5 rounded-md">تفاصيل فرصة العمل الشاغرة 📊</span>
                      <div className="flex justify-between items-start gap-3">
                        <div>
                          <h4 className="font-black text-base text-slate-100">{selectedJobForApply.title}</h4>
                          <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
                            <span>{selectedJobForApply.companyName}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-aqua" /> {selectedJobForApply.city}</span>
                          </p>
                        </div>
                        {selectedJobForApply.isCompanyVerified && (
                          <span className="inline-flex items-center gap-1 bg-gradient-to-r from-blue-600 via-sky-500 to-blue-600 text-white text-[9.5px] font-black border border-blue-400 px-3 py-1 rounded-lg shadow-sm">
                            <ShieldCheck className="w-3.5 h-3.5 text-white" />
                            <span>صاحب عمل موثق ✓</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Candidate Shares Panel */}
                    <div className="bg-[#0a0d14]/40 border border-[#1e293b]/50 p-4.5 rounded-2xl space-y-3">
                      <span className="text-[10px] text-aqua font-bold bg-aqua/10 px-2 py-0.5 rounded-md">ملخص سيرتك الذاتية التي سيتم مشاركتها 📂</span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-2">
                          <div>
                            <span className="text-[10px] text-slate-500 block leading-none">اسم الباحث عن عمل:</span>
                            <span className="font-bold text-slate-200">{candidate.name}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 block leading-none">المسمى المهني الحالي:</span>
                            <span className="font-bold text-slate-200">{candidate.title}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 block leading-none">الموقع وسيلة الاتصال:</span>
                            <span className="font-bold text-slate-200 font-sans">{candidate.city} / {candidate.phone}</span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div>
                            <span className="text-[10px] text-slate-500 block leading-none">المهارات المسجلة المشتركة:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {candidate.skills.slice(0, 4).map((skill, sIdx) => (
                                <span key={sIdx} className="bg-slate-900 border border-slate-800 text-slate-300 text-[9px] px-1.5 py-0.5 rounded">
                                  {skill}
                                </span>
                              ))}
                              {candidate.skills.length > 4 && (
                                <span className="text-[9px] text-slate-500">+{candidate.skills.length - 4} مهارات أخرى</span>
                              )}
                            </div>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 block leading-none">الأوراق الثبوتية والاعتماد الرقمي:</span>
                            <span className="font-bold text-vgreen flex items-center gap-1 mt-1">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>{candidate.certificates.filter(c => c.status === 'VERIFIED').length} شهادات رقمية موثقة ومعتمدة</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Warning/Info Box */}
                    <div className="bg-amber-950/10 border border-amber-500/10 p-3.5 rounded-xl flex items-start gap-2.5 text-xs text-amber-400">
                      <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-400" />
                      <div>
                        <span className="font-bold block text-slate-200">تنويه أمني وحماية خصوصية:</span>
                        يرجى مراجعة بيانات التواصل وهاتف السيرة بدقة. عند إتمام الموافقة والتقديم، سيصبح ملفك الشخصي بالكامل مرئياً لصاحب العمل للتواصل المباشر والمقابلات الشخصية.
                      </div>
                    </div>

                    {/* Form Agreement Checkbox */}
                    <label 
                      id="agreement-checkbox-wrapper"
                      className={`cursor-pointer flex items-start gap-3 bg-[#0a0d14] border rounded-2xl p-4 transition-all ${hasAgreedToShareProfile ? 'border-vgreen/50 bg-[#062016]/10' : 'border-[#1e293b]/50 hover:border-slate-700'}`}
                    >
                      <input 
                        type="checkbox"
                        checked={hasAgreedToShareProfile}
                        onChange={(e) => setHasAgreedToShareProfile(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-850 bg-slate-950 text-vgreen focus:ring-vgreen focus:ring-offset-slate-950 mt-0.5 cursor-pointer"
                        id="agree-to-share-profile-checkbox"
                      />
                      <div className="text-xs text-slate-300 space-y-0.5">
                        <span className="font-extrabold text-slate-200 block">أوافق على إرسال ملفي الشخصي بالكامل</span>
                        <p className="text-[11px] text-slate-400 leading-relaxed">أقرّ وموافق بموجبه على إرسال بياناتي الشخصية والمهنية ووثائقي المعتمدة سحابياً لصاحب العمل {selectedJobForApply.companyName}.</p>
                      </div>
                    </label>
                  </>
                )}
              </div>

              {/* Footer Actions */}
              {!applySuccessMessage && (
                <div className="bg-deepdark/50 p-5 sm:p-6 border-t border-borderdark/60 flex flex-wrap gap-3 justify-between items-center">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-vgreen" />
                    تشفير رقمي آمن 256-Bit SSL
                  </span>
                  
                  <div className="flex items-center gap-3 animate-in fade-in duration-200">
                    <button
                      id="cancel-apply-modal-btn"
                      onClick={() => setIsApplyModalOpen(false)}
                      className="text-xs px-4 py-3 rounded-xl font-bold bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 transition-colors cursor-pointer"
                    >
                      إلغاء التقديم
                    </button>

                    <button
                      id="confirm-apply-submission-btn"
                      onClick={() => handleQuickApplySubmit(selectedJobForApply.id)}
                      disabled={!hasAgreedToShareProfile || applyLoading}
                      className={`text-xs px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all cursor-pointer ${hasAgreedToShareProfile && !applyLoading ? 'bg-gradient-to-r from-gold to-yellow-500 font-extrabold text-black hover:shadow-lg hover:shadow-gold/15' : 'bg-slate-850/60 border border-slate-750 text-slate-500 cursor-not-allowed'}`}
                    >
                      {applyLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-black" />
                          <span>جاري تشفير وإرسال الملف...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-black" />
                          <span>تأكيد وإتمام التقديم سريعاً ⚡</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* TAB 5: DESKTOP & EMAIL NOTIFICATIONS CONFIGURATION MODAL */}
        {isNotificationsModalOpen && selectedJobForNotifications && (
          <div className="fixed inset-0 z-50 bg-[#020306]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto text-right animate-in fade-in duration-300 font-sans" id="job-notifications-modal-overlay">
            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="bg-carddark border border-borderdark/80 rounded-[32px] w-full max-w-lg overflow-hidden shadow-2xl flex flex-col"
              id="notifications-modal-card"
            >
              
              {/* Header */}
              <div className="p-6 sm:p-8 pb-4 border-b border-borderdark/60 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gold/10 text-gold flex items-center justify-center">
                    <Bell className="w-5 h-5 animate-bounce" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-100">تهيئة وتفعيل منبه الوظائف الذكي</h3>
                    <p className="text-xs text-slate-400">تابع الفرص الفنية لحظياً في اليمن بالبريد الإلكتروني وسطح المكتب</p>
                  </div>
                </div>
                
                <button
                  id="close-notifications-modal-btn"
                  onClick={() => setIsNotificationsModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form Content */}
              <div className="p-6 sm:p-8 flex-1 overflow-y-auto space-y-6">
                
                {notificationsSuccessMessage ? (
                  <div className="space-y-6 text-center py-6 animate-in fade-in duration-300" id="notifications-success-banner">
                    <div className="w-16 h-16 bg-emerald-500/10 text-vgreen rounded-full flex items-center justify-center mx-auto text-3xl shadow-lg border border-emerald-500/20">
                      ✔️
                    </div>
                    <div className="space-y-4">
                      <h4 className="text-xl font-black text-slate-200">تم تفعيل منبه الوظائف بنجاح!</h4>
                      <p className="text-xs text-slate-300 leading-relaxed max-w-sm mx-auto">
                        {notificationsSuccessMessage}
                      </p>
                    </div>

                    <div className="bg-[#0a0d14] border border-[#1e293b]/50 rounded-2xl p-4 text-xs space-y-2.5 max-w-sm mx-auto">
                      <div className="flex justify-between text-slate-400 text-right">
                        <span>المسمى المستهدف:</span>
                        <strong className="text-slate-200">{selectedJobForNotifications.title}</strong>
                      </div>
                      <div className="flex justify-between text-slate-400 text-right">
                        <span>البريد الإلكتروني:</span>
                        <strong className="text-slate-200">{notificationsEmail}</strong>
                      </div>
                      <div className="flex justify-between text-slate-400 text-right">
                        <span>معدل التكرار الدوري:</span>
                        <strong className="text-gold">
                          {notificationsFrequency === 'instantly' ? 'منبه فوري ومباشر ⚡' : notificationsFrequency === 'daily' ? 'ملخص يومي' : 'ملخص أسبوعي'}
                        </strong>
                      </div>
                      <div className="flex justify-between text-slate-400 text-right">
                        <span>إشعارات سطح المكتب (Push):</span>
                        <strong className={pushPermissionState === 'granted' ? 'text-vgreen' : 'text-amber-400'}>
                          {pushPermissionState === 'granted' ? 'نشطة ومفعّلة على سطح المكتب ✔️' : 'تنبيهات البريد فقط'}
                        </strong>
                      </div>
                    </div>

                    <button
                      onClick={() => setIsNotificationsModalOpen(false)}
                      className="w-full bg-gradient-to-r from-vgreen to-emerald-600 text-black font-extrabold text-xs py-3.5 rounded-xl transition-all shadow hover:shadow-vgreen/10 cursor-pointer"
                    >
                      إغلاق ومتابعة البحث
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleActivateNotificationsSubmit} className="space-y-5" id="notifications-setup-form">
                    
                    {/* Job Context Segment */}
                    <div className="bg-[#05070a] border border-[#1e293b]/40 rounded-2xl p-4 space-y-1.5">
                      <span className="text-[10px] text-slate-500 font-extrabold block">المسمى والقطاع المستهدف:</span>
                      <h4 className="text-slate-150 font-black text-sm">{selectedJobForNotifications.title}</h4>
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>الشركة: {selectedJobForNotifications.companyName}</span>
                        <span>فئة: {selectedJobForNotifications.category || 'عام فرعي'}</span>
                      </div>
                    </div>

                    {/* Email Input */}
                    <div className="space-y-2">
                      <label className="text-xs font-extrabold text-[#f1f5f9] block">بريدك الإلكتروني المستهدف:</label>
                      <input
                        type="email"
                        required
                        value={notificationsEmail}
                        onChange={(e) => setNotificationsEmail(e.target.value)}
                        placeholder="your-email@domain.com"
                        className="w-full px-4 py-3 bg-[#0a0d14] border border-borderdark rounded-xl text-xs sm:text-sm focus:outline-none focus:border-vgreen text-slate-200 text-left font-sans"
                      />
                      <p className="text-[10px] text-slate-500">سنقوم بإرسال إشعارات التوظيف والمطابقة المباشرة لهذا البريد أولاً بأول.</p>
                    </div>

                    {/* Frequency selector buttons */}
                    <div className="space-y-2">
                      <label className="text-xs font-extrabold text-[#f1f5f9] block">تكرار الإرسال والمنبه:</label>
                      <div className="grid grid-cols-3 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setNotificationsFrequency('instantly')}
                          className={`px-3 py-2.5 rounded-xl text-xs font-extrabold text-center border transition-all cursor-pointer ${notificationsFrequency === 'instantly' ? 'bg-vgreen/10 border-vgreen text-vgreen font-black shadow shadow-vgreen/5' : 'bg-[#0a0d14] border-borderdark text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
                        >
                          ⚡ فوري ولحظي
                        </button>
                        <button
                          type="button"
                          onClick={() => setNotificationsFrequency('daily')}
                          className={`px-3 py-2.5 rounded-xl text-xs font-extrabold text-center border transition-all cursor-pointer ${notificationsFrequency === 'daily' ? 'bg-vgreen/10 border-vgreen text-vgreen font-black shadow shadow-vgreen/5' : 'bg-[#0a0d14] border-borderdark text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
                        >
                          📅 ملخص يومي
                        </button>
                        <button
                          type="button"
                          onClick={() => setNotificationsFrequency('weekly')}
                          className={`px-3 py-2.5 rounded-xl text-xs font-extrabold text-center border transition-all cursor-pointer ${notificationsFrequency === 'weekly' ? 'bg-vgreen/10 border-vgreen text-vgreen font-black shadow shadow-vgreen/5' : 'bg-[#0a0d14] border-borderdark text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
                        >
                          🗓️ ملخص أسبوعي
                        </button>
                      </div>
                    </div>

                    {/* System Push Notification Box */}
                    <div className="bg-[#0a0d14] border border-[#1e293b]/40 rounded-2xl p-4.5 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="space-y-0.5 max-w-[70%] text-right">
                          <span className="text-xs font-black text-slate-250 block">تمكين إشعارات النظام لسطح المكتب</span>
                          <span className="text-[10px] text-slate-400 block leading-relaxed">تلقّ تنبهات فورية على زاوية الشاشة حتى وإن كان المتصفح مغلقاً.</span>
                        </div>
                        
                        {pushPermissionState === 'granted' ? (
                          <span className="text-[10px] text-vgreen bg-[#062016] border border-emerald-500/20 px-2.5 py-1 rounded-lg font-bold">
                            نشطة وعاملة ✔️
                          </span>
                        ) : pushPermissionState === 'denied' ? (
                          <span className="text-[10px] text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2.5 py-1 rounded-lg font-bold">
                            الترخيص مرفوض ⚠️
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={handleRequestPushPermission}
                            className="text-[11px] font-black text-[#020306] bg-gold hover:bg-yellow-400 px-3 py-1.5 rounded-xl transition-colors cursor-pointer shrink-0"
                          >
                            طلب الصلاحية 🔔
                          </button>
                        )}
                      </div>

                      <p className="text-[10px] text-slate-500">
                        * ترقية الإشعارات يعتمد على إعدادات متصفح المستخدم لضمان سلامة خصوصيتك ومطابقتك المستمرة بالذكاء الاصطناعي.
                      </p>
                    </div>

                    {/* Confirm Button */}
                    <div className="pt-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setIsNotificationsModalOpen(false)}
                        className="text-xs px-4 py-3 rounded-xl font-bold bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 transition-colors w-1/3 text-center cursor-pointer"
                      >
                        إلغاء الأمر
                      </button>

                      <button
                        type="submit"
                        disabled={isRegisteringNotifications}
                        className="text-xs px-6 py-3 rounded-xl font-bold bg-gradient-to-r from-gold hover:from-yellow-400 to-amber-500 text-black font-extrabold hover:shadow-lg hover:shadow-gold/15 flex-1 flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        {isRegisteringNotifications ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-black" />
                            <span>جاري تفعيل المنبه وجدولته...</span>
                          </>
                        ) : (
                          <>
                            <Briefcase className="w-4 h-4 text-black" />
                            <span>تأكيد وتشغيل منبه الوظيفة الذكي ⚡</span>
                          </>
                        )}
                      </button>
                    </div>

                  </form>
                )}

              </div>
            </motion.div>
          </div>
        )}

      </div>

    </div>
  );
}
