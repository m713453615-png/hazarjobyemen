import React from 'react';
import { motion } from 'motion/react';
import { 
  Building, 
  Building2, 
  Layers, 
  Plus, 
  ShieldCheck, 
  AlertTriangle, 
  Briefcase, 
  Loader2, 
  Sparkles, 
  X,
  MapPin,
  FileText,
  Share2,
  Copy,
  CheckCircle,
  Cloud,
  Upload,
  Download,
  AlertCircle,
  Smartphone,
  Trash2
} from 'lucide-react';
import { Job, CompanyInfo, CandidateProfile, AIMatchResult } from '../types';
import { YEMENI_CITIES, JOB_CATEGORIES } from '../data';
import { listDriveFiles, downloadFileText, uploadTextFile, DriveFile } from '../lib/drive';
import HazarLogo from './HazarLogo';

interface EmployerConsoleProps {
  employerTab: 'dashboard' | 'company' | 'post';
  setEmployerTab: (tab: 'dashboard' | 'company' | 'post') => void;
  company: CompanyInfo;
  setCompany: (comp: CompanyInfo) => void;
  jobs: Job[];
  setJobs: (jobs: Job[]) => void;
  candidate: CandidateProfile;
  loadingMatchJobId: string | null;
  selectedJobForMatch: Job | null;
  setSelectedJobForMatch: (job: Job | null) => void;
  matchResult: AIMatchResult | null;
  handleVerifyCompany: () => Promise<void>;
  verifyingCompany: boolean;
  isEditingCompany: boolean;
  setIsEditingCompany: (isEdit: boolean) => void;
  compName: string;
  setCompName: (name: string) => void;
  compSector: string;
  setCompSector: (sector: string) => void;
  compRegister: string;
  setCompRegister: (reg: string) => void;
  compCity: string;
  setCompCity: (city: string) => void;
  compDesc: string;
  setCompDesc: (desc: string) => void;
  handleSaveCompany: (e: React.FormEvent) => void;
  newJobTitle: string;
  setNewJobTitle: (title: string) => void;
  newJobCategory: string;
  setNewJobCategory: (cat: string) => void;
  newJobCity: string;
  setNewJobCity: (city: string) => void;
  newJobType: 'full-time' | 'part-time' | 'remote' | 'contract';
  setNewJobType: (type: 'full-time' | 'part-time' | 'remote' | 'contract') => void;
  newJobSalary: string;
  setNewJobSalary: (salary: string) => void;
  newJobSkills: string;
  setNewJobSkills: (skills: string) => void;
  newJobDesc: string;
  setNewJobDesc: (desc: string) => void;
  newJobReqs: string;
  setNewJobReqs: (reqs: string) => void;
  handlePostJob: (e: React.FormEvent) => void;
  handleAIMatch: (job: Job) => Promise<void>;
  setMatchResult: (result: AIMatchResult | null) => void;
  
  // Google Drive Integration properties
  googleUser: any;
  googleToken: string | null;
  driveLoading: boolean;
  handleGoogleLogin: () => Promise<void>;
  handleGoogleLogout: () => Promise<void>;
  triggerInstallApp: () => Promise<void>;
  deferredPrompt: any;
}

export default function EmployerConsole({
  employerTab,
  setEmployerTab,
  company,
  setCompany,
  jobs,
  setJobs,
  candidate,
  loadingMatchJobId,
  selectedJobForMatch,
  setSelectedJobForMatch,
  matchResult,
  setMatchResult,
  handleVerifyCompany,
  verifyingCompany,
  isEditingCompany,
  setIsEditingCompany,
  compName,
  setCompName,
  compSector,
  setCompSector,
  compRegister,
  setCompRegister,
  compCity,
  setCompCity,
  compDesc,
  setCompDesc,
  handleSaveCompany,
  newJobTitle,
  setNewJobTitle,
  newJobCategory,
  setNewJobCategory,
  newJobCity,
  setNewJobCity,
  newJobType,
  setNewJobType,
  newJobSalary,
  setNewJobSalary,
  newJobSkills,
  setNewJobSkills,
  newJobDesc,
  setNewJobDesc,
  newJobReqs,
  setNewJobReqs,
  handlePostJob,
  handleAIMatch,
  
  googleUser,
  googleToken,
  driveLoading,
  handleGoogleLogin,
  handleGoogleLogout,
  triggerInstallApp,
  deferredPrompt,
}: EmployerConsoleProps) {

  // Local Google Drive States
  const [driveFiles, setDriveFiles] = React.useState<DriveFile[]>([]);
  const [listingFilesLoading, setListingFilesLoading] = React.useState(false);
  const [uploadLoading, setUploadLoading] = React.useState(false);
  const [activeImportingFileId, setActiveImportingFileId] = React.useState<string | null>(null);
  const [showFileSelector, setShowFileSelector] = React.useState(false);
  const [driveMessage, setDriveMessage] = React.useState<string | null>(null);

  // Share and Copy link states
  const [activeShareJobId, setActiveShareJobId] = React.useState<string | null>(null);
  const [copiedJobId, setCopiedJobId] = React.useState<string | null>(null);

  // Job deletion / withdrawal state
  const [jobToDelete, setJobToDelete] = React.useState<Job | null>(null);

  const handleConfirmDeleteJob = () => {
    if (jobToDelete) {
      setJobs(jobs.filter(j => j.id !== jobToDelete.id));
      if (selectedJobForMatch?.id === jobToDelete.id) {
        setSelectedJobForMatch(null);
        setMatchResult(null);
      }
      setJobToDelete(null);
    }
  };

  // Google Drive Handlers for Employers
  const handleExportJobsToDrive = async () => {
    if (!googleToken) return;
    setUploadLoading(true);
    setDriveMessage('جاري سحب وتغليف الشواغر السارية في ملف احتياطي وتصديره...');
    try {
      const companyJobs = jobs.filter(j => j.companyName === company.name);
      if (companyJobs.length === 0) {
        throw new Error('لا توجد شواغر معلنة بعد للشركة لتصديرها.');
      }
      
      const filename = `JobsBackup_${company.name.replace(/\s+/g, '_')}_HazarJob.json`;
      const jsonContent = JSON.stringify(companyJobs, null, 2);

      await uploadTextFile(googleToken, filename, 'application/json', jsonContent);
      setDriveMessage(`تم تصدير وتأمين النسخة الاحتياطية لشواغركم بنجاح كملف "${filename}" على حسابكم بـ Google Drive! ☁️💼`);
    } catch (err: any) {
      console.error(err);
      setDriveMessage('عذراً، حدث خطأ أثناء تصدير البيانات: ' + err.message);
    } finally {
      setUploadLoading(false);
    }
  };

  const handleLoadDriveFiles = async () => {
    if (!googleToken) return;
    setListingFilesLoading(true);
    setDriveMessage('جاري تصفح ملفات Google Drive المستهدفة للتكامل المتقدم...');
    try {
      const list = await listDriveFiles(googleToken);
      setDriveFiles(list);
      setShowFileSelector(true);
      if (list.length === 0) {
        setDriveMessage('لم يتم العثور على أي ملفات نصية أو مستندات Google Docs متوافقة للاستيراد في سحابتكم.');
      } else {
        setDriveMessage('تم جلب الملفات من Google Drive. اختر الوصف الوظيفي الذكي لتعمير نموذج النشر:');
      }
    } catch (err: any) {
      console.error(err);
      setDriveMessage('تعذر تصفح Google Drive: ' + err.message);
    } finally {
      setListingFilesLoading(false);
    }
  };

  const handleImportJobDesc = async (file: DriveFile) => {
    if (!googleToken) return;
    setActiveImportingFileId(file.id);
    setDriveMessage(`جاري سحب وتنزيل مستند الوصف الوظيفي: "${file.name}"...`);
    try {
      const text = await downloadFileText(googleToken, file.id, file.mimeType);
      setDriveMessage('جاري تحليل ومعالجة الشروط بذكاء Hazar.Job الاصطناعي لتأبيد الشاغر الوظيفي...');
      
      const response = await fetch('/api/ai/parse-job', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fileText: text }),
      });
      
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'فشل تحليل شروط الوظيفة من خادر الذكاء الاصطناعي.');
      }
      
      const parsedJob = await response.json();
      
      // Update the "Post Job" form fields instantly
      setNewJobTitle(parsedJob.title);
      setNewJobCity(parsedJob.city);
      setNewJobType(parsedJob.type);
      setNewJobSalary('');
      setNewJobSkills(parsedJob.skillsRequired.join(', '));
      setNewJobDesc(parsedJob.description);
      setNewJobReqs(parsedJob.requirements);
      
      setDriveMessage(`تم استيراد تفاصيل الشاغر "${parsedJob.title}" وتأمين ملء النموذج بنجاح بالذكاء الاصطناعي! 🚀📂 يمكنك الآن مراجعته وتوثيق نشره.`);
      setShowFileSelector(false);
      
      // Navigate to post form so they can inspect instantly
      setEmployerTab('post');
    } catch (err: any) {
      console.error(err);
      setDriveMessage('فشل سحب وتحليل معلومات الشاغر: ' + err.message);
    } finally {
      setActiveImportingFileId(null);
    }
  };

  const companyJobs = jobs.filter(j => j.companyName === company.name);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="employer-interactive-grid">
      
      {/* Employer Left control rails (lg:col-span-3) */}
      <div className="lg:col-span-3 flex flex-col gap-6" id="employer-left-rail">
        
        {/* Brand Logo Card */}
        <HazarLogo variant="horizontal" className="p-4" />
        
        {/* Company Brief Bento Box */}
        <div 
          id="employer-company-brief"
          className="bg-carddark border border-borderdark rounded-[24px] p-5 relative overflow-hidden shadow-lg hover:border-gold/30 transition-all group"
        >
          <div className="absolute top-0 left-0 w-24 h-24 bg-gradient-to-tr from-gold/10 to-vgreen/5 rounded-full blur-2xl group-hover:bg-gold/15 transition-all"></div>
          
          <div className="flex items-center gap-3.5 mb-4 relative z-10">
            <div className="w-12 h-12 rounded-xl bg-gold/20 border border-gold/40 flex items-center justify-center font-bold text-gold text-lg shadow-inner">
              <Building className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h4 className="font-extrabold text-slate-100">{company.name}</h4>
              <p className="text-xs text-slate-400">{company.sector}</p>
            </div>
          </div>

          <div className="text-xs space-y-2.5 border-t border-borderdark/60 pt-3.5 relative z-10 text-slate-350">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">حالة الشركة بالمنصة:</span>
              {company.verificationStatus === 'VERIFIED' ? (
                <span className="text-vgreen font-bold flex items-center gap-1 bg-vgreen/10 px-2 py-0.5 rounded text-[10px]" id="company-status-badge">
                  <ShieldCheck className="w-3.5 h-3.5" /> موثقة تماماً
                </span>
              ) : company.verificationStatus === 'NEEDS_CHECK' ? (
                <span className="text-gold font-bold flex items-center gap-1 bg-gold/10 px-2 py-0.5 rounded text-[10px]" id="company-status-badge">
                  <AlertTriangle className="w-3.5 h-3.5" /> يتطلب تدقيق
                </span>
              ) : (
                <span className="text-slate-400 bg-slate-800 px-2 py-0.5 rounded text-[10px]" id="company-status-badge">
                  معلق المراجعة
                </span>
              )}
            </div>
            <p className="flex items-center gap-1.5 text-[11px] text-slate-400"><Layers className="w-3.5 h-3.5" /> السجل التجاري: {company.commercialRegister}</p>
          </div>
        </div>

        {/* Employer actions Tab Select Rail */}
        <div 
          id="employer-rail-navigation"
          className="bg-carddark border border-borderdark rounded-[24px] p-2.5 flex flex-row lg:flex-col gap-1.5 overflow-x-auto shadow-lg"
        >
          <button
            id="tab-employer-dashboard"
            onClick={() => setEmployerTab('dashboard')}
            className={`flex-1 lg:flex-none flex items-center justify-center lg:justify-start gap-3 px-4 py-3.5 rounded-xl font-bold text-[11px] sm:text-xs transition-all whitespace-nowrap cursor-pointer ${employerTab === 'dashboard' ? 'bg-gold text-deepdark shadow-lg shadow-gold/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/45'}`}
          >
            <Layers className="w-4 h-4" />
            <span>عرض الفرص والوظائف المنشورة ({companyJobs.length})</span>
          </button>
          
          <button
            id="tab-employer-company"
            onClick={() => {
              setEmployerTab('company');
              setCompName(company.name);
              setCompSector(company.sector);
              setCompRegister(company.commercialRegister);
              setCompCity(company.city);
              setCompDesc(company.description);
            }}
            className={`flex-1 lg:flex-none flex items-center justify-center lg:justify-start gap-3 px-4 py-3.5 rounded-xl font-bold text-[11px] sm:text-xs transition-all whitespace-nowrap cursor-pointer ${employerTab === 'company' ? 'bg-gold text-deepdark shadow-lg shadow-gold/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/45'}`}
          >
            <Building2 className="w-4 h-4" />
            <span>تعديل السجل وتوثيق الشركة</span>
          </button>
          
          <button
            id="tab-employer-post"
            onClick={() => setEmployerTab('post')}
            className={`flex-1 lg:flex-none flex items-center justify-center lg:justify-start gap-3 px-4 py-3.5 rounded-xl font-bold text-[11px] sm:text-xs transition-all whitespace-nowrap cursor-pointer ${employerTab === 'post' ? 'bg-gold text-deepdark shadow-lg shadow-gold/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/45'}`}
          >
            <Plus className="w-4 h-4 animate-bounce" />
            <span>إعلان وظيفة يمنية جديدة</span>
          </button>

          <button
            id="tab-employer-install"
            onClick={triggerInstallApp}
            className="flex-1 lg:flex-none flex items-center justify-center lg:justify-start gap-3 px-4 py-3.5 rounded-xl font-bold text-[11px] sm:text-xs transition-all whitespace-nowrap cursor-pointer bg-gold/10 hover:bg-gold hover:text-deepdark border border-gold/30 hover:border-gold hover:shadow-lg hover:shadow-gold/25 text-gold"
          >
            <Smartphone className="w-4 h-4 animate-pulse text-gold group-hover:text-deepdark" />
            <span>تثبيت تطبيق Hazar.Job 📱</span>
          </button>
        </div>

        {/* Info Block Reverse Match explanation */}
        <div 
          id="employer-info"
          className="bg-carddark/50 border border-borderdark rounded-[24px] p-5 text-xs text-slate-400 shadow shadow-inner"
        >
          <h5 className="font-bold text-vgreen flex items-center gap-1.5 mb-2">
            <Sparkles className="w-4 h-4" /> <span>المطابقة المهارية العكسية</span>
          </h5>
          <p className="leading-relaxed">
            عند إعلان شاغر جديد، يمكنك استخدام مستشار الذكاء الاصطناعي لمسح ومطابقة متطلباتك ومقارنة الباحث المناسب <strong className="text-slate-300">{candidate.name}</strong> مباشرة وتقدير مدى كفاءته ومواءمته للحد من عينات الترشيح الطويلة.
          </p>
        </div>

      </div>

      {/* Main Console Area (lg:col-span-9) */}
      <div className="lg:col-span-9 flex flex-col gap-6" id="employer-main-content">
        
        {/* EMPLOYER TAB-1: DASHBOARD (MANAGE LISTED JOBS) */}
        {employerTab === 'dashboard' && (
          <div className="flex flex-col gap-6 w-full" id="employer-dashboard-layout">
            
            {/* Google Drive Integration Bento Card (Employer) */}
            <div 
              id="employer-google-drive-card"
              className="bg-carddark border border-borderdark rounded-[32px] p-6 sm:p-8 relative overflow-hidden shadow-xl"
            >
              <div className="absolute top-0 left-0 w-32 h-32 bg-gold/5 rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 relative z-10">
                <h3 className="text-lg sm:text-xl font-bold text-slate-100 flex items-center gap-2">
                  <Cloud className="text-gold w-6 h-6 animate-pulse" />
                  <span>تكامل إدارة الشواغر وأتمنتها عبر Google Drive ☁️</span>
                </h3>
                {googleUser ? (
                  <button
                    onClick={handleGoogleLogout}
                    disabled={driveLoading}
                    className="text-xs font-bold leading-normal text-red-400 bg-red-950/40 hover:bg-red-950/60 transition-all border border-red-900/40 px-3.5 py-1.5 rounded-xl cursor-pointer"
                  >
                    قطع الاتصال بـ Google
                  </button>
                ) : null}
              </div>

              {!googleUser ? (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="bg-gradient-to-br from-slate-900/95 via-[#0a0d14]/95 to-slate-950/95 border border-slate-800/80 p-6 sm:p-7 rounded-3xl relative overflow-hidden text-right shadow-2xl z-10"
                >
                  <div className="absolute top-0 right-0 w-48 h-48 bg-gold/5 rounded-full blur-3xl pointer-events-none"></div>
                  <div className="absolute bottom-0 left-0 w-48 h-48 bg-aqua/5 rounded-full blur-3xl pointer-events-none"></div>

                  <div className="relative z-10 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6">
                    <div className="space-y-4 max-w-2xl">
                      <div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-gold/10 text-gold border border-gold/20 mb-3">
                          <span className="w-1.5 h-1.5 bg-gold rounded-full animate-ping"></span>
                          <span>أتمتة وحفظ سحابي متطور ☁️</span>
                        </div>
                        
                        <h4 className="text-base sm:text-lg font-black text-slate-100 flex items-center gap-2">
                          <Cloud className="text-gold w-5 h-5" />
                          <span>تصدير الشواغر وأتمتة كتابة المسمى الوظيفي عبر سحابك</span>
                        </h4>
                        <p className="text-slate-400 text-xs sm:text-sm mt-1 leading-relaxed">
                          اربط حساب منشأتك بـ <span className="text-gold font-bold">Google Drive</span> لتشغيل أدوات الأتمتة والنسخ الاحتياطي الذكي:
                        </p>
                      </div>

                      {/* Benefits list */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
                        <motion.div 
                          whileHover={{ y: -3, borderColor: "rgba(234, 179, 8, 0.4)" }}
                          className="bg-slate-950/60 border border-slate-800/85 p-3.5 rounded-2xl transition-all duration-300 relative group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-gold/10 text-gold flex items-center justify-center mb-2.5">
                            <ShieldCheck className="w-4 h-4" />
                          </div>
                          <h5 className="text-slate-200 font-bold text-xs mb-1">نسخ احتياطي شامل</h5>
                          <p className="text-slate-500 text-[10px] sm:text-[11px] leading-relaxed">
                            تأمين شامل وحفظ فوري لنسخ احتياطية من جميع شواغر منشأتك لتجنب الفقدان وضمان استمرارية العمل.
                          </p>
                        </motion.div>

                        <motion.div 
                          whileHover={{ y: -3, borderColor: "rgba(16, 185, 129, 0.4)" }}
                          className="bg-slate-950/60 border border-slate-800/85 p-3.5 rounded-2xl transition-all duration-300 relative group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-vgreen/10 text-vgreen flex items-center justify-center mb-2.5">
                            <Sparkles className="w-4 h-4" />
                          </div>
                          <h5 className="text-slate-200 font-bold text-xs mb-1">استيراد وذكاء اصطناعي</h5>
                          <p className="text-slate-500 text-[10px] sm:text-[11px] leading-relaxed">
                            اختر مستند وصف وظيفي جاهز في سحابتك ليقوم الذكاء الاصطناعي بتحليله وتعبئة الشاغر ثانية واحدة.
                          </p>
                        </motion.div>

                        <motion.div 
                          whileHover={{ y: -3, borderColor: "rgba(56, 189, 248, 0.4)" }}
                          className="bg-slate-950/60 border border-slate-800/85 p-3.5 rounded-2xl transition-all duration-300 relative group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-aqua/10 text-aqua flex items-center justify-center mb-2.5">
                            <Smartphone className="w-4 h-4" />
                          </div>
                          <h5 className="text-slate-200 font-bold text-xs mb-1">تزامن وسلاسة التحكم</h5>
                          <p className="text-slate-500 text-[10px] sm:text-[11px] leading-relaxed">
                            الوصول إلى شواغر منشأتك وتحويلها لمستندات عمل قابلة للطباعة والنشر والمشاركة بمرونة فائقة.
                          </p>
                        </motion.div>
                      </div>
                    </div>

                    {/* Button Area */}
                    <div className="flex flex-col justify-center items-center lg:items-end shrink-0 gap-3 border-t lg:border-t-0 lg:border-r border-slate-800/60 pt-4 lg:pt-0 lg:pr-6">
                      <motion.button
                        type="button"
                        onClick={handleGoogleLogin}
                        disabled={driveLoading}
                        whileHover={{ scale: 1.03, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex items-center gap-3 bg-gradient-to-r from-white via-slate-100 to-slate-200 hover:shadow-xl hover:shadow-white/5 text-slate-950 font-black px-6 py-3 rounded-2xl transition-all shrink-0 text-xs sm:text-sm shadow-md cursor-pointer disabled:opacity-50 min-w-[210px] justify-center"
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
                                fill="#EA4335"
                                d="M12.24 10.285V13.4h6.887C18.2 15.614 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.71 0 3.27.614 4.5 1.636l2.455-2.455C17.455 1.586 15.014 0 12.24 0c-6.077 0-11 4.923-11 11s4.923 11 11 11c5.945 0 9.886-4.173 9.886-10.055 0-.682-.064-1.332-.182-1.927l-9.704-.003z"
                              />
                            </svg>
                            <span>ربط حساب Google Drive ☁️</span>
                          </>
                        )}
                      </motion.button>
                      <p className="text-[10px] text-slate-500 text-center lg:text-right font-sans leading-relaxed">
                        * ربط آمن وسلس عبر واجهات Google الرسمية
                      </p>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="space-y-4 relative z-10">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-deepdark/40 rounded-2xl border border-borderdark gap-3">
                    <div className="flex items-center gap-3">
                      {googleUser.photoURL ? (
                        <img 
                          referrerPolicy="no-referrer" 
                          src={googleUser.photoURL} 
                          alt="Google Profile" 
                          className="w-10 h-10 rounded-full border border-gold"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gold/20 rounded-full flex items-center justify-center text-gold font-bold">
                          {googleUser.displayName?.charAt(0) || googleUser.email?.charAt(0)}
                        </div>
                      )}
                      <div>
                        <p className="text-slate-100 font-bold text-xs sm:text-sm">{googleUser.displayName || 'مؤسسة يمنية مرتبطة'}</p>
                        <p className="text-slate-505 text-[11px] font-mono leading-none mt-0.5">{googleUser.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 bg-gold/10 text-gold border border-gold/30 text-[11px] px-3 py-1 rounded-xl font-bold font-sans">
                      <span className="w-1.5 h-1.5 bg-gold rounded-full animate-ping"></span>
                      متصل وموثق بـ Google ✔️
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Action 1: Export Company Jobs to Drive */}
                    <button
                      type="button"
                      onClick={handleExportJobsToDrive}
                      disabled={uploadLoading || listingFilesLoading}
                      className="group flex items-center justify-between p-5 bg-gradient-to-r from-slate-900 to-slate-900/60 hover:from-gold/10 hover:to-gold/5 text-slate-200 border border-borderdark hover:border-gold/40 rounded-2xl transition-all duration-300 shadow hover:shadow-lg hover:shadow-gold/5 text-right cursor-pointer disabled:opacity-50"
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-sm text-slate-150 group-hover:text-gold transition-colors">تصدير الشواغر لـ Drive 📂</p>
                        <p className="text-xs text-slate-400 group-hover:text-slate-300">أخذ نسخة احتياطية منظمة لجميع الوظائف الشاغرة بمؤسستكم وحفظها سحابياً.</p>
                      </div>
                      <div className="w-10 h-10 bg-slate-850 group-hover:bg-gold/20 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-gold transition-all mr-4 shrink-0">
                        {uploadLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                      </div>
                    </button>

                    {/* Action 2: Import Job Desc from Drive */}
                    <button
                      type="button"
                      onClick={handleLoadDriveFiles}
                      disabled={uploadLoading || listingFilesLoading}
                      className="group flex items-center justify-between p-5 bg-gradient-to-r from-slate-900 to-slate-900/60 hover:from-vgreen/10 hover:to-vgreen/5 text-slate-200 border border-borderdark hover:border-vgreen/40 rounded-2xl transition-all duration-300 shadow hover:shadow-lg hover:shadow-vgreen/5 text-right cursor-pointer disabled:opacity-50"
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-sm text-slate-150 group-hover:text-vgreen transition-colors">استيراد شاغر وتعبئته بالذكاء 🤖</p>
                        <p className="text-xs text-slate-400 group-hover:text-slate-300">اختيار ملف وصف الشروط لتهيئة وتلقيم نموذج النشر آلياً وسفلياً دون عناء.</p>
                      </div>
                      <div className="w-10 h-10 bg-slate-850 group-hover:bg-vgreen/20 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-vgreen transition-all mr-4 shrink-0">
                        {listingFilesLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
                      </div>
                    </button>
                  </div>

                  {/* Messages & File Selector Lists */}
                  {driveMessage && (
                    <div className="flex items-center gap-2 bg-slate-850 border border-slate-800 p-3.5 rounded-xl text-slate-300 text-xs text-right mt-2 animate-fadeIn relative">
                      <div className="absolute top-1.5 left-2">
                        <button type="button" onClick={() => setDriveMessage(null)} className="text-slate-505 hover:text-slate-250 cursor-pointer text-sm font-bold">✕</button>
                      </div>
                      <AlertCircle className="w-4 h-4 text-gold flex-shrink-0" />
                      <span className="leading-relaxed whitespace-pre-line pr-2">{driveMessage}</span>
                    </div>
                  )}

                  {showFileSelector && driveFiles.length > 0 && (
                    <div className="bg-deepdark/90 p-5 rounded-2xl border border-borderdark mt-4 animate-slideDown max-h-72 overflow-y-auto space-y-2">
                      <div className="flex justify-between items-center pb-2.5 border-b border-borderdark">
                        <p className="text-xs font-bold text-slate-300">اختر الملف المراد قراءته كـ وصف لوظيفة شاغرة:</p>
                        <button
                          type="button"
                          onClick={() => setShowFileSelector(false)}
                          className="text-xs text-slate-500 hover:text-slate-300 cursor-pointer"
                        >
                          إغلاق النافذة ✕
                        </button>
                      </div>
                      <div className="divide-y divide-borderdark/60 font-sans animate-fadeIn">
                        {driveFiles.map((file) => (
                          <div 
                            key={file.id} 
                            className="flex items-center justify-between py-2.5 text-xs text-right hover:bg-slate-900/80 px-2 rounded-xl transition-colors"
                          >
                            <div className="space-y-0.5">
                              <p className="font-bold text-slate-200">{file.name}</p>
                              <p className="text-[10px] text-slate-500">
                                {file.mimeType.includes('document') ? 'مستند Google Doc' : 'ملف نصي'}
                                {file.size ? ` • ${(parseInt(file.size) / 1024).toFixed(1)} KB` : ''}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleImportJobDesc(file)}
                              disabled={activeImportingFileId !== null}
                              className="text-xs py-1.5 px-3.5 bg-vgreen text-deepdark font-bold hover:scale-105 transition-all rounded-lg cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                            >
                              {activeImportingFileId === file.id ? (
                                <>
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  <span>جاري التحليل...</span>
                                </>
                              ) : (
                                <span>أتمتة واستيراد 🤖</span>
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Top Stats Bento Grid (Three Cells Side-by-Side as Bento panels) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6" id="employer-stats-widgets">
              
              <div 
                id="stat-box-views"
                className="bg-carddark border border-borderdark p-6 rounded-[32px] flex flex-col justify-between hover:border-gold/30 transition-all shadow-xl min-h-[140px]"
              >
                <span className="text-xs text-slate-400 block font-bold mb-1">الزيارات ومشاهدات إعلاناتكم:</span>
                <div>
                  <span className="text-3xl font-black text-gold">4,291</span>
                  <p className="text-[10px] text-slate-500 mt-1">مشاهد نشط مهتم بفرصكم باليمن</p>
                </div>
              </div>

              <div 
                id="stat-box-vacancies"
                className="bg-carddark border border-borderdark p-6 rounded-[32px] flex flex-col justify-between hover:border-vgreen/30 transition-all shadow-xl min-h-[140px]"
              >
                <span className="text-xs text-slate-400 block font-bold mb-1">الفرص الشاغرة بمؤسستكم:</span>
                <div>
                  <span className="text-3xl font-black text-vgreen">{companyJobs.length}</span>
                  <p className="text-[10px] text-slate-500 mt-1">وظائف مدرجة نشطة للمطابقة</p>
                </div>
              </div>

              <div 
                id="stat-box-verity"
                className="bg-carddark border border-borderdark p-6 rounded-[32px] flex flex-col justify-between hover:border-aqua/30 transition-all shadow-xl min-h-[140px]"
              >
                <span className="text-xs text-slate-400 block font-bold mb-1">مؤشر مصداقية الشركة بالفحص:</span>
                <div>
                  <span className={`text-3xl font-black ${company.verificationStatus === 'VERIFIED' ? 'text-vgreen' : 'text-gold'}`}>
                    {company.verificationStatus === 'VERIFIED' ? '%100 موثق' : '%15 معلق'}
                  </span>
                  <p className="text-[10px] text-slate-500 mt-1">
                    {company.verificationStatus === 'VERIFIED' ? 'سجل تجاري معتمد برخصة محلية' : 'اضغط على السجل لتوثيقه رقمياً'}
                  </p>
                </div>
              </div>

            </div>

            {/* List and manager panel */}
            <div 
              id="employer-jobs-bento-card"
              className="bg-carddark border border-borderdark rounded-[32px] p-6 sm:p-8 flex flex-col gap-6 shadow-xl"
            >
              <h3 className="font-extrabold text-lg text-slate-200">الفرص والوظائف النشطة تحت إدارة ومسؤولية {company.name}</h3>
              
              <div className="space-y-5" id="company-jobs-posts-wrapper">
                {companyJobs.length === 0 ? (
                  <div className="bg-slate-50 border-2 border-slate-300 border-dashed rounded-2xl p-12 text-center text-slate-650 space-y-4 shadow-sm">
                    <Briefcase className="w-12 h-12 text-slate-500 mx-auto" />
                    <div>
                      <p className="font-extrabold text-black">لم تقم بإدراج أو إشهار أي وظائف بعد</p>
                      <p className="text-xs text-slate-600 mt-1 font-bold">انقر على "إعلان وظيفة جديدة" لربط منشأتك فورا بالمهنيين بالجمهورية.</p>
                    </div>
                    <button
                      id="company-post-first-job-btn"
                      onClick={() => setEmployerTab('post')}
                      className="bg-gold text-black hover:bg-gold-hover font-extrabold text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer shadow"
                    >
                      أعلن عن أولى وظائفك بالمنصة
                    </button>
                  </div>
                ) : (
                  companyJobs.map(job => (
                    <div 
                      key={job.id} 
                      id={`company-job-${job.id}`}
                      className="bg-deepdark/30 border border-borderdark rounded-2xl p-5 relative shadow hover:border-gold/20 transition-all"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <h4 className="font-bold text-base text-slate-100">{job.title}</h4>
                      </div>

                      <div className="text-xs text-slate-400 space-y-2 mb-4">
                        <p>
                          <span className="text-slate-300 font-bold">الموقع:</span> {job.city}
                          <span className="mx-2 text-slate-500">|</span>
                          <span className="text-slate-300 font-bold">التصنيف المهني:</span> <span className="px-2 py-0.5 rounded bg-gold/10 border border-gold/20 text-gold font-bold text-[10px]">{job.category || 'عامة'}</span>
                        </p>
                        <p><span className="text-slate-300 font-bold">المهارات الفنية الأساسية المطلوبة:</span> {job.skillsRequired.join('، ')}</p>
                        <p className="line-clamp-2"><span className="text-slate-300 font-bold">الوصف والتفاصيل:</span> {job.description}</p>
                      </div>

                      {/* Interactive Reverse Match component */}
                      <div 
                        id={`company-job-match-cta-${job.id}`}
                        className="bg-carddark/80 border border-borderdark p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 text-xs shadow-inner"
                      >
                        <div>
                          <span className="font-bold text-gold block mb-1">🔎 مسح ومطابقة لملفات الباحثين النشطين:</span>
                          <p className="text-slate-400 leading-normal">
                            لدينا المهني النشط بالجمهورية <strong className="text-slate-200">{candidate.name} ({candidate.title})</strong> المتواجد بـ {candidate.city}. هل ترغب بمطابقة سيرته مع الشاغر؟
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap justify-end w-full sm:w-auto">
                          <button
                            id={`company-job-match-btn-${job.id}`}
                            onClick={() => handleAIMatch(job)}
                            disabled={loadingMatchJobId !== null}
                            className="bg-gold hover:bg-gold-hover text-deepdark font-bold text-xs px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer shadow flex items-center gap-1.5"
                          >
                            {loadingMatchJobId === job.id ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>جاري المواءمة...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>طابق بالسرعة الذكية</span>
                              </>
                            )}
                          </button>

                          <button
                            id={`company-job-share-btn-${job.id}`}
                            onClick={() => setActiveShareJobId(activeShareJobId === job.id ? null : job.id)}
                            className={`text-xs px-3.5 py-2.5 rounded-xl font-bold flex items-center gap-2 border transition-all cursor-pointer ${activeShareJobId === job.id ? 'bg-aqua border-aqua text-deepdark shadow-lg shadow-aqua/15' : 'bg-slate-850 hover:bg-slate-800 border-slate-700 text-slate-200'}`}
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>مشاركة</span>
                          </button>

                          <button
                            id={`company-job-delete-btn-${job.id}`}
                            onClick={() => setJobToDelete(job)}
                            className="text-xs px-3.5 py-2.5 rounded-xl font-bold flex items-center gap-2 border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500 hover:text-black hover:border-rose-500 text-rose-400 font-sans transition-all cursor-pointer shadow hover:shadow-rose-500/15"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-rose-400 group-hover:text-black" />
                            <span>سحب وإلغاء الإعلان</span>
                          </button>
                        </div>
                      </div>

                      {/* Share options dropdown/drawer panel */}
                      {activeShareJobId === job.id && (
                        <div id={`employer-share-box-${job.id}`} className="mt-4 glowing-cyan-gradient-card border-none rounded-2xl p-4 sm:p-5 relative overflow-hidden shadow-xl animate-in fade-in slide-in-from-top-3 duration-200 z-10 text-white">
                          <div className="flex items-center justify-between mb-3.5 border-b border-white/20 pb-2 relative z-10">
                            <h5 className="font-extrabold text-xs sm:text-sm text-white flex items-center gap-2">
                              <Share2 className="w-4 h-4 text-white animate-pulse" />
                              <span>مشاركة الفرصة الوظيفية التابعة لك</span>
                            </h5>
                            <button
                              id={`employer-close-share-${job.id}`}
                              onClick={() => setActiveShareJobId(null)}
                              className="text-slate-500 hover:text-black transition-colors cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="space-y-4 text-xs relative z-10">
                            {/* Copy Link Row */}
                            <div className="space-y-1.5">
                              <span className="font-bold text-slate-700 block text-[11px] font-extrabold">رابط الوظيفة العام لجذب المتقدمين:</span>
                              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 p-2 rounded-xl">
                                <span className="flex-1 font-mono text-[10px] sm:text-xs text-black font-bold select-all truncate text-left" dir="ltr">
                                  {`${window.location.origin}${window.location.pathname}?jobId=${job.id}`}
                                </span>
                                <button
                                  id={`employer-copy-link-btn-${job.id}`}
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
                              <span className="font-bold text-slate-400 block text-[11px]">مشاركة الإعلان على مجتمعات التوظيف:</span>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                <button
                                  id={`employer-share-whatsapp-${job.id}`}
                                  onClick={() => {
                                    const text = `نعلن عن فرصة عمل جديدة في اليمن: "${job.title}" لدى "${job.companyName}" في مدينة ${job.city}. للمزيد من التفاصيل والتقديم فورا:\n${window.location.origin}${window.location.pathname}?jobId=${job.id}`;
                                    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
                                  }}
                                  className="bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#25D366] border border-[#25D366]/30 font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all text-[11px] cursor-pointer"
                                >
                                  <span>واتساب</span>
                                </button>
                                <button
                                  id={`employer-share-telegram-${job.id}`}
                                  onClick={() => {
                                    const text = `فرصة عمل جديدة بالجمهورية اليمنية: "${job.title}" لدى "${job.companyName}"`;
                                    const shareUrl = `${window.location.origin}${window.location.pathname}?jobId=${job.id}`;
                                    window.open(`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
                                  }}
                                  className="bg-[#0088cc]/10 hover:bg-[#0088cc]/20 text-[#0088cc] border border-[#0088cc]/30 font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all text-[11px] cursor-pointer"
                                >
                                  <span>تيليجرام</span>
                                </button>
                                <button
                                  id={`employer-share-twitter-${job.id}`}
                                  onClick={() => {
                                    const text = `فرصة عمل جديدة: "${job.title}" لدى "${job.companyName}" باليمن`;
                                    const shareUrl = `${window.location.origin}${window.location.pathname}?jobId=${job.id}`;
                                    window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
                                  }}
                                  className="bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-700/80 font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all text-[11px] cursor-pointer"
                                >
                                  <span>تويتر / X</span>
                                </button>
                                <button
                                  id={`employer-share-facebook-${job.id}`}
                                  onClick={() => {
                                    const shareUrl = `${window.location.origin}${window.location.pathname}?jobId=${job.id}`;
                                    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank', 'noopener,noreferrer');
                                  }}
                                  className="bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] border border-[#1877F2]/30 font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all text-[11px] cursor-pointer"
                                >
                                  <span>فيسبوك</span>
                                </button>
                              </div>
                            </div>

                            {/* Native Share button alternative (if supported) */}
                            {typeof navigator !== 'undefined' && navigator.share && (
                              <button
                                id={`employer-share-native-${job.id}`}
                                onClick={() => {
                                  const text = `نعلن عن فرصة عمل جديدة في اليمن: "${job.title}" لدى "${job.companyName}" في مدينة ${job.city}. للمزيد من التفاصيل والتقديم فورا:`;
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

                      {/* Embedded Comparative match result analysis */}
                      {selectedJobForMatch?.id === job.id && matchResult && (
                        <div id={`employer-match-report-${job.id}`} className="mt-4 bg-slate-50 border-2 border-slate-300 rounded-2xl p-5 shadow-lg relative z-10 text-black">
                          <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-200">
                            <h5 className="font-extrabold text-[#D97706] text-xs flex items-center gap-2">
                              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> <span>تحليل ومقارنة كفاءة المتقدم ({candidate.name}):</span>
                            </h5>
                            <button
                              id={`close-employer-match-${job.id}`}
                              onClick={() => {
                                setSelectedJobForMatch(null);
                                setMatchResult(null);
                              }}
                              className="text-slate-500 hover:text-black"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="space-y-3 text-xs leading-relaxed">
                            <div className="flex items-center gap-2 mb-1.5">
                              <span className="text-black font-bold block">معدل التوافق العام للباحث:</span>
                              <span className="font-extrabold text-[#D97706] text-sm bg-amber-50 border border-amber-300 px-2.5 py-1 rounded-md">% {matchResult.matchPercentage}</span>
                            </div>
                            <p className="bg-white p-3.5 rounded-xl border-2 border-slate-200 text-black font-semibold leading-relaxed shadow-sm">
                              {matchResult.overallVerdict}
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <span className="font-extrabold text-emerald-700 block mb-1">• نقاط تطابق مهارات الباحث:</span>
                                <ul className="space-y-1 text-slate-900 font-medium bg-white p-3 rounded-lg border-2 border-slate-200 shadow-sm">
                                  {(matchResult.strengths || []).map((str, idx) => (
                                    <li key={idx} className="font-bold text-black">- {str}</li>
                                  ))}
                                </ul>
                              </div>
                              <div>
                                <span className="font-extrabold text-amber-700 block mb-1">• مهارات ناقصة أو فجوات تدريبية:</span>
                                <ul className="space-y-1 text-slate-900 font-medium bg-white p-3 rounded-lg border-2 border-slate-200 shadow-sm">
                                  {(matchResult.gaps || []).map((gap, idx) => (
                                    <li key={idx} className="font-bold text-black">- {gap}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                    </div>
                  ))
                )}
              </div>

            </div>

          </div>
        )}

        {/* EMPLOYER TAB-2: COMPANY REGISTER CREDENTIALS */}
        {employerTab === 'company' && (
          <div className="flex flex-col gap-6 w-full" id="employer-company-layout">
            
            {/* Settle and modify company registration bento card */}
            <div 
              id="employer-company-register-bento"
              className="bg-carddark border border-borderdark rounded-[32px] p-6 sm:p-8 relative overflow-hidden shadow-xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg sm:text-xl font-bold text-slate-100 flex items-center gap-2">
                  <Building2 className="text-gold w-5.5 h-5.5 animate-pulse" />
                  <span>بيانات السجل التجاري والمؤسسي الصادر بالجمهورية</span>
                </h3>
                
                <button
                  id="employer-edit-company-toggle"
                  onClick={() => setIsEditingCompany(!isEditingCompany)}
                  className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl border border-borderdark transition-all cursor-pointer"
                >
                  {isEditingCompany ? 'إلغاء التعديل' : 'تعديل السجل'}
                </button>
              </div>

              {isEditingCompany ? (
                <form id="company-edit-form" onSubmit={handleSaveCompany} className="space-y-4 text-xs text-slate-305 relative z-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-black font-extrabold mb-1 font-bold">اسم الشركة أو المؤسسة بالكامل:</label>
                      <input
                        type="text"
                        id="edit-company-name"
                        value={compName}
                        onChange={(e) => setCompName(e.target.value)}
                        className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2.5 text-black font-semibold focus:outline-none focus:border-gold shadow-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-black font-extrabold mb-1 font-bold">قطاع النشاط والصناعة:</label>
                      <input
                        type="text"
                        id="edit-company-sector"
                        value={compSector}
                        onChange={(e) => setCompSector(e.target.value)}
                        className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2.5 text-black font-semibold focus:outline-none focus:border-gold shadow-sm"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-black font-extrabold mb-1 font-bold">رقم السجل التجاري والترخيص الحكومي باليمن:</label>
                      <input
                        type="text"
                        id="edit-company-register"
                        value={compRegister}
                        onChange={(e) => setCompRegister(e.target.value)}
                        className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2.5 text-black font-semibold focus:outline-none focus:border-gold shadow-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-black font-extrabold mb-1 font-bold">المقر / المدينة اليمنية للشركة:</label>
                      <select
                        id="edit-company-city"
                        value={compCity}
                        onChange={(e) => setCompCity(e.target.value)}
                        className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2.5 text-black font-semibold focus:outline-none focus:border-gold shadow-sm"
                      >
                        {YEMENI_CITIES.filter(c => c !== 'الكل').map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-black font-extrabold mb-1 font-bold">نبذة تصف نشاط الشركة وخدماتها والمسؤولية الاجتماعية باليمن:</label>
                    <textarea
                      id="edit-company-desc"
                      rows={4}
                      value={compDesc}
                      onChange={(e) => setCompDesc(e.target.value)}
                      className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2.5 text-black font-semibold focus:outline-none focus:border-gold shadow-sm"
                      required
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      id="company-save-btn"
                      type="submit"
                      className="bg-gold text-black font-extrabold px-6 py-2.5 rounded-xl text-xs hover:bg-gold-hover transition-all cursor-pointer shadow-md"
                    >
                      تحديث وحفظ بيانات السجل التجاري
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-6 relative z-10" id="company-display-details">
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-5 rounded-2xl border-2 border-slate-200 shadow-sm">
                    <div>
                      <span className="text-xs text-black block font-extrabold mb-0.5">الاسم المسجل للمنشأة:</span>
                      <span className="text-base font-black text-black">{company.name}</span>
                    </div>
                    <div>
                      <span className="text-xs text-black block font-extrabold mb-0.5">رقم السجل التجاري اليمني المعتمد:</span>
                      <code className="text-xs text-[#D97706] font-bold block mt-0.5">{company.commercialRegister}</code>
                    </div>
                    <div className="mt-2 text-xs">
                      <span className="text-black block mb-0.5 font-extrabold">تصنيف النشاط:</span>
                      <span className="font-bold text-black">{company.sector}</span>
                    </div>
                    <div className="mt-2 text-xs">
                      <span className="text-black block mb-0.5 font-extrabold">المدينة / المقر:</span>
                      <span className="font-bold text-black">{company.city}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs text-black block mb-1 font-extrabold">وصف المنشأة وهويتها الأساسية:</span>
                    <p className="text-xs sm:text-sm text-black bg-slate-50 p-4 rounded-xl border-2 border-slate-250 font-medium leading-relaxed">
                      {company.description}
                    </p>
                  </div>

                  {/* Trust system validation widget block */}
                  <div 
                    id="company-verification-console-box"
                    className="bg-amber-50/60 border-2 border-amber-300 p-5 sm:p-6 rounded-2xl flex flex-col gap-4 relative overflow-hidden text-black shadow-sm"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none"></div>
                    <div className="relative z-10">
                      <h4 className="font-extrabold text-sm text-[#D97706] flex items-center gap-1.5 mb-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-600 animate-pulse" />
                        <span>طلب شارة التحقق ومصداقية الإعلانات بالذكاء الاصطناعي</span>
                      </h4>
                      <p className="text-xs text-black font-semibold leading-normal mb-4">
                        سيقوم نموذج الذكاء الاصطناعي بفحص دقة ترخيص المنشأة وسجلاتها بالتعاون مع النظم المحلية باليمن لتبيان موثوقيتها، لتظهر شارة "صاحب عمل موثق" الفضية بجانب إعلاناتكم مما يزيد ترشيح وقبول الكفاءات بنسبة %80.
                      </p>

                      {company.verificationStatus === 'VERIFIED' ? (
                        <div id="company-verified-success" className="bg-vgreen/10 border border-vgreen/20 text-vgreen text-xs p-4 rounded-xl font-bold flex items-center gap-2">
                          👍 تم فحص وتوثيق السجل وسلطات الترخيص للشركة بنجاح! شارة الثقة مفعلة الآن بجوار وظائف الشاغرة بموجب فحص Gemini.
                        </div>
                      ) : (
                        <button
                          id="trigger-company-verify-btn"
                          onClick={handleVerifyCompany}
                          disabled={verifyingCompany}
                          className="bg-gold hover:bg-gold-hover text-deepdark font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                        >
                          {verifyingCompany ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>جاري تدقيق التراخيص والنشاط...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>فحص وتفعيل شارة توثيق المؤسسة</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {company.verificationFeedback && (
                      <div id="company-feedback-report" className="mt-4 text-xs bg-slate-950 p-4 rounded-xl border border-borderdark text-slate-405 leading-relaxed whitespace-pre-line relative z-10 border-r-4 border-r-aqua shadow-inner">
                        <span className="font-bold text-slate-100 block mb-1.5 font-sans">⚖️ تقرير تدقيق السجل التجاري للمنشأة:</span>
                        {company.verificationFeedback}
                      </div>
                    )}
                  </div>

                </div>
              )}
            </div>

          </div>
        )}

        {/* EMPLOYER TAB-3: POST A JOB FORM */}
        {employerTab === 'post' && (
          <div className="flex flex-col gap-6 w-full" id="employer-post-layout">
            
            <div 
              id="employer-post-form-bento"
              className="bg-carddark border border-borderdark rounded-[32px] p-6 sm:p-8 relative overflow-hidden shadow-xl"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full blur-3xl pointer-events-none"></div>
              
              <h3 className="text-lg sm:text-xl font-bold text-slate-100 flex items-center gap-2 mb-2 relative z-10">
                <Plus className="text-gold w-6 h-6 animate-pulse" />
                <span>إشهار وإدراج إعلان توظيف جديد بالجمهورية اليمنية</span>
              </h3>
              <p className="text-xs text-slate-400 mb-6 leading-relaxed relative z-10">
                أدخل مواصفات الشاغر مهاريا وماديا، ليتولى المستشار الذكاء الاصطناعي مطابقتها الفورية وتمريرها لقاعدة مرشحينا.
              </p>

              <form id="employer-add-job-form" onSubmit={handlePostJob} className="space-y-4 text-xs text-slate-305 relative z-10 font-sans">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-slate-500 mb-1 font-bold text-black font-extrabold">المسمى الوظيفي المعلن ككفاءة:</label>
                    <input
                      type="text"
                      id="post-job-title"
                      placeholder="مثال: مطور ويب، محاسب فني رئيسي"
                      value={newJobTitle}
                      onChange={(e) => setNewJobTitle(e.target.value)}
                      className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2.5 text-black font-semibold focus:outline-none focus:border-gold shadow-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-505 mb-1 font-bold text-black font-extrabold">التصنيف والقطاع المهني للوظيفة:</label>
                    <select
                      id="post-job-category"
                      value={newJobCategory}
                      onChange={(e) => setNewJobCategory(e.target.value)}
                      className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2.5 text-black font-semibold focus:outline-none focus:border-gold shadow-sm"
                    >
                      {JOB_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-505 mb-1 font-bold text-black font-extrabold">اسم الشركة أو المنشأة الناشرة:</label>
                    <input
                      type="text"
                      value={company.name}
                      className="w-full bg-slate-100 border-2 border-slate-200 rounded-xl px-3 py-2.5 text-slate-500 cursor-not-allowed focus:outline-none font-semibold"
                      disabled
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-sans">
                  <div>
                    <label className="block text-slate-505 mb-1 font-bold text-black font-extrabold">المحافظة / المدينة اليمنية للعمل:</label>
                    <select
                      id="post-job-city"
                      value={newJobCity}
                      onChange={(e) => setNewJobCity(e.target.value)}
                      className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2.5 text-black font-semibold focus:outline-none focus:border-gold shadow-sm"
                    >
                      {YEMENI_CITIES.filter(c => c !== 'الكل').map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-505 mb-1 font-bold text-black font-extrabold">نمط وطبيعة المقاولة والدوام:</label>
                    <select
                      id="post-job-type"
                      value={newJobType}
                      onChange={(e) => setNewJobType(e.target.value as any)}
                      className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2.5 text-black font-semibold focus:outline-none focus:border-gold shadow-sm"
                    >
                      <option value="full-time">دوام كامل (Full-time)</option>
                      <option value="part-time">دوام جزئي (Part-time)</option>
                      <option value="remote">عمل عن بعد (Remote)</option>
                      <option value="contract">عقد مستقل (Contract)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-505 mb-1 font-bold text-black font-extrabold">المهارات الفنية الكلية المطلوبة (مفصولة بفاصلة):</label>
                  <input
                    type="text"
                    id="post-job-skills"
                    placeholder="مثال: Git, React, محاسبة ومراجعة مالية"
                    value={newJobSkills}
                    onChange={(e) => setNewJobSkills(e.target.value)}
                    className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2.5 text-black font-semibold focus:outline-none focus:border-gold shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-slate-505 mb-1 font-bold text-black font-extrabold">الوصف والتفاصيل الكلية للمسؤوليات:</label>
                  <textarea
                    id="post-job-desc"
                    rows={4}
                    placeholder="اكتب بأسلوب رسمي تطلعات المنصب والمسؤوليات اليومية المطلوبة..."
                    value={newJobDesc}
                    onChange={(e) => setNewJobDesc(e.target.value)}
                    className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2.5 text-black font-semibold focus:outline-none focus:border-gold shadow-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-505 mb-1 font-bold text-black font-extrabold">شروط وتراخيص المتقدم الفنية والأكاديمية:</label>
                  <textarea
                    id="post-job-reqs"
                    rows={3}
                    placeholder="الحصول على دبلوم تجاري، خبرة سنة في البرمجيات..."
                    value={newJobReqs}
                    onChange={(e) => setNewJobReqs(e.target.value)}
                    className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2.5 text-black font-semibold focus:outline-none focus:border-gold shadow-sm"
                  />
                </div>

                <div className="pt-2">
                  <button
                    id="publish-job-btn"
                    type="submit"
                    className="bg-gold hover:bg-gold-hover text-black font-black px-8 py-3.5 rounded-xl text-xs sm:text-sm transition-all cursor-pointer shadow-lg shadow-gold/15"
                  >
                    إشهار ونشر إعلان الوظيفة فوراً
                  </button>
                </div>

              </form>
            </div>

          </div>
        )}

      </div>

      {/* Confirmation Dialog for Job Deletion / Withdrawal */}
      {jobToDelete && (
        <div id="delete-job-confirmation-modal" className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn" dir="rtl">
          <div className="bg-carddark border border-borderdark rounded-[32px] max-w-md w-full p-6 sm:p-8 relative overflow-hidden shadow-2xl space-y-6">
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-3xl pointer-events-none"></div>
            
            <button
              onClick={() => setJobToDelete(null)}
              className="absolute top-5 left-5 text-slate-400 hover:text-slate-100 p-1.5 hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-rose-500/10 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-2 border border-rose-500/20">
                <AlertTriangle className="w-6 h-6 animate-pulse text-rose-500" />
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-100">تأكيد سحب وإلغاء إعلان الوظيفة</h3>
              <p className="text-xs text-slate-400 leading-relaxed">يرجى تأكيد قرارك بتعليق أو إزالة هذا الإعلان لتجنب الأخطاء غير المقصودة 🚫</p>
            </div>

            <div className="bg-deepdark/40 border border-borderdark p-4 rounded-2xl space-y-3 font-sans text-right font-medium">
              <div>
                <span className="text-[10px] text-slate-450 block font-bold mb-0.5">مسمى الوظيفة المطلوب إزالتها:</span>
                <span className="text-sm font-extrabold text-slate-200">{jobToDelete.title}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-450 block font-bold mb-0.5">مقر العمل والمحافظة:</span>
                <span className="text-xs text-slate-300 font-bold">{jobToDelete.city}، اليمن 🇾🇪</span>
              </div>
              <div className="border-t border-borderdark/60 pt-2 text-[11px] text-rose-400 leading-relaxed">
                ⚠️ <strong>تنبيه الأمان المهني للناشر:</strong> عند إتمام السحب، سيتم إغلاق التقديم وتعطيل رابط المشاركة العام فوراً، ولن يستطيع الباحث كشف الفجوات المهارية أو إجراء المطابقة الذاتية للذكاء الاصطناعي مع هذا الشاغر مجدداً.
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={handleConfirmDeleteJob}
                className="flex-1 bg-rose-600 hover:bg-rose-500 text-white font-black py-3 px-4 rounded-xl text-center text-xs transition-all cursor-pointer shadow-lg shadow-rose-600/10 hover:shadow-rose-500/25 shrink-0"
              >
                نعم، سحب وإلغاء الإعلان 🗑️
              </button>
              
              <button
                type="button"
                onClick={() => setJobToDelete(null)}
                className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-300 font-extrabold py-3 px-4 rounded-xl text-center text-xs transition-all cursor-pointer border border-slate-700/80"
              >
                تراجع وإبقاء الإعلان نشطاً 👍
              </button>
            </div>
            
          </div>
        </div>
      )}

    </div>
  );
}
