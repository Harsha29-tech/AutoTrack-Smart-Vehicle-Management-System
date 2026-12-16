package com.autotrack.dao;

import com.autotrack.model.FuelRecord;
import com.autotrack.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class FuelDAO {

    public List<FuelRecord> getAllFuelRecords() throws SQLException {
        List<FuelRecord> list = new ArrayList<>();
        String sql = "SELECT f.*, v.vehicle_number FROM fuel_records f " +
                "JOIN vehicles v ON f.vehicle_id = v.vehicle_id " +
                "ORDER BY f.fuel_date DESC, f.fuel_id DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                FuelRecord f = new FuelRecord();
                f.setId(rs.getInt("fuel_id"));
                f.setVehicleId(rs.getInt("vehicle_id"));
                f.setVehicleNumber(rs.getString("vehicle_number"));
                f.setFuelType(rs.getString("fuel_type"));
                f.setQuantity(rs.getDouble("quantity"));
                f.setUnitPrice(rs.getDouble("unit_price"));
                f.setTotalPrice(rs.getDouble("total_price"));
                f.setFuelDate(rs.getDate("fuel_date").toLocalDate());
                f.setStationName(rs.getString("station_name"));
                list.add(f);
            }
        }
        return list;
    }

    public void addFuelRecord(FuelRecord f) throws SQLException {
        f.calculateTotalPrice();
        String sql = "INSERT INTO fuel_records (vehicle_id, fuel_type, quantity, unit_price, total_price, fuel_date, station_name) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, f.getVehicleId());
            ps.setString(2, f.getFuelType());
            ps.setDouble(3, f.getQuantity());
            ps.setDouble(4, f.getUnitPrice());
            ps.setDouble(5, f.getTotalPrice());
            ps.setDate(6, Date.valueOf(f.getFuelDate()));
            ps.setString(7, f.getStationName());
            ps.executeUpdate();
        }
    }

    public double getTotalFuelExpense() throws SQLException {
        String sql = "SELECT COALESCE(SUM(total_price), 0) AS total FROM fuel_records";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            return rs.next() ? rs.getDouble("total") : 0.0;
        }
    }

    public Map<String, Double> getVehicleWiseFuelExpenses() throws SQLException {
        Map<String, Double> map = new LinkedHashMap<>();
        String sql = "SELECT v.vehicle_number, COALESCE(SUM(f.total_price), 0) AS total_spent " +
                "FROM vehicles v LEFT JOIN fuel_records f ON v.vehicle_id = f.vehicle_id " +
                "GROUP BY v.vehicle_id, v.vehicle_number ORDER BY total_spent DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                map.put(rs.getString("vehicle_number"), rs.getDouble("total_spent"));
            }
        }
        return map;
    }

    public void deleteFuelRecord(int fuelId) throws SQLException {
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement("DELETE FROM fuel_records WHERE fuel_id = ?")) {
            ps.setInt(1, fuelId);
            ps.executeUpdate();
        }
    }
}
