import React from 'react';
import { AppPage } from '../utils/urlRouting';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="mt-20 border-t border-[var(--color-border)] bg-[var(--color-surface-muted)]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5 space-y-2.5">
            <BrandMark />
            <p className="text-sm font-bold text-[var(--color-ink)]">
              المنصة الدولية للتدريب والتطوير
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-[var(--color-ink-muted)]">
              دليل عربي لاكتشاف الدورات والمسارات التدريبية من المنصات العالمية والعربية دون تسجيل حساب.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h2 className="text-xs font-bold text-[var(--color-ink)]">تصفح الدليل</h2>
            <ul className="space-y-2 text-sm text-[var(--color-ink-muted)]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('search')}
                  className="transition-colors duration-150 hover:text-[var(--color-brand)]"
                >
                  اكتشف الدورات
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tracks')}
                  className="transition-colors duration-150 hover:text-[var(--color-brand)]"
                >
                  مسارات مهنية
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('favorites')}
                  className="transition-colors duration-150 hover:text-[var(--color-brand)]"
                >
                  المفضلة
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('sources')}
                  className="transition-colors duration-150 hover:text-[var(--color-brand)]"
                >
                  المنصات والمصادر
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h2 className="text-xs font-bold text-[var(--color-ink)]">عن المنصة والحوكمة</h2>
            <ul className="space-y-2 text-sm text-[var(--color-ink-muted)]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="transition-colors duration-150 hover:text-[var(--color-brand)]"
                >
                  عن MDTD
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('suggest')}
                  className="transition-colors duration-150 hover:text-[var(--color-brand)]"
                >
                  اقترح دورة أو تصحيحًا
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('legal')}
                  className="transition-colors duration-150 hover:text-[var(--color-brand)]"
                >
                  الخصوصية وشروط الاستخدام
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[var(--color-border)] pt-5 text-xs text-[var(--color-ink-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} المنصة الدولية للتدريب والتطوير (MDTD)</p>
          <p>التسجيل والشهادة والسعر تخضع لشروط المنصة الأصلية</p>
        </div>
      </div>
    </footer>
  );
};
