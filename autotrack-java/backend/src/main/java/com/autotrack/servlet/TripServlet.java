package com.autotrack.servlet;

import com.autotrack.dao.DriverDAO;
import com.autotrack.dao.TripDAO;
import com.autotrack.dao.VehicleDAO;
import com.autotrack.model.Trip;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.sql.SQLException;
import java.time.LocalDate;

@WebServlet(name = "TripServlet", urlPatterns = {"/trips"})
public class TripServlet extends HttpServlet {

    private final TripDAO tripDAO = new TripDAO();
    private final VehicleDAO vehicleDAO = new VehicleDAO();
    private final DriverDAO driverDAO = new DriverDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        try {
            req.setAttribute("trips", tripDAO.getAllTrips());
            req.setAttribute("availableVehicles", vehicleDAO.getAllVehicles(null, "Available", null));
            req.setAttribute("drivers", driverDAO.getAllDrivers());
            req.setAttribute("activeNav", "trips");
            req.getRequestDispatcher("/trips.jsp").forward(req, resp);
        } catch (SQLException ex) {
            throw new ServletException("Error loading trip records.", ex);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String action = req.getParameter("action");
        try {
            if ("updateStatus".equals(action)) {
                int tripId = Integer.parseInt(req.getParameter("tripId"));
                String status = req.getParameter("tripStatus");
                tripDAO.updateTripStatus(tripId, status);
                req.getSession().setAttribute("flashSuccess", "Trip status updated to " + status + ".");
            } else if ("delete".equals(action)) {
                tripDAO.deleteTrip(Integer.parseInt(req.getParameter("tripId")));
                req.getSession().setAttribute("flashSuccess", "Trip record deleted.");
            } else {
                Trip t = new Trip();
                t.setVehicleId(Integer.parseInt(req.getParameter("vehicleId")));
                t.setDriverId(Integer.parseInt(req.getParameter("driverId")));
                t.setStartLocation(req.getParameter("startLocation").trim());
                t.setDestination(req.getParameter("destination").trim());
                t.setTripDate(LocalDate.parse(req.getParameter("tripDate")));
                double dist = Double.parseDouble(req.getParameter("distanceKm"));
                if (dist <= 0) throw new IllegalArgumentException("Distance must be greater than zero.");
                t.setDistanceKm(dist);
                t.setTripStatus(req.getParameter("tripStatus"));
                t.setNotes(req.getParameter("notes"));
                tripDAO.createTrip(t);
                req.getSession().setAttribute("flashSuccess", "Trip assigned and vehicle availability synchronized.");
            }
        } catch (Exception ex) {
            req.getSession().setAttribute("flashError", "Trip operation failed: " + ex.getMessage());
        }
        resp.sendRedirect(req.getContextPath() + "/trips");
    }
}
