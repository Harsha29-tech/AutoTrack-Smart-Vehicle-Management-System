package com.autotrack.servlet;

import com.autotrack.dao.FuelDAO;
import com.autotrack.dao.VehicleDAO;
import com.autotrack.model.FuelRecord;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.sql.SQLException;
import java.time.LocalDate;

@WebServlet(name = "FuelServlet", urlPatterns = {"/fuel"})
public class FuelServlet extends HttpServlet {

    private final FuelDAO fuelDAO = new FuelDAO();
    private final VehicleDAO vehicleDAO = new VehicleDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        try {
            req.setAttribute("fuelRecords", fuelDAO.getAllFuelRecords());
            req.setAttribute("totalFuelExpense", fuelDAO.getTotalFuelExpense());
            req.setAttribute("vehicleFuelSummary", fuelDAO.getVehicleWiseFuelExpenses());
            req.setAttribute("vehicles", vehicleDAO.getAllVehicles(null, null, null));
            req.setAttribute("activeNav", "fuel");
            req.getRequestDispatcher("/fuel.jsp").forward(req, resp);
        } catch (SQLException ex) {
            throw new ServletException("Error loading fuel expense records.", ex);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String action = req.getParameter("action");
        try {
            if ("delete".equals(action)) {
                fuelDAO.deleteFuelRecord(Integer.parseInt(req.getParameter("fuelId")));
                req.getSession().setAttribute("flashSuccess", "Fuel purchase record deleted.");
            } else {
                FuelRecord f = new FuelRecord();
                f.setVehicleId(Integer.parseInt(req.getParameter("vehicleId")));
                f.setFuelType(req.getParameter("fuelType"));
                f.setQuantity(Double.parseDouble(req.getParameter("quantity")));
                f.setUnitPrice(Double.parseDouble(req.getParameter("unitPrice")));
                f.setFuelDate(LocalDate.parse(req.getParameter("fuelDate")));
                f.setStationName(req.getParameter("stationName"));
                fuelDAO.addFuelRecord(f);
                req.getSession().setAttribute("flashSuccess", "Fuel purchase logged (₹" + String.format("%.2f", f.getTotalPrice()) + ").");
            }
        } catch (Exception ex) {
            req.getSession().setAttribute("flashError", "Unable to log fuel entry: " + ex.getMessage());
        }
        resp.sendRedirect(req.getContextPath() + "/fuel");
    }
}
