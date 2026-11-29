import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppPage } from '../utils/urlRouting';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  currentPage: AppPage;
  favoritesCount: number;
  onNavigate: (page: AppPage) => void;
}

const NAV_ITEMS: Array<{ page: AppPage; label: string }> = [
  { page: 'home', label: 'الرئيسية' },
  { page: 'search', label: 'استكشف الدورات' },
  { page: 'tracks', label: 'المسارات المهنية' },
  { page: 'favorites', label: 'المفضلة' },
];

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  favoritesCount,
  onNavigate,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (page: AppPage) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* المنطقة 1: شعار MDTD بسطر واحد */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="flex items-center rounded-md py-1 text-right"
          aria-label="الانتقال إلى الصفحة الرئيسية لمنصة MDTD"
        >
          <BrandMark />
        </button>

        {/* المنطقة 2: روابط التنقل الأساسية */}
        <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive =
              currentPage === item.page ||
              (item.page === 'search' && currentPage === 'course');
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleLinkClick(item.page)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'font-bold text-[var(--color-brand)]'
                    : 'text-[var(--color-ink-muted)] hover:text-[var(--color-brand)]'
                }`}
              >
                <span>{item.label}</span>
                {item.page === 'favorites' && favoritesCount > 0 && (
                  <span className="mr-1 tabular-nums text-xs text-[var(--color-accent)]">
                    ({favoritesCount})
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-0.5 bg-[var(--color-brand)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* المنطقة 3: إجراء رئيسي واحد + زر قائمة الجوال */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('suggest')}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[var(--color-brand)] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[var(--color-brand-hover)]"
          >
            اقترح دورة
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--color-border)] bg-white text-[var(--color-ink)] md:hidden"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* قائمة الجوال */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-[var(--color-border)] bg-[var(--color-canvas)] px-4 py-4 md:hidden"
        >
          <nav aria-label="قائمة الجوال" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive =
                currentPage === item.page ||
                (item.page === 'search' && currentPage === 'course');
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleLinkClick(item.page)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 py-2 text-right text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--color-brand-soft)] font-bold text-[var(--color-brand)]'
                      : 'text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.page === 'favorites' && favoritesCount > 0 && (
                    <span className="tabular-nums text-xs font-bold text-[var(--color-accent)]">
                      {favoritesCount}
                    </span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleLinkClick('suggest')}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg bg-[var(--color-brand)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-brand-hover)]"
            >
              اقترح دورة أو صحح معلومة
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
