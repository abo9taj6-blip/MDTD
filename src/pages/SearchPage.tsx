import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  GitCompareArrows,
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
  compareCourses: Course[];
  onToggleCompare: (course: Course) => void;
  onClearCompare: () => void;
  onOpenCompare: () => void;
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
  compareCourses,
  onToggleCompare,
  onClearCompare,
  onOpenCompare,
}) => {
  const [inputText, setInputText] = useState(query.q ?? '');
  const [results, setResults] = useState<Course[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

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
    courseService.getFilterOptions().then(setFilterOptions);
  }, []);

  const fetchResults = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await courseService.searchCourses(query);
      setResults(response.items);
      setTotal(response.total);
      setTotalPages(response.totalPages);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'حدث خطأ أثناء تحميل بيانات الدورات. يرجى المحاولة مجددًا.'
      );
    } finally {
      setLoading(false);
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
    if (query.platform && query.platform !== 'all')
      list.push({ key: 'platform', label: `المنصة: ${query.platform}` });
    if (query.cost_type && query.cost_type !== 'all')
      list.push({ key: 'cost_type', label: `التكلفة: ${getCostShortLabel(query.cost_type)}` });
    if (query.language && query.language !== 'all')
      list.push({ key: 'language', label: `اللغة: ${query.language}` });
    if (query.duration && query.duration !== 'all') {
      const durLabel = DURATION_OPTIONS.find((d) => d.value === query.duration)?.label ?? '';
      list.push({ key: 'duration', label: `المدة: ${durLabel}` });
    }
    if (query.certificate_status && query.certificate_status !== 'all')
      list.push({
        key: 'certificate_status',
        label: `الشهادة: ${getCertificateLabel(query.certificate_status)}`,
      });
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

  const FilterControls = () => (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-[#E5E2D9] pb-3">
        <h2 className="font-display text-base font-bold text-[#1C1F1D]">تصفية النتائج</h2>
        {activeFilters.length > 0 && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B2635] hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>مسح الكل</span>
          </button>
        )}
      </div>

      {/* التخصص */}
      <div className="space-y-1.5">
        <label htmlFor="filter-category" className="block text-xs font-semibold text-[#2D3330]">
          التخصص أو المجال
        </label>
        <select
          id="filter-category"
          value={query.category ?? 'all'}
          onChange={(e) => onUpdateQuery({ ...query, category: e.target.value, page: 1 }, true)}
          className="h-10 w-full rounded-lg border border-[#D4CFC2] bg-white px-3 text-sm text-[#1C1F1D] focus:border-[#0F5132] focus:outline-none"
        >
          <option value="all">جميع التخصصات</option>
          {filterOptions.categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* المنصة المقدمة */}
      <div className="space-y-1.5">
        <label htmlFor="filter-platform" className="block text-xs font-semibold text-[#2D3330]">
          المنصة المقدمة
        </label>
        <select
          id="filter-platform"
          value={query.platform ?? 'all'}
          onChange={(e) => onUpdateQuery({ ...query, platform: e.target.value, page: 1 }, true)}
          className="h-10 w-full rounded-lg border border-[#D4CFC2] bg-white px-3 text-sm text-[#1C1F1D] focus:border-[#0F5132] focus:outline-none"
        >
          <option value="all">جميع المنصات</option>
          {filterOptions.platforms.map((plat) => (
            <option key={plat} value={plat}>
              {plat}
            </option>
          ))}
        </select>
      </div>

      {/* التكلفة */}
      <div className="space-y-1.5">
        <label htmlFor="filter-cost" className="block text-xs font-semibold text-[#2D3330]">
          التكلفة
        </label>
        <select
          id="filter-cost"
          value={query.cost_type ?? 'all'}
          onChange={(e) =>
            onUpdateQuery({ ...query, cost_type: e.target.value as CostType | 'all', page: 1 }, true)
          }
          className="h-10 w-full rounded-lg border border-[#D4CFC2] bg-white px-3 text-sm text-[#1C1F1D] focus:border-[#0F5132] focus:outline-none"
        >
          {COST_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* اللغة */}
      <div className="space-y-1.5">
        <label htmlFor="filter-language" className="block text-xs font-semibold text-[#2D3330]">
          لغة المحتوى
        </label>
        <select
          id="filter-language"
          value={query.language ?? 'all'}
          onChange={(e) => onUpdateQuery({ ...query, language: e.target.value, page: 1 }, true)}
          className="h-10 w-full rounded-lg border border-[#D4CFC2] bg-white px-3 text-sm text-[#1C1F1D] focus:border-[#0F5132] focus:outline-none"
        >
          <option value="all">جميع اللغات</option>
          {filterOptions.languages.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
      </div>

      {/* المدة */}
      <div className="space-y-1.5">
        <label htmlFor="filter-duration" className="block text-xs font-semibold text-[#2D3330]">
          المدة وعدد الساعات
        </label>
        <select
          id="filter-duration"
          value={query.duration ?? 'all'}
          onChange={(e) =>
            onUpdateQuery({ ...query, duration: e.target.value as DurationRange, page: 1 }, true)
          }
          className="h-10 w-full rounded-lg border border-[#D4CFC2] bg-white px-3 text-sm text-[#1C1F1D] focus:border-[#0F5132] focus:outline-none"
        >
          {DURATION_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* الشهادة */}
      <div className="space-y-1.5">
        <label htmlFor="filter-cert" className="block text-xs font-semibold text-[#2D3330]">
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
          className="h-10 w-full rounded-lg border border-[#D4CFC2] bg-white px-3 text-sm text-[#1C1F1D] focus:border-[#0F5132] focus:outline-none"
        >
          {CERT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* المستوى */}
      <div className="space-y-1.5">
        <label htmlFor="filter-level" className="block text-xs font-semibold text-[#2D3330]">
          مستوى الدورة
        </label>
        <select
          id="filter-level"
          value={query.level ?? 'all'}
          onChange={(e) =>
            onUpdateQuery({ ...query, level: e.target.value as CourseLevel | 'all', page: 1 }, true)
          }
          className="h-10 w-full rounded-lg border border-[#D4CFC2] bg-white px-3 text-sm text-[#1C1F1D] focus:border-[#0F5132] focus:outline-none"
        >
          {LEVEL_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* نوع التدريب */}
      <div className="space-y-1.5">
        <label htmlFor="filter-type" className="block text-xs font-semibold text-[#2D3330]">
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
          className="h-10 w-full rounded-lg border border-[#D4CFC2] bg-white px-3 text-sm text-[#1C1F1D] focus:border-[#0F5132] focus:outline-none"
        >
          {TYPE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* نمط التعلم */}
      <div className="space-y-1.5">
        <label htmlFor="filter-mode" className="block text-xs font-semibold text-[#2D3330]">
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
          className="h-10 w-full rounded-lg border border-[#D4CFC2] bg-white px-3 text-sm text-[#1C1F1D] focus:border-[#0F5132] focus:outline-none"
        >
          {MODE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* ترويسة البحث */}
      <div className="space-y-4 border-b border-[#E5E2D9] pb-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1C1F1D] sm:text-3xl">
              دليل البحث في الدورات والمسارات التدريبية
            </h1>
            <p className="mt-1 text-sm text-[#4B524E]">
              قارن الفرص التدريبية حسب التخصص واللغة والتكلفة والشهادة دون الحاجة للتسجيل.
            </p>
          </div>
          <button
            type="button"
            onClick={handleShareUrl}
            className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-lg border border-[#DCD8CD] bg-white px-3.5 py-2 text-xs font-semibold text-[#2D3330] whitespace-nowrap transition-colors hover:border-[#0F5132] hover:text-[#0F5132] sm:self-auto"
          >
            {copiedLink ? (
              <>
                <Check className="h-4 w-4 text-[#0F5132]" aria-hidden="true" />
                <span className="text-[#0F5132]">تم نسخ رابط البحث</span>
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" aria-hidden="true" />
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

      {/* الشبكة الرئيسية: فلاتر + نتائج */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* الشريط الجانبي للفلاتر على سطح المكتب */}
        <aside
          aria-label="خيارات التصفية"
          className="hidden lg:col-span-3 lg:block"
        >
          <div className="sticky top-24 rounded-xl border border-[#E5E2D9] bg-white p-5">
            <FilterControls />
          </div>
        </aside>

        {/* عمود النتائج */}
        <div className="space-y-5 lg:col-span-9">
          {/* شريط الأدوات والفرز */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E2D9] bg-white px-4 py-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#D4CFC2] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#1C1F1D] lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#0F5132]" aria-hidden="true" />
                <span>الفلاتر</span>
                {activeFilters.length > 0 && (
                  <span className="tabular-nums text-[#0F5132]">({activeFilters.length})</span>
                )}
              </button>

              <p className="text-sm text-[#3C423E]">
                {loading ? (
                  <span>يجري تحديث النتائج...</span>
                ) : (
                  <>
                    عدد النتائج:{' '}
                    <strong className="font-bold text-[#0F5132] tabular-nums">{total}</strong>{' '}
                    {total === 1 ? 'فرصة تدريبية' : 'فرصة تدريبية'}
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="sort-select" className="text-xs font-medium text-[#5A615D]">
                  الترتيب:
                </label>
                <select
                  id="sort-select"
                  value={query.sort ?? 'relevance'}
                  onChange={(e) =>
                    onUpdateQuery({ ...query, sort: e.target.value as SortOption, page: 1 }, true)
                  }
                  className="h-9 rounded-lg border border-[#D4CFC2] bg-[#FAF9F6] px-2.5 text-xs font-medium text-[#1C1F1D] focus:border-[#0F5132] focus:outline-none"
                >
                  <option value="relevance">الأكثر صلة</option>
                  <option value="newest_verified">الأحدث تحققًا</option>
                  <option value="shortest">الأقصر مدة</option>
                  <option value="price_asc">التكلفة (الأقل أولاً)</option>
                </select>
              </div>

              <div
                role="group"
                aria-label="طريقة عرض النتائج"
                className="flex items-center rounded-lg border border-[#D4CFC2] bg-[#FAF9F6] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => onChangeViewMode('grid')}
                  aria-pressed={viewMode === 'grid'}
                  aria-label="عرض البطاقات"
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-white text-[#0F5132] shadow-xs'
                      : 'text-[#5A615D] hover:text-[#1C1F1D]'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeViewMode('list')}
                  aria-pressed={viewMode === 'list'}
                  aria-label="عرض القائمة"
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                    viewMode === 'list'
                      ? 'bg-white text-[#0F5132] shadow-xs'
                      : 'text-[#5A615D] hover:text-[#1C1F1D]'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* الفلاتر المختارة حاليًا */}
          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#5A615D]">الفلاتر النشطة:</span>
              {activeFilters.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => handleRemoveSingleFilter(f.key)}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[#0F5132]/25 bg-[#0F5132]/8 px-2.5 py-1 text-xs font-medium text-[#0F5132] transition-colors hover:bg-[#0F5132]/15"
                >
                  <span>{f.label}</span>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ))}
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-[#8B2635] underline underline-offset-4 hover:text-[#661925]"
              >
                مسح جميع الفلاتر
              </button>
            </div>
          )}

          {/* شريط المقارنة التفاعلي */}
          {compareCourses.length > 0 && (
            <section
              aria-label="أداة مقارنة الدورات"
              className="flex flex-col gap-3 rounded-xl border border-[#B5892E]/45 bg-[#FFFDF8] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1C1F1D]">
                  <GitCompareArrows className="h-4 w-4 shrink-0 text-[#0F5132]" aria-hidden="true" />
                  <span>
                    المقارنة المحددة (
                    <span className="tabular-nums text-[#0F5132]">
                      {compareCourses.length}/2
                    </span>
                    )
                  </span>
                  {compareCourses.length === 1 && (
                    <span className="font-normal text-[#5A615D]">
                      — اختر دورة ثانية من النتائج لبدء المقارنة
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {compareCourses.map((c) => (
                    <span
                      key={c.id}
                      className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-[#DCD8CD] bg-white px-2.5 py-1 text-xs font-medium text-[#1C1F1D]"
                    >
                      <span className="max-w-[220px] truncate">{c.title}</span>
                      <button
                        type="button"
                        onClick={() => onToggleCompare(c)}
                        aria-label={`إزالة ${c.title} من المقارنة`}
                        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-[#5A615D] hover:bg-[#F3F1EB] hover:text-[#8B2635]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={onClearCompare}
                  className="min-h-[38px] rounded-lg border border-[#DCD8CD] bg-white px-3 py-1.5 text-xs font-medium text-[#5A615D] hover:border-[#8B2635] hover:text-[#8B2635]"
                >
                  مسح الاختيار
                </button>
                <button
                  type="button"
                  onClick={onOpenCompare}
                  disabled={compareCourses.length < 2}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F5132] px-4 py-1.5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#0B3D26] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
                  <span>عرض جدول المقارنة</span>
                </button>
              </div>
            </section>
          )}

          {/* حالة التحميل */}
          {loading && (
            <div
              role="status"
              aria-live="polite"
              className="grid gap-5 md:grid-cols-2"
            >
              <span className="sr-only">يجري تحميل الدورات التدريبية...</span>
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-64 animate-pulse rounded-xl border border-[#E5E2D9] bg-white p-5"
                />
              ))}
            </div>
          )}

          {/* حالة تعذر التحميل */}
          {!loading && errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-[#8B2635]/30 bg-[#8B2635]/6 p-6 text-center space-y-3"
            >
              <AlertTriangle className="mx-auto h-8 w-8 text-[#8B2635]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#1C1F1D]">
                تعذر تحميل البيانات
              </h2>
              <p className="text-sm text-[#4B524E]">{errorMsg}</p>
              <button
                type="button"
                onClick={fetchResults}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#0F5132] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0B3D26]"
              >
                إعادة المحاولة
              </button>
            </div>
          )}

          {/* حالة عدم وجود نتائج */}
          {!loading && !errorMsg && results.length === 0 && (
            <div className="rounded-xl border border-[#E5E2D9] bg-white p-8 text-center space-y-4">
              <SearchX className="mx-auto h-10 w-10 text-[#85621B]" aria-hidden="true" />
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-bold text-[#1C1F1D]">
                  لا توجد نتائج مطابقة لخيارات البحث الحالية
                </h2>
                <p className="mx-auto max-w-md text-sm text-[#4B524E]">
                  جرّب تقليل عدد الفلاتر المطبّقة، أو استخدام كلمات مفتاحية أوسع باللغة العربية أو
                  الإنجليزية.
                </p>
              </div>

              <div className="pt-2">
                <p className="mb-2 text-xs font-medium text-[#5A615D]">اقتراحات بحث مفيدة:</p>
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
                      className="min-h-[36px] rounded-lg border border-[#DCD8CD] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#2D3330] hover:border-[#0F5132] hover:text-[#0F5132]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#0F5132] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0B3D26]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>مسح جميع الفلاتر وإظهار كل الدورات</span>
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
                    isSelectedForCompare={compareCourses.some((c) => c.id === course.id)}
                    isCompareLimitReached={compareCourses.length >= 2}
                    onToggleCompare={onToggleCompare}
                  />
                ))}
              </div>

              {/* ترقيم الصفحات */}
              {totalPages > 1 && (
                <nav
                  aria-label="ترقيم صفحات النتائج"
                  className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E2D9] pt-6"
                >
                  <p className="text-xs text-[#5A615D] tabular-nums">
                    الصفحة {currentPage} من {totalPages}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => onUpdateQuery({ ...query, page: currentPage - 1 })}
                      className="min-h-[40px] rounded-lg border border-[#D4CFC2] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1F1D] disabled:cursor-not-allowed disabled:opacity-45 hover:border-[#0F5132]"
                    >
                      السابق
                    </button>
                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => onUpdateQuery({ ...query, page: pageNum })}
                        aria-current={pageNum === currentPage ? 'page' : undefined}
                        className={`min-h-[40px] min-w-[40px] rounded-lg border text-xs font-semibold tabular-nums transition-colors ${
                          pageNum === currentPage
                            ? 'border-[#0F5132] bg-[#0F5132] text-white'
                            : 'border-[#D4CFC2] bg-white text-[#1C1F1D] hover:border-[#0F5132]'
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => onUpdateQuery({ ...query, page: currentPage + 1 })}
                      className="min-h-[40px] rounded-lg border border-[#D4CFC2] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1F1D] disabled:cursor-not-allowed disabled:opacity-45 hover:border-[#0F5132]"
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
          className="fixed inset-0 z-50 flex justify-end bg-black/40 lg:hidden"
        >
          <div className="flex h-full w-full max-w-sm flex-col bg-[#FAF9F6] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5E2D9] bg-white px-5 py-4">
              <span className="font-display text-base font-bold text-[#1C1F1D]">
                خيارات التصفية
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="إغلاق نافذة الفلاتر"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCD8CD] text-[#1C1F1D]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <FilterControls />
            </div>
            <div className="border-t border-[#E5E2D9] bg-white p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="min-h-[44px] w-full rounded-lg bg-[#0F5132] px-4 py-2.5 text-sm font-semibold text-white"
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
