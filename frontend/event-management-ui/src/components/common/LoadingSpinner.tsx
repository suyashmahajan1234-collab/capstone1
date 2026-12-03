import React from 'react';

export const LoadingSpinner: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 space-y-3">
      <div className="w-9 h-9 border-[3px] border-[#0071E3]/20 border-t-[#0071E3] rounded-full animate-spin"></div>
      <p className="text-sm font-medium text-[#6E6E73]">{message}</p>
    </div>
  );
};
