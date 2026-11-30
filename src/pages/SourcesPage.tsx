import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  ExternalLink,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { courseService } from '../services/courseService';
import { PlatformInfo } from '../types/course';
import { safeExternalUrl } from '../utils/arabicLabels';

interface SourcesPageProps {
  onExplorePlatform: (platformName: string) => void;
}

export const SourcesPage: React.FC<SourcesPageProps> = ({ onExplorePlatform }) => {
  const [platforms, setPlatforms] = useState<PlatformInfo[]>([]);
  const [regionFilter, setRegionFilter] = useState<'all' | 'arabic' | 'global'>('all');

  useEffect(() => {
    courseService.getPlatforms().then(setPlatforms).catch(() => setPlatforms([]));
  }, []);

  const filteredPlatforms = platforms.filter((p) =>
    regionFilter === 'all' ? true : p.region === regionFilter
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <header className="space-y-2 border-b border-[var(--color-border)] pb-6">
        <h1 className="font-display text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
          المنصات ومصادر البيانات
        </h1>
        <p className="max-w-2xl text-sm text-[var(--color-ink-muted)]">
          إحالة مباشرة إلى الصفحات الرسمية للمنصات التعليمية العربية والعالمية.
        </p>
      </header>

      {/* مبادئ الموثوقية المختصرة */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="flex items-start gap-3.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
            <ShieldCheck className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2 className="font-display text-sm font-bold text-[var(--color-ink)]">استقلالية الدليل</h2>
            <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
              إدراج إرشادي مستقل دون تبعية تجارية.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
            <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2 className="font-display text-sm font-bold text-[var(--color-ink)]">وضوح البيانات</h2>
            <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
              عرض التكلفة والمدة كما وردت في المصدر.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
            <Globe className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2 className="font-display text-sm font-bold text-[var(--color-ink)]">مرجعية المصدر</h2>
            <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
              التسجيل والشهادة عبر المنصة الأصلية.
            </p>
          </div>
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
            className="inline-flex items-center gap-1 self-start rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-1"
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
          {filteredPlatforms.map((plat) => {
            const safeUrl = safeExternalUrl(plat.officialUrl);
            return (
              <article
                key={plat.id}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 space-y-4 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[var(--color-brand)]/45 hover:shadow-[0_10px_24px_-14px_rgba(11,93,59,0.18)]"
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 ${
                      plat.region === 'arabic'
                        ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] group-hover:bg-[var(--color-accent)] group-hover:text-white'
                        : 'bg-[var(--color-brand-soft)] text-[var(--color-brand)] group-hover:bg-[var(--color-brand)] group-hover:text-white'
                    }`}
                  >
                    <Building2 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-[var(--color-ink)] transition-colors duration-150 group-hover:text-[var(--color-brand)]">
                        {plat.name}
                      </h3>
                      <span className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums">
                        {plat.region === 'arabic' ? 'عربية' : 'عالمية'}
                        {typeof plat.courseCount === 'number' && plat.courseCount > 0
                          ? ` · ${plat.courseCount} دورات`
                          : ''}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                      {plat.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-surface-muted)] pt-3 text-xs">
                  <span className="truncate text-[var(--color-ink-muted)]">{plat.typicalModel}</span>
                  <div className="flex shrink-0 items-center gap-3">
                    {typeof plat.courseCount === 'number' && plat.courseCount > 0 && (
                      <button
                        type="button"
                        onClick={() => onExplorePlatform(plat.name)}
                        className="inline-flex items-center gap-1 font-semibold text-[var(--color-brand)] transition-colors duration-150 hover:underline"
                      >
                        <span>عرض الدورات</span>
                        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    )}
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[var(--color-ink-muted)] transition-colors duration-150 hover:text-[var(--color-brand)] hover:underline"
                      >
                        <span>الموقع الرسمي</span>
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
