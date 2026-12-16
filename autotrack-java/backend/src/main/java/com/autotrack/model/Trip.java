package com.autotrack.model;

import java.time.LocalDate;

public class Trip extends BaseEntity {

    private int vehicleId;
    private int driverId;
    private String vehicleNumber;
    private String driverName;
    private String startLocation;
    private String destination;
    private LocalDate tripDate;
    private double distanceKm;
    private String tripStatus;
    private String notes;

    public Trip() {
        super();
        this.tripStatus = "Pending";
    }

    public Trip(int id, int vehicleId, int driverId, String startLocation,
                String destination, LocalDate tripDate, double distanceKm, String tripStatus) {
        super(id);
        this.vehicleId = vehicleId;
        this.driverId = driverId;
        this.startLocation = startLocation;
        this.destination = destination;
        this.tripDate = tripDate;
        this.distanceKm = distanceKm;
        this.tripStatus = tripStatus;
    }

    @Override
    public String getEntitySummary() {
        return startLocation + " -> " + destination + " (" + distanceKm + " km · " + tripStatus + ")";
    }

    public int getVehicleId() { return vehicleId; }
    public void setVehicleId(int vehicleId) { this.vehicleId = vehicleId; }

    public int getDriverId() { return driverId; }
    public void setDriverId(int driverId) { this.driverId = driverId; }

    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) { this.vehicleNumber = vehicleNumber; }

    public String getDriverName() { return driverName; }
    public void setDriverName(String driverName) { this.driverName = driverName; }

    public String getStartLocation() { return startLocation; }
    public void setStartLocation(String startLocation) { this.startLocation = startLocation; }

    public String getDestination() { return destination; }
    public void setDestination(String destination) { this.destination = destination; }

    public LocalDate getTripDate() { return tripDate; }
    public void setTripDate(LocalDate tripDate) { this.tripDate = tripDate; }

    public double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(double distanceKm) { this.distanceKm = distanceKm; }

    public String getTripStatus() { return tripStatus; }
    public void setTripStatus(String tripStatus) { this.tripStatus = tripStatus; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
