import React from 'react';
import {
  Award,
  BarChart2,
  Clock,
  CreditCard,
  Globe,
  ArrowLeft,
  AlertCircle,
  Check,
  GitCompareArrows,
} from 'lucide-react';
import { Course, ViewMode } from '../types/course';
import {
  formatDurationDisplay,
  getCertificateLabel,
  getContentTypeLabel,
  getCostLabel,
  getLevelLabel,
} from '../utils/arabicLabels';
import { VerificationBadge } from './VerificationBadge';

interface CourseCardProps {
  course: Course;
  viewMode?: ViewMode;
  onSelectCourse: (courseId: string) => void;
  isSelectedForCompare?: boolean;
  isCompareLimitReached?: boolean;
  onToggleCompare?: (course: Course) => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({
  course,
  viewMode = 'grid',
  onSelectCourse,
  isSelectedForCompare = false,
  isCompareLimitReached = false,
  onToggleCompare,
}) => {
  const costLabel = getCostLabel(course);
  const durationLabel = formatDurationDisplay(course);
  const certLabel = getCertificateLabel(course.certificate_status);
  const levelLabel = getLevelLabel(course.level);
  const contentTypeLabel = getContentTypeLabel(course.content_type);

  const hasIncompleteData =
    course.duration_hours === null ||
    course.level === 'unspecified' ||
    course.certificate_status === 'unspecified' ||
    course.cost_type === 'unspecified';

  const showOriginalTitle =
    course.original_title &&
    course.original_title.trim() !== course.title.trim();

  if (viewMode === 'list') {
    return (
      <article className="flex flex-col justify-between gap-4 rounded-xl border border-[#E5E2D9] bg-white p-5 transition-colors duration-150 hover:border-[#0F5132]/40 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A615D]">
              <span className="font-semibold text-[#0F5132]">{course.platform}</span>
              <span aria-hidden="true">·</span>
              <span>{course.category}</span>
              <span aria-hidden="true">·</span>
              <span>{contentTypeLabel}</span>
            </div>
            <VerificationBadge status={course.verification_status} />
          </div>

          <div>
            <h3 className="font-display text-lg font-bold leading-snug text-[#1C1F1D]">
              <button
                type="button"
                onClick={() => onSelectCourse(course.id)}
                className="text-right hover:text-[#0F5132] transition-colors"
              >
                {course.title}
              </button>
            </h3>
            {showOriginalTitle && (
              <p dir="ltr" className="mt-0.5 truncate text-right text-xs text-[#6B726E]">
                {course.original_title}
              </p>
            )}
          </div>

          <p className="line-clamp-2 text-sm leading-relaxed text-[#4B524E]">
            {course.short_description}
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-[#3C423E]">
            <span className="inline-flex items-center gap-1.5">
              <CreditCard className="h-3.5 w-3.5 text-[#0F5132]" aria-hidden="true" />
              <span>{costLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-[#5A615D]" aria-hidden="true" />
              <span>{course.language}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-[#5A615D]" aria-hidden="true" />
              <span>{durationLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5 text-[#B5892E]" aria-hidden="true" />
              <span>{certLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BarChart2 className="h-3.5 w-3.5 text-[#5A615D]" aria-hidden="true" />
              <span>المستوى: {levelLabel}</span>
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-[#F0EDE6] pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
          {hasIncompleteData && (
            <span className="inline-flex items-center gap-1 text-[11px] text-[#7A6228]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>بعض البيانات غير محددة</span>
            </span>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {onToggleCompare && (
              <button
                type="button"
                onClick={() => onToggleCompare(course)}
                disabled={!isSelectedForCompare && isCompareLimitReached}
                aria-pressed={isSelectedForCompare}
                title={
                  !isSelectedForCompare && isCompareLimitReached
                    ? 'يمكنك مقارنة دورتين كحد أقصى في الوقت نفسه'
                    : undefined
                }
                className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                  isSelectedForCompare
                    ? 'border-[#B5892E] bg-[#B5892E]/12 text-[#6B4E12]'
                    : 'border-[#DCD8CD] bg-[#FAF9F6] text-[#2D3330] hover:border-[#0F5132] hover:text-[#0F5132] disabled:cursor-not-allowed disabled:opacity-45'
                }`}
              >
                {isSelectedForCompare ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>في المقارنة</span>
                  </>
                ) : (
                  <>
                    <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>مقارنة</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => onSelectCourse(course.id)}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#0F5132] bg-white px-4 py-2 text-xs font-semibold text-[#0F5132] whitespace-nowrap transition-colors duration-150 hover:bg-[#0F5132] hover:text-white"
            >
              <span>التفاصيل</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="flex h-full flex-col justify-between rounded-xl border border-[#E5E2D9] bg-white p-5 transition-colors duration-150 hover:border-[#0F5132]/45">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#0F5132]">{course.platform}</span>
          <VerificationBadge status={course.verification_status} />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#5A615D]">
          <span>{course.category}</span>
          <span aria-hidden="true">·</span>
          <span>{contentTypeLabel}</span>
        </div>

        <div>
          <h3 className="font-display text-lg font-bold leading-snug text-[#1C1F1D]">
            <button
              type="button"
              onClick={() => onSelectCourse(course.id)}
              className="text-right hover:text-[#0F5132] transition-colors"
            >
              {course.title}
            </button>
          </h3>
          {showOriginalTitle && (
            <p dir="ltr" className="mt-1 truncate text-right text-xs text-[#6B726E]">
              {course.original_title}
            </p>
          )}
        </div>

        <p className="line-clamp-3 text-sm leading-relaxed text-[#4B524E]">
          {course.short_description}
        </p>
      </div>

      <div className="mt-5 space-y-4 border-t border-[#F0EDE6] pt-4">
        <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs text-[#3C423E]">
          <div className="col-span-2 flex items-center gap-1.5">
            <CreditCard className="h-3.5 w-3.5 shrink-0 text-[#0F5132]" aria-hidden="true" />
            <dt className="sr-only">التكلفة</dt>
            <dd className="font-medium text-[#1C1F1D]">{costLabel}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5 shrink-0 text-[#5A615D]" aria-hidden="true" />
            <dt className="sr-only">اللغة</dt>
            <dd className="truncate">{course.language}</dd>
          </div>
          <div className="flex items-center gap-1.5 tabular-nums">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#5A615D]" aria-hidden="true" />
            <dt className="sr-only">المدة</dt>
            <dd className="truncate">{durationLabel}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5 shrink-0 text-[#B5892E]" aria-hidden="true" />
            <dt className="sr-only">الشهادة</dt>
            <dd className="truncate">{certLabel}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <BarChart2 className="h-3.5 w-3.5 shrink-0 text-[#5A615D]" aria-hidden="true" />
            <dt className="sr-only">المستوى</dt>
            <dd className="truncate">{levelLabel}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {hasIncompleteData ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-[#7A6228]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>بيانات غير مكتملة</span>
            </span>
          ) : (
            <span className="text-[11px] text-[#6B726E]">
              {course.is_demo ? 'سجل عرض تجريبي' : 'مصدر موثق'}
            </span>
          )}

          <div className="flex items-center gap-2">
            {onToggleCompare && (
              <button
                type="button"
                onClick={() => onToggleCompare(course)}
                disabled={!isSelectedForCompare && isCompareLimitReached}
                aria-pressed={isSelectedForCompare}
                title={
                  !isSelectedForCompare && isCompareLimitReached
                    ? 'يمكنك مقارنة دورتين كحد أقصى في الوقت نفسه'
                    : undefined
                }
                className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                  isSelectedForCompare
                    ? 'border-[#B5892E] bg-[#B5892E]/12 text-[#6B4E12]'
                    : 'border-[#DCD8CD] bg-[#FAF9F6] text-[#2D3330] hover:border-[#0F5132] hover:text-[#0F5132] disabled:cursor-not-allowed disabled:opacity-45'
                }`}
              >
                {isSelectedForCompare ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>في المقارنة</span>
                  </>
                ) : (
                  <>
                    <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>مقارنة</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => onSelectCourse(course.id)}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#0F5132] bg-white px-4 py-2 text-xs font-semibold text-[#0F5132] whitespace-nowrap transition-colors duration-150 hover:bg-[#0F5132] hover:text-white"
            >
              <span>التفاصيل</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
