import { resolveCourseCover } from '../data/courseCovers.ts';
import { MOCK_COURSES } from '../data/mockCourses.ts';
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

const BILINGUAL_EXPANSIONS: Array<{ triggers: string[]; expansions: string[] }> = [
  {
    triggers: ['بايثون', 'python'],
    expansions: ['python', 'بايثون', 'django', 'flask', 'pandas'],
  },
  {
    triggers: ['ذكاء اصطناعي', 'الذكاء الاصطناعي', 'ai', 'artificial intelligence', 'تعلم الاله', 'machine learning', 'ml', 'توليدي', 'generative'],
    expansions: [
      'artificial intelligence',
      'machine learning',
      'generative ai',
      'deep learning',
      'ai',
      'ml',
      'الذكاء الاصطناعي',
      'تعلم الآلة',
      'الشبكات العصبية',
    ],
  },
  {
    triggers: ['تحليل البيانات', 'بيانات', 'data', 'analytics', 'power bi', 'tableau', 'sql'],
    expansions: [
      'data analysis',
      'data analytics',
      'data science',
      'power bi',
      'sql',
      'excel',
      'تحليل البيانات',
      'علم البيانات',
    ],
  },
  {
    triggers: ['برمجه', 'تطوير', 'programming', 'software', 'coding', 'developer'],
    expansions: [
      'programming',
      'software development',
      'coding',
      'developer',
      'برمجة',
      'تطوير البرمجيات',
    ],
  },
  {
    triggers: ['ويب', 'web', 'frontend', 'backend', 'html', 'css', 'javascript', 'react', 'next'],
    expansions: [
      'web development',
      'javascript',
      'react',
      'html',
      'css',
      'frontend',
      'backend',
      'تطوير الويب',
      'جافاسكريبت',
    ],
  },
  {
    triggers: ['فلاتر', 'flutter', 'تطبيقات', 'موبايل', 'mobile', 'android', 'ios', 'react native'],
    expansions: [
      'flutter',
      'dart',
      'react native',
      'mobile',
      'android',
      'ios',
      'تطوير التطبيقات',
      'الهواتف الذكية',
    ],
  },
  {
    triggers: ['امن سيبراني', 'الامن السيبراني', 'cybersecurity', 'security', 'شبكات', 'network', 'ethical'],
    expansions: [
      'cybersecurity',
      'security',
      'network security',
      'information security',
      'defender',
      'sentinel',
      'الأمن السيبراني',
      'أمن المعلومات',
      'الشبكات',
    ],
  },
  {
    triggers: ['سحابه', 'سحابي', 'cloud', 'azure', 'aws', 'google cloud', 'devops', 'kubernetes', 'docker'],
    expansions: [
      'cloud',
      'azure',
      'aws',
      'google cloud',
      'devops',
      'kubernetes',
      'docker',
      'الحوسبة السحابية',
    ],
  },
  {
    triggers: ['اداره المشاريع', 'مشاريع', 'project management', 'pmp', 'agile', 'scrum'],
    expansions: [
      'project management',
      'agile',
      'scrum',
      'pmp',
      'إدارة المشاريع',
      'أجايل',
    ],
  },
  {
    triggers: ['اداره', 'اعمال', 'سلاسل الامداد', 'business', 'management', 'supply chain', 'leadership', 'hr'],
    expansions: [
      'business',
      'management',
      'leadership',
      'supply chain',
      'operations',
      'إدارة الأعمال',
      'القيادة',
      'سلاسل الإمداد',
    ],
  },
  {
    triggers: ['تصميم', 'تجربه المستخدم', 'ux', 'ui', 'figma', 'design', 'graphic'],
    expansions: [
      'ux',
      'ui',
      'user experience',
      'design',
      'figma',
      'graphic',
      'تصميم',
      'تجربة المستخدم',
    ],
  },
  {
    triggers: ['تسويق', 'رقمي', 'marketing', 'seo', 'digital marketing', 'social media', 'ads'],
    expansions: [
      'marketing',
      'digital marketing',
      'seo',
      'social media',
      'analytics',
      'التسويق الرقمي',
      'تحسين محركات البحث',
    ],
  },
  {
    triggers: ['محاسبه', 'ماليه', 'اكسل', 'excel', 'accounting', 'finance', 'financial'],
    expansions: [
      'accounting',
      'finance',
      'financial',
      'excel',
      'المحاسبة',
      'المالية',
    ],
  },
  {
    triggers: ['انجليزي', 'انجليزيه', 'لغه', 'لغات', 'english', 'ielts', 'toefl', 'language'],
    expansions: [
      'english',
      'ielts',
      'toefl',
      'language',
      'communication',
      'الإنجليزية',
      'اللغة',
    ],
  },
  {
    triggers: ['هندسه', 'طاقه', 'كهرباء', 'ميكانيكا', 'engineering', 'energy', 'solar', 'cad'],
    expansions: [
      'engineering',
      'energy',
      'renewable',
      'electrical',
      'mechanical',
      'الهندسة',
      'الطاقة',
    ],
  },
];

const STOP_WORDS = new Set([
  'في',
  'من',
  'على',
  'عن',
  'مع',
  'الي',
  'دوره',
  'دورات',
  'كورس',
  'كورسات',
  'تعلم',
  'لتعلم',
  'التعلم',
  'course',
  'courses',
  'learn',
  'training',
  'how',
  'to',
  'for',
  'and',
  'the',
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
  if (/(design|figma|\bux\b|\bui\b|graphic|تصميم|تجربة المستخدم)/.test(lower)) {
    return 'التصميم وتجربة المستخدم';
  }
  if (/(marketing|seo|ads|social media|تسويق|إعلان)/.test(lower)) {
    return 'التسويق الرقمي';
  }
  if (/(finance|accounting|excel|budget|محاسب|مالي)/.test(lower)) {
    return 'المحاسبة والمالية';
  }
  if (/(english|ielts|toefl|language|writing|إنجليز|لغة)/.test(lower)) {
    return 'اللغات والمهارات الأكاديمية';
  }
  if (/(engineering|solar|energy|mechanical|electrical|هندس|طاقة)/.test(lower)) {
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
  const offsets = [0, 500, 1000];
  const responses = await Promise.allSettled(
    offsets.map(async (start) => {
      const url = `https://api.coursera.org/api/courses.v1?start=${start}&limit=500&fields=name,slug,photoUrl,description,primaryLanguages,workload,domainTypes`;
      const res = await fetch(url, {
        headers: { 'User-Agent': 'MDTD-Search/1.0' },
        signal: AbortSignal.timeout(7000),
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
        skills: [category, ...((el.domainTypes ?? []).map((d) => d.subdomainId?.replace(/-/g, ' ')).filter((x): x is string => Boolean(x)))].slice(0, 5),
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
    signal: AbortSignal.timeout(7000),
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
    .slice(0, 1200);

  const combined = [...paths, ...modules];
  const courses: Course[] = [];

  for (const item of combined) {
    if (!item.uid || !item.title || !item.url) continue;
    const courseUrl = safeExternalUrl(item.url);
    if (!courseUrl) continue;

    const id = `ext-ms-${item.uid}`;
    const metaTokens = [...(item.products ?? []), ...(item.roles ?? [])];
    const category = classifyByKeywords(`${item.title} ${item.summary ?? ''} ${metaTokens.join(' ')}`);
    const mins = typeof item.duration_in_minutes === 'number' && item.duration_in_minutes > 0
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
    // في حال تعذر الشبكة المؤقت يعتمد المحرك على الدليل المحلي ويعيد المحاولة لاحقًا
  });
}

export function expandSearchTerms(rawQuery: string): {
  normalizedPhrase: string;
  primaryTokens: string[];
  expandedTokens: string[];
} {
  const normalizedPhrase = normalizeArabicText(rawQuery);
  const rawTokens = normalizedPhrase.split(' ').filter(Boolean);
  const meaningful = rawTokens.filter((t) => !STOP_WORDS.has(t));
  const primaryTokens = meaningful.length > 0 ? meaningful : rawTokens;

  const expandedSet = new Set<string>();
  for (const group of BILINGUAL_EXPANSIONS) {
    const matched = group.triggers.some((trig) => {
      const normTrig = normalizeArabicText(trig);
      return (
        normalizedPhrase.includes(normTrig) ||
        primaryTokens.some((tok) => tok.length >= 2 && (normTrig.includes(tok) || tok.includes(normTrig)))
      );
    });
    if (matched) {
      for (const exp of group.expansions) {
        expandedSet.add(normalizeArabicText(exp));
      }
    }
  }

  for (const tok of primaryTokens) {
    expandedSet.delete(tok);
  }

  return {
    normalizedPhrase,
    primaryTokens,
    expandedTokens: Array.from(expandedSet),
  };
}

function matchesQueryFilters(course: Course, query: LiveCourseSearchQuery): boolean {
  if (query.language && query.language !== 'all' && course.language !== query.language) {
    return false;
  }
  if (query.cost_type && query.cost_type !== 'all' && course.cost_type !== query.cost_type) {
    return false;
  }
  if (query.level && query.level !== 'all' && course.level !== query.level) {
    return false;
  }
  if (query.platform && query.platform !== 'all' && course.platform !== query.platform) {
    return false;
  }
  return true;
}

function scoreCourseForSmartSearch(
  course: Course,
  terms: { normalizedPhrase: string; primaryTokens: string[]; expandedTokens: string[] }
): { score: number; reason: string } {
  const titleNorm = normalizeArabicText(course.title);
  const origNorm = normalizeArabicText(course.original_title);
  const catNorm = normalizeArabicText(`${course.category} ${course.subcategory}`);
  const skillsNorm = normalizeArabicText(course.skills.join(' '));
  const descNorm = normalizeArabicText(`${course.short_description} ${course.description}`);
  const platformNorm = normalizeArabicText(course.platform);

  let score = 0;
  let directTitleMatches = 0;
  let expandedMatches = 0;

  if (terms.normalizedPhrase.length >= 2) {
    if (titleNorm.includes(terms.normalizedPhrase) || origNorm.includes(terms.normalizedPhrase)) {
      score += 48;
      directTitleMatches++;
    }
  }

  for (const tok of terms.primaryTokens) {
    let matched = false;
    if (titleNorm.includes(tok) || origNorm.includes(tok)) {
      score += 22;
      directTitleMatches++;
      matched = true;
    }
    if (skillsNorm.includes(tok) || catNorm.includes(tok)) {
      score += 12;
      matched = true;
    }
    if (platformNorm.includes(tok)) {
      score += 10;
      matched = true;
    }
    if (descNorm.includes(tok)) {
      score += 5;
      matched = true;
    }
    if (!matched && terms.expandedTokens.length === 0) {
      return { score: 0, reason: '' };
    }
  }

  for (const exp of terms.expandedTokens) {
    if (titleNorm.includes(exp) || origNorm.includes(exp)) {
      score += 14;
      expandedMatches++;
    } else if (skillsNorm.includes(exp) || catNorm.includes(exp)) {
      score += 8;
      expandedMatches++;
    } else if (descNorm.includes(exp)) {
      score += 3;
      expandedMatches++;
    }
  }

  if (score === 0) {
    return { score: 0, reason: '' };
  }

  if (course.content_type === 'track' || course.content_type === 'program') {
    score += 4;
  }
  if (course.cost_type === 'free') {
    score += 2;
  }

  const parts: string[] = [];
  if (directTitleMatches > 0) {
    parts.push('تطابق مباشر في العنوان');
  } else if (expandedMatches > 0) {
    parts.push('تطابق دلالي في المهارات والتخصص');
  } else {
    parts.push('مطابقة في الوصف التدريبي');
  }
  parts.push(getCostShortLabel(course.cost_type));
  if (course.level !== 'unspecified') {
    parts.push(getLevelLabel(course.level));
  }

  return { score, reason: parts.join(' · ') };
}

function selectDiverseTopCourses(
  scored: Array<{ course: Course; score: number; reason: string }>,
  limit: number
): Course[] {
  const sorted = scored.slice().sort((a, b) => b.score - a.score);
  const picked: Course[] = [];
  const perPlatformCount = new Map<string, number>();

  // الجولة الأولى: ضمان تنوع المنصات في أعلى النتائج (حد أقصى 4 دورات من نفس المنصة)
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

  // الجولة الثانية: إكمال العدد إذا كانت النتائج مركزة في منصة محددة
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

export async function searchLiveTrainingPlatforms(
  query: LiveCourseSearchQuery
): Promise<LiveCourseSearchResponse> {
  const cleanQuery = query.q.trim();
  if (!cleanQuery) {
    throw new Error('يرجى كتابة موضوع أو مهارة للبحث في المنصات التدريبية.');
  }

  const externalCourses = await ensureLiveCatalogLoaded();
  const combinedPool = [...externalCourses, ...MOCK_COURSES];
  const terms = expandSearchTerms(cleanQuery);

  const scored: Array<{ course: Course; score: number; reason: string }> = [];
  for (const course of combinedPool) {
    if (!matchesQueryFilters(course, query)) continue;
    const { score, reason } = scoreCourseForSmartSearch(course, terms);
    if (score > 0) {
      scored.push({ course, score, reason });
    }
  }

  const items = selectDiverseTopCourses(scored, 12);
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
      ? `عثر محرك البحث الذكي على ${scored.length} نتيجة مطابقة لعبارة «${cleanQuery}» عبر ${platformsUsed.join(' و')}؛ وتُعرض أفضل ${items.length} دورات مرتبة حسب الصلة وتنوع المنصات دون استهلاك أي رصيد.`
      : `لم يتم العثور على نتائج مطابقة تمامًا لعبارة «${cleanQuery}» ضمن الفلاتر المحددة. جرّب تخفيف الفلاتر أو استخدام روابط البحث المباشر في المنصات أدناه.`;

  return {
    query: cleanQuery,
    summary,
    items,
    sources,
    searchedAt: new Date().toISOString(),
  };
}
