export type VehicleType = 'Sedan' | 'SUV' | 'Cargo Van' | 'Logistics Truck' | 'Electric SUV';
export type FuelType = 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
export type VehicleStatus = 'Available' | 'In Use' | 'Maintenance';
export type DriverStatus = 'Active' | 'On Trip' | 'Off Duty';
export type TripStatus = 'Pending' | 'Ongoing' | 'Completed';
export type MaintenanceStatus = 'Scheduled' | 'In Progress' | 'Completed';

export type NavSection =
  | 'dashboard'
  | 'vehicles'
  | 'drivers'
  | 'trips'
  | 'maintenance'
  | 'fuel'
  | 'reports'
  | 'source';

export interface Vehicle {
  id: number;
  vehicleNumber: string;
  brand: string;
  model: string;
  vehicleType: VehicleType;
  registrationDate: string;
  fuelType: FuelType;
  vehicleStatus: VehicleStatus;
  insuranceExpiry: string;
  registrationExpiry: string;
  nextServiceDate: string;
  odometerKm: number;
  sampleLocation: string;
}

export interface Driver {
  id: number;
  driverName: string;
  contactNumber: string;
  licenseNumber: string;
  licenseExpiry: string;
  assignedVehicleId: number | null;
  driverStatus: DriverStatus;
}

export interface Trip {
  id: number;
  vehicleId: number;
  driverId: number;
  startLocation: string;
  destination: string;
  tripDate: string;
  distanceKm: number;
  tripStatus: TripStatus;
  notes: string;
}

export interface MaintenanceRecord {
  id: number;
  vehicleId: number;
  serviceDate: string;
  maintenanceType: string;
  expense: number;
  nextServiceDate: string;
  serviceStatus: MaintenanceStatus;
  serviceNotes: string;
}

export interface FuelRecord {
  id: number;
  vehicleId: number;
  fuelType: FuelType;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  fuelDate: string;
  stationName: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  category: 'Trip' | 'Maintenance' | 'Vehicle' | 'Fuel' | 'Driver';
  message: string;
}

export interface SmartAlert {
  id: string;
  severity: 'critical' | 'warning';
  category: 'Document Expiry' | 'Service Reminder' | 'License Expiry';
  title: string;
  detail: string;
  targetNav: NavSection;
}
