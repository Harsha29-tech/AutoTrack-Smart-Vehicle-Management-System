import React, { useMemo, useState } from 'react';
import { AlertCircle, BellRing, CheckCircle2, Plus, Trash2, Wrench, X } from 'lucide-react';
import { WORKSHOP_BAY_IMAGE } from '../data/seedData';
import { formatINR } from '../utils/currency';
import { MaintenanceRecord, MaintenanceStatus, Vehicle } from '../types/fleet';
import { StatusText } from './StatusText';

interface MaintenanceViewProps {
  maintenance: MaintenanceRecord[];
  vehicles: Vehicle[];
  referenceToday: string;
  onAdd: (m: Omit<MaintenanceRecord, 'id'>) => void;
  onUpdateStatus: (id: number, status: MaintenanceStatus) => void;
  onDelete: (id: number) => void;
  onToast: (type: 'success' | 'error', msg: string) => void;
}

export const MaintenanceView: React.FC<MaintenanceViewProps> = ({
  maintenance,
  vehicles,
  referenceToday,
  onAdd,
  onUpdateStatus,
  onDelete,
  onToast,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | MaintenanceStatus>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [vehicleId, setVehicleId] = useState<number>(vehicles[0]?.id ?? 0);
  const [serviceDate, setServiceDate] = useState('2026-12-16');
  const [maintenanceType, setMaintenanceType] = useState('');
  const [expense, setExpense] = useState('4500');
  const [nextServiceDate, setNextServiceDate] = useState('2027-03-16');
  const [serviceStatus, setServiceStatus] = useState<MaintenanceStatus>('In Progress');
  const [serviceNotes, setServiceNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  const underMaintenanceVehicles = useMemo(
    () => vehicles.filter((v) => v.vehicleStatus === 'Maintenance'),
    [vehicles]
  );

  const upcomingReminders = useMemo(() => {
    const todayMs = new Date(referenceToday).getTime();
    return vehicles
      .map((v) => {
        const diffDays = Math.round(
          (new Date(v.nextServiceDate).getTime() - todayMs) / (1000 * 60 * 60 * 24)
        );
        return { vehicle: v, diffDays };
      })
      .filter((item) => item.diffDays <= 21)
      .sort((a, b) => a.diffDays - b.diffDays);
  }, [vehicles, referenceToday]);

  const totalCost = useMemo(
    () => maintenance.reduce((sum, m) => sum + m.expense, 0),
    [maintenance]
  );

  const filteredMaintenance = useMemo(() => {
    if (statusFilter === 'All') return maintenance;
    return maintenance.filter((m) => m.serviceStatus === statusFilter);
  }, [maintenance, statusFilter]);

  const openModal = () => {
    setVehicleId(vehicles[0]?.id ?? 0);
    setServiceDate('2026-12-16');
    setMaintenanceType('');
    setExpense('4500');
    setNextServiceDate('2027-03-16');
    setServiceStatus('In Progress');
    setServiceNotes('');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cost = parseFloat(expense);
    if (!vehicleId || !maintenanceType.trim() || !serviceDate || !nextServiceDate) {
      setFormError('Vehicle, maintenance type, service date, and next service date are required.');
      return;
    }
    if (Number.isNaN(cost) || cost < 0) {
      setFormError('Expense must be zero or greater.');
      return;
    }

    onAdd({
      vehicleId,
      serviceDate,
      maintenanceType: maintenanceType.trim(),
      expense: Math.round(cost * 100) / 100,
      nextServiceDate,
      serviceStatus,
      serviceNotes: serviceNotes.trim(),
    });
    setModalOpen(false);
    onToast('success', 'Maintenance record logged and vehicle status updated.');
  };

  return (
    <div className="space-y-6 animate-panel-in">
      {/* Service Bay Header Banner */}
      <div className="relative rounded-2xl overflow-hidden bg-[#0A1628] border border-slate-800 text-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        {!bannerImgFailed && (
          <img
            src={WORKSHOP_BAY_IMAGE}
            alt="AutoTrack service workshop bay"
            referrerPolicy="no-referrer"
            onError={() => setBannerImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0A1628] via-[#0A1628]/90 to-[#0A1628]/60"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-xl">
          <div className="text-xs font-medium text-blue-300">Preventive Maintenance &amp; Workshop</div>
          <h2 className="font-display text-xl sm:text-2xl font-bold mt-1">
            Keep Fleet Service Intervals &amp; Workshop Repairs on Track
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
            Logging an <strong className="text-white">In Progress</strong> repair automatically marks
            the vehicle as Under Maintenance until completed.
          </p>
        </div>

        <div className="relative z-10 shrink-0">
          <button
            type="button"
            onClick={openModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer autotrack-transition"
          >
            <Plus className="w-4 h-4" />
            <span>Log Service</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Vehicles Under Maintenance</div>
          <div className="mt-2 font-mono-tabular text-3xl font-semibold text-red-700">
            {underMaintenanceVehicles.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {underMaintenanceVehicles.map((v) => v.vehicleNumber).join(', ') || 'None currently'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Upcoming Service Reminders</div>
          <div className="mt-2 font-mono-tabular text-3xl font-semibold text-amber-700">
            {upcomingReminders.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">Due within next 21 days</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Maintenance Spend</div>
          <div className="mt-2 font-mono-tabular text-3xl font-semibold text-[#0A1628]">
            {formatINR(totalCost)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Across {maintenance.length} service records</div>
        </div>
      </div>

      {/* Upcoming Service Reminders Strip */}
      {upcomingReminders.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <BellRing className="w-4 h-4 text-amber-600" />
            <h3 className="font-display text-sm font-semibold text-[#0A1628]">
              Scheduled &amp; Upcoming Service Reminders
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {upcomingReminders.map(({ vehicle, diffDays }) => (
              <div
                key={vehicle.id}
                className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-[#0A1628]">
                    <span className="font-mono-tabular">{vehicle.vehicleNumber}</span> ·{' '}
                    {vehicle.brand} {vehicle.model}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 font-mono-tabular">
                    Due {vehicle.nextServiceDate}
                  </div>
                </div>
                <span
                  className={`text-xs font-semibold whitespace-nowrap ${
                    diffDays <= 2 ? 'text-red-700' : 'text-amber-700'
                  }`}
                >
                  {diffDays < 0
                    ? `${Math.abs(diffDays)}d overdue`
                    : diffDays === 0
                      ? 'Due today'
                      : `In ${diffDays}d`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Maintenance History Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-base font-semibold text-[#0A1628]">
            Service &amp; Maintenance Ledger
          </h3>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', 'In Progress', 'Scheduled', 'Completed'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer autotrack-transition ${
                  statusFilter === tab
                    ? 'bg-white text-[#0A1628]'
                    : 'text-slate-600 hover:text-[#0A1628]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {filteredMaintenance.length === 0 ? (
          <div className="p-12 text-center">
            <Wrench className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">No maintenance logs match this status.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-4">Vehicle</th>
                  <th className="py-3 px-4">Service Date</th>
                  <th className="py-3 px-4">Maintenance Type</th>
                  <th className="py-3 px-4 text-right">Expense</th>
                  <th className="py-3 px-4">Next Reminder</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMaintenance.map((m) => {
                  const vehicle = vehicles.find((v) => v.id === m.vehicleId);
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-mono-tabular font-semibold text-[#0A1628]">
                        {vehicle?.vehicleNumber ?? `#${m.vehicleId}`}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-700">
                        {m.serviceDate}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-800">{m.maintenanceType}</div>
                        {m.serviceNotes && (
                          <div className="text-xs text-slate-500">{m.serviceNotes}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold text-[#0A1628]">
                        {formatINR(m.expense)}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-700">
                        {m.nextServiceDate}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusText status={m.serviceStatus} />
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {m.serviceStatus !== 'Completed' && (
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateStatus(m.id, 'Completed');
                                onToast(
                                  'success',
                                  'Service marked completed; vehicle restored to Available.'
                                );
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-md cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Complete</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              onDelete(m.id);
                              onToast('success', 'Maintenance record deleted.');
                            }}
                            aria-label="Delete maintenance record"
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Maintenance Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6 animate-panel-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="font-display text-lg font-bold text-[#0A1628]">
                Log Maintenance &amp; Service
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

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Vehicle *</label>
                <select
                  value={vehicleId}
                  onChange={(e) => setVehicleId(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.vehicleNumber} · {v.brand} {v.model} ({v.vehicleStatus})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Maintenance Type *
                </label>
                <input
                  type="text"
                  value={maintenanceType}
                  onChange={(e) => setMaintenanceType(e.target.value)}
                  placeholder="Brake Inspection & Oil Service"
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Service Date *
                  </label>
                  <input
                    type="date"
                    value={serviceDate}
                    onChange={(e) => setServiceDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Next Service Date *
                  </label>
                  <input
                    type="date"
                    value={nextServiceDate}
                    onChange={(e) => setNextServiceDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Expense (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={expense}
                    onChange={(e) => setExpense(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Service Status
                  </label>
                  <select
                    value={serviceStatus}
                    onChange={(e) => setServiceStatus(e.target.value as MaintenanceStatus)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="In Progress">In Progress (Marks Vehicle Maintenance)</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Notes</label>
                <input
                  type="text"
                  value={serviceNotes}
                  onChange={(e) => setServiceNotes(e.target.value)}
                  placeholder="Parts replaced or workshop technician notes"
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
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
