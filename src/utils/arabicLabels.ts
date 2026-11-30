import type {
  CertificateStatus,
  ContentType,
  CostType,
  Course,
  CourseLevel,
  DeliveryMode,
  VerificationStatus,
} from '../types/course.ts';

/**
 * تطبيع النص العربي للبحث العملي:
 * توحيد أشكال الألف، التاء المربوطة، الألف المقصورة، وإزالة التشكيل والتطويل.
 */
export function normalizeArabicText(input: string): string {
  if (!input) return '';
  return input
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // إزالة التشكيل والتطويل
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getCostLabel(course: Pick<Course, 'cost_type' | 'price' | 'currency'>): string {
  switch (course.cost_type) {
    case 'free':
      return 'مجانية';
    case 'audit_free_paid_cert':
      if (course.price !== null && course.currency) {
        return `مجانية للتعلم · شهادة مدفوعة (${course.price} ${course.currency})`;
      }
      return 'مجانية للتعلم · دفع اختياري للشهادة';
    case 'paid':
      if (course.price !== null && course.currency) {
        return `مدفوعة (${course.price} ${course.currency})`;
      }
      return 'مدفوعة (السعر لدى المنصة)';
    case 'unspecified':
    default:
      return 'غير محدد';
  }
}

export function getCostShortLabel(costType: CostType): string {
  switch (costType) {
    case 'free':
      return 'مجانية';
    case 'audit_free_paid_cert':
      return 'مجانية (شهادة مدفوعة)';
    case 'paid':
      return 'مدفوعة';
    case 'unspecified':
    default:
      return 'التكلفة غير محددة';
  }
}

export function getCertificateLabel(status: CertificateStatus): string {
  switch (status) {
    case 'available':
      return 'شهادة متاحة';
    case 'unavailable':
      return 'دون شهادة';
    case 'unspecified':
    default:
      return 'الشهادة غير محددة';
  }
}

export function getLevelLabel(level: CourseLevel): string {
  switch (level) {
    case 'beginner':
      return 'مبتدئ';
    case 'intermediate':
      return 'متوسط';
    case 'advanced':
      return 'متقدم';
    case 'unspecified':
    default:
      return 'غير محدد';
  }
}

export function getContentTypeLabel(type: ContentType): string {
  switch (type) {
    case 'course':
      return 'دورة تدريبية';
    case 'track':
      return 'مسار تدريبي';
    case 'program':
      return 'برنامج متكامل';
    case 'professional_certificate':
      return 'شهادة مهنية';
    case 'unspecified':
    default:
      return 'غير محدد';
  }
}

export function getDeliveryModeLabel(mode: DeliveryMode): string {
  switch (mode) {
    case 'self_paced':
      return 'تعلّم ذاتي مرن';
    case 'scheduled':
      return 'تعلّم مجدول بمواعيد';
    case 'hybrid':
      return 'تعلّم مدمج';
    case 'unspecified':
    default:
      return 'غير محدد';
  }
}

export function getVerificationLabel(status: VerificationStatus): {
  label: string;
  description: string;
  tone: 'emerald' | 'teal' | 'amber' | 'crimson';
} {
  switch (status) {
    case 'verified_from_source':
      return {
        label: 'بيانات موثقة من المصدر',
        description: 'تمت مطابقة الحقول الأساسية مع الصفحة الرسمية للمنصة.',
        tone: 'emerald',
      };
    case 'recently_verified':
      return {
        label: 'تم التحقق منها مؤخرًا',
        description: 'تم فحص الرابط والمعلومات العامة مؤخرًا ضمن المراجعة الدورية.',
        tone: 'teal',
      };
    case 'needs_review':
      return {
        label: 'بحاجة إلى مراجعة',
        description: 'بعض التفاصيل قديمة أو ناقصة وتتطلب تحققًا من صفحة المنصة الأصلية.',
        tone: 'crimson',
      };
    case 'demo':
    default:
      return {
        label: 'بيانات تجريبية',
        description: 'سجل تجريبي لأغراض العرض واختبار البحث والفلاتر؛ راجع المنصة الأصلية للبيانات الحية.',
        tone: 'amber',
      };
  }
}

export function formatDurationDisplay(course: Pick<Course, 'duration_hours' | 'duration_text' | 'is_duration_estimated'>): string {
  if (!course.duration_text && course.duration_hours === null) {
    return 'غير محددة';
  }
  const base = course.duration_text || `${course.duration_hours} ساعة`;
  if (base === 'غير محدد' || base === 'غير محددة') {
    return 'غير محددة';
  }
  return course.is_duration_estimated ? `${base} (تقديرية)` : base;
}

export function formatArabicDate(isoDate: string | null): string {
  if (!isoDate) return 'غير محدد';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'غير محدد';
  return new Intl.DateTimeFormat('ar-IQ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(parsed);
}

/**
 * التحقق من أمان الروابط الخارجية قبل استخدامها في الواجهة (حظر javascript: وdata:).
 */
export function safeExternalUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

