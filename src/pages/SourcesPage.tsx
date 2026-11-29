import React, { useEffect, useState } from 'react';
import { Database, ExternalLink, RefreshCw, ShieldAlert } from 'lucide-react';
import { VerificationBadge } from '../components/VerificationBadge';
import { courseService } from '../services/courseService';
import { PlatformInfo, SyncJobMetadata } from '../types/course';

export const SourcesPage: React.FC = () => {
  const [platforms, setPlatforms] = useState<PlatformInfo[]>([]);
  const [syncMeta, setSyncMeta] = useState<SyncJobMetadata | null>(null);

  useEffect(() => {
    courseService.getPlatforms().then(setPlatforms);
    setSyncMeta(courseService.getSyncJobMetadata());
  }, []);

  const readinessLabel = (r: PlatformInfo['integrationReadiness']) => {
    switch (r) {
      case 'public_catalog':
        return 'فهرس عام متاح للقراءة المنظمة';
      case 'api_partner_needed':
        return 'يتطلب واجهة API رسمية أو اتفاقية مزود';
      case 'structured_import':
      default:
        return 'استيراد منظم أو إدخال تحريري مراجَع';
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <header className="space-y-3 border-b border-[#E5E2D9] pb-7">
        <p className="text-xs font-semibold text-[#0F5132]">الشفافية وموثوقية السجلات</p>
        <h1 className="font-display text-3xl font-extrabold text-[#1C1F1D]">
          مصادر البيانات وآلية التحقق والتحديث
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#4B524E]">
          توضح هذه الصفحة المنصات التعليمية المشمولة في فهرس MDTD، وكيفية تصنيف حالة التحقق لكل
          سجل، والحدود التقنية الحالية للبيانات التجريبية وما يلزم لتفعيل التحديث التلقائي مستقبلاً.
        </p>
      </header>

      {/* تنويه عدم الشراكة */}
      <section className="flex items-start gap-3 rounded-xl border border-[#B5892E]/35 bg-[#B5892E]/8 p-5 text-sm leading-relaxed text-[#5C4312]">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#85621B]" aria-hidden="true" />
        <div>
          <h2 className="font-bold text-[#3D2C0A]">إخلاء مسؤولية عن الشراكات والعلامات التجارية</h2>
          <p className="mt-1 text-xs leading-relaxed">
            وجود اسم أي منصة تعليمية ضمن هذا الدليل لا يعني وجود شراكة رسمية أو رعاية أو اعتماد
            متبادل معها. تبقى جميع الأسماء والعلامات التجارية والروابط ملكًا لأصحابها الأصليين، ولا
            تستخدم MDTD شعارات محمية أو تكشط محتوى أي منصة دون إذن.
          </p>
        </div>
      </section>

      {/* حالات التحقق الأربع */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#1C1F1D]">
          كيف نصنّف موثوقية البيانات؟
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E5E2D9] bg-white p-5 space-y-2">
            <VerificationBadge status="verified_from_source" showTooltipText />
          </div>
          <div className="rounded-xl border border-[#E5E2D9] bg-white p-5 space-y-2">
            <VerificationBadge status="recently_verified" showTooltipText />
          </div>
          <div className="rounded-xl border border-[#E5E2D9] bg-white p-5 space-y-2">
            <VerificationBadge status="demo" showTooltipText />
          </div>
          <div className="rounded-xl border border-[#E5E2D9] bg-white p-5 space-y-2">
            <VerificationBadge status="needs_review" showTooltipText />
          </div>
        </div>
      </section>

      {/* المنصات المشمولة */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#1C1F1D]">
          المنصات العالمية والعربية المدرجة في البنية الأولية
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {platforms.map((plat) => (
            <article
              key={plat.id}
              className="flex flex-col justify-between rounded-xl border border-[#E5E2D9] bg-white p-5 space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#1C1F1D]">{plat.name}</h3>
                  <span className="text-xs font-medium text-[#5A615D]">
                    {plat.region === 'arabic' ? 'منصة عربية' : 'منصة عالمية'}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#4B524E]">{plat.description}</p>
              </div>

              <div className="space-y-2 border-t border-[#F0EDE6] pt-3 text-xs text-[#3C423E]">
                <p>
                  <strong>نموذج الوصول المعتاد:</strong> {plat.typicalModel}
                </p>
                <p>
                  <strong>جاهزية الربط المستقبلي:</strong> {readinessLabel(plat.integrationReadiness)}
                </p>
                <a
                  href={plat.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0F5132] hover:underline"
                >
                  <span>الموقع الرسمي</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* البنية التقنية للتحديث التلقائي مستقبلاً */}
      {syncMeta && (
        <section className="rounded-2xl border border-[#E5E2D9] bg-white p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0EDE6] pb-4">
            <div className="flex items-center gap-2.5">
              <RefreshCw className="h-5 w-5 text-[#0F5132]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[#1C1F1D]">
                حالة التحديث التلقائي والربط المستقبلي
              </h2>
            </div>
            <span className="rounded-md border border-[#B5892E]/35 bg-[#B5892E]/10 px-2.5 py-1 text-xs font-semibold text-[#85621B]">
              الوضع الحالي: غير مفعّل (بيانات محلية تجريبية)
            </span>
          </div>

          <p className="text-sm leading-relaxed text-[#3C423E]">{syncMeta.notes}</p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E5E2D9] bg-[#FAF9F6] p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1C1F1D]">
                <Database className="h-4 w-4 text-[#0F5132]" aria-hidden="true" />
                <span>فصل طبقة البيانات</span>
              </div>
              <p className="text-xs leading-relaxed text-[#4B524E]">
                تم فصل واجهة المستخدم عن مصدر البيانات عبر واجهة برمجية موحدة
                (<span dir="ltr" className="font-mono">CourseDataProvider</span>)، مما يتيح استبدال
                المزود التجريبي بمزود خادم أو قاعدة بيانات حية دون تعديل مكونات الواجهة.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E2D9] bg-[#FAF9F6] p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1C1F1D]">
                <RefreshCw className="h-4 w-4 text-[#B5892E]" aria-hidden="true" />
                <span>متطلبات تفعيل المزامنة المجدولة مستقبلاً</span>
              </div>
              <ul className="list-disc pr-4 text-xs leading-relaxed text-[#4B524E] space-y-1">
                <li>خادم خلفي وقاعدة بيانات دائمة لحفظ السجلات وسجل أخطاء التحديث.</li>
                <li>مفاتيح API رسمية من المنصات أو ملفات تغذية عامة مصرح بها (دون كشط غير مصرح).</li>
                <li>مهمة مجدولة (Cron Job) لفحص صحة الروابط وتحديث حقل آخر تحقق دوريًا.</li>
              </ul>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
