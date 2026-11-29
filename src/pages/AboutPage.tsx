import React, { useEffect, useState } from 'react';
import { ArrowLeft, Compass, ShieldCheck, Users } from 'lucide-react';
import { courseService } from '../services/courseService';
import { DirectoryStats } from '../types/course';
import { formatArabicDate } from '../utils/arabicLabels';
import { AppPage } from '../utils/urlRouting';

interface AboutPageProps {
  onNavigate: (page: AppPage) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState<DirectoryStats | null>(null);

  useEffect(() => {
    courseService.getDirectoryStats().then(setStats);
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <header className="space-y-3 border-b border-[var(--color-border)] pb-7">
        <p className="text-xs font-semibold text-[var(--color-brand)]">
          Al-Minassa Al-Dawliya for Training and Development
        </p>
        <h1 className="font-display text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
          المنصة الدولية للتدريب والتطوير (MDTD)
        </h1>
        <p className="text-sm leading-relaxed text-[var(--color-ink-muted)] sm:text-base">
          دليل عربي للبحث عن الدورات والمسارات التدريبية عبر المنصات العربية والعالمية، موجّه للمتعلمين في العراق والمنطقة العربية بواجهة واضحة ومباشرة.
        </p>
      </header>

      <section className="grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 space-y-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
            <Compass className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
            دليل بحث واكتشاف
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
            تسهّل MDTD الوصول إلى الدورات ثم تحيلك مباشرة إلى الصفحة الرسمية لدى المنصة المقدمة.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 space-y-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
            <Users className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
            وصول مفتوح
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
            يمكن البحث وتصفية النتائج وحفظ الدورات في المفضلة على جهازك مباشرة وبسرعة.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 space-y-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
            <ShieldCheck className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
            شفافية المعايير
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
            تُعرض التكلفة واللغة والمدة وحالة الشهادة بوضوح، وعبارة «غير محدد» عند غياب المعلومة.
          </p>
        </div>
      </section>

      {stats && (
        <section className="rounded-[20px] border border-[var(--color-border)] bg-white p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
            ملخص الفهرس الحالي
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-4">
              <p className="text-xs text-[var(--color-ink-muted)]">الدورات المفهرسة</p>
              <p className="mt-1 font-display text-2xl font-bold text-[var(--color-brand)] tabular-nums">
                {stats.totalCourses}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-4">
              <p className="text-xs text-[var(--color-ink-muted)]">المنصات المدرجة</p>
              <p className="mt-1 font-display text-2xl font-bold text-[var(--color-ink)] tabular-nums">
                {stats.totalPlatforms}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-4">
              <p className="text-xs text-[var(--color-ink-muted)]">التخصصات</p>
              <p className="mt-1 font-display text-2xl font-bold text-[var(--color-ink)] tabular-nums">
                {stats.totalCategories}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-4">
              <p className="text-xs text-[var(--color-ink-muted)]">آخر تحديث للفهرس</p>
              <p className="mt-1 font-display text-base font-bold text-[var(--color-ink)]">
                {formatArabicDate(stats.lastCatalogUpdate)}
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="rounded-[20px] border border-[var(--color-border)] bg-white p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
          رسالة المنصة
        </h2>
        <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
          تجمع MDTD الفرص التدريبية في دليل عربي موحد يختصر وقت البحث ويربط المتعلم مباشرة بالمصدر الرسمي لكل دورة.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('search')}
            className="group inline-flex h-11 items-center gap-2 rounded-[10px] bg-[var(--color-brand)] px-6 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[var(--color-brand-hover)]"
          >
            <span>اكتشف الدورات</span>
            <ArrowLeft
              className="h-[18px] w-[18px] transition-transform duration-200 group-hover:-translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('sources')}
            className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-white px-5 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]"
          >
            <span>المنصات ومصادر البيانات</span>
          </button>
        </div>
      </section>
    </div>
  );
};
