import React from 'react';
import { Scale } from 'lucide-react';

export const LegalPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <header className="space-y-3 border-b border-[#E5E2D9] pb-6">
        <p className="text-xs font-semibold text-[#0F5132]">الحوكمة والشفافية</p>
        <h1 className="font-display text-3xl font-extrabold text-[#1C1F1D]">
          سياسة الخصوصية وشروط الاستخدام
        </h1>
        <p className="text-xs text-[#5A615D]">صياغة أولية مقترحة — المنصة الدولية للتدريب والتطوير (MDTD)</p>
      </header>

      <div className="flex items-start gap-3 rounded-xl border border-[#8B2635]/25 bg-[#8B2635]/6 p-4 text-xs leading-relaxed text-[#5C1A24]">
        <Scale className="mt-0.5 h-4 w-4 shrink-0 text-[#8B2635]" aria-hidden="true" />
        <p>
          <strong>تنبيه قانوني:</strong> هذه الصياغة أولية لأغراض التوضيح المبدئي في النموذج
          التشغيلي، ويجب مراجعتها واعتمادها من مستشار قانوني مختص وفق القوانين النافذة قبل الإطلاق
          العام الرسمي للمنصة.
        </p>
      </div>

      <article className="rounded-2xl border border-[#E5E2D9] bg-white p-6 sm:p-8 space-y-8 text-sm leading-relaxed text-[#2D3330]">
        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-bold text-[#1C1F1D]">أولاً: سياسة الخصوصية</h2>
          <p>
            1. <strong>عدم اشتراط التسجيل:</strong> لا تطلب منصة MDTD إنشاء حساب مستخدم أو تسجيل
            دخول، ولا تجمع أسماء أو أرقام هواتف أو بيانات دفع للبحث وتصفح الدورات.
          </p>
          <p>
            2. <strong>عناوين البحث في المتصفح:</strong> قد تُحفظ كلمات البحث والفلاتر المختارة في
            رابط الصفحة (URL Query Parameters) فقط لتسهيل مشاركة نتائج البحث أو الرجوع إليها عبر
            المتصفح.
          </p>
          <p>
            3. <strong>الروابط الخارجية:</strong> عند النقر على زر «انتقل إلى الدورة»، يغادر
            المستخدم نطاق MDTD إلى موقع المنصة الأصلية المقدمة للتدريب، وتخضع خصوصيته بعد ذلك
            لسياسة الخصوصية الخاصة بتلك المنصة.
          </p>
        </section>

        <section className="space-y-2.5 border-t border-[#F0EDE6] pt-6">
          <h2 className="font-display text-xl font-bold text-[#1C1F1D]">ثانيًا: شروط الاستخدام</h2>
          <p>
            1. <strong>طبيعة الخدمة:</strong> تعمل MDTD كدليل بحث واستكشاف تعريفي فقط، ولا تمنح
            شهادات ولا تضمن قبول المتعلم في أي برنامج، كما لا تمثل وكيلاً عن المنصات المذكورة.
          </p>
          <p>
            2. <strong>تغير الأسعار والشروط:</strong> قد تتغير أسعار الدورات أو مدتها أو شروط
            الشهادة أو توفرها المجاني في أي وقت من قبل المنصة الأصلية، لذا يُعد الرابط الرسمي على
            المنصة المقدمة هو المرجع النهائي والملزم.
          </p>
          <p>
            3. <strong>السجلات التجريبية:</strong> تشير المنصة بوضوح عبر الوسوم المخصصة إلى أي
            بيانات تجريبية أو سجلات تحتاج إلى مراجعة، ولا يجوز الاعتماد عليها كالتزام تعاقدي.
          </p>
          <p>
            4. <strong>الملكية الفكرية:</strong> تبقى أسماء المنصات وعناوين الدورات الأصلية مملوكة
            لجهاتها المقدمة، وتُعرض هنا لأغراض الفهرسة والإرشاد التعليمي فقط.
          </p>
        </section>
      </article>
    </div>
  );
};
