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
      <header className="space-y-2.5 border-b border-[var(--color-border)] pb-6">
        <p className="text-xs font-semibold text-[var(--color-brand)]">معايير الفهرسة</p>
        <h1 className="font-display text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
          المنصات ومصادر البيانات
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--color-ink-muted)]">
          تجمع MDTD روابط وتفاصيل الدورات من منصات عربية وعالمية معروفة مع الإحالة المباشرة إلى الصفحة الرسمية لكل منصة.
        </p>
      </header>

      {/* مبادئ الموثوقية */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[var(--color-border)] bg-white p-5 space-y-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
            <ShieldCheck className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h2 className="font-display text-base font-bold text-[var(--color-ink)]">استقلالية الدليل</h2>
          <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
            إدراج المنصات للإرشاد التعليمي فقط، وتبقى جميع الحقوق والعلامات التجارية لأصحابها.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-white p-5 space-y-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
            <CheckCircle2 className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h2 className="font-display text-base font-bold text-[var(--color-ink)]">وضوح البيانات</h2>
          <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
            تُعرض التكلفة واللغة والمدة كما وردت في المصدر، وعبارة «غير محدد» عند غياب المعلومة.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-white p-5 space-y-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
            <Globe className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h2 className="font-display text-base font-bold text-[var(--color-ink)]">مرجعية المصدر</h2>
          <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
            التسجيل والدفع وإصدار الشهادات تتم مباشرة لدى المنصة المقدمة ووفق شروطها.
          </p>
        </div>
      </section>

      {/* المنصات المشمولة */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
            المنصات المدرجة ({filteredPlatforms.length})
          </h2>

          <div
            role="group"
            aria-label="تصفية المنصات حسب النطاق"
            className="inline-flex items-center gap-1 self-start rounded-[10px] border border-[var(--color-border)] bg-white p-1"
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
                className={`h-9 rounded-[8px] px-3.5 text-xs font-semibold whitespace-nowrap transition-colors duration-200 ${
                  regionFilter === tab.id
                    ? 'bg-[var(--color-brand)] text-white'
                    : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-canvas)] hover:text-[var(--color-ink)]'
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
              className="group flex flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-white p-5 space-y-3 transition-colors duration-200 hover:border-[var(--color-brand)]/40 hover:shadow-sm"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[var(--color-ink)] transition-colors duration-200 group-hover:text-[var(--color-brand)]">
                    {plat.name}
                  </h3>
                  <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                    {plat.region === 'arabic' ? 'منصة عربية' : 'منصة عالمية'}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">{plat.description}</p>
              </div>

              <div className="flex flex-col gap-2 border-t border-[var(--color-surface-muted)] pt-3 text-xs sm:flex-row sm:items-center sm:justify-between">
                <span className="truncate text-[var(--color-ink-muted)]">{plat.typicalModel}</span>
                <a
                  href={plat.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[var(--color-brand)] transition-colors duration-200 hover:underline"
                >
                  <span>الموقع الرسمي</span>
                  <ExternalLink className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
