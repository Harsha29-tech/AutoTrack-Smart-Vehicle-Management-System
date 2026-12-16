import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Menu,
  RotateCcw,
  X,
} from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { DriversView } from './components/DriversView';
import { FuelView } from './components/FuelView';
import { JavaSourceView } from './components/JavaSourceView';
import { MaintenanceView } from './components/MaintenanceView';
import { ReportsView } from './components/ReportsView';
import { Sidebar } from './components/Sidebar';
import { TripsView } from './components/TripsView';
import { VehicleDossierDrawer } from './components/VehicleDossierDrawer';
import { VehiclesView } from './components/VehiclesView';
import { useFleetStore } from './hooks/useFleetStore';
import { NavSection, Vehicle, VehicleStatus } from './types/fleet';

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Command Center',
  vehicles: 'Fleet Registry',
  drivers: 'Driver Roster',
  trips: 'Trip Dispatch',
  maintenance: 'Maintenance & Service',
  fuel: 'Fuel & Energy',
  reports: 'Reports & CSV',
  source: 'Java, Servlets & MySQL Source',
};

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [inspectedVehicleId, setInspectedVehicleId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const store = useFleetStore();

  const availableCount = useMemo(
    () => store.vehicles.filter((v) => v.vehicleStatus === 'Available').length,
    [store.vehicles]
  );

  const inspectedVehicle = useMemo(
    () => store.vehicles.find((v) => v.id === inspectedVehicleId) ?? null,
    [store.vehicles, inspectedVehicleId]
  );

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    window.setTimeout(() => {
      setToast((current) => (current?.msg === msg ? null : current));
    }, 4000);
  };

  const handleQuickStatusChange = (vehicle: Vehicle, status: VehicleStatus) => {
    const res = store.updateVehicle({ ...vehicle, vehicleStatus: status });
    if (res.ok) {
      showToast('success', `${vehicle.vehicleNumber} status changed to ${status}.`);
    } else if (res.error) {
      showToast('error', res.error);
    }
  };

  return (
    <div className="min-h-screen flex text-[#081426]">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={(nav) => {
          setActiveNav(nav);
          setAlertsOpen(false);
        }}
        alertCount={store.alerts.length}
        availableCount={availableCount}
        totalVehicles={store.vehicles.length}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Floating Glassmorphic Workspace Header */}
        <header className="sticky top-0 z-30 px-4 sm:px-7 pt-3">
          <div className="max-w-[1380px] mx-auto bg-white/85 backdrop-blur-md border border-slate-200/90 rounded-2xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-[#081426] rounded-lg cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 text-sm truncate">
                <span className="text-slate-400 hidden sm:inline">AutoTrack</span>
                <span className="text-slate-300 hidden sm:inline">/</span>
                <h1 className="font-display font-bold text-[#081426] truncate">
                  {SECTION_TITLES[activeNav]}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 relative">
              <button
                type="button"
                onClick={() => {
                  store.resetSampleData();
                  showToast('success', 'Sample fleet dataset restored.');
                }}
                title="Reset sample dataset"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#081426] border border-slate-200 rounded-xl hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer autotrack-transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Sample Data</span>
              </button>

              <button
                type="button"
                onClick={() => setAlertsOpen((v) => !v)}
                aria-label="Toggle compliance and maintenance alerts"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#081426] hover:bg-[#13294B] rounded-xl whitespace-nowrap shrink-0 cursor-pointer autotrack-transition"
              >
                <Bell className="w-3.5 h-3.5 text-sky-300" />
                <span>Alerts</span>
                <span className="font-mono-tabular text-amber-300">{store.alerts.length}</span>
              </button>

            {alertsOpen && (
              <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-lg z-40 overflow-hidden animate-panel-in">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                  <span className="font-display text-xs font-bold text-[#0A1628]">
                    Smart Compliance &amp; Service Alerts
                  </span>
                  <button
                    type="button"
                    onClick={() => setAlertsOpen(false)}
                    aria-label="Close alerts"
                    className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {store.alerts.length === 0 ? (
                    <div className="p-4 text-xs text-slate-500">
                      No pending compliance or maintenance alerts.
                    </div>
                  ) : (
                    store.alerts.map((alert) => (
                      <button
                        key={alert.id}
                        type="button"
                        onClick={() => {
                          setActiveNav(alert.targetNav);
                          setAlertsOpen(false);
                        }}
                        className="w-full p-3.5 text-left hover:bg-slate-50 cursor-pointer"
                      >
                        <div className="flex items-center gap-2 text-xs font-semibold">
                          <AlertTriangle
                            className={`w-3.5 h-3.5 shrink-0 ${
                              alert.severity === 'critical' ? 'text-red-600' : 'text-amber-600'
                            }`}
                          />
                          <span
                            className={
                              alert.severity === 'critical' ? 'text-red-700' : 'text-amber-700'
                            }
                          >
                            {alert.title}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 pl-5">{alert.detail}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-7 max-w-[1380px] w-full mx-auto">
          {toast && (
            <div
              role="status"
              className={`mb-5 px-4 py-3 rounded-xl border text-sm flex items-center justify-between gap-3 animate-panel-in ${
                toast.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <span className="flex items-center gap-2 font-medium">
                {toast.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                {toast.msg}
              </span>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
                className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {activeNav === 'dashboard' && (
            <DashboardView
              vehicles={store.vehicles}
              drivers={store.drivers}
              trips={store.trips}
              maintenance={store.maintenance}
              fuelRecords={store.fuelRecords}
              activities={store.activities}
              alerts={store.alerts}
              onNavigate={setActiveNav}
              onInspectVehicle={(v) => setInspectedVehicleId(v.id)}
            />
          )}

          {activeNav === 'vehicles' && (
            <VehiclesView
              vehicles={store.vehicles}
              referenceToday={store.referenceToday}
              onAdd={store.addVehicle}
              onUpdate={store.updateVehicle}
              onDelete={store.deleteVehicle}
              onInspectVehicle={(v) => setInspectedVehicleId(v.id)}
              onToast={showToast}
            />
          )}

          {activeNav === 'drivers' && (
            <DriversView
              drivers={store.drivers}
              vehicles={store.vehicles}
              referenceToday={store.referenceToday}
              onAdd={store.addDriver}
              onUpdate={store.updateDriver}
              onDelete={store.deleteDriver}
              onToast={showToast}
            />
          )}

          {activeNav === 'trips' && (
            <TripsView
              trips={store.trips}
              vehicles={store.vehicles}
              drivers={store.drivers}
              onCreateTrip={store.createTrip}
              onUpdateStatus={store.updateTripStatus}
              onDeleteTrip={store.deleteTrip}
              onToast={showToast}
            />
          )}

          {activeNav === 'maintenance' && (
            <MaintenanceView
              maintenance={store.maintenance}
              vehicles={store.vehicles}
              referenceToday={store.referenceToday}
              onAdd={store.addMaintenance}
              onUpdateStatus={store.updateMaintenanceStatus}
              onDelete={store.deleteMaintenance}
              onToast={showToast}
            />
          )}

          {activeNav === 'fuel' && (
            <FuelView
              fuelRecords={store.fuelRecords}
              vehicles={store.vehicles}
              onAdd={store.addFuelRecord}
              onDelete={store.deleteFuelRecord}
              onToast={showToast}
            />
          )}

          {activeNav === 'reports' && (
            <ReportsView
              vehicles={store.vehicles}
              drivers={store.drivers}
              trips={store.trips}
              maintenance={store.maintenance}
              fuelRecords={store.fuelRecords}
              onToast={showToast}
            />
          )}

          {activeNav === 'source' && <JavaSourceView />}
        </main>
      </div>

      {/* Interactive Vehicle Dossier Drawer */}
      <VehicleDossierDrawer
        vehicle={inspectedVehicle}
        drivers={store.drivers}
        trips={store.trips}
        maintenance={store.maintenance}
        fuelRecords={store.fuelRecords}
        referenceToday={store.referenceToday}
        onClose={() => setInspectedVehicleId(null)}
        onStatusChange={handleQuickStatusChange}
      />
    </div>
  );
}
