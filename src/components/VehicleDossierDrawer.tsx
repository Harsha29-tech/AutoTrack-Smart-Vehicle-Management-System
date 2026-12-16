import React, { useState } from 'react';
import {
  Calendar,
  CarFront,
  Fuel,
  Gauge,
  MapPin,
  Route,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react';
import { VEHICLE_TYPE_IMAGES } from '../data/seedData';
import { formatINR } from '../utils/currency';
import {
  Driver,
  FuelRecord,
  MaintenanceRecord,
  Trip,
  Vehicle,
  VehicleStatus,
} from '../types/fleet';
import { StatusText } from './StatusText';

interface VehicleDossierDrawerProps {
  vehicle: Vehicle | null;
  drivers: Driver[];
  trips: Trip[];
  maintenance: MaintenanceRecord[];
  fuelRecords: FuelRecord[];
  referenceToday: string;
  onClose: () => void;
  onStatusChange: (vehicle: Vehicle, status: VehicleStatus) => void;
}

export const VehicleDossierDrawer: React.FC<VehicleDossierDrawerProps> = ({
  vehicle,
  drivers,
  trips,
  maintenance,
  fuelRecords,
  referenceToday,
  onClose,
  onStatusChange,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'trips' | 'maintenance' | 'fuel'>(
    'overview'
  );
  const [imgFailed, setImgFailed] = useState(false);

  if (!vehicle) return null;

  const assignedDriver = drivers.find((d) => d.assignedVehicleId === vehicle.id);
  const vehicleTrips = trips.filter((t) => t.vehicleId === vehicle.id);
  const vehicleMaint = maintenance.filter((m) => m.vehicleId === vehicle.id);
  const vehicleFuel = fuelRecords.filter((f) => f.vehicleId === vehicle.id);

  const totalFuelSpend = vehicleFuel.reduce((s, f) => s + f.totalPrice, 0);
  const totalMaintSpend = vehicleMaint.reduce((s, m) => s + m.expense, 0);
  const totalTripDistance = vehicleTrips.reduce((s, t) => s + t.distanceKm, 0);

  const imgSrc = VEHICLE_TYPE_IMAGES[vehicle.vehicleType];

  const getDateTone = (dateStr: string) => {
    const diff =
      (new Date(dateStr).getTime() - new Date(referenceToday).getTime()) / (1000 * 60 * 60 * 24);
    if (diff < 0) return { label: 'Expired', cls: 'text-red-700' };
    if (diff <= 30) return { label: `Due in ${Math.round(diff)}d`, cls: 'text-amber-700' };
    return { label: 'Valid', cls: 'text-emerald-700' };
  };

  const insTone = getDateTone(vehicle.insuranceExpiry);
  const regTone = getDateTone(vehicle.registrationExpiry);
  const svcTone = getDateTone(vehicle.nextServiceDate);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60">
      <div className="w-full max-w-xl bg-white h-full overflow-y-auto border-l border-slate-200 flex flex-col animate-panel-in">
        {/* Header Image & Vehicle Identity */}
        <div className="relative h-56 bg-[#0A1628] shrink-0 overflow-hidden">
          {!imgFailed && imgSrc ? (
            <img
              src={imgSrc}
              alt={`${vehicle.brand} ${vehicle.model}`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover opacity-90"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white/60">
              <CarFront className="w-12 h-12" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A1628] via-[#0A1628]/40 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close vehicle dossier"
            className="absolute top-4 right-4 p-2 bg-[#0A1628]/80 hover:bg-[#0A1628] text-white rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-4">
            <div>
              <div className="font-mono-tabular text-xs font-semibold text-blue-300 tracking-wide">
                {vehicle.vehicleNumber} · {vehicle.vehicleType}
              </div>
              <h2 className="font-display text-xl font-bold text-white mt-0.5">
                {vehicle.brand} {vehicle.model}
              </h2>
            </div>
            <div className="bg-white/95 px-3 py-1.5 rounded-lg">
              <StatusText status={vehicle.vehicleStatus} />
            </div>
          </div>
        </div>

        {/* Sub-navigation tabs */}
        <div className="px-6 pt-4 border-b border-slate-200 flex items-center gap-1 overflow-x-auto shrink-0">
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'trips', label: `Trips (${vehicleTrips.length})` },
              { id: 'maintenance', label: `Service (${vehicleMaint.length})` },
              { id: 'fuel', label: `Fuel (${vehicleFuel.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap cursor-pointer autotrack-transition ${
                activeTab === tab.id
                  ? 'border-[#2563EB] text-[#2563EB]'
                  : 'border-transparent text-slate-500 hover:text-[#0A1628]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Drawer Content */}
        <div className="p-6 flex-1 space-y-6">
          {activeTab === 'overview' && (
            <>
              {/* Quick Status Switcher */}
              <div>
                <div className="text-xs font-semibold text-slate-500 mb-2">
                  Update Operational Status
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['Available', 'In Use', 'Maintenance'] as VehicleStatus[]).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => onStatusChange(vehicle, status)}
                      className={`py-2 px-3 rounded-lg border text-xs font-semibold cursor-pointer autotrack-transition ${
                        vehicle.vehicleStatus === status
                          ? 'bg-[#0A1628] text-white border-[#0A1628]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Gauge className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Odometer</span>
                  </div>
                  <div className="mt-1.5 font-mono-tabular text-sm font-bold text-[#0A1628]">
                    {vehicle.odometerKm.toLocaleString()} km
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Fuel className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Fuel Spend</span>
                  </div>
                  <div className="mt-1.5 font-mono-tabular text-sm font-bold text-[#0A1628]">
                    {formatINR(totalFuelSpend)}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Wrench className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Service Spend</span>
                  </div>
                  <div className="mt-1.5 font-mono-tabular text-sm font-bold text-[#0A1628]">
                    {formatINR(totalMaintSpend)}
                  </div>
                </div>
              </div>

              {/* Compliance & Schedule */}
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                <div className="px-4 py-3 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-600 font-medium">
                    <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
                    Insurance Expiry
                  </span>
                  <span className="font-mono-tabular text-slate-900">
                    {vehicle.insuranceExpiry}{' '}
                    <span className={`ml-1.5 font-semibold ${insTone.cls}`}>({insTone.label})</span>
                  </span>
                </div>

                <div className="px-4 py-3 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-600 font-medium">
                    <Calendar className="w-4 h-4 text-[#2563EB]" />
                    Registration Expiry
                  </span>
                  <span className="font-mono-tabular text-slate-900">
                    {vehicle.registrationExpiry}{' '}
                    <span className={`ml-1.5 font-semibold ${regTone.cls}`}>({regTone.label})</span>
                  </span>
                </div>

                <div className="px-4 py-3 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-600 font-medium">
                    <Wrench className="w-4 h-4 text-[#2563EB]" />
                    Next Service Due
                  </span>
                  <span className="font-mono-tabular text-slate-900">
                    {vehicle.nextServiceDate}{' '}
                    <span className={`ml-1.5 font-semibold ${svcTone.cls}`}>({svcTone.label})</span>
                  </span>
                </div>
              </div>

              {/* Assigned Driver & Sample Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl border border-slate-200">
                  <div className="text-xs font-medium text-slate-500">Assigned Driver</div>
                  <div className="mt-1 text-sm font-semibold text-[#0A1628]">
                    {assignedDriver ? assignedDriver.driverName : 'Unassigned'}
                  </div>
                  <div className="text-xs text-slate-500 font-mono-tabular mt-0.5">
                    {assignedDriver ? assignedDriver.licenseNumber : 'Pool Dispatch'}
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Sample Location Record</span>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[#0A1628]">
                    {vehicle.sampleLocation}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Static depot/route label (non-GPS)
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0A1628] text-white flex items-center justify-between">
                <div>
                  <div className="text-xs text-blue-300">Cumulative Logged Distance</div>
                  <div className="font-mono-tabular text-lg font-bold mt-0.5">
                    {totalTripDistance.toFixed(1)} km across {vehicleTrips.length} trips
                  </div>
                </div>
                <Route className="w-6 h-6 text-blue-400" />
              </div>
            </>
          )}

          {activeTab === 'trips' && (
            <div className="space-y-3">
              {vehicleTrips.length === 0 ? (
                <p className="text-sm text-slate-500">No trips recorded for this vehicle.</p>
              ) : (
                vehicleTrips.map((t) => {
                  const d = drivers.find((dr) => dr.id === t.driverId);
                  return (
                    <div key={t.id} className="p-4 rounded-xl border border-slate-200 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#0A1628]">
                          {t.startLocation} &rarr; {t.destination}
                        </span>
                        <StatusText status={t.tripStatus} />
                      </div>
                      <div className="text-xs text-slate-500 font-mono-tabular">
                        {t.tripDate} · {t.distanceKm.toFixed(1)} km · {d?.driverName ?? 'Driver'}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'maintenance' && (
            <div className="space-y-3">
              {vehicleMaint.length === 0 ? (
                <p className="text-sm text-slate-500">No maintenance logs for this vehicle.</p>
              ) : (
                vehicleMaint.map((m) => (
                  <div key={m.id} className="p-4 rounded-xl border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#0A1628]">
                        {m.maintenanceType}
                      </span>
                      <span className="font-mono-tabular text-sm font-bold text-[#0A1628]">
                        {formatINR(m.expense)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-mono-tabular">
                        Serviced {m.serviceDate} · Next {m.nextServiceDate}
                      </span>
                      <StatusText status={m.serviceStatus} />
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'fuel' && (
            <div className="space-y-3">
              {vehicleFuel.length === 0 ? (
                <p className="text-sm text-slate-500">No fuel records logged for this vehicle.</p>
              ) : (
                vehicleFuel.map((f) => (
                  <div key={f.id} className="p-4 rounded-xl border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#0A1628]">
                        {f.stationName}
                      </span>
                      <span className="font-mono-tabular text-sm font-bold text-[#2563EB]">
                        {formatINR(f.totalPrice)}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 font-mono-tabular">
                      {f.fuelDate} · {f.quantity} {f.fuelType === 'Electric' ? 'kWh' : 'L'} @{' '}
                      {formatINR(f.unitPrice)}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
