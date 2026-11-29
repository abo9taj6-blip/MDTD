import React from 'react';
import {
  ArrowLeft,
  Bookmark,
  Clock,
  CreditCard,
  Globe,
} from 'lucide-react';
import { Course, ViewMode } from '../types/course';
import { formatDurationDisplay, getCostShortLabel } from '../utils/arabicLabels';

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

  if (viewMode === 'list') {
    return (
      <article className="group flex flex-col justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-[border-color,box-shadow] duration-200 hover:border-[var(--color-brand)]/40 hover:shadow-sm sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-ink-muted)]">
            <span className="font-bold text-[var(--color-brand)]">{course.platform}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{course.category}</span>
          </div>

          <h3 className="font-display text-lg font-bold leading-snug text-[var(--color-ink)]">
            <button
              type="button"
              onClick={() => onSelectCourse(course.id)}
              className="text-right transition-colors duration-150 group-hover:text-[var(--color-brand)]"
            >
              {course.title}
            </button>
          </h3>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-0.5 text-xs text-[var(--color-ink-muted)]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-ink)]">
              <CreditCard className="h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" strokeWidth={1.75} aria-hidden="true" />
              <span>{costLabel}</span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" strokeWidth={1.75} aria-hidden="true" />
              <span>{course.language}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" strokeWidth={1.75} aria-hidden="true" />
              <span>{durationLabel}</span>
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[var(--color-surface-muted)] pt-3 sm:border-t-0 sm:pt-0">
          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(course.id)}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-[10px] border transition-all duration-150 active:scale-95 ${
                isFavorite
                  ? 'border-[var(--color-accent)]/50 bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]'
              }`}
            >
              <Bookmark
                className={`h-[18px] w-[18px] transition-transform duration-150 ${
                  isFavorite ? 'scale-110 fill-current' : ''
                }`}
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          )}

          <button
            type="button"
            onClick={() => onSelectCourse(course.id)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-semibold text-[var(--color-brand)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-soft)]/50 active:bg-[var(--color-brand-soft)]"
          >
            <span>عرض التفاصيل</span>
            <ArrowLeft className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-[border-color,box-shadow] duration-200 hover:border-[var(--color-brand)]/40 hover:shadow-sm">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5 text-xs text-[var(--color-ink-muted)]">
            <span className="shrink-0 font-bold text-[var(--color-brand)]">{course.platform}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{course.category}</span>
          </div>

          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(course.id)}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border transition-all duration-150 active:scale-95 ${
                isFavorite
                  ? 'border-[var(--color-accent)]/50 bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                  : 'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink-muted)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]'
              }`}
            >
              <Bookmark
                className={`h-[18px] w-[18px] transition-transform duration-150 ${
                  isFavorite ? 'scale-110 fill-current' : ''
                }`}
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          )}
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
      </div>

      <div className="mt-5 space-y-4 border-t border-[var(--color-surface-muted)] pt-4">
        <div className="grid grid-cols-3 gap-2 text-xs text-[var(--color-ink-muted)]">
          <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-[var(--color-ink)]">
            <CreditCard className="h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" strokeWidth={1.75} aria-hidden="true" />
            <span className="truncate">{costLabel}</span>
          </span>

          <span className="inline-flex min-w-0 items-center gap-1.5">
            <Globe className="h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" strokeWidth={1.75} aria-hidden="true" />
            <span className="truncate">{course.language}</span>
          </span>

          <span className="inline-flex min-w-0 items-center gap-1.5 tabular-nums">
            <Clock className="h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" strokeWidth={1.75} aria-hidden="true" />
            <span className="truncate">{durationLabel}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectCourse(course.id)}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-semibold text-[var(--color-brand)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-soft)]/50 active:bg-[var(--color-brand-soft)]"
        >
          <span>عرض التفاصيل</span>
          <ArrowLeft className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};
