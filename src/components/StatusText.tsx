import React from 'react';

interface StatusTextProps {
  status: string;
}

const STATUS_STYLES: Record<string, { dot: string; text: string }> = {
  Available: { dot: 'bg-emerald-600', text: 'text-emerald-700' },
  Completed: { dot: 'bg-emerald-600', text: 'text-emerald-700' },
  Active: { dot: 'bg-emerald-600', text: 'text-emerald-700' },
  'In Use': { dot: 'bg-blue-600', text: 'text-blue-700' },
  Ongoing: { dot: 'bg-blue-600', text: 'text-blue-700' },
  'On Trip': { dot: 'bg-blue-600', text: 'text-blue-700' },
  Pending: { dot: 'bg-amber-600', text: 'text-amber-700' },
  Scheduled: { dot: 'bg-amber-600', text: 'text-amber-700' },
  'Off Duty': { dot: 'bg-slate-400', text: 'text-slate-600' },
  Maintenance: { dot: 'bg-red-600', text: 'text-red-700' },
  'In Progress': { dot: 'bg-red-600', text: 'text-red-700' },
};

export const StatusText: React.FC<StatusTextProps> = ({ status }) => {
  const style = STATUS_STYLES[status] ?? { dot: 'bg-slate-400', text: 'text-slate-700' };
  return (
    <span className={`inline-flex items-center gap-2 text-xs font-semibold whitespace-nowrap ${style.text}`}>
      <span className={`w-2 h-2 rounded-[2px] shrink-0 ${style.dot}`} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
};
