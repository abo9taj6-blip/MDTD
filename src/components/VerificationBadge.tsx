import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, FlaskConical } from 'lucide-react';
import { VerificationStatus } from '../types/course';
import { getVerificationLabel } from '../utils/arabicLabels';

interface VerificationBadgeProps {
  status: VerificationStatus;
  showTooltipText?: boolean;
}

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({
  status,
  showTooltipText = false,
}) => {
  const info = getVerificationLabel(status);

  const toneClasses = {
    emerald: 'text-[#0F5132] bg-[#0F5132]/8 border-[#0F5132]/20',
    teal: 'text-[#115E59] bg-[#115E59]/8 border-[#115E59]/20',
    amber: 'text-[#85621B] bg-[#B5892E]/12 border-[#B5892E]/30',
    crimson: 'text-[#8B2635] bg-[#8B2635]/8 border-[#8B2635]/25',
  }[info.tone];

  const Icon = {
    verified_from_source: CheckCircle2,
    recently_verified: Clock,
    demo: FlaskConical,
    needs_review: AlertTriangle,
  }[status];

  return (
    <div className="inline-flex flex-col gap-1">
      <span
        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${toneClasses}`}
        title={info.description}
      >
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{info.label}</span>
      </span>
      {showTooltipText && (
        <span className="text-xs leading-relaxed text-[#5A615D]">{info.description}</span>
      )}
    </div>
  );
};
