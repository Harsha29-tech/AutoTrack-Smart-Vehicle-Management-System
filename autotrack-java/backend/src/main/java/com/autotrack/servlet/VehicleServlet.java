package com.autotrack.servlet;

import com.autotrack.dao.VehicleDAO;
import com.autotrack.model.Vehicle;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.sql.SQLException;
import java.time.LocalDate;

@WebServlet(name = "VehicleServlet", urlPatterns = {"/vehicles"})
public class VehicleServlet extends HttpServlet {

    private final VehicleDAO vehicleDAO = new VehicleDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        try {
            String keyword = req.getParameter("q");
            String statusFilter = req.getParameter("status");
            String typeFilter = req.getParameter("type");
            req.setAttribute("vehicles", vehicleDAO.getAllVehicles(keyword, statusFilter, typeFilter));
            req.setAttribute("activeNav", "vehicles");
            req.getRequestDispatcher("/vehicles.jsp").forward(req, resp);
        } catch (SQLException ex) {
            throw new ServletException("Error loading vehicle records.", ex);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String action = req.getParameter("action");
        try {
            if ("delete".equals(action)) {
                int id = Integer.parseInt(req.getParameter("vehicleId"));
                vehicleDAO.deleteVehicle(id);
                req.getSession().setAttribute("flashSuccess", "Vehicle record removed.");
            } else {
                Vehicle v = buildFromRequest(req);
                if ("update".equals(action)) {
                    v.setId(Integer.parseInt(req.getParameter("vehicleId")));
                    vehicleDAO.updateVehicle(v);
                    req.getSession().setAttribute("flashSuccess", "Vehicle " + v.getVehicleNumber() + " updated.");
                } else {
                    vehicleDAO.addVehicle(v);
                    req.getSession().setAttribute("flashSuccess", "Vehicle " + v.getVehicleNumber() + " registered.");
                }
            }
        } catch (Exception ex) {
            req.getSession().setAttribute("flashError", "Validation or database error: " + ex.getMessage());
        }
        resp.sendRedirect(req.getContextPath() + "/vehicles");
    }

    private Vehicle buildFromRequest(HttpServletRequest req) {
        String vehicleNumber = req.getParameter("vehicleNumber");
        String brand = req.getParameter("brand");
        String model = req.getParameter("model");
        if (vehicleNumber == null || vehicleNumber.isBlank() || brand == null || brand.isBlank() || model == null || model.isBlank()) {
            throw new IllegalArgumentException("Vehicle number, brand, and model are required.");
        }
        Vehicle v = new Vehicle();
        v.setVehicleNumber(vehicleNumber.trim().toUpperCase());
        v.setBrand(brand.trim());
        v.setModel(model.trim());
        v.setVehicleType(req.getParameter("vehicleType"));
        v.setRegistrationDate(LocalDate.parse(req.getParameter("registrationDate")));
        v.setFuelType(req.getParameter("fuelType"));
        v.setVehicleStatus(req.getParameter("vehicleStatus"));
        v.setInsuranceExpiry(LocalDate.parse(req.getParameter("insuranceExpiry")));
        v.setRegistrationExpiry(LocalDate.parse(req.getParameter("registrationExpiry")));
        v.setNextServiceDate(LocalDate.parse(req.getParameter("nextServiceDate")));
        v.setOdometerKm(Double.parseDouble(req.getParameter("odometerKm")));
        String loc = req.getParameter("sampleLocation");
        v.setSampleLocation(loc != null && !loc.isBlank() ? loc.trim() : "Central Fleet Depot");
        return v;
    }
}
