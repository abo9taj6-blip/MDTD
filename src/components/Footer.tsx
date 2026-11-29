import React from 'react';
import { AppPage } from '../utils/urlRouting';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="mt-20 border-t border-[#E5E2D9] bg-[#F3F1EB]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <BrandMark />
            <p className="text-sm font-semibold text-[#1C1F1D]">
              المنصة الدولية للتدريب والتطوير
            </p>
            <p dir="ltr" className="text-xs text-[#5A615D] text-right">
              Al-Minassa Al-Dawliya for Training and Development
            </p>
            <p className="max-w-md text-sm leading-relaxed text-[#4B524E]">
              دليل بحث واكتشاف مستقل للفرص التدريبية والمساقات الإلكترونية المنشورة لدى المنصات
              التعليمية العالمية والعربية، مصمم لخدمة المتعلمين والطلبة والمهنيين في العراق والمنطقة
              العربية دون الحاجة لإنشاء حساب.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-sm font-bold text-[#1C1F1D]">أقسام الدليل</h2>
            <ul className="space-y-2 text-sm text-[#4B524E]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#0F5132] transition-colors"
                >
                  الصفحة الرئيسية
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('search')}
                  className="hover:text-[#0F5132] transition-colors"
                >
                  تصفح والبحث في الدورات
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('sources')}
                  className="hover:text-[#0F5132] transition-colors"
                >
                  مصادر البيانات والتحقق
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#0F5132] transition-colors"
                >
                  عن MDTD
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h2 className="text-sm font-bold text-[#1C1F1D]">المساهمة والشفافية</h2>
            <ul className="space-y-2 text-sm text-[#4B524E]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('suggest')}
                  className="hover:text-[#0F5132] transition-colors"
                >
                  اقترح دورة أو صحح معلومة
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('legal')}
                  className="hover:text-[#0F5132] transition-colors"
                >
                  سياسة الخصوصية وشروط الاستخدام
                </button>
              </li>
            </ul>
            <p className="pt-2 text-xs leading-relaxed text-[#5A615D]">
              تنبيه: MDTD محرك بحث ودليل استكشافي فقط، ولا تمثل جهة مانحة للدورات أو الشهادات، كما لا
              تعني الإشارة إلى أي منصة وجود شراكة رسمية معها.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[#E2DFD5] pt-6 text-xs text-[#5A615D] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} المنصة الدولية للتدريب والتطوير (MDTD). جميع البيانات الاستكشافية تخضع لشروط المنصات الأصلية.</p>
          <p>واجهة مفتوحة دون تسجيل أو اشتراكات</p>
        </div>
      </div>
    </footer>
  );
};
