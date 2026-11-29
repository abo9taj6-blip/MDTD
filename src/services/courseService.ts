import { MOCK_COURSES } from '../data/mockCourses';
import { PLATFORMS_DIRECTORY } from '../data/platforms';
import {
  Course,
  CourseFilterQuery,
  CourseSearchResponse,
  DirectoryStats,
  PlatformInfo,
  SyncJobMetadata,
} from '../types/course';
import { normalizeArabicText } from '../utils/arabicLabels';

export interface SearchSuggestion {
  type: 'course' | 'category' | 'platform' | 'skill';
  label: string;
  secondary?: string;
  value: string;
  courseId?: string;
}

export interface CourseDataProvider {
  readonly providerName: string;
  readonly isLiveConnected: boolean;
  searchCourses(query: CourseFilterQuery, options?: { simulateError?: boolean }): Promise<CourseSearchResponse>;
  getCourseById(id: string): Promise<Course | null>;
  getRelatedCourses(course: Course, limit?: number): Promise<Course[]>;
  getFeaturedCourses(limit?: number): Promise<Course[]>;
  getDirectoryStats(): Promise<DirectoryStats>;
  getFilterOptions(): Promise<{
    categories: string[];
    platforms: string[];
    languages: string[];
  }>;
  getSuggestions(rawQuery: string, limit?: number): Promise<SearchSuggestion[]>;
  getPlatforms(): Promise<PlatformInfo[]>;
  getSyncJobMetadata(): SyncJobMetadata;
}

function computeRelevanceScore(course: Course, normalizedQuery: string): number {
  if (!normalizedQuery) {
    let base = course.is_featured ? 10 : 0;
    if (course.verification_status === 'verified_from_source') base += 4;
    if (course.verification_status === 'recently_verified') base += 2;
    return base;
  }

  const tokens = normalizedQuery.split(' ').filter(Boolean);
  const titleNorm = normalizeArabicText(course.title);
  const origNorm = normalizeArabicText(course.original_title);
  const platformNorm = normalizeArabicText(course.platform);
  const categoryNorm = normalizeArabicText(`${course.category} ${course.subcategory}`);
  const skillsNorm = normalizeArabicText(course.skills.join(' '));
  const descNorm = normalizeArabicText(`${course.short_description} ${course.description}`);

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
    if (!tokenMatched) {
      return 0;
    }
  }

  return score;
}

class DemoCourseProvider implements CourseDataProvider {
  readonly providerName = 'قاعدة البيانات المحلية التجريبية (Demo Local Store)';
  readonly isLiveConnected = false;

  private readonly courses: Course[] = MOCK_COURSES;

  async searchCourses(
    query: CourseFilterQuery,
    options?: { simulateError?: boolean }
  ): Promise<CourseSearchResponse> {
    // محاكاة استجابة غير متزامنة قابلة للاستبدال بـ fetch('/api/courses') لاحقًا
    await new Promise((resolve) => setTimeout(resolve, 140));

    if (options?.simulateError) {
      throw new Error('تعذر الاتصال بمصدر بيانات الدورات في الوقت الحالي.');
    }

    const normalizedQuery = normalizeArabicText(query.q ?? '');
    const page = Math.max(1, query.page ?? 1);
    const pageSize = Math.max(1, query.pageSize ?? 9);

    const scored: Array<{ course: Course; score: number }> = [];

    for (const course of this.courses) {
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

  async getCourseById(id: string): Promise<Course | null> {
    return this.courses.find((c) => c.id === id) ?? null;
  }

  async getRelatedCourses(course: Course, limit = 3): Promise<Course[]> {
    return this.courses
      .filter((c) => c.id !== course.id && (c.category === course.category || c.platform === course.platform))
      .slice(0, limit);
  }

  async getFeaturedCourses(limit = 6): Promise<Course[]> {
    const featured = this.courses.filter((c) => c.is_featured);
    if (featured.length >= limit) return featured.slice(0, limit);
    return this.courses.slice(0, limit);
  }

  async getDirectoryStats(): Promise<DirectoryStats> {
    const platforms = new Set(this.courses.map((c) => c.platform));
    const categories = new Set(this.courses.map((c) => c.category));
    const verifiedCount = this.courses.filter(
      (c) => c.verification_status === 'verified_from_source' || c.verification_status === 'recently_verified'
    ).length;
    const demoCount = this.courses.filter((c) => c.is_demo).length;
    const needsReviewCount = this.courses.filter((c) => c.verification_status === 'needs_review').length;

    const latestDate = this.courses
      .map((c) => c.last_verified_at)
      .filter((d): d is string => Boolean(d))
      .sort()
      .pop() ?? null;

    return {
      totalCourses: this.courses.length,
      totalPlatforms: platforms.size,
      totalCategories: categories.size,
      verifiedCount,
      demoCount,
      needsReviewCount,
      lastCatalogUpdate: latestDate,
    };
  }

  async getFilterOptions() {
    const categories = Array.from(new Set(this.courses.map((c) => c.category))).sort((a, b) =>
      a.localeCompare(b, 'ar')
    );
    const platforms = Array.from(new Set(this.courses.map((c) => c.platform))).sort((a, b) =>
      a.localeCompare(b, 'ar')
    );
    const languages = Array.from(new Set(this.courses.map((c) => c.language))).sort((a, b) =>
      a.localeCompare(b, 'ar')
    );

    return { categories, platforms, languages };
  }

  async getSuggestions(rawQuery: string, limit = 7): Promise<SearchSuggestion[]> {
    const normalized = normalizeArabicText(rawQuery);
    if (!normalized) return [];

    const suggestions: SearchSuggestion[] = [];
    const seen = new Set<string>();

    const categories = Array.from(new Set(this.courses.map((c) => c.category)));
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

    const platforms = Array.from(new Set(this.courses.map((c) => c.platform)));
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

    for (const course of this.courses) {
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
      for (const course of this.courses) {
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

  async getPlatforms(): Promise<PlatformInfo[]> {
    return PLATFORMS_DIRECTORY;
  }

  getSyncJobMetadata(): SyncJobMetadata {
    return {
      jobId: 'catalog-sync-scheduler-v1',
      status: 'not_configured',
      lastRunAt: null,
      nextScheduledRunAt: null,
      recordsChecked: 0,
      recordsUpdated: 0,
      errorsCount: 0,
      notes:
        'التحديث التلقائي غير مفعّل حاليًا لأن التطبيق يعمل على قاعدة بيانات محلية تجريبية دون خادم خلفي أو مفاتيح API للمنصات.',
    };
  }
}

// نقطة تبديل موحدة: يمكن استبدال DemoCourseProvider بمزود API/DB حقيقي لاحقًا
export const courseService: CourseDataProvider = new DemoCourseProvider();
