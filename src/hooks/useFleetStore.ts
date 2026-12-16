import { useEffect, useMemo, useState } from 'react';
import {
  INITIAL_ACTIVITIES,
  INITIAL_DRIVERS,
  INITIAL_FUEL,
  INITIAL_MAINTENANCE,
  INITIAL_TRIPS,
  INITIAL_VEHICLES,
} from '../data/seedData';
import {
  ActivityLog,
  Driver,
  FuelRecord,
  MaintenanceRecord,
  MaintenanceStatus,
  SmartAlert,
  Trip,
  TripStatus,
  Vehicle,
} from '../types/fleet';

const STORAGE_KEY = 'autotrack_fleet_state_v2_inr';

interface FleetState {
  vehicles: Vehicle[];
  drivers: Driver[];
  trips: Trip[];
  maintenance: MaintenanceRecord[];
  fuelRecords: FuelRecord[];
  activities: ActivityLog[];
}

function loadInitialState(): FleetState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FleetState;
      if (parsed && Array.isArray(parsed.vehicles)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed data
  }
  return {
    vehicles: INITIAL_VEHICLES,
    drivers: INITIAL_DRIVERS,
    trips: INITIAL_TRIPS,
    maintenance: INITIAL_MAINTENANCE,
    fuelRecords: INITIAL_FUEL,
    activities: INITIAL_ACTIVITIES,
  };
}

function daysBetween(fromDateStr: string, toDateStr: string): number {
  const from = new Date(fromDateStr + 'T00:00:00');
  const to = new Date(toDateStr + 'T00:00:00');
  return Math.round((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
}

export function useFleetStore() {
  const [state, setState] = useState<FleetState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const referenceToday = '2026-12-16';

  const appendActivity = (
    activities: ActivityLog[],
    category: ActivityLog['category'],
    message: string
  ): ActivityLog[] => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const entry: ActivityLog = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: `${referenceToday} ${hh}:${mm}`,
      category,
      message,
    };
    return [entry, ...activities].slice(0, 20);
  };

  // Vehicle CRUD
  const addVehicle = (vehicle: Omit<Vehicle, 'id'>): { ok: boolean; error?: string } => {
    const normalized = vehicle.vehicleNumber.trim().toUpperCase();
    if (state.vehicles.some((v) => v.vehicleNumber.toUpperCase() === normalized)) {
      return { ok: false, error: `Vehicle number ${normalized} already exists.` };
    }
    const nextId = state.vehicles.reduce((max, v) => Math.max(max, v.id), 0) + 1;
    const newVehicle: Vehicle = { ...vehicle, id: nextId, vehicleNumber: normalized };
    setState((prev) => ({
      ...prev,
      vehicles: [newVehicle, ...prev.vehicles],
      activities: appendActivity(
        prev.activities,
        'Vehicle',
        `Registered ${newVehicle.vehicleNumber} (${newVehicle.brand} ${newVehicle.model}).`
      ),
    }));
    return { ok: true };
  };

  const updateVehicle = (updated: Vehicle): { ok: boolean; error?: string } => {
    const normalized = updated.vehicleNumber.trim().toUpperCase();
    if (
      state.vehicles.some(
        (v) => v.id !== updated.id && v.vehicleNumber.toUpperCase() === normalized
      )
    ) {
      return { ok: false, error: `Vehicle number ${normalized} is already assigned to another unit.` };
    }
    setState((prev) => ({
      ...prev,
      vehicles: prev.vehicles.map((v) =>
        v.id === updated.id ? { ...updated, vehicleNumber: normalized } : v
      ),
      activities: appendActivity(
        prev.activities,
        'Vehicle',
        `Updated record for ${normalized} (${updated.vehicleStatus}).`
      ),
    }));
    return { ok: true };
  };

  const deleteVehicle = (vehicleId: number) => {
    const target = state.vehicles.find((v) => v.id === vehicleId);
    setState((prev) => ({
      ...prev,
      vehicles: prev.vehicles.filter((v) => v.id !== vehicleId),
      drivers: prev.drivers.map((d) =>
        d.assignedVehicleId === vehicleId ? { ...d, assignedVehicleId: null } : d
      ),
      trips: prev.trips.filter((t) => t.vehicleId !== vehicleId),
      maintenance: prev.maintenance.filter((m) => m.vehicleId !== vehicleId),
      fuelRecords: prev.fuelRecords.filter((f) => f.vehicleId !== vehicleId),
      activities: target
        ? appendActivity(prev.activities, 'Vehicle', `Removed vehicle ${target.vehicleNumber} from fleet registry.`)
        : prev.activities,
    }));
  };

  // Driver CRUD
  const addDriver = (driver: Omit<Driver, 'id'>): { ok: boolean; error?: string } => {
    const normalizedLicense = driver.licenseNumber.trim().toUpperCase();
    if (state.drivers.some((d) => d.licenseNumber.toUpperCase() === normalizedLicense)) {
      return { ok: false, error: `License ${normalizedLicense} is already registered.` };
    }
    const nextId = state.drivers.reduce((max, d) => Math.max(max, d.id), 0) + 1;
    const newDriver: Driver = { ...driver, id: nextId, licenseNumber: normalizedLicense };
    setState((prev) => ({
      ...prev,
      drivers: [newDriver, ...prev.drivers],
      activities: appendActivity(prev.activities, 'Driver', `Added driver ${newDriver.driverName}.`),
    }));
    return { ok: true };
  };

  const updateDriver = (updated: Driver): { ok: boolean; error?: string } => {
    const normalizedLicense = updated.licenseNumber.trim().toUpperCase();
    if (
      state.drivers.some(
        (d) => d.id !== updated.id && d.licenseNumber.toUpperCase() === normalizedLicense
      )
    ) {
      return { ok: false, error: `License ${normalizedLicense} belongs to another driver.` };
    }
    setState((prev) => ({
      ...prev,
      drivers: prev.drivers.map((d) =>
        d.id === updated.id ? { ...updated, licenseNumber: normalizedLicense } : d
      ),
      activities: appendActivity(prev.activities, 'Driver', `Updated profile for ${updated.driverName}.`),
    }));
    return { ok: true };
  };

  const deleteDriver = (driverId: number) => {
    const target = state.drivers.find((d) => d.id === driverId);
    setState((prev) => ({
      ...prev,
      drivers: prev.drivers.filter((d) => d.id !== driverId),
      trips: prev.trips.filter((t) => t.driverId !== driverId),
      activities: target
        ? appendActivity(prev.activities, 'Driver', `Removed driver ${target.driverName}.`)
        : prev.activities,
    }));
  };

  // Trip Management (with smart availability enforcement & automatic status synchronization)
  const createTrip = (trip: Omit<Trip, 'id'>): { ok: boolean; error?: string } => {
    const vehicle = state.vehicles.find((v) => v.id === trip.vehicleId);
    if (!vehicle) {
      return { ok: false, error: 'Selected vehicle does not exist.' };
    }
    if (vehicle.vehicleStatus !== 'Available') {
      return {
        ok: false,
        error: `Vehicle ${vehicle.vehicleNumber} is currently "${vehicle.vehicleStatus}" and cannot be assigned a new trip.`,
      };
    }
    const driver = state.drivers.find((d) => d.id === trip.driverId);
    if (!driver) {
      return { ok: false, error: 'Selected driver does not exist.' };
    }
    const nextId = state.trips.reduce((max, t) => Math.max(max, t.id), 0) + 1;
    const newTrip: Trip = { ...trip, id: nextId };

    setState((prev) => ({
      ...prev,
      trips: [newTrip, ...prev.trips],
      vehicles:
        newTrip.tripStatus === 'Ongoing'
          ? prev.vehicles.map((v) =>
              v.id === newTrip.vehicleId ? { ...v, vehicleStatus: 'In Use' } : v
            )
          : prev.vehicles,
      drivers:
        newTrip.tripStatus === 'Ongoing'
          ? prev.drivers.map((d) =>
              d.id === newTrip.driverId ? { ...d, driverStatus: 'On Trip' } : d
            )
          : prev.drivers,
      activities: appendActivity(
        prev.activities,
        'Trip',
        `Assigned ${vehicle.vehicleNumber} (${driver.driverName}) to ${newTrip.destination} [${newTrip.tripStatus}].`
      ),
    }));
    return { ok: true };
  };

  const updateTripStatus = (tripId: number, status: TripStatus): { ok: boolean; error?: string } => {
    const trip = state.trips.find((t) => t.id === tripId);
    if (!trip) return { ok: false, error: 'Trip record not found.' };
    const vehicle = state.vehicles.find((v) => v.id === trip.vehicleId);

    if (status === 'Ongoing' && trip.tripStatus !== 'Ongoing' && vehicle && vehicle.vehicleStatus !== 'Available') {
      return {
        ok: false,
        error: `Cannot start trip: ${vehicle.vehicleNumber} is currently ${vehicle.vehicleStatus}.`,
      };
    }

    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) => (t.id === tripId ? { ...t, tripStatus: status } : t)),
      vehicles: prev.vehicles.map((v) => {
        if (v.id !== trip.vehicleId) return v;
        if (status === 'Ongoing') return { ...v, vehicleStatus: 'In Use' };
        if (status === 'Completed') {
          return {
            ...v,
            vehicleStatus: 'Available',
            odometerKm: Math.round((v.odometerKm + trip.distanceKm) * 10) / 10,
          };
        }
        return v;
      }),
      drivers: prev.drivers.map((d) => {
        if (d.id !== trip.driverId) return d;
        if (status === 'Ongoing') return { ...d, driverStatus: 'On Trip' };
        if (status === 'Completed') return { ...d, driverStatus: 'Active' };
        return d;
      }),
      activities: appendActivity(
        prev.activities,
        'Trip',
        `Trip #${tripId} (${vehicle?.vehicleNumber ?? 'Vehicle'}) marked ${status}.`
      ),
    }));
    return { ok: true };
  };

  const deleteTrip = (tripId: number) => {
    setState((prev) => ({
      ...prev,
      trips: prev.trips.filter((t) => t.id !== tripId),
    }));
  };

  // Maintenance Management
  const addMaintenance = (record: Omit<MaintenanceRecord, 'id'>) => {
    const nextId = state.maintenance.reduce((max, m) => Math.max(max, m.id), 0) + 1;
    const newRecord: MaintenanceRecord = { ...record, id: nextId };
    const vehicle = state.vehicles.find((v) => v.id === record.vehicleId);

    setState((prev) => ({
      ...prev,
      maintenance: [newRecord, ...prev.maintenance],
      vehicles: prev.vehicles.map((v) => {
        if (v.id !== record.vehicleId) return v;
        return {
          ...v,
          nextServiceDate: record.nextServiceDate,
          vehicleStatus: record.serviceStatus === 'In Progress' ? 'Maintenance' : v.vehicleStatus,
        };
      }),
      activities: appendActivity(
        prev.activities,
        'Maintenance',
        `Logged ${record.maintenanceType} for ${vehicle?.vehicleNumber ?? 'Vehicle'} (₹${record.expense.toLocaleString('en-IN', { minimumFractionDigits: 2 })}).`
      ),
    }));
  };

  const updateMaintenanceStatus = (maintenanceId: number, status: MaintenanceStatus) => {
    const rec = state.maintenance.find((m) => m.id === maintenanceId);
    if (!rec) return;
    const vehicle = state.vehicles.find((v) => v.id === rec.vehicleId);

    setState((prev) => ({
      ...prev,
      maintenance: prev.maintenance.map((m) =>
        m.id === maintenanceId ? { ...m, serviceStatus: status } : m
      ),
      vehicles: prev.vehicles.map((v) => {
        if (v.id !== rec.vehicleId) return v;
        if (status === 'In Progress') return { ...v, vehicleStatus: 'Maintenance' };
        if (status === 'Completed' && v.vehicleStatus === 'Maintenance') {
          return { ...v, vehicleStatus: 'Available' };
        }
        return v;
      }),
      activities: appendActivity(
        prev.activities,
        'Maintenance',
        `Maintenance on ${vehicle?.vehicleNumber ?? 'Vehicle'} updated to ${status}.`
      ),
    }));
  };

  const deleteMaintenance = (maintenanceId: number) => {
    setState((prev) => ({
      ...prev,
      maintenance: prev.maintenance.filter((m) => m.id !== maintenanceId),
    }));
  };

  // Fuel Management
  const addFuelRecord = (record: Omit<FuelRecord, 'id' | 'totalPrice'>) => {
    const nextId = state.fuelRecords.reduce((max, f) => Math.max(max, f.id), 0) + 1;
    const totalPrice = Math.round(record.quantity * record.unitPrice * 100) / 100;
    const newRecord: FuelRecord = { ...record, id: nextId, totalPrice };
    const vehicle = state.vehicles.find((v) => v.id === record.vehicleId);

    setState((prev) => ({
      ...prev,
      fuelRecords: [newRecord, ...prev.fuelRecords],
      activities: appendActivity(
        prev.activities,
        'Fuel',
        `Recorded ${record.quantity} units ${record.fuelType} for ${vehicle?.vehicleNumber ?? 'Vehicle'} (₹${totalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}).`
      ),
    }));
  };

  const deleteFuelRecord = (fuelId: number) => {
    setState((prev) => ({
      ...prev,
      fuelRecords: prev.fuelRecords.filter((f) => f.id !== fuelId),
    }));
  };

  const resetSampleData = () => {
    const fresh: FleetState = {
      vehicles: INITIAL_VEHICLES,
      drivers: INITIAL_DRIVERS,
      trips: INITIAL_TRIPS,
      maintenance: INITIAL_MAINTENANCE,
      fuelRecords: INITIAL_FUEL,
      activities: INITIAL_ACTIVITIES,
    };
    setState(fresh);
  };

  // Computed Smart Alerts (Expired or nearing-expiry documents + upcoming maintenance reminders)
  const alerts = useMemo<SmartAlert[]>(() => {
    const items: SmartAlert[] = [];

    state.vehicles.forEach((v) => {
      const insDays = daysBetween(referenceToday, v.insuranceExpiry);
      const regDays = daysBetween(referenceToday, v.registrationExpiry);
      const svcDays = daysBetween(referenceToday, v.nextServiceDate);

      if (insDays < 0) {
        items.push({
          id: `ins-exp-${v.id}`,
          severity: 'critical',
          category: 'Document Expiry',
          title: `${v.vehicleNumber} Insurance Expired`,
          detail: `Policy expired on ${v.insuranceExpiry} (${Math.abs(insDays)} days overdue).`,
          targetNav: 'vehicles',
        });
      } else if (insDays <= 30) {
        items.push({
          id: `ins-soon-${v.id}`,
          severity: 'warning',
          category: 'Document Expiry',
          title: `${v.vehicleNumber} Insurance Expiring Soon`,
          detail: `Renews on ${v.insuranceExpiry} (${insDays} days remaining).`,
          targetNav: 'vehicles',
        });
      }

      if (regDays < 0) {
        items.push({
          id: `reg-exp-${v.id}`,
          severity: 'critical',
          category: 'Document Expiry',
          title: `${v.vehicleNumber} Registration Expired`,
          detail: `Registration lapsed on ${v.registrationExpiry}.`,
          targetNav: 'vehicles',
        });
      } else if (regDays <= 30) {
        items.push({
          id: `reg-soon-${v.id}`,
          severity: 'warning',
          category: 'Document Expiry',
          title: `${v.vehicleNumber} Registration Due`,
          detail: `Expires on ${v.registrationExpiry} (${regDays} days remaining).`,
          targetNav: 'vehicles',
        });
      }

      if (svcDays <= 14) {
        items.push({
          id: `svc-${v.id}`,
          severity: svcDays <= 2 ? 'critical' : 'warning',
          category: 'Service Reminder',
          title: `${v.vehicleNumber} Upcoming Service`,
          detail:
            svcDays < 0
              ? `Scheduled service overdue since ${v.nextServiceDate}.`
              : `Next service scheduled for ${v.nextServiceDate} (${svcDays} days).`,
          targetNav: 'maintenance',
        });
      }
    });

    state.drivers.forEach((d) => {
      const licDays = daysBetween(referenceToday, d.licenseExpiry);
      if (licDays <= 30) {
        items.push({
          id: `lic-${d.id}`,
          severity: licDays < 0 ? 'critical' : 'warning',
          category: 'License Expiry',
          title: `${d.driverName} License Alert`,
          detail:
            licDays < 0
              ? `License ${d.licenseNumber} expired on ${d.licenseExpiry}.`
              : `License ${d.licenseNumber} expires on ${d.licenseExpiry} (${licDays} days).`,
          targetNav: 'drivers',
        });
      }
    });

    return items.sort((a, b) => (a.severity === 'critical' && b.severity !== 'critical' ? -1 : 1));
  }, [state.vehicles, state.drivers]);

  return {
    ...state,
    alerts,
    referenceToday,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    addDriver,
    updateDriver,
    deleteDriver,
    createTrip,
    updateTripStatus,
    deleteTrip,
    addMaintenance,
    updateMaintenanceStatus,
    deleteMaintenance,
    addFuelRecord,
    deleteFuelRecord,
    resetSampleData,
  };
}
