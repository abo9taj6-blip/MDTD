import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BarChart2,
  BookOpen,
  CalendarCheck,
  Clock,
  CreditCard,
  ExternalLink,
  Flag,
  Globe,
  Info,
  Layers,
  Subtitles,
} from 'lucide-react';
import { CourseCard } from '../components/CourseCard';
import { VerificationBadge } from '../components/VerificationBadge';
import { courseService } from '../services/courseService';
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

interface CourseDetailPageProps {
  courseId: string;
  onBackToSearch: () => void;
  onSelectCourse: (courseId: string) => void;
  onSuggestCorrection: (courseId: string) => void;
}

export const CourseDetailPage: React.FC<CourseDetailPageProps> = ({
  courseId,
  onBackToSearch,
  onSelectCourse,
  onSuggestCorrection,
}) => {
  const [course, setCourse] = useState<Course | null>(null);
  const [related, setRelated] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      const found = await courseService.getCourseById(courseId);
      if (!mounted) return;
      setCourse(found);
      if (found) {
        const rel = await courseService.getRelatedCourses(found, 3);
        if (mounted) setRelated(rel);
      }
      setLoading(false);
    }
    load();
    return () => {
      mounted = false;
    };
  }, [courseId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl border border-[#E5E2D9] bg-white p-8" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#E5E2D9] bg-white p-10 space-y-4">
          <AlertCircle className="mx-auto h-10 w-10 text-[#8B2635]" aria-hidden="true" />
          <h1 className="font-display text-2xl font-bold text-[#1C1F1D]">
            لم يتم العثور على الدورة المطلوبة
          </h1>
          <p className="text-sm text-[#4B524E]">
            قد يكون المعرّف غير صحيح أو تم تحديث السجل في الفهرس التجريبي.
          </p>
          <button
            type="button"
            onClick={onBackToSearch}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F5132] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0B3D26]"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>العودة إلى دليل البحث</span>
          </button>
        </div>
      </div>
    );
  }

  const showOriginalTitle =
    course.original_title && course.original_title.trim() !== course.title.trim();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* شريط المسار والعودة */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToSearch}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#DCD8CD] bg-white px-3.5 py-2 text-xs font-semibold text-[#2D3330] transition-colors hover:border-[#0F5132] hover:text-[#0F5132]"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>العودة إلى نتائج البحث</span>
        </button>

        <button
          type="button"
          onClick={() => onSuggestCorrection(course.id)}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#5A615D] hover:text-[#8B2635]"
        >
          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          <span>اقترح تصحيحًا لمعلومات هذه الدورة</span>
        </button>
      </div>

      {/* الهيكل الرئيسي: عمود المحتوى + عمود الانتقال والمواصفات */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* العمود الأساسي */}
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-2xl border border-[#E5E2D9] bg-white p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-sm text-[#4B524E]">
                <span className="font-bold text-[#0F5132]">{course.platform}</span>
                <span aria-hidden="true">·</span>
                <span>{course.category}</span>
                <span aria-hidden="true">·</span>
                <span>{course.subcategory}</span>
              </div>
              <VerificationBadge status={course.verification_status} />
            </div>

            <div className="space-y-2">
              <h1
                className="font-display text-2xl font-extrabold leading-snug text-[#1C1F1D] sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                {course.title}
              </h1>
              {showOriginalTitle && (
                <p dir="ltr" className="text-right text-sm font-medium text-[#5A615D]">
                  {course.original_title}
                </p>
              )}
            </div>

            <VerificationBadge status={course.verification_status} showTooltipText />

            <div className="border-t border-[#F0EDE6] pt-5 space-y-3">
              <h2 className="font-display text-lg font-bold text-[#1C1F1D]">نبذة عن الدورة</h2>
              <p className="text-base leading-relaxed text-[#2D3330]">{course.description}</p>
            </div>

            {/* المهارات المستهدفة */}
            {course.skills.length > 0 && (
              <div className="border-t border-[#F0EDE6] pt-5 space-y-3">
                <h2 className="font-display text-lg font-bold text-[#1C1F1D]">
                  المهارات والمحاور المستهدفة
                </h2>
                <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#2D3330]">
                  {course.skills.map((skill) => (
                    <li
                      key={skill}
                      className="inline-flex items-center gap-1.5 border-b border-[#DCD8CD] pb-0.5"
                    >
                      <span className="text-[#0F5132]" aria-hidden="true">
                        •
                      </span>
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* تفاصيل الشهادة */}
            <div className="border-t border-[#F0EDE6] pt-5 space-y-2">
              <h2 className="font-display text-lg font-bold text-[#1C1F1D]">
                حالة الشهادة وشروطها
              </h2>
              <p className="text-sm font-semibold text-[#0F5132]">
                {getCertificateLabel(course.certificate_status)}
              </p>
              <p className="text-sm leading-relaxed text-[#4B524E]">
                {course.certificate_details || 'غير محدد — يرجى مراجعة صفحة المنصة الأصلية.'}
              </p>
            </div>
          </section>

          {/* جدول المواصفات التفصيلي */}
          <section className="rounded-2xl border border-[#E5E2D9] bg-white p-6 sm:p-8">
            <h2 className="font-display text-lg font-bold text-[#1C1F1D] mb-4">
              المعلومات التفصيلية والمصدر
            </h2>
            <dl className="divide-y divide-[#F0EDE6] text-sm">
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="flex items-center gap-2 font-medium text-[#5A615D]">
                  <Globe className="h-4 w-4 text-[#0F5132]" aria-hidden="true" />
                  <span>لغة المحتوى</span>
                </dt>
                <dd className="font-medium text-[#1C1F1D] sm:col-span-2">{course.language}</dd>
              </div>

              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="flex items-center gap-2 font-medium text-[#5A615D]">
                  <Subtitles className="h-4 w-4 text-[#5A615D]" aria-hidden="true" />
                  <span>لغات الترجمة المتوفرة</span>
                </dt>
                <dd className="text-[#1C1F1D] sm:col-span-2">
                  {course.subtitles_languages.length > 0
                    ? course.subtitles_languages.join('، ')
                    : 'غير محددة'}
                </dd>
              </div>

              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="flex items-center gap-2 font-medium text-[#5A615D]">
                  <CreditCard className="h-4 w-4 text-[#0F5132]" aria-hidden="true" />
                  <span>التكلفة</span>
                </dt>
                <dd className="font-semibold text-[#1C1F1D] sm:col-span-2">
                  {getCostLabel(course)}
                </dd>
              </div>

              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="flex items-center gap-2 font-medium text-[#5A615D]">
                  <Clock className="h-4 w-4 text-[#5A615D]" aria-hidden="true" />
                  <span>المدة وعدد الساعات</span>
                </dt>
                <dd className="tabular-nums text-[#1C1F1D] sm:col-span-2">
                  {formatDurationDisplay(course)}
                </dd>
              </div>

              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="flex items-center gap-2 font-medium text-[#5A615D]">
                  <BarChart2 className="h-4 w-4 text-[#5A615D]" aria-hidden="true" />
                  <span>المستوى</span>
                </dt>
                <dd className="text-[#1C1F1D] sm:col-span-2">{getLevelLabel(course.level)}</dd>
              </div>

              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="flex items-center gap-2 font-medium text-[#5A615D]">
                  <Layers className="h-4 w-4 text-[#5A615D]" aria-hidden="true" />
                  <span>نوع التدريب ونمطه</span>
                </dt>
                <dd className="text-[#1C1F1D] sm:col-span-2">
                  {getContentTypeLabel(course.content_type)} ·{' '}
                  {getDeliveryModeLabel(course.delivery_mode)}
                </dd>
              </div>

              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="flex items-center gap-2 font-medium text-[#5A615D]">
                  <Award className="h-4 w-4 text-[#B5892E]" aria-hidden="true" />
                  <span>التقييم الموثق</span>
                </dt>
                <dd className="text-[#1C1F1D] sm:col-span-2">
                  {course.rating !== null && course.rating_source
                    ? `${course.rating} (${course.rating_source})`
                    : 'غير متوفر من مصدر موثق (لا تُعرض تقييمات تقديرية)'}
                </dd>
              </div>

              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="flex items-center gap-2 font-medium text-[#5A615D]">
                  <CalendarCheck className="h-4 w-4 text-[#0F5132]" aria-hidden="true" />
                  <span>تاريخ آخر تحقق</span>
                </dt>
                <dd className="text-[#1C1F1D] sm:col-span-2">
                  {formatArabicDate(course.last_verified_at)}
                </dd>
              </div>

              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="flex items-center gap-2 font-medium text-[#5A615D]">
                  <BookOpen className="h-4 w-4 text-[#5A615D]" aria-hidden="true" />
                  <span>مصدر السجل</span>
                </dt>
                <dd className="text-[#1C1F1D] sm:col-span-2">{course.data_source}</dd>
              </div>
            </dl>
          </section>
        </div>

        {/* العمود الجانبي: رابط الدورة والتنبيه القانوني */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-[#E5E2D9] bg-white p-6 space-y-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#5A615D]">الجهة المقدمة للدورة</p>
              <p className="font-display text-xl font-bold text-[#1C1F1D]">{course.platform}</p>
            </div>

            <div className="space-y-2 rounded-xl border border-[#E5E2D9] bg-[#FAF9F6] p-4 text-xs leading-relaxed text-[#3C423E]">
              <p className="font-semibold text-[#1C1F1D]">الرابط الرسمي المرجعي:</p>
              <p dir="ltr" className="break-all text-left font-mono text-[11px] text-[#0F5132]">
                {course.course_url}
              </p>
              {course.url_type === 'official_platform_catalog' && (
                <p className="text-[#7A6228]">
                  ملاحظة: يوجّهك هذا الرابط إلى صفحة الدليل العام للمنصة الرسمية لأن هذا السجل
                  تجريبي، تجنبًا لاستخدام روابط مساقات عشوائية غير متحقق منها.
                </p>
              )}
            </div>

            <a
              href={course.course_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F5132] px-5 py-3 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#0B3D26]"
            >
              <span>انتقل إلى الدورة</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href={course.platform_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-[#DCD8CD] bg-white px-4 py-2 text-xs font-semibold text-[#2D3330] transition-colors hover:border-[#0F5132] hover:text-[#0F5132]"
            >
              <span>الموقع الرسمي لمنصة {course.platform}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <div className="flex items-start gap-2.5 border-t border-[#F0EDE6] pt-4 text-xs leading-relaxed text-[#4B524E]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B5892E]" aria-hidden="true" />
              <p>
                تنبيه مهم: التسجيل والدفع وإصدار الشهادات تخضع بالكامل لشروط المنصة الأصلية، وقد
                تتغير الأسعار أو المواعيد أو توفر الشهادة لدى الجهة المقدمة.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* دورات ذات صلة */}
      {related.length > 0 && (
        <section className="mt-14 border-t border-[#E5E2D9] pt-10 space-y-5">
          <h2 className="font-display text-xl font-bold text-[#1C1F1D]">
            دورات ومسارات مشابهة في الدليل
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {related.map((item) => (
              <CourseCard
                key={item.id}
                course={item}
                onSelectCourse={onSelectCourse}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
