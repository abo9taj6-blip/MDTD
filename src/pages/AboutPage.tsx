import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Calendar,
  Compass,
  FolderTree,
  ShieldCheck,
  Users,
} from 'lucide-react';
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
    courseService
      .getDirectoryStats()
      .then(setStats)
      .catch(() => setStats(null));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <header className="space-y-2 border-b border-[var(--color-border)] pb-6">
        <p className="text-xs font-semibold text-[var(--color-brand)]">
          Al-Minassa Al-Dawliya for Training and Development
        </p>
        <h1 className="font-display text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
          المنصة الدولية للتدريب والتطوير (MDTD)
        </h1>
        <p className="text-sm text-[var(--color-ink-muted)]">
          دليل عربي لاكتشاف الدورات والمسارات التدريبية بواجهة واضحة ومباشرة.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 space-y-2.5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
            <Compass className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h2 className="font-display text-base font-bold text-[var(--color-ink)]">
            دليل بحث موحد
          </h2>
          <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
            وصول سريع للدورات مع الإحالة المباشرة إلى المنصة المقدمة.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 space-y-2.5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
            <Users className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h2 className="font-display text-base font-bold text-[var(--color-ink)]">
            دون تسجيل حساب
          </h2>
          <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
            ابحث وصفّ واحفظ المفضلة على جهازك فورًا.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 space-y-2.5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
            <ShieldCheck className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h2 className="font-display text-base font-bold text-[var(--color-ink)]">
            بيانات شفافة
          </h2>
          <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
            عرض التكلفة واللغة والمدة والشهادة بوضوح تام.
          </p>
        </div>
      </section>

      {stats && (
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
              <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <p className="font-display text-2xl font-bold text-[var(--color-brand)] tabular-nums">
              {stats.totalCourses}
            </p>
            <p className="text-xs text-[var(--color-ink-muted)]">دورة مفهرسة</p>
          </div>
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
              <Building2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <p className="font-display text-2xl font-bold text-[var(--color-ink)] tabular-nums">
              {stats.totalPlatforms}
            </p>
            <p className="text-xs text-[var(--color-ink-muted)]">منصة مدرجة</p>
          </div>
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
              <FolderTree className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <p className="font-display text-2xl font-bold text-[var(--color-ink)] tabular-nums">
              {stats.totalCategories}
            </p>
            <p className="text-xs text-[var(--color-ink-muted)]">تخصصات</p>
          </div>
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)]">
              <Calendar className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <p className="font-display text-base font-bold text-[var(--color-ink)]">
              {formatArabicDate(stats.lastCatalogUpdate)}
            </p>
            <p className="text-xs text-[var(--color-ink-muted)]">آخر تحديث</p>
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center gap-3 rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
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
          className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-5 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-200 hover:border-[var(--color-brand)]/50 hover:text-[var(--color-brand)]"
        >
          <span>المنصات ومصادر البيانات</span>
        </button>
      </div>
    </div>
  );
};
