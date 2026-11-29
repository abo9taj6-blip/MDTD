import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  Code2,
  Database,
  Languages,
  Layers,
  Megaphone,
  Palette,
  Shield,
  Zap,
} from 'lucide-react';
import { CourseCard } from '../components/CourseCard';
import { SearchBar } from '../components/SearchBar';
import { CAREER_TRACKS } from '../data/careerTracks';
import { courseService, SearchSuggestion } from '../services/courseService';
import { Course, CourseFilterQuery } from '../types/course';

interface HomePageProps {
  onSearch: (query: CourseFilterQuery) => void;
  onSelectCourse: (courseId: string) => void;
  onNavigateTracks: () => void;
  favoriteIds: string[];
  onToggleFavorite: (courseId: string) => void;
}

const POPULAR_CATEGORIES = [
  { name: 'البيانات والذكاء الاصطناعي', icon: Database },
  { name: 'البرمجة وتطوير البرمجيات', icon: Code2 },
  { name: 'إدارة المشاريع والأعمال', icon: Briefcase },
  { name: 'الأمن السيبراني والشبكات', icon: Shield },
  { name: 'التصميم وتجربة المستخدم', icon: Palette },
  { name: 'التسويق الرقمي', icon: Megaphone },
  { name: 'الهندسة والطاقة', icon: Zap },
  { name: 'اللغات والمهارات الأكاديمية', icon: Languages },
];

export const HomePage: React.FC<HomePageProps> = ({
  onSearch,
  onSelectCourse,
  onNavigateTracks,
  favoriteIds,
  onToggleFavorite,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [featured, setFeatured] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const loadFeatured = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const featuredCourses = await courseService.getFeaturedCourses(6);
      setFeatured(featuredCourses);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeatured();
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
    <div className="space-y-14 sm:space-y-18">
      {/* الواجهة الافتتاحية: عنوان قصير وبحث بارز */}
      <section className="border-b border-[var(--color-brand-hover)] bg-gradient-to-b from-[var(--color-brand)] to-[#0A3B24] pt-12 pb-14 text-white sm:pt-16 sm:pb-18">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center space-y-5">
            <p className="text-xs font-semibold tracking-wide text-[#E5C882]">
              المنصة الدولية للتدريب والتطوير · MDTD
            </p>

            <h1
              className="font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              اكتشف الدورات التي تناسب أهدافك
            </h1>

            <p className="mx-auto max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
              دليل عربي يجمع الدورات والمسارات التدريبية عبر المنصات العالمية والعربية دون الحاجة
              لتسجيل حساب.
            </p>

            <div className="pt-2 text-[var(--color-ink)]">
              <SearchBar
                value={searchInput}
                onChange={setSearchInput}
                onSubmit={(q) => onSearch({ q, page: 1 })}
                onSelectSuggestion={handleSuggestion}
                size="hero"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-1 text-xs text-white/85">
              <span>بحث سريع:</span>
              {['Python', 'إدارة المشاريع', 'تصميم', 'Excel'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => onSearch({ q: sample, page: 1 })}
                  className="underline decoration-[var(--color-accent)]/80 underline-offset-4 transition-colors duration-150 hover:text-[#E5C882]"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* تصفح التخصصات بأيقونات 24px موحدة */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 border-b border-[var(--color-border)] pb-4">
          <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">
            تصفح التخصصات
          </h2>
          <button
            type="button"
            onClick={() => onSearch({ page: 1 })}
            className="group inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-semibold text-[var(--color-brand)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-soft)]/50"
          >
            <span>جميع التخصصات</span>
            <ArrowLeft
              className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {POPULAR_CATEGORIES.map(({ name, icon: Icon }) => (
            <button
              key={name}
              type="button"
              onClick={() => onSearch({ category: name, page: 1 })}
              className="group flex items-center gap-3.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-right transition-[border-color,box-shadow] duration-200 hover:border-[var(--color-brand)]/40 hover:shadow-sm"
            >
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)] transition-colors duration-200 group-hover:bg-[var(--color-brand)] group-hover:text-white group-focus-visible:bg-[var(--color-brand)] group-focus-visible:text-white">
                <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="text-xs font-bold leading-snug text-[var(--color-ink)] transition-colors duration-150 group-hover:text-[var(--color-brand)] sm:text-sm">
                {name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* دورات مقترحة */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 border-b border-[var(--color-border)] pb-4">
          <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">
            دورات مقترحة
          </h2>
          <button
            type="button"
            onClick={() => onSearch({ page: 1 })}
            className="group inline-flex h-11 items-center gap-2 rounded-[10px] bg-[var(--color-brand)] px-5 text-xs font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[var(--color-brand-hover)] active:scale-[0.99]"
          >
            <span>اكتشف الدورات</span>
            <ArrowLeft
              className="h-[18px] w-[18px] transition-transform duration-150 group-hover:-translate-x-0.5"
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
              onClick={loadFeatured}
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
        <div className="flex items-end justify-between gap-4 border-b border-[var(--color-border)] pb-4">
          <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">
            مسارات مهنية
          </h2>
          <button
            type="button"
            onClick={onNavigateTracks}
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
          {CAREER_TRACKS.slice(0, 3).map((track, idx) => (
            <button
              key={track.id}
              type="button"
              onClick={onNavigateTracks}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-right transition-[border-color,box-shadow] duration-200 hover:border-[var(--color-brand)]/40 hover:shadow-sm"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[var(--color-accent)] tabular-nums">
                    مسار {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[var(--color-ink-muted)] tabular-nums">
                    <Layers
                      className="h-4 w-4 text-[var(--color-ink-muted)]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{track.courseIds.length} خطوات</span>
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[var(--color-ink)] transition-colors duration-150 group-hover:text-[var(--color-brand)]">
                  {track.title}
                </h3>
                <p className="line-clamp-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                  {track.subtitle}
                </p>
              </div>

              <div className="mt-5 flex w-full items-center justify-between border-t border-[var(--color-surface-muted)] pt-4 text-xs">
                <span className="text-[var(--color-ink-muted)] tabular-nums">
                  ~{track.estimatedTotalHours} ساعة · {track.languageSummary}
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
          ))}
        </div>
      </section>
    </div>
  );
};
