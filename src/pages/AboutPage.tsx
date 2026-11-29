import React from 'react';
import { ArrowLeft, Compass, ShieldCheck, Users } from 'lucide-react';
import { AppPage } from '../utils/urlRouting';

interface AboutPageProps {
  onNavigate: (page: AppPage) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <header className="space-y-4 border-b border-[#E5E2D9] pb-8">
        <p className="text-xs font-semibold text-[#0F5132]">
          عن المنصة · Al-Minassa Al-Dawliya for Training and Development
        </p>
        <h1 className="font-display text-3xl font-extrabold text-[#1C1F1D] sm:text-4xl">
          المنصة الدولية للتدريب والتطوير (MDTD)
        </h1>
        <p className="text-base leading-relaxed text-[#4B524E]">
          مبادرة رقمية بروح مؤسسية عراقية وانفتاح عالمي، صُمّمت لتكون دليل بحث عربيًا موثوقًا يجمع
          ويصنّف الفرص التدريبية والمساقات الإلكترونية المتاحة عبر المنصات التعليمية العالمية
          والعربية في مكان واحد منظم وواضح.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-[#E5E2D9] bg-white p-6 space-y-3">
          <Compass className="h-6 w-6 text-[#0F5132]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[#1C1F1D]">دليل اكتشاف لا جهة مانحة</h2>
          <p className="text-sm leading-relaxed text-[#4B524E]">
            لا تمنح MDTD شهادات ولا تقدّم محتوى تدريبيًا مباشرًا، بل تسهّل على المتعلم مقارنة
            الخيارات ثم توجّهك إلى الصفحة الرسمية لدى الجهة المقدمة للدورة.
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E2D9] bg-white p-6 space-y-3">
          <Users className="h-6 w-6 text-[#B5892E]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[#1C1F1D]">وصول مفتوح للجميع</h2>
          <p className="text-sm leading-relaxed text-[#4B524E]">
            يخدم الدليل الطلبة والخريجين والموظفين والباحثين عن تطوير مهاراتهم في العراق والمنطقة
            العربية، دون اشتراط إنشاء حساب أو تسجيل دخول أو جمع بيانات شخصية.
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E2D9] bg-white p-6 space-y-3">
          <ShieldCheck className="h-6 w-6 text-[#0F5132]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[#1C1F1D]">دقة وشفافية المصادر</h2>
          <p className="text-sm leading-relaxed text-[#4B524E]">
            نلتزم بتمييز السجلات التجريبية عن البيانات الموثقة، وعدم اختلاق أسعار أو مدد أو تقييمات
            دون مصدر، مع إظهار تاريخ آخر تحقق متى ما توفر.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E5E2D9] bg-white p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-xl font-bold text-[#1C1F1D]">لماذا نركز على السياق العراقي والعربي؟</h2>
        <p className="text-sm leading-relaxed text-[#3C423E]">
          يواجه المتعلم والباحث عن عمل في العراق والمنطقة العربية تشتتًا بين مئات المنصات العالمية
          والعربية، وصعوبة في التمييز بين الدورات المجانية بالكامل وتلك التي تتطلب رسومًا للشهادة،
          إضافة إلى تفاوت جودة الترجمة أو وضوح المستوى المطلوب. تأتي MDTD لتبسيط هذه المقارنة بواجهة
          عربية أصيلة تحترم وقت المستخدم وتجعله يرى المعلومة الأساسية بوضوح قبل الانتقال إلى المنصة
          الأصلية.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('search')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F5132] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0B3D26]"
          >
            <span>ابدأ البحث في الدورات</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('sources')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DCD8CD] bg-white px-5 py-2 text-xs font-semibold text-[#2D3330] hover:border-[#0F5132] hover:text-[#0F5132]"
          >
            <span>تعرّف على مصادر البيانات</span>
          </button>
        </div>
      </section>
    </div>
  );
};
