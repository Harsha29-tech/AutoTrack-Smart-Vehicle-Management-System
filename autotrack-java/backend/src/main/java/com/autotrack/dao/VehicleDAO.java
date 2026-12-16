package com.autotrack.dao;

import com.autotrack.model.CommercialVehicle;
import com.autotrack.model.Vehicle;
import com.autotrack.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class VehicleDAO {

    public List<Vehicle> getAllVehicles(String keyword, String statusFilter, String typeFilter) throws SQLException {
        List<Vehicle> list = new ArrayList<>();
        StringBuilder sql = new StringBuilder("SELECT * FROM vehicles WHERE 1=1");
        List<Object> params = new ArrayList<>();

        if (keyword != null && !keyword.trim().isEmpty()) {
            sql.append(" AND (vehicle_number LIKE ? OR model LIKE ? OR brand LIKE ?)");
            String like = "%" + keyword.trim() + "%";
            params.add(like);
            params.add(like);
            params.add(like);
        }
        if (statusFilter != null && !statusFilter.trim().isEmpty() && !"All".equalsIgnoreCase(statusFilter)) {
            sql.append(" AND vehicle_status = ?");
            params.add(statusFilter.trim());
        }
        if (typeFilter != null && !typeFilter.trim().isEmpty() && !"All".equalsIgnoreCase(typeFilter)) {
            sql.append(" AND vehicle_type = ?");
            params.add(typeFilter.trim());
        }
        sql.append(" ORDER BY vehicle_id DESC");

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql.toString())) {
            for (int i = 0; i < params.size(); i++) {
                ps.setObject(i + 1, params.get(i));
            }
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(mapRow(rs));
                }
            }
        }
        return list;
    }

    public Vehicle getVehicleById(int id) throws SQLException {
        String sql = "SELECT * FROM vehicles WHERE vehicle_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapRow(rs);
                }
            }
        }
        return null;
    }

    public boolean isVehicleAvailable(int vehicleId) throws SQLException {
        String sql = "SELECT vehicle_status FROM vehicles WHERE vehicle_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, vehicleId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() && "Available".equalsIgnoreCase(rs.getString("vehicle_status"));
            }
        }
    }

    public void addVehicle(Vehicle v) throws SQLException {
        String sql = "INSERT INTO vehicles (vehicle_number, brand, model, vehicle_type, registration_date, " +
                "fuel_type, vehicle_status, insurance_expiry, registration_expiry, next_service_date, odometer_km, sample_location) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, v.getVehicleNumber());
            ps.setString(2, v.getBrand());
            ps.setString(3, v.getModel());
            ps.setString(4, v.getVehicleType());
            ps.setDate(5, Date.valueOf(v.getRegistrationDate()));
            ps.setString(6, v.getFuelType());
            ps.setString(7, v.getVehicleStatus());
            ps.setDate(8, Date.valueOf(v.getInsuranceExpiry()));
            ps.setDate(9, Date.valueOf(v.getRegistrationExpiry()));
            ps.setDate(10, Date.valueOf(v.getNextServiceDate()));
            ps.setDouble(11, v.getOdometerKm());
            ps.setString(12, v.getSampleLocation());
            ps.executeUpdate();
        }
    }

    public void updateVehicle(Vehicle v) throws SQLException {
        String sql = "UPDATE vehicles SET vehicle_number=?, brand=?, model=?, vehicle_type=?, registration_date=?, " +
                "fuel_type=?, vehicle_status=?, insurance_expiry=?, registration_expiry=?, next_service_date=?, " +
                "odometer_km=?, sample_location=? WHERE vehicle_id=?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, v.getVehicleNumber());
            ps.setString(2, v.getBrand());
            ps.setString(3, v.getModel());
            ps.setString(4, v.getVehicleType());
            ps.setDate(5, Date.valueOf(v.getRegistrationDate()));
            ps.setString(6, v.getFuelType());
            ps.setString(7, v.getVehicleStatus());
            ps.setDate(8, Date.valueOf(v.getInsuranceExpiry()));
            ps.setDate(9, Date.valueOf(v.getRegistrationExpiry()));
            ps.setDate(10, Date.valueOf(v.getNextServiceDate()));
            ps.setDouble(11, v.getOdometerKm());
            ps.setString(12, v.getSampleLocation());
            ps.setInt(13, v.getId());
            ps.executeUpdate();
        }
    }

    public void deleteVehicle(int vehicleId) throws SQLException {
        String sql = "DELETE FROM vehicles WHERE vehicle_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, vehicleId);
            ps.executeUpdate();
        }
    }

    public void updateVehicleStatus(Connection conn, int vehicleId, String status) throws SQLException {
        String sql = "UPDATE vehicles SET vehicle_status = ? WHERE vehicle_id = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, status);
            ps.setInt(2, vehicleId);
            ps.executeUpdate();
        }
    }

    public List<Vehicle> getExpiringDocumentVehicles(int withinDays) throws SQLException {
        List<Vehicle> list = new ArrayList<>();
        String sql = "SELECT * FROM vehicles WHERE insurance_expiry <= DATE_ADD(CURDATE(), INTERVAL ? DAY) " +
                "OR registration_expiry <= DATE_ADD(CURDATE(), INTERVAL ? DAY) ORDER BY insurance_expiry ASC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, withinDays);
            ps.setInt(2, withinDays);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(mapRow(rs));
                }
            }
        }
        return list;
    }

    private Vehicle mapRow(ResultSet rs) throws SQLException {
        String type = rs.getString("vehicle_type");
        Vehicle v = ("Cargo Van".equals(type) || "Logistics Truck".equals(type))
                ? new CommercialVehicle()
                : new Vehicle();
        v.setId(rs.getInt("vehicle_id"));
        v.setVehicleNumber(rs.getString("vehicle_number"));
        v.setBrand(rs.getString("brand"));
        v.setModel(rs.getString("model"));
        v.setVehicleType(type);
        v.setRegistrationDate(rs.getDate("registration_date").toLocalDate());
        v.setFuelType(rs.getString("fuel_type"));
        v.setVehicleStatus(rs.getString("vehicle_status"));
        v.setInsuranceExpiry(rs.getDate("insurance_expiry").toLocalDate());
        v.setRegistrationExpiry(rs.getDate("registration_expiry").toLocalDate());
        v.setNextServiceDate(rs.getDate("next_service_date").toLocalDate());
        v.setOdometerKm(rs.getDouble("odometer_km"));
        v.setSampleLocation(rs.getString("sample_location"));
        v.setCreatedAt(rs.getTimestamp("created_at"));
        return v;
    }
}
