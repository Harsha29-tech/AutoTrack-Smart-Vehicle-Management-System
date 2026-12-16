package com.autotrack.dao;

import com.autotrack.model.Trip;
import com.autotrack.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class TripDAO {

    private final VehicleDAO vehicleDAO = new VehicleDAO();

    public List<Trip> getAllTrips() throws SQLException {
        List<Trip> list = new ArrayList<>();
        String sql = "SELECT t.*, v.vehicle_number, d.driver_name FROM trips t " +
                "JOIN vehicles v ON t.vehicle_id = v.vehicle_id " +
                "JOIN drivers d ON t.driver_id = d.driver_id " +
                "ORDER BY t.trip_date DESC, t.trip_id DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                Trip t = new Trip();
                t.setId(rs.getInt("trip_id"));
                t.setVehicleId(rs.getInt("vehicle_id"));
                t.setDriverId(rs.getInt("driver_id"));
                t.setVehicleNumber(rs.getString("vehicle_number"));
                t.setDriverName(rs.getString("driver_name"));
                t.setStartLocation(rs.getString("start_location"));
                t.setDestination(rs.getString("destination"));
                t.setTripDate(rs.getDate("trip_date").toLocalDate());
                t.setDistanceKm(rs.getDouble("distance_km"));
                t.setTripStatus(rs.getString("trip_status"));
                t.setNotes(rs.getString("notes"));
                list.add(t);
            }
        }
        return list;
    }

    /**
     * Verifies vehicle availability before assigning a trip and automatically
     * updates vehicle status when trip is Ongoing.
     */
    public void createTrip(Trip t) throws SQLException {
        try (Connection conn = DBConnection.getConnection()) {
            conn.setAutoCommit(false);
            try {
                if (!vehicleDAO.isVehicleAvailable(t.getVehicleId())) {
                    throw new IllegalStateException("Selected vehicle is currently not Available for trip assignment.");
                }

                String sql = "INSERT INTO trips (vehicle_id, driver_id, start_location, destination, trip_date, distance_km, trip_status, notes) " +
                        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
                try (PreparedStatement ps = conn.prepareStatement(sql)) {
                    ps.setInt(1, t.getVehicleId());
                    ps.setInt(2, t.getDriverId());
                    ps.setString(3, t.getStartLocation());
                    ps.setString(4, t.getDestination());
                    ps.setDate(5, Date.valueOf(t.getTripDate()));
                    ps.setDouble(6, t.getDistanceKm());
                    ps.setString(7, t.getTripStatus());
                    ps.setString(8, t.getNotes());
                    ps.executeUpdate();
                }

                if ("Ongoing".equalsIgnoreCase(t.getTripStatus())) {
                    vehicleDAO.updateVehicleStatus(conn, t.getVehicleId(), "In Use");
                    try (PreparedStatement dps = conn.prepareStatement("UPDATE drivers SET driver_status = 'On Trip' WHERE driver_id = ?")) {
                        dps.setInt(1, t.getDriverId());
                        dps.executeUpdate();
                    }
                }
                conn.commit();
            } catch (Exception ex) {
                conn.rollback();
                if (ex instanceof SQLException) throw (SQLException) ex;
                throw new SQLException(ex.getMessage(), ex);
            } finally {
                conn.setAutoCommit(true);
            }
        }
    }

    /**
     * Updates trip status and automatically synchronizes vehicle & driver availability.
     */
    public void updateTripStatus(int tripId, String newStatus) throws SQLException {
        try (Connection conn = DBConnection.getConnection()) {
            conn.setAutoCommit(false);
            try {
                int vehicleId = -1;
                int driverId = -1;
                double distanceKm = 0;

                try (PreparedStatement selectPs = conn.prepareStatement("SELECT vehicle_id, driver_id, distance_km FROM trips WHERE trip_id = ?")) {
                    selectPs.setInt(1, tripId);
                    try (ResultSet rs = selectPs.executeQuery()) {
                        if (rs.next()) {
                            vehicleId = rs.getInt("vehicle_id");
                            driverId = rs.getInt("driver_id");
                            distanceKm = rs.getDouble("distance_km");
                        }
                    }
                }

                if (vehicleId == -1) {
                    throw new SQLException("Trip not found.");
                }

                try (PreparedStatement updatePs = conn.prepareStatement("UPDATE trips SET trip_status = ? WHERE trip_id = ?")) {
                    updatePs.setString(1, newStatus);
                    updatePs.setInt(2, tripId);
                    updatePs.executeUpdate();
                }

                if ("Ongoing".equalsIgnoreCase(newStatus)) {
                    vehicleDAO.updateVehicleStatus(conn, vehicleId, "In Use");
                    try (PreparedStatement dps = conn.prepareStatement("UPDATE drivers SET driver_status = 'On Trip' WHERE driver_id = ?")) {
                        dps.setInt(1, driverId);
                        dps.executeUpdate();
                    }
                } else if ("Completed".equalsIgnoreCase(newStatus)) {
                    vehicleDAO.updateVehicleStatus(conn, vehicleId, "Available");
                    try (PreparedStatement odoPs = conn.prepareStatement("UPDATE vehicles SET odometer_km = odometer_km + ? WHERE vehicle_id = ?")) {
                        odoPs.setDouble(1, distanceKm);
                        odoPs.setInt(2, vehicleId);
                        odoPs.executeUpdate();
                    }
                    try (PreparedStatement dps = conn.prepareStatement("UPDATE drivers SET driver_status = 'Active' WHERE driver_id = ?")) {
                        dps.setInt(1, driverId);
                        dps.executeUpdate();
                    }
                }
                conn.commit();
            } catch (Exception ex) {
                conn.rollback();
                throw new SQLException(ex.getMessage(), ex);
            } finally {
                conn.setAutoCommit(true);
            }
        }
    }

    public void deleteTrip(int tripId) throws SQLException {
        String sql = "DELETE FROM trips WHERE trip_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, tripId);
            ps.executeUpdate();
        }
    }
}
