import React from 'react';
import { EventStatus, BookingStatus } from '../../types';

interface StatusBadgeProps {
  status: EventStatus | BookingStatus | string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  let colorStyles = 'bg-[#F5F5F7] text-[#6E6E73] border-black/[0.06]';

  switch (status) {
    case 'Published':
    case 'Confirmed':
      colorStyles = 'bg-emerald-50/90 text-emerald-700 border-emerald-200/70';
      break;
    case 'Draft':
      colorStyles = 'bg-amber-50/90 text-amber-700 border-amber-200/70';
      break;
    case 'Waitlisted':
      colorStyles = 'bg-[#0071E3]/10 text-[#0071E3] border-[#0071E3]/20';
      break;
    case 'Cancelled':
      colorStyles = 'bg-rose-50/90 text-rose-700 border-rose-200/70';
      break;
    case 'Completed':
      colorStyles = 'bg-purple-50/90 text-purple-700 border-purple-200/70';
      break;
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${colorStyles}`}>
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-80"></span>
      {status}
    </span>
  );
};
