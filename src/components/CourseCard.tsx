import React from 'react';
import {
  ArrowLeft,
  Award,
  Bookmark,
  Clock,
  CreditCard,
  Globe,
} from 'lucide-react';
import { Course, ViewMode } from '../types/course';
import {
  formatDurationDisplay,
  getCertificateLabel,
  getCostShortLabel,
} from '../utils/arabicLabels';

interface CourseCardProps {
  course: Course;
  viewMode?: ViewMode;
  onSelectCourse: (courseId: string) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (courseId: string) => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({
  course,
  viewMode = 'grid',
  onSelectCourse,
  isFavorite = false,
  onToggleFavorite,
}) => {
  const costLabel = getCostShortLabel(course.cost_type);
  const durationLabel = formatDurationDisplay(course);
  const certLabel = getCertificateLabel(course.certificate_status);
  const isFree = course.cost_type === 'free';

  if (viewMode === 'list') {
    return (
      <article className="group flex flex-col justify-between gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-all duration-150 hover:border-[var(--color-brand)]/45 hover:shadow-xs sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center gap-2 text-xs text-[var(--color-ink-muted)]">
            <span className="font-bold text-[var(--color-brand)]">{course.platform}</span>
            <span aria-hidden="true">·</span>
            <span>{course.category}</span>
          </div>

          <h3 className="font-display text-lg font-bold leading-snug text-[var(--color-ink)]">
            <button
              type="button"
              onClick={() => onSelectCourse(course.id)}
              className="text-right transition-colors group-hover:text-[var(--color-brand)]"
            >
              {course.title}
            </button>
          </h3>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1 text-xs text-[var(--color-ink-muted)]">
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                isFree ? 'text-[var(--color-brand)]' : 'text-[var(--color-ink)]'
              }`}
            >
              <CreditCard className="h-3.5 w-3.5 text-[var(--color-brand)]" aria-hidden="true" />
              <span>{costLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{course.language}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{durationLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5 text-[var(--color-accent)]" aria-hidden="true" />
              <span>{certLabel}</span>
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[var(--color-surface-muted)] pt-3 sm:border-t-0 sm:pt-0">
          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(course.id)}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
              title={isFavorite ? 'محفوظة في المفضلة' : 'حفظ في المفضلة'}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-all duration-150 active:scale-95 ${
                isFavorite
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                  : 'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink-muted)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          )}

          <button
            type="button"
            onClick={() => onSelectCourse(course.id)}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[var(--color-brand)] px-4 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[var(--color-brand-hover)]"
          >
            <span>التفاصيل</span>
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--color-brand)]/45 hover:shadow-sm">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-bold text-[var(--color-brand)]">
            {course.platform}
          </span>
          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(course.id)}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
              title={isFavorite ? 'محفوظة في المفضلة' : 'حفظ في المفضلة'}
              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all duration-150 active:scale-90 ${
                isFavorite
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                  : 'border-transparent bg-[var(--color-canvas)] text-[var(--color-ink-muted)] hover:border-[var(--color-border)] hover:text-[var(--color-brand)]'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        <h3 className="line-clamp-2 min-h-[3.25rem] font-display text-lg font-bold leading-snug text-[var(--color-ink)]">
          <button
            type="button"
            onClick={() => onSelectCourse(course.id)}
            className="text-right transition-colors group-hover:text-[var(--color-brand)]"
          >
            {course.title}
          </button>
        </h3>

        <p className="line-clamp-2 min-h-[2.65rem] text-sm leading-relaxed text-[var(--color-ink-muted)]">
          {course.short_description}
        </p>
      </div>

      <div className="mt-5 space-y-4 border-t border-[var(--color-surface-muted)] pt-4">
        <div className="grid grid-cols-2 gap-2.5 text-xs text-[var(--color-ink-muted)]">
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${
              isFree ? 'text-[var(--color-brand)]' : 'text-[var(--color-ink)]'
            }`}
          >
            <CreditCard className="h-3.5 w-3.5 shrink-0 text-[var(--color-brand)]" aria-hidden="true" />
            <span className="truncate">{costLabel}</span>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{course.language}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{durationLabel}</span>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
            <span className="truncate">{certLabel}</span>
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="truncate text-[11px] font-medium text-[var(--color-ink-muted)]">
            {course.category}
          </span>

          <button
            type="button"
            onClick={() => onSelectCourse(course.id)}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[var(--color-brand)] px-4 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[var(--color-brand-hover)]"
          >
            <span>التفاصيل</span>
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
};
