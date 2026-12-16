import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { formatINR } from '../utils/currency';
import { Driver, FuelRecord, MaintenanceRecord, Trip, Vehicle } from '../types/fleet';
import { StatusText } from './StatusText';

interface ReportsViewProps {
  vehicles: Vehicle[];
  drivers: Driver[];
  trips: Trip[];
  maintenance: MaintenanceRecord[];
  fuelRecords: FuelRecord[];
  onToast: (type: 'success' | 'error', msg: string) => void;
}

type ReportTab = 'vehicles' | 'drivers' | 'trips' | 'expenses';

export const ReportsView: React.FC<ReportsViewProps> = ({
  vehicles,
  drivers,
  trips,
  maintenance,
  fuelRecords,
  onToast,
}) => {
  const [activeTab, setActiveTab] = useState<ReportTab>('vehicles');

  const expenseRows = useMemo(() => {
    return vehicles.map((v) => {
      const fuel = fuelRecords
        .filter((f) => f.vehicleId === v.id)
        .reduce((s, r) => s + r.totalPrice, 0);
      const maint = maintenance
        .filter((m) => m.vehicleId === v.id)
        .reduce((s, r) => s + r.expense, 0);
      const tripCount = trips.filter((t) => t.vehicleId === v.id).length;
      return {
        vehicle: v,
        tripCount,
        fuel,
        maint,
        total: fuel + maint,
      };
    });
  }, [vehicles, fuelRecords, maintenance, trips]);

  const exportCsv = () => {
    let headers: string[] = [];
    let rows: string[][] = [];
    let filename = 'autotrack_report.csv';

    if (activeTab === 'vehicles') {
      filename = 'autotrack_vehicle_report.csv';
      headers = ['Vehicle Number', 'Brand', 'Model', 'Type', 'Fuel', 'Status', 'Odometer (km)', 'Insurance Expiry'];
      rows = vehicles.map((v) => [
        v.vehicleNumber,
        v.brand,
        v.model,
        v.vehicleType,
        v.fuelType,
        v.vehicleStatus,
        String(v.odometerKm),
        v.insuranceExpiry,
      ]);
    } else if (activeTab === 'drivers') {
      filename = 'autotrack_driver_report.csv';
      headers = ['Driver Name', 'Contact', 'License Number', 'License Expiry', 'Assigned Vehicle', 'Status'];
      rows = drivers.map((d) => {
        const v = vehicles.find((item) => item.id === d.assignedVehicleId);
        return [
          d.driverName,
          d.contactNumber,
          d.licenseNumber,
          d.licenseExpiry,
          v ? v.vehicleNumber : 'Unassigned',
          d.driverStatus,
        ];
      });
    } else if (activeTab === 'trips') {
      filename = 'autotrack_trip_history.csv';
      headers = ['Date', 'Vehicle', 'Driver', 'Start Location', 'Destination', 'Distance (km)', 'Status'];
      rows = trips.map((t) => {
        const v = vehicles.find((item) => item.id === t.vehicleId);
        const d = drivers.find((item) => item.id === t.driverId);
        return [
          t.tripDate,
          v ? v.vehicleNumber : String(t.vehicleId),
          d ? d.driverName : String(t.driverId),
          t.startLocation,
          t.destination,
          String(t.distanceKm),
          t.tripStatus,
        ];
      });
    } else {
      filename = 'autotrack_expense_report.csv';
      headers = ['Vehicle Number', 'Model', 'Trips', 'Fuel Expense (INR)', 'Maintenance Expense (INR)', 'Total (INR)'];
      rows = expenseRows.map((r) => [
        r.vehicle.vehicleNumber,
        `${r.vehicle.brand} ${r.vehicle.model}`,
        String(r.tripCount),
        r.fuel.toFixed(2),
        r.maint.toFixed(2),
        r.total.toFixed(2),
      ]);
    }

    const csvContent = [headers, ...rows]
      .map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onToast('success', `Downloaded ${filename}.`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {(
            [
              { id: 'vehicles', label: 'Vehicle Report' },
              { id: 'drivers', label: 'Driver Report' },
              { id: 'trips', label: 'Trip History' },
              { id: 'expenses', label: 'Maintenance & Fuel' },
            ] as { id: ReportTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer autotrack-transition ${
                activeTab === tab.id
                  ? 'bg-white text-[#0A1628]'
                  : 'text-slate-600 hover:text-[#0A1628]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#0A1628] hover:bg-[#132440] text-white text-sm font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download CSV</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          {activeTab === 'vehicles' && (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-4">Vehicle No</th>
                  <th className="py-3 px-4">Brand &amp; Model</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Fuel</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Odometer</th>
                  <th className="py-3 px-4">Registration Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vehicles.map((v) => (
                  <tr key={v.id}>
                    <td className="py-3 px-4 font-mono-tabular font-semibold text-[#0A1628]">
                      {v.vehicleNumber}
                    </td>
                    <td className="py-3 px-4">
                      {v.brand} {v.model}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{v.vehicleType}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{v.fuelType}</td>
                    <td className="py-3 px-4">
                      <StatusText status={v.vehicleStatus} />
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular">
                      {v.odometerKm.toLocaleString()} km
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-xs text-slate-600">
                      {v.registrationDate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'drivers' && (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-4">Driver Name</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">License No</th>
                  <th className="py-3 px-4">License Expiry</th>
                  <th className="py-3 px-4">Assigned Vehicle</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {drivers.map((d) => {
                  const v = vehicles.find((item) => item.id === d.assignedVehicleId);
                  return (
                    <tr key={d.id}>
                      <td className="py-3 px-4 font-medium text-[#0A1628]">{d.driverName}</td>
                      <td className="py-3 px-4 font-mono-tabular text-xs">{d.contactNumber}</td>
                      <td className="py-3 px-4 font-mono-tabular text-xs">{d.licenseNumber}</td>
                      <td className="py-3 px-4 font-mono-tabular text-xs">{d.licenseExpiry}</td>
                      <td className="py-3 px-4 text-xs">
                        {v ? `${v.vehicleNumber} · ${v.model}` : 'Unassigned'}
                      </td>
                      <td className="py-3 px-4">
                        <StatusText status={d.driverStatus} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {activeTab === 'trips' && (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Vehicle</th>
                  <th className="py-3 px-4">Driver</th>
                  <th className="py-3 px-4">Route</th>
                  <th className="py-3 px-4 text-right">Distance</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {trips.map((t) => {
                  const v = vehicles.find((item) => item.id === t.vehicleId);
                  const d = drivers.find((item) => item.id === t.driverId);
                  return (
                    <tr key={t.id}>
                      <td className="py-3 px-4 font-mono-tabular text-xs">{t.tripDate}</td>
                      <td className="py-3 px-4 font-mono-tabular font-semibold">
                        {v?.vehicleNumber ?? `#${t.vehicleId}`}
                      </td>
                      <td className="py-3 px-4">{d?.driverName ?? `#${t.driverId}`}</td>
                      <td className="py-3 px-4">
                        {t.startLocation} &rarr; {t.destination}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular">
                        {t.distanceKm.toFixed(1)} km
                      </td>
                      <td className="py-3 px-4">
                        <StatusText status={t.tripStatus} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {activeTab === 'expenses' && (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-4">Vehicle</th>
                  <th className="py-3 px-4">Model</th>
                  <th className="py-3 px-4 text-right">Trips</th>
                  <th className="py-3 px-4 text-right">Fuel Expense</th>
                  <th className="py-3 px-4 text-right">Maintenance Expense</th>
                  <th className="py-3 px-4 text-right">Combined Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expenseRows.map((r) => (
                  <tr key={r.vehicle.id}>
                    <td className="py-3 px-4 font-mono-tabular font-semibold text-[#0A1628]">
                      {r.vehicle.vehicleNumber}
                    </td>
                    <td className="py-3 px-4">
                      {r.vehicle.brand} {r.vehicle.model}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular">{r.tripCount}</td>
                    <td className="py-3 px-4 text-right font-mono-tabular text-[#2563EB]">
                      {formatINR(r.fuel)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular text-slate-700">
                      {formatINR(r.maint)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular font-bold text-[#0A1628]">
                      {formatINR(r.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
