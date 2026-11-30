import React, { useEffect, useState } from 'react';
import { AlertTriangle, ArrowLeft, Bookmark, Trash2 } from 'lucide-react';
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
  const [loadError, setLoadError] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const loadFavorites = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const loaded = await Promise.all(
        favoriteIds.map((id) => courseService.getCourseById(id))
      );
      setCourses(loaded.filter((c): c is Course => Boolean(c)));
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavorites();
    setConfirmClear(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [favoriteIds]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <header className="flex flex-col gap-4 border-b border-[var(--color-border)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
            حُفظت في المفضلة
          </h1>
          <p className="text-sm text-[var(--color-ink-muted)] tabular-nums">
            {courses.length > 0
              ? `عدد الدورات المحفوظة: ${courses.length}`
              : 'احفظ الدورات التي تهمك للوصول السريع إليها لاحقًا.'}
          </p>
        </div>

        {courses.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            {confirmClear ? (
              <>
                <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                  هل تريد إزالة الكل؟
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmClear(false);
                    onClearFavorites();
                  }}
                  className="inline-flex h-10 items-center rounded-[10px] bg-[var(--color-danger)] px-3.5 text-xs font-semibold text-white transition-opacity duration-150 hover:opacity-90"
                >
                  تأكيد الإزالة
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="inline-flex h-10 items-center rounded-[10px] border border-[var(--color-border)] bg-white px-3.5 text-xs font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-brand)]/50"
                >
                  إلغاء
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-semibold text-[var(--color-danger)] transition-colors duration-150 hover:border-[var(--color-danger)] hover:bg-[var(--color-danger)]/5"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>إزالة الكل</span>
              </button>
            )}
          </div>
        )}
      </header>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-52 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
            />
          ))}
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-[20px] border border-[var(--color-danger)]/30 bg-[var(--color-surface)] p-10 text-center space-y-4"
        >
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-danger)]/10 text-[var(--color-danger)]">
            <AlertTriangle className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
              تعذر تحميل قائمة المفضلة
            </h2>
            <p className="text-sm text-[var(--color-ink-muted)]">
              حدث خطأ أثناء جلب الدورات المحفوظة.
            </p>
          </div>
          <button
            type="button"
            onClick={loadFavorites}
            className="inline-flex h-11 items-center justify-center rounded-[10px] bg-[var(--color-brand)] px-6 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[var(--color-brand-hover)]"
          >
            إعادة المحاولة
          </button>
        </div>
      ) : courses.length === 0 ? (
        <div className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center space-y-4">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
            <Bookmark className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
              لا توجد دورات محفوظة بعد
            </h2>
            <p className="mx-auto max-w-sm text-sm text-[var(--color-ink-muted)]">
              اضغط على أيقونة الحفظ في أي دورة لإضافتها هنا.
            </p>
          </div>
          <button
            type="button"
            onClick={onExplore}
            className="group inline-flex h-11 items-center gap-2 rounded-[10px] bg-[var(--color-brand)] px-6 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[var(--color-brand-hover)] active:scale-[0.99]"
          >
            <span>اكتشف الدورات</span>
            <ArrowLeft
              className="h-[18px] w-[18px] transition-transform duration-150 group-hover:-translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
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

