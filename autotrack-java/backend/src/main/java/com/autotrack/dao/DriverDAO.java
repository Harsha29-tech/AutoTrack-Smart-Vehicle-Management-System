package com.autotrack.dao;

import com.autotrack.model.Driver;
import com.autotrack.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class DriverDAO {

    public List<Driver> getAllDrivers() throws SQLException {
        List<Driver> list = new ArrayList<>();
        String sql = "SELECT d.*, CONCAT(v.vehicle_number, ' · ', v.brand, ' ', v.model) AS vehicle_label " +
                "FROM drivers d LEFT JOIN vehicles v ON d.assigned_vehicle_id = v.vehicle_id " +
                "ORDER BY d.driver_id DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                list.add(mapRow(rs));
            }
        }
        return list;
    }

    public void addDriver(Driver d) throws SQLException {
        String sql = "INSERT INTO drivers (driver_name, contact_number, license_number, license_expiry, assigned_vehicle_id, driver_status) " +
                "VALUES (?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, d.getDriverName());
            ps.setString(2, d.getContactNumber());
            ps.setString(3, d.getLicenseNumber());
            ps.setDate(4, Date.valueOf(d.getLicenseExpiry()));
            if (d.getAssignedVehicleId() != null && d.getAssignedVehicleId() > 0) {
                ps.setInt(5, d.getAssignedVehicleId());
            } else {
                ps.setNull(5, Types.INTEGER);
            }
            ps.setString(6, d.getDriverStatus());
            ps.executeUpdate();
        }
    }

    public void updateDriver(Driver d) throws SQLException {
        String sql = "UPDATE drivers SET driver_name=?, contact_number=?, license_number=?, license_expiry=?, " +
                "assigned_vehicle_id=?, driver_status=? WHERE driver_id=?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, d.getDriverName());
            ps.setString(2, d.getContactNumber());
            ps.setString(3, d.getLicenseNumber());
            ps.setDate(4, Date.valueOf(d.getLicenseExpiry()));
            if (d.getAssignedVehicleId() != null && d.getAssignedVehicleId() > 0) {
                ps.setInt(5, d.getAssignedVehicleId());
            } else {
                ps.setNull(5, Types.INTEGER);
            }
            ps.setString(6, d.getDriverStatus());
            ps.setInt(7, d.getId());
            ps.executeUpdate();
        }
    }

    public void deleteDriver(int driverId) throws SQLException {
        String sql = "DELETE FROM drivers WHERE driver_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, driverId);
            ps.executeUpdate();
        }
    }

    private Driver mapRow(ResultSet rs) throws SQLException {
        Driver d = new Driver();
        d.setId(rs.getInt("driver_id"));
        d.setDriverName(rs.getString("driver_name"));
        d.setContactNumber(rs.getString("contact_number"));
        d.setLicenseNumber(rs.getString("license_number"));
        d.setLicenseExpiry(rs.getDate("license_expiry").toLocalDate());
        int vid = rs.getInt("assigned_vehicle_id");
        d.setAssignedVehicleId(rs.wasNull() ? null : vid);
        d.setAssignedVehicleLabel(rs.getString("vehicle_label"));
        d.setDriverStatus(rs.getString("driver_status"));
        d.setCreatedAt(rs.getTimestamp("created_at"));
        return d;
    }
}
