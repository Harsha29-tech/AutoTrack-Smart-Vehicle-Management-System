package com.autotrack.model;

import java.time.LocalDate;

public class Driver extends BaseEntity {

    private String driverName;
    private String contactNumber;
    private String licenseNumber;
    private LocalDate licenseExpiry;
    private Integer assignedVehicleId;
    private String assignedVehicleLabel;
    private String driverStatus;

    public Driver() {
        super();
        this.driverStatus = "Active";
    }

    public Driver(int id, String driverName, String contactNumber, String licenseNumber,
                  LocalDate licenseExpiry, Integer assignedVehicleId, String driverStatus) {
        super(id);
        this.driverName = driverName;
        this.contactNumber = contactNumber;
        this.licenseNumber = licenseNumber;
        this.licenseExpiry = licenseExpiry;
        this.assignedVehicleId = assignedVehicleId;
        this.driverStatus = driverStatus;
    }

    @Override
    public String getEntitySummary() {
        return driverName + " (" + licenseNumber + ") · " + driverStatus;
    }

    public String getDriverName() { return driverName; }
    public void setDriverName(String driverName) { this.driverName = driverName; }

    public String getContactNumber() { return contactNumber; }
    public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }

    public String getLicenseNumber() { return licenseNumber; }
    public void setLicenseNumber(String licenseNumber) { this.licenseNumber = licenseNumber; }

    public LocalDate getLicenseExpiry() { return licenseExpiry; }
    public void setLicenseExpiry(LocalDate licenseExpiry) { this.licenseExpiry = licenseExpiry; }

    public Integer getAssignedVehicleId() { return assignedVehicleId; }
    public void setAssignedVehicleId(Integer assignedVehicleId) { this.assignedVehicleId = assignedVehicleId; }

    public String getAssignedVehicleLabel() { return assignedVehicleLabel; }
    public void setAssignedVehicleLabel(String assignedVehicleLabel) { this.assignedVehicleLabel = assignedVehicleLabel; }

    public String getDriverStatus() { return driverStatus; }
    public void setDriverStatus(String driverStatus) { this.driverStatus = driverStatus; }
}
