import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: 'indigo' | 'emerald' | 'amber' | 'blue' | 'purple' | 'rose';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'indigo',
}) => {
  const colorMap = {
    indigo: 'bg-[#0071E3]/10 text-[#0071E3]',
    emerald: 'bg-emerald-500/10 text-emerald-600',
    amber: 'bg-amber-500/10 text-amber-600',
    blue: 'bg-sky-500/10 text-sky-600',
    purple: 'bg-purple-500/10 text-purple-600',
    rose: 'bg-rose-500/10 text-rose-600',
  };

  return (
    <div className="bg-white rounded-[22px] border border-black/[0.06] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[13px] font-medium text-[#6E6E73]">{title}</p>
          <p className="text-3xl font-semibold tracking-tight text-[#1D1D1F] mt-1">{value}</p>
          {subtitle && <p className="text-xs text-[#86868B] mt-1.5">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-2xl ${colorMap[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};
