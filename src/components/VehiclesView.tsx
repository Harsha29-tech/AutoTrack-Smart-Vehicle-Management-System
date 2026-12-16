import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CarFront,
  Edit3,
  Eye,
  LayoutGrid,
  List,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { VEHICLE_TYPE_IMAGES } from '../data/seedData';
import { FuelType, Vehicle, VehicleStatus, VehicleType } from '../types/fleet';
import { StatusText } from './StatusText';

interface VehiclesViewProps {
  vehicles: Vehicle[];
  referenceToday: string;
  onAdd: (v: Omit<Vehicle, 'id'>) => { ok: boolean; error?: string };
  onUpdate: (v: Vehicle) => { ok: boolean; error?: string };
  onDelete: (id: number) => void;
  onInspectVehicle: (v: Vehicle) => void;
  onToast: (type: 'success' | 'error', msg: string) => void;
}

const VEHICLE_TYPES: VehicleType[] = [
  'Sedan',
  'SUV',
  'Electric SUV',
  'Cargo Van',
  'Logistics Truck',
];
const FUEL_TYPES: FuelType[] = ['Petrol', 'Diesel', 'Electric', 'Hybrid'];
const STATUS_TYPES: VehicleStatus[] = ['Available', 'In Use', 'Maintenance'];

const EMPTY_FORM: Omit<Vehicle, 'id'> = {
  vehicleNumber: '',
  brand: '',
  model: '',
  vehicleType: 'Sedan',
  registrationDate: '2026-01-15',
  fuelType: 'Hybrid',
  vehicleStatus: 'Available',
  insuranceExpiry: '2027-06-30',
  registrationExpiry: '2027-06-30',
  nextServiceDate: '2027-03-01',
  odometerKm: 0,
  sampleLocation: 'Central Fleet Depot (Sample)',
};

export const VehiclesView: React.FC<VehiclesViewProps> = ({
  vehicles,
  referenceToday,
  onAdd,
  onUpdate,
  onDelete,
  onInspectVehicle,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Omit<Vehicle, 'id'>>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const typeCounts = useMemo(() => {
    const map: Record<string, number> = { All: vehicles.length };
    VEHICLE_TYPES.forEach((t) => {
      map[t] = vehicles.filter((v) => v.vehicleType === t).length;
    });
    return map;
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vehicles.filter((v) => {
      const matchesSearch =
        !q ||
        v.vehicleNumber.toLowerCase().includes(q) ||
        v.brand.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || v.vehicleStatus === statusFilter;
      const matchesType = typeFilter === 'All' || v.vehicleType === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [vehicles, search, statusFilter, typeFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (v: Vehicle) => {
    setEditingId(v.id);
    const { id: _id, ...rest } = v;
    setForm(rest);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.vehicleNumber.trim() || !form.brand.trim() || !form.model.trim()) {
      setFormError('Vehicle number, brand, and model are required.');
      return;
    }
    if (Number.isNaN(form.odometerKm) || form.odometerKm < 0) {
      setFormError('Odometer reading must be 0 or greater.');
      return;
    }
    if (
      !form.registrationDate ||
      !form.insuranceExpiry ||
      !form.registrationExpiry ||
      !form.nextServiceDate
    ) {
      setFormError('All registration, compliance, and service dates are required.');
      return;
    }

    const res = editingId !== null ? onUpdate({ ...form, id: editingId }) : onAdd(form);

    if (!res.ok) {
      setFormError(res.error ?? 'Unable to save vehicle.');
      return;
    }

    setModalOpen(false);
    onToast(
      'success',
      editingId !== null
        ? `Updated vehicle ${form.vehicleNumber.toUpperCase()}.`
        : `Registered vehicle ${form.vehicleNumber.toUpperCase()}.`
    );
  };

  const getDocStatus = (v: Vehicle) => {
    if (v.insuranceExpiry < referenceToday || v.registrationExpiry < referenceToday) {
      return { label: 'Document Expired', tone: 'text-red-700' };
    }
    const diffIns =
      (new Date(v.insuranceExpiry).getTime() - new Date(referenceToday).getTime()) /
      (1000 * 60 * 60 * 24);
    const diffReg =
      (new Date(v.registrationExpiry).getTime() - new Date(referenceToday).getTime()) /
      (1000 * 60 * 60 * 24);
    if (diffIns <= 30 || diffReg <= 30) {
      return { label: 'Expiring Soon', tone: 'text-amber-700' };
    }
    return { label: 'Documents Valid', tone: 'text-emerald-700' };
  };

  return (
    <div className="space-y-5 animate-panel-in">
      {/* Quick Type Segmented Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(['All', ...VEHICLE_TYPES] as string[]).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setTypeFilter(type)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer autotrack-transition ${
              typeFilter === type
                ? 'bg-[#0A1628] text-white border-[#0A1628]'
                : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-[#0A1628]'
            }`}
          >
            <span>{type === 'All' ? 'All Fleet Units' : type}</span>
            <span
              className={`ml-2 font-mono-tabular ${
                typeFilter === type ? 'text-blue-300' : 'text-slate-400'
              }`}
            >
              {typeCounts[type] ?? 0}
            </span>
          </button>
        ))}
      </div>

      {/* Search & Controls Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search vehicle number, brand, or model..."
              aria-label="Search vehicles"
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-[#2563EB]"
          >
            <option value="All">All Statuses</option>
            {STATUS_TYPES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 cursor-pointer autotrack-transition ${
                viewMode === 'grid'
                  ? 'bg-white text-[#0A1628]'
                  : 'text-slate-600 hover:text-[#0A1628]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 cursor-pointer autotrack-transition ${
                viewMode === 'table'
                  ? 'bg-white text-[#0A1628]'
                  : 'text-slate-600 hover:text-[#0A1628]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium rounded-lg autotrack-transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Vehicle</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filteredVehicles.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <CarFront className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="font-display text-base font-semibold text-[#0A1628]">
            No matching vehicles found
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Adjust your search query or filters, or register a new vehicle into the fleet.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#2563EB] text-white text-sm font-medium rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Register Vehicle</span>
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredVehicles.map((v) => {
            const doc = getDocStatus(v);
            const imgSrc = VEHICLE_TYPE_IMAGES[v.vehicleType];
            const isFailed = failedImages[v.id];
            const topAccent =
              v.vehicleStatus === 'Available'
                ? 'from-emerald-500 to-teal-500'
                : v.vehicleStatus === 'In Use'
                  ? 'from-[#2563EB] to-[#0EA5E9]'
                  : 'from-amber-500 to-orange-500';
            return (
              <div
                key={v.id}
                onClick={() => onInspectVehicle(v)}
                className="group bg-white border border-slate-200/90 rounded-2xl overflow-hidden hover:border-[#0EA5E9] hover:-translate-y-0.5 autotrack-transition flex flex-col cursor-pointer shadow-xs"
              >
                <div className={`h-1 w-full bg-gradient-to-r ${topAccent}`} aria-hidden="true" />
                <div className="aspect-video bg-slate-100 relative overflow-hidden">
                  {!isFailed && imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={`${v.brand} ${v.model}`}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [v.id]: true }))}
                      className="w-full h-full object-cover group-hover:scale-[1.02] autotrack-transition"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0A1628] to-[#1E3A5F] flex flex-col items-center justify-center text-white/80">
                      <CarFront className="w-10 h-10 mb-2" />
                      <span className="text-xs font-medium">{v.vehicleType}</span>
                    </div>
                  )}
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#0A1628]/70 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span className="bg-[#0A1628]/90 text-white font-mono-tabular text-xs font-semibold px-2.5 py-1 rounded-md border border-white/15">
                      {v.vehicleNumber}
                    </span>
                    <span className="bg-white/95 px-2.5 py-1 rounded-md">
                      <StatusText status={v.vehicleStatus} />
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0A1628]">
                      {v.brand} {v.model}
                    </h3>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                      <span>{v.vehicleType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{v.fuelType}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {v.odometerKm.toLocaleString()} km
                      </span>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Next Service</span>
                        <span className="font-mono-tabular text-slate-800">{v.nextServiceDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Compliance</span>
                        <span className={`font-medium ${doc.tone}`}>{doc.label}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500 pt-1">
                        <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                        <span className="truncate">{v.sampleLocation}</span>
                      </div>
                    </div>
                  </div>

                  <div
                    className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onInspectVehicle(v)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#2563EB] bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(v)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0A1628] border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    </div>

                    {confirmDeleteId === v.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onDelete(v.id);
                            setConfirmDeleteId(null);
                            onToast('success', `Deleted vehicle ${v.vehicleNumber}.`);
                          }}
                          className="px-2.5 py-1.5 text-xs font-semibold bg-red-600 text-white rounded-lg cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(v.id)}
                        aria-label={`Delete ${v.vehicleNumber}`}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-4">Vehicle No</th>
                  <th className="py-3 px-4">Brand &amp; Model</th>
                  <th className="py-3 px-4">Type · Fuel</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Odometer</th>
                  <th className="py-3 px-4">Insurance Expiry</th>
                  <th className="py-3 px-4">Sample Location</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredVehicles.map((v) => {
                  const doc = getDocStatus(v);
                  return (
                    <tr
                      key={v.id}
                      onClick={() => onInspectVehicle(v)}
                      className="hover:bg-slate-50/70 cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono-tabular font-semibold text-[#0A1628]">
                        {v.vehicleNumber}
                      </td>
                      <td className="py-3 px-4 text-slate-800 font-medium">
                        {v.brand} {v.model}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {v.vehicleType} · {v.fuelType}
                      </td>
                      <td className="py-3 px-4">
                        <StatusText status={v.vehicleStatus} />
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-slate-700">
                        {v.odometerKm.toLocaleString()} km
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-xs">
                        <span className={doc.tone}>{v.insuranceExpiry}</span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 max-w-[200px] truncate">
                        {v.sampleLocation}
                      </td>
                      <td
                        className="py-3 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => openEditModal(v)}
                          className="text-xs font-medium text-[#2563EB] hover:underline mr-3 cursor-pointer"
                        >
                          Edit
                        </button>
                        {confirmDeleteId === v.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              onDelete(v.id);
                              setConfirmDeleteId(null);
                              onToast('success', `Deleted vehicle ${v.vehicleNumber}.`);
                            }}
                            className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(v.id)}
                            className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Vehicle Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 animate-panel-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="font-display text-lg font-bold text-[#0A1628]">
                {editingId !== null ? 'Update Vehicle Details' : 'Register New Vehicle'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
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

            <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Vehicle Number *
                </label>
                <input
                  type="text"
                  value={form.vehicleNumber}
                  onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })}
                  placeholder="AT-8901"
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Brand *</label>
                <input
                  type="text"
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  placeholder="Mercedes-Benz"
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Model *</label>
                <input
                  type="text"
                  value={form.model}
                  onChange={(e) => setForm({ ...form, model: e.target.value })}
                  placeholder="Sprinter 2500"
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Vehicle Type</label>
                <select
                  value={form.vehicleType}
                  onChange={(e) =>
                    setForm({ ...form, vehicleType: e.target.value as VehicleType })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {VEHICLE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Fuel Type</label>
                <select
                  value={form.fuelType}
                  onChange={(e) => setForm({ ...form, fuelType: e.target.value as FuelType })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {FUEL_TYPES.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
                <select
                  value={form.vehicleStatus}
                  onChange={(e) =>
                    setForm({ ...form, vehicleStatus: e.target.value as VehicleStatus })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {STATUS_TYPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Registration Date *
                </label>
                <input
                  type="date"
                  value={form.registrationDate}
                  onChange={(e) => setForm({ ...form, registrationDate: e.target.value })}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Insurance Expiry *
                </label>
                <input
                  type="date"
                  value={form.insuranceExpiry}
                  onChange={(e) => setForm({ ...form, insuranceExpiry: e.target.value })}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Registration Expiry *
                </label>
                <input
                  type="date"
                  value={form.registrationExpiry}
                  onChange={(e) => setForm({ ...form, registrationExpiry: e.target.value })}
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
                  value={form.nextServiceDate}
                  onChange={(e) => setForm({ ...form, nextServiceDate: e.target.value })}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Odometer (km) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={form.odometerKm}
                  onChange={(e) =>
                    setForm({ ...form, odometerKm: parseFloat(e.target.value) || 0 })
                  }
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sample Location (Depot / Route)
                </label>
                <input
                  type="text"
                  value={form.sampleLocation}
                  onChange={(e) => setForm({ ...form, sampleLocation: e.target.value })}
                  placeholder="Central Fleet Depot (Sample)"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div className="sm:col-span-2 pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
                >
                  {editingId !== null ? 'Save Changes' : 'Register Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
