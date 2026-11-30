import { resolveCourseCover } from '../data/courseCovers.ts';
import type {
  CostType,
  Course,
  CourseLevel,
  GroundingSource,
  LiveCourseSearchQuery,
  LiveCourseSearchResponse,
} from '../types/course.ts';
import {
  getCostShortLabel,
  getLevelLabel,
  normalizeArabicText,
  safeExternalUrl,
} from '../utils/arabicLabels.ts';
import { getUnifiedCatalog } from './courseDatabase.ts';

const BILINGUAL_EXPANSIONS: Array<{ triggers: string[]; expansions: string[] }> = [
  {
    triggers: ['بايثون', 'python', 'جانغو', 'فلاسك'],
    expansions: ['python', 'بايثون', 'django', 'flask', 'pandas'],
  },
  {
    triggers: ['جافا', 'java', 'سبرينغ'],
    expansions: ['java', 'جافا', 'spring', 'jvm', 'object oriented'],
  },
  {
    triggers: ['جافاسكريبت', 'javascript', 'تايب سكريبت', 'typescript', 'نود', 'node', 'nodejs', 'رياكت', 'react', 'next'],
    expansions: ['javascript', 'typescript', 'react', 'node', 'nodejs', 'express', 'next', 'جافاسكريبت', 'رياكت'],
  },
  {
    triggers: ['سي شارب', 'c#', 'dotnet', '.net', 'دوت نت'],
    expansions: ['c#', 'dotnet', '.net', 'asp.net', 'سي شارب'],
  },
  {
    triggers: ['c++', 'سي بلس', 'cpp'],
    expansions: ['c++', 'cpp', 'algorithms', 'هياكل البيانات'],
  },
  {
    triggers: ['php', 'بي اتش بي', 'لارافيل', 'laravel', 'ووردبريس', 'wordpress'],
    expansions: ['php', 'laravel', 'wordpress', 'لارافيل', 'ووردبريس'],
  },
  {
    triggers: ['ذكاء اصطناعي', 'الذكاء الاصطناعي', 'تعلم الاله', 'تعلم عميق', 'chatgpt', 'openai', 'llm', 'machine learning', 'artificial intelligence', 'generative', 'prompt'],
    expansions: [
      'artificial intelligence',
      'machine learning',
      'generative ai',
      'deep learning',
      'chatgpt',
      'prompt',
      'llm',
      'الذكاء الاصطناعي',
      'تعلم الآلة',
      'الشبكات العصبية',
    ],
  },
  {
    triggers: ['تحليل البيانات', 'علم البيانات', 'بيانات', 'data', 'analytics', 'power bi', 'tableau', 'sql', 'إكسل', 'اكسل'],
    expansions: [
      'data analysis',
      'data analytics',
      'data science',
      'power bi',
      'tableau',
      'sql',
      'excel',
      'تحليل البيانات',
      'علم البيانات',
    ],
  },
  {
    triggers: ['برمجه', 'مطور', 'programming', 'software', 'coding', 'developer'],
    expansions: ['programming', 'software development', 'coding', 'developer', 'برمجة', 'تطوير البرمجيات'],
  },
  {
    triggers: ['ويب', 'مواقع', 'web', 'frontend', 'backend', 'html', 'css'],
    expansions: ['web development', 'html', 'css', 'frontend', 'backend', 'تطوير الويب'],
  },
  {
    triggers: ['فلاتر', 'flutter', 'تطبيقات', 'موبايل', 'mobile', 'android', 'ios', 'react native', 'كوتلن', 'kotlin', 'swift'],
    expansions: ['flutter', 'dart', 'react native', 'mobile', 'android', 'ios', 'kotlin', 'swift', 'تطوير التطبيقات'],
  },
  {
    triggers: ['تطوير الالعاب', 'العاب', 'game', 'gaming', 'unity', 'unreal'],
    expansions: ['game development', 'unity', 'unreal', '3d', 'تطوير الألعاب'],
  },
  {
    triggers: ['امن سيبراني', 'الامن السيبراني', 'cybersecurity', 'security', 'شبكات', 'network', 'ethical', 'hacking', 'iso 27001'],
    expansions: ['cybersecurity', 'security', 'network security', 'information security', 'defender', 'sentinel', 'الأمن السيبراني', 'أمن المعلومات', 'الشبكات'],
  },
  {
    triggers: ['سحابه', 'سحابي', 'cloud', 'azure', 'aws', 'google cloud', 'devops', 'kubernetes', 'docker'],
    expansions: ['cloud', 'azure', 'aws', 'google cloud', 'devops', 'kubernetes', 'docker', 'الحوسبة السحابية'],
  },
  {
    triggers: ['اداره المشاريع', 'مشاريع', 'project management', 'pmp', 'agile', 'scrum'],
    expansions: ['project management', 'agile', 'scrum', 'pmp', 'إدارة المشاريع', 'أجايل'],
  },
  {
    triggers: ['موارد بشريه', 'الموارد البشريه', 'hr', 'human resources', 'توظيف'],
    expansions: ['human resources', 'hr', 'recruitment', 'talent', 'الموارد البشرية'],
  },
  {
    triggers: ['تجاره الكترونيه', 'التجاره الالكترونيه', 'ecommerce', 'e-commerce', 'shopify', 'متجر'],
    expansions: ['ecommerce', 'e-commerce', 'shopify', 'online store', 'التجارة الإلكترونية'],
  },
  {
    triggers: ['اداره', 'اعمال', 'سلاسل الامداد', 'business', 'management', 'supply chain', 'leadership'],
    expansions: ['business', 'management', 'leadership', 'supply chain', 'operations', 'إدارة الأعمال', 'القيادة', 'سلاسل الإمداد'],
  },
  {
    triggers: ['فوتوشوب', 'photoshop', 'اليستريتور', 'illustrator', 'بريمير', 'premiere', 'مونتاج', 'فيديو', 'افتر افكت', 'after effects', 'adobe', 'جرافيك', 'graphic'],
    expansions: ['photoshop', 'illustrator', 'premiere', 'after effects', 'graphic design', 'video editing', 'adobe', 'فوتوشوب', 'تصميم جرافيكي', 'مونتاج'],
  },
  {
    triggers: ['تصميم', 'تجربه المستخدم', 'ux', 'ui', 'figma', 'design'],
    expansions: ['ux', 'ui', 'user experience', 'design', 'figma', 'تصميم', 'تجربة المستخدم'],
  },
  {
    triggers: ['تسويق', 'رقمي', 'marketing', 'seo', 'digital marketing', 'social media', 'ads'],
    expansions: ['marketing', 'digital marketing', 'seo', 'social media', 'analytics', 'التسويق الرقمي', 'تحسين محركات البحث'],
  },
  {
    triggers: ['محاسبه', 'ماليه', 'اكسل', 'excel', 'accounting', 'finance', 'financial'],
    expansions: ['accounting', 'finance', 'financial', 'excel', 'المحاسبة', 'المالية'],
  },
  {
    triggers: ['انجليزي', 'انجليزيه', 'اللغه الانجليزيه', 'لغات', 'english', 'ielts', 'toefl'],
    expansions: ['english', 'ielts', 'toefl', 'communication', 'الإنجليزية'],
  },
  {
    triggers: ['هندسه', 'طاقه', 'كهرباء', 'ميكانيكا', 'autocad', 'اوتوكاد', 'engineering', 'energy', 'solar', 'cad'],
    expansions: ['engineering', 'energy', 'renewable', 'electrical', 'mechanical', 'autocad', 'cad', 'الهندسة', 'الطاقة'],
  },
  {
    triggers: ['طب', 'الطب', 'صحه', 'تمريض', 'طبي', 'medical', 'medicine', 'healthcare', 'nursing', 'public health'],
    expansions: ['medicine', 'medical', 'healthcare', 'public health', 'nursing', 'anatomy', 'الطب', 'الصحة'],
  },
];

const STOP_WORDS = new Set([
  'في',
  'من',
  'على',
  'عن',
  'مع',
  'الي',
  'الى',
  'او',
  'و',
  'دوره',
  'دورات',
  'مساق',
  'مساقات',
  'كورس',
  'كورسات',
  'تعلم',
  'لتعلم',
  'التعلم',
  'تعليم',
  'شرح',
  'مقدمه',
  'اساسيات',
  'احتراف',
  'بلغه',
  'لغه',
  'للمبتديين',
  'مبتديين',
  'للمبتدئين',
  'للمتقدمين',
  'متقدمين',
  'للمتوسطين',
  'بالعربي',
  'بالعربيه',
  'عربي',
  'عربيه',
  'مجاني',
  'مجانيه',
  'مجانا',
  'اونلاين',
  'بشهاده',
  'شهاده',
  'معتمده',
  'كامله',
  'شامل',
  'شامله',
  'الصفر',
  'صفر',
  'course',
  'courses',
  'learn',
  'training',
  'tutorial',
  'basics',
  'introduction',
  'intro',
  'beginner',
  'beginners',
  'complete',
  'free',
  'online',
  'how',
  'to',
  'for',
  'and',
  'the',
  'with',
  'in',
]);

const CATALOG_TTL_MS = 6 * 60 * 60 * 1000;
const MAX_CACHED_LIVE_COURSES = 400;

interface LiveCatalogState {
  loadedAt: number;
  courses: Course[];
  inFlight: Promise<Course[]> | null;
}

const catalogState: LiveCatalogState = {
  loadedAt: 0,
  courses: [],
  inFlight: null,
};

const liveCourseCache = new Map<string, Course>();

function cacheLiveCourse(course: Course): void {
  if (liveCourseCache.has(course.id)) {
    liveCourseCache.delete(course.id);
  }
  liveCourseCache.set(course.id, course);
  if (liveCourseCache.size > MAX_CACHED_LIVE_COURSES) {
    const oldest = liveCourseCache.keys().next().value;
    if (oldest) liveCourseCache.delete(oldest);
  }
}

export function getLiveCachedCourseById(id: string): Course | null {
  return liveCourseCache.get(id) ?? null;
}

function classifyByKeywords(text: string): string {
  const lower = text.toLowerCase();
  if (/(cyber|security|defender|sentinel|entra|network|firewall|soc|أمن|سيبران|شبك)/.test(lower)) {
    return 'الأمن السيبراني والشبكات';
  }
  if (/(data|analytics|machine learning|artificial intelligence|\bai\b|power bi|fabric|sql|synapse|بيانات|ذكاء|تعلم الآلة)/.test(lower)) {
    return 'البيانات والذكاء الاصطناعي';
  }
  if (/(python|javascript|typescript|react|flutter|java|c#|dotnet|azure|cloud|devops|kubernetes|docker|git|code|software|برمج|تطوير|سحاب)/.test(lower)) {
    return 'البرمجة وتطوير البرمجيات';
  }
  if (/(project|agile|scrum|pmp|dynamics|teams|business|leadership|management|supply chain|إدار|مشاريع|أعمال)/.test(lower)) {
    return 'إدارة المشاريع والأعمال';
  }
  if (/(design|figma|photoshop|illustrator|premiere|\bux\b|\bui\b|graphic|تصميم|تجربة المستخدم|فوتوشوب)/.test(lower)) {
    return 'التصميم وتجربة المستخدم';
  }
  if (/(marketing|seo|ads|social media|ecommerce|تسويق|إعلان|تجارة)/.test(lower)) {
    return 'التسويق الرقمي';
  }
  if (/(finance|accounting|excel|budget|محاسب|مالي)/.test(lower)) {
    return 'المحاسبة والمالية';
  }
  if (/(english|ielts|toefl|language|writing|إنجليز|لغة)/.test(lower)) {
    return 'اللغات والمهارات الأكاديمية';
  }
  if (/(engineering|solar|energy|mechanical|electrical|autocad|هندس|طاقة)/.test(lower)) {
    return 'الهندسة والطاقة';
  }
  return 'المهارات الإدارية والمهنية';
}

function mapCourseraDomain(domainId?: string, textFallback = ''): string {
  switch (domainId) {
    case 'data-science':
      return 'البيانات والذكاء الاصطناعي';
    case 'computer-science':
      return 'البرمجة وتطوير البرمجيات';
    case 'information-technology':
      return classifyByKeywords(textFallback) === 'البيانات والذكاء الاصطناعي'
        ? 'البيانات والذكاء الاصطناعي'
        : 'الأمن السيبراني والشبكات';
    case 'business':
      return 'إدارة المشاريع والأعمال';
    case 'language-learning':
      return 'اللغات والمهارات الأكاديمية';
    case 'arts-and-humanities':
      return 'التصميم وتجربة المستخدم';
    case 'physical-science-and-engineering':
      return 'الهندسة والطاقة';
    case 'personal-development':
      return 'المهارات الإدارية والمهنية';
    default:
      return classifyByKeywords(textFallback);
  }
}

function mapCourseraLanguage(langs?: string[]): string {
  const first = langs?.[0]?.toLowerCase() ?? 'en';
  if (first === 'ar') return 'العربية';
  if (first === 'en') return 'الإنجليزية';
  if (first === 'fr') return 'الفرنسية';
  if (first === 'es') return 'الإسبانية';
  return 'الإنجليزية';
}

function parseCourseraHours(workload?: string): { hours: number | null; text: string } {
  if (!workload || !workload.trim()) {
    return { hours: null, text: 'تُحدَّد في المنصة' };
  }
  const clean = workload.trim();
  const match = clean.match(/(\d+(?:\.\d+)?)/);
  if (match) {
    const val = Math.round(Number.parseFloat(match[1]));
    if (Number.isFinite(val) && val > 0) {
      if (/week|أسبوع/i.test(clean)) {
        const estimated = Math.min(80, val * 4);
        return { hours: estimated, text: `~${estimated} ساعة` };
      }
      return { hours: val, text: `${val} ساعة` };
    }
  }
  return { hours: null, text: clean.slice(0, 32) };
}

interface CourseraRawElement {
  id?: string;
  name?: string;
  slug?: string;
  photoUrl?: string;
  description?: string;
  primaryLanguages?: string[];
  workload?: string;
  domainTypes?: Array<{ domainId?: string; subdomainId?: string }>;
}

async function fetchCourseraBatch(): Promise<Course[]> {
  const offsets = [0, 500, 1000, 1500, 2000];
  const responses = await Promise.allSettled(
    offsets.map(async (start) => {
      const url = `https://api.coursera.org/api/courses.v1?start=${start}&limit=500&fields=name,slug,photoUrl,description,primaryLanguages,workload,domainTypes`;
      const res = await fetch(url, {
        headers: { 'User-Agent': 'MDTD-Search/1.0' },
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) throw new Error(`Coursera HTTP ${res.status}`);
      return (await res.json()) as { elements?: CourseraRawElement[] };
    })
  );

  const courses: Course[] = [];
  const todayIso = new Date().toISOString().slice(0, 10);

  for (const settled of responses) {
    if (settled.status !== 'fulfilled') continue;
    const elements = settled.value.elements ?? [];
    for (const el of elements) {
      if (!el.id || !el.name || !el.slug) continue;
      const courseUrl = safeExternalUrl(`https://www.coursera.org/learn/${el.slug}`);
      if (!courseUrl) continue;

      const id = `ext-coursera-${el.id}`;
      const domainId = el.domainTypes?.[0]?.domainId;
      const category = mapCourseraDomain(domainId, `${el.name} ${el.description ?? ''}`);
      const language = mapCourseraLanguage(el.primaryLanguages);
      const { hours, text: durationText } = parseCourseraHours(el.workload);
      const rawDesc = (el.description ?? '').replace(/\s+/g, ' ').trim();
      const shortDesc = rawDesc
        ? rawDesc.slice(0, 160) + (rawDesc.length > 160 ? '...' : '')
        : `دورة تدريبية منشورة على منصة Coursera في تخصص ${category}.`;
      const safePhoto = safeExternalUrl(el.photoUrl);

      courses.push({
        id,
        title: el.name.trim(),
        original_title: el.name.trim(),
        platform: 'Coursera',
        platform_url: 'https://www.coursera.org',
        course_url: courseUrl,
        url_type: 'official_course',
        description: rawDesc || shortDesc,
        short_description: shortDesc,
        category,
        subcategory: el.domainTypes?.[0]?.subdomainId?.replace(/-/g, ' ') || category,
        skills: [
          category,
          ...(el.domainTypes ?? [])
            .map((d) => d.subdomainId?.replace(/-/g, ' '))
            .filter((x): x is string => Boolean(x)),
        ].slice(0, 5),
        language,
        subtitles_languages: language === 'العربية' ? ['العربية'] : ['العربية', 'الإنجليزية'],
        cost_type: 'audit_free_paid_cert',
        price: null,
        currency: null,
        duration_hours: hours,
        duration_text: durationText,
        is_duration_estimated: true,
        certificate_status: 'available',
        certificate_details: 'يتاح التعلّم المجاني في كثير من المساقات مع خيار الشهادة عبر Coursera.',
        level: 'unspecified',
        content_type: 'course',
        delivery_mode: 'self_paced',
        rating: null,
        rating_source: null,
        last_verified_at: todayIso,
        data_source: 'فهرس Coursera الرسمي المفتوح',
        is_demo: false,
        verification_status: 'verified_from_source',
        cover_image: safePhoto ?? resolveCourseCover(category, id),
        is_live_result: true,
      });
    }
  }

  return courses;
}

interface MsLearnItem {
  uid?: string;
  type?: string;
  title?: string;
  summary?: string;
  levels?: string[];
  roles?: string[];
  products?: string[];
  duration_in_minutes?: number;
  popularity?: number;
  url?: string;
}

function mapMsLevel(levels?: string[]): CourseLevel {
  const first = levels?.[0]?.toLowerCase();
  if (first === 'beginner') return 'beginner';
  if (first === 'intermediate') return 'intermediate';
  if (first === 'advanced') return 'advanced';
  return 'unspecified';
}

async function fetchMicrosoftLearnBatch(): Promise<Course[]> {
  const url = 'https://learn.microsoft.com/api/catalog/?locale=ar-sa&type=learningPaths,modules';
  const res = await fetch(url, {
    headers: { 'User-Agent': 'MDTD-Search/1.0' },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`MS Learn HTTP ${res.status}`);
  const data = (await res.json()) as {
    learningPaths?: MsLearnItem[];
    modules?: MsLearnItem[];
  };

  const todayIso = new Date().toISOString().slice(0, 10);
  const paths = data.learningPaths ?? [];
  const modules = (data.modules ?? [])
    .slice()
    .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
    .slice(0, 2000);

  const combined = [...paths, ...modules];
  const courses: Course[] = [];

  for (const item of combined) {
    if (!item.uid || !item.title || !item.url) continue;
    const courseUrl = safeExternalUrl(item.url);
    if (!courseUrl) continue;

    const id = `ext-ms-${item.uid}`;
    const metaTokens = [...(item.products ?? []), ...(item.roles ?? [])];
    const category = classifyByKeywords(`${item.title} ${item.summary ?? ''} ${metaTokens.join(' ')}`);
    const mins =
      typeof item.duration_in_minutes === 'number' && item.duration_in_minutes > 0
        ? item.duration_in_minutes
        : null;
    const hours = mins !== null ? Math.max(1, Math.round(mins / 60)) : null;
    const durationText =
      mins !== null
        ? mins < 60
          ? `${mins} دقيقة`
          : `${hours} ساعة`
        : 'مرن';
    const summary = (item.summary ?? '').replace(/\s+/g, ' ').trim();
    const skills = metaTokens
      .map((t) => t.replace(/-/g, ' '))
      .filter(Boolean)
      .slice(0, 5);

    courses.push({
      id,
      title: item.title.trim(),
      original_title: item.title.trim(),
      platform: 'Microsoft Learn',
      platform_url: 'https://learn.microsoft.com/ar-sa/training/',
      course_url: courseUrl,
      url_type: 'official_course',
      description: summary || `مسار تدريبي رسمي باللغة العربية عبر Microsoft Learn في ${category}.`,
      short_description: summary.slice(0, 160) || `تدريب عربي مجاني عبر Microsoft Learn`,
      category,
      subcategory: skills[0] || category,
      skills: skills.length > 0 ? skills : [category],
      language: 'العربية',
      subtitles_languages: ['العربية', 'الإنجليزية'],
      cost_type: 'free',
      price: 0,
      currency: 'USD',
      duration_hours: hours,
      duration_text: durationText,
      is_duration_estimated: true,
      certificate_status: 'available',
      certificate_details: 'شارة إنجاز ومسار إتمام مجاني معتمد في ملف Microsoft Learn.',
      level: mapMsLevel(item.levels),
      content_type: item.type === 'learningPath' ? 'track' : 'course',
      delivery_mode: 'self_paced',
      rating: null,
      rating_source: null,
      last_verified_at: todayIso,
      data_source: 'واجهة كتالوج Microsoft Learn الرسمية',
      is_demo: false,
      verification_status: 'verified_from_source',
      cover_image: resolveCourseCover(category, id),
      is_live_result: true,
    });
  }

  return courses;
}

export async function ensureLiveCatalogLoaded(): Promise<Course[]> {
  const now = Date.now();
  if (catalogState.courses.length > 0 && now - catalogState.loadedAt < CATALOG_TTL_MS) {
    return catalogState.courses;
  }
  if (catalogState.inFlight) {
    return catalogState.inFlight;
  }

  catalogState.inFlight = (async () => {
    const [courseraResult, msResult] = await Promise.allSettled([
      fetchCourseraBatch(),
      fetchMicrosoftLearnBatch(),
    ]);

    const externalCourses: Course[] = [];
    if (msResult.status === 'fulfilled') externalCourses.push(...msResult.value);
    if (courseraResult.status === 'fulfilled') externalCourses.push(...courseraResult.value);

    if (externalCourses.length > 0) {
      catalogState.courses = externalCourses;
      catalogState.loadedAt = Date.now();
    }
    catalogState.inFlight = null;
    return catalogState.courses;
  })();

  return catalogState.inFlight;
}

export function warmLiveCatalogInBackground(): void {
  ensureLiveCatalogLoaded().catch(() => {
    // في حال تعذر الشبكة المؤقت يعتمد المحرك على الدليل المحلي وقاعدة بيانات JSON
  });
}

function tokenizeNormalized(normalizedText: string): string[] {
  return normalizedText
    .split(/[^a-z0-9\u0600-\u06ff+#.]+/i)
    .map((t) => t.trim())
    .filter(Boolean);
}

function stripArabicPrefix(token: string): string {
  if (/^[\u0600-\u06ff]+$/.test(token) && token.length >= 4) {
    if (token.startsWith('ال') && token.length >= 5) return token.slice(2);
    if ((token.startsWith('و') || token.startsWith('ب') || token.startsWith('ل')) && token.length >= 5) {
      const withoutSingle = token.slice(1);
      if (withoutSingle.startsWith('ال') && withoutSingle.length >= 5) {
        return withoutSingle.slice(2);
      }
    }
  }
  return token;
}

function levenshteinMaxOne(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length < 5 || b.length < 5) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      edits++;
      if (edits > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
  }
  if (i < a.length || j < b.length) edits++;
  return edits <= 1;
}

function fieldHasToken(fieldTokens: string[], needle: string): boolean {
  const cleanNeedle = stripArabicPrefix(needle);
  for (const tok of fieldTokens) {
    if (tok === needle || tok === cleanNeedle) return true;
    const strippedTok = stripArabicPrefix(tok);
    if (strippedTok === needle || strippedTok === cleanNeedle) return true;
    if (needle.length >= 5 && levenshteinMaxOne(strippedTok, cleanNeedle)) return true;
  }
  return false;
}

interface SearchIntent {
  preferFree: boolean;
  preferBeginner: boolean;
  preferArabic: boolean;
  preferCertificate: boolean;
}

function extractQueryIntent(rawTokens: string[]): SearchIntent {
  const set = new Set(rawTokens);
  return {
    preferFree: set.has('مجاني') || set.has('مجانيه') || set.has('مجانا') || set.has('free'),
    preferBeginner: set.has('للمبتديين') || set.has('مبتديين') || set.has('مبتدي') || set.has('beginner') || set.has('الصفر'),
    preferArabic: set.has('بالعربي') || set.has('بالعربيه') || set.has('عربي') || set.has('عربيه'),
    preferCertificate: set.has('بشهاده') || set.has('شهاده') || set.has('معتمده'),
  };
}

export function expandSearchTerms(rawQuery: string): {
  normalizedPhrase: string;
  primaryTokens: string[];
  expandedTokens: string[];
  intent: SearchIntent;
} {
  const normalizedPhrase = normalizeArabicText(rawQuery);
  const rawTokens = tokenizeNormalized(normalizedPhrase);
  const intent = extractQueryIntent(rawTokens);
  const meaningful = rawTokens.filter((t) => !STOP_WORDS.has(t));
  const primaryTokens = meaningful.length > 0 ? meaningful : rawTokens;
  const meaningfulPhrase = primaryTokens.join(' ');

  const expandedSet = new Set<string>();
  for (const group of BILINGUAL_EXPANSIONS) {
    const matched = group.triggers.some((trig) => {
      const normTrig = normalizeArabicText(trig);
      const trigTokens = tokenizeNormalized(normTrig);
      if (trigTokens.length > 1) {
        return meaningfulPhrase.includes(normTrig) || normalizedPhrase.includes(normTrig);
      }
      return fieldHasToken(primaryTokens, normTrig);
    });
    if (matched) {
      for (const exp of group.expansions) {
        expandedSet.add(normalizeArabicText(exp));
      }
    }
  }

  for (const tok of primaryTokens) {
    expandedSet.delete(tok);
    expandedSet.delete(stripArabicPrefix(tok));
  }

  return {
    normalizedPhrase: meaningfulPhrase || normalizedPhrase,
    primaryTokens,
    expandedTokens: Array.from(expandedSet),
    intent,
  };
}

function matchesQueryFilters(course: Course, query: LiveCourseSearchQuery): boolean {
  if (query.category && query.category !== 'all' && course.category !== query.category) {
    return false;
  }
  if (query.language && query.language !== 'all' && course.language !== query.language) {
    return false;
  }
  if (query.cost_type && query.cost_type !== 'all' && course.cost_type !== query.cost_type) {
    return false;
  }
  if (
    query.certificate_status &&
    query.certificate_status !== 'all' &&
    course.certificate_status !== query.certificate_status
  ) {
    return false;
  }
  if (query.level && query.level !== 'all' && course.level !== query.level) {
    return false;
  }
  if (
    query.content_type &&
    query.content_type !== 'all' &&
    course.content_type !== query.content_type
  ) {
    return false;
  }
  if (
    query.delivery_mode &&
    query.delivery_mode !== 'all' &&
    course.delivery_mode !== query.delivery_mode
  ) {
    return false;
  }
  if (query.platform && query.platform !== 'all' && course.platform !== query.platform) {
    return false;
  }
  if (query.duration && query.duration !== 'all') {
    const hrs = course.duration_hours;
    if (query.duration === 'short' && (hrs === null || hrs >= 10)) return false;
    if (query.duration === 'medium' && (hrs === null || hrs < 10 || hrs > 40)) return false;
    if (query.duration === 'long' && (hrs === null || hrs <= 40)) return false;
    if (query.duration === 'unspecified' && hrs !== null) return false;
  }
  return true;
}

function scoreCourseForSmartSearch(
  course: Course,
  terms: ReturnType<typeof expandSearchTerms>
): { score: number; reason: string } {
  const titleNorm = normalizeArabicText(course.title);
  const origNorm = normalizeArabicText(course.original_title);
  const catNorm = normalizeArabicText(`${course.category} ${course.subcategory}`);
  const skillsNorm = normalizeArabicText(course.skills.join(' '));
  const descNorm = normalizeArabicText(`${course.short_description} ${course.description}`);
  const platformNorm = normalizeArabicText(course.platform);

  const titleTokens = tokenizeNormalized(`${titleNorm} ${origNorm}`);
  const skillCatTokens = tokenizeNormalized(`${skillsNorm} ${catNorm}`);
  const descTokens = tokenizeNormalized(descNorm);
  const platformTokens = tokenizeNormalized(platformNorm);

  let score = 0;
  let directMatches = 0;
  let directTitleMatches = 0;
  let expandedMatches = 0;

  if (terms.normalizedPhrase.length >= 2) {
    if (titleNorm.includes(terms.normalizedPhrase) || origNorm.includes(terms.normalizedPhrase)) {
      score += 56;
      directTitleMatches++;
      directMatches++;
    }
  }

  for (const tok of terms.primaryTokens) {
    let tokMatched = false;
    if (fieldHasToken(titleTokens, tok)) {
      score += 34;
      directTitleMatches++;
      tokMatched = true;
    }
    if (fieldHasToken(skillCatTokens, tok)) {
      score += 20;
      tokMatched = true;
    }
    if (fieldHasToken(platformTokens, tok)) {
      score += 14;
      tokMatched = true;
    }
    if (fieldHasToken(descTokens, tok)) {
      score += 8;
      tokMatched = true;
    }
    if (tokMatched) {
      directMatches++;
    }
  }

  for (const exp of terms.expandedTokens) {
    const expTokens = tokenizeNormalized(exp);
    const matchesTitle =
      expTokens.length > 1
        ? titleNorm.includes(exp) || origNorm.includes(exp)
        : fieldHasToken(titleTokens, exp);
    const matchesSkills =
      expTokens.length > 1
        ? skillsNorm.includes(exp) || catNorm.includes(exp)
        : fieldHasToken(skillCatTokens, exp);
    const matchesDesc =
      expTokens.length > 1 ? descNorm.includes(exp) : fieldHasToken(descTokens, exp);

    if (matchesTitle) {
      score += 16;
      expandedMatches++;
    } else if (matchesSkills) {
      score += 9;
      expandedMatches++;
    } else if (matchesDesc) {
      score += 4;
      expandedMatches++;
    }
  }

  // يجب أن يطابق على الأقل كلمة أصلية واحدة أو توسعًا دلاليًا واضحًا
  if (directMatches === 0 && expandedMatches === 0) {
    return { score: 0, reason: '' };
  }

  // رفع واضح للنتائج التي تطابق كلمات البحث الصريحة قبل النتائج الدلالية فقط
  if (directMatches > 0) {
    score += 30 + directMatches * 10;
  } else if (terms.primaryTokens.length > 0 && expandedMatches < 2 && score < 16) {
    // تجنب إظهار نتائج هامشية ضعيفة جدًا إذا لم تطابق لا الكلمة الأصلية ولا التوسع القوي
    return { score: 0, reason: '' };
  }

  if (terms.intent.preferFree && course.cost_type === 'free') score += 8;
  if (terms.intent.preferBeginner && course.level === 'beginner') score += 8;
  if (terms.intent.preferArabic && course.language === 'العربية') score += 10;
  if (terms.intent.preferCertificate && course.certificate_status === 'available') score += 6;

  if (!course.is_live_result) score += 4;
  if (course.content_type === 'track' || course.content_type === 'program') score += 3;
  if (course.cost_type === 'free') score += 2;

  const parts: string[] = [];
  if (directTitleMatches > 0) {
    parts.push('تطابق مباشر في العنوان');
  } else if (directMatches > 0) {
    parts.push('تطابق مباشر في المهارات');
  } else {
    parts.push('تطابق دلالي في المهارات والتخصص');
  }
  parts.push(getCostShortLabel(course.cost_type));
  if (course.level !== 'unspecified') {
    parts.push(getLevelLabel(course.level));
  }

  return { score, reason: parts.join(' · ') };
}

function selectDiverseTopCourses(
  scored: Array<{ course: Course; score: number; reason: string }>,
  query: LiveCourseSearchQuery,
  limit: number
): Course[] {
  const sort = query.sort ?? 'relevance';
  const sorted = scored.slice().sort((a, b) => {
    if (sort === 'newest_verified') {
      const dateA = a.course.last_verified_at ? new Date(a.course.last_verified_at).getTime() : 0;
      const dateB = b.course.last_verified_at ? new Date(b.course.last_verified_at).getTime() : 0;
      if (dateB !== dateA) return dateB - dateA;
    } else if (sort === 'shortest') {
      const hrsA = a.course.duration_hours ?? Number.MAX_SAFE_INTEGER;
      const hrsB = b.course.duration_hours ?? Number.MAX_SAFE_INTEGER;
      if (hrsA !== hrsB) return hrsA - hrsB;
    } else if (sort === 'price_asc') {
      const priceRank = (c: Course): number => {
        if (c.cost_type === 'free') return 0;
        if (c.cost_type === 'audit_free_paid_cert') return c.price !== null ? 100 + c.price : 500;
        if (c.cost_type === 'paid') return c.price !== null ? 1000 + c.price : 5000;
        return 10000;
      };
      const diff = priceRank(a.course) - priceRank(b.course);
      if (diff !== 0) return diff;
    }
    return b.score - a.score;
  });

  const picked: Course[] = [];
  const perPlatformCount = new Map<string, number>();

  for (const entry of sorted) {
    if (picked.length >= limit) break;
    const count = perPlatformCount.get(entry.course.platform) ?? 0;
    if (count >= 4) continue;
    perPlatformCount.set(entry.course.platform, count + 1);
    picked.push({
      ...entry.course,
      match_reason: entry.reason,
      is_live_result: true,
    });
  }

  if (picked.length < limit) {
    const pickedIds = new Set(picked.map((c) => c.id));
    for (const entry of sorted) {
      if (picked.length >= limit) break;
      if (pickedIds.has(entry.course.id)) continue;
      picked.push({
        ...entry.course,
        match_reason: entry.reason,
        is_live_result: true,
      });
    }
  }

  return picked;
}

function formatArabicCourseCount(count: number): string {
  if (count === 1) return 'دورة واحدة';
  if (count === 2) return 'دورتان';
  if (count >= 3 && count <= 10) return `${count} دورات`;
  return `${count} دورة`;
}

export async function searchLiveTrainingPlatforms(
  query: LiveCourseSearchQuery
): Promise<LiveCourseSearchResponse> {
  const cleanQuery = query.q.trim();
  if (!cleanQuery) {
    throw new Error('يرجى كتابة موضوع أو مهارة للبحث في المنصات التدريبية.');
  }

  const [externalCourses, localCatalog] = await Promise.all([
    ensureLiveCatalogLoaded(),
    Promise.resolve(getUnifiedCatalog()),
  ]);

  // أولوية لقاعدة بيانات MDTD الموحدة (data/courses.json + الدليل المرجعي) ثم الفهارس المفتوحة
  const combinedPool = [...localCatalog, ...externalCourses];
  const terms = expandSearchTerms(cleanQuery);

  const scored: Array<{ course: Course; score: number; reason: string }> = [];
  for (const course of combinedPool) {
    if (!matchesQueryFilters(course, query)) continue;
    const { score, reason } = scoreCourseForSmartSearch(course, terms);
    if (score > 0) {
      scored.push({ course, score, reason });
    }
  }

  const items = selectDiverseTopCourses(scored, query, 12);
  for (const item of items) {
    cacheLiveCourse(item);
  }

  const platformsUsed = Array.from(new Set(items.map((c) => c.platform)));
  const sources: GroundingSource[] = [];
  const seenSourceUrls = new Set<string>();
  for (const item of items) {
    const href = safeExternalUrl(item.platform_url);
    if (href && !seenSourceUrls.has(href)) {
      seenSourceUrls.add(href);
      sources.push({
        title: item.platform,
        uri: href,
      });
    }
  }

  const summary =
    items.length > 0
      ? `عثر محرك البحث الذكي على ${scored.length} نتيجة مطابقة لعبارة «${cleanQuery}» عبر ${platformsUsed.join(' و')}؛ وتُعرض أفضل ${formatArabicCourseCount(items.length)} مرتبة حسب الصلة وتنوع المنصات.`
      : `لم يتم العثور على نتائج مطابقة لعبارة «${cleanQuery}» ضمن الفلاتر المحددة. جرّب تخفيف الفلاتر أو البحث بكلمة أعم.`;

  return {
    query: cleanQuery,
    summary,
    items,
    sources,
    searchedAt: new Date().toISOString(),
  };
}
