import React, { useMemo, useState } from 'react';
import { AlertCircle, Fuel, Plus, Trash2, X } from 'lucide-react';
import { formatINR } from '../utils/currency';
import { FuelRecord, FuelType, Vehicle } from '../types/fleet';

interface FuelViewProps {
  fuelRecords: FuelRecord[];
  vehicles: Vehicle[];
  onAdd: (f: Omit<FuelRecord, 'id' | 'totalPrice'>) => void;
  onDelete: (id: number) => void;
  onToast: (type: 'success' | 'error', msg: string) => void;
}

const FUEL_BAR_GRADIENTS: Record<FuelType, string> = {
  Electric: 'from-[#0EA5E9] to-[#0284C7]',
  Hybrid: 'from-[#10B981] to-[#0D9488]',
  Diesel: 'from-[#F59E0B] to-[#D97706]',
  Petrol: 'from-[#6366F1] to-[#2563EB]',
};

const FUEL_TEXT_ACCENTS: Record<FuelType, string> = {
  Electric: 'text-sky-700',
  Hybrid: 'text-emerald-700',
  Diesel: 'text-amber-700',
  Petrol: 'text-indigo-700',
};

export const FuelView: React.FC<FuelViewProps> = ({
  fuelRecords,
  vehicles,
  onAdd,
  onDelete,
  onToast,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [vehicleId, setVehicleId] = useState<number>(vehicles[0]?.id ?? 0);
  const [fuelType, setFuelType] = useState<FuelType>('Diesel');
  const [quantity, setQuantity] = useState('45');
  const [unitPrice, setUnitPrice] = useState('92.40');
  const [fuelDate, setFuelDate] = useState('2026-12-16');
  const [stationName, setStationName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [vehicleFilter, setVehicleFilter] = useState<string>('All');

  const totalExpense = useMemo(
    () => fuelRecords.reduce((sum, r) => sum + r.totalPrice, 0),
    [fuelRecords]
  );

  const totalUnits = useMemo(
    () => fuelRecords.reduce((sum, r) => sum + r.quantity, 0),
    [fuelRecords]
  );

  const vehicleSummary = useMemo(() => {
    return vehicles
      .map((v) => {
        const recs = fuelRecords.filter((f) => f.vehicleId === v.id);
        const total = recs.reduce((s, r) => s + r.totalPrice, 0);
        const qty = recs.reduce((s, r) => s + r.quantity, 0);
        return {
          vehicle: v,
          fills: recs.length,
          quantity: Math.round(qty * 100) / 100,
          total: Math.round(total * 100) / 100,
        };
      })
      .sort((a, b) => b.total - a.total);
  }, [vehicles, fuelRecords]);

  const filteredRecords = useMemo(() => {
    if (vehicleFilter === 'All') return fuelRecords;
    return fuelRecords.filter((r) => String(r.vehicleId) === vehicleFilter);
  }, [fuelRecords, vehicleFilter]);

  const openModal = () => {
    const first = vehicles[0];
    setVehicleId(first?.id ?? 0);
    setFuelType(first?.fuelType ?? 'Diesel');
    setQuantity('45');
    setUnitPrice(first?.fuelType === 'Electric' ? '14.50' : '92.40');
    setFuelDate('2026-12-16');
    setStationName('');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(quantity);
    const price = parseFloat(unitPrice);
    if (!vehicleId || !fuelDate) {
      setFormError('Vehicle and purchase date are required.');
      return;
    }
    if (Number.isNaN(qty) || qty <= 0 || Number.isNaN(price) || price < 0) {
      setFormError('Quantity must be greater than zero and unit price cannot be negative.');
      return;
    }
    onAdd({
      vehicleId,
      fuelType,
      quantity: qty,
      unitPrice: price,
      fuelDate,
      stationName: stationName.trim() || 'Fleet Fuel Partner',
    });
    setModalOpen(false);
    onToast('success', 'Fuel purchase recorded.');
  };

  const maxVehicleFuel = Math.max(50, ...vehicleSummary.map((s) => s.total));

  return (
    <div className="space-y-6 animate-panel-in">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-[#081426] to-[#13294B] text-white rounded-2xl p-5">
          <div className="text-xs font-medium text-sky-300">Total Fuel &amp; Charging Spend</div>
          <div className="mt-2 font-mono-tabular text-3xl font-bold text-white">
            {formatINR(totalExpense)}
          </div>
          <div className="mt-1 text-xs text-slate-300">Across {fuelRecords.length} purchases</div>
        </div>

        <div className="bg-gradient-to-br from-white to-teal-50/70 border border-teal-200/80 rounded-2xl p-5">
          <div className="text-xs font-semibold text-slate-600">Total Energy / Volume</div>
          <div className="mt-2 font-mono-tabular text-3xl font-bold text-teal-800">
            {totalUnits.toFixed(1)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Combined Liters &amp; kWh</div>
        </div>

        <div className="bg-gradient-to-br from-white to-sky-50/80 border border-sky-200/80 rounded-2xl p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-slate-600">Average Cost / Fill</div>
            <div className="mt-2 font-mono-tabular text-3xl font-bold text-[#081426]">
              {fuelRecords.length > 0
                ? formatINR(totalExpense / fuelRecords.length)
                : formatINR(0)}
            </div>
          </div>
          <button
            type="button"
            onClick={openModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#0D9488] to-[#0284C7] hover:from-[#0F766E] hover:to-[#0369A1] text-white text-sm font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Record Fuel</span>
          </button>
        </div>
      </div>

      {/* Vehicle-wise Fuel Expense Breakdown */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-base font-bold text-[#081426]">
            Vehicle-Wise Fuel &amp; Energy Spend
          </h2>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0EA5E9]" /> Electric
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-[#10B981]" /> Hybrid
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-[#F59E0B]" /> Diesel
            </span>
          </div>
        </div>
        <div className="space-y-3">
          {vehicleSummary.map((row) => (
            <div key={row.vehicle.id} className="grid grid-cols-12 items-center gap-3 text-xs">
              <div className="col-span-4 sm:col-span-3 font-medium text-[#081426] truncate">
                <span className="font-mono-tabular font-semibold">{row.vehicle.vehicleNumber}</span>{' '}
                <span className="text-slate-500 hidden sm:inline">· {row.vehicle.model}</span>
              </div>
              <div className="col-span-5 sm:col-span-7 bg-slate-100 h-3 rounded-full overflow-hidden">
                <div
                  className={`bg-gradient-to-r ${FUEL_BAR_GRADIENTS[row.vehicle.fuelType]} h-full rounded-full autotrack-transition`}
                  style={{ width: `${Math.min(100, (row.total / maxVehicleFuel) * 100)}%` }}
                />
              </div>
              <div className="col-span-3 sm:col-span-2 text-right font-mono-tabular font-semibold text-[#081426]">
                {formatINR(row.total)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Fuel History Table */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-[#081426]">
            Fuel Purchase History
          </h2>
          <select
            value={vehicleFilter}
            onChange={(e) => setVehicleFilter(e.target.value)}
            aria-label="Filter fuel history by vehicle"
            className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-700"
          >
            <option value="All">All Vehicles</option>
            {vehicles.map((v) => (
              <option key={v.id} value={String(v.id)}>
                {v.vehicleNumber} · {v.model}
              </option>
            ))}
          </select>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="p-12 text-center">
            <Fuel className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">No fuel purchases recorded for this selection.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-4">Vehicle</th>
                  <th className="py-3 px-4">Fuel Type</th>
                  <th className="py-3 px-4 text-right">Quantity</th>
                  <th className="py-3 px-4 text-right">Unit Price</th>
                  <th className="py-3 px-4 text-right">Total Expense</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Station</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((f) => {
                  const vehicle = vehicles.find((v) => v.id === f.vehicleId);
                  return (
                    <tr key={f.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-mono-tabular font-semibold text-[#081426]">
                        {vehicle?.vehicleNumber ?? `#${f.vehicleId}`}
                      </td>
                      <td className={`py-3.5 px-4 text-xs font-semibold ${FUEL_TEXT_ACCENTS[f.fuelType]}`}>
                        {f.fuelType}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-slate-700">
                        {f.quantity.toFixed(2)} {f.fuelType === 'Electric' ? 'kWh' : 'L'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-slate-600">
                        {formatINR(f.unitPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold text-[#081426]">
                        {formatINR(f.totalPrice)}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-700">
                        {f.fuelDate}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">{f.stationName}</td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            onDelete(f.id);
                            onToast('success', 'Fuel record removed.');
                          }}
                          aria-label="Delete fuel entry"
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Fuel Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 animate-panel-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="font-display text-lg font-bold text-[#081426]">Record Fuel Purchase</h2>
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

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Vehicle *</label>
                <select
                  value={vehicleId}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    setVehicleId(id);
                    const found = vehicles.find((v) => v.id === id);
                    if (found) setFuelType(found.fuelType);
                  }}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.vehicleNumber} · {v.brand} {v.model}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Fuel Type</label>
                  <select
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value as FuelType)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Date *</label>
                  <input
                    type="date"
                    value={fuelDate}
                    onChange={(e) => setFuelDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Quantity (L / kWh) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Unit Price (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="p-3 bg-sky-50 border border-sky-200 rounded-lg flex items-center justify-between text-xs">
                <span className="text-slate-700 font-medium">Calculated Total Cost</span>
                <span className="font-mono-tabular text-sm font-bold text-[#081426]">
                  {formatINR((parseFloat(quantity) || 0) * (parseFloat(unitPrice) || 0))}
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Station Name
                </label>
                <input
                  type="text"
                  value={stationName}
                  onChange={(e) => setStationName(e.target.value)}
                  placeholder="Metro Fleet Fuel Depot"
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
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
