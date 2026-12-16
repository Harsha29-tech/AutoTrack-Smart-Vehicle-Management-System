-- ============================================================================
-- AutoTrack — Smart Vehicle Management System
-- MySQL Database Schema & Sample Dataset
-- Database: smart_vehicle_management
-- ============================================================================

DROP DATABASE IF EXISTS smart_vehicle_management;
CREATE DATABASE smart_vehicle_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE smart_vehicle_management;

-- ----------------------------------------------------------------------------
-- 1. Admin Table (Organization Fleet Administrators)
-- ----------------------------------------------------------------------------
CREATE TABLE admin (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    department VARCHAR(80) NOT NULL DEFAULT 'Fleet Operations',
    role_title VARCHAR(80) NOT NULL DEFAULT 'Fleet Manager',
    phone VARCHAR(25) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. Vehicles Table
-- ----------------------------------------------------------------------------
CREATE TABLE vehicles (
    vehicle_id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_number VARCHAR(30) NOT NULL UNIQUE,
    brand VARCHAR(60) NOT NULL,
    model VARCHAR(80) NOT NULL,
    vehicle_type ENUM('Sedan', 'SUV', 'Cargo Van', 'Logistics Truck', 'Electric SUV') NOT NULL,
    registration_date DATE NOT NULL,
    fuel_type ENUM('Petrol', 'Diesel', 'Electric', 'Hybrid') NOT NULL,
    vehicle_status ENUM('Available', 'In Use', 'Maintenance') NOT NULL DEFAULT 'Available',
    insurance_expiry DATE NOT NULL,
    registration_expiry DATE NOT NULL,
    next_service_date DATE NOT NULL,
    odometer_km DECIMAL(10, 1) NOT NULL DEFAULT 0.0,
    sample_location VARCHAR(120) NOT NULL DEFAULT 'Central Fleet Depot - Bay A',
    managed_by_admin_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_vehicles_admin
        FOREIGN KEY (managed_by_admin_id) REFERENCES admin(admin_id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. Drivers Table
-- ----------------------------------------------------------------------------
CREATE TABLE drivers (
    driver_id INT AUTO_INCREMENT PRIMARY KEY,
    driver_name VARCHAR(100) NOT NULL,
    contact_number VARCHAR(25) NOT NULL,
    license_number VARCHAR(40) NOT NULL UNIQUE,
    license_expiry DATE NOT NULL,
    assigned_vehicle_id INT NULL,
    driver_status ENUM('Active', 'On Trip', 'Off Duty') NOT NULL DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_drivers_vehicle
        FOREIGN KEY (assigned_vehicle_id) REFERENCES vehicles(vehicle_id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. Trips Table
-- ----------------------------------------------------------------------------
CREATE TABLE trips (
    trip_id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT NOT NULL,
    driver_id INT NOT NULL,
    start_location VARCHAR(120) NOT NULL,
    destination VARCHAR(120) NOT NULL,
    trip_date DATE NOT NULL,
    distance_km DECIMAL(8, 2) NOT NULL CHECK (distance_km > 0),
    trip_status ENUM('Pending', 'Ongoing', 'Completed') NOT NULL DEFAULT 'Pending',
    notes VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_trips_vehicle
        FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_trips_driver
        FOREIGN KEY (driver_id) REFERENCES drivers(driver_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. Maintenance Table
-- ----------------------------------------------------------------------------
CREATE TABLE maintenance (
    maintenance_id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT NOT NULL,
    service_date DATE NOT NULL,
    maintenance_type VARCHAR(100) NOT NULL,
    expense DECIMAL(10, 2) NOT NULL CHECK (expense >= 0),
    next_service_date DATE NOT NULL,
    service_status ENUM('Scheduled', 'In Progress', 'Completed') NOT NULL DEFAULT 'In Progress',
    service_notes VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_maintenance_vehicle
        FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. Fuel Records Table
-- ----------------------------------------------------------------------------
CREATE TABLE fuel_records (
    fuel_id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT NOT NULL,
    fuel_type ENUM('Petrol', 'Diesel', 'Electric', 'Hybrid') NOT NULL,
    quantity DECIMAL(8, 2) NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(8, 2) NOT NULL CHECK (unit_price >= 0),
    total_price DECIMAL(10, 2) NOT NULL CHECK (total_price >= 0),
    fuel_date DATE NOT NULL,
    station_name VARCHAR(120) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_fuel_vehicle
        FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Indexes for common search & filter operations
CREATE INDEX idx_vehicles_status ON vehicles(vehicle_status);
CREATE INDEX idx_vehicles_type ON vehicles(vehicle_type);
CREATE INDEX idx_trips_status ON trips(trip_status);
CREATE INDEX idx_trips_date ON trips(trip_date);
CREATE INDEX idx_fuel_date ON fuel_records(fuel_date);

-- ============================================================================
-- Sample Seed Data
-- ============================================================================

INSERT INTO admin (full_name, email, department, role_title, phone) VALUES
('Arjun Mehta', 'fleet.ops@autotrack.org', 'Corporate Fleet Operations', 'Operations Lead', '+1-555-0101');

INSERT INTO vehicles (
    vehicle_number, brand, model, vehicle_type, registration_date, fuel_type,
    vehicle_status, insurance_expiry, registration_expiry, next_service_date,
    odometer_km, sample_location, managed_by_admin_id
) VALUES
('AT-1042', 'Mercedes-Benz', 'E-Class Fleet', 'Sedan', '2024-03-14', 'Hybrid', 'Available', '2027-06-15', '2027-03-14', '2027-01-12', 28450.0, 'North Wing Executive Lot', 1),
('AT-2089', 'Mercedes-Benz', 'Sprinter 2500', 'Cargo Van', '2023-08-22', 'Diesel', 'In Use', '2026-12-28', '2027-08-22', '2026-12-24', 64120.5, 'Route 9 East Logistics Corridor (Sample)', 1),
('AT-3310', 'Tesla', 'Model Y Long Range', 'Electric SUV', '2025-01-10', 'Electric', 'Available', '2027-09-10', '2028-01-10', '2027-02-20', 14290.0, 'EV Charging Bay 04 - HQ', 1),
('AT-4405', 'Freightliner', 'M2 106 Box', 'Logistics Truck', '2022-11-04', 'Diesel', 'Maintenance', '2026-12-05', '2027-11-04', '2026-12-18', 112840.0, 'Service Workshop Bay 02', 1),
('AT-5120', 'Toyota', 'Camry Hybrid', 'Sedan', '2024-06-19', 'Hybrid', 'In Use', '2027-05-01', '2027-06-19', '2027-01-05', 33910.0, 'Downtown Regional Hub (Sample)', 1),
('AT-6078', 'Ford', 'E-Transit Cargo', 'Cargo Van', '2025-04-02', 'Electric', 'Available', '2027-04-02', '2028-04-02', '2026-12-22', 9840.0, 'Central Fleet Depot - Bay C', 1),
('AT-7791', 'Volvo', 'XC60 Recharge', 'SUV', '2023-12-12', 'Hybrid', 'Available', '2026-12-26', '2026-12-12', '2027-03-15', 45100.0, 'South Gate Pool Lot', 1);

INSERT INTO drivers (driver_name, contact_number, license_number, license_expiry, assigned_vehicle_id, driver_status) VALUES
('Marcus Vance', '+1-555-2301', 'DL-99402-CA', '2028-07-15', 2, 'On Trip'),
('Elena Rostova', '+1-555-2304', 'DL-88120-CA', '2027-11-30', 5, 'On Trip'),
('David Chen', '+1-555-2309', 'DL-77412-TX', '2028-02-19', 1, 'Active'),
('Priya Nair', '+1-555-2315', 'DL-65901-NY', '2027-09-08', 3, 'Active'),
('Samuel Okafor', '+1-555-2322', 'DL-54390-WA', '2027-04-14', 6, 'Active'),
('Carlos Mendez', '+1-555-2330', 'DL-41028-FL', '2026-12-29', NULL, 'Off Duty');

INSERT INTO trips (vehicle_id, driver_id, start_location, destination, trip_date, distance_km, trip_status, notes) VALUES
(2, 1, 'Central Logistics Hub', 'Port Terminal Warehouse B', '2026-12-16', 142.50, 'Ongoing', 'Priority cold-chain cargo transfer'),
(5, 2, 'HQ Executive Campus', 'Downtown Convention Center', '2026-12-16', 38.40, 'Ongoing', 'Regional partner delegation shuttle'),
(1, 3, 'North Wing Lot', 'Airport Cargo Annex', '2026-12-14', 64.20, 'Completed', 'Document courier dispatch'),
(3, 4, 'HQ EV Bay 04', 'Westside Tech Park', '2026-12-12', 52.80, 'Completed', 'Site inspection team transport'),
(6, 5, 'Central Depot Bay C', 'East Metro Distribution', '2026-12-18', 88.00, 'Pending', 'Scheduled morning parts delivery'),
(7, 3, 'South Gate Pool Lot', 'North Industrial Corridor', '2026-12-10', 115.60, 'Completed', 'Quarterly branch audit route');

INSERT INTO maintenance (vehicle_id, service_date, maintenance_type, expense, next_service_date, service_status, service_notes) VALUES
(4, '2026-12-15', 'Brake & Hydraulic Overhaul', 24500.00, '2027-03-15', 'In Progress', 'Front caliper replacement and air-brake calibration'),
(2, '2026-10-18', 'Diesel Engine Oil & Filter', 6800.00, '2026-12-24', 'Completed', '15,000 km scheduled interval service'),
(1, '2026-11-02', 'Tire Rotation & Alignment', 4200.00, '2027-01-12', 'Completed', '4-wheel laser alignment verified'),
(6, '2026-09-20', 'Battery Thermal Coolant Check', 5400.00, '2026-12-22', 'Scheduled', 'Upcoming 10,000 km EV drivetrain inspection'),
(5, '2026-10-28', 'Hybrid Inverter Diagnostics', 3900.00, '2027-01-05', 'Completed', 'Routine electrical system check');

INSERT INTO fuel_records (vehicle_id, fuel_type, quantity, unit_price, total_price, fuel_date, station_name) VALUES
(2, 'Diesel', 68.50, 92.40, 6329.40, '2026-12-15', 'Metro Fleet Fuel Depot'),
(4, 'Diesel', 110.00, 91.80, 10098.00, '2026-12-08', 'Highway Commercial Station #4'),
(5, 'Hybrid', 36.20, 103.50, 3746.70, '2026-12-14', 'City Center Fuel Point'),
(1, 'Hybrid', 42.00, 103.50, 4347.00, '2026-12-11', 'Northside Energy Hub'),
(3, 'Electric', 54.00, 14.50, 783.00, '2026-12-13', 'HQ Supercharger Bay 04'),
(6, 'Electric', 61.50, 14.50, 891.75, '2026-12-10', 'Depot Fast Charge Point'),
(7, 'Hybrid', 48.00, 104.20, 5001.60, '2026-12-09', 'South Gate Petro');
