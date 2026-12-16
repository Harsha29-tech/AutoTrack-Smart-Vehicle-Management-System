package com.autotrack.servlet;

import com.autotrack.dao.*;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.sql.SQLException;

@WebServlet(name = "ReportServlet", urlPatterns = {"/reports"})
public class ReportServlet extends HttpServlet {

    private final VehicleDAO vehicleDAO = new VehicleDAO();
    private final DriverDAO driverDAO = new DriverDAO();
    private final TripDAO tripDAO = new TripDAO();
    private final MaintenanceDAO maintenanceDAO = new MaintenanceDAO();
    private final FuelDAO fuelDAO = new FuelDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        try {
            req.setAttribute("vehicles", vehicleDAO.getAllVehicles(null, null, null));
            req.setAttribute("drivers", driverDAO.getAllDrivers());
            req.setAttribute("trips", tripDAO.getAllTrips());
            req.setAttribute("maintenanceList", maintenanceDAO.getAllMaintenanceRecords());
            req.setAttribute("fuelRecords", fuelDAO.getAllFuelRecords());
            req.setAttribute("vehicleFuelSummary", fuelDAO.getVehicleWiseFuelExpenses());
            req.setAttribute("activeNav", "reports");
            req.getRequestDispatcher("/reports.jsp").forward(req, resp);
        } catch (SQLException ex) {
            throw new ServletException("Error generating fleet reports.", ex);
        }
    }
}
