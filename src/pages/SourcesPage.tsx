import React, { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Globe, ShieldCheck } from 'lucide-react';
import { courseService } from '../services/courseService';
import { PlatformInfo } from '../types/course';

export const SourcesPage: React.FC = () => {
  const [platforms, setPlatforms] = useState<PlatformInfo[]>([]);
  const [regionFilter, setRegionFilter] = useState<'all' | 'arabic' | 'global'>('all');

  useEffect(() => {
    courseService.getPlatforms().then(setPlatforms);
  }, []);

  const filteredPlatforms = platforms.filter((p) =>
    regionFilter === 'all' ? true : p.region === regionFilter
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <header className="space-y-3 border-b border-[#E5E2D9] pb-7">
        <p className="text-xs font-semibold text-[#0F5132]">معايير الفهرسة والشفافية</p>
        <h1 className="font-display text-3xl font-extrabold text-[#1C1F1D]">
          مصادر البيانات والمنصات المشمولة
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#4B524E]">
          تجمع منصة MDTD روابط وتفاصيل الدورات والمسارات من منصات تعليمية عربية وعالمية معروفة
          لتسهيل البحث والاكتشاف، مع الإحالة الدائمة إلى الصفحة الرسمية لكل منصة مقدمة.
        </p>
      </header>

      {/* مبادئ الموثوقية */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-[#E5E2D9] bg-white p-5 space-y-2">
          <ShieldCheck className="h-5 w-5 text-[#0F5132]" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-[#1C1F1D]">استقلالية تامة</h2>
          <p className="text-xs leading-relaxed text-[#4B524E]">
            إدراج المنصات في الدليل هو لأغراض الإرشاد التعليمي ولا يعني وجود شراكة رسمية أو رعاية،
            وتبقى جميع الحقوق والعلامات لأصحابها.
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E2D9] bg-white p-5 space-y-2">
          <CheckCircle2 className="h-5 w-5 text-[#0F5132]" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-[#1C1F1D]">دقة المعلومات</h2>
          <p className="text-xs leading-relaxed text-[#4B524E]">
            لا يتم عرض أسعار أو مدد أو مزايا شهادة غير متوفرة لدى المصدر، وتُعرض عبارة «غير محدد»
            متى ما كانت المعلومة غير مؤكدة.
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E2D9] bg-white p-5 space-y-2">
          <Globe className="h-5 w-5 text-[#B5892E]" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-[#1C1F1D]">مرجعية المنصة الأصلية</h2>
          <p className="text-xs leading-relaxed text-[#4B524E]">
            التسجيل والدفع وإصدار الشهادات تتم مباشرة لدى المنصة المقدمة وتخضع لشروطها وتحديثاتها
            المستمرة.
          </p>
        </div>
      </section>

      {/* المنصات المشمولة مع أزرار تصفية تفاعلية */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-xl font-bold text-[#1C1F1D]">
            المنصات التعليمية المدرجة ({filteredPlatforms.length})
          </h2>

          <div
            role="group"
            aria-label="تصفية المنصات حسب النطاق"
            className="inline-flex items-center gap-1 self-start rounded-lg border border-[#DCD8CD] bg-white p-1"
          >
            {[
              { id: 'all' as const, label: 'الكل' },
              { id: 'arabic' as const, label: 'منصات عربية' },
              { id: 'global' as const, label: 'منصات عالمية' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRegionFilter(tab.id)}
                aria-pressed={regionFilter === tab.id}
                className={`min-h-[34px] rounded-md px-3.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                  regionFilter === tab.id
                    ? 'bg-[#0F5132] text-white'
                    : 'text-[#4B524E] hover:text-[#1C1F1D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filteredPlatforms.map((plat) => (
            <article
              key={plat.id}
              className="flex flex-col justify-between rounded-xl border border-[#E5E2D9] bg-white p-5 space-y-3 transition-colors hover:border-[#0F5132]/40"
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

              <div className="flex flex-col gap-2 border-t border-[#F0EDE6] pt-3 text-xs text-[#3C423E] sm:flex-row sm:items-center sm:justify-between">
                <span className="truncate text-[#5A615D]">{plat.typicalModel}</span>
                <a
                  href={plat.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#0F5132] hover:underline"
                >
                  <span>الموقع الرسمي</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
