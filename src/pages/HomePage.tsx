import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Briefcase,
  Code2,
  Compass,
  Database,
  ExternalLink,
  Languages,
  Layers,
  Megaphone,
  Palette,
  Search,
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
    <div className="space-y-16 sm:space-y-20">
      {/* القسم الافتتاحي الرسمي وحقل البحث */}
      <section className="border-b border-[#093621] bg-gradient-to-b from-[#0D4A2E] to-[#0A3B24] pt-12 pb-14 text-white sm:pt-16 sm:pb-18">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center space-y-6">
            <p className="text-xs font-semibold tracking-wide text-[#E5C882]">
              المنصة الدولية للتدريب والتطوير · دليل عربي شامل للفرص التدريبية
            </p>

            <h1
              className="font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              اكتشف الدورات التي تناسب أهدافك
            </h1>

            <p className="mx-auto max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
              ابحث في الدورات والمسارات التدريبية عبر المنصات العالمية والعربية حسب التخصص واللغة
              والتكلفة والشهادة — مباشرة ودون تسجيل حساب.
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

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-1 text-xs text-white/80">
              <span>أمثلة بحث سريعة:</span>
              {['Python', 'إدارة المشاريع', 'مجانية بالعربية', 'شهادة مهنية'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => onSearch({ q: sample, page: 1 })}
                  className="underline decoration-[#D4AA4A]/70 underline-offset-4 transition-colors hover:text-[#E5C882]"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* التخصصات الشائعة بأيقونات موحدة */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">
              تصفح حسب التخصص
            </h2>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
              اختر مجالًا مهنيًا للانتقال مباشرة إلى الدورات المصنّفة ضمنه.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSearch({ page: 1 })}
            className="inline-flex min-h-[38px] items-center gap-1.5 self-start text-xs font-bold text-[var(--color-brand)] hover:underline sm:self-auto"
          >
            <span>عرض جميع التخصصات</span>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {POPULAR_CATEGORIES.map(({ name, icon: Icon }) => (
            <button
              key={name}
              type="button"
              onClick={() => onSearch({ category: name, page: 1 })}
              className="group flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-right transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--color-brand)]/50 hover:bg-[var(--color-brand-soft)]/45 hover:shadow-xs"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-brand-soft)] text-[var(--color-brand)] transition-all duration-150 group-hover:scale-105 group-hover:bg-[var(--color-brand)] group-hover:text-white">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-bold leading-snug text-[var(--color-ink)] sm:text-sm">
                {name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* قسم الدورات المختارة */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">
              دورات وبرامج مختارة
            </h2>
            <p className="text-sm text-[var(--color-ink-muted)]">
              اختيارات متنوعة جاهزة للتصفح السريع أو الحفظ في المفضلة.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSearch({ page: 1 })}
            className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-lg bg-[var(--color-brand)] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[var(--color-brand-hover)] sm:self-auto"
          >
            <span>استكشف كامل الدليل</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {loading && (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="h-60 animate-pulse rounded-xl border border-[var(--color-border)] bg-white p-5"
              />
            ))}
          </div>
        )}

        {!loading && loadError && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-[var(--color-danger)]/30 bg-white p-8 text-center space-y-3"
          >
            <AlertTriangle className="mx-auto h-8 w-8 text-[var(--color-danger)]" aria-hidden="true" />
            <p className="text-sm font-semibold text-[var(--color-ink)]">
              تعذر تحميل الدورات المختارة حاليًا.
            </p>
            <button
              type="button"
              onClick={loadFeatured}
              className="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-[var(--color-brand)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-brand-hover)]"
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

      {/* المسارات المهنية المقترحة */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">
              مسارات مهنية متكاملة
            </h2>
            <p className="text-sm text-[var(--color-ink-muted)]">
              خطط تعلّم مرتبة تجمع دورات من منصات متعددة للوصول إلى جاهزية مهنية واضحة.
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateTracks}
            className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-lg border border-[var(--color-border)] bg-white px-4 py-2 text-xs font-semibold text-[var(--color-ink)] whitespace-nowrap transition-colors hover:border-[var(--color-brand)] hover:text-[var(--color-brand)] sm:self-auto"
          >
            <span>جميع المسارات ({CAREER_TRACKS.length})</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {CAREER_TRACKS.slice(0, 3).map((track, idx) => (
            <article
              key={track.id}
              className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-all duration-150 hover:border-[var(--color-brand)]/45 hover:shadow-xs"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[var(--color-accent)] tabular-nums">
                    مسار {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--color-ink-muted)] tabular-nums">
                    <Layers className="h-3.5 w-3.5 text-[var(--color-brand)]" aria-hidden="true" />
                    <span>{track.courseIds.length} مراحل</span>
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[var(--color-ink)]">
                  {track.title}
                </h3>
                <p className="line-clamp-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                  {track.subtitle}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--color-surface-muted)] pt-4 text-xs">
                <span className="text-[var(--color-ink-muted)] tabular-nums">
                  ~{track.estimatedTotalHours} ساعة · {track.languageSummary}
                </span>
                <button
                  type="button"
                  onClick={onNavigateTracks}
                  className="inline-flex items-center gap-1 font-semibold text-[var(--color-brand)] hover:underline"
                >
                  <span>عرض المسار</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* نبذة مختصرة عن MDTD وطريقة استخدامه */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-10">
          <div className="flex flex-col gap-4 border-b border-[var(--color-surface-muted)] pb-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl space-y-1.5">
              <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">
                دليل MDTD: ابحث، احفظ، ثم سجّل في المصدر الرسمي
              </h2>
              <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
                بوابة مستقلة للوصول السريع إلى الدورات المناسبة دون تسجيل دخول.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSearch({ page: 1 })}
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-[var(--color-brand)] px-5 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[var(--color-brand-hover)] md:self-auto"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>ابدأ البحث الآن</span>
            </button>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div className="group flex items-start gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-brand-soft)] text-[var(--color-brand)] transition-transform group-hover:scale-105">
                <Search className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[var(--color-ink)]">01. البحث والتصفية</h3>
                <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  حدّد التخصص واللغة والتكلفة والشهادة للوصول إلى نتائج دقيقة.
                </p>
              </div>
            </div>

            <div className="group flex items-start gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)] transition-transform group-hover:scale-105">
                <Bookmark className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[var(--color-ink)]">02. الحفظ في المفضلة</h3>
                <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  احتفظ بالدورات التي تناسبك للرجوع إليها في أي وقت.
                </p>
              </div>
            </div>

            <div className="group flex items-start gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-brand-soft)] text-[var(--color-brand)] transition-transform group-hover:scale-105">
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[var(--color-ink)]">03. الانتقال للمنصة</h3>
                <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  سجّل مباشرة في صفحة الدورة الرسمية لدى الجهة المقدمة.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
