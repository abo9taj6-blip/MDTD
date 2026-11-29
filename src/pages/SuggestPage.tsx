import React, { useEffect, useState } from 'react';
import { CheckCircle2, FlaskConical, Send } from 'lucide-react';
import { courseService } from '../services/courseService';
import { submitCourseSuggestionDemo, SuggestionSubmissionResult } from '../services/suggestionService';

interface SuggestPageProps {
  prefillCourseId?: string;
}

export const SuggestPage: React.FC<SuggestPageProps> = ({ prefillCourseId }) => {
  const [submissionType, setSubmissionType] = useState<'new_course' | 'correction'>(
    prefillCourseId ? 'correction' : 'new_course'
  );
  const [courseTitle, setCourseTitle] = useState('');
  const [platformName, setPlatformName] = useState('');
  const [courseUrl, setCourseUrl] = useState('');
  const [category, setCategory] = useState('البرمجة وتطوير البرمجيات');
  const [details, setDetails] = useState('');
  const [submitterNote, setSubmitterNote] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SuggestionSubmissionResult | null>(null);

  useEffect(() => {
    if (!prefillCourseId) return;
    courseService.getCourseById(prefillCourseId).then((course) => {
      if (course) {
        setSubmissionType('correction');
        setCourseTitle(course.title);
        setPlatformName(course.platform);
        setCourseUrl(course.course_url);
        setCategory(course.category);
      }
    });
  }, [prefillCourseId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!courseTitle.trim() || !platformName.trim() || !details.trim()) {
      setValidationError('يرجى تعبئة اسم الدورة، واسم المنصة، وتفاصيل الاقتراح أو التصحيح.');
      return;
    }

    if (courseUrl.trim()) {
      try {
        const parsed = new URL(courseUrl.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          setValidationError('يجب أن يبدأ الرابط بـ https:// أو http://');
          return;
        }
      } catch {
        setValidationError('صيغة الرابط المدخل غير صحيحة. مثال: https://www.edraak.org');
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await submitCourseSuggestionDemo({
        submissionType,
        courseId: prefillCourseId,
        courseTitle: courseTitle.trim(),
        platformName: platformName.trim(),
        courseUrl: courseUrl.trim() || 'غير مرفق',
        category,
        details: details.trim(),
        submitterNote: submitterNote.trim() || undefined,
      });
      setResult(res);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setResult(null);
    setCourseTitle('');
    setPlatformName('');
    setCourseUrl('');
    setDetails('');
    setSubmitterNote('');
    setValidationError(null);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <header className="space-y-3 border-b border-[#E5E2D9] pb-6">
        <p className="text-xs font-semibold text-[#0F5132]">مساهمة مفتوحة دون تسجيل</p>
        <h1 className="font-display text-3xl font-extrabold text-[#1C1F1D]">
          اقترح دورة أو صحح معلومة
        </h1>
        <p className="text-sm leading-relaxed text-[#4B524E]">
          ساعد في تحسين جودة الدليل عبر اقتراح دورة تدريبية مفيدة أو الإبلاغ عن معلومة قديمة أو
          رابط متوقف. لا يتطلب النموذج إنشاء حساب أو إدخال بيانات شخصية.
        </p>
      </header>

      {/* تنويه صريح بأن النموذج في وضع العرض التجريبي */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[#B5892E]/35 bg-[#B5892E]/8 p-4 text-xs leading-relaxed text-[#5C4312]">
        <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-[#85621B]" aria-hidden="true" />
        <p>
          <strong>ملاحظة تشغيلية:</strong> يعمل هذا النموذج حاليًا في وضع العرض التجريبي المحلي
          لعدم ربط التطبيق بخادم خلفي بعد. عند الإرسال، ستظهر رسالة نجاح تجريبية ومعاينة للبيانات
          دون إرسالها إلى خادم خارجي.
        </p>
      </div>

      {result ? (
        <section
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-[#0F5132]/30 bg-white p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#0F5132]" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-[#1C1F1D]">
                حالة نجاح تجريبية — تم التحقق من النموذج محليًا
              </h2>
              <p className="text-xs font-mono text-[#5A615D]">
                المرجع التجريبي: {result.referenceId}
              </p>
            </div>
          </div>

          <p className="rounded-xl border border-[#B5892E]/30 bg-[#FAF9F6] p-4 text-sm leading-relaxed text-[#3C423E]">
            {result.message}
          </p>

          <div className="space-y-2 border-t border-[#F0EDE6] pt-4 text-xs text-[#4B524E]">
            <p>
              <strong>نوع الطلب:</strong>{' '}
              {result.payload.submissionType === 'new_course' ? 'اقتراح دورة جديدة' : 'تصحيح معلومة'}
            </p>
            <p>
              <strong>اسم الدورة:</strong> {result.payload.courseTitle}
            </p>
            <p>
              <strong>المنصة:</strong> {result.payload.platformName}
            </p>
            <p>
              <strong>التفاصيل:</strong> {result.payload.details}
            </p>
          </div>

          <button
            type="button"
            onClick={resetForm}
            className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#0F5132] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0B3D26]"
          >
            تقديم اقتراح أو تصحيح آخر
          </button>
        </section>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border border-[#E5E2D9] bg-white p-6 sm:p-8 space-y-5"
        >
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#2D3330]">نوع المساهمة</span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSubmissionType('new_course')}
                aria-pressed={submissionType === 'new_course'}
                className={`min-h-[42px] rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                  submissionType === 'new_course'
                    ? 'border-[#0F5132] bg-[#0F5132] text-white'
                    : 'border-[#D4CFC2] bg-[#FAF9F6] text-[#2D3330] hover:border-[#0F5132]'
                }`}
              >
                اقتراح دورة أو منصة
              </button>
              <button
                type="button"
                onClick={() => setSubmissionType('correction')}
                aria-pressed={submissionType === 'correction'}
                className={`min-h-[42px] rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                  submissionType === 'correction'
                    ? 'border-[#0F5132] bg-[#0F5132] text-white'
                    : 'border-[#D4CFC2] bg-[#FAF9F6] text-[#2D3330] hover:border-[#0F5132]'
                }`}
              >
                تصحيح معلومة حالية
              </button>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="suggest-title" className="block text-xs font-semibold text-[#2D3330]">
                اسم الدورة أو المسار <span className="text-[#8B2635]">*</span>
              </label>
              <input
                id="suggest-title"
                type="text"
                required
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="مثال: أساسيات تحليل البيانات"
                className="h-11 w-full rounded-lg border border-[#D4CFC2] bg-[#FAF9F6] px-3 text-sm text-[#1C1F1D] focus:border-[#0F5132] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="suggest-platform"
                className="block text-xs font-semibold text-[#2D3330]"
              >
                المنصة المقدمة <span className="text-[#8B2635]">*</span>
              </label>
              <input
                id="suggest-platform"
                type="text"
                required
                value={platformName}
                onChange={(e) => setPlatformName(e.target.value)}
                placeholder="مثال: إدراك، Coursera، MIT OCW"
                className="h-11 w-full rounded-lg border border-[#D4CFC2] bg-[#FAF9F6] px-3 text-sm text-[#1C1F1D] focus:border-[#0F5132] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="suggest-url" className="block text-xs font-semibold text-[#2D3330]">
                الرابط الرسمي للدورة (اختياري)
              </label>
              <input
                id="suggest-url"
                type="url"
                dir="ltr"
                value={courseUrl}
                onChange={(e) => setCourseUrl(e.target.value)}
                placeholder="https://..."
                className="h-11 w-full rounded-lg border border-[#D4CFC2] bg-[#FAF9F6] px-3 text-left text-sm text-[#1C1F1D] focus:border-[#0F5132] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="suggest-category"
                className="block text-xs font-semibold text-[#2D3330]"
              >
                التخصص المقترح
              </label>
              <select
                id="suggest-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-11 w-full rounded-lg border border-[#D4CFC2] bg-[#FAF9F6] px-3 text-sm text-[#1C1F1D] focus:border-[#0F5132] focus:bg-white focus:outline-none"
              >
                <option value="البرمجة وتطوير البرمجيات">البرمجة وتطوير البرمجيات</option>
                <option value="البيانات والذكاء الاصطناعي">البيانات والذكاء الاصطناعي</option>
                <option value="الأمن السيبراني والشبكات">الأمن السيبراني والشبكات</option>
                <option value="إدارة المشاريع والأعمال">إدارة المشاريع والأعمال</option>
                <option value="التصميم وتجربة المستخدم">التصميم وتجربة المستخدم</option>
                <option value="التسويق الرقمي">التسويق الرقمي</option>
                <option value="الهندسة والطاقة">الهندسة والطاقة</option>
                <option value="اللغات والمهارات الأكاديمية">اللغات والمهارات الأكاديمية</option>
                <option value="المحاسبة والمالية">المحاسبة والمالية</option>
                <option value="المهارات الإدارية والمهنية">المهارات الإدارية والمهنية</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="suggest-details" className="block text-xs font-semibold text-[#2D3330]">
              {submissionType === 'new_course'
                ? 'نبذة عن الدورة وأهميتها'
                : 'ما المعلومة التي تحتاج إلى تصحيح أو تحديث؟'}{' '}
              <span className="text-[#8B2635]">*</span>
            </label>
            <textarea
              id="suggest-details"
              rows={4}
              required
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder={
                submissionType === 'new_course'
                  ? 'اذكر اللغة والتكلفة وحالة الشهادة إن أمكن...'
                  : 'مثال: تغيرت التكلفة من مجانية إلى مدفوعة، أو تغير رابط المساق...'
              }
              className="w-full rounded-lg border border-[#D4CFC2] bg-[#FAF9F6] p-3 text-sm text-[#1C1F1D] focus:border-[#0F5132] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="suggest-note" className="block text-xs font-semibold text-[#2D3330]">
              ملاحظة إضافية (اختياري)
            </label>
            <input
              id="suggest-note"
              type="text"
              value={submitterNote}
              onChange={(e) => setSubmitterNote(e.target.value)}
              placeholder="مثال: مقترح لطلبة الهندسة في الجامعات العراقية"
              className="h-11 w-full rounded-lg border border-[#D4CFC2] bg-[#FAF9F6] px-3 text-sm text-[#1C1F1D] focus:border-[#0F5132] focus:bg-white focus:outline-none"
            />
          </div>

          {validationError && (
            <div
              role="alert"
              className="rounded-lg border border-[#8B2635]/30 bg-[#8B2635]/8 px-4 py-3 text-xs font-medium text-[#8B2635]"
            >
              {validationError}
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F5132] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B3D26] disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? 'جارٍ التحقق...' : 'معاينة وإرسال تجريبي'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
