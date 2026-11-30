import type {
  CertificateStatus,
  ContentType,
  CostType,
  CourseFilterQuery,
  CourseLevel,
  DeliveryMode,
  DurationRange,
  SortOption,
  ViewMode,
} from '../types/course.ts';

export type AppPage =
  | 'home'
  | 'search'
  | 'advisor'
  | 'tracks'
  | 'favorites'
  | 'course'
  | 'about'
  | 'sources'
  | 'suggest'
  | 'legal';

export interface RouteState {
  page: AppPage;
  courseId?: string;
  trackId?: string;
  suggestCourseId?: string;
  query: CourseFilterQuery;
  viewMode: ViewMode;
}

const VALID_PAGES: AppPage[] = [
  'home',
  'search',
  'advisor',
  'tracks',
  'favorites',
  'course',
  'about',
  'sources',
  'suggest',
  'legal',
];

export function parseRouteFromLocation(): RouteState {
  if (typeof window === 'undefined') {
    return { page: 'home', query: {}, viewMode: 'grid' };
  }

  const params = new URLSearchParams(window.location.search);
  const rawPage = params.get('view') as AppPage | null;
  const page: AppPage = rawPage && VALID_PAGES.includes(rawPage) ? rawPage : 'home';

  const pageNum = Number.parseInt(params.get('p') ?? '1', 10);
  const viewModeParam = params.get('layout');

  const query: CourseFilterQuery = {
    q: params.get('q') ?? '',
    category: params.get('category') ?? 'all',
    platform: params.get('platform') ?? 'all',
    cost_type: (params.get('cost') as CostType | 'all') ?? 'all',
    language: params.get('lang') ?? 'all',
    duration: (params.get('duration') as DurationRange) ?? 'all',
    certificate_status: (params.get('cert') as CertificateStatus | 'all') ?? 'all',
    level: (params.get('level') as CourseLevel | 'all') ?? 'all',
    content_type: (params.get('type') as ContentType | 'all') ?? 'all',
    delivery_mode: (params.get('mode') as DeliveryMode | 'all') ?? 'all',
    sort: (params.get('sort') as SortOption) ?? 'relevance',
    page: Number.isFinite(pageNum) && pageNum > 0 ? pageNum : 1,
    pageSize: 9,
  };

  return {
    page,
    courseId: params.get('id') ?? undefined,
    trackId: params.get('track') ?? undefined,
    suggestCourseId: params.get('refCourse') ?? undefined,
    query,
    viewMode: viewModeParam === 'list' ? 'list' : 'grid',
  };
}

export function buildSearchString(state: RouteState): string {
  const params = new URLSearchParams();

  if (state.page !== 'home') {
    params.set('view', state.page);
  }

  if (state.page === 'course' && state.courseId) {
    params.set('id', state.courseId);
  }

  if (state.page === 'tracks' && state.trackId) {
    params.set('track', state.trackId);
  }

  if (state.page === 'suggest' && state.suggestCourseId) {
    params.set('refCourse', state.suggestCourseId);
  }

  if (state.page === 'search') {
    const q = state.query;
    if (q.q && q.q.trim()) params.set('q', q.q.trim());
    if (q.category && q.category !== 'all') params.set('category', q.category);
    if (q.platform && q.platform !== 'all') params.set('platform', q.platform);
    if (q.cost_type && q.cost_type !== 'all') params.set('cost', q.cost_type);
    if (q.language && q.language !== 'all') params.set('lang', q.language);
    if (q.duration && q.duration !== 'all') params.set('duration', q.duration);
    if (q.certificate_status && q.certificate_status !== 'all') params.set('cert', q.certificate_status);
    if (q.level && q.level !== 'all') params.set('level', q.level);
    if (q.content_type && q.content_type !== 'all') params.set('type', q.content_type);
    if (q.delivery_mode && q.delivery_mode !== 'all') params.set('mode', q.delivery_mode);
    if (q.sort && q.sort !== 'relevance') params.set('sort', q.sort);
    if (q.page && q.page > 1) params.set('p', String(q.page));
    if (state.viewMode === 'list') params.set('layout', 'list');
  }

  const str = params.toString();
  const basePath = typeof window !== 'undefined' ? window.location.pathname : '/';
  return str ? `?${str}` : basePath;
}

