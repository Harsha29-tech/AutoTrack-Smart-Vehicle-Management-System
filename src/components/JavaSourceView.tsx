import React, { useState } from 'react';
import { Check, Copy, Database, FolderTree, Server } from 'lucide-react';

interface SourceTab {
  id: string;
  label: string;
  path: string;
  content: string;
}

const SOURCE_TABS: SourceTab[] = [
  {
    id: 'sql',
    label: 'MySQL Schema',
    path: 'autotrack-java/database/smart_vehicle_management.sql',
    content: `CREATE DATABASE IF NOT EXISTS smart_vehicle_management;
USE smart_vehicle_management;

CREATE TABLE admin (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    department VARCHAR(80) NOT NULL DEFAULT 'Fleet Operations',
    role_title VARCHAR(80) NOT NULL DEFAULT 'Fleet Manager',
    phone VARCHAR(25) NOT NULL
);

CREATE TABLE vehicles (
    vehicle_id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_number VARCHAR(30) NOT NULL UNIQUE,
    brand VARCHAR(60) NOT NULL,
    model VARCHAR(80) NOT NULL,
    vehicle_type ENUM('Sedan','SUV','Cargo Van','Logistics Truck','Electric SUV') NOT NULL,
    registration_date DATE NOT NULL,
    fuel_type ENUM('Petrol','Diesel','Electric','Hybrid') NOT NULL,
    vehicle_status ENUM('Available','In Use','Maintenance') NOT NULL DEFAULT 'Available',
    insurance_expiry DATE NOT NULL,
    registration_expiry DATE NOT NULL,
    next_service_date DATE NOT NULL,
    odometer_km DECIMAL(10,1) NOT NULL DEFAULT 0.0,
    sample_location VARCHAR(120) NOT NULL DEFAULT 'Central Fleet Depot',
    managed_by_admin_id INT NULL,
    FOREIGN KEY (managed_by_admin_id) REFERENCES admin(admin_id) ON DELETE SET NULL
);

CREATE TABLE drivers (
    driver_id INT AUTO_INCREMENT PRIMARY KEY,
    driver_name VARCHAR(100) NOT NULL,
    contact_number VARCHAR(25) NOT NULL,
    license_number VARCHAR(40) NOT NULL UNIQUE,
    license_expiry DATE NOT NULL,
    assigned_vehicle_id INT NULL,
    driver_status ENUM('Active','On Trip','Off Duty') NOT NULL DEFAULT 'Active',
    FOREIGN KEY (assigned_vehicle_id) REFERENCES vehicles(vehicle_id) ON DELETE SET NULL
);

CREATE TABLE trips (
    trip_id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT NOT NULL,
    driver_id INT NOT NULL,
    start_location VARCHAR(120) NOT NULL,
    destination VARCHAR(120) NOT NULL,
    trip_date DATE NOT NULL,
    distance_km DECIMAL(8,2) NOT NULL,
    trip_status ENUM('Pending','Ongoing','Completed') NOT NULL DEFAULT 'Pending',
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id) ON DELETE CASCADE,
    FOREIGN KEY (driver_id) REFERENCES drivers(driver_id) ON DELETE CASCADE
);

CREATE TABLE maintenance (
    maintenance_id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT NOT NULL,
    service_date DATE NOT NULL,
    maintenance_type VARCHAR(100) NOT NULL,
    expense DECIMAL(10,2) NOT NULL,
    next_service_date DATE NOT NULL,
    service_status ENUM('Scheduled','In Progress','Completed') NOT NULL DEFAULT 'In Progress',
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id) ON DELETE CASCADE
);

CREATE TABLE fuel_records (
    fuel_id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT NOT NULL,
    fuel_type ENUM('Petrol','Diesel','Electric','Hybrid') NOT NULL,
    quantity DECIMAL(8,2) NOT NULL,
    unit_price DECIMAL(8,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    fuel_date DATE NOT NULL,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id) ON DELETE CASCADE
);`,
  },
  {
    id: 'oop',
    label: 'Java OOP Models',
    path: 'autotrack-java/backend/src/main/java/com/autotrack/model/',
    content: `// BaseEntity.java — Abstraction & Encapsulation
public abstract class BaseEntity {
    private int id;
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
    public abstract String getEntitySummary();
}

// Vehicle.java — Extends BaseEntity
public class Vehicle extends BaseEntity {
    private String vehicleNumber;
    private String brand;
    private String model;
    private String vehicleStatus;
    public int getRecommendedServiceIntervalDays() { return 180; }
    @Override
    public String getEntitySummary() {
        return vehicleNumber + " · " + brand + " " + model + " (" + vehicleStatus + ")";
    }
}

// CommercialVehicle.java — Inheritance & Polymorphism
public class CommercialVehicle extends Vehicle {
    private double maxPayloadKg;
    @Override
    public int getRecommendedServiceIntervalDays() { return 90; }
}`,
  },
  {
    id: 'jdbc',
    label: 'JDBC & Servlets',
    path: 'autotrack-java/backend/src/main/java/com/autotrack/servlet/TripServlet.java',
    content: `@WebServlet(name = "TripServlet", urlPatterns = {"/trips"})
public class TripServlet extends HttpServlet {
    private final TripDAO tripDAO = new TripDAO();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String action = req.getParameter("action");
        if ("updateStatus".equals(action)) {
            int tripId = Integer.parseInt(req.getParameter("tripId"));
            String status = req.getParameter("tripStatus");
            tripDAO.updateTripStatus(tripId, status); // Transactional sync to vehicles & drivers
        } else {
            // Verifies vehicleDAO.isVehicleAvailable() before inserting trip
            Trip t = new Trip();
            t.setVehicleId(Integer.parseInt(req.getParameter("vehicleId")));
            t.setDriverId(Integer.parseInt(req.getParameter("driverId")));
            tripDAO.createTrip(t);
        }
        resp.sendRedirect(req.getContextPath() + "/trips");
    }
}`,
  },
  {
    id: 'tomcat',
    label: 'Tomcat Setup Guide',
    path: 'autotrack-java/SETUP_GUIDE.md',
    content: `1. Install JDK 17+, Apache Maven 3.9+, MySQL 8.0+, and Apache Tomcat 10.1+.
2. Import the database schema & sample data:
   mysql -u root -p < autotrack-java/database/smart_vehicle_management.sql
3. Configure MySQL credentials in:
   autotrack-java/backend/src/main/java/com/autotrack/util/DBConnection.java
4. Build the WAR package:
   cd autotrack-java/backend && mvn clean package
5. Deploy target/autotrack.war into Tomcat's webapps/ directory and run startup.sh.
6. Visit http://localhost:8080/autotrack/ (Direct dashboard access, no sign-in required).`,
  },
];

export const JavaSourceView: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('sql');
  const [copied, setCopied] = useState(false);

  const active = SOURCE_TABS.find((t) => t.id === selectedId) ?? SOURCE_TABS[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3">
          <Database className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display text-sm font-semibold text-[#0A1628]">
              MySQL Schema &amp; Seed
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              6 normalized tables in <code className="font-mono-tabular">smart_vehicle_management</code>{' '}
              with PK/FK relations.
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3">
          <FolderTree className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display text-sm font-semibold text-[#0A1628]">
              Java Servlets, JSP &amp; JDBC
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Full OOP hierarchy, PreparedStatement DAOs, and transactional Servlets in{' '}
              <code className="font-mono-tabular">/autotrack-java</code>.
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3">
          <Server className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display text-sm font-semibold text-[#0A1628]">
              Apache Tomcat 10.1 WAR
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Configured via Maven <code className="font-mono-tabular">pom.xml</code> and{' '}
              <code className="font-mono-tabular">web.xml</code>.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto">
            {SOURCE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedId(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer autotrack-transition ${
                  selectedId === tab.id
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
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0A1628] text-white rounded-lg cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Snippet'}</span>
          </button>
        </div>

        <div className="px-4 py-2 bg-[#0F1E36] text-slate-300 text-xs font-mono-tabular border-b border-slate-800">
          {active.path}
        </div>

        <pre className="p-5 bg-[#0A1628] text-slate-100 text-xs font-mono-tabular overflow-x-auto leading-relaxed">
          <code>{active.content}</code>
        </pre>
      </div>
    </div>
  );
};
