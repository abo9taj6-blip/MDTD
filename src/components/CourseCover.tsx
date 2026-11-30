import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Briefcase,
  Code2,
  Database,
  Languages,
  Megaphone,
  Palette,
  Shield,
  Zap,
} from 'lucide-react';

interface CourseCoverProps {
  src?: string;
  title: string;
  category: string;
  className?: string;
  imgClassName?: string;
}

const CATEGORY_ICON_MAP: Record<
  string,
  React.ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  'البرمجة وتطوير البرمجيات': Code2,
  'البيانات والذكاء الاصطناعي': Database,
  'الأمن السيبراني والشبكات': Shield,
  'إدارة المشاريع والأعمال': Briefcase,
  'التصميم وتجربة المستخدم': Palette,
  'التسويق الرقمي': Megaphone,
  'الهندسة والطاقة': Zap,
  'اللغات والمهارات الأكاديمية': Languages,
  'المحاسبة والمالية': BarChart3,
  'المهارات الإدارية والمهنية': BookOpen,
};

export const CourseCover: React.FC<CourseCoverProps> = ({
  src,
  title,
  category,
  className = '',
  imgClassName = '',
}) => {
  const [failed, setFailed] = useState(false);
  const FallbackIcon = CATEGORY_ICON_MAP[category] ?? BookOpen;

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[var(--color-brand-soft)] via-[var(--color-surface-muted)] to-[var(--color-accent-soft)] text-[var(--color-brand)] ${className}`}
        aria-hidden="true"
      >
        <div className="flex flex-col items-center gap-2 p-4 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-surface)] text-[var(--color-brand)] shadow-xs">
            <FallbackIcon className="h-6 w-6" strokeWidth={1.75} />
          </span>
          <span className="text-[11px] font-semibold text-[var(--color-ink-muted)]">
            {category}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[var(--color-surface-muted)] ${className}`}>
      <img
        src={src}
        alt={`غلاف دورة ${title}`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
};
