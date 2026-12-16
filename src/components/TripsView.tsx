import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Plus, Route, Trash2, X } from 'lucide-react';
import { Driver, Trip, TripStatus, Vehicle } from '../types/fleet';
import { StatusText } from './StatusText';

interface TripsViewProps {
  trips: Trip[];
  vehicles: Vehicle[];
  drivers: Driver[];
  onCreateTrip: (t: Omit<Trip, 'id'>) => { ok: boolean; error?: string };
  onUpdateStatus: (tripId: number, status: TripStatus) => { ok: boolean; error?: string };
  onDeleteTrip: (tripId: number) => void;
  onToast: (type: 'success' | 'error', msg: string) => void;
}

export const TripsView: React.FC<TripsViewProps> = ({
  trips,
  vehicles,
  drivers,
  onCreateTrip,
  onUpdateStatus,
  onDeleteTrip,
  onToast,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const availableVehicles = useMemo(
    () => vehicles.filter((v) => v.vehicleStatus === 'Available'),
    [vehicles]
  );

  const [vehicleId, setVehicleId] = useState<number>(availableVehicles[0]?.id ?? 0);
  const [driverId, setDriverId] = useState<number>(drivers[0]?.id ?? 0);
  const [startLocation, setStartLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [tripDate, setTripDate] = useState('2026-12-16');
  const [distanceKm, setDistanceKm] = useState<string>('45');
  const [tripStatus, setTripStatus] = useState<TripStatus>('Ongoing');
  const [notes, setNotes] = useState('');

  const openModal = () => {
    setVehicleId(availableVehicles[0]?.id ?? 0);
    setDriverId(drivers[0]?.id ?? 0);
    setStartLocation('');
    setDestination('');
    setDistanceKm('45');
    setTripStatus('Ongoing');
    setNotes('');
    setFormError(null);
    setModalOpen(true);
  };

  const filteredTrips = useMemo(() => {
    if (statusFilter === 'All') return trips;
    return trips.filter((t) => t.tripStatus === statusFilter);
  }, [trips, statusFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dist = parseFloat(distanceKm);
    if (!vehicleId) {
      setFormError('No available vehicle selected. Only Available vehicles can be dispatched.');
      return;
    }
    if (!driverId || !startLocation.trim() || !destination.trim() || !tripDate) {
      setFormError('Driver, starting location, destination, and date are required.');
      return;
    }
    if (Number.isNaN(dist) || dist <= 0) {
      setFormError('Distance must be greater than zero.');
      return;
    }

    const res = onCreateTrip({
      vehicleId,
      driverId,
      startLocation: startLocation.trim(),
      destination: destination.trim(),
      tripDate,
      distanceKm: dist,
      tripStatus,
      notes: notes.trim(),
    });

    if (!res.ok) {
      setFormError(res.error ?? 'Trip assignment rejected.');
      return;
    }
    setModalOpen(false);
    onToast('success', 'Trip assigned and fleet availability updated automatically.');
  };

  const handleTransition = (tripId: number, next: TripStatus) => {
    const res = onUpdateStatus(tripId, next);
    if (!res.ok) {
      onToast('error', res.error ?? 'Could not update trip status.');
    } else {
      onToast('success', `Trip status updated to ${next}.`);
    }
  };

  return (
    <div className="space-y-6 animate-panel-in">
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto">
          {['All', 'Pending', 'Ongoing', 'Completed'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer autotrack-transition ${
                statusFilter === tab
                  ? 'bg-[#081426] text-white'
                  : 'text-slate-600 hover:text-[#081426]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs text-slate-600 whitespace-nowrap">
            <strong className="font-mono-tabular text-emerald-700">{availableVehicles.length}</strong>{' '}
            vehicles available
          </span>
          <button
            type="button"
            onClick={openModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] hover:from-[#1D4ED8] hover:to-[#0284C7] text-white text-sm font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Assign Trip</span>
          </button>
        </div>
      </div>

      {filteredTrips.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Route className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="font-display text-base font-semibold text-[#081426]">
            No trips in this status
          </h3>
          <p className="text-sm text-slate-500 mt-1">Assign a new trip using an available vehicle.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredTrips.map((t) => {
            const vehicle = vehicles.find((v) => v.id === t.vehicleId);
            const driver = drivers.find((d) => d.id === t.driverId);
            const lineGradient =
              t.tripStatus === 'Completed'
                ? 'from-emerald-500 to-teal-500'
                : t.tripStatus === 'Ongoing'
                  ? 'from-[#2563EB] to-[#0EA5E9]'
                  : 'from-amber-400 to-orange-500';
            const fillWidth =
              t.tripStatus === 'Completed' ? '100%' : t.tripStatus === 'Ongoing' ? '60%' : '20%';

            return (
              <div
                key={t.id}
                className="bg-white border border-slate-200/90 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[#0EA5E9] autotrack-transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono-tabular font-bold text-[#081426] bg-blue-50 text-[#2563EB] px-2 py-0.5 rounded-md">
                        {vehicle?.vehicleNumber ?? `#${t.vehicleId}`}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="font-medium text-slate-700">
                        {driver?.driverName ?? `Driver #${t.driverId}`}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 font-mono-tabular mt-1">
                      {t.tripDate} · {t.distanceKm.toFixed(1)} km
                    </div>
                  </div>
                  <StatusText status={t.tripStatus} />
                </div>

                {/* Visual Route Progression Track */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#081426] gap-2">
                    <span className="truncate">{t.startLocation}</span>
                    <span className="truncate text-right">{t.destination}</span>
                  </div>
                  <div className="mt-2.5 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${lineGradient} rounded-full autotrack-transition`}
                      style={{ width: fillWidth }}
                    />
                  </div>
                  {t.notes && <div className="mt-2 text-xs text-slate-500">{t.notes}</div>}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    {t.tripStatus === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => handleTransition(t.id, 'Ongoing')}
                        className="px-3 py-1.5 text-xs font-semibold bg-sky-50 text-sky-700 hover:bg-sky-100 rounded-lg cursor-pointer"
                      >
                        Start Trip
                      </button>
                    )}
                    {t.tripStatus !== 'Completed' && (
                      <button
                        type="button"
                        onClick={() => handleTransition(t.id, 'Completed')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Completed</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onDeleteTrip(t.id);
                      onToast('success', 'Trip record deleted.');
                    }}
                    aria-label="Delete trip"
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 animate-panel-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="font-display text-lg font-bold text-[#081426]">
                Assign Vehicle Trip
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {availableVehicles.length === 0 && (
              <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
                All fleet vehicles are currently In Use or Under Maintenance. Complete an active trip
                or maintenance task to free up a vehicle.
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Available Vehicle *
                </label>
                <select
                  value={vehicleId}
                  onChange={(e) => setVehicleId(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value={0}>Select Available Vehicle</option>
                  {availableVehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.vehicleNumber} · {v.brand} {v.model} ({v.fuelType})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Driver *</label>
                <select
                  value={driverId}
                  onChange={(e) => setDriverId(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.driverName} ({d.driverStatus})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Start Location *
                  </label>
                  <input
                    type="text"
                    value={startLocation}
                    onChange={(e) => setStartLocation(e.target.value)}
                    placeholder="Central Fleet Depot"
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Destination *
                  </label>
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="East Logistics Hub"
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Date *</label>
                  <input
                    type="date"
                    value={tripDate}
                    onChange={(e) => setTripDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Distance (km) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Initial Status
                  </label>
                  <select
                    value={tripStatus}
                    onChange={(e) => setTripStatus(e.target.value as TripStatus)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Ongoing">Ongoing (Dispatch Now)</option>
                    <option value="Pending">Pending (Scheduled)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Trip Notes</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Cargo or route details"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={availableVehicles.length === 0}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 rounded-lg cursor-pointer"
                >
                  Assign Trip
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
