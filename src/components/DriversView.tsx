import React, { useMemo, useState } from 'react';
import { AlertCircle, Edit3, Phone, Plus, Search, Trash2, Users, X } from 'lucide-react';
import { Driver, DriverStatus, Vehicle } from '../types/fleet';
import { StatusText } from './StatusText';

interface DriversViewProps {
  drivers: Driver[];
  vehicles: Vehicle[];
  referenceToday: string;
  onAdd: (d: Omit<Driver, 'id'>) => { ok: boolean; error?: string };
  onUpdate: (d: Driver) => { ok: boolean; error?: string };
  onDelete: (id: number) => void;
  onToast: (type: 'success' | 'error', msg: string) => void;
}

const EMPTY_DRIVER: Omit<Driver, 'id'> = {
  driverName: '',
  contactNumber: '',
  licenseNumber: '',
  licenseExpiry: '2028-06-30',
  assignedVehicleId: null,
  driverStatus: 'Active',
};

const AVATAR_GRADIENTS = [
  'from-[#2563EB] to-[#0EA5E9]',
  'from-[#059669] to-[#0D9488]',
  'from-[#4F46E5] to-[#2563EB]',
  'from-[#D97706] to-[#EA580C]',
  'from-[#0284C7] to-[#2563EB]',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const DriversView: React.FC<DriversViewProps> = ({
  drivers,
  vehicles,
  referenceToday,
  onAdd,
  onUpdate,
  onDelete,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Omit<Driver, 'id'>>(EMPTY_DRIVER);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return drivers.filter(
      (d) =>
        !q ||
        d.driverName.toLowerCase().includes(q) ||
        d.licenseNumber.toLowerCase().includes(q) ||
        d.contactNumber.toLowerCase().includes(q)
    );
  }, [drivers, search]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_DRIVER);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (d: Driver) => {
    setEditingId(d.id);
    const { id: _id, ...rest } = d;
    setForm(rest);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.driverName.trim() || !form.contactNumber.trim() || !form.licenseNumber.trim()) {
      setFormError('Driver name, contact number, and driving license number are required.');
      return;
    }
    const res = editingId !== null ? onUpdate({ ...form, id: editingId }) : onAdd(form);
    if (!res.ok) {
      setFormError(res.error ?? 'Unable to save driver record.');
      return;
    }
    setModalOpen(false);
    onToast(
      'success',
      editingId !== null
        ? `Updated driver ${form.driverName}.`
        : `Added driver ${form.driverName}.`
    );
  };

  return (
    <div className="space-y-6 animate-panel-in">
      {/* Summary Header */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-white to-emerald-50/70 border border-emerald-200/80 rounded-2xl p-5">
          <div className="text-xs font-semibold text-slate-600">Active Drivers</div>
          <div className="mt-2 font-mono-tabular text-3xl font-bold text-emerald-700">
            {drivers.filter((d) => d.driverStatus === 'Active').length}
          </div>
        </div>
        <div className="bg-gradient-to-br from-white to-sky-50/80 border border-sky-200/80 rounded-2xl p-5">
          <div className="text-xs font-semibold text-slate-600">On Active Trip</div>
          <div className="mt-2 font-mono-tabular text-3xl font-bold text-sky-700">
            {drivers.filter((d) => d.driverStatus === 'On Trip').length}
          </div>
        </div>
        <div className="bg-gradient-to-br from-[#081426] to-[#13294B] text-white rounded-2xl p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs text-sky-300 font-medium">Total Roster</div>
            <div className="mt-1 font-mono-tabular text-3xl font-bold">{drivers.length}</div>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] hover:from-[#1D4ED8] hover:to-[#0284C7] text-white text-sm font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Driver</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search driver name, license, or phone..."
            aria-label="Search drivers"
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#2563EB]"
          />
        </div>
        <div className="text-xs text-slate-500 font-mono-tabular hidden sm:block">
          Showing {filtered.length} of {drivers.length} drivers
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="font-display text-base font-semibold text-[#081426]">
            No drivers matched your filter
          </h3>
          <p className="text-sm text-slate-500 mt-1">Add a new fleet driver or clear the search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((d, idx) => {
            const vehicle = vehicles.find((v) => v.id === d.assignedVehicleId);
            const expDays =
              (new Date(d.licenseExpiry).getTime() - new Date(referenceToday).getTime()) /
              (1000 * 60 * 60 * 24);
            const expTone =
              expDays < 0
                ? 'text-red-700 font-semibold'
                : expDays <= 30
                  ? 'text-amber-700 font-semibold'
                  : 'text-emerald-700 font-medium';
            const grad = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];

            return (
              <div
                key={d.id}
                className="bg-white border border-slate-200/90 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[#0EA5E9] autotrack-transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-11 h-11 rounded-xl bg-gradient-to-br ${grad} text-white font-display font-bold text-sm flex items-center justify-center shrink-0`}
                      >
                        {getInitials(d.driverName)}
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-[#081426]">
                          {d.driverName}
                        </h3>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono-tabular mt-0.5">
                          <Phone className="w-3 h-3 text-[#2563EB]" />
                          <span>{d.contactNumber}</span>
                        </div>
                      </div>
                    </div>
                    <StatusText status={d.driverStatus} />
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Driving License</span>
                      <span className="font-mono-tabular font-semibold text-[#081426]">
                        {d.licenseNumber}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">License Expiry</span>
                      <span className={`font-mono-tabular ${expTone}`}>{d.licenseExpiry}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Assigned Vehicle</span>
                      <span className="font-medium text-slate-800">
                        {vehicle ? `${vehicle.vehicleNumber} · ${vehicle.model}` : 'Pool Unassigned'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(d)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Profile</span>
                  </button>

                  {confirmDeleteId === d.id ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(d.id);
                          setConfirmDeleteId(null);
                          onToast('success', `Removed driver ${d.driverName}.`);
                        }}
                        className="px-2.5 py-1.5 text-xs font-semibold bg-red-600 text-white rounded-lg cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1.5 text-xs text-slate-600 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(d.id)}
                      aria-label={`Delete ${d.driverName}`}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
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
                {editingId !== null ? 'Update Driver' : 'Add Fleet Driver'}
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
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={form.driverName}
                  onChange={(e) => setForm({ ...form, driverName: e.target.value })}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Contact Number *
                  </label>
                  <input
                    type="text"
                    value={form.contactNumber}
                    onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                    placeholder="+1-555-2399"
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    License Number *
                  </label>
                  <input
                    type="text"
                    value={form.licenseNumber}
                    onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
                    placeholder="DL-99402-CA"
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    License Expiry *
                  </label>
                  <input
                    type="date"
                    value={form.licenseExpiry}
                    onChange={(e) => setForm({ ...form, licenseExpiry: e.target.value })}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
                  <select
                    value={form.driverStatus}
                    onChange={(e) =>
                      setForm({ ...form, driverStatus: e.target.value as DriverStatus })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="On Trip">On Trip</option>
                    <option value="Off Duty">Off Duty</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Assigned Vehicle
                </label>
                <select
                  value={form.assignedVehicleId ?? ''}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      assignedVehicleId: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="">Unassigned</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.vehicleNumber} · {v.brand} {v.model} ({v.vehicleStatus})
                    </option>
                  ))}
                </select>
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
                  {editingId !== null ? 'Save Driver' : 'Add Driver'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
