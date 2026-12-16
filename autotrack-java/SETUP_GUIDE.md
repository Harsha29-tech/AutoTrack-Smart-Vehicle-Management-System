# AutoTrack — Smart Vehicle Management System (Java, Servlets, JSP, JDBC & MySQL)

## Project Structure

```text
autotrack-java/
├── database/
│   └── smart_vehicle_management.sql      # MySQL schema + sample fleet, driver, trip, maintenance, fuel data
├── backend/
│   ├── pom.xml                           # Maven WAR configuration (Jakarta Servlet 6, JSTL, MySQL Connector/J)
│   └── src/main/java/com/autotrack/
│       ├── util/DBConnection.java        # JDBC MySQL connection utility
│       ├── model/                        # OOP domain hierarchy (BaseEntity, Vehicle, CommercialVehicle, Driver, Trip, MaintenanceRecord, FuelRecord)
│       ├── dao/                          # JDBC Data Access Objects with PreparedStatements & transaction sync
│       └── servlet/                      # HTTP Servlets (Dashboard, Vehicle, Driver, Trip, Maintenance, Fuel, Report)
└── frontend/
    ├── WEB-INF/web.xml                   # Direct entry to /dashboard (no sign-in required)
    ├── css/autotrack.css                 # Dark navy, electric blue, and white responsive stylesheet
    ├── js/autotrack.js                   # Client-side validation helpers
    ├── _layout_start.jspf / _layout_end.jspf
    └── dashboard.jsp, vehicles.jsp, drivers.jsp, trips.jsp, maintenance.jsp, fuel.jsp, reports.jsp
```

---

## Step 1: Install Required Dependencies

1. **Java JDK 17+** — Install Eclipse Temurin / OpenJDK 17 or higher and verify `java -version`.
2. **Apache Maven 3.9+** — Install Maven and verify `mvn -version`.
3. **MySQL Server 8.0+** — Install MySQL Community Server and start the MySQL service.
4. **Apache Tomcat 10.1+** (Jakarta EE 10 compatible) — Download and extract Apache Tomcat 10.1.

---

## Step 2: Configure the MySQL Database

1. Log in to MySQL:
   ```bash
   mysql -u root -p
   ```
2. Import the SQL script:
   ```bash
   mysql -u root -p < autotrack-java/database/smart_vehicle_management.sql
   ```
3. Verify the tables and sample records:
   ```sql
   USE smart_vehicle_management;
   SHOW TABLES;
   SELECT vehicle_number, brand, model, vehicle_status FROM vehicles;
   ```
4. Update your MySQL credentials in `autotrack-java/backend/src/main/java/com/autotrack/util/DBConnection.java` (or pass JVM properties `-Dautotrack.db.user=root -Dautotrack.db.password=YOUR_PASSWORD` in Tomcat's `CATALINA_OPTS`).

---

## Step 3: Build & Deploy on Apache Tomcat

1. Build the WAR package using Maven:
   ```bash
   cd autotrack-java/backend
   mvn clean package
   ```
2. Copy the generated `target/autotrack.war` into Tomcat's `webapps/` folder:
   ```bash
   cp target/autotrack.war /path/to/apache-tomcat-10.1/webapps/
   ```
3. Start Apache Tomcat:
   ```bash
   /path/to/apache-tomcat-10.1/bin/startup.sh
   ```
4. Open AutoTrack directly in your browser (no login required):
   ```text
   http://localhost:8080/autotrack/
   ```

---

## Step 4: Feature Verification Checklist

- **Dashboard**: Check live counts of total, available, in-use, and maintenance vehicles, driver count, recent trips, and document expiry alerts.
- **Vehicle Management**: Add a new vehicle, search by vehicle number/model, filter by status/type, and delete a record.
- **Driver Management**: Add a driver, assign an existing vehicle, and remove records.
- **Trip Management**: Notice only `Available` vehicles appear in the trip assignment dropdown. Setting a trip to `Ongoing` automatically marks the vehicle `In Use`; changing it to `Completed` restores `Available` and increments odometer distance.
- **Maintenance Management**: Logging `In Progress` maintenance automatically sets the vehicle to `Maintenance`; clicking `Mark Completed` restores `Available`.
- **Fuel & Reports**: Log a fuel purchase to verify automatic total calculation and updated vehicle-wise fuel reports.
