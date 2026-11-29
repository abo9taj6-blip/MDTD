import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Briefcase,
  Clock,
  Code2,
  Database,
  Globe,
  Layers,
  Target,
  Zap,
} from 'lucide-react';
import { CAREER_TRACKS, CareerTrack } from '../data/careerTracks';
import { courseService } from '../services/courseService';
import { Course } from '../types/course';
import { getCostLabel } from '../utils/arabicLabels';

interface TracksPageProps {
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
  onSelectCourse,
  onExploreCategory,
}) => {
  const [coursesMap, setCoursesMap] = useState<Record<string, Course>>({});
  const [loading, setLoading] = useState(true);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function loadCourses() {
      const uniqueIds = Array.from(new Set(CAREER_TRACKS.flatMap((t) => t.courseIds)));
      const loaded = await Promise.all(uniqueIds.map((id) => courseService.getCourseById(id)));
      if (!mounted) return;
      const map: Record<string, Course> = {};
      for (const c of loaded) {
        if (c) map[c.id] = c;
      }
      setCoursesMap(map);
      setLoading(false);
    }
    loadCourses();
    return () => {
      mounted = false;
    };
  }, []);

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
        <div>
          <button
            type="button"
            onClick={() => setSelectedTrackId(null)}
            className="group inline-flex h-10 items-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
          >
            <ArrowRight
              className="h-[18px] w-[18px] transition-transform duration-150 group-hover:translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>العودة إلى المسارات</span>
          </button>
        </div>

        <section className="rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8 space-y-7">
          <div className="flex flex-col gap-5 border-b border-[var(--color-surface-muted)] pb-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-4 max-w-2xl">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
                <TrackIcon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="space-y-1.5">
                <h1 className="font-display text-2xl font-extrabold text-[var(--color-ink)] sm:text-3xl">
                  {selectedTrack.title}
                </h1>
                <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
                  {selectedTrack.subtitle}
                </p>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  <strong className="text-[var(--color-ink)]">الفئة المستهدفة:</strong>{' '}
                  {selectedTrack.targetAudience}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] px-4 py-3 text-xs text-[var(--color-ink)] shrink-0">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Layers className="h-4 w-4 text-[var(--color-brand)]" strokeWidth={1.75} aria-hidden="true" />
                <span>{trackCourses.length} خطوات</span>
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
              <span>المخرجات الأساسية</span>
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
            <div className="grid gap-3 md:grid-cols-2">
              {trackCourses.map((course, stepIdx) => (
                <div
                  key={course.id}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas)]/70 p-4 transition-[border-color,box-shadow,background-color] duration-200 hover:border-[var(--color-brand)]/40 hover:bg-[var(--color-surface)] hover:shadow-sm"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[var(--color-ink-muted)]">
                      <span className="font-bold text-[var(--color-brand)] tabular-nums">
                        الخطوة {stepIdx + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium">{course.platform}</span>
                      <span aria-hidden="true">·</span>
                      <span>{getCostLabel(course)}</span>
                    </div>
                    <h3 className="truncate font-display text-sm font-bold text-[var(--color-ink)] transition-colors duration-150 group-hover:text-[var(--color-brand)]">
                      {course.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectCourse(course.id)}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-semibold text-[var(--color-brand)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-soft)]/50"
                  >
                    <span>عرض</span>
                    <ArrowLeft
                      className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <header className="space-y-2 border-b border-[var(--color-border)] pb-6">
        <h1 className="font-display text-3xl font-extrabold text-[var(--color-ink)] sm:text-4xl">
          مسارات مهنية
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--color-ink-muted)]">
          اختر مسارًا تدريبيًا لاستعراض خطواته التسلسلية والدورات المكونة له.
        </p>
      </header>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {CAREER_TRACKS.map((track: CareerTrack) => {
            const TrackIcon = TRACK_ICONS[track.id] ?? Layers;
            return (
              <article
                key={track.id}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 transition-[border-color,box-shadow] duration-200 hover:border-[var(--color-brand)]/40 hover:shadow-sm"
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

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--color-surface-muted)] pt-4">
                  <div className="flex items-center gap-4 text-xs text-[var(--color-ink-muted)]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-ink)] tabular-nums">
                      <Layers className="h-4 w-4 text-[var(--color-brand)]" strokeWidth={1.75} aria-hidden="true" />
                      <span>{track.courseIds.length} خطوات</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Clock className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      <span>~{track.estimatedTotalHours} ساعة</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedTrackId(track.id)}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-semibold text-[var(--color-brand)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-soft)]/50"
                  >
                    <span>عرض المسار</span>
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
