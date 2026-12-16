package com.autotrack.dao;

import com.autotrack.model.MaintenanceRecord;
import com.autotrack.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class MaintenanceDAO {

    private final VehicleDAO vehicleDAO = new VehicleDAO();

    public List<MaintenanceRecord> getAllMaintenanceRecords() throws SQLException {
        List<MaintenanceRecord> list = new ArrayList<>();
        String sql = "SELECT m.*, v.vehicle_number FROM maintenance m " +
                "JOIN vehicles v ON m.vehicle_id = v.vehicle_id " +
                "ORDER BY m.service_date DESC, m.maintenance_id DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                MaintenanceRecord m = new MaintenanceRecord();
                m.setId(rs.getInt("maintenance_id"));
                m.setVehicleId(rs.getInt("vehicle_id"));
                m.setVehicleNumber(rs.getString("vehicle_number"));
                m.setServiceDate(rs.getDate("service_date").toLocalDate());
                m.setMaintenanceType(rs.getString("maintenance_type"));
                m.setExpense(rs.getDouble("expense"));
                m.setNextServiceDate(rs.getDate("next_service_date").toLocalDate());
                m.setServiceStatus(rs.getString("service_status"));
                m.setServiceNotes(rs.getString("service_notes"));
                list.add(m);
            }
        }
        return list;
    }

    public void addMaintenance(MaintenanceRecord m) throws SQLException {
        try (Connection conn = DBConnection.getConnection()) {
            conn.setAutoCommit(false);
            try {
                String sql = "INSERT INTO maintenance (vehicle_id, service_date, maintenance_type, expense, next_service_date, service_status, service_notes) " +
                        "VALUES (?, ?, ?, ?, ?, ?, ?)";
                try (PreparedStatement ps = conn.prepareStatement(sql)) {
                    ps.setInt(1, m.getVehicleId());
                    ps.setDate(2, Date.valueOf(m.getServiceDate()));
                    ps.setString(3, m.getMaintenanceType());
                    ps.setDouble(4, m.getExpense());
                    ps.setDate(5, Date.valueOf(m.getNextServiceDate()));
                    ps.setString(6, m.getServiceStatus());
                    ps.setString(7, m.getServiceNotes());
                    ps.executeUpdate();
                }

                try (PreparedStatement vps = conn.prepareStatement("UPDATE vehicles SET next_service_date = ? WHERE vehicle_id = ?")) {
                    vps.setDate(1, Date.valueOf(m.getNextServiceDate()));
                    vps.setInt(2, m.getVehicleId());
                    vps.executeUpdate();
                }

                if ("In Progress".equalsIgnoreCase(m.getServiceStatus())) {
                    vehicleDAO.updateVehicleStatus(conn, m.getVehicleId(), "Maintenance");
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

    public void completeMaintenance(int maintenanceId) throws SQLException {
        try (Connection conn = DBConnection.getConnection()) {
            conn.setAutoCommit(false);
            try {
                int vehicleId = -1;
                try (PreparedStatement ps = conn.prepareStatement("SELECT vehicle_id FROM maintenance WHERE maintenance_id = ?")) {
                    ps.setInt(1, maintenanceId);
                    try (ResultSet rs = ps.executeQuery()) {
                        if (rs.next()) vehicleId = rs.getInt("vehicle_id");
                    }
                }
                try (PreparedStatement ups = conn.prepareStatement("UPDATE maintenance SET service_status = 'Completed' WHERE maintenance_id = ?")) {
                    ups.setInt(1, maintenanceId);
                    ups.executeUpdate();
                }
                if (vehicleId != -1) {
                    vehicleDAO.updateVehicleStatus(conn, vehicleId, "Available");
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

    public void deleteMaintenance(int maintenanceId) throws SQLException {
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement("DELETE FROM maintenance WHERE maintenance_id = ?")) {
            ps.setInt(1, maintenanceId);
            ps.executeUpdate();
        }
    }
}
