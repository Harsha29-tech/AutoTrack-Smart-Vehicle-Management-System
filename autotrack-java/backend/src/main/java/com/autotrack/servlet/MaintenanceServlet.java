package com.autotrack.servlet;

import com.autotrack.dao.MaintenanceDAO;
import com.autotrack.dao.VehicleDAO;
import com.autotrack.model.MaintenanceRecord;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.sql.SQLException;
import java.time.LocalDate;

@WebServlet(name = "MaintenanceServlet", urlPatterns = {"/maintenance"})
public class MaintenanceServlet extends HttpServlet {

    private final MaintenanceDAO maintenanceDAO = new MaintenanceDAO();
    private final VehicleDAO vehicleDAO = new VehicleDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        try {
            req.setAttribute("maintenanceList", maintenanceDAO.getAllMaintenanceRecords());
            req.setAttribute("vehicles", vehicleDAO.getAllVehicles(null, null, null));
            req.setAttribute("activeNav", "maintenance");
            req.getRequestDispatcher("/maintenance.jsp").forward(req, resp);
        } catch (SQLException ex) {
            throw new ServletException("Error loading maintenance schedule.", ex);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String action = req.getParameter("action");
        try {
            if ("complete".equals(action)) {
                maintenanceDAO.completeMaintenance(Integer.parseInt(req.getParameter("maintenanceId")));
                req.getSession().setAttribute("flashSuccess", "Maintenance completed and vehicle marked Available.");
            } else if ("delete".equals(action)) {
                maintenanceDAO.deleteMaintenance(Integer.parseInt(req.getParameter("maintenanceId")));
                req.getSession().setAttribute("flashSuccess", "Maintenance record removed.");
            } else {
                MaintenanceRecord m = new MaintenanceRecord();
                m.setVehicleId(Integer.parseInt(req.getParameter("vehicleId")));
                m.setServiceDate(LocalDate.parse(req.getParameter("serviceDate")));
                m.setMaintenanceType(req.getParameter("maintenanceType").trim());
                m.setExpense(Double.parseDouble(req.getParameter("expense")));
                m.setNextServiceDate(LocalDate.parse(req.getParameter("nextServiceDate")));
                m.setServiceStatus(req.getParameter("serviceStatus"));
                m.setServiceNotes(req.getParameter("serviceNotes"));
                maintenanceDAO.addMaintenance(m);
                req.getSession().setAttribute("flashSuccess", "Service record logged.");
            }
        } catch (Exception ex) {
            req.getSession().setAttribute("flashError", "Maintenance update failed: " + ex.getMessage());
        }
        resp.sendRedirect(req.getContextPath() + "/maintenance");
    }
}
