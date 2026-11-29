import React, { useEffect, useState } from 'react';
import { ArrowLeft, Compass, ExternalLink, FlaskConical, Search, SlidersHorizontal } from 'lucide-react';
import { CourseCard } from '../components/CourseCard';
import { SearchBar } from '../components/SearchBar';
import { courseService, SearchSuggestion } from '../services/courseService';
import { Course, CourseFilterQuery, DirectoryStats } from '../types/course';
import { formatArabicDate } from '../utils/arabicLabels';

interface HomePageProps {
  onSearch: (query: CourseFilterQuery) => void;
  onSelectCourse: (courseId: string) => void;
  onNavigateSources: () => void;
}

const POPULAR_CATEGORIES = [
  'البيانات والذكاء الاصطناعي',
  'البرمجة وتطوير البرمجيات',
  'إدارة المشاريع والأعمال',
  'الأمن السيبراني والشبكات',
  'التصميم وتجربة المستخدم',
  'التسويق الرقمي',
  'الهندسة والطاقة',
  'اللغات والمهارات الأكاديمية',
];

export const HomePage: React.FC<HomePageProps> = ({
  onSearch,
  onSelectCourse,
  onNavigateSources,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [stats, setStats] = useState<DirectoryStats | null>(null);
  const [featured, setFeatured] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [dirStats, featuredCourses] = await Promise.all([
          courseService.getDirectoryStats(),
          courseService.getFeaturedCourses(6),
        ]);
        if (mounted) {
          setStats(dirStats);
          setFeatured(featuredCourses);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSuggestion = (suggestion: SearchSuggestion) => {
    if (suggestion.type === 'course' && suggestion.courseId) {
      onSelectCourse(suggestion.courseId);
      return;
    }
    if (suggestion.type === 'category') {
      onSearch({ category: suggestion.value, page: 1 });
      return;
    }
    if (suggestion.type === 'platform') {
      onSearch({ platform: suggestion.value, page: 1 });
      return;
    }
    onSearch({ q: suggestion.value, page: 1 });
  };

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* القسم الافتتاحي وحقل البحث */}
      <section className="border-b border-[#E5E2D9] bg-gradient-to-b from-[#F4F2EC] to-[#FAF9F6] pt-10 pb-14 sm:pt-14 sm:pb-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center space-y-6">
            <p className="text-xs font-semibold tracking-wide text-[#0F5132]">
              المنصة الدولية للتدريب والتطوير · دليل بحث عربي مستقل للفرص التدريبية
            </p>

            <h1
              className="font-display text-3xl font-extrabold leading-tight text-[#1C1F1D] sm:text-4xl lg:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              اكتشف فرصتك التدريبية التالية
            </h1>

            <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#4B524E] sm:text-lg">
              ابحث وقارن بين الدورات والمسارات والشهادات المهنية المنشورة على منصات تعليمية
              عالمية وعربية، من حيث التخصص، اللغة، التكلفة، المدة، وحالة الشهادة — مباشرة ومن دون
              الحاجة لإنشاء حساب.
            </p>

            <div className="pt-2">
              <SearchBar
                value={searchInput}
                onChange={setSearchInput}
                onSubmit={(q) => onSearch({ q, page: 1 })}
                onSelectSuggestion={handleSuggestion}
                size="hero"
              />
            </div>

            {/* أزرار سريعة للتخصصات الأكثر طلبًا */}
            <div className="pt-2">
              <p className="mb-2.5 text-xs font-medium text-[#5A615D]">
                تخصصات سريعة للتصفح المباشر:
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {POPULAR_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => onSearch({ category, page: 1 })}
                    className="min-h-[36px] rounded-lg border border-[#DCD8CD] bg-white px-3.5 py-1.5 text-xs font-medium text-[#2D3330] whitespace-nowrap transition-colors duration-150 hover:border-[#0F5132] hover:text-[#0F5132]"
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* مؤشرات فعلية محسوبة من قاعدة البيانات */}
          {stats && (
            <div className="mt-12 border-t border-[#E2DFD5] pt-8">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
                <div className="rounded-xl border border-[#E5E2D9] bg-white p-4">
                  <p className="text-xs text-[#5A615D]">إجمالي السجلات في الدليل</p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#0F5132] tabular-nums">
                    {stats.totalCourses}
                  </p>
                  <p className="mt-1 text-[11px] text-[#6B726E] tabular-nums">
                    منها {stats.verifiedCount} مراجعة/موثقة و{stats.demoCount} تجريبية
                  </p>
                </div>

                <div className="rounded-xl border border-[#E5E2D9] bg-white p-4">
                  <p className="text-xs text-[#5A615D]">المنصات التعليمية المشمولة</p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#1C1F1D] tabular-nums">
                    {stats.totalPlatforms}
                  </p>
                  <p className="mt-1 text-[11px] text-[#6B726E]">منصات عربية وعالمية</p>
                </div>

                <div className="rounded-xl border border-[#E5E2D9] bg-white p-4">
                  <p className="text-xs text-[#5A615D]">التخصصات الرئيسية</p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#1C1F1D] tabular-nums">
                    {stats.totalCategories}
                  </p>
                  <p className="mt-1 text-[11px] text-[#6B726E]">مجالات تقنية وإدارية وهندسية</p>
                </div>

                <div className="rounded-xl border border-[#E5E2D9] bg-white p-4">
                  <p className="text-xs text-[#5A615D]">آخر تحديث للبيانات المرجعية</p>
                  <p className="mt-1 font-display text-lg font-bold text-[#1C1F1D]">
                    {formatArabicDate(stats.lastCatalogUpdate)}
                  </p>
                  <p className="mt-1 text-[11px] text-[#6B726E]">بيانات محلية قابلة للربط الحي</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* قسم الدورات المميزة أو الأحدث */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-[#E5E2D9] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold text-[#1C1F1D]">
              نماذج مختارة من الدليل التدريبي
            </h2>
            <p className="text-sm text-[#4B524E]">
              تشكيلة متنوعة لاختبار مقارنة المنصات العربية والعالمية، مع توضيح حالة التحقق لكل سجل.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSearch({ page: 1 })}
            className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-lg border border-[#0F5132] bg-white px-4 py-2 text-xs font-semibold text-[#0F5132] whitespace-nowrap transition-colors hover:bg-[#0F5132] hover:text-white sm:self-auto"
          >
            <span>استعرض جميع الدورات</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* توضيح صريح حول البيانات التجريبية */}
        <div className="mt-5 flex flex-col gap-2 rounded-xl border border-[#B5892E]/35 bg-[#B5892E]/8 p-4 text-xs leading-relaxed text-[#5C4312] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 sm:items-center">
            <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-[#85621B] sm:mt-0" aria-hidden="true" />
            <p>
              <strong>تنويه الشفافية:</strong> تشمل القائمة الحالية سجلات تجريبية لأغراض العرض
              واختبار البحث والفلاتر إلى جانب سجلات موثقة من صفحات عامة، ولا ترتبط المنصة حاليًا
              بمزامنة حية مع المنصات الأصلية.
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateSources}
            className="shrink-0 font-semibold text-[#0F5132] underline underline-offset-4 hover:text-[#0B3D26]"
          >
            تفاصيل مصادر البيانات
          </button>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-xl border border-[#E5E2D9] bg-white p-5"
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onSelectCourse={onSelectCourse}
              />
            ))}
          </div>
        )}
      </section>

      {/* قسم طريقة استخدام المنصة بثلاث خطوات */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#E5E2D9] bg-white p-6 sm:p-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl font-bold text-[#1C1F1D]">
              كيف تستخدم منصة MDTD؟
            </h2>
            <p className="text-sm leading-relaxed text-[#4B524E]">
              تم تصميم الدليل ليكون نقطة انطلاق واضحة وسريعة للمتعلمين والباحثين عن عمل في العراق
              والمنطقة العربية، في ثلاث خطوات بسيطة:
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="space-y-3 border-t border-[#E5E2D9] pt-5">
              <div className="flex items-center gap-2.5 text-[#0F5132]">
                <Search className="h-5 w-5" aria-hidden="true" />
                <span className="font-display text-sm font-bold tabular-nums">01. ابحث وقارن</span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#1C1F1D]">
                تصفية دقيقة دون قيود
              </h3>
              <p className="text-sm leading-relaxed text-[#4B524E]">
                اكتب المهارة أو اسم الدورة بالعربية أو الإنجليزية، وحدد اللغة والتكلفة والمدة
                وتوفر الشهادة للوصول إلى الخيارات الملائمة لوضعك.
              </p>
            </div>

            <div className="space-y-3 border-t border-[#E5E2D9] pt-5">
              <div className="flex items-center gap-2.5 text-[#B5892E]">
                <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
                <span className="font-display text-sm font-bold tabular-nums">02. راجع الموثوقية</span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#1C1F1D]">
                تحقق من الشروط والتفاصيل
              </h3>
              <p className="text-sm leading-relaxed text-[#4B524E]">
                اطّلع على مستوى الدورة، نمط التعلم، شروط الشهادة، وتاريخ آخر تحقق من المعلومات
                مع تمييز واضح بين البيانات الموثقة والتجريبية.
              </p>
            </div>

            <div className="space-y-3 border-t border-[#E5E2D9] pt-5">
              <div className="flex items-center gap-2.5 text-[#0F5132]">
                <ExternalLink className="h-5 w-5" aria-hidden="true" />
                <span className="font-display text-sm font-bold tabular-nums">03. انتقل للمصدر</span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#1C1F1D]">
                تسجيل مباشر في المنصة الأصلية
              </h3>
              <p className="text-sm leading-relaxed text-[#4B524E]">
                عند اختيار الدورة المناسبة، نوجّهك مباشرة إلى صفحتها لدى المنصة المقدمة لإتمام
                التسجيل أو المتابعة وفق شروطها الرسمية.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* دعوة واضحة للبحث دون تسجيل */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0F5132] px-6 py-8 text-white sm:flex-row sm:items-center sm:px-10">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#E5C882]">
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>دخول مفتوح للجميع</span>
            </div>
            <h2 className="font-display text-2xl font-bold">
              ابدأ البحث في الدليل الآن — لا يتطلب الأمر إنشاء حساب
            </h2>
            <p className="text-sm leading-relaxed text-white/85">
              يمكنك استخدام كافة فلاتر التخصص واللغة والتكلفة والشهادة ومشاركة رابط النتائج مباشرة مع
              زملائك أو طلابك.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSearch({ page: 1 })}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#FAF9F6] px-6 py-2.5 text-sm font-bold text-[#0F5132] whitespace-nowrap transition-colors hover:bg-[#EFECE4]"
          >
            <span>افتح محرك البحث</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
