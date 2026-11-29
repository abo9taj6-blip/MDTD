import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpenCheck,
  Clock,
  Compass,
  Globe,
  Layers,
  Target,
} from 'lucide-react';
import { CAREER_TRACKS, CareerTrack } from '../data/careerTracks';
import { courseService } from '../services/courseService';
import { Course } from '../types/course';
import { getCostLabel } from '../utils/arabicLabels';

interface TracksPageProps {
  onSelectCourse: (courseId: string) => void;
  onExploreCategory: () => void;
}

export const TracksPage: React.FC<TracksPageProps> = ({
  onSelectCourse,
  onExploreCategory,
}) => {
  const [coursesMap, setCoursesMap] = useState<Record<string, Course>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadCourses() {
      const uniqueIds = Array.from(new Set(CAREER_TRACKS.flatMap((t) => t.courseIds)));
      const loaded = await Promise.all(uniqueIds.map((id) => courseService.getCourseById(id)));
      if (!mounted) return;
      const map: Record<string, Course> = {};
      for (const c of loaded) {
        if (c) map[c.id] = c;
      }
      setCoursesMap(map);
      setLoading(false);
    }
    loadCourses();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <header className="space-y-3 border-b border-[#E5E2D9] pb-8">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F5132]">
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>تخطيط التعلم المتدرّج</span>
        </div>
        <h1 className="font-display text-3xl font-extrabold text-[#1C1F1D] sm:text-4xl">
          المسارات المهنية المقترحة
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-[#4B524E]">
          تجميعات متسلسلة من دورات مختارة عبر منصات عربية وعالمية، صُممت لمساعدتك على بناء مهارة
          متكاملة بخطوات واضحة بدل التنقل العشوائي بين الدورات المنفردة.
        </p>
      </header>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-2xl border border-[#E5E2D9] bg-white p-6"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {CAREER_TRACKS.map((track: CareerTrack, index: number) => {
            const trackCourses = track.courseIds
              .map((id) => coursesMap[id])
              .filter((c): c is Course => Boolean(c));

            return (
              <section
                key={track.id}
                className="rounded-2xl border border-[#E5E2D9] bg-white p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-col gap-4 border-b border-[#F0EDE6] pb-6 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2 max-w-2xl">
                    <span className="text-xs font-bold text-[#B5892E] tabular-nums">
                      المسار {String(index + 1).padStart(2, '0')}
                    </span>
                    <h2 className="font-display text-2xl font-bold text-[#1C1F1D]">
                      {track.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-[#4B524E]">{track.subtitle}</p>
                    <p className="text-xs text-[#5A615D]">
                      <strong className="text-[#2D3330]">الفئة المستهدفة:</strong>{' '}
                      {track.targetAudience}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-4 rounded-xl border border-[#E5E2D9] bg-[#FAF9F6] px-4 py-3 text-xs text-[#2D3330] shrink-0">
                    <div className="flex items-center gap-1.5 tabular-nums">
                      <Layers className="h-4 w-4 text-[#0F5132]" aria-hidden="true" />
                      <span>{trackCourses.length} مراحل تدريبية</span>
                    </div>
                    <div className="flex items-center gap-1.5 tabular-nums">
                      <Clock className="h-4 w-4 text-[#5A615D]" aria-hidden="true" />
                      <span>~{track.estimatedTotalHours} ساعة تقديرية</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Globe className="h-4 w-4 text-[#B5892E]" aria-hidden="true" />
                      <span>{track.languageSummary}</span>
                    </div>
                  </div>
                </div>

                {/* المخرجات المهنية */}
                <div className="space-y-2.5">
                  <h3 className="flex items-center gap-2 text-xs font-bold text-[#2D3330]">
                    <Target className="h-4 w-4 text-[#0F5132]" aria-hidden="true" />
                    <span>المخرجات الأساسية بعد إكمال المسار</span>
                  </h3>
                  <ul className="grid gap-2 text-sm text-[#3C423E] sm:grid-cols-3">
                    {track.outcomes.map((outcome) => (
                      <li
                        key={outcome}
                        className="flex items-start gap-2 rounded-lg bg-[#FAF9F6] px-3 py-2.5 text-xs leading-relaxed"
                      >
                        <BookOpenCheck
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F5132]"
                          aria-hidden="true"
                        />
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* تسلسل الدورات داخل المسار */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-[#2D3330]">خطوات المسار المقترحة</h3>
                  <div className="grid gap-3 md:grid-cols-2">
                    {trackCourses.map((course, stepIdx) => (
                      <div
                        key={course.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E2D9] bg-[#FAF9F6]/70 p-4 transition-colors duration-150 hover:border-[#0F5132]/45 hover:bg-white"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 text-[11px] text-[#5A615D]">
                            <span className="font-bold text-[#0F5132] tabular-nums">
                              الخطوة {stepIdx + 1}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium">{course.platform}</span>
                            <span aria-hidden="true">·</span>
                            <span>{getCostLabel(course)}</span>
                          </div>
                          <h4 className="truncate font-display text-sm font-bold text-[#1C1F1D]">
                            {course.title}
                          </h4>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectCourse(course.id)}
                          className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-lg border border-[#0F5132] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F5132] whitespace-nowrap transition-colors hover:bg-[#0F5132] hover:text-white"
                        >
                          <span>عرض</span>
                          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}

      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#E5E2D9] bg-white p-6 sm:flex-row">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-[#1C1F1D]">
            تبحث عن تخصص مختلف أو دورة محددة؟
          </h2>
          <p className="text-sm text-[#4B524E]">
            استخدم محرك البحث المتقدم لتصفية جميع الدورات حسب اللغة والتكلفة والمدة والشهادة.
          </p>
        </div>
        <button
          type="button"
          onClick={onExploreCategory}
          className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg bg-[#0F5132] px-5 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#0B3D26]"
        >
          <span>الانتقال إلى دليل الدورات</span>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
