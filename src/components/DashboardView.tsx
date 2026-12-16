import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CarFront,
  CheckCircle2,
  ChevronRight,
  Plus,
  Route,
  Users,
  Wrench,
} from 'lucide-react';
import { HERO_FLEET_IMAGE } from '../data/seedData';
import { formatINR } from '../utils/currency';
import {
  ActivityLog,
  Driver,
  FuelRecord,
  MaintenanceRecord,
  NavSection,
  SmartAlert,
  Trip,
  Vehicle,
} from '../types/fleet';
import { SampleDepotMap } from './SampleDepotMap';

interface DashboardViewProps {
  vehicles: Vehicle[];
  drivers: Driver[];
  trips: Trip[];
  maintenance: MaintenanceRecord[];
  fuelRecords: FuelRecord[];
  activities: ActivityLog[];
  alerts: SmartAlert[];
  onNavigate: (nav: NavSection) => void;
  onInspectVehicle: (v: Vehicle) => void;
}

const FUEL_SPECTRUM_COLORS: Record<string, string> = {
  Electric: '#0EA5E9',
  Hybrid: '#10B981',
  Diesel: '#F59E0B',
  Petrol: '#6366F1',
};

const ACTIVITY_ACCENTS: Record<ActivityLog['category'], string> = {
  Trip: 'text-[#2563EB]',
  Maintenance: 'text-amber-700',
  Fuel: 'text-teal-700',
  Vehicle: 'text-sky-700',
  Driver: 'text-emerald-700',
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  vehicles,
  drivers,
  trips,
  maintenance,
  fuelRecords,
  activities,
  alerts,
  onNavigate,
  onInspectVehicle,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [chartMode, setChartMode] = useState<'costs' | 'distance'>('costs');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const stats = useMemo(() => {
    const total = vehicles.length;
    const available = vehicles.filter((v) => v.vehicleStatus === 'Available').length;
    const inUse = vehicles.filter((v) => v.vehicleStatus === 'In Use').length;
    const underMaint = vehicles.filter((v) => v.vehicleStatus === 'Maintenance').length;
    const totalFuel = fuelRecords.reduce((sum, f) => sum + f.totalPrice, 0);
    const totalMaintCost = maintenance.reduce((sum, m) => sum + m.expense, 0);
    const totalDistance = trips.reduce((sum, t) => sum + t.distanceKm, 0);
    return { total, available, inUse, underMaint, totalFuel, totalMaintCost, totalDistance };
  }, [vehicles, fuelRecords, maintenance, trips]);

  const vehicleCostSeries = useMemo(() => {
    return vehicles.map((v) => {
      const fuelSum = fuelRecords
        .filter((f) => f.vehicleId === v.id)
        .reduce((s, f) => s + f.totalPrice, 0);
      const maintSum = maintenance
        .filter((m) => m.vehicleId === v.id)
        .reduce((s, m) => s + m.expense, 0);
      const tripDist = trips
        .filter((t) => t.vehicleId === v.id)
        .reduce((s, t) => s + t.distanceKm, 0);
      return {
        vehicle: v,
        vehicleNumber: v.vehicleNumber,
        model: `${v.brand} ${v.model}`,
        fuel: Math.round(fuelSum * 100) / 100,
        maintenance: Math.round(maintSum * 100) / 100,
        total: Math.round((fuelSum + maintSum) * 100) / 100,
        distance: Math.round(tripDist * 10) / 10,
      };
    });
  }, [vehicles, fuelRecords, maintenance, trips]);

  const maxCost = Math.max(200, ...vehicleCostSeries.map((c) => c.total));
  const maxDist = Math.max(100, ...vehicleCostSeries.map((c) => c.distance));

  const statusBreakdown = useMemo(() => {
    const total = Math.max(1, stats.total);
    return [
      {
        label: 'Available',
        count: stats.available,
        pct: (stats.available / total) * 100,
        color: '#10B981',
      },
      {
        label: 'In Use',
        count: stats.inUse,
        pct: (stats.inUse / total) * 100,
        color: '#0EA5E9',
      },
      {
        label: 'Maintenance',
        count: stats.underMaint,
        pct: (stats.underMaint / total) * 100,
        color: '#F59E0B',
      },
    ];
  }, [stats]);

  const powertrainMix = useMemo(() => {
    const counts: Record<string, number> = { Electric: 0, Hybrid: 0, Diesel: 0, Petrol: 0 };
    vehicles.forEach((v) => {
      counts[v.fuelType] = (counts[v.fuelType] ?? 0) + 1;
    });
    const total = Math.max(1, vehicles.length);
    return Object.entries(counts)
      .filter(([, c]) => c > 0)
      .map(([fuel, count]) => ({
        fuel,
        count,
        pct: (count / total) * 100,
        color: FUEL_SPECTRUM_COLORS[fuel] ?? '#2563EB',
      }));
  }, [vehicles]);

  const circumference = 2 * Math.PI * 52;
  let cumulativeOffset = 0;

  return (
    <div className="space-y-6 animate-panel-in">
      {/* Asymmetric Split Bento Hero + Sample Depot Map */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Dominant Visual Hero Card */}
        <section className="xl:col-span-7 relative rounded-2xl overflow-hidden bg-[#081426] border border-slate-800 text-white flex flex-col justify-between min-h-[290px]">
          {!heroImgFailed && (
            <img
              src={HERO_FLEET_IMAGE}
              alt="AutoTrack corporate fleet lineup"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-tr from-[#081426] via-[#0A1D3B]/88 to-[#0EA5E9]/30"
            aria-hidden="true"
          />

          <div className="relative z-10 p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <div className="text-xs font-semibold text-sky-300 tracking-wide">
                AutoTrack Fleet Command · Corporate Mobility Operations
              </div>
              <h2
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                Orchestrate Vehicles, Drivers &amp; Service Schedules
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed">
                Track <span className="font-mono-tabular font-semibold text-white">{stats.total}</span>{' '}
                registered units across{' '}
                <span className="font-mono-tabular font-semibold text-sky-300">
                  {stats.totalDistance.toFixed(1)} km
                </span>{' '}
                of logged trips with automated availability enforcement and compliance reminders.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/15">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('trips')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] hover:from-[#1D4ED8] hover:to-[#0284C7] text-white text-sm font-semibold rounded-xl shadow-md shadow-blue-950/50 autotrack-transition whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Assign Trip</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('vehicles')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/12 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold rounded-xl autotrack-transition whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore Fleet</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-5 text-xs">
                <div>
                  <div className="text-slate-300">Combined Spend</div>
                  <div className="font-mono-tabular text-base font-bold text-emerald-300">
                    {formatINR(stats.totalFuel + stats.totalMaintCost)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-300">Active Alerts</div>
                  <div className="font-mono-tabular text-base font-bold text-amber-300">
                    {alerts.length}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Interactive Sample Depot Map */}
        <div className="xl:col-span-5">
          <SampleDepotMap vehicles={vehicles} onInspectVehicle={onInspectVehicle} />
        </div>
      </div>

      {/* Chromatic 5-Card KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('vehicles')}
          className="bg-gradient-to-br from-white to-blue-50/70 border border-blue-200/80 rounded-2xl p-5 text-left hover:border-[#2563EB] hover:-translate-y-0.5 autotrack-transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Total Vehicles</span>
            <span className="w-8 h-8 rounded-lg bg-blue-600/10 text-[#2563EB] flex items-center justify-center">
              <CarFront className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 font-mono-tabular text-3xl font-bold text-[#081426]">
            {stats.total}
          </div>
          <div className="mt-1 text-xs text-slate-500">Registered fleet units</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('vehicles')}
          className="bg-gradient-to-br from-white to-emerald-50/70 border border-emerald-200/80 rounded-2xl p-5 text-left hover:border-emerald-500 hover:-translate-y-0.5 autotrack-transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Available</span>
            <span className="w-8 h-8 rounded-lg bg-emerald-600/10 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 font-mono-tabular text-3xl font-bold text-emerald-700">
            {stats.available}
          </div>
          <div className="mt-1 text-xs text-slate-500">Ready for trip dispatch</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('trips')}
          className="bg-gradient-to-br from-white to-sky-50/80 border border-sky-200/80 rounded-2xl p-5 text-left hover:border-sky-500 hover:-translate-y-0.5 autotrack-transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Currently In Use</span>
            <span className="w-8 h-8 rounded-lg bg-sky-500/15 text-sky-600 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 font-mono-tabular text-3xl font-bold text-sky-700">
            {stats.inUse}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {trips.filter((t) => t.tripStatus === 'Ongoing').length} active dispatches
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('maintenance')}
          className="bg-gradient-to-br from-white to-amber-50/80 border border-amber-200/80 rounded-2xl p-5 text-left hover:border-amber-500 hover:-translate-y-0.5 autotrack-transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Under Maintenance</span>
            <span className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-600 flex items-center justify-center">
              <Wrench className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 font-mono-tabular text-3xl font-bold text-amber-700">
            {stats.underMaint}
          </div>
          <div className="mt-1 text-xs text-slate-500">In workshop bay</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('drivers')}
          className="bg-gradient-to-br from-white to-indigo-50/70 border border-indigo-200/80 rounded-2xl p-5 text-left hover:border-indigo-500 hover:-translate-y-0.5 autotrack-transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Registered Drivers</span>
            <span className="w-8 h-8 rounded-lg bg-indigo-600/10 text-indigo-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 font-mono-tabular text-3xl font-bold text-indigo-950">
            {drivers.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {drivers.filter((d) => d.driverStatus === 'Active').length} active on roster
          </div>
        </button>
      </div>

      {/* Multi-Color Analytics Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200/90 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h3 className="font-display text-base font-bold text-[#081426]">
                {chartMode === 'costs'
                  ? 'Vehicle-Wise Fuel & Maintenance Spend'
                  : 'Logged Trip Distance by Vehicle'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Hover bars for totals or click any unit to open its dossier
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setChartMode('costs')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer autotrack-transition ${
                  chartMode === 'costs'
                    ? 'bg-[#081426] text-white'
                    : 'text-slate-600 hover:text-[#081426]'
                }`}
              >
                Operating Spend
              </button>
              <button
                type="button"
                onClick={() => setChartMode('distance')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer autotrack-transition ${
                  chartMode === 'distance'
                    ? 'bg-[#081426] text-white'
                    : 'text-slate-600 hover:text-[#081426]'
                }`}
              >
                Trip Distance
              </button>
            </div>
          </div>

          {chartMode === 'costs' ? (
            <div className="flex items-center gap-5 text-xs text-slate-700 mb-3">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0EA5E9]" />
                Fuel ({formatINR(stats.totalFuel, 0)})
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-[#F59E0B]" />
                Maintenance ({formatINR(stats.totalMaintCost, 0)})
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-4 text-xs text-slate-700 mb-3">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-[#10B981]" />
                Cumulative Trip Distance ({stats.totalDistance.toFixed(1)} km)
              </span>
            </div>
          )}

          <div className="relative overflow-x-auto">
            <svg
              viewBox="0 0 640 225"
              className="w-full min-w-[460px] h-56"
              role="img"
              aria-label="Fleet analytics bar chart"
            >
              <defs>
                <linearGradient id="distBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0EA5E9" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = 185 - ratio * 155;
                const val =
                  chartMode === 'costs' ? Math.round(maxCost * ratio) : Math.round(maxDist * ratio);
                return (
                  <g key={ratio}>
                    <line x1="52" y1={y} x2="625" y2={y} stroke="#E2E8F0" strokeWidth="1" />
                    <text
                      x="44"
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px]"
                      style={{ fontFamily: 'JetBrains Mono, monospace' }}
                    >
                      {chartMode === 'costs' ? `₹${val.toLocaleString('en-IN')}` : `${val}k`}
                    </text>
                  </g>
                );
              })}

              {vehicleCostSeries.map((item, idx) => {
                const slotW = 556 / Math.max(1, vehicleCostSeries.length);
                const xCenter = 60 + idx * slotW + slotW / 2;
                const barWidth = Math.min(34, slotW * 0.52);
                const isHovered = hoveredIdx === idx;

                if (chartMode === 'costs') {
                  const fuelH = (item.fuel / maxCost) * 155;
                  const maintH = (item.maintenance / maxCost) * 155;
                  return (
                    <g
                      key={item.vehicleNumber}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      onClick={() => onInspectVehicle(item.vehicle)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={xCenter - barWidth / 2}
                        y={185 - fuelH}
                        width={barWidth}
                        height={Math.max(4, fuelH)}
                        rx="4"
                        fill={isHovered ? '#0284C7' : '#0EA5E9'}
                      />
                      {maintH > 0 && (
                        <rect
                          x={xCenter - barWidth / 2}
                          y={185 - fuelH - maintH}
                          width={barWidth}
                          height={maintH}
                          rx="4"
                          fill={isHovered ? '#D97706' : '#F59E0B'}
                        />
                      )}
                      <text
                        x={xCenter}
                        y="206"
                        textAnchor="middle"
                        className="fill-slate-600 text-[10px] font-medium"
                        style={{ fontFamily: 'JetBrains Mono, monospace' }}
                      >
                        {item.vehicleNumber}
                      </text>
                    </g>
                  );
                }

                const distH = (item.distance / maxDist) * 155;
                return (
                  <g
                    key={item.vehicleNumber}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onClick={() => onInspectVehicle(item.vehicle)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={xCenter - barWidth / 2}
                      y={185 - distH}
                      width={barWidth}
                      height={Math.max(4, distH)}
                      rx="4"
                      fill="url(#distBarGrad)"
                      opacity={isHovered ? 1 : 0.88}
                    />
                    <text
                      x={xCenter}
                      y="206"
                      textAnchor="middle"
                      className="fill-slate-600 text-[10px] font-medium"
                      style={{ fontFamily: 'JetBrains Mono, monospace' }}
                    >
                      {item.vehicleNumber}
                    </text>
                  </g>
                );
              })}
            </svg>

            {hoveredIdx !== null && vehicleCostSeries[hoveredIdx] && (
              <div className="mt-2 px-4 py-2.5 bg-gradient-to-r from-[#081426] to-[#13294B] text-white rounded-xl text-xs flex flex-wrap items-center justify-between gap-3">
                <span className="font-semibold">
                  {vehicleCostSeries[hoveredIdx].vehicleNumber} ·{' '}
                  {vehicleCostSeries[hoveredIdx].model}
                </span>
                <span className="font-mono-tabular text-sky-200">
                  {chartMode === 'costs'
                    ? `Fuel: ${formatINR(vehicleCostSeries[hoveredIdx].fuel)} · Maintenance: ${formatINR(vehicleCostSeries[hoveredIdx].maintenance)} · Total: ${formatINR(vehicleCostSeries[hoveredIdx].total)}`
                    : `Logged Distance: ${vehicleCostSeries[hoveredIdx].distance.toFixed(1)} km · Odometer: ${vehicleCostSeries[hoveredIdx].vehicle.odometerKm.toLocaleString()} km`}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Fleet Utilization Split + Chromatic Powertrain Spectrum */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-[#081426]">
              Utilization &amp; Powertrain Mix
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Live fleet availability and fuel distribution
            </p>
          </div>

          <div className="flex items-center justify-center my-4">
            <div className="relative w-36 h-36">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                <circle cx="70" cy="70" r="52" fill="none" stroke="#F1F5F9" strokeWidth="16" />
                {statusBreakdown.map((seg) => {
                  const dash = (seg.pct / 100) * circumference;
                  const offset = cumulativeOffset;
                  cumulativeOffset += dash;
                  if (seg.count === 0) return null;
                  return (
                    <circle
                      key={seg.label}
                      cx="70"
                      cy="70"
                      r="52"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="16"
                      strokeDasharray={`${dash} ${circumference - dash}`}
                      strokeDashoffset={-offset}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono-tabular text-2xl font-bold text-[#081426]">
                  {stats.total}
                </span>
                <span className="text-[11px] text-slate-500">Total Units</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-3">
            {statusBreakdown.map((seg) => (
              <div key={seg.label} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-700 font-medium">
                  <span
                    className="w-2.5 h-2.5 rounded-[2px]"
                    style={{ backgroundColor: seg.color }}
                  />
                  {seg.label}
                </span>
                <span className="font-mono-tabular text-slate-900 font-semibold">
                  {seg.count} ({Math.round(seg.pct)}%)
                </span>
              </div>
            ))}
          </div>

          {/* Powertrain Spectrum Bar */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="h-2.5 rounded-full overflow-hidden flex gap-0.5 bg-slate-100">
              {powertrainMix.map((p) => (
                <div
                  key={p.fuel}
                  style={{ width: `${p.pct}%`, backgroundColor: p.color }}
                  title={`${p.fuel}: ${p.count}`}
                />
              ))}
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
              {powertrainMix.map((p) => (
                <span key={p.fuel} className="inline-flex items-center gap-1.5 font-mono-tabular">
                  <span
                    className="w-2 h-2 rounded-[2px]"
                    style={{ backgroundColor: p.color }}
                  />
                  <strong className="text-[#081426]">{p.count}</strong> {p.fuel}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Split: Recent Activities & Compliance Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-[#081426]">
              Recent Fleet Activity
            </h3>
            <Route className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="divide-y divide-slate-100">
            {activities.slice(0, 5).map((act) => (
              <div key={act.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className={`font-semibold ${ACTIVITY_ACCENTS[act.category]}`}>
                    {act.category}
                  </span>
                  <span className="font-mono-tabular">{act.timestamp}</span>
                </div>
                <p className="mt-1 text-sm text-slate-700 leading-snug">{act.message}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-[#081426]">
              Compliance &amp; Service Alerts
            </h3>
            <span className="font-mono-tabular text-xs font-semibold text-amber-700">
              {alerts.length} active
            </span>
          </div>

          {alerts.length === 0 ? (
            <p className="text-sm text-slate-500">
              All vehicle documents, licenses, and service schedules are up to date.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {alerts.slice(0, 5).map((alert) => (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => onNavigate(alert.targetNav)}
                  className={`w-full py-3 px-3 mb-2 last:mb-0 text-left rounded-xl border autotrack-transition cursor-pointer ${
                    alert.severity === 'critical'
                      ? 'bg-red-50/60 border-red-200/70 hover:bg-red-50'
                      : 'bg-amber-50/60 border-amber-200/70 hover:bg-amber-50'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <AlertTriangle
                      className={`w-3.5 h-3.5 shrink-0 ${
                        alert.severity === 'critical' ? 'text-red-600' : 'text-amber-600'
                      }`}
                    />
                    <span
                      className={alert.severity === 'critical' ? 'text-red-800' : 'text-amber-800'}
                    >
                      {alert.title}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 pl-5">{alert.detail}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
