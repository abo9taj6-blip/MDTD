import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Globe,
  LayoutGrid,
  List,
  RefreshCw,
  RotateCcw,
  SearchX,
  Share2,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { CourseCard } from '../components/CourseCard';
import { SearchBar } from '../components/SearchBar';
import { courseService, SearchSuggestion } from '../services/courseService';
import {
  CertificateStatus,
  ContentType,
  CostType,
  Course,
  CourseFilterQuery,
  CourseLevel,
  DeliveryMode,
  DurationRange,
  LiveCourseSearchResponse,
  SortOption,
  ViewMode,
} from '../types/course';
import {
  getCertificateLabel,
  getContentTypeLabel,
  getCostShortLabel,
  getDeliveryModeLabel,
  getLevelLabel,
  safeExternalUrl,
} from '../utils/arabicLabels';

interface SearchPageProps {
  query: CourseFilterQuery;
  viewMode: ViewMode;
  onUpdateQuery: (next: CourseFilterQuery, resetPage?: boolean) => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onSelectCourse: (courseId: string) => void;
  onNavigateAdvisor: () => void;
  favoriteIds: string[];
  onToggleFavorite: (courseId: string) => void;
}

const DURATION_OPTIONS: Array<{ value: DurationRange; label: string }> = [
  { value: 'all', label: 'جميع المدد' },
  { value: 'short', label: 'قصيرة (أقل من 10 ساعات)' },
  { value: 'medium', label: 'متوسطة (10 – 40 ساعة)' },
  { value: 'long', label: 'طويلة (أكثر من 40 ساعة)' },
  { value: 'unspecified', label: 'مدة غير محددة' },
];

const COST_OPTIONS: Array<{ value: CostType | 'all'; label: string }> = [
  { value: 'all', label: 'الكل' },
  { value: 'free', label: 'مجانية' },
  { value: 'audit_free_paid_cert', label: 'مجانية للتعلّم · شهادة مدفوعة' },
  { value: 'paid', label: 'مدفوعة' },
  { value: 'unspecified', label: 'غير محدد' },
];

const CERT_OPTIONS: Array<{ value: CertificateStatus | 'all'; label: string }> = [
  { value: 'all', label: 'الكل' },
  { value: 'available', label: 'شهادة متاحة' },
  { value: 'unavailable', label: 'دون شهادة' },
  { value: 'unspecified', label: 'غير محدد' },
];

const LEVEL_OPTIONS: Array<{ value: CourseLevel | 'all'; label: string }> = [
  { value: 'all', label: 'جميع المستويات' },
  { value: 'beginner', label: 'مبتدئ' },
  { value: 'intermediate', label: 'متوسط' },
  { value: 'advanced', label: 'متقدم' },
  { value: 'unspecified', label: 'غير محدد' },
];

const TYPE_OPTIONS: Array<{ value: ContentType | 'all'; label: string }> = [
  { value: 'all', label: 'جميع الأنواع' },
  { value: 'course', label: 'دورة تدريبية' },
  { value: 'track', label: 'مسار تدريبي' },
  { value: 'program', label: 'برنامج متكامل' },
  { value: 'professional_certificate', label: 'شهادة مهنية' },
  { value: 'unspecified', label: 'غير محدد' },
];

const MODE_OPTIONS: Array<{ value: DeliveryMode | 'all'; label: string }> = [
  { value: 'all', label: 'جميع الأنماط' },
  { value: 'self_paced', label: 'تعلّم ذاتي مرن' },
  { value: 'scheduled', label: 'تعلّم مجدول' },
  { value: 'hybrid', label: 'تعلّم مدمج' },
  { value: 'unspecified', label: 'غير محدد' },
];

const PLATFORM_DIRECT_SEARCH: Array<{
  name: string;
  buildUrl: (q: string) => string;
}> = [
  { name: 'Coursera', buildUrl: (q) => `https://www.coursera.org/search?query=${encodeURIComponent(q)}` },
  { name: 'Microsoft Learn', buildUrl: (q) => `https://learn.microsoft.com/ar-sa/training/browse/?terms=${encodeURIComponent(q)}` },
  { name: 'edX', buildUrl: (q) => `https://www.edx.org/search?q=${encodeURIComponent(q)}` },
  { name: 'Udemy', buildUrl: (q) => `https://www.udemy.com/courses/search/?q=${encodeURIComponent(q)}` },
  { name: 'إدراك', buildUrl: (q) => `https://www.edraak.org/courses/?q=${encodeURIComponent(q)}` },
  { name: 'رواق', buildUrl: (q) => `https://www.rwaq.org/courses?search=${encodeURIComponent(q)}` },
  { name: 'أكاديمية حسوب', buildUrl: (q) => `https://academy.hsoub.com/search/?q=${encodeURIComponent(q)}` },
  { name: 'FutureLearn', buildUrl: (q) => `https://www.futurelearn.com/search?q=${encodeURIComponent(q)}` },
];

type PaginationItem = number | 'ellipsis-start' | 'ellipsis-end';

function getVisiblePageNumbers(currentPage: number, totalPages: number): PaginationItem[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }
  const items: PaginationItem[] = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) items.push('ellipsis-start');
  for (let p = start; p <= end; p++) {
    items.push(p);
  }
  if (end < totalPages - 1) items.push('ellipsis-end');
  items.push(totalPages);
  return items;
}

interface FilterControlsPanelProps {
  query: CourseFilterQuery;
  filterOptions: {
    categories: string[];
    platforms: string[];
    languages: string[];
  };
  activeFilterCount: number;
  advancedOpen: boolean;
  advancedActiveCount: number;
  forceExpanded?: boolean;
  idPrefix: string;
  onToggleAdvanced: () => void;
  onResetFilters: () => void;
  onUpdateQuery: (next: CourseFilterQuery, resetPage?: boolean) => void;
}

const FilterControlsPanel: React.FC<FilterControlsPanelProps> = ({
  query,
  filterOptions,
  activeFilterCount,
  advancedOpen,
  advancedActiveCount,
  forceExpanded = false,
  idPrefix,
  onToggleAdvanced,
  onResetFilters,
  onUpdateQuery,
}) => {
  const showAdvanced = forceExpanded || advancedOpen;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
        <h2 className="font-display text-base font-bold text-[var(--color-ink)]">تصفية النتائج</h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-danger)] transition-colors duration-200 hover:underline"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>مسح الكل ({activeFilterCount})</span>
          </button>
        )}
      </div>

      {/* الفلاتر الأساسية الأربعة */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor={`${idPrefix}-category`} className="block text-xs font-semibold text-[var(--color-ink)]">
            التخصص
          </label>
          <select
            id={`${idPrefix}-category`}
            value={query.category ?? 'all'}
            onChange={(e) => onUpdateQuery({ ...query, category: e.target.value, page: 1 }, true)}
            className="h-10 w-full rounded-[10px] border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/40 focus:border-[var(--color-brand)] focus:outline-none"
          >
            <option value="all">جميع التخصصات</option>
            {filterOptions.categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`${idPrefix}-language`} className="block text-xs font-semibold text-[var(--color-ink)]">
            اللغة
          </label>
          <select
            id={`${idPrefix}-language`}
            value={query.language ?? 'all'}
            onChange={(e) => onUpdateQuery({ ...query, language: e.target.value, page: 1 }, true)}
            className="h-10 w-full rounded-[10px] border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/40 focus:border-[var(--color-brand)] focus:outline-none"
          >
            <option value="all">جميع اللغات</option>
            {filterOptions.languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`${idPrefix}-cost`} className="block text-xs font-semibold text-[var(--color-ink)]">
            التكلفة
          </label>
          <select
            id={`${idPrefix}-cost`}
            value={query.cost_type ?? 'all'}
            onChange={(e) =>
              onUpdateQuery({ ...query, cost_type: e.target.value as CostType | 'all', page: 1 }, true)
            }
            className="h-10 w-full rounded-[10px] border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/40 focus:border-[var(--color-brand)] focus:outline-none"
          >
            {COST_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`${idPrefix}-cert`} className="block text-xs font-semibold text-[var(--color-ink)]">
            حالة الشهادة
          </label>
          <select
            id={`${idPrefix}-cert`}
            value={query.certificate_status ?? 'all'}
            onChange={(e) =>
              onUpdateQuery(
                { ...query, certificate_status: e.target.value as CertificateStatus | 'all', page: 1 },
                true
              )
            }
            className="h-10 w-full rounded-[10px] border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/40 focus:border-[var(--color-brand)] focus:outline-none"
          >
            {CERT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* الفلاتر الإضافية القابلة للطي */}
      <div className="border-t border-[var(--color-surface-muted)] pt-3">
        {!forceExpanded && (
          <button
            type="button"
            onClick={onToggleAdvanced}
            aria-expanded={showAdvanced}
            className="flex h-10 w-full items-center justify-between rounded-[10px] border border-[var(--color-border)] bg-white px-3 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/40 hover:text-[var(--color-brand)]"
          >
            <span>
              كل الفلاتر
              {advancedActiveCount > 0 && (
                <span className="mr-1.5 tabular-nums text-[var(--color-brand)]">
                  ({advancedActiveCount})
                </span>
              )}
            </span>
            {showAdvanced ? (
              <ChevronUp className="h-4 w-4 text-[var(--color-ink-muted)]" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[var(--color-ink-muted)]" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        )}

        {showAdvanced && (
          <div className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor={`${idPrefix}-platform`} className="block text-xs font-semibold text-[var(--color-ink)]">
                المنصة المقدمة
              </label>
              <select
                id={`${idPrefix}-platform`}
                value={query.platform ?? 'all'}
                onChange={(e) => onUpdateQuery({ ...query, platform: e.target.value, page: 1 }, true)}
                className="h-10 w-full rounded-[10px] border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/40 focus:border-[var(--color-brand)] focus:outline-none"
              >
                <option value="all">جميع المنصات</option>
                {filterOptions.platforms.map((plat) => (
                  <option key={plat} value={plat}>
                    {plat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={`${idPrefix}-duration`} className="block text-xs font-semibold text-[var(--color-ink)]">
                المدة وعدد الساعات
              </label>
              <select
                id={`${idPrefix}-duration`}
                value={query.duration ?? 'all'}
                onChange={(e) =>
                  onUpdateQuery({ ...query, duration: e.target.value as DurationRange, page: 1 }, true)
                }
                className="h-10 w-full rounded-[10px] border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/40 focus:border-[var(--color-brand)] focus:outline-none"
              >
                {DURATION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={`${idPrefix}-level`} className="block text-xs font-semibold text-[var(--color-ink)]">
                مستوى الدورة
              </label>
              <select
                id={`${idPrefix}-level`}
                value={query.level ?? 'all'}
                onChange={(e) =>
                  onUpdateQuery({ ...query, level: e.target.value as CourseLevel | 'all', page: 1 }, true)
                }
                className="h-10 w-full rounded-[10px] border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/40 focus:border-[var(--color-brand)] focus:outline-none"
              >
                {LEVEL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={`${idPrefix}-type`} className="block text-xs font-semibold text-[var(--color-ink)]">
                نوع التدريب
              </label>
              <select
                id={`${idPrefix}-type`}
                value={query.content_type ?? 'all'}
                onChange={(e) =>
                  onUpdateQuery(
                    { ...query, content_type: e.target.value as ContentType | 'all', page: 1 },
                    true
                  )
                }
                className="h-10 w-full rounded-[10px] border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/40 focus:border-[var(--color-brand)] focus:outline-none"
              >
                {TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={`${idPrefix}-mode`} className="block text-xs font-semibold text-[var(--color-ink)]">
                نمط التعلم
              </label>
              <select
                id={`${idPrefix}-mode`}
                value={query.delivery_mode ?? 'all'}
                onChange={(e) =>
                  onUpdateQuery(
                    { ...query, delivery_mode: e.target.value as DeliveryMode | 'all', page: 1 },
                    true
                  )
                }
                className="h-10 w-full rounded-[10px] border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/40 focus:border-[var(--color-brand)] focus:outline-none"
              >
                {MODE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const SearchPage: React.FC<SearchPageProps> = ({
  query,
  viewMode,
  onUpdateQuery,
  onChangeViewMode,
  onSelectCourse,
  onNavigateAdvisor,
  favoriteIds,
  onToggleFavorite,
}) => {
  const [inputText, setInputText] = useState(query.q ?? '');
  const [results, setResults] = useState<Course[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const mobileFilterBtnRef = useRef<HTMLButtonElement>(null);
  const wasMobileFiltersOpenRef = useRef(false);

  const trimmedQuery = (query.q ?? '').trim();
  const [searchScope, setSearchScope] = useState<'smart' | 'catalog'>(() =>
    trimmedQuery.length >= 2 ? 'smart' : 'catalog'
  );
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveData, setLiveData] = useState<LiveCourseSearchResponse | null>(null);
  const liveRequestIdRef = useRef(0);
  const lastLiveKeyRef = useRef<string>('');

  const hasAdvancedActive = Boolean(
    (query.platform && query.platform !== 'all') ||
      (query.duration && query.duration !== 'all') ||
      (query.level && query.level !== 'all') ||
      (query.content_type && query.content_type !== 'all') ||
      (query.delivery_mode && query.delivery_mode !== 'all')
  );
  const [advancedOpen, setAdvancedOpen] = useState(hasAdvancedActive);

  // منع تداخل الطلبات وإظهار نتائج قديمة عند تغيير الفلاتر بسرعة
  const requestIdRef = useRef(0);

  const [filterOptions, setFilterOptions] = useState<{
    categories: string[];
    platforms: string[];
    languages: string[];
  }>({
    categories: [],
    platforms: [],
    languages: [],
  });

  useEffect(() => {
    setInputText(query.q ?? '');
    if ((query.q ?? '').trim().length >= 2) {
      setSearchScope('smart');
    } else if ((query.q ?? '').trim().length === 0) {
      setSearchScope('catalog');
    }
  }, [query.q]);

  useEffect(() => {
    if (hasAdvancedActive) setAdvancedOpen(true);
  }, [hasAdvancedActive]);

  useEffect(() => {
    courseService
      .getFilterOptions()
      .then(setFilterOptions)
      .catch(() => {
        // تتولى قائمة النتائج عرض حالة التعذر وإعادة المحاولة
      });
  }, []);

  useEffect(() => {
    if (!mobileFiltersOpen) {
      if (wasMobileFiltersOpenRef.current) {
        mobileFilterBtnRef.current?.focus();
      }
      wasMobileFiltersOpenRef.current = false;
      return;
    }
    wasMobileFiltersOpenRef.current = true;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileFiltersOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileFiltersOpen]);

  const fetchResults = async () => {
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await courseService.searchCourses(query);
      if (reqId !== requestIdRef.current) return;
      setResults(response.items);
      setTotal(response.total);
      setTotalPages(response.totalPages);
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'حدث خطأ أثناء تحميل بيانات الدورات. يرجى المحاولة مجددًا.'
      );
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  };

  const fetchLivePlatforms = async (forceRefresh = false) => {
    const qText = (query.q ?? '').trim();
    if (qText.length < 2) {
      setLiveData(null);
      setLiveError(null);
      setLiveLoading(false);
      return;
    }

    const cacheKey = JSON.stringify({
      q: qText,
      category: query.category ?? 'all',
      language: query.language ?? 'all',
      cost_type: query.cost_type ?? 'all',
      certificate_status: query.certificate_status ?? 'all',
      duration: query.duration ?? 'all',
      level: query.level ?? 'all',
      content_type: query.content_type ?? 'all',
      delivery_mode: query.delivery_mode ?? 'all',
      platform: query.platform ?? 'all',
      sort: query.sort ?? 'relevance',
    });

    if (!forceRefresh && lastLiveKeyRef.current === cacheKey && liveData) {
      return;
    }

    const reqId = ++liveRequestIdRef.current;
    setLiveLoading(true);
    setLiveError(null);
    try {
      const response = await courseService.searchLivePlatforms({
        q: qText,
        category: query.category ?? 'all',
        language: query.language ?? 'all',
        cost_type: query.cost_type ?? 'all',
        certificate_status: query.certificate_status ?? 'all',
        duration: query.duration ?? 'all',
        level: query.level ?? 'all',
        content_type: query.content_type ?? 'all',
        delivery_mode: query.delivery_mode ?? 'all',
        platform: query.platform ?? 'all',
        sort: query.sort ?? 'relevance',
      });
      if (reqId !== liveRequestIdRef.current) return;
      lastLiveKeyRef.current = cacheKey;
      setLiveData(response);
    } catch (err) {
      if (reqId !== liveRequestIdRef.current) return;
      setLiveError(
        err instanceof Error
          ? err.message
          : 'تعذر إتمام البحث الذكي في المنصات التدريبية حاليًا.'
      );
    } finally {
      if (reqId === liveRequestIdRef.current) {
        setLiveLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    query.q,
    query.category,
    query.platform,
    query.cost_type,
    query.language,
    query.duration,
    query.certificate_status,
    query.level,
    query.content_type,
    query.delivery_mode,
    query.sort,
    query.page,
  ]);

  useEffect(() => {
    if (searchScope !== 'smart') return;
    if (trimmedQuery.length < 2) {
      setLiveData(null);
      setLiveError(null);
      return;
    }
    fetchLivePlatforms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    searchScope,
    trimmedQuery,
    query.category,
    query.language,
    query.cost_type,
    query.certificate_status,
    query.duration,
    query.level,
    query.content_type,
    query.delivery_mode,
    query.platform,
    query.sort,
  ]);

  const activeFilters = useMemo(() => {
    const list: Array<{ key: keyof CourseFilterQuery; label: string }> = [];
    if (query.q?.trim()) list.push({ key: 'q', label: `البحث: «${query.q.trim()}»` });
    if (query.category && query.category !== 'all')
      list.push({ key: 'category', label: `التخصص: ${query.category}` });
    if (query.language && query.language !== 'all')
      list.push({ key: 'language', label: `اللغة: ${query.language}` });
    if (query.cost_type && query.cost_type !== 'all')
      list.push({ key: 'cost_type', label: `التكلفة: ${getCostShortLabel(query.cost_type)}` });
    if (query.certificate_status && query.certificate_status !== 'all')
      list.push({
        key: 'certificate_status',
        label: `الشهادة: ${getCertificateLabel(query.certificate_status)}`,
      });
    if (query.platform && query.platform !== 'all')
      list.push({ key: 'platform', label: `المنصة: ${query.platform}` });
    if (query.duration && query.duration !== 'all') {
      const durLabel = DURATION_OPTIONS.find((d) => d.value === query.duration)?.label ?? '';
      list.push({ key: 'duration', label: `المدة: ${durLabel}` });
    }
    if (query.level && query.level !== 'all')
      list.push({ key: 'level', label: `المستوى: ${getLevelLabel(query.level)}` });
    if (query.content_type && query.content_type !== 'all')
      list.push({ key: 'content_type', label: `النوع: ${getContentTypeLabel(query.content_type)}` });
    if (query.delivery_mode && query.delivery_mode !== 'all')
      list.push({
        key: 'delivery_mode',
        label: `النمط: ${getDeliveryModeLabel(query.delivery_mode)}`,
      });
    return list;
  }, [query]);

  const advancedActiveCount = useMemo(() => {
    let count = 0;
    if (query.platform && query.platform !== 'all') count++;
    if (query.duration && query.duration !== 'all') count++;
    if (query.level && query.level !== 'all') count++;
    if (query.content_type && query.content_type !== 'all') count++;
    if (query.delivery_mode && query.delivery_mode !== 'all') count++;
    return count;
  }, [query]);

  const handleResetFilters = () => {
    setInputText('');
    onUpdateQuery(
      {
        q: '',
        category: 'all',
        platform: 'all',
        cost_type: 'all',
        language: 'all',
        duration: 'all',
        certificate_status: 'all',
        level: 'all',
        content_type: 'all',
        delivery_mode: 'all',
        sort: query.sort ?? 'relevance',
        page: 1,
      },
      true
    );
  };

  const handleRemoveSingleFilter = (key: keyof CourseFilterQuery) => {
    if (key === 'q') {
      setInputText('');
      onUpdateQuery({ ...query, q: '', page: 1 }, true);
    } else {
      onUpdateQuery({ ...query, [key]: 'all', page: 1 }, true);
    }
  };

  const handleShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleSuggestion = (item: SearchSuggestion) => {
    if (item.type === 'course' && item.courseId) {
      onSelectCourse(item.courseId);
      return;
    }
    if (item.type === 'category') {
      onUpdateQuery({ ...query, category: item.value, page: 1 }, true);
      return;
    }
    if (item.type === 'platform') {
      onUpdateQuery({ ...query, platform: item.value, page: 1 }, true);
      return;
    }
    setInputText(item.value);
    onUpdateQuery({ ...query, q: item.value, page: 1 }, true);
  };

  const currentPage = query.page ?? 1;
  const visiblePages = useMemo(
    () => getVisiblePageNumbers(currentPage, totalPages),
    [currentPage, totalPages]
  );

  const extraCatalogResults = useMemo(() => {
    const liveIds = new Set(liveData?.items.map((c) => c.id) ?? []);
    return results.filter((c) => !liveIds.has(c.id)).slice(0, 4);
  }, [liveData, results]);

  const isFreeQuickActive = query.cost_type === 'free';
  const isArabicQuickActive = query.language === 'العربية';
  const isCertQuickActive = query.certificate_status === 'available';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* ترويسة البحث */}
      <div className="space-y-4 border-b border-[var(--color-border)] pb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
              محرك البحث عن الدورات
            </h1>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
              ابحث ذكيًا في المنصات التدريبية العالمية والعربية أو تصفّح الدليل المفهرس بالتفصيل.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={onNavigateAdvisor}
              className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-[var(--color-brand)]/30 bg-[var(--color-brand-soft)] px-3.5 text-xs font-semibold text-[var(--color-brand)] whitespace-nowrap transition-colors duration-200 hover:bg-[var(--color-brand)] hover:text-white"
            >
              <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>اقترح لي دورة</span>
            </button>

            <button
              type="button"
              onClick={handleShareUrl}
              className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-white px-3.5 text-xs font-semibold text-[var(--color-ink)] whitespace-nowrap transition-colors duration-200 hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]"
            >
              {copiedLink ? (
                <>
                  <Check className="h-[18px] w-[18px] text-[var(--color-brand)]" strokeWidth={1.75} aria-hidden="true" />
                  <span className="text-[var(--color-brand)]">تم نسخ رابط البحث</span>
                </>
              ) : (
                <>
                  <Share2 className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                  <span>مشاركة رابط البحث</span>
                </>
              )}
            </button>
          </div>
        </div>

        <SearchBar
          value={inputText}
          onChange={setInputText}
          onSubmit={(q) => {
            if (q.trim().length >= 2) {
              setSearchScope('smart');
            }
            onUpdateQuery({ ...query, q, page: 1 }, true);
          }}
          onSelectSuggestion={handleSuggestion}
          placeholder="ابحث عن أي دورة أو مهارة (مثلاً: React Native، إدارة المشاريع، الذكاء الاصطناعي)..."
          size="compact"
        />

        {/* مبدّل نطاق البحث */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div
            role="tablist"
            aria-label="نطاق البحث"
            className="inline-flex rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={searchScope === 'smart'}
              onClick={() => setSearchScope('smart')}
              className={`inline-flex h-9 items-center gap-2 rounded-[9px] px-4 text-xs font-bold transition-all duration-150 ${
                searchScope === 'smart'
                  ? 'bg-[var(--color-brand)] text-white shadow-xs'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              <Globe className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>بحث ذكي عبر المنصات</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={searchScope === 'catalog'}
              onClick={() => setSearchScope('catalog')}
              className={`inline-flex h-9 items-center gap-2 rounded-[9px] px-4 text-xs font-bold transition-all duration-150 ${
                searchScope === 'catalog'
                  ? 'bg-white text-[var(--color-brand)] shadow-xs'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>الدليل المفهرس</span>
            </button>
          </div>

          <p className="text-xs text-[var(--color-ink-muted)]">
            {searchScope === 'smart'
              ? 'يبحث في فهرس Coursera وMicrosoft Learn (عربي) ودليل MDTD (14 منصة)'
              : 'تصفية فورية للدورات المفهرسة داخل دليل MDTD'}
          </p>
        </div>
      </div>

      {/* الشبكة الرئيسية */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside aria-label="خيارات التصفية" className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
            <FilterControlsPanel
              query={query}
              filterOptions={filterOptions}
              activeFilterCount={activeFilters.length}
              advancedOpen={advancedOpen}
              advancedActiveCount={advancedActiveCount}
              idPrefix="desktop-filter"
              onToggleAdvanced={() => setAdvancedOpen((prev) => !prev)}
              onResetFilters={handleResetFilters}
              onUpdateQuery={onUpdateQuery}
            />
          </div>
        </aside>

        <div className="space-y-5 lg:col-span-9">
          {/* شريط الأدوات الموحد */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
            <div className="flex items-center gap-3">
              <button
                ref={mobileFilterBtnRef}
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-white px-3.5 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)] lg:hidden"
              >
                <SlidersHorizontal className="h-[18px] w-[18px] text-[var(--color-brand)]" strokeWidth={1.75} aria-hidden="true" />
                <span>الفلاتر</span>
                {activeFilters.length > 0 && (
                  <span className="tabular-nums text-[var(--color-brand)]">
                    ({activeFilters.length})
                  </span>
                )}
              </button>

              <p className="text-sm text-[var(--color-ink-muted)]">
                {searchScope === 'smart' ? (
                  liveLoading ? (
                    <span>جارٍ البحث الذكي عبر المنصات التدريبية...</span>
                  ) : liveData ? (
                    <>
                      نتائج المنصات:{' '}
                      <strong className="font-bold text-[var(--color-brand)] tabular-nums">
                        {liveData.items.length}
                      </strong>{' '}
                      دورة
                      {total > 0 ? ` · +${total} في الدليل` : ''}
                    </>
                  ) : (
                    <span>اكتب أي مهارة للبحث في المنصات</span>
                  )
                ) : loading ? (
                  <span>يجري تحديث النتائج...</span>
                ) : (
                  <>
                    عدد النتائج:{' '}
                    <strong className="font-bold text-[var(--color-brand)] tabular-nums">
                      {total}
                    </strong>{' '}
                    دورة
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="sort-select" className="text-xs font-medium text-[var(--color-ink-muted)]">
                  الترتيب:
                </label>
                <select
                  id="sort-select"
                  value={query.sort ?? 'relevance'}
                  onChange={(e) =>
                    onUpdateQuery({ ...query, sort: e.target.value as SortOption, page: 1 }, true)
                  }
                  className="h-10 rounded-[10px] border border-[var(--color-border)] bg-white px-3 text-xs font-medium text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/40 focus:border-[var(--color-brand)] focus:outline-none"
                >
                  <option value="relevance">الأكثر صلة</option>
                  <option value="newest_verified">الأحدث تحديثًا</option>
                  <option value="shortest">الأقصر مدة</option>
                  <option value="price_asc">التكلفة (الأقل أولاً)</option>
                </select>
              </div>

              <div
                role="group"
                aria-label="طريقة عرض النتائج"
                className="flex items-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-canvas)] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => onChangeViewMode('grid')}
                  aria-pressed={viewMode === 'grid'}
                  aria-label="عرض البطاقات"
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-[8px] transition-colors duration-200 ${
                    viewMode === 'grid'
                      ? 'bg-white text-[var(--color-brand)] shadow-xs'
                      : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  <LayoutGrid className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeViewMode('list')}
                  aria-pressed={viewMode === 'list'}
                  aria-label="عرض القائمة"
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-[8px] transition-colors duration-200 ${
                    viewMode === 'list'
                      ? 'bg-white text-[var(--color-brand)] shadow-xs'
                      : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  <List className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* اختصارات تصفية سريعة */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="اختصارات تصفية سريعة">
            <span className="text-xs font-medium text-[var(--color-ink-muted)]">وصول سريع:</span>
            <button
              type="button"
              aria-pressed={isFreeQuickActive}
              onClick={() =>
                onUpdateQuery({ ...query, cost_type: isFreeQuickActive ? 'all' : 'free', page: 1 }, true)
              }
              className={`inline-flex h-8 items-center rounded-[10px] border px-3 text-xs font-semibold transition-colors duration-200 ${
                isFreeQuickActive
                  ? 'border-[var(--color-brand)] bg-[var(--color-brand)] text-white'
                  : 'border-[var(--color-border)] bg-white text-[var(--color-ink)] hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]'
              }`}
            >
              مجانية
            </button>
            <button
              type="button"
              aria-pressed={isArabicQuickActive}
              onClick={() =>
                onUpdateQuery({ ...query, language: isArabicQuickActive ? 'all' : 'العربية', page: 1 }, true)
              }
              className={`inline-flex h-8 items-center rounded-[10px] border px-3 text-xs font-semibold transition-colors duration-200 ${
                isArabicQuickActive
                  ? 'border-[var(--color-brand)] bg-[var(--color-brand)] text-white'
                  : 'border-[var(--color-border)] bg-white text-[var(--color-ink)] hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]'
              }`}
            >
              بالعربية
            </button>
            <button
              type="button"
              aria-pressed={isCertQuickActive}
              onClick={() =>
                onUpdateQuery(
                  { ...query, certificate_status: isCertQuickActive ? 'all' : 'available', page: 1 },
                  true
                )
              }
              className={`inline-flex h-8 items-center rounded-[10px] border px-3 text-xs font-semibold transition-colors duration-200 ${
                isCertQuickActive
                  ? 'border-[var(--color-brand)] bg-[var(--color-brand)] text-white'
                  : 'border-[var(--color-border)] bg-white text-[var(--color-ink)] hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]'
              }`}
            >
              شهادة متاحة
            </button>
          </div>

          {/* شارات الفلاتر النشطة */}
          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[var(--color-ink-muted)]">الفلاتر النشطة:</span>
              {activeFilters.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => handleRemoveSingleFilter(f.key)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[10px] border border-[var(--color-brand)]/25 bg-[var(--color-brand-soft)] px-2.5 py-1 text-xs font-medium text-[var(--color-brand)] transition-colors duration-200 hover:bg-[var(--color-brand)]/15"
                >
                  <span>{f.label}</span>
                  <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
              ))}
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex h-8 items-center gap-1 rounded-[10px] border border-[var(--color-border)] bg-white px-2.5 text-xs font-semibold text-[var(--color-danger)] transition-colors duration-200 hover:border-[var(--color-danger)]/40"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>مسح الفلاتر ({activeFilters.length})</span>
              </button>
            </div>
          )}


          {/* قسم البحث الذكي عبر المنصات التدريبية */}
          {searchScope === 'smart' && (
            <div className="space-y-6">
              {trimmedQuery.length < 2 && (
                <div className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center space-y-5">
                  <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
                    <Globe className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div className="space-y-1.5">
                    <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
                      ابحث عن أي دورة في المنصات التدريبية المعروفة
                    </h2>
                    <p className="mx-auto max-w-lg text-sm leading-relaxed text-[var(--color-ink-muted)]">
                      اكتب اسم المهارة أو التخصص في شريط البحث أعلاه، وسيبحث المحرك مباشرًة في المنصات العربية والعالمية ليعرض لك الدورات المناسبة بروابطها الرسمية.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2 pt-1">
                    {[
                      'تطوير تطبيقات Flutter',
                      'الذكاء الاصطناعي التوليدي',
                      'إدارة سلاسل الإمداد',
                      'الأمن السحابي AWS',
                      'التصميم بـ Figma',
                    ].map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => {
                          setInputText(topic);
                          onUpdateQuery({ ...query, q: topic, page: 1 }, true);
                        }}
                        className="h-9 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-canvas)] px-3.5 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {trimmedQuery.length >= 2 && liveLoading && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-brand)]/25 bg-[var(--color-surface)] p-5">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
                        <Sparkles className="h-5 w-5 animate-pulse" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-display text-base font-bold text-[var(--color-ink)]">
                          جارٍ البحث الذكي عبر المنصات عن «{trimmedQuery}»
                        </p>
                        <p className="text-xs text-[var(--color-ink-muted)]">
                          Coursera · Microsoft Learn (عربي) · إدراك · رواق · edX · Udemy · حسوب
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-5 md:grid-cols-2">
                    {[1, 2, 3, 4].map((n) => (
                      <div
                        key={n}
                        className="h-72 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]"
                      />
                    ))}
                  </div>
                </div>
              )}

              {trimmedQuery.length >= 2 && !liveLoading && liveError && (
                <div
                  role="status"
                  className="rounded-2xl border border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)]/50 p-6 sm:p-7 space-y-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface)] text-[var(--color-accent)]">
                      <AlertTriangle className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <div className="space-y-1">
                      <h2 className="font-display text-base font-bold text-[var(--color-ink)]">
                        تعذر إتمام البحث المباشر في المنصات
                      </h2>
                      <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
                        {liveError}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => fetchLivePlatforms(true)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[var(--color-brand)] px-4 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[var(--color-brand-hover)]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>إعادة المحاولة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSearchScope('catalog')}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-white px-4 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
                    >
                      <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>عرض الدليل المفهرس ({total})</span>
                    </button>
                  </div>
                </div>
              )}

              {trimmedQuery.length >= 2 && !liveLoading && !liveError && liveData && (
                <div className="space-y-6">
                  {/* بطاقة ملخص البحث الذكي ومصادر الويب */}
                  <div className="rounded-2xl border border-[var(--color-brand)]/25 bg-[var(--color-surface)] p-5 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-brand)]">
                          <Globe className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                          <span>نتائج البحث الذكي عبر المنصات التدريبية</span>
                        </p>
                        <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
                          {liveData.items.length > 0
                            ? `${liveData.items.length} دورات مقترحة لعبارة «${liveData.query}»`
                            : `لم تُعثر نتائج مباشرة لعبارة «${liveData.query}»`}
                        </h2>
                      </div>

                      <button
                        type="button"
                        onClick={() => fetchLivePlatforms(true)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>تحديث البحث</span>
                      </button>
                    </div>

                    <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
                      {liveData.summary}
                    </p>

                    {liveData.sources.length > 0 && (
                      <div className="border-t border-[var(--color-surface-muted)] pt-3">
                        <p className="mb-2 text-[11px] font-bold text-[var(--color-ink-muted)]">
                          المنصات المشاركة في النتائج:
                        </p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                          {liveData.sources.map((src) => {
                            const href = safeExternalUrl(src.uri);
                            if (!href) return null;
                            return (
                              <a
                                key={href}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-brand)] hover:underline"
                              >
                                <span className="max-w-[220px] truncate">{src.title}</span>
                                <ExternalLink className="h-3 w-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {liveData.items.length > 0 ? (
                    <div
                      className={
                        viewMode === 'grid'
                          ? 'grid gap-5 md:grid-cols-2'
                          : 'flex flex-col gap-4'
                      }
                    >
                      {liveData.items.map((course) => (
                        <CourseCard
                          key={course.id}
                          course={course}
                          viewMode={viewMode}
                          onSelectCourse={onSelectCourse}
                          isFavorite={favoriteIds.includes(course.id)}
                          onToggleFavorite={onToggleFavorite}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center space-y-4">
                      <p className="text-sm text-[var(--color-ink-muted)]">
                        لم تتطابق النتائج مع الفلاتر الحالية. يمكنك توسيع نطاق البحث بضغطة واحدة:
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2.5">
                        {query.language && query.language !== 'all' && (
                          <button
                            type="button"
                            onClick={() => onUpdateQuery({ ...query, language: 'all', page: 1 }, true)}
                            className="inline-flex h-9 items-center rounded-[10px] bg-[var(--color-brand)] px-4 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[var(--color-brand-hover)]"
                          >
                            البحث بكل اللغات
                          </button>
                        )}
                        {query.platform && query.platform !== 'all' && (
                          <button
                            type="button"
                            onClick={() => onUpdateQuery({ ...query, platform: 'all', page: 1 }, true)}
                            className="inline-flex h-9 items-center rounded-[10px] border border-[var(--color-border)] bg-white px-4 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
                          >
                            البحث في كل المنصات
                          </button>
                        )}
                        {activeFilters.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuery(
                                {
                                  q: trimmedQuery,
                                  category: 'all',
                                  platform: 'all',
                                  cost_type: 'all',
                                  language: 'all',
                                  duration: 'all',
                                  certificate_status: 'all',
                                  level: 'all',
                                  content_type: 'all',
                                  delivery_mode: 'all',
                                  page: 1,
                                },
                                true
                              )
                            }
                            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-white px-4 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                            <span>إعادة ضبط الفلاتر</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* دورات إضافية مطابقة داخل دليل MDTD المفهرس (دون تكرار) */}
              {trimmedQuery.length >= 2 && !liveLoading && !loading && extraCatalogResults.length > 0 && (
                <div className="space-y-4 border-t border-[var(--color-border)] pt-6">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-lg font-bold text-[var(--color-ink)]">
                      دورات إضافية من دليل MDTD المفهرس ({total})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSearchScope('catalog')}
                      className="text-xs font-semibold text-[var(--color-brand)] hover:underline"
                    >
                      عرض الدليل فقط
                    </button>
                  </div>
                  <div
                    className={
                      viewMode === 'grid'
                        ? 'grid gap-5 md:grid-cols-2'
                        : 'flex flex-col gap-4'
                    }
                  >
                    {extraCatalogResults.map((course) => (
                      <CourseCard
                        key={course.id}
                        course={course}
                        viewMode={viewMode}
                        onSelectCourse={onSelectCourse}
                        isFavorite={favoriteIds.includes(course.id)}
                        onToggleFavorite={onToggleFavorite}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* روابط البحث المباشر في المنصات الرسمية */}
              {trimmedQuery.length >= 2 && !liveLoading && (
                <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 space-y-3">
                  <p className="text-xs font-bold text-[var(--color-ink)]">
                    ابحث مباشرة عن «{trimmedQuery}» في صفحات البحث الرسمية للمنصات:
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {PLATFORM_DIRECT_SEARCH.map((plat) => (
                      <a
                        key={plat.name}
                        href={plat.buildUrl(trimmedQuery)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
                      >
                        <span>{plat.name}</span>
                        <ExternalLink className="h-3.5 w-3.5 text-[var(--color-ink-muted)]" strokeWidth={1.75} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* حالة التحميل للدليل المفهرس */}
          {searchScope === 'catalog' && loading && (
            <div role="status" aria-live="polite" className="grid gap-5 md:grid-cols-2">
              <span className="sr-only">يجري تحميل الدورات التدريبية...</span>
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-56 animate-pulse rounded-2xl border border-[var(--color-border)] bg-white p-5"
                />
              ))}
            </div>
          )}

          {/* حالة تعذر التحميل للدليل المفهرس */}
          {searchScope === 'catalog' && !loading && errorMsg && (
            <div
              role="alert"
              className="rounded-[20px] border border-[var(--color-danger)]/30 bg-white p-8 text-center space-y-4"
            >
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-danger)]/10 text-[var(--color-danger)]">
                <AlertTriangle className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
                تعذر تحميل البيانات
              </h2>
              <p className="text-sm text-[var(--color-ink-muted)]">{errorMsg}</p>
              <button
                type="button"
                onClick={fetchResults}
                className="inline-flex h-11 items-center justify-center rounded-[10px] bg-[var(--color-brand)] px-6 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[var(--color-brand-hover)]"
              >
                إعادة المحاولة
              </button>
            </div>
          )}

          {/* حالة عدم وجود نتائج في الدليل المفهرس */}
          {searchScope === 'catalog' && !loading && !errorMsg && results.length === 0 && (
            <div className="rounded-[20px] border border-[var(--color-border)] bg-white p-8 text-center space-y-5">
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                <SearchX className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
                  لا توجد نتائج مطابقة في الدليل المفهرس
                </h2>
                <p className="mx-auto max-w-md text-sm text-[var(--color-ink-muted)]">
                  يمكنك البحث ذكيًا عبر المنصات العالمية والعربية للعثور على أي دورة حتى لو لم تكن مضافة في الدليل.
                </p>
              </div>

              <div className="pt-1">
                <p className="mb-2.5 text-xs font-medium text-[var(--color-ink-muted)]">
                  اقتراحات بحث سريعة:
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {['Python', 'إدارة المشاريع', 'تصميم', 'الأمن السيبراني', 'Excel'].map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setInputText(term);
                        onUpdateQuery(
                          {
                            q: term,
                            category: 'all',
                            platform: 'all',
                            cost_type: 'all',
                            language: 'all',
                            duration: 'all',
                            certificate_status: 'all',
                            level: 'all',
                            content_type: 'all',
                            delivery_mode: 'all',
                            page: 1,
                          },
                          true
                        );
                      }}
                      className="h-9 rounded-[10px] border border-[var(--color-border)] bg-white px-3 text-xs font-medium text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {trimmedQuery.length >= 2 && (
                  <button
                    type="button"
                    onClick={() => setSearchScope('smart')}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[var(--color-brand)] px-6 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[var(--color-brand-hover)]"
                  >
                    <Globe className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                    <span>ابحث ذكيًا في المنصات</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-white px-5 text-sm font-semibold text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
                >
                  <RotateCcw className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                  <span>مسح جميع الفلاتر</span>
                </button>
                <button
                  type="button"
                  onClick={onNavigateAdvisor}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[var(--color-brand)]/35 bg-[var(--color-brand-soft)] px-5 text-sm font-semibold text-[var(--color-brand)] transition-colors duration-200 hover:bg-[var(--color-brand)] hover:text-white"
                >
                  <Sparkles className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                  <span>جرّب مرشد الدورات</span>
                </button>
              </div>
            </div>
          )}

          {/* عرض النتائج للدليل المفهرس */}
          {searchScope === 'catalog' && !loading && !errorMsg && results.length > 0 && (
            <>
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid gap-5 md:grid-cols-2'
                    : 'flex flex-col gap-4'
                }
              >
                {results.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    viewMode={viewMode}
                    onSelectCourse={onSelectCourse}
                    isFavorite={favoriteIds.includes(course.id)}
                    onToggleFavorite={onToggleFavorite}
                  />
                ))}
              </div>

              {/* ترقيم الصفحات */}
              {totalPages > 1 && (
                <nav
                  aria-label="ترقيم صفحات النتائج"
                  className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border)] pt-6"
                >
                  <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                    الصفحة {currentPage} من {totalPages}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => onUpdateQuery({ ...query, page: currentPage - 1 })}
                      className="h-10 rounded-[10px] border border-[var(--color-border)] bg-white px-3.5 text-xs font-medium text-[var(--color-ink)] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45 hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]"
                    >
                      السابق
                    </button>
                    {visiblePages.map((item) =>
                      typeof item === 'number' ? (
                        <button
                          key={item}
                          type="button"
                          onClick={() => onUpdateQuery({ ...query, page: item })}
                          aria-current={item === currentPage ? 'page' : undefined}
                          className={`h-10 min-w-[40px] rounded-[10px] border text-xs font-semibold tabular-nums transition-colors duration-200 ${
                            item === currentPage
                              ? 'border-[var(--color-brand)] bg-[var(--color-brand)] text-white'
                              : 'border-[var(--color-border)] bg-white text-[var(--color-ink)] hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]'
                          }`}
                        >
                          {item}
                        </button>
                      ) : (
                        <span
                          key={item}
                          aria-hidden="true"
                          className="inline-flex h-10 min-w-[24px] items-center justify-center text-xs text-[var(--color-ink-muted)]"
                        >
                          ...
                        </span>
                      )
                    )}
                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => onUpdateQuery({ ...query, page: currentPage + 1 })}
                      className="h-10 rounded-[10px] border border-[var(--color-border)] bg-white px-3.5 text-xs font-medium text-[var(--color-ink)] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45 hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]"
                    >
                      التالي
                    </button>
                  </div>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* درج الفلاتر على الجوال */}
      {mobileFiltersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="فلاتر البحث"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setMobileFiltersOpen(false);
            }
          }}
          className="fixed inset-0 z-50 flex justify-end bg-black/45 lg:hidden"
        >
          <div className="flex h-full w-full max-w-sm flex-col bg-[var(--color-canvas)] shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-white px-5 py-4">
              <span className="font-display text-base font-bold text-[var(--color-ink)]">
                خيارات التصفية
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="إغلاق نافذة الفلاتر"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-white text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]"
              >
                <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <FilterControlsPanel
                query={query}
                filterOptions={filterOptions}
                activeFilterCount={activeFilters.length}
                advancedOpen={advancedOpen}
                advancedActiveCount={advancedActiveCount}
                forceExpanded
                idPrefix="mobile-filter"
                onToggleAdvanced={() => setAdvancedOpen((prev) => !prev)}
                onResetFilters={handleResetFilters}
                onUpdateQuery={onUpdateQuery}
              />
            </div>
            <div className="border-t border-[var(--color-border)] bg-white p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="h-11 w-full rounded-[10px] bg-[var(--color-brand)] px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[var(--color-brand-hover)]"
              >
                عرض النتائج ({total})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
