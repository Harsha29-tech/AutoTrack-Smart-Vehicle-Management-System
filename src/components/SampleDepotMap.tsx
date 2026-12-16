import React, { useMemo, useState } from 'react';
import { MapPin } from 'lucide-react';
import { Vehicle } from '../types/fleet';

interface SampleDepotMapProps {
  vehicles: Vehicle[];
  onInspectVehicle: (v: Vehicle) => void;
}

interface ZoneNode {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
  matchKeywords: string[];
}

const DEPOT_ZONES: ZoneNode[] = [
  {
    id: 'hq',
    label: 'HQ & EV Bay',
    x: 95,
    y: 72,
    color: '#0EA5E9',
    matchKeywords: ['hq', 'north wing', 'ev charging'],
  },
  {
    id: 'central',
    label: 'Central Depot',
    x: 245,
    y: 120,
    color: '#10B981',
    matchKeywords: ['central', 'south gate'],
  },
  {
    id: 'corridor',
    label: 'Route 9 East',
    x: 410,
    y: 66,
    color: '#2563EB',
    matchKeywords: ['route 9', 'east', 'corridor'],
  },
  {
    id: 'downtown',
    label: 'Downtown Hub',
    x: 405,
    y: 178,
    color: '#6366F1',
    matchKeywords: ['downtown', 'regional'],
  },
  {
    id: 'workshop',
    label: 'Service Bay',
    x: 125,
    y: 184,
    color: '#F59E0B',
    matchKeywords: ['workshop', 'service'],
  },
];

export const SampleDepotMap: React.FC<SampleDepotMapProps> = ({
  vehicles,
  onInspectVehicle,
}) => {
  const [selectedZoneId, setSelectedZoneId] = useState<string>('all');

  const mappedZones = useMemo(() => {
    return DEPOT_ZONES.map((zone) => {
      const assigned = vehicles.filter((v) => {
        const loc = v.sampleLocation.toLowerCase();
        return zone.matchKeywords.some((kw) => loc.includes(kw));
      });
      return { ...zone, vehicles: assigned };
    });
  }, [vehicles]);

  const unmappedVehicles = useMemo(() => {
    const mappedIds = new Set(mappedZones.flatMap((z) => z.vehicles.map((v) => v.id)));
    return vehicles.filter((v) => !mappedIds.has(v.id));
  }, [vehicles, mappedZones]);

  const visibleVehicles = useMemo(() => {
    if (selectedZoneId === 'all') return vehicles.slice(0, 5);
    const zone = mappedZones.find((z) => z.id === selectedZoneId);
    return zone ? zone.vehicles : [];
  }, [selectedZoneId, vehicles, mappedZones]);

  return (
    <div className="bg-gradient-to-br from-[#081426] via-[#0D213F] to-[#0A1628] text-white border border-slate-800 rounded-2xl p-5 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-sky-400" />
              <span>Sample Depot &amp; Route Zones</span>
            </h3>
            <p className="text-[11px] text-sky-200/75 mt-0.5">
              Static sample location map (non-GPS) · Click a zone or vehicle
            </p>
          </div>
          {selectedZoneId !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedZoneId('all')}
              className="text-xs font-medium text-sky-300 hover:text-white cursor-pointer"
            >
              Show All
            </button>
          )}
        </div>

        {/* Interactive Schematic SVG */}
        <div className="mt-3 rounded-xl bg-[#07101F]/90 border border-sky-400/15 navy-blueprint-grid p-2 overflow-hidden">
          <svg
            viewBox="0 0 500 235"
            className="w-full h-44"
            role="img"
            aria-label="Sample fleet depot and route zone schematic"
          >
            {/* Corridor connector paths */}
            <path
              d="M95 72 L245 120 L410 66 M245 120 L405 178 M245 120 L125 184 M95 72 L125 184"
              stroke="rgba(56, 189, 248, 0.28)"
              strokeWidth="2"
              strokeDasharray="5 5"
              fill="none"
            />

            {mappedZones.map((zone) => {
              const isSelected = selectedZoneId === zone.id;
              return (
                <g
                  key={zone.id}
                  onClick={() =>
                    setSelectedZoneId((prev) => (prev === zone.id ? 'all' : zone.id))
                  }
                  className="cursor-pointer"
                >
                  <circle
                    cx={zone.x}
                    cy={zone.y}
                    r={isSelected ? 24 : 20}
                    fill={zone.color}
                    fillOpacity={isSelected ? 0.35 : 0.18}
                    stroke={zone.color}
                    strokeWidth={isSelected ? 2.5 : 1.5}
                  />
                  <circle cx={zone.x} cy={zone.y} r="6" fill={zone.color} />
                  <text
                    x={zone.x}
                    y={zone.y + 34}
                    textAnchor="middle"
                    className="fill-slate-200 text-[10px] font-medium"
                  >
                    {zone.label} ({zone.vehicles.length})
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Vehicle List for Selected Zone */}
      <div className="mt-4 space-y-2">
        {visibleVehicles.length === 0 ? (
          <div className="text-xs text-slate-400 py-2">
            No vehicles currently assigned to this zone.
          </div>
        ) : (
          visibleVehicles.map((v) => {
            const dotColor =
              v.vehicleStatus === 'Available'
                ? 'bg-emerald-400'
                : v.vehicleStatus === 'In Use'
                  ? 'bg-sky-400'
                  : 'bg-amber-400';
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onInspectVehicle(v)}
                className="w-full px-3 py-2 rounded-lg bg-white/6 hover:bg-white/12 border border-white/8 flex items-center justify-between gap-2 text-left autotrack-transition cursor-pointer"
              >
                <div className="min-w-0 flex items-center gap-2.5">
                  <span className={`w-2 h-2 rounded-[2px] shrink-0 ${dotColor}`} />
                  <span className="font-mono-tabular text-xs font-semibold text-white">
                    {v.vehicleNumber}
                  </span>
                  <span className="text-xs text-slate-300 truncate">{v.sampleLocation}</span>
                </div>
                <span className="text-[11px] font-medium text-sky-300 shrink-0">
                  {v.vehicleStatus}
                </span>
              </button>
            );
          })
        )}
        {selectedZoneId === 'all' && unmappedVehicles.length > 0 && (
          <div className="text-[11px] text-slate-400">
            + {unmappedVehicles.length} additional unit(s) in custom locations
          </div>
        )}
      </div>
    </div>
  );
};
