import React from 'react';
import {
  LayoutDashboard,
  CarFront,
  Users,
  Route,
  Wrench,
  Fuel,
  FileSpreadsheet,
  Code2,
  X,
} from 'lucide-react';
import { NavSection } from '../types/fleet';

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  alertCount: number;
  availableCount: number;
  totalVehicles: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItemConfig {
  id: NavSection;
  label: string;
  icon: React.FC<{ className?: string }>;
  accentBg: string;
  iconColor: string;
}

const OPERATIONS_ITEMS: NavItemConfig[] = [
  {
    id: 'dashboard',
    label: 'Command Center',
    icon: LayoutDashboard,
    accentBg: 'from-[#2563EB] to-[#0284C7]',
    iconColor: 'text-sky-300',
  },
  {
    id: 'vehicles',
    label: 'Fleet Registry',
    icon: CarFront,
    accentBg: 'from-[#0284C7] to-[#0D9488]',
    iconColor: 'text-cyan-300',
  },
  {
    id: 'drivers',
    label: 'Driver Roster',
    icon: Users,
    accentBg: 'from-[#059669] to-[#0D9488]',
    iconColor: 'text-emerald-300',
  },
  {
    id: 'trips',
    label: 'Trip Dispatch',
    icon: Route,
    accentBg: 'from-[#2563EB] to-[#4F46E5]',
    iconColor: 'text-indigo-300',
  },
];

const MANAGEMENT_ITEMS: NavItemConfig[] = [
  {
    id: 'maintenance',
    label: 'Maintenance',
    icon: Wrench,
    accentBg: 'from-[#D97706] to-[#EA580C]',
    iconColor: 'text-amber-300',
  },
  {
    id: 'fuel',
    label: 'Fuel & Energy',
    icon: Fuel,
    accentBg: 'from-[#0D9488] to-[#0284C7]',
    iconColor: 'text-teal-300',
  },
  {
    id: 'reports',
    label: 'Reports & CSV',
    icon: FileSpreadsheet,
    accentBg: 'from-[#1D4ED8] to-[#2563EB]',
    iconColor: 'text-blue-300',
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav,
  onSelectNav,
  alertCount,
  availableCount,
  totalVehicles,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleNav = (id: NavSection) => {
    onSelectNav(id);
    onCloseMobile();
  };

  const readinessPct = totalVehicles > 0 ? Math.round((availableCount / totalVehicles) * 100) : 0;

  const renderNavItem = (item: NavItemConfig) => {
    const Icon = item.icon;
    const isActive = activeNav === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNav(item.id)}
        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium autotrack-transition whitespace-nowrap shrink-0 cursor-pointer ${
          isActive
            ? `bg-gradient-to-r ${item.accentBg} text-white shadow-md shadow-blue-950/40`
            : 'text-slate-300 hover:bg-white/8 hover:text-white'
        }`}
      >
        <span className="flex items-center gap-3">
          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : item.iconColor}`} />
          <span>{item.label}</span>
        </span>
        {item.id === 'maintenance' && alertCount > 0 && (
          <span
            className={`font-mono-tabular text-xs font-semibold ${
              isActive ? 'text-amber-100' : 'text-amber-300'
            }`}
          >
            {alertCount}
          </span>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#081426] via-[#0B1E38] to-[#0A1628] text-white w-64 rounded-none lg:rounded-2xl border border-white/10 shadow-xl shadow-slate-900/15 select-none overflow-hidden">
      {/* Brand Lockup */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-cyan-400 rounded-md cursor-pointer"
        >
          <svg
            width="34"
            height="34"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <defs>
              <linearGradient id="atLogoGrad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                <stop stopColor="#0EA5E9" />
                <stop offset="1" stopColor="#2563EB" />
              </linearGradient>
            </defs>
            <rect width="32" height="32" rx="9" fill="url(#atLogoGrad)" />
            <path
              d="M8.5 21L13.2 10.5H18.8L23.5 21H20.1L19.1 18.5H12.9L11.9 21H8.5ZM14 15.8H18L16 11.4L14 15.8Z"
              fill="#FFFFFF"
            />
          </svg>
          <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
            AutoTrack
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 text-slate-300 hover:text-white rounded-md cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 px-3 py-5 space-y-6 overflow-y-auto" aria-label="Main Navigation">
        <div>
          <div className="px-3.5 pb-2 text-xs font-medium text-sky-200/70">
            Fleet Operations
          </div>
          <div className="space-y-1">{OPERATIONS_ITEMS.map(renderNavItem)}</div>
        </div>

        <div>
          <div className="px-3.5 pb-2 text-xs font-medium text-sky-200/70">
            Service &amp; Expenses
          </div>
          <div className="space-y-1">{MANAGEMENT_ITEMS.map(renderNavItem)}</div>
        </div>

        <div className="pt-4 border-t border-white/10">
          <div className="px-3.5 pb-2 text-xs font-medium text-sky-200/70">
            Architecture
          </div>
          {renderNavItem({
            id: 'source',
            label: 'Java & SQL Source',
            icon: Code2,
            accentBg: 'from-[#0284C7] to-[#2563EB]',
            iconColor: 'text-sky-300',
          })}
        </div>
      </nav>

      {/* Fleet Readiness Summary Panel */}
      <div className="p-4 border-t border-white/10">
        <div className="bg-gradient-to-br from-[#102647] to-[#0D1E38] border border-sky-400/20 rounded-xl p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-200 font-medium">Fleet Readiness</span>
            <span className="font-mono-tabular font-semibold text-emerald-300">
              {availableCount}/{totalVehicles}
            </span>
          </div>
          <div className="mt-2.5 h-2 bg-[#07101F] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#0EA5E9] to-[#10B981] rounded-full autotrack-transition"
              style={{ width: `${readinessPct}%` }}
            />
          </div>
          <div className="mt-2 text-[11px] text-sky-200/80 font-mono-tabular">
            {readinessPct}% ready for dispatch
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 p-3 pr-0">
        <div className="sticky top-3 h-[calc(100vh-24px)]">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
