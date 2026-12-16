package com.autotrack.model;

import java.time.LocalDate;

public class MaintenanceRecord extends BaseEntity {

    private int vehicleId;
    private String vehicleNumber;
    private LocalDate serviceDate;
    private String maintenanceType;
    private double expense;
    private LocalDate nextServiceDate;
    private String serviceStatus;
    private String serviceNotes;

    public MaintenanceRecord() {
        super();
        this.serviceStatus = "In Progress";
    }

    @Override
    public String getEntitySummary() {
        return maintenanceType + " on " + vehicleNumber + " (₹" + String.format("%.2f", expense) + ")";
    }

    public int getVehicleId() { return vehicleId; }
    public void setVehicleId(int vehicleId) { this.vehicleId = vehicleId; }

    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) { this.vehicleNumber = vehicleNumber; }

    public LocalDate getServiceDate() { return serviceDate; }
    public void setServiceDate(LocalDate serviceDate) { this.serviceDate = serviceDate; }

    public String getMaintenanceType() { return maintenanceType; }
    public void setMaintenanceType(String maintenanceType) { this.maintenanceType = maintenanceType; }

    public double getExpense() { return expense; }
    public void setExpense(double expense) { this.expense = expense; }

    public LocalDate getNextServiceDate() { return nextServiceDate; }
    public void setNextServiceDate(LocalDate nextServiceDate) { this.nextServiceDate = nextServiceDate; }

    public String getServiceStatus() { return serviceStatus; }
    public void setServiceStatus(String serviceStatus) { this.serviceStatus = serviceStatus; }

    public String getServiceNotes() { return serviceNotes; }
    public void setServiceNotes(String serviceNotes) { this.serviceNotes = serviceNotes; }
}
