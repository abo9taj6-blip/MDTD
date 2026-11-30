import React from 'react';
import { Sparkles } from 'lucide-react';
import { CourseAdvisor } from '../components/CourseAdvisor';
import { CourseFilterQuery } from '../types/course';

interface AdvisorPageProps {
  onSelectCourse: (courseId: string) => void;
  onExploreInSearch: (query: CourseFilterQuery) => void;
  favoriteIds: string[];
  onToggleFavorite: (courseId: string) => void;
}

export const AdvisorPage: React.FC<AdvisorPageProps> = ({
  onSelectCourse,
  onExploreInSearch,
  favoriteIds,
  onToggleFavorite,
}) => {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <header className="space-y-2 border-b border-[var(--color-border)] pb-6">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-brand)]">
          <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>مرشد الدورات الذكي</span>
        </p>
        <h1 className="font-display text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
          اختر لي دورة تدريبية مناسبة
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--color-ink-muted)]">
          أجب عن 4 اختيارات سريعة لنرشّح لك الدورات الأنسب من بين أكثر من 165 دورة ومسارًا في الدليل.
        </p>
      </header>

      <CourseAdvisor
        onSelectCourse={onSelectCourse}
        onExploreInSearch={onExploreInSearch}
        favoriteIds={favoriteIds}
        onToggleFavorite={onToggleFavorite}
      />
    </div>
  );
};
