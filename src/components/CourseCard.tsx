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
import { CourseCover } from './CourseCover';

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
      <article className="group flex flex-col justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[var(--color-brand)]/45 hover:shadow-[0_10px_28px_-14px_rgba(11,93,59,0.18)] sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => onSelectCourse(course.id)}
          className="block w-full shrink-0 text-right sm:w-44"
          aria-label={`عرض تفاصيل دورة ${course.title}`}
        >
          <CourseCover
            src={course.cover_image}
            title={course.title}
            category={course.category}
            className="aspect-[16/10] w-full rounded-xl border border-[var(--color-border)]"
            imgClassName="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
          />
        </button>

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

          {course.match_reason && (
            <p className="line-clamp-1 text-xs font-medium text-[var(--color-brand)]">
              {course.match_reason}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-0.5 text-xs text-[var(--color-ink-muted)]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-ink)]">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
                <CreditCard className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span>{costLabel}</span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)]">
                <Globe className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span>{course.language}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                <Clock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </span>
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
              aria-label={
                isFavorite
                  ? `إزالة ${course.title} من المفضلة`
                  : `حفظ ${course.title} في المفضلة`
              }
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
            className="inline-flex h-10 items-center justify-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-semibold text-[var(--color-brand)] whitespace-nowrap transition-colors duration-150 group-hover:border-[var(--color-brand)] group-hover:bg-[var(--color-brand)] group-hover:text-white"
          >
            <span>عرض التفاصيل</span>
            <ArrowLeft className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[var(--color-brand)]/45 hover:shadow-[0_10px_28px_-14px_rgba(11,93,59,0.18)]">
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
              <span className="shrink-0 font-bold text-[var(--color-brand)]">{course.platform}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{course.category}</span>
            </div>

            {onToggleFavorite && (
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

          {course.match_reason && (
            <p className="line-clamp-1 text-xs font-medium text-[var(--color-brand)]">
              {course.match_reason}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 space-y-4 border-t border-[var(--color-surface-muted)] p-5 pt-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--color-ink-muted)]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-ink)]">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
              <CreditCard className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span>{costLabel}</span>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)]">
              <Globe className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span>{course.language}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
              <Clock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span>{durationLabel}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectCourse(course.id)}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-semibold text-[var(--color-brand)] whitespace-nowrap transition-colors duration-150 group-hover:border-[var(--color-brand)] group-hover:bg-[var(--color-brand)] group-hover:text-white"
        >
          <span>عرض التفاصيل</span>
          <ArrowLeft className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};
