import React, { useEffect, useRef, useState } from 'react';
import { Menu, Plus, X } from 'lucide-react';
import { AppPage } from '../utils/urlRouting';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  currentPage: AppPage;
  favoritesCount: number;
  onNavigate: (page: AppPage) => void;
}

const NAV_ITEMS: Array<{ page: AppPage; label: string }> = [
  { page: 'home', label: 'الرئيسية' },
  { page: 'search', label: 'اكتشف الدورات' },
  { page: 'advisor', label: 'اختر لي دورة' },
  { page: 'tracks', label: 'مسارات مهنية' },
  { page: 'favorites', label: 'المفضلة' },
];

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  favoritesCount,
  onNavigate,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleLinkClick = (page: AppPage) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* المنطقة 1: شعار MDTD بسطر واحد */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="flex items-center rounded-[10px] py-1 text-right transition-transform duration-150 active:scale-[0.98]"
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
                  <span className="mr-1 tabular-nums text-xs font-bold text-[var(--color-accent)]">
                    ({favoritesCount})
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-0.5 rounded-full bg-[var(--color-brand)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* المنطقة 3: إجراء أساسي واحد في الشريط + زر قائمة الجوال */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('suggest')}
            className="hidden sm:inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] bg-[var(--color-brand)] px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[var(--color-brand-hover)] active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            <span>اقترح دورة</span>
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)] md:hidden"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
          >
            {mobileMenuOpen ? (
              <X className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* قائمة الجوال */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-[var(--color-border)] bg-[var(--color-canvas)] px-4 py-4 md:hidden"
        >
          <nav aria-label="قائمة الجوال" className="flex flex-col gap-1.5">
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
                  className={`flex h-11 items-center justify-between rounded-[10px] px-3.5 text-right text-sm font-medium transition-colors duration-150 ${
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
              className="mt-2 flex h-11 items-center justify-center gap-1.5 rounded-[10px] bg-[var(--color-brand)] px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[var(--color-brand-hover)] active:scale-[0.99]"
            >
              <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>اقترح دورة أو صحح معلومة</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
