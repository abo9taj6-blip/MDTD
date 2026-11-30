import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  Bookmark,
  BookOpen,
  Briefcase,
  Check,
  Clock,
  Code2,
  Compass,
  CreditCard,
  Database,
  Globe,
  Languages,
  Layers,
  Megaphone,
  Palette,
  RotateCcw,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import { courseService } from '../services/courseService';
import {
  AdvisorBudgetPreference,
  CourseFilterQuery,
  CourseLevel,
  CourseRecommendationCriteria,
  CourseRecommendationItem,
  DurationRange,
} from '../types/course';
import { formatDurationDisplay, getCostShortLabel } from '../utils/arabicLabels';
import { CourseCover } from './CourseCover';

interface CourseAdvisorProps {
  onSelectCourse: (courseId: string) => void;
  onExploreInSearch: (query: CourseFilterQuery) => void;
  favoriteIds: string[];
  onToggleFavorite: (courseId: string) => void;
}

const CATEGORY_CHOICES = [
  { value: 'البرمجة وتطوير البرمجيات', label: 'البرمجة وتطوير البرمجيات', icon: Code2 },
  { value: 'البيانات والذكاء الاصطناعي', label: 'البيانات والذكاء الاصطناعي', icon: Database },
  { value: 'الأمن السيبراني والشبكات', label: 'الأمن السيبراني والشبكات', icon: Shield },
  { value: 'إدارة المشاريع والأعمال', label: 'إدارة المشاريع والأعمال', icon: Briefcase },
  { value: 'التصميم وتجربة المستخدم', label: 'التصميم وتجربة المستخدم', icon: Palette },
  { value: 'التسويق الرقمي', label: 'التسويق الرقمي', icon: Megaphone },
  { value: 'الهندسة والطاقة', label: 'الهندسة والطاقة', icon: Zap },
  { value: 'اللغات والمهارات الأكاديمية', label: 'اللغات والمهارات الأكاديمية', icon: Languages },
  { value: 'المحاسبة والمالية', label: 'المحاسبة والمالية', icon: BarChart3 },
  { value: 'المهارات الإدارية والمهنية', label: 'المهارات الإدارية والمهنية', icon: BookOpen },
  { value: 'all', label: 'مفتوح لأي تخصص مناسب', icon: Compass },
];

const LEVEL_CHOICES: Array<{
  value: CourseLevel | 'all';
  label: string;
  hint: string;
}> = [
  { value: 'beginner', label: 'مبتدئ', hint: 'أبدأ من الأساسيات دون خبرة مسبقة' },
  { value: 'intermediate', label: 'متوسط', hint: 'لدي خلفية أساسية وأريد تطويرها' },
  { value: 'advanced', label: 'متقدم', hint: 'أبحث عن تعمق احترافي وتخصصي' },
  { value: 'all', label: 'أي مستوى', hint: 'أفضل رؤية جميع الخيارات المناسبة' },
];

const LANGUAGE_CHOICES = [
  { value: 'العربية', label: 'العربية', hint: 'شرح ومحتوى باللغة العربية بالكامل' },
  { value: 'الإنجليزية', label: 'الإنجليزية', hint: 'برامج عالمية (غالبيتها بترجمة عربية)' },
  { value: 'all', label: 'لا يهم اللغة', hint: 'عرض الدورات العربية والإنجليزية معًا' },
];

const BUDGET_CHOICES: Array<{
  value: AdvisorBudgetPreference;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  {
    value: 'free',
    label: 'مجانية بالكامل',
    hint: 'دورات متاحة مجانًا أو استماع مجاني',
    icon: Sparkles,
  },
  {
    value: 'free_with_cert',
    label: 'مجانية مع شهادة',
    hint: 'أولوية للدورات المجانية المرفقة بشهادة',
    icon: Award,
  },
  {
    value: 'paid_or_any',
    label: 'أي تكلفة (مجاني أو مدفوع)',
    hint: 'أولوية لجودة المسار والشهادات المهنية',
    icon: CreditCard,
  },
];

const DURATION_CHOICES: Array<{ value: DurationRange; label: string }> = [
  { value: 'short', label: 'قصيرة (أقل من 10 ساعات)' },
  { value: 'medium', label: 'متوسطة (10 – 40 ساعة)' },
  { value: 'long', label: 'معمّقة (أكثر من 40 ساعة)' },
  { value: 'all', label: 'مرنة / أي مدة' },
];

export const CourseAdvisor: React.FC<CourseAdvisorProps> = ({
  onSelectCourse,
  onExploreInSearch,
  favoriteIds,
  onToggleFavorite,
}) => {
  const [step, setStep] = useState<number>(1);
  const [category, setCategory] = useState<string>('all');
  const [level, setLevel] = useState<CourseLevel | 'all'>('beginner');
  const [language, setLanguage] = useState<string>('العربية');
  const [budget, setBudget] = useState<AdvisorBudgetPreference>('free_with_cert');
  const [duration, setDuration] = useState<DurationRange>('all');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [results, setResults] = useState<CourseRecommendationItem[] | null>(null);
  const [totalMatching, setTotalMatching] = useState(0);

  const fetchRecommendations = async (override?: Partial<CourseRecommendationCriteria>) => {
    const payload: CourseRecommendationCriteria = {
      category: override?.category ?? category,
      level: override?.level ?? level,
      language: override?.language ?? language,
      budget: override?.budget ?? budget,
      duration: override?.duration ?? duration,
    };

    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await courseService.recommendCourses(payload, 6);
      setResults(response.items);
      setTotalMatching(response.totalMatching);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'تعذر إعداد الاقتراحات حاليًا. حاول مرة أخرى.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResults(null);
    setErrorMsg(null);
    setStep(1);
  };

  const searchFallbackQuery = useMemo<CourseFilterQuery>(() => {
    return {
      category: category !== 'all' ? category : 'all',
      level: level !== 'all' ? level : 'all',
      language: language !== 'all' ? language : 'all',
      cost_type: budget === 'free' || budget === 'free_with_cert' ? 'free' : 'all',
      duration: duration !== 'all' ? duration : 'all',
      page: 1,
    };
  }, [category, level, language, budget, duration]);

  if (results !== null || loading || errorMsg) {
    return (
      <section className="space-y-8">
        <div className="flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-brand)]">
              <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>ترشيحات مخصّصة وفق اختياراتك</span>
            </p>
            <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">
              {loading
                ? 'جارٍ مطابقة الدورات الأنسب لك...'
                : `أفضل ${results?.length ?? 0} دورات مقترحة لك`}
            </h2>
            {!loading && !errorMsg && (
              <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                {category !== 'all' ? category : 'كل التخصصات'} ·{' '}
                {LEVEL_CHOICES.find((l) => l.value === level)?.label ?? 'كل المستويات'} ·{' '}
                {language === 'all' ? 'كل اللغات' : language}
                {totalMatching > 0 ? ` · إجمالي الخيارات المطابقة: ${totalMatching}` : ''}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setResults(null);
                setErrorMsg(null);
                setStep(1);
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-white px-3.5 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>تعديل الاختيارات</span>
            </button>

            <button
              type="button"
              onClick={() => onExploreInSearch(searchFallbackQuery)}
              className="group inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-[var(--color-brand)] px-4 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[var(--color-brand-hover)]"
            >
              <span>استعرض كل النتائج</span>
              <ArrowLeft
                className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {loading && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]"
              />
            ))}
          </div>
        )}

        {!loading && errorMsg && (
          <div
            role="alert"
            className="rounded-2xl border border-[var(--color-danger)]/30 bg-[var(--color-surface)] p-8 text-center space-y-4"
          >
            <p className="text-sm font-semibold text-[var(--color-ink)]">{errorMsg}</p>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => fetchRecommendations()}
                className="inline-flex h-10 items-center rounded-[10px] bg-[var(--color-brand)] px-5 text-xs font-semibold text-white"
              >
                إعادة المحاولة
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-10 items-center rounded-[10px] border border-[var(--color-border)] bg-white px-5 text-xs font-semibold text-[var(--color-ink)]"
              >
                العودة للأسئلة
              </button>
            </div>
          </div>
        )}

        {!loading && !errorMsg && results && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {results.map(({ course, reasons }) => {
              const isFavorite = favoriteIds.includes(course.id);
              const costLabel = getCostShortLabel(course.cost_type);
              const durationLabel = formatDurationDisplay(course);

              return (
                <article
                  key={course.id}
                  className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[var(--color-brand)]/45 hover:shadow-[0_10px_28px_-14px_rgba(11,93,59,0.18)]"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectCourse(course.id)}
                      className="block w-full text-right"
                      aria-label={`عرض تفاصيل دورة ${course.title}`}
                    >
                      <CourseCover
                        src={course.cover_image}
                        title={course.title}
                        category={course.category}
                        className="aspect-[16/9] w-full border-b border-[var(--color-border)]"
                        imgClassName="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                      />
                    </button>

                    <div className="space-y-3 p-5 pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5 text-xs text-[var(--color-ink-muted)]">
                          <span className="shrink-0 font-bold text-[var(--color-brand)]">
                            {course.platform}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{course.category}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleFavorite(course.id)}
                          aria-pressed={isFavorite}
                          aria-label={
                            isFavorite
                              ? `إزالة ${course.title} من المفضلة`
                              : `حفظ ${course.title} في المفضلة`
                          }
                          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border transition-all duration-150 active:scale-95 ${
                            isFavorite
                              ? 'border-[var(--color-accent)]/50 bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                              : 'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink-muted)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]'
                          }`}
                        >
                          <Bookmark
                            className={`h-[18px] w-[18px] ${isFavorite ? 'scale-110 fill-current' : ''}`}
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <h3 className="line-clamp-2 min-h-[3.25rem] font-display text-lg font-bold leading-snug text-[var(--color-ink)]">
                        <button
                          type="button"
                          onClick={() => onSelectCourse(course.id)}
                          className="text-right transition-colors duration-150 group-hover:text-[var(--color-brand)]"
                        >
                          {course.title}
                        </button>
                      </h3>

                      <p className="text-xs font-medium leading-relaxed text-[var(--color-brand)]">
                        {reasons.join(' · ')}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-4 border-t border-[var(--color-surface-muted)] p-5 pt-4">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--color-ink-muted)]">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-ink)]">
                        <CreditCard
                          className="h-3.5 w-3.5 text-[var(--color-brand)]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span>{costLabel}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Globe className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>{course.language}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Clock
                          className="h-3.5 w-3.5 text-[var(--color-accent)]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span>{durationLabel}</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectCourse(course.id)}
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-semibold text-[var(--color-brand)] whitespace-nowrap transition-colors duration-150 group-hover:border-[var(--color-brand)] group-hover:bg-[var(--color-brand)] group-hover:text-white"
                    >
                      <span>عرض التفاصيل</span>
                      <ArrowLeft
                        className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8 space-y-7">
      {/* شريط التقدم والخطوات */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border)] pb-5">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
            <Compass className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-bold text-[var(--color-accent)] tabular-nums">
              الخطوة {step} من 4
            </p>
            <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
              {step === 1 && 'ما المجال الذي تود التعلّم فيه؟'}
              {step === 2 && 'ما مستواك الحالي في هذا المجال؟'}
              {step === 3 && 'ما لغة التعلّم المفضلة لديك؟'}
              {step === 4 && 'حدد تفضيل التكلفة والوقت المتاح'}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-1.5" aria-label={`التقدم: خطوة ${step} من 4`}>
          {[1, 2, 3, 4].map((num) => (
            <span
              key={num}
              className={`h-2 rounded-full transition-all duration-200 ${
                num === step
                  ? 'w-8 bg-[var(--color-brand)]'
                  : num < step
                    ? 'w-4 bg-[var(--color-accent)]'
                    : 'w-4 bg-[var(--color-border)]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* الخطوة 1: التخصص */}
      {step === 1 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_CHOICES.map(({ value, label, icon: Icon }) => {
            const active = category === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setCategory(value);
                  setStep(2);
                }}
                aria-pressed={active}
                className={`group flex items-center justify-between gap-3 rounded-2xl border p-4 text-right transition-[transform,border-color,background-color] duration-150 hover:-translate-y-0.5 ${
                  active
                    ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)]/70'
                    : 'border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-brand)]/45 hover:bg-[var(--color-surface)]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-150 ${
                      active
                        ? 'bg-[var(--color-brand)] text-white'
                        : 'bg-[var(--color-surface)] text-[var(--color-brand)] group-hover:bg-[var(--color-brand)] group-hover:text-white'
                    }`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-bold text-[var(--color-ink)]">{label}</span>
                </div>
                <ArrowLeft
                  className="h-4 w-4 shrink-0 text-[var(--color-ink-muted)] transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:text-[var(--color-brand)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* الخطوة 2: المستوى */}
      {step === 2 && (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {LEVEL_CHOICES.map((opt) => {
            const active = level === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setLevel(opt.value);
                  setStep(3);
                }}
                aria-pressed={active}
                className={`group flex items-center justify-between gap-4 rounded-2xl border p-5 text-right transition-[transform,border-color,background-color] duration-150 hover:-translate-y-0.5 ${
                  active
                    ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)]/70'
                    : 'border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-brand)]/45 hover:bg-[var(--color-surface)]'
                }`}
              >
                <div className="space-y-1">
                  <p className="font-display text-base font-bold text-[var(--color-ink)]">
                    {opt.label}
                  </p>
                  <p className="text-xs text-[var(--color-ink-muted)]">{opt.hint}</p>
                </div>
                <span
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    active
                      ? 'bg-[var(--color-brand)] text-white'
                      : 'bg-[var(--color-surface)] text-[var(--color-brand)]'
                  }`}
                >
                  {active ? (
                    <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Layers className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* الخطوة 3: اللغة */}
      {step === 3 && (
        <div className="grid gap-3.5 sm:grid-cols-3">
          {LANGUAGE_CHOICES.map((opt) => {
            const active = language === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setLanguage(opt.value);
                  setStep(4);
                }}
                aria-pressed={active}
                className={`group flex flex-col justify-between gap-4 rounded-2xl border p-5 text-right transition-[transform,border-color,background-color] duration-150 hover:-translate-y-0.5 ${
                  active
                    ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)]/70'
                    : 'border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-brand)]/45 hover:bg-[var(--color-surface)]'
                }`}
              >
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                    active
                      ? 'bg-[var(--color-brand)] text-white'
                      : 'bg-[var(--color-surface)] text-[var(--color-brand)]'
                  }`}
                >
                  <Globe className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <p className="font-display text-base font-bold text-[var(--color-ink)]">
                    {opt.label}
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
                    {opt.hint}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* الخطوة 4: التكلفة والمدة */}
      {step === 4 && (
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-bold text-[var(--color-ink)]">تفضيل التكلفة والشهادة</p>
            <div className="grid gap-3 sm:grid-cols-3">
              {BUDGET_CHOICES.map(({ value, label, hint, icon: Icon }) => {
                const active = budget === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setBudget(value)}
                    aria-pressed={active}
                    className={`flex flex-col gap-3 rounded-2xl border p-4 text-right transition-colors duration-150 ${
                      active
                        ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)]/70'
                        : 'border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-brand)]/45'
                    }`}
                  >
                    <span
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${
                        active
                          ? 'bg-[var(--color-brand)] text-white'
                          : 'bg-[var(--color-surface)] text-[var(--color-brand)]'
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-[var(--color-ink)]">{label}</p>
                      <p className="text-xs text-[var(--color-ink-muted)]">{hint}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-bold text-[var(--color-ink)]">الوقت المتاح للدراسة</p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {DURATION_CHOICES.map((opt) => {
                const active = duration === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDuration(opt.value)}
                    aria-pressed={active}
                    className={`flex h-11 items-center justify-center gap-1.5 rounded-[10px] border px-3 text-xs font-semibold transition-colors duration-150 ${
                      active
                        ? 'border-[var(--color-brand)] bg-[var(--color-brand)] text-white'
                        : 'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:border-[var(--color-brand)]/50'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* أزرار التنقل السفلية */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-5">
        <div>
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-white px-4 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
            >
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>السابق</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-white px-4 text-xs font-semibold text-[var(--color-ink-muted)] transition-colors duration-150 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
            >
              <span>تخطي هذه الخطوة</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => fetchRecommendations()}
              className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[var(--color-brand)] px-6 text-sm font-bold text-white transition-colors duration-150 hover:bg-[var(--color-brand-hover)] active:scale-[0.98]"
            >
              <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>اقترح لي الدورات الأنسب</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
