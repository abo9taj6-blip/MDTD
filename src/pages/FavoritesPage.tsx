import React, { useEffect, useState } from 'react';
import { ArrowLeft, Bookmark, Trash2 } from 'lucide-react';
import { CourseCard } from '../components/CourseCard';
import { courseService } from '../services/courseService';
import { Course } from '../types/course';

interface FavoritesPageProps {
  favoriteIds: string[];
  onSelectCourse: (courseId: string) => void;
  onToggleFavorite: (courseId: string) => void;
  onClearFavorites: () => void;
  onExplore: () => void;
}

export const FavoritesPage: React.FC<FavoritesPageProps> = ({
  favoriteIds,
  onSelectCourse,
  onToggleFavorite,
  onClearFavorites,
  onExplore,
}) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const loaded = await Promise.all(
        favoriteIds.map((id) => courseService.getCourseById(id))
      );
      if (!cancelled) {
        setCourses(loaded.filter((c): c is Course => Boolean(c)));
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [favoriteIds]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <header className="flex flex-col gap-4 border-b border-[var(--color-border)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[var(--color-brand)]">حفظ محلي دون تسجيل</p>
          <h1 className="font-display text-3xl font-extrabold text-[var(--color-ink)]">
            الدورات المحفوظة في المفضلة
          </h1>
          <p className="text-sm text-[var(--color-ink-muted)]">
            تُحفظ هذه القائمة محليًا على متصفحك للرجوع السريع إليها في أي وقت.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {courses.length > 0 && (
            <button
              type="button"
              onClick={onClearFavorites}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--color-danger)] transition-colors hover:border-[var(--color-danger)]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>إفراغ المفضلة</span>
            </button>
          )}
        </div>
      </header>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-xl border border-[var(--color-border)] bg-white p-5"
            />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-[var(--color-border)] bg-white p-10 text-center space-y-4">
          <Bookmark className="mx-auto h-10 w-10 text-[var(--color-accent)]" aria-hidden="true" />
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
              لا توجد دورات محفوظة بعد
            </h2>
            <p className="mx-auto max-w-md text-sm text-[var(--color-ink-muted)]">
              يمكنك الضغط على أيقونة الحفظ داخل أي بطاقة دورة للاحتفاظ بها هنا والرجوع إليها لاحقًا.
            </p>
          </div>
          <button
            type="button"
            onClick={onExplore}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--color-brand)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--color-brand-hover)]"
          >
            <span>استكشف الدورات المتاحة</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onSelectCourse={onSelectCourse}
              isFavorite={favoriteIds.includes(course.id)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
};
