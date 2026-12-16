package com.autotrack.dao;

import com.autotrack.util.DBConnection;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.HashMap;
import java.util.Map;

public class DashboardDAO {

    public Map<String, Object> getDashboardMetrics() throws SQLException {
        Map<String, Object> metrics = new HashMap<>();
        try (Connection conn = DBConnection.getConnection()) {
            metrics.put("totalVehicles", queryCount(conn, "SELECT COUNT(*) FROM vehicles"));
            metrics.put("availableVehicles", queryCount(conn, "SELECT COUNT(*) FROM vehicles WHERE vehicle_status = 'Available'"));
            metrics.put("inUseVehicles", queryCount(conn, "SELECT COUNT(*) FROM vehicles WHERE vehicle_status = 'In Use'"));
            metrics.put("maintenanceVehicles", queryCount(conn, "SELECT COUNT(*) FROM vehicles WHERE vehicle_status = 'Maintenance'"));
            metrics.put("totalDrivers", queryCount(conn, "SELECT COUNT(*) FROM drivers"));
            metrics.put("totalFuelCost", querySum(conn, "SELECT COALESCE(SUM(total_price), 0) FROM fuel_records"));
            metrics.put("totalMaintenanceCost", querySum(conn, "SELECT COALESCE(SUM(expense), 0) FROM maintenance"));
        }
        return metrics;
    }

    private int queryCount(Connection conn, String sql) throws SQLException {
        try (PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            return rs.next() ? rs.getInt(1) : 0;
        }
    }

    private double querySum(Connection conn, String sql) throws SQLException {
        try (PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            return rs.next() ? rs.getDouble(1) : 0.0;
        }
    }
}
