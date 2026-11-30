import type {
  Course,
  CourseFilterQuery,
  CourseRecommendationCriteria,
  CourseRecommendationItem,
  CourseSearchResponse,
  DirectoryStats,
  PlatformInfo,
} from '../types/course.ts';
import {
  getCertificateLabel,
  getContentTypeLabel,
  getCostShortLabel,
  getDeliveryModeLabel,
  getLevelLabel,
  normalizeArabicText,
} from '../utils/arabicLabels.ts';

export interface SearchSuggestion {
  type: 'course' | 'category' | 'platform' | 'skill';
  label: string;
  secondary?: string;
  value: string;
  courseId?: string;
}

const STOP_WORDS = new Set([
  'في',
  'من',
  'على',
  'عن',
  'مع',
  'الي',
  'دوره',
  'دورات',
  'مساق',
  'مساقات',
  'كورس',
  'كورسات',
  'تعلم',
  'لتعلم',
  'التعلم',
]);

function buildCourseAttributeIndex(course: Course): string {
  const parts: string[] = [
    getLevelLabel(course.level),
    getCostShortLabel(course.cost_type),
    getCertificateLabel(course.certificate_status),
    getContentTypeLabel(course.content_type),
    getDeliveryModeLabel(course.delivery_mode),
    course.language,
    course.level,
  ];

  if (course.level === 'beginner') parts.push('للمبتدئين مبتدئين تأسيسي اساسي');
  if (course.level === 'intermediate') parts.push('للمتوسطين متوسطين');
  if (course.level === 'advanced') parts.push('للمتقدمين متقدمين احترافي');
  if (course.cost_type === 'free') parts.push('مجاني مجانية مجانا بدون رسوم');
  if (course.cost_type === 'audit_free_paid_cert') parts.push('مجاني مجانية استماع شهادة مدفوعة');
  if (course.cost_type === 'paid') parts.push('مدفوع مدفوعة برسوم');
  if (course.certificate_status === 'available') parts.push('شهادة بشهادة مع شهادة معتمدة');
  if (course.language.includes('العربية')) parts.push('عربي عربيّة بالعربي بالعربية');
  if (course.language.includes('الإنجليزية')) parts.push('انجليزي انجليزية بالانجليزية english');

  return normalizeArabicText(parts.join(' '));
}

export function computeRelevanceScore(course: Course, normalizedQuery: string): number {
  if (!normalizedQuery) {
    let base = course.is_featured ? 10 : 0;
    if (course.verification_status === 'verified_from_source') base += 4;
    if (course.verification_status === 'recently_verified') base += 2;
    return base;
  }

  const rawTokens = normalizedQuery.split(' ').filter(Boolean);
  const meaningfulTokens = rawTokens.filter((t) => !STOP_WORDS.has(t));
  const tokens = meaningfulTokens.length > 0 ? meaningfulTokens : rawTokens;

  const titleNorm = normalizeArabicText(course.title);
  const origNorm = normalizeArabicText(course.original_title);
  const platformNorm = normalizeArabicText(course.platform);
  const categoryNorm = normalizeArabicText(`${course.category} ${course.subcategory}`);
  const skillsNorm = normalizeArabicText(course.skills.join(' '));
  const descNorm = normalizeArabicText(`${course.short_description} ${course.description}`);
  const attrNorm = buildCourseAttributeIndex(course);

  let score = 0;

  if (titleNorm.includes(normalizedQuery)) score += 30;
  if (origNorm.includes(normalizedQuery)) score += 26;
  if (platformNorm.includes(normalizedQuery)) score += 18;
  if (categoryNorm.includes(normalizedQuery)) score += 16;
  if (skillsNorm.includes(normalizedQuery)) score += 15;

  for (const token of tokens) {
    let tokenMatched = false;
    if (titleNorm.includes(token)) {
      score += 12;
      tokenMatched = true;
    }
    if (origNorm.includes(token)) {
      score += 10;
      tokenMatched = true;
    }
    if (platformNorm.includes(token)) {
      score += 8;
      tokenMatched = true;
    }
    if (categoryNorm.includes(token)) {
      score += 7;
      tokenMatched = true;
    }
    if (skillsNorm.includes(token)) {
      score += 7;
      tokenMatched = true;
    }
    if (descNorm.includes(token)) {
      score += 3;
      tokenMatched = true;
    }
    if (attrNorm.includes(token)) {
      score += 4;
      tokenMatched = true;
    }
    if (!tokenMatched) {
      return 0;
    }
  }

  return score;
}

export function searchCoursesInCatalog(
  courses: Course[],
  query: CourseFilterQuery
): CourseSearchResponse {
  const normalizedQuery = normalizeArabicText(query.q ?? '');
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, query.pageSize ?? 9));

  const scored: Array<{ course: Course; score: number }> = [];

  for (const course of courses) {
    if (query.category && query.category !== 'all' && course.category !== query.category) {
      continue;
    }
    if (query.platform && query.platform !== 'all' && course.platform !== query.platform) {
      continue;
    }
    if (query.cost_type && query.cost_type !== 'all' && course.cost_type !== query.cost_type) {
      continue;
    }
    if (query.language && query.language !== 'all' && course.language !== query.language) {
      continue;
    }
    if (
      query.certificate_status &&
      query.certificate_status !== 'all' &&
      course.certificate_status !== query.certificate_status
    ) {
      continue;
    }
    if (query.level && query.level !== 'all' && course.level !== query.level) {
      continue;
    }
    if (
      query.content_type &&
      query.content_type !== 'all' &&
      course.content_type !== query.content_type
    ) {
      continue;
    }
    if (
      query.delivery_mode &&
      query.delivery_mode !== 'all' &&
      course.delivery_mode !== query.delivery_mode
    ) {
      continue;
    }
    if (query.duration && query.duration !== 'all') {
      const hrs = course.duration_hours;
      if (query.duration === 'short' && (hrs === null || hrs >= 10)) continue;
      if (query.duration === 'medium' && (hrs === null || hrs < 10 || hrs > 40)) continue;
      if (query.duration === 'long' && (hrs === null || hrs <= 40)) continue;
      if (query.duration === 'unspecified' && hrs !== null) continue;
    }

    const score = computeRelevanceScore(course, normalizedQuery);
    if (normalizedQuery && score <= 0) {
      continue;
    }

    scored.push({ course, score });
  }

  const sort = query.sort ?? 'relevance';
  scored.sort((a, b) => {
    if (sort === 'newest_verified') {
      const dateA = a.course.last_verified_at ? new Date(a.course.last_verified_at).getTime() : 0;
      const dateB = b.course.last_verified_at ? new Date(b.course.last_verified_at).getTime() : 0;
      return dateB - dateA;
    }
    if (sort === 'shortest') {
      const hrsA = a.course.duration_hours ?? Number.MAX_SAFE_INTEGER;
      const hrsB = b.course.duration_hours ?? Number.MAX_SAFE_INTEGER;
      return hrsA - hrsB;
    }
    if (sort === 'price_asc') {
      const priceRank = (c: Course): number => {
        if (c.cost_type === 'free') return 0;
        if (c.cost_type === 'audit_free_paid_cert') return c.price !== null ? 100 + c.price : 500;
        if (c.cost_type === 'paid') return c.price !== null ? 1000 + c.price : 5000;
        return 10000;
      };
      return priceRank(a.course) - priceRank(b.course);
    }
    return b.score - a.score;
  });

  const total = scored.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const items = scored.slice(startIndex, startIndex + pageSize).map((item) => item.course);

  return {
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}

export function getRelatedCoursesFromCatalog(
  courses: Course[],
  course: Course,
  limit = 3
): Course[] {
  return courses
    .filter((c) => c.id !== course.id && (c.category === course.category || c.platform === course.platform))
    .slice(0, limit);
}

export function getFeaturedCoursesFromCatalog(courses: Course[], limit = 6): Course[] {
  const featured = courses.filter((c) => c.is_featured);
  if (featured.length >= limit) return featured.slice(0, limit);
  return courses.slice(0, limit);
}

export function getDirectoryStatsFromCatalog(courses: Course[]): DirectoryStats {
  const platforms = new Set(courses.map((c) => c.platform));
  const categories = new Set(courses.map((c) => c.category));
  const verifiedCount = courses.filter(
    (c) => c.verification_status === 'verified_from_source' || c.verification_status === 'recently_verified'
  ).length;
  const demoCount = courses.filter((c) => c.is_demo).length;
  const needsReviewCount = courses.filter((c) => c.verification_status === 'needs_review').length;

  const latestDate =
    courses
      .map((c) => c.last_verified_at)
      .filter((d): d is string => Boolean(d))
      .sort()
      .pop() ?? null;

  return {
    totalCourses: courses.length,
    totalPlatforms: platforms.size,
    totalCategories: categories.size,
    verifiedCount,
    demoCount,
    needsReviewCount,
    lastCatalogUpdate: latestDate,
  };
}

export function getFilterOptionsFromCatalog(courses: Course[]) {
  const categories = Array.from(new Set(courses.map((c) => c.category))).sort((a, b) =>
    a.localeCompare(b, 'ar')
  );
  const platforms = Array.from(new Set(courses.map((c) => c.platform))).sort((a, b) =>
    a.localeCompare(b, 'ar')
  );
  const languages = Array.from(new Set(courses.map((c) => c.language))).sort((a, b) =>
    a.localeCompare(b, 'ar')
  );

  return { categories, platforms, languages };
}

export function getSuggestionsFromCatalog(
  courses: Course[],
  rawQuery: string,
  limit = 7
): SearchSuggestion[] {
  const normalized = normalizeArabicText(rawQuery);
  if (!normalized) return [];

  const suggestions: SearchSuggestion[] = [];
  const seen = new Set<string>();

  const categories = Array.from(new Set(courses.map((c) => c.category)));
  for (const cat of categories) {
    if (normalizeArabicText(cat).includes(normalized) && !seen.has(`cat:${cat}`)) {
      seen.add(`cat:${cat}`);
      suggestions.push({
        type: 'category',
        label: cat,
        secondary: 'تخصص',
        value: cat,
      });
    }
  }

  const platforms = Array.from(new Set(courses.map((c) => c.platform)));
  for (const plat of platforms) {
    if (normalizeArabicText(plat).includes(normalized) && !seen.has(`plat:${plat}`)) {
      seen.add(`plat:${plat}`);
      suggestions.push({
        type: 'platform',
        label: plat,
        secondary: 'منصة تعليمية',
        value: plat,
      });
    }
  }

  for (const course of courses) {
    const titleMatch = normalizeArabicText(course.title).includes(normalized);
    const origMatch = normalizeArabicText(course.original_title).includes(normalized);
    if ((titleMatch || origMatch) && !seen.has(`course:${course.id}`)) {
      seen.add(`course:${course.id}`);
      suggestions.push({
        type: 'course',
        label: course.title,
        secondary: course.platform,
        value: course.title,
        courseId: course.id,
      });
    }
    if (suggestions.length >= limit) break;
  }

  if (suggestions.length < limit) {
    for (const course of courses) {
      for (const skill of course.skills) {
        if (normalizeArabicText(skill).includes(normalized) && !seen.has(`skill:${skill}`)) {
          seen.add(`skill:${skill}`);
          suggestions.push({
            type: 'skill',
            label: skill,
            secondary: 'مهارة مستهدفة',
            value: skill,
          });
        }
        if (suggestions.length >= limit) break;
      }
      if (suggestions.length >= limit) break;
    }
  }

  return suggestions.slice(0, limit);
}

export function getPlatformsWithCounts(
  platforms: PlatformInfo[],
  courses: Course[]
): PlatformInfo[] {
  const counts = new Map<string, number>();
  for (const c of courses) {
    counts.set(c.platform, (counts.get(c.platform) ?? 0) + 1);
  }
  return platforms.map((p) => ({
    ...p,
    courseCount: counts.get(p.name) ?? 0,
  }));
}

export function recommendCoursesFromCatalog(
  courses: Course[],
  criteria: CourseRecommendationCriteria,
  limit = 6
): { items: CourseRecommendationItem[]; totalMatching: number } {
  const safeLimit = Math.min(12, Math.max(1, limit));
  const category = criteria.category?.trim();
  const level = criteria.level;
  const language = criteria.language?.trim();
  const budget = criteria.budget;
  const duration = criteria.duration;

  const scored: CourseRecommendationItem[] = courses.map((course) => {
    let score = 0;
    const reasons: string[] = [];

    if (category && category !== 'all') {
      if (course.category === category) {
        score += 45;
        reasons.push(`تطابق تخصص ${course.category}`);
      } else if (normalizeArabicText(course.skills.join(' ')).includes(normalizeArabicText(category))) {
        score += 14;
      }
    } else {
      score += 15;
    }

    if (level && level !== 'all') {
      if (course.level === level) {
        score += 24;
        reasons.push(`مناسبة لمستوى ${getLevelLabel(course.level)}`);
      } else if (level === 'beginner' && course.level === 'unspecified') {
        score += 8;
      }
    }

    if (language && language !== 'all') {
      if (course.language === language) {
        score += 20;
        reasons.push(`تُقدَّم باللغة ${course.language}`);
      } else if (
        language === 'العربية' &&
        course.subtitles_languages.some((sub) => sub.includes('العربية'))
      ) {
        score += 10;
        reasons.push('تتوفر بترجمة عربية');
      }
    }

    if (budget === 'free') {
      if (course.cost_type === 'free') {
        score += 22;
        reasons.push('مجانية بالكامل');
      } else if (course.cost_type === 'audit_free_paid_cert') {
        score += 13;
        reasons.push('محتوى مجاني للتعلّم');
      } else if (course.cost_type === 'paid') {
        score -= 18;
      }
    } else if (budget === 'free_with_cert') {
      if (course.cost_type === 'free' && course.certificate_status === 'available') {
        score += 25;
        reasons.push('مجانية مع شهادة إتمام');
      } else if (course.certificate_status === 'available') {
        score += 10;
        reasons.push('تمنح شهادة إتمام');
      } else if (course.cost_type === 'free') {
        score += 8;
      }
    } else if (budget === 'paid_or_any') {
      score += 6;
      if (course.certificate_status === 'available') {
        score += 6;
        reasons.push('شهادة متاحة');
      }
    }

    if (duration && duration !== 'all') {
      const hrs = course.duration_hours;
      if (duration === 'short' && hrs !== null && hrs < 10) {
        score += 14;
        reasons.push(`مدة قصيرة (${course.duration_text})`);
      } else if (duration === 'medium' && hrs !== null && hrs >= 10 && hrs <= 40) {
        score += 14;
        reasons.push(`مدة متوسطة (${course.duration_text})`);
      } else if (duration === 'long' && hrs !== null && hrs > 40) {
        score += 14;
        reasons.push(`تأهيل معمّق (${course.duration_text})`);
      }
    }

    if (course.is_featured) score += 4;
    if (course.verification_status === 'verified_from_source') score += 3;
    else if (course.verification_status === 'recently_verified') score += 2;

    if (reasons.length === 0) {
      reasons.push(`دورة موثّقة عبر ${course.platform}`);
    }

    return {
      course,
      matchScore: Math.max(0, Math.min(100, score)),
      reasons: reasons.slice(0, 3),
    };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);

  const strictMatches = scored.filter((item) => {
    if (category && category !== 'all' && item.course.category !== category) return false;
    if (level && level !== 'all' && item.course.level !== level) return false;
    if (
      language &&
      language !== 'all' &&
      item.course.language !== language &&
      !(language === 'العربية' && item.course.subtitles_languages.includes('العربية'))
    ) {
      return false;
    }
    return item.matchScore > 0;
  });

  const pool = strictMatches.length > 0 ? strictMatches : scored.filter((item) => item.matchScore > 0);
  const totalMatching = pool.length;

  return {
    items: scored.slice(0, safeLimit),
    totalMatching,
  };
}
