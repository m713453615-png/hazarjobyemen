import React from 'react';
import HazarLogo from './HazarLogo';
import { 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Award, 
  MapPin, 
  Briefcase, 
  Building2, 
  BadgeCheck, 
  Star, 
  CheckCircle2, 
  Cpu,
  BookmarkCheck,
  TrendingUp
} from 'lucide-react';

interface SplashViewProps {
  setCurrentRole: (role: 'SEEKER' | 'EMPLOYER' | null) => void;
  setIsSplash: (isSplash: boolean) => void;
  setActiveTab: (tab: 'jobs' | 'profile' | 'verify') => void;
  setEmployerTab: (tab: 'dashboard' | 'company' | 'post') => void;
}

export default function SplashView({
  setCurrentRole,
  setIsSplash,
  setActiveTab,
  setEmployerTab,
}: SplashViewProps) {
  return (
    <div className="flex-1 flex flex-col gap-8 w-full py-2" id="splash-layout-container">
      
      {/* 1. Large Top Hero Banner (Full Width) */}
      <div 
        id="bento-hero-banner"
        className="w-full bg-gradient-to-br from-carddark via-deepdark to-aqua/10 border border-aqua/20 rounded-[36px] p-8 sm:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between shadow-2xl gap-8"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-vgreen/10 rounded-full blur-[140px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-aqua/10 rounded-full blur-[120px] pointer-events-none"></div>
        
        <div className="relative z-10 space-y-6 max-w-2xl text-center md:text-right flex flex-col items-center md:items-start">
          <div className="flex flex-wrap justify-center md:justify-start items-center gap-2" id="ai-matching-tag">
            <span className="bg-vgreen text-black text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest animate-pulse flex items-center gap-1.5 shadow">
              <Sparkles className="w-3.5 h-3.5" />
              مطور بالذكاء الاصطناعي 2026
            </span>
            <span className="text-gray-450 text-xs font-bold font-sans bg-slate-100 border border-borderdark px-3 py-1 rounded-full">
              نظام مطابقة الكفاءات والتحقق المعتمد في اليمن 🇾🇪
            </span>
          </div>
          
          <h2 className="text-4xl sm:text-5xl font-black leading-tight text-slate-100" id="hero-title">
            تم العثور على فرص ذكية تلاءم <br />
            <span className="bg-gradient-to-r from-gold via-[#10b981] to-sky-455 bg-clip-text text-transparent">كفاءاتك المهنية بدقة متناهية</span>
          </h2>
          
          <p className="text-slate-900 text-sm sm:text-base leading-relaxed font-bold" id="hero-desc">
            المنصة اليمنية الذكية الأولى لربط الكوادر الوطنية وأصحاب الكفاءات بفرص العمل الحقيقية في كافة المحافظات اليمنية، مع توثيق السجلات الأكاديمية والخبرات المهنية بالذكاء الاصطناعي بدعم مباشر من Gemini.
          </p>
 
          <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4 pt-2 w-full" id="hero-actions">
            {/* Pulsing main Seeker Action Button */}
            <button 
              id="choose-seeker-btn"
              onClick={() => {
                setCurrentRole('SEEKER');
                setIsSplash(false);
                setActiveTab('jobs');
              }}
              className="bg-gold text-black hover:bg-gold-hover px-8 py-4 rounded-2xl font-black text-sm transition-all animate-btn-pulse flex items-center justify-center gap-2 cursor-pointer shadow-2xl shadow-gold/30 hover:scale-[1.03] scale-100 active:scale-95 duration-200 w-full sm:w-auto"
            >
              <span>ابحث عن وظيفة (باحث)</span>
              <ArrowRight className="w-5 h-5 rotate-180" />
            </button>
            
            <button 
              id="choose-employer-btn"
              onClick={() => {
                setCurrentRole('EMPLOYER');
                setIsSplash(false);
                setEmployerTab('dashboard');
              }}
              className="bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-700 text-white hover:from-emerald-400 hover:via-teal-500 hover:to-cyan-600 px-8 py-4 rounded-2xl font-black text-sm transition-all duration-200 cursor-pointer w-full sm:w-auto text-center shadow-2xl shadow-emerald-500/20 hover:scale-[1.03] scale-100 active:scale-95 duration-200 flex items-center justify-center gap-2 border border-emerald-400/30"
            >
              <span>أنا صاحب عمل / جهة توظيف 💼</span>
            </button>
          </div>
        </div>

        {/* Real Dynamic Brand Logo as requested */}
        <div id="hero-brand-logo-container" className="relative z-10 flex items-center justify-center transform hover:rotate-1 hover:scale-105 duration-300">
          <HazarLogo variant="large" />
        </div>
      </div>

      {/* 2. Core Grid: Trust, Centered AI Skills Report, and Certificates Center */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch" id="core-bento-section">
        
        {/* Right Card: +1,200 Registered Companies (Proof of Trust) */}
        <div 
          id="bento-stats-registered"
          className="col-span-1 md:col-span-4 bg-gradient-to-b from-carddark to-deepdark border-2 border-slate-800/80 rounded-[32px] p-6 sm:p-8 flex flex-col justify-between hover:border-gold/40 transition-all duration-300 shadow-xl relative overflow-hidden"
        >
          {/* Subtle Decorative Elements */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 rounded-full blur-2xl pointer-events-none"></div>
          
          <div className="space-y-4 relative z-10 text-right">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 bg-gold/10 text-gold rounded-2xl flex items-center justify-center border border-gold/20 shadow-inner">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="text-[10px] text-gold font-bold bg-gold/10 px-3 py-1 rounded-full border border-gold/20">
                شراكة وطنية موثقة 🇾🇪
              </span>
            </div>
            
            <div className="space-y-1.5 pt-2">
              <span className="text-xs text-slate-400 font-bold block">مظلة التوظيف الآمنة بالمنصة:</span>
              <h3 className="text-4xl sm:text-5xl font-black text-gold tracking-tight drop-shadow">
                +1,200 شركة
              </h3>
              <p className="text-white font-bold text-sm sm:text-base pt-1">
                شركة ومؤسسة يمنية فاعلة وموثقة
              </p>
              <p className="text-xs text-slate-300 leading-relaxed font-sans mt-1">
                توظف الكوادر والكفاءات المعتمدة مباشرة عبر المنصة. تضم شبكتنا كبريات المجموعات التجارية والمصرفية والمنظمات التنموية العاملة بالجمهورية لضمان حصولك على فرصتك بكل أمان ومصداقية.
              </p>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-borderdark/60 relative z-10 space-y-4">
            <p className="text-[10px] text-slate-450 font-bold text-right flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-vgreen rounded-full animate-ping"></span>
              أبرز شركاء التوظيف والجهات المعتمدة النشطة:
            </p>
            <div className="flex flex-wrap items-center gap-2.5 justify-end">
              <span className="text-[10px] bg-slate-850 border border-borderdark text-slate-200 px-2.5 py-1.5 rounded-xl font-bold font-sans">مجموعة هائل سعيد أنعم</span>
              <span className="text-[10px] bg-slate-850 border border-borderdark text-slate-200 px-2.5 py-1.5 rounded-xl font-bold font-sans">بنك التضامن الإسلامي</span>
              <span className="text-[10px] bg-slate-850 border border-borderdark text-slate-200 px-2.5 py-1.5 rounded-xl font-bold font-sans">مؤسسة يمن موبايل</span>
              <span className="text-[10px] bg-slate-850 border border-borderdark text-slate-200 px-2.5 py-1.5 rounded-xl font-bold font-sans">تليمن للاتصالات</span>
              <span className="text-[10px] bg-slate-850 border border-borderdark text-slate-200 px-2.5 py-1.5 rounded-xl font-bold font-sans">+ 1,200 جهة</span>
            </div>
          </div>
        </div>

        {/* Center Card: AI Skills Report (Prominent, Centered, and Highly Distinctive) */}
        <div 
          id="bento-skills-report-cta"
          onClick={() => {
            setCurrentRole('SEEKER');
            setIsSplash(false);
            setActiveTab('jobs');
          }}
          className="col-span-1 md:col-span-4 bg-gradient-to-b from-[#0e171f] via-carddark to-[#032e2c] border-2 border-vgreen rounded-[32px] p-7 sm:p-8 flex flex-col justify-between text-right cursor-pointer shadow-2xl hover:scale-[1.03] duration-300 relative overflow-hidden group hover:shadow-vgreen/10"
        >
          {/* Pulsing light rings and glows to draw eye focus to center of page */}
          <div className="absolute -top-12 -left-12 w-40 h-40 bg-vgreen/20 rounded-full blur-3xl pointer-events-none group-hover:bg-vgreen/35 transition-all"></div>
          <div className="absolute -bottom-12 -right-12 w-42 h-42 bg-aqua/20 rounded-full blur-3xl pointer-events-none group-hover:bg-aqua/30 transition-all"></div>
          
          <div className="space-y-4 relative z-10 w-full">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-vgreen/15 text-vgreen rounded-2xl flex items-center justify-center border-2 border-vgreen/45 shadow-inner animate-pulse">
                <Cpu className="w-6 h-6 text-vgreen" />
              </div>
              <span className="text-[10px] text-vgreen font-black bg-vgreen/10 border border-vgreen/30 px-3 py-1 rounded-full animate-bounce flex items-center gap-1">
                <Star className="w-3 h-3 fill-vgreen" />
                موصى به للباحثين 🛡️
              </span>
            </div>
            
            <div className="space-y-2 pt-2">
              <span className="text-xs text-vgreen font-black tracking-widest block uppercase">AI Skills Report</span>
              <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                تقرير مهارات <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-vgreen to-aqua">الذكاء الاصطناعي الفوري</span>
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                نظام التقييم والمطابقة الفوري من Hazar.Job يقوم بقراءة ومسح مؤهلاتك وتلقينها للذكاء الاصطناعي لمقارنتها مباشرة مع احتياجات ومتطلبات كبرى الشركات في اليمن، وإصدار شهادة تقييم توضح لك:
              </p>
            </div>

            {/* List of analyzed factors inside the centered prominent card */}
            <ul className="space-y-2 text-xs text-slate-200 font-sans pt-1">
              <li className="flex items-center gap-2 justify-end">
                <span>قياس دقة التوافق مع متطلبات السوق المهني</span>
                <CheckCircle2 className="w-4 h-4 text-vgreen flex-shrink-0" />
              </li>
              <li className="flex items-center gap-2 justify-end">
                <span>كشف الفجوات المهنية والمهارات المطلوبة للتنمية</span>
                <CheckCircle2 className="w-4 h-4 text-vgreen flex-shrink-0" />
              </li>
              <li className="flex items-center gap-2 justify-end">
                <span>المفاضلة الجغرافية الذاتية وحساب المسافات بالمحافظات</span>
                <CheckCircle2 className="w-4 h-4 text-vgreen flex-shrink-0" />
              </li>
            </ul>
          </div>

          <div className="mt-8 relative z-10 flex items-center justify-between gap-4 bg-deepdark/80 p-3.5 rounded-2xl border border-vgreen/30 group-hover:border-vgreen/60 transition-all">
            <span className="text-xs font-black text-vgreen">افحص وطابق مهاراتك الآن ⚡</span>
            <div className="w-9 h-9 bg-vgreen rounded-full flex items-center justify-center text-black flex-shrink-0 shadow-lg group-hover:scale-110 duration-200">
              <ArrowRight className="w-4 h-4 rotate-180" />
            </div>
          </div>
        </div>

        {/* Left Card: Digital Certification Center */}
        <div 
          id="bento-certificates-center"
          className="col-span-1 md:col-span-4 bg-carddark border border-borderdark rounded-[32px] p-6 flex flex-col justify-between overflow-hidden relative shadow-xl hover:border-gold/30 transition-all min-h-[190px] text-right"
        >
          <div className="absolute left-0 top-0 p-4 opacity-5 pointer-events-none">
            <Award className="w-28 h-28 text-slate-400" />
          </div>
          
          <div className="relative z-10 space-y-3">
            <div className="w-10 h-10 bg-aqua/10 text-aqua rounded-2xl flex items-center justify-center border border-aqua/20 shadow-inner">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">مركز الشهادات الرقمية</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              ارفع شهاداتك وصكوكك الأكاديمية الصادرة من جامعات أو معاهد يمنية لتمريرها عبر فحص الموثوقية بالذكاء الاصطناعي، لتعتمدها المنصة وترتقي بنسبة قبول طلب توظيفك لـ %40 كمرشح موثوق للشركات.
            </p>
          </div>
          
          <div className="mt-4 pt-4 border-t border-borderdark/60">
            <button
              onClick={() => {
                setCurrentRole('SEEKER');
                setIsSplash(false);
                setActiveTab('verify');
              }}
              className="relative z-10 w-full bg-deepdark/60 hover:bg-deepdark/90 p-3.5 border border-dashed border-gray-700 hover:border-gold/60 rounded-2xl text-center cursor-pointer transition-all text-gold text-xs font-bold"
            >
              + تصفح وتفعيل شارة الكفاءات الرقمية
            </button>
          </div>
        </div>

      </div>

      {/* 3. Bottom Grid: Live jobs previews & Trust index metrics */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch" id="bottom-bento-section">
        
        {/* Verification Indicator & Credibility index */}
        <div 
          id="bento-trust-indicator"
          className="col-span-1 md:col-span-4 bg-carddark border border-borderdark rounded-[32px] p-6 flex flex-col justify-between hover:border-vgreen/40 transition-all shadow-xl relative overflow-hidden text-right"
        >
          <div className="flex justify-between items-start">
            <div className="w-12 h-12 bg-deepdark rounded-2xl flex items-center justify-center text-vgreen shadow-inner border border-borderdark">
              <ShieldCheck className="w-6 h-6 animate-pulse" />
            </div>
            <span className="text-vgreen text-xs font-bold bg-vgreen/10 px-3 py-1 rounded-full border border-vgreen/20">%100 موثق</span>
          </div>
          
          <div className="mt-6">
            <p className="text-gray-400 text-xs mb-1">نظام التحقق الذاتي المهني</p>
            <h3 className="text-xl font-bold text-slate-100">تحقق ومصداقية الكفاءة</h3>
            <div className="mt-3.5 h-2 bg-deepdark rounded-full overflow-hidden">
              <div className="w-[92%] h-full bg-gradient-to-l from-vgreen via-aqua to-gold"></div>
            </div>
            <p className="text-gray-500 text-[10px] mt-2">توثيق فوري للشهادات والسجلات اليمنية بالذكاء الاصطناعي لرفع الثقة وتقليص الاحتيال.</p>
          </div>
        </div>

        {/* Proposed job previews feed (Saves user content and allows direct engagement) */}
        <div 
          id="bento-job-previews"
          className="col-span-1 md:col-span-8 bg-carddark border border-borderdark rounded-[32px] p-6 flex flex-col hover:border-gold/30 transition-all shadow-xl text-right"
        >
          <div className="flex justify-between items-center mb-5">
            <span className="text-xs bg-gold/10 text-gold border border-gold/20 px-3 py-1 rounded-full font-bold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              فرص نشطة اليوم
            </span>
            <h3 className="text-sm font-bold flex items-center gap-2 text-slate-200">
              <span className="w-2.5 h-2.5 rounded-full bg-gold"></span>فرص عمل رائجة موثقة بالمنصة
            </h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
            <div className="p-4 bg-deepdark/40 rounded-2xl border border-borderdark/65 hover:border-vgreen/35 transition-all flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-1.5">
                  <span className="text-[9px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">دوام كامل</span>
                  <span className="text-[10px] text-gold font-bold">%95 تطابق مالي</span>
                </div>
                <h4 className="font-bold text-sm text-slate-200">مطور تطبيقات ويب</h4>
                <p className="text-xs text-gray-450 mt-1">مجموعة هائل سعيد أنعم - صنعاء</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-850 flex items-center justify-between text-[10px]">
                <span className="text-slate-400">صنعاء، اليمن</span>
                <span className="text-vgreen font-bold">بواسطة فحص Gemini ✔️</span>
              </div>
            </div>

            <div className="p-4 bg-deepdark/40 rounded-2xl border border-borderdark/65 hover:border-vgreen/35 transition-all flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-1.5">
                  <span className="text-[9px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">دوام كامل</span>
                  <span className="text-[10px] text-gold font-bold">%91 تطابق مالي</span>
                </div>
                <h4 className="font-bold text-sm text-slate-200">محاسب تكاليف وميزانية</h4>
                <p className="text-xs text-gray-450 mt-1">بنك التضامن الإسلامي - عدن</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-850 flex items-center justify-between text-[10px]">
                <span className="text-slate-400">عدن، اليمن</span>
                <span className="text-vgreen font-bold">بواسطة فحص Gemini ✔️</span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
