import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  List,
  RotateCcw,
  SearchX,
  Share2,
  SlidersHorizontal,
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
  SortOption,
  ViewMode,
} from '../types/course';
import {
  getCertificateLabel,
  getContentTypeLabel,
  getCostShortLabel,
  getDeliveryModeLabel,
  getLevelLabel,
} from '../utils/arabicLabels';

interface SearchPageProps {
  query: CourseFilterQuery;
  viewMode: ViewMode;
  onUpdateQuery: (next: CourseFilterQuery, resetPage?: boolean) => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onSelectCourse: (courseId: string) => void;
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

export const SearchPage: React.FC<SearchPageProps> = ({
  query,
  viewMode,
  onUpdateQuery,
  onChangeViewMode,
  onSelectCourse,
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
  }, [query.q]);

  useEffect(() => {
    if (hasAdvancedActive) setAdvancedOpen(true);
  }, [hasAdvancedActive]);

  useEffect(() => {
    courseService.getFilterOptions().then(setFilterOptions);
  }, []);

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

  const FilterControls = ({ forceExpanded = false }: { forceExpanded?: boolean }) => {
    const showAdvanced = forceExpanded || advancedOpen;
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <h2 className="font-display text-base font-bold text-[var(--color-ink)]">تصفية النتائج</h2>
          {activeFilters.length > 0 && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-danger)] transition-colors duration-200 hover:underline"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>مسح الكل ({activeFilters.length})</span>
            </button>
          )}
        </div>

        {/* الفلاتر الأساسية الأربعة */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="filter-category" className="block text-xs font-semibold text-[var(--color-ink)]">
              التخصص
            </label>
            <select
              id="filter-category"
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
            <label htmlFor="filter-language" className="block text-xs font-semibold text-[var(--color-ink)]">
              اللغة
            </label>
            <select
              id="filter-language"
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
            <label htmlFor="filter-cost" className="block text-xs font-semibold text-[var(--color-ink)]">
              التكلفة
            </label>
            <select
              id="filter-cost"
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
            <label htmlFor="filter-cert" className="block text-xs font-semibold text-[var(--color-ink)]">
              حالة الشهادة
            </label>
            <select
              id="filter-cert"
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
              onClick={() => setAdvancedOpen((prev) => !prev)}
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
                <label htmlFor="filter-platform" className="block text-xs font-semibold text-[var(--color-ink)]">
                  المنصة المقدمة
                </label>
                <select
                  id="filter-platform"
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
                <label htmlFor="filter-duration" className="block text-xs font-semibold text-[var(--color-ink)]">
                  المدة وعدد الساعات
                </label>
                <select
                  id="filter-duration"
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
                <label htmlFor="filter-level" className="block text-xs font-semibold text-[var(--color-ink)]">
                  مستوى الدورة
                </label>
                <select
                  id="filter-level"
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
                <label htmlFor="filter-type" className="block text-xs font-semibold text-[var(--color-ink)]">
                  نوع التدريب
                </label>
                <select
                  id="filter-type"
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
                <label htmlFor="filter-mode" className="block text-xs font-semibold text-[var(--color-ink)]">
                  نمط التعلم
                </label>
                <select
                  id="filter-mode"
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* ترويسة البحث */}
      <div className="space-y-4 border-b border-[var(--color-border)] pb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
              اكتشف الدورات
            </h1>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
              ابحث وصفّ الفرص التدريبية حسب التخصص واللغة والتكلفة والشهادة.
            </p>
          </div>
          <button
            type="button"
            onClick={handleShareUrl}
            className="inline-flex h-10 items-center gap-2 self-start rounded-[10px] border border-[var(--color-border)] bg-white px-3.5 text-xs font-semibold text-[var(--color-ink)] whitespace-nowrap transition-colors duration-200 hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)] sm:self-auto"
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

        <SearchBar
          value={inputText}
          onChange={setInputText}
          onSubmit={(q) => onUpdateQuery({ ...query, q, page: 1 }, true)}
          onSelectSuggestion={handleSuggestion}
          size="compact"
        />
      </div>

      {/* الشبكة الرئيسية */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside aria-label="خيارات التصفية" className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
            <FilterControls />
          </div>
        </aside>

        <div className="space-y-5 lg:col-span-9">
          {/* شريط الأدوات الموحد */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
            <div className="flex items-center gap-3">
              <button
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
                {loading ? (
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


          {/* حالة التحميل */}
          {loading && (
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

          {/* حالة تعذر التحميل */}
          {!loading && errorMsg && (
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

          {/* حالة عدم وجود نتائج */}
          {!loading && !errorMsg && results.length === 0 && (
            <div className="rounded-[20px] border border-[var(--color-border)] bg-white p-8 text-center space-y-5">
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                <SearchX className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
                  لا توجد نتائج مطابقة
                </h2>
                <p className="mx-auto max-w-md text-sm text-[var(--color-ink-muted)]">
                  جرّب تقليل الفلاتر المطبّقة أو استخدام كلمات بحث أوسع.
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

              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[var(--color-brand)] px-6 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[var(--color-brand-hover)]"
                >
                  <RotateCcw className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                  <span>مسح جميع الفلاتر</span>
                </button>
              </div>
            </div>
          )}

          {/* عرض النتائج */}
          {!loading && !errorMsg && results.length > 0 && (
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
                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => onUpdateQuery({ ...query, page: pageNum })}
                        aria-current={pageNum === currentPage ? 'page' : undefined}
                        className={`h-10 min-w-[40px] rounded-[10px] border text-xs font-semibold tabular-nums transition-colors duration-200 ${
                          pageNum === currentPage
                            ? 'border-[var(--color-brand)] bg-[var(--color-brand)] text-white'
                            : 'border-[var(--color-border)] bg-white text-[var(--color-ink)] hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]'
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}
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
              <FilterControls forceExpanded />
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
