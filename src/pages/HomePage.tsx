import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Briefcase,
  Code2,
  Compass,
  Database,
  Globe,
  Languages,
  Layers,
  Megaphone,
  Palette,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import { CourseCard } from '../components/CourseCard';
import { SearchBar } from '../components/SearchBar';
import { CAREER_TRACKS } from '../data/careerTracks';
import { courseService, SearchSuggestion } from '../services/courseService';
import { Course, CourseFilterQuery, DirectoryStats } from '../types/course';

interface HomePageProps {
  onSearch: (query: CourseFilterQuery) => void;
  onSelectCourse: (courseId: string) => void;
  onNavigateTracks: (trackId?: string) => void;
  onNavigateAdvisor: () => void;
  favoriteIds: string[];
  onToggleFavorite: (courseId: string) => void;
}

const POPULAR_CATEGORIES = [
  { name: 'البيانات والذكاء الاصطناعي', icon: Database, tone: 'brand' as const },
  { name: 'البرمجة وتطوير البرمجيات', icon: Code2, tone: 'accent' as const },
  { name: 'إدارة المشاريع والأعمال', icon: Briefcase, tone: 'brand' as const },
  { name: 'الأمن السيبراني والشبكات', icon: Shield, tone: 'accent' as const },
  { name: 'التصميم وتجربة المستخدم', icon: Palette, tone: 'brand' as const },
  { name: 'التسويق الرقمي', icon: Megaphone, tone: 'accent' as const },
  { name: 'الهندسة والطاقة', icon: Zap, tone: 'brand' as const },
  { name: 'اللغات والمهارات الأكاديمية', icon: Languages, tone: 'accent' as const },
];

const TRACK_ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  'track-data-analyst': Database,
  'track-web-engineering': Code2,
  'track-career-readiness': Briefcase,
  'track-engineering-energy': Zap,
};

const QUICK_FILTERS: Array<{ label: string; query: CourseFilterQuery }> = [
  { label: 'دورات مجانية', query: { cost_type: 'free', page: 1 } },
  { label: 'بالعربية', query: { language: 'العربية', page: 1 } },
  { label: 'React Native', query: { q: 'React Native', page: 1 } },
  { label: 'Python', query: { q: 'Python', page: 1 } },
  { label: 'إدارة المشاريع', query: { q: 'إدارة المشاريع', page: 1 } },
];

export const HomePage: React.FC<HomePageProps> = ({
  onSearch,
  onSelectCourse,
  onNavigateTracks,
  onNavigateAdvisor,
  favoriteIds,
  onToggleFavorite,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [featured, setFeatured] = useState<Course[]>([]);
  const [stats, setStats] = useState<DirectoryStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const loadHomeData = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const [featuredCourses, dirStats] = await Promise.all([
        courseService.getFeaturedCourses(6),
        courseService.getDirectoryStats(),
      ]);
      setFeatured(featuredCourses);
      setStats(dirStats);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomeData();
  }, []);

  const handleSuggestion = (suggestion: SearchSuggestion) => {
    if (suggestion.type === 'course' && suggestion.courseId) {
      onSelectCourse(suggestion.courseId);
      return;
    }
    if (suggestion.type === 'category') {
      onSearch({ category: suggestion.value, page: 1 });
      return;
    }
    if (suggestion.type === 'platform') {
      onSearch({ platform: suggestion.value, page: 1 });
      return;
    }
    onSearch({ q: suggestion.value, page: 1 });
  };

  return (
    <div className="space-y-14 sm:space-y-16">
      {/* الواجهة الافتتاحية الثنائية */}
      <section className="relative overflow-hidden border-b border-[var(--color-brand-hover)] bg-gradient-to-br from-[var(--color-brand)] via-[var(--color-brand-hover)] to-[var(--color-brand-deep)] py-10 text-white sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            {/* عمود البحث والعنوان */}
            <div className="flex flex-col justify-center space-y-5 lg:col-span-7">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-accent-on-dark)]">
                <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>المنصة الدولية للتدريب والتطوير · MDTD</span>
              </p>

              <h1
                className="font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-[2.75rem]"
                style={{ textWrap: 'balance' }}
              >
                اكتشف الدورات التي تناسب أهدافك
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
                محرك بحث ذكي يستكشف أشهر المنصات التدريبية العالمية والعربية ليعرض لك الدورات الأنسب بتفاصيلها وروابطها الرسمية.
              </p>

              <div className="pt-1 text-[var(--color-ink)]">
                <SearchBar
                  value={searchInput}
                  onChange={setSearchInput}
                  onSubmit={(q) => onSearch({ q, page: 1 })}
                  onSelectSuggestion={handleSuggestion}
                  placeholder="ابحث عن أي دورة أو مهارة في المنصات العالمية والعربية..."
                  size="hero"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-medium text-white/75">وصول سريع:</span>
                {QUICK_FILTERS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => onSearch(item.query)}
                    className="inline-flex h-8 items-center rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-medium text-white whitespace-nowrap transition-colors duration-150 hover:border-[var(--color-accent-on-dark)]/60 hover:bg-white/18 hover:text-[var(--color-accent-on-dark)]"
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onNavigateAdvisor}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--color-accent-on-dark)]/50 bg-[var(--color-accent)]/25 px-3 text-xs font-semibold text-[var(--color-accent-on-dark)] whitespace-nowrap transition-colors duration-150 hover:bg-[var(--color-accent)] hover:text-white"
                >
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>اختر لي دورة</span>
                </button>
              </div>
            </div>

            {/* عمود اللوحة البصرية التفاعلية */}
            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[260px] overflow-hidden rounded-2xl border border-white/15 bg-[var(--color-brand-deep)] shadow-lg">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_mdtd_learning_1795997417547.jpg"
                    alt="بيئة تعلّم وبحث رقمي حديثة"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover aspect-[4/3] lg:aspect-auto"
                  />
                ) : (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center gap-3 bg-gradient-to-br from-[var(--color-brand)] to-[var(--color-brand-deep)] p-6 text-center">
                    <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[var(--color-accent-on-dark)]">
                      <BookOpen className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <p className="font-display text-base font-bold text-white">
                      دليل MDTD للدورات والمسارات
                    </p>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent p-5 pt-14">
                  <div className="grid grid-cols-3 gap-3 text-white">
                    <div>
                      <p className="font-display text-xl font-extrabold tabular-nums text-[var(--color-accent-on-dark)]">
                        {stats ? stats.totalCourses : '168'}
                      </p>
                      <p className="text-[11px] text-white/85">دورة مفهرسة</p>
                    </div>
                    <div>
                      <p className="font-display text-xl font-extrabold tabular-nums">
                        {stats ? stats.totalPlatforms : '14'}
                      </p>
                      <p className="text-[11px] text-white/85">منصة تعليمية</p>
                    </div>
                    <div>
                      <p className="font-display text-xl font-extrabold tabular-nums">
                        {stats ? stats.totalCategories : '10'}
                      </p>
                      <p className="text-[11px] text-white/85">تخصصًا رئيسيًا</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* تصفح التخصصات ببطاقات أيقونية تفاعلية */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--color-border)] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
              <Sparkles className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">
              تصفح التخصصات
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onSearch({ page: 1 })}
            className="group inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-semibold text-[var(--color-brand)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-soft)]/50"
          >
            <span>جميع الدورات</span>
            <ArrowLeft
              className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {POPULAR_CATEGORIES.map(({ name, icon: Icon, tone }) => (
            <button
              key={name}
              type="button"
              onClick={() => onSearch({ category: name, page: 1 })}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-right transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[var(--color-brand)]/45 hover:shadow-[0_10px_24px_-14px_rgba(11,93,59,0.18)]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 ${
                    tone === 'accent'
                      ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] group-hover:bg-[var(--color-accent)] group-hover:text-white'
                      : 'bg-[var(--color-brand-soft)] text-[var(--color-brand)] group-hover:bg-[var(--color-brand)] group-hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="text-xs font-bold leading-snug text-[var(--color-ink)] transition-colors duration-150 group-hover:text-[var(--color-brand)] sm:text-sm">
                  {name}
                </span>
              </div>

              <ArrowLeft
                className="hidden h-4 w-4 shrink-0 text-[var(--color-brand)] opacity-0 transition-all duration-150 group-hover:-translate-x-0.5 group-hover:opacity-100 sm:block"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </section>

      {/* دعوة سريعة لمرشد الدورات */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[var(--color-brand)]/25 bg-gradient-to-l from-[var(--color-brand-soft)]/70 via-[var(--color-surface)] to-[var(--color-accent-soft)]/50 p-6 sm:flex-row sm:items-center sm:p-7">
          <div className="flex items-start gap-4">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-brand)] text-white">
              <Compass className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
                محتار من أين تبدأ؟
              </h2>
              <p className="text-sm text-[var(--color-ink-muted)]">
                أجب عن 4 اختيارات سريعة ونرشّح لك الدورات الأنسب لمستواك ولغتك ووقتك.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onNavigateAdvisor}
            className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[var(--color-brand)] px-5 text-xs font-bold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[var(--color-brand-hover)] active:scale-[0.98]"
          >
            <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>ابدأ اختيار دورتك</span>
            <ArrowLeft
              className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>
        </div>
      </section>

      {/* دورات مقترحة */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--color-border)] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
              <BookOpen className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">
              دورات مقترحة
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onSearch({ page: 1 })}
            className="group inline-flex h-10 items-center gap-2 rounded-[10px] bg-[var(--color-brand)] px-4 text-xs font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[var(--color-brand-hover)] active:scale-[0.98]"
          >
            <span>تصفح الدليل</span>
            <ArrowLeft
              className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>
        </div>

        {loading && (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="h-52 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
              />
            ))}
          </div>
        )}

        {!loading && loadError && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-[var(--color-danger)]/30 bg-[var(--color-surface)] p-8 text-center space-y-3"
          >
            <AlertTriangle
              className="mx-auto h-8 w-8 text-[var(--color-danger)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="text-sm font-semibold text-[var(--color-ink)]">
              تعذر تحميل الدورات حاليًا.
            </p>
            <button
              type="button"
              onClick={loadHomeData}
              className="inline-flex h-11 items-center justify-center rounded-[10px] bg-[var(--color-brand)] px-5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[var(--color-brand-hover)]"
            >
              إعادة المحاولة
            </button>
          </div>
        )}

        {!loading && !loadError && (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onSelectCourse={onSelectCourse}
                isFavorite={favoriteIds.includes(course.id)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        )}
      </section>

      {/* مسارات مهنية */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--color-border)] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
              <Layers className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">
              مسارات مهنية
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTracks()}
            className="group inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-semibold text-[var(--color-brand)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-soft)]/50"
          >
            <span>جميع المسارات ({CAREER_TRACKS.length})</span>
            <ArrowLeft
              className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {CAREER_TRACKS.slice(0, 3).map((track, idx) => {
            const TrackIcon = TRACK_ICONS[track.id] ?? Layers;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onNavigateTracks(track.id)}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-right transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[var(--color-brand)]/45 hover:shadow-[0_10px_24px_-14px_rgba(11,93,59,0.18)]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)] transition-colors duration-200 group-hover:bg-[var(--color-brand)] group-hover:text-white">
                      <TrackIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-accent)] tabular-nums">
                      <Globe className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>مسار {String(idx + 1).padStart(2, '0')}</span>
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-[var(--color-ink)] transition-colors duration-150 group-hover:text-[var(--color-brand)]">
                    {track.title}
                  </h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                    {track.subtitle}
                  </p>
                </div>

                <div className="mt-5 flex w-full items-center justify-between border-t border-[var(--color-surface-muted)] pt-3.5 text-xs">
                  <span className="text-[var(--color-ink-muted)] tabular-nums">
                    {track.courseIds.length} خطوات · ~{track.estimatedTotalHours} ساعة
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-brand)]">
                    <span>عرض المسار</span>
                    <ArrowLeft
                      className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
