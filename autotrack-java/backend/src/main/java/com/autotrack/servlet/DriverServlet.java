package com.autotrack.servlet;

import com.autotrack.dao.DriverDAO;
import com.autotrack.dao.VehicleDAO;
import com.autotrack.model.Driver;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.sql.SQLException;
import java.time.LocalDate;

@WebServlet(name = "DriverServlet", urlPatterns = {"/drivers"})
public class DriverServlet extends HttpServlet {

    private final DriverDAO driverDAO = new DriverDAO();
    private final VehicleDAO vehicleDAO = new VehicleDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        try {
            req.setAttribute("drivers", driverDAO.getAllDrivers());
            req.setAttribute("vehicles", vehicleDAO.getAllVehicles(null, null, null));
            req.setAttribute("activeNav", "drivers");
            req.getRequestDispatcher("/drivers.jsp").forward(req, resp);
        } catch (SQLException ex) {
            throw new ServletException("Error loading driver records.", ex);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String action = req.getParameter("action");
        try {
            if ("delete".equals(action)) {
                driverDAO.deleteDriver(Integer.parseInt(req.getParameter("driverId")));
                req.getSession().setAttribute("flashSuccess", "Driver record deleted.");
            } else {
                Driver d = new Driver();
                d.setDriverName(req.getParameter("driverName").trim());
                d.setContactNumber(req.getParameter("contactNumber").trim());
                d.setLicenseNumber(req.getParameter("licenseNumber").trim().toUpperCase());
                d.setLicenseExpiry(LocalDate.parse(req.getParameter("licenseExpiry")));
                String vid = req.getParameter("assignedVehicleId");
                d.setAssignedVehicleId(vid != null && !vid.isBlank() ? Integer.parseInt(vid) : null);
                d.setDriverStatus(req.getParameter("driverStatus"));

                if ("update".equals(action)) {
                    d.setId(Integer.parseInt(req.getParameter("driverId")));
                    driverDAO.updateDriver(d);
                    req.getSession().setAttribute("flashSuccess", "Driver " + d.getDriverName() + " updated.");
                } else {
                    driverDAO.addDriver(d);
                    req.getSession().setAttribute("flashSuccess", "Driver " + d.getDriverName() + " added.");
                }
            }
        } catch (Exception ex) {
            req.getSession().setAttribute("flashError", "Unable to save driver: " + ex.getMessage());
        }
        resp.sendRedirect(req.getContextPath() + "/drivers");
    }
}
