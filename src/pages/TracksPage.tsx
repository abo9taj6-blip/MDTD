import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Briefcase,
  Check,
  Clock,
  Code2,
  Compass,
  Database,
  Globe,
  Layers,
  Share2,
  Target,
  Zap,
} from 'lucide-react';
import { CAREER_TRACKS, CareerTrack } from '../data/careerTracks';
import { courseService } from '../services/courseService';
import { Course } from '../types/course';
import { getCostLabel } from '../utils/arabicLabels';

interface TracksPageProps {
  selectedTrackId: string | null;
  onSelectTrack: (trackId: string | null) => void;
  onSelectCourse: (courseId: string) => void;
  onExploreCategory: () => void;
}

const TRACK_ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  'track-data-analyst': Database,
  'track-web-engineering': Code2,
  'track-career-readiness': Briefcase,
  'track-engineering-energy': Zap,
};

export const TracksPage: React.FC<TracksPageProps> = ({
  selectedTrackId,
  onSelectTrack,
  onSelectCourse,
  onExploreCategory,
}) => {
  const [coursesMap, setCoursesMap] = useState<Record<string, Course>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [copiedTrackLink, setCopiedTrackLink] = useState(false);
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  const loadCourses = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const uniqueIds = Array.from(new Set(CAREER_TRACKS.flatMap((t) => t.courseIds)));
      const loaded = await Promise.all(uniqueIds.map((id) => courseService.getCourseById(id)));
      const map: Record<string, Course> = {};
      for (const c of loaded) {
        if (c) map[c.id] = c;
      }
      setCoursesMap(map);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleShareTrack = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedTrackLink(true);
      window.setTimeout(() => setCopiedTrackLink(false), 2000);
    } catch {
      setCopiedTrackLink(false);
    }
  };

  const selectedTrack = selectedTrackId
    ? CAREER_TRACKS.find((t) => t.id === selectedTrackId) ?? null
    : null;

  if (selectedTrack) {
    const TrackIcon = TRACK_ICONS[selectedTrack.id] ?? Layers;
    const trackCourses = selectedTrack.courseIds
      .map((id) => coursesMap[id])
      .filter((c): c is Course => Boolean(c));

    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectTrack(null)}
            className="group inline-flex h-10 items-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
          >
            <ArrowRight
              className="h-[18px] w-[18px] transition-transform duration-150 group-hover:translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>العودة إلى المسارات</span>
          </button>

          <button
            type="button"
            onClick={handleShareTrack}
            className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
          >
            {copiedTrackLink ? (
              <>
                <Check className="h-[18px] w-[18px] text-[var(--color-brand)]" strokeWidth={1.75} aria-hidden="true" />
                <span className="text-[var(--color-brand)]">تم نسخ رابط المسار</span>
              </>
            ) : (
              <>
                <Share2 className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                <span>مشاركة المسار</span>
              </>
            )}
          </button>
        </div>

        <section className="rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8 space-y-7">
          <div className="flex flex-col gap-5 border-b border-[var(--color-surface-muted)] pb-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-4 max-w-2xl">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
                <TrackIcon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="space-y-1.5">
                <h1 className="font-display text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
                  {selectedTrack.title}
                </h1>
                <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
                  {selectedTrack.subtitle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] px-4 py-3 text-xs text-[var(--color-ink)] shrink-0">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Layers className="h-4 w-4 text-[var(--color-brand)]" strokeWidth={1.75} aria-hidden="true" />
                <span>{selectedTrack.courseIds.length} خطوات</span>
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock className="h-4 w-4 text-[var(--color-ink-muted)]" strokeWidth={1.75} aria-hidden="true" />
                <span>~{selectedTrack.estimatedTotalHours} ساعة</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-[var(--color-accent)]" strokeWidth={1.75} aria-hidden="true" />
                <span>{selectedTrack.languageSummary}</span>
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-xs font-bold text-[var(--color-ink)]">
              <Target className="h-4 w-4 text-[var(--color-brand)]" strokeWidth={1.75} aria-hidden="true" />
              <span>المخرجات</span>
            </h2>
            <ul className="grid gap-2.5 sm:grid-cols-3">
              {selectedTrack.outcomes.map((outcome) => (
                <li
                  key={outcome}
                  className="flex items-start gap-2 rounded-xl bg-[var(--color-canvas)] px-3.5 py-3 text-xs leading-relaxed text-[var(--color-ink)]"
                >
                  <BookOpenCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-brand)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-bold text-[var(--color-ink)]">خطوات المسار</h2>
            {loading ? (
              <div className="grid gap-3 md:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-24 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas)]"
                  />
                ))}
              </div>
            ) : loadError ? (
              <div
                role="alert"
                className="rounded-2xl border border-[var(--color-danger)]/30 bg-[var(--color-canvas)] p-6 text-center space-y-3"
              >
                <AlertTriangle className="mx-auto h-7 w-7 text-[var(--color-danger)]" strokeWidth={1.75} aria-hidden="true" />
                <p className="text-sm font-semibold text-[var(--color-ink)]">
                  تعذر تحميل دورات المسار حاليًا.
                </p>
                <button
                  type="button"
                  onClick={loadCourses}
                  className="inline-flex h-10 items-center justify-center rounded-[10px] bg-[var(--color-brand)] px-5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[var(--color-brand-hover)]"
                >
                  إعادة المحاولة
                </button>
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {trackCourses.map((course, stepIdx) => (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => onSelectCourse(course.id)}
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas)]/70 p-4 text-right transition-[transform,border-color,box-shadow,background-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-brand)]/45 hover:bg-[var(--color-surface)] hover:shadow-sm"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] font-display text-sm font-extrabold text-[var(--color-brand)] tabular-nums transition-colors duration-200 group-hover:bg-[var(--color-brand)] group-hover:text-white">
                        {String(stepIdx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 text-xs text-[var(--color-ink-muted)]">
                          <span className="font-semibold text-[var(--color-brand)]">{course.platform}</span>
                          <span aria-hidden="true">·</span>
                          <span>{getCostLabel(course)}</span>
                        </div>
                        <h3 className="truncate font-display text-sm font-bold text-[var(--color-ink)] transition-colors duration-150 group-hover:text-[var(--color-brand)]">
                          {course.title}
                        </h3>
                      </div>
                    </div>

                    <ArrowLeft
                      className="h-4 w-4 shrink-0 text-[var(--color-brand)] transition-transform duration-150 group-hover:-translate-x-0.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* ترويسة بصرية للمسارات */}
      <section className="overflow-hidden rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="grid items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center space-y-4 p-6 sm:p-8 lg:col-span-7">
            <h1 className="font-display text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
              مسارات مهنية منظمة
            </h1>
            <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
              اختر مسارًا للانتقال عبر دورات متدرجة من الأساسيات إلى التطبيق العملي.
            </p>
            <div className="flex flex-wrap gap-5 pt-1 text-xs font-semibold text-[var(--color-ink)]">
              <span className="inline-flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
                  <Target className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span>هدف محدد</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                  <Layers className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span>تسلسل متدرج</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
                  <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span>إحالة للمصدر الرسمي</span>
              </span>
            </div>
          </div>

          <div className="relative min-h-[180px] bg-[var(--color-surface-muted)] lg:col-span-5">
            {!bannerImgFailed ? (
              <img
                src="/src/assets/images/tracks_roadmap_visual_1795997417403.jpg"
                alt="تدرج المسارات المهنية خطوة بخطوة"
                referrerPolicy="no-referrer"
                onError={() => setBannerImgFailed(true)}
                className="h-full w-full object-cover aspect-[16/9] lg:aspect-auto"
              />
            ) : (
              <div className="flex h-full min-h-[180px] items-center justify-center bg-gradient-to-br from-[var(--color-brand)] to-[var(--color-brand-deep)] text-white">
                <Layers className="h-10 w-10 text-[var(--color-accent-on-dark)]" strokeWidth={1.5} aria-hidden="true" />
              </div>
            )}
          </div>
        </div>
      </section>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
            />
          ))}
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-[20px] border border-[var(--color-danger)]/30 bg-[var(--color-surface)] p-8 text-center space-y-4"
        >
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-danger)]/10 text-[var(--color-danger)]">
            <AlertTriangle className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
            تعذر تحميل المسارات التدريبية
          </h2>
          <button
            type="button"
            onClick={loadCourses}
            className="inline-flex h-11 items-center justify-center rounded-[10px] bg-[var(--color-brand)] px-6 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[var(--color-brand-hover)]"
          >
            إعادة المحاولة
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {CAREER_TRACKS.map((track: CareerTrack) => {
            const TrackIcon = TRACK_ICONS[track.id] ?? Layers;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack(track.id)}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-right transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[var(--color-brand)]/45 hover:shadow-[0_10px_28px_-14px_rgba(11,93,59,0.18)]"
              >
                <div className="flex items-start gap-4">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)] transition-colors duration-200 group-hover:bg-[var(--color-brand)] group-hover:text-white">
                    <TrackIcon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 space-y-1.5">
                    <h2 className="font-display text-xl font-bold text-[var(--color-ink)] transition-colors duration-150 group-hover:text-[var(--color-brand)]">
                      {track.title}
                    </h2>
                    <p className="line-clamp-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                      {track.subtitle}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex w-full items-center justify-between gap-3 border-t border-[var(--color-surface-muted)] pt-4">
                  <div className="flex items-center gap-4 text-xs text-[var(--color-ink-muted)]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-ink)] tabular-nums">
                      <Layers className="h-4 w-4 text-[var(--color-brand)]" strokeWidth={1.75} aria-hidden="true" />
                      <span>{track.courseIds.length} خطوات</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Clock className="h-4 w-4 text-[var(--color-accent)]" strokeWidth={1.75} aria-hidden="true" />
                      <span>~{track.estimatedTotalHours} ساعة</span>
                    </span>
                  </div>

                  <span className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-semibold text-[var(--color-brand)] whitespace-nowrap transition-colors duration-150 group-hover:border-[var(--color-brand)] group-hover:bg-[var(--color-brand)] group-hover:text-white">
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
      )}

      <div className="flex flex-col items-start justify-between gap-4 rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
            تبحث عن دورة منفردة؟
          </h2>
          <p className="text-sm text-[var(--color-ink-muted)]">
            استعرض جميع الدورات حسب التخصص واللغة والتكلفة.
          </p>
        </div>
        <button
          type="button"
          onClick={onExploreCategory}
          className="group inline-flex h-11 shrink-0 items-center gap-2 rounded-[10px] bg-[var(--color-brand)] px-5 text-xs font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[var(--color-brand-hover)] active:scale-[0.99]"
        >
          <span>اكتشف الدورات</span>
          <ArrowLeft
            className="h-[18px] w-[18px] transition-transform duration-150 group-hover:-translate-x-0.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
};
