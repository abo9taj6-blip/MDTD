import type {
  Course,
  CourseFilterQuery,
  CourseRecommendationCriteria,
  CourseRecommendationItem,
  CourseSearchResponse,
  CourseSuggestionPayload,
  CourseSuggestionRecord,
  DirectoryStats,
  LiveCourseSearchQuery,
  LiveCourseSearchResponse,
  PlatformInfo,
  SyncJobMetadata,
} from '../types/course.ts';
import type { SearchSuggestion } from './searchEngine.ts';

export type { SearchSuggestion };

export interface CourseDataProvider {
  readonly providerName: string;
  readonly isLiveConnected: boolean;
  searchCourses(query: CourseFilterQuery): Promise<CourseSearchResponse>;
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
  recommendCourses(
    criteria: CourseRecommendationCriteria,
    limit?: number
  ): Promise<{ items: CourseRecommendationItem[]; totalMatching: number }>;
  searchLivePlatforms(query: LiveCourseSearchQuery): Promise<LiveCourseSearchResponse>;
  submitSuggestion(payload: CourseSuggestionPayload): Promise<CourseSuggestionRecord>;
  getSyncJobMetadata(): SyncJobMetadata;
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!res.ok) {
    let message = 'تعذر الاتصال بخدمة البيانات حاليًا.';
    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error) message = body.error;
    } catch {
      // احتفظ بالرسالة الافتراضية
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

class ApiCourseProvider implements CourseDataProvider {
  readonly providerName = 'خادم دليل MDTD الرسمي (/api)';
  readonly isLiveConnected = true;

  async searchCourses(query: CourseFilterQuery): Promise<CourseSearchResponse> {
    const params = new URLSearchParams();
    if (query.q?.trim()) params.set('q', query.q.trim());
    if (query.category && query.category !== 'all') params.set('category', query.category);
    if (query.platform && query.platform !== 'all') params.set('platform', query.platform);
    if (query.cost_type && query.cost_type !== 'all') params.set('cost', query.cost_type);
    if (query.language && query.language !== 'all') params.set('lang', query.language);
    if (query.duration && query.duration !== 'all') params.set('duration', query.duration);
    if (query.certificate_status && query.certificate_status !== 'all')
      params.set('cert', query.certificate_status);
    if (query.level && query.level !== 'all') params.set('level', query.level);
    if (query.content_type && query.content_type !== 'all') params.set('type', query.content_type);
    if (query.delivery_mode && query.delivery_mode !== 'all') params.set('mode', query.delivery_mode);
    if (query.sort) params.set('sort', query.sort);
    if (query.page) params.set('p', String(query.page));
    if (query.pageSize) params.set('pageSize', String(query.pageSize));

    return fetchJson<CourseSearchResponse>(`/api/courses?${params.toString()}`);
  }

  private readonly clientLiveCache = new Map<string, Course>();

  async getCourseById(id: string): Promise<Course | null> {
    if (!id.trim()) return null;
    try {
      const data = await fetchJson<{ course: Course }>(`/api/courses/${encodeURIComponent(id)}`);
      return data.course;
    } catch {
      return this.clientLiveCache.get(id) ?? null;
    }
  }

  async getRelatedCourses(course: Course, limit = 3): Promise<Course[]> {
    try {
      const data = await fetchJson<{ related: Course[] }>(
        `/api/courses/${encodeURIComponent(course.id)}?limit=${limit}`
      );
      return data.related ?? [];
    } catch {
      return [];
    }
  }

  async getFeaturedCourses(limit = 6): Promise<Course[]> {
    const data = await fetchJson<{ items: Course[] }>(`/api/courses/featured?limit=${limit}`);
    return data.items;
  }

  async getDirectoryStats(): Promise<DirectoryStats> {
    const data = await fetchJson<{ stats: DirectoryStats }>('/api/stats');
    return data.stats;
  }

  async getFilterOptions() {
    return fetchJson<{
      categories: string[];
      platforms: string[];
      languages: string[];
    }>('/api/courses/filters');
  }

  async getSuggestions(rawQuery: string, limit = 7): Promise<SearchSuggestion[]> {
    const trimmed = rawQuery.trim();
    if (!trimmed) return [];
    const data = await fetchJson<{ items: SearchSuggestion[] }>(
      `/api/courses/suggestions?q=${encodeURIComponent(trimmed)}&limit=${limit}`
    );
    return data.items;
  }

  async getPlatforms(): Promise<PlatformInfo[]> {
    const data = await fetchJson<{ items: PlatformInfo[] }>('/api/platforms');
    return data.items;
  }

  async recommendCourses(
    criteria: CourseRecommendationCriteria,
    limit = 6
  ): Promise<{ items: CourseRecommendationItem[]; totalMatching: number }> {
    return fetchJson<{ items: CourseRecommendationItem[]; totalMatching: number }>(
      '/api/courses/recommend',
      {
        method: 'POST',
        body: JSON.stringify({ ...criteria, limit }),
      }
    );
  }

  async searchLivePlatforms(query: LiveCourseSearchQuery): Promise<LiveCourseSearchResponse> {
    const response = await fetchJson<LiveCourseSearchResponse>('/api/courses/live-search', {
      method: 'POST',
      body: JSON.stringify(query),
    });
    for (const item of response.items) {
      this.clientLiveCache.set(item.id, item);
    }
    return response;
  }

  async submitSuggestion(payload: CourseSuggestionPayload): Promise<CourseSuggestionRecord> {
    const data = await fetchJson<{ record: CourseSuggestionRecord }>('/api/suggestions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.record;
  }

  getSyncJobMetadata(): SyncJobMetadata {
    return {
      jobId: 'catalog-sync-scheduler-v1',
      status: 'idle',
      lastRunAt: null,
      nextScheduledRunAt: null,
      recordsChecked: 0,
      recordsUpdated: 0,
      errorsCount: 0,
      notes: 'خادم الدليل متصل عبر /api وتُخزّن مساهمات التصحيح والاقتراح على الخادم.',
    };
  }
}

export const courseService: CourseDataProvider = new ApiCourseProvider();
