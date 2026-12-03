import React from 'react';
import { LucideIcon, CalendarX } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon: Icon = CalendarX,
  actionText,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-[22px] border border-black/[0.06] shadow-sm">
      <div className="p-4 bg-[#F5F5F7] text-[#6E6E73] rounded-full mb-4">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-semibold text-[#1D1D1F] tracking-tight">{title}</h3>
      <p className="text-sm text-[#6E6E73] max-w-sm mt-1.5 leading-relaxed">{description}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="mt-5 px-5 py-2.5 bg-[#0071E3] text-white rounded-full text-sm font-medium hover:bg-[#0077ED] transition shadow-sm"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};
