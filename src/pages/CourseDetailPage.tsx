import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BarChart2,
  Bookmark,
  Check,
  Clock,
  CreditCard,
  ExternalLink,
  Flag,
  Globe,
  Info,
  Layers,
  Share2,
  Subtitles,
} from 'lucide-react';
import { CourseCard } from '../components/CourseCard';
import { CourseCover } from '../components/CourseCover';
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
  safeExternalUrl,
} from '../utils/arabicLabels';

interface CourseDetailPageProps {
  courseId: string;
  backLabel?: string;
  onBack: () => void;
  onSelectCourse: (courseId: string) => void;
  onSuggestCorrection: (courseId: string) => void;
  favoriteIds: string[];
  onToggleFavorite: (courseId: string) => void;
}

export const CourseDetailPage: React.FC<CourseDetailPageProps> = ({
  courseId,
  backLabel = 'العودة إلى الدليل',
  onBack,
  onSelectCourse,
  onSuggestCorrection,
  favoriteIds,
  onToggleFavorite,
}) => {
  const [course, setCourse] = useState<Course | null>(null);
  const [related, setRelated] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const loadCourse = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const found = await courseService.getCourseById(courseId);
      setCourse(found);
      if (found) {
        const rel = await courseService.getRelatedCourses(found, 3);
        setRelated(rel);
      } else {
        setRelated([]);
      }
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourse();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const handleCopyCourseLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-[20px] border border-[var(--color-border)] bg-white p-8" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="rounded-[20px] border border-[var(--color-danger)]/30 bg-white p-10 space-y-4">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-danger)]/10 text-[var(--color-danger)]">
            <AlertCircle className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[var(--color-ink)]">
            تعذر تحميل بيانات الدورة
          </h1>
          <p className="text-sm text-[var(--color-ink-muted)]">
            حدث خطأ أثناء جلب تفاصيل الدورة. يرجى المحاولة مرة أخرى.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={loadCourse}
              className="inline-flex h-11 items-center justify-center rounded-[10px] bg-[var(--color-brand)] px-6 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[var(--color-brand-hover)]"
            >
              إعادة المحاولة
            </button>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-white px-5 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]"
            >
              {backLabel}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="rounded-[20px] border border-[var(--color-border)] bg-white p-10 space-y-4">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-danger)]/10 text-[var(--color-danger)]">
            <AlertCircle className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[var(--color-ink)]">
            لم يتم العثور على الدورة المطلوبة
          </h1>
          <p className="text-sm text-[var(--color-ink-muted)]">
            قد يكون المعرّف غير صحيح أو تم نقل الدورة من الدليل.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[var(--color-brand)] px-6 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[var(--color-brand-hover)]"
          >
            <ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
            <span>{backLabel}</span>
          </button>
        </div>
      </div>
    );
  }

  const showOriginalTitle =
    course.original_title && course.original_title.trim() !== course.title.trim();

  const isFav = favoriteIds.includes(course.id);
  const safeCourseUrl = safeExternalUrl(course.course_url);
  const safePlatformUrl = safeExternalUrl(course.platform_url);
  const isCatalogUrl = course.url_type === 'official_platform_catalog';
  const needsVerificationNotice =
    course.verification_status === 'needs_review' || !course.last_verified_at;

  const highlightSpecs = [
    {
      label: 'التكلفة',
      value: getCostLabel(course),
      icon: CreditCard,
      accent: false,
    },
    {
      label: 'اللغة',
      value: course.language,
      icon: Globe,
      accent: false,
    },
    {
      label: 'المدة',
      value: formatDurationDisplay(course),
      icon: Clock,
      accent: false,
    },
    {
      label: 'الشهادة',
      value: getCertificateLabel(course.certificate_status),
      icon: Award,
      accent: true,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* شريط المسار والعودة */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="group inline-flex h-10 items-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-white px-4 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]"
        >
          <ArrowRight
            className="h-[18px] w-[18px] transition-transform duration-200 group-hover:translate-x-0.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>{backLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => onSuggestCorrection(course.id)}
          className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-white px-3.5 text-xs font-medium text-[var(--color-ink-muted)] transition-colors duration-200 hover:border-[var(--color-danger)]/40 hover:text-[var(--color-danger)]"
        >
          <Flag className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>تصحيح معلومة</span>
        </button>
      </div>

      {/* الهيكل الرئيسي */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* العمود الأساسي */}
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-[20px] border border-[var(--color-border)] bg-white p-6 sm:p-8 space-y-6">
            <CourseCover
              src={course.cover_image}
              title={course.title}
              category={course.category}
              className="aspect-[16/9] sm:aspect-[21/9] w-full rounded-2xl border border-[var(--color-border)]"
            />

            <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--color-ink-muted)]">
              <span className="font-bold text-[var(--color-brand)]">{course.platform}</span>
              <span aria-hidden="true">·</span>
              <span>{course.category}</span>
              {course.subcategory && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{course.subcategory}</span>
                </>
              )}
            </div>

            <div className="space-y-2">
              <h1
                className="font-display text-2xl font-bold leading-snug text-[var(--color-ink)] sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                {course.title}
              </h1>
              {showOriginalTitle && (
                <p dir="ltr" className="text-right text-sm font-medium text-[var(--color-ink-muted)]">
                  {course.original_title}
                </p>
              )}
              {course.short_description && (
                <p className="pt-1 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                  {course.short_description}
                </p>
              )}
            </div>

            {needsVerificationNotice && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-accent)]/35 bg-[var(--color-accent-soft)] px-4 py-3 text-xs leading-relaxed text-[var(--color-ink)]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" strokeWidth={1.75} aria-hidden="true" />
                <p>
                  تخضع بيانات هذه الدورة للمراجعة الدورية؛ يرجى التأكد من السعر وتوفر الشهادة مباشرة في صفحة المنصة الأصلية.
                </p>
              </div>
            )}

            {/* مواصفات سريعة */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {highlightSpecs.map(({ label, value, icon: Icon, accent }) => (
                <div
                  key={label}
                  className="group rounded-xl bg-[var(--color-canvas)] p-3.5 transition-colors duration-200 hover:bg-[var(--color-surface-muted)]"
                >
                  <div className="flex items-center gap-2 text-xs text-[var(--color-ink-muted)]">
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 ${
                        accent
                          ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] group-hover:bg-[var(--color-accent)] group-hover:text-white'
                          : 'bg-[var(--color-brand-soft)] text-[var(--color-brand)] group-hover:bg-[var(--color-brand)] group-hover:text-white'
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span>{label}</span>
                  </div>
                  <p className="mt-2.5 text-xs font-bold leading-snug text-[var(--color-ink)] tabular-nums">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-[var(--color-surface-muted)] pt-5 space-y-2.5">
              <h2 className="font-display text-base font-bold text-[var(--color-ink)]">
                نبذة عن الدورة
              </h2>
              <p className="text-sm leading-relaxed text-[var(--color-ink)] sm:text-base">
                {course.description}
              </p>
            </div>

            {course.skills.length > 0 && (
              <div className="border-t border-[var(--color-surface-muted)] pt-5 space-y-3">
                <h2 className="font-display text-base font-bold text-[var(--color-ink)]">
                  المهارات المستهدفة
                </h2>
                <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--color-ink)]">
                  {course.skills.map((skill) => (
                    <li
                      key={skill}
                      className="inline-flex items-center gap-1.5 border-b border-[var(--color-border)] pb-0.5"
                    >
                      <span className="text-[var(--color-brand)]" aria-hidden="true">
                        •
                      </span>
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* معلومات إضافية مدمجة */}
            <div className="grid gap-3 border-t border-[var(--color-surface-muted)] pt-5 text-xs sm:grid-cols-3">
              <div className="flex items-center gap-2 text-[var(--color-ink-muted)]">
                <Layers className="h-4 w-4 shrink-0 text-[var(--color-brand)]" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  {getContentTypeLabel(course.content_type)} · {getDeliveryModeLabel(course.delivery_mode)}
                </span>
              </div>

              {course.level !== 'unspecified' && (
                <div className="flex items-center gap-2 text-[var(--color-ink-muted)]">
                  <BarChart2 className="h-4 w-4 shrink-0 text-[var(--color-brand)]" strokeWidth={1.75} aria-hidden="true" />
                  <span>المستوى: {getLevelLabel(course.level)}</span>
                </div>
              )}

              {course.subtitles_languages.length > 0 && (
                <div className="flex items-center gap-2 text-[var(--color-ink-muted)]">
                  <Subtitles className="h-4 w-4 shrink-0 text-[var(--color-brand)]" strokeWidth={1.75} aria-hidden="true" />
                  <span className="truncate">الترجمة: {course.subtitles_languages.join('، ')}</span>
                </div>
              )}
            </div>

            {(course.certificate_details || course.last_verified_at) && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-surface-muted)] pt-4 text-xs text-[var(--color-ink-muted)]">
                {course.certificate_details && <span>{course.certificate_details}</span>}
                {course.last_verified_at && (
                  <span className="tabular-nums">
                    آخر تحديث: {formatArabicDate(course.last_verified_at)}
                  </span>
                )}
              </div>
            )}
          </section>
        </div>

        {/* العمود الجانبي */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="sticky top-24 rounded-[20px] border border-[var(--color-border)] bg-white p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--color-ink-muted)]">المنصة المقدمة</p>
              <p className="font-display text-xl font-bold text-[var(--color-ink)]">
                {course.platform}
              </p>
            </div>

            {safeCourseUrl ? (
              <div className="space-y-2">
                <a
                  href={safeCourseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-[var(--color-brand)] px-5 text-sm font-bold text-white transition-colors duration-200 hover:bg-[var(--color-brand-hover)] active:scale-[0.99]"
                >
                  <span>انتقل إلى الدورة</span>
                  <ExternalLink
                    className="h-[18px] w-[18px] transition-transform duration-200 group-hover:-translate-x-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </a>
                {isCatalogUrl && (
                  <p className="text-[11px] leading-relaxed text-[var(--color-ink-muted)]">
                    يفتح هذا الرابط صفحة التخصص أو الفهرس الرسمي للدورة في المنصة الأصلية.
                  </p>
                )}
              </div>
            ) : (
              <p className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-canvas)] px-4 py-3 text-xs text-[var(--color-ink-muted)]">
                رابط الدورة المباشر غير متوفر حاليًا.
              </p>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onToggleFavorite(course.id)}
                aria-pressed={isFav}
                className={`flex h-10 items-center justify-center gap-1.5 rounded-[10px] border px-3 text-xs font-semibold transition-colors duration-200 ${
                  isFav
                    ? 'border-[var(--color-accent)]/50 bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'border-[var(--color-border)] bg-white text-[var(--color-ink)] hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]'
                }`}
              >
                <Bookmark
                  className={`h-[18px] w-[18px] transition-transform duration-200 ${
                    isFav ? 'scale-110 fill-current' : 'scale-100'
                  }`}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{isFav ? 'في المفضلة' : 'حفظ'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyCourseLink}
                className="flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-white px-3 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-[18px] w-[18px] text-[var(--color-brand)]" strokeWidth={1.75} aria-hidden="true" />
                    <span className="text-[var(--color-brand)]">تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                    <span>مشاركة</span>
                  </>
                )}
              </button>
            </div>

            {safePlatformUrl && (
              <a
                href={safePlatformUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-full items-center justify-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-white px-4 text-xs font-semibold text-[var(--color-ink-muted)] transition-colors duration-200 hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]"
              >
                <span>الموقع الرسمي للمنصة</span>
                <ExternalLink className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </a>
            )}

            <div className="flex items-start gap-2 border-t border-[var(--color-surface-muted)] pt-4 text-xs leading-relaxed text-[var(--color-ink-muted)]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" strokeWidth={1.75} aria-hidden="true" />
              <p>
                التسجيل والشهادة والسعر تخضع لشروط المنصة الأصلية.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* دورات ذات صلة */}
      {related.length > 0 && (
        <section className="mt-14 border-t border-[var(--color-border)] pt-10 space-y-5">
          <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
            دورات مشابهة
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {related.map((item) => (
              <CourseCard
                key={item.id}
                course={item}
                onSelectCourse={onSelectCourse}
                isFavorite={favoriteIds.includes(item.id)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

