import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppPage } from '../utils/urlRouting';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
}

const NAV_ITEMS: Array<{ page: AppPage; label: string }> = [
  { page: 'home', label: 'الرئيسية' },
  { page: 'search', label: 'دليل الدورات' },
  { page: 'sources', label: 'مصادر البيانات' },
  { page: 'about', label: 'عن المنصة' },
];

export const Header: React.FC<HeaderProps> = ({ currentPage, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (page: AppPage) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E2D9] bg-[#FAF9F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* المنطقة 1: شعار MDTD بسطر واحد */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="flex items-center rounded-md py-1 text-right focus-visible:outline-2 focus-visible:outline-[#0F5132]"
          aria-label="الانتقال إلى الصفحة الرئيسية لمنصة MDTD"
        >
          <BrandMark />
        </button>

        {/* المنطقة 2: روابط التنقل النصية */}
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
                    ? 'text-[#0F5132] font-semibold'
                    : 'text-[#4B524E] hover:text-[#0F5132]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-0.5 bg-[#0F5132]"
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
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#0F5132] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0B3D26]"
          >
            اقترح دورة
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCD8CD] bg-white text-[#1C1F1D] md:hidden"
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
          className="border-t border-[#E5E2D9] bg-[#FAF9F6] px-4 py-4 md:hidden"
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
                  className={`flex min-h-[44px] items-center rounded-lg px-3 py-2 text-right text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0F5132]/10 text-[#0F5132] font-semibold'
                      : 'text-[#2D3330] hover:bg-[#EFECE4]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleLinkClick('suggest')}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg bg-[#0F5132] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B3D26]"
            >
              اقترح دورة أو صحح معلومة
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
