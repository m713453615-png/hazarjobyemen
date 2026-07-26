export interface Certificate {
  id: string;
  title: string;          // اسم الشهادة
  issuer: string;         // الجهة المانحة (مثال: جامعة صنعاء)
  year: string;           // سنة التخرج أو الحصول عليها
  grade?: string;         // التقدير أو النسبة إن وجد
  status: 'PENDING' | 'VERIFIED' | 'NEEDS_CHECK' | 'REJECTED'; // حالة التحقق
  verificationFeedback?: string; // تقرير التحقق بالذكاء الاصطناعي
  isConfirmed?: boolean;  // هل تم تأكيد إضافتها للسيرة الذاتية
}

export interface CandidateProfile {
  name: string;
  title: string;          // المسمى الوظيفي
  city: string;           // المدينة اليمنية (صنعاء، عدن، تعز، إلخ)
  phone: string;          // رقم الهاتف
  email: string;
  bio: string;            // نبذة تعريفية
  skills: string[];       // قائمة المهارات
  experience: string;     // الخبرات المهنية السابقة
  certificates: Certificate[];
}

export interface Job {
  id: string;
  title: string;          // مسمى الوظيفة
  companyName: string;    // اسم الشركة
  city: string;           // المدينة اليمنية
  type: 'full-time' | 'part-time' | 'remote' | 'contract'; // نوع الدوام
  salaryRange: string;    // نطاق الراتب المتوقع (ريال يمني أو دولار)
  skillsRequired: string[]; // المهارات المطلوبة
  description: string;    // الوصف الوظيفي
  requirements: string;   // الشروط والمتطلبات
  isCompanyVerified: boolean; // هل الشركة موثقة
  category?: string;      // تصنيف الوظيفة (تقنية ومعلومات، محاسبة، إدارية، طبية...)
}

export interface CompanyInfo {
  name: string;          // اسم الشركة
  sector: string;        // القطاع (تقني، تجاري، تعليمي، طبي، إلخ)
  commercialRegister: string; // رقم السجل التجاري أو الترخيص اليمني
  city: string;          // المقر الرئيسي
  description: string;   // نبذة عن الشركة
  verificationStatus: 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'NEEDS_CHECK' | 'REJECTED';
  verificationFeedback?: string; // تقرير التحقق بالذكاء الاصطناعي الخاص بالشركة
}

export interface AIMatchResult {
  matchPercentage: number;  // نسبة المطابقة
  strengths: string[];      // نقاط القوة المتطابقة باللغة العربية
  gaps: string[];           // الفجوات المهارية أو الشروط غير المتوفرة
  recommendation: string;   // توصيات للباحث عن العمل أو صاحب العمل
  overallVerdict: string;   // التقرير النهائي باللغة العربية الفصحى
}

export interface AIVerifyResult {
  status: 'VERIFIED' | 'NEEDS_CHECK' | 'REJECTED';
  credibilityScore: number; // درجة المصداقية من 100
  analysis: string;         // التحليل التفصيلي للوثيقة أو بيانات السجل التجاري باللغة العربية
  redFlags: string[];       // أي مؤشرات مقلقة أو غير متسقة
  trustFactors: string[];   // عوامل تعزيز الثقة والموثوقية المكتشفة
}
