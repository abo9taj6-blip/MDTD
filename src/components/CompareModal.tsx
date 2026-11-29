import React, { useEffect } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  GitCompareArrows,
  Info,
  X,
} from 'lucide-react';
import { Course } from '../types/course';
import {
  formatArabicDate,
  formatDurationDisplay,
  getCertificateLabel,
  getContentTypeLabel,
  getCostLabel,
  getDeliveryModeLabel,
  getLevelLabel,
} from '../utils/arabicLabels';
import { VerificationBadge } from './VerificationBadge';

interface CompareModalProps {
  courses: [Course, Course];
  onClose: () => void;
  onSelectCourse: (courseId: string) => void;
  onRemoveCourse: (courseId: string) => void;
}

interface ComparisonRow {
  id: string;
  label: string;
  isPrimary?: boolean;
  valueA: React.ReactNode;
  valueB: React.ReactNode;
  isDifferent: boolean;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  courses,
  onClose,
  onSelectCourse,
  onRemoveCourse,
}) => {
  const [courseA, courseB] = courses;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const costA = getCostLabel(courseA);
  const costB = getCostLabel(courseB);

  const durationA = formatDurationDisplay(courseA);
  const durationB = formatDurationDisplay(courseB);

  const certA = getCertificateLabel(courseA.certificate_status);
  const certB = getCertificateLabel(courseB.certificate_status);

  const rows: ComparisonRow[] = [
    {
      id: 'cost',
      label: 'التكلفة',
      isPrimary: true,
      valueA: <span className="font-semibold text-[#1C1F1D]">{costA}</span>,
      valueB: <span className="font-semibold text-[#1C1F1D]">{costB}</span>,
      isDifferent: costA !== costB,
    },
    {
      id: 'language',
      label: 'اللغة والترجمة',
      isPrimary: true,
      valueA: (
        <div className="space-y-1">
          <p className="font-semibold text-[#1C1F1D]">{courseA.language}</p>
          <p className="text-xs text-[#5A615D]">
            الترجمة:{' '}
            {courseA.subtitles_languages.length > 0
              ? courseA.subtitles_languages.join('، ')
              : 'غير محددة'}
          </p>
        </div>
      ),
      valueB: (
        <div className="space-y-1">
          <p className="font-semibold text-[#1C1F1D]">{courseB.language}</p>
          <p className="text-xs text-[#5A615D]">
            الترجمة:{' '}
            {courseB.subtitles_languages.length > 0
              ? courseB.subtitles_languages.join('، ')
              : 'غير محددة'}
          </p>
        </div>
      ),
      isDifferent: courseA.language !== courseB.language,
    },
    {
      id: 'duration',
      label: 'المدة وعدد الساعات',
      isPrimary: true,
      valueA: <span className="tabular-nums font-semibold text-[#1C1F1D]">{durationA}</span>,
      valueB: <span className="tabular-nums font-semibold text-[#1C1F1D]">{durationB}</span>,
      isDifferent: durationA !== durationB,
    },
    {
      id: 'certificate',
      label: 'توفر الشهادة',
      isPrimary: true,
      valueA: (
        <div className="space-y-1">
          <p className="font-semibold text-[#1C1F1D]">{certA}</p>
          <p className="text-xs leading-relaxed text-[#5A615D]">
            {courseA.certificate_details || 'غير محدد'}
          </p>
        </div>
      ),
      valueB: (
        <div className="space-y-1">
          <p className="font-semibold text-[#1C1F1D]">{certB}</p>
          <p className="text-xs leading-relaxed text-[#5A615D]">
            {courseB.certificate_details || 'غير محدد'}
          </p>
        </div>
      ),
      isDifferent: courseA.certificate_status !== courseB.certificate_status,
    },
    {
      id: 'platform',
      label: 'المنصة المقدمة',
      valueA: <span className="font-medium text-[#0F5132]">{courseA.platform}</span>,
      valueB: <span className="font-medium text-[#0F5132]">{courseB.platform}</span>,
      isDifferent: courseA.platform !== courseB.platform,
    },
    {
      id: 'level',
      label: 'المستوى ونوع التدريب',
      valueA: (
        <span>
          {getLevelLabel(courseA.level)} · {getContentTypeLabel(courseA.content_type)} ·{' '}
          {getDeliveryModeLabel(courseA.delivery_mode)}
        </span>
      ),
      valueB: (
        <span>
          {getLevelLabel(courseB.level)} · {getContentTypeLabel(courseB.content_type)} ·{' '}
          {getDeliveryModeLabel(courseB.delivery_mode)}
        </span>
      ),
      isDifferent:
        courseA.level !== courseB.level ||
        courseA.content_type !== courseB.content_type ||
        courseA.delivery_mode !== courseB.delivery_mode,
    },
    {
      id: 'verification',
      label: 'موثوقية السجل وآخر تحقق',
      valueA: (
        <div className="space-y-1.5">
          <VerificationBadge status={courseA.verification_status} />
          <p className="text-xs text-[#5A615D]">
            آخر تحقق: {formatArabicDate(courseA.last_verified_at)}
          </p>
        </div>
      ),
      valueB: (
        <div className="space-y-1.5">
          <VerificationBadge status={courseB.verification_status} />
          <p className="text-xs text-[#5A615D]">
            آخر تحقق: {formatArabicDate(courseB.last_verified_at)}
          </p>
        </div>
      ),
      isDifferent: courseA.verification_status !== courseB.verification_status,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#DCD8CD] bg-[#FAF9F6] shadow-2xl">
        {/* ترويسة الحوار */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E5E2D9] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <GitCompareArrows className="h-5 w-5 text-[#0F5132]" aria-hidden="true" />
            <div>
              <h2
                id="compare-modal-title"
                className="font-display text-lg font-bold text-[#1C1F1D] sm:text-xl"
              >
                مقارنة بين دورتين تدريبيتين
              </h2>
              <p className="text-xs text-[#5A615D]">
                مقارنة مباشرة للتكلفة، اللغة، المدة، وتوفر الشهادة لمساعدتك في اختيار المسار الأنسب.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق جدول المقارنة"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#DCD8CD] bg-white text-[#1C1F1D] hover:border-[#0F5132] hover:text-[#0F5132]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* جدول المقارنة القابل للتمرير */}
        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <div className="overflow-x-auto rounded-xl border border-[#E5E2D9] bg-white">
            <table className="w-full min-w-[640px] border-collapse text-right text-sm">
              <thead>
                <tr className="border-b border-[#E5E2D9] bg-[#F5F3ED]">
                  <th
                    scope="col"
                    className="w-44 px-4 py-4 text-xs font-bold text-[#4B524E]"
                  >
                    وجه المقارنة
                  </th>
                  {[courseA, courseB].map((course, idx) => (
                    <th key={course.id} scope="col" className="w-[40%] px-4 py-4 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <span className="text-xs font-semibold text-[#0F5132]">
                            الخيار {idx === 0 ? 'الأول' : 'الثاني'} · {course.platform}
                          </span>
                          <p className="font-display text-base font-bold leading-snug text-[#1C1F1D]">
                            {course.title}
                          </p>
                          {course.original_title &&
                            course.original_title.trim() !== course.title.trim() && (
                              <p
                                dir="ltr"
                                className="text-right text-xs font-normal text-[#6B726E]"
                              >
                                {course.original_title}
                              </p>
                            )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveCourse(course.id)}
                          aria-label={`إزالة ${course.title} من المقارنة`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#DCD8CD] bg-white text-[#5A615D] hover:border-[#8B2635] hover:text-[#8B2635]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE6]">
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className={row.isPrimary ? 'bg-white' : 'bg-[#FAF9F6]/60'}
                  >
                    <th
                      scope="row"
                      className="px-4 py-4 align-top text-xs font-bold text-[#2D3330]"
                    >
                      <div className="space-y-1.5">
                        <span>{row.label}</span>
                        <div>
                          {row.isDifferent ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#85621B]">
                              <GitCompareArrows className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span>مختلفان</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F5132]">
                              <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span>متطابقان</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </th>
                    <td
                      className={`px-4 py-4 align-top leading-relaxed ${
                        row.isDifferent && row.isPrimary ? 'bg-[#B5892E]/5' : ''
                      }`}
                    >
                      {row.valueA}
                    </td>
                    <td
                      className={`px-4 py-4 align-top leading-relaxed ${
                        row.isDifferent && row.isPrimary ? 'bg-[#B5892E]/5' : ''
                      }`}
                    >
                      {row.valueB}
                    </td>
                  </tr>
                ))}

                {/* صف الإجراءات */}
                <tr className="bg-[#FAF9F6]">
                  <th
                    scope="row"
                    className="px-4 py-4 align-middle text-xs font-bold text-[#2D3330]"
                  >
                    الانتقال والتفاصيل
                  </th>
                  {[courseA, courseB].map((course) => (
                    <td key={course.id} className="px-4 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectCourse(course.id);
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#0F5132] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F5132] whitespace-nowrap transition-colors hover:bg-[#0F5132] hover:text-white"
                        >
                          <span>التفاصيل الكاملة</span>
                          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>

                        <a
                          href={course.course_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F5132] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#0B3D26]"
                        >
                          <span>انتقل إلى الدورة</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* تذييل الحوار */}
        <div className="flex flex-col gap-3 border-t border-[#E5E2D9] bg-white px-5 py-3.5 text-xs text-[#4B524E] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-start gap-2 sm:items-center">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B5892E] sm:mt-0" aria-hidden="true" />
            <span>
              تخضع الأسعار وتوفر الشهادة وشروط التسجيل للتحديث لدى المنصات الأصلية المقدمة لكل
              دورة.
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] shrink-0 self-end rounded-lg border border-[#D4CFC2] bg-[#FAF9F6] px-4 py-1.5 text-xs font-semibold text-[#1C1F1D] hover:border-[#0F5132] sm:self-auto"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
