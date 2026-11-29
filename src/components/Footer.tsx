import React from 'react';
import { AppPage } from '../utils/urlRouting';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="mt-20 border-t border-[var(--color-border)] bg-[var(--color-surface-muted)]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <BrandMark />
            <p className="text-sm font-bold text-[var(--color-ink)]">
              المنصة الدولية للتدريب والتطوير
            </p>
            <p dir="ltr" className="text-right text-xs text-[var(--color-ink-muted)]">
              Al-Minassa Al-Dawliya for Training and Development
            </p>
            <p className="max-w-md text-sm leading-relaxed text-[var(--color-ink-muted)]">
              دليل عربي مستقل للبحث في الدورات والمسارات التدريبية عبر المنصات العالمية والعربية،
              مصمم للمتعلمين في العراق والمنطقة العربية دون الحاجة لتسجيل حساب.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-sm font-bold text-[var(--color-ink)]">الدليل</h2>
            <ul className="space-y-2 text-sm text-[var(--color-ink-muted)]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('search')}
                  className="hover:text-[var(--color-brand)] transition-colors"
                >
                  استكشف الدورات
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tracks')}
                  className="hover:text-[var(--color-brand)] transition-colors"
                >
                  المسارات المهنية
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('favorites')}
                  className="hover:text-[var(--color-brand)] transition-colors"
                >
                  المفضلة المحفوظة
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('sources')}
                  className="hover:text-[var(--color-brand)] transition-colors"
                >
                  المنصات ومصادر البيانات
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h2 className="text-sm font-bold text-[var(--color-ink)]">عن المنصة والحوكمة</h2>
            <ul className="space-y-2 text-sm text-[var(--color-ink-muted)]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[var(--color-brand)] transition-colors"
                >
                  عن MDTD
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('suggest')}
                  className="hover:text-[var(--color-brand)] transition-colors"
                >
                  اقترح دورة أو صحح معلومة
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('legal')}
                  className="hover:text-[var(--color-brand)] transition-colors"
                >
                  سياسة الخصوصية وشروط الاستخدام
                </button>
              </li>
            </ul>
            <p className="pt-2 text-xs leading-relaxed text-[var(--color-ink-muted)]">
              MDTD دليل بحث واكتشاف مستقل، ولا تمثل جهة مانحة للدورات أو الشهادات. يخضع التسجيل
              والسعر والشهادة لشروط المنصة الأصلية.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-ink-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} المنصة الدولية للتدريب والتطوير (MDTD).</p>
          <p>تصفح وبحث مفتوح دون تسجيل</p>
        </div>
      </div>
    </footer>
  );
};
