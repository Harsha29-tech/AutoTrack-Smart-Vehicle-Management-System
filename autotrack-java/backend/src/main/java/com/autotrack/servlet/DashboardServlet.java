package com.autotrack.servlet;

import com.autotrack.dao.*;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.sql.SQLException;

@WebServlet(name = "DashboardServlet", urlPatterns = {"/dashboard"})
public class DashboardServlet extends HttpServlet {

    private final DashboardDAO dashboardDAO = new DashboardDAO();
    private final VehicleDAO vehicleDAO = new VehicleDAO();
    private final TripDAO tripDAO = new TripDAO();
    private final MaintenanceDAO maintenanceDAO = new MaintenanceDAO();
    private final FuelDAO fuelDAO = new FuelDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        try {
            req.setAttribute("metrics", dashboardDAO.getDashboardMetrics());
            req.setAttribute("expiringVehicles", vehicleDAO.getExpiringDocumentVehicles(30));
            req.setAttribute("recentTrips", tripDAO.getAllTrips());
            req.setAttribute("maintenanceList", maintenanceDAO.getAllMaintenanceRecords());
            req.setAttribute("fuelByVehicle", fuelDAO.getVehicleWiseFuelExpenses());
            req.setAttribute("activeNav", "dashboard");
            req.getRequestDispatcher("/dashboard.jsp").forward(req, resp);
        } catch (SQLException ex) {
            throw new ServletException("Unable to load AutoTrack dashboard metrics.", ex);
        }
    }
}
