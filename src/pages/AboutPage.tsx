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
      <header className="space-y-4 border-b border-[var(--color-border)] pb-8">
        <p className="text-xs font-semibold text-[var(--color-brand)]">
          عن المنصة · Al-Minassa Al-Dawliya for Training and Development
        </p>
        <h1 className="font-display text-3xl font-extrabold text-[var(--color-ink)] sm:text-4xl">
          المنصة الدولية للتدريب والتطوير (MDTD)
        </h1>
        <p className="text-base leading-relaxed text-[var(--color-ink-muted)]">
          دليل عربي مستقل للبحث في الدورات والمسارات التدريبية عبر المنصات التعليمية العالمية
          والعربية، صُمّم لخدمة المتعلمين والطلبة والخريجين والموظفين في العراق والمنطقة العربية
          بواجهة واضحة ودون قيود تسجيل.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-[var(--color-border)] bg-white p-6 space-y-3">
          <Compass className="h-6 w-6 text-[var(--color-brand)]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
            دليل بحث واكتشاف
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
            لا تمنح MDTD شهادات ولا تقدم تدريبًا مباشرًا، بل تختصر عليك البحث ثم توجّهك إلى
            الصفحة الرسمية لدى الجهة المقدمة.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--color-border)] bg-white p-6 space-y-3">
          <Users className="h-6 w-6 text-[var(--color-accent)]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
            وصول مفتوح للجميع
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
            يمكن البحث وتصفية النتائج وحفظ المفضلة على جهازك مباشرة دون إنشاء حساب أو مشاركة
            بيانات شخصية.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--color-border)] bg-white p-6 space-y-3">
          <ShieldCheck className="h-6 w-6 text-[var(--color-brand)]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
            شفافية المعايير
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
            نعرض التكلفة واللغة والمدة وحالة الشهادة بوضوح، وعند غياب معلومة مؤكدة تُعرض بعبارة
            «غير محدد» دون أي تقدير غير موثق.
          </p>
        </div>
      </section>

      {stats && (
        <section className="rounded-2xl border border-[var(--color-border)] bg-white p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
            ملخص الفهرس الحالي
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl bg-[var(--color-canvas)] p-4">
              <p className="text-xs text-[var(--color-ink-muted)]">الدورات المفهرسة</p>
              <p className="mt-1 font-display text-2xl font-bold text-[var(--color-brand)] tabular-nums">
                {stats.totalCourses}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--color-canvas)] p-4">
              <p className="text-xs text-[var(--color-ink-muted)]">المنصات المدرجة</p>
              <p className="mt-1 font-display text-2xl font-bold text-[var(--color-ink)] tabular-nums">
                {stats.totalPlatforms}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--color-canvas)] p-4">
              <p className="text-xs text-[var(--color-ink-muted)]">التخصصات</p>
              <p className="mt-1 font-display text-2xl font-bold text-[var(--color-ink)] tabular-nums">
                {stats.totalCategories}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--color-canvas)] p-4">
              <p className="text-xs text-[var(--color-ink-muted)]">آخر تحديث للفهرس</p>
              <p className="mt-1 font-display text-base font-bold text-[var(--color-ink)]">
                {formatArabicDate(stats.lastCatalogUpdate)}
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-[var(--color-border)] bg-white p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
          رسالتنا في خدمة المتعلمين في العراق والمنطقة العربية
        </h2>
        <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
          يسعى المتعلمون والباحثون عن فرص التطور المهني إلى بوابة منظمة باللغة العربية تتيح لهم
          استكشاف الفرص التدريبية دون ضياع بين عشرات المواقع. تجمع MDTD هذه الفرص في هيكل موحد
          يحترم وقت المستخدم ويربطه مباشرة بالمصدر الرسمي لكل دورة.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('search')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--color-brand)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--color-brand-hover)]"
          >
            <span>استكشف الدورات</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('sources')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-5 py-2 text-xs font-semibold text-[var(--color-ink)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
          >
            <span>المنصات ومصادر البيانات</span>
          </button>
        </div>
      </section>
    </div>
  );
};
