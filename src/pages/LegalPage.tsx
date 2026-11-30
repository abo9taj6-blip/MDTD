import React from 'react';
import { Scale } from 'lucide-react';

export const LegalPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <header className="space-y-2.5 border-b border-[var(--color-border)] pb-6">
        <p className="text-xs font-semibold text-[var(--color-brand)]">الحوكمة والشفافية</p>
        <h1 className="font-display text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
          سياسة الخصوصية وشروط الاستخدام
        </h1>
        <p className="text-xs text-[var(--color-ink-muted)]">
          المنصة الدولية للتدريب والتطوير (MDTD) · آخر تحديث: نوفمبر 2026
        </p>
      </header>

      <div className="flex items-start gap-3 rounded-2xl border border-[var(--color-border)] bg-white p-4 text-xs leading-relaxed text-[var(--color-ink-muted)]">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
          <Scale className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <p className="pt-1">
          تعمل MDTD كدليل عربي مستقل للبحث في الدورات التدريبية، ولا تمثّل جهة مانحة للشهادات أو وكيلاً رسميًا عن المنصات المدرجة.
        </p>
      </div>

      <article className="rounded-[20px] border border-[var(--color-border)] bg-white p-6 sm:p-8 space-y-8 text-sm leading-relaxed text-[var(--color-ink)]">
        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">أولاً: سياسة الخصوصية</h2>
          <p className="text-[var(--color-ink-muted)]">
            <strong className="text-[var(--color-ink)]">1. التصفح دون حساب:</strong> لا تطلب المنصة إنشاء حساب ولا تجمع أسماء أو أرقام هواتف أو بيانات دفع للبحث واستعراض الدورات.
          </p>
          <p className="text-[var(--color-ink-muted)]">
            <strong className="text-[var(--color-ink)]">2. التخزين المحلي في المتصفح:</strong> تُحفظ فلاتر البحث في رابط الصفحة لتسهيل المشاركة، وتُخزَّن قائمة المفضلة وسجل المساهمات محليًا في متصفحك (localStorage) ويمكنك إزالتها في أي وقت.
          </p>
          <p className="text-[var(--color-ink-muted)]">
            <strong className="text-[var(--color-ink)]">3. مقترحات وتصحيحات الدليل:</strong> عند إرسال اقتراح دورة أو تصحيح معلومة، تُحفظ بيانات الطلب المدخلة في خادم المنصة لأغراض مراجعة الدليل وتحديثه فقط.
          </p>
          <p className="text-[var(--color-ink-muted)]">
            <strong className="text-[var(--color-ink)]">4. الروابط الخارجية:</strong> عند الانتقال إلى أي دورة، يخضع تصفحك وتعاملك لسياسة الخصوصية الخاصة بالمنصة الأصلية.
          </p>
        </section>

        <section className="space-y-2.5 border-t border-[var(--color-surface-muted)] pt-6">
          <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">ثانيًا: شروط الاستخدام</h2>
          <p className="text-[var(--color-ink-muted)]">
            <strong className="text-[var(--color-ink)]">1. طبيعة الخدمة:</strong> MDTD دليل بحث واكتشاف، ولا تضمن القبول أو توفر الشهادة خارج شروط الجهة المقدمة.
          </p>
          <p className="text-[var(--color-ink-muted)]">
            <strong className="text-[var(--color-ink)]">2. تحديث البيانات:</strong> قد تتغير التكلفة أو المدة أو حالة الشهادة لدى المنصة الأصلية في أي وقت، ويُعد رابط الدورة الرسمي هو المرجع النهائي.
          </p>
          <p className="text-[var(--color-ink-muted)]">
            <strong className="text-[var(--color-ink)]">3. دقة العرض:</strong> تُعرض البيانات المتوفرة من المصدر كما هي، وتظهر عبارة «غير محدد» عند غياب المعلومة المؤكدة.
          </p>
          <p className="text-[var(--color-ink-muted)]">
            <strong className="text-[var(--color-ink)]">4. الملكية الفكرية:</strong> تبقى أسماء المنصات وعناوين الدورات مملوكة لجهاتها الأصلية وتُدرج لأغراض الإرشاد التعليمي.
          </p>
        </section>
      </article>
    </div>
  );
};
