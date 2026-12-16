package com.autotrack.model;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

/**
 * Vehicle domain class extending BaseEntity with encapsulated fields,
 * constructor overloading, and smart document compliance checks.
 */
public class Vehicle extends BaseEntity {

    private String vehicleNumber;
    private String brand;
    private String model;
    private String vehicleType;
    private LocalDate registrationDate;
    private String fuelType;
    private String vehicleStatus;
    private LocalDate insuranceExpiry;
    private LocalDate registrationExpiry;
    private LocalDate nextServiceDate;
    private double odometerKm;
    private String sampleLocation;

    public Vehicle() {
        super();
        this.vehicleStatus = "Available";
    }

    public Vehicle(int id, String vehicleNumber, String brand, String model,
                   String vehicleType, LocalDate registrationDate, String fuelType, String vehicleStatus) {
        super(id);
        this.vehicleNumber = vehicleNumber;
        this.brand = brand;
        this.model = model;
        this.vehicleType = vehicleType;
        this.registrationDate = registrationDate;
        this.fuelType = fuelType;
        this.vehicleStatus = vehicleStatus;
    }

    public boolean isAvailableForTrip() {
        return "Available".equalsIgnoreCase(this.vehicleStatus);
    }

    public String getDocumentAlertLevel() {
        LocalDate today = LocalDate.now();
        if ((insuranceExpiry != null && insuranceExpiry.isBefore(today)) ||
            (registrationExpiry != null && registrationExpiry.isBefore(today))) {
            return "EXPIRED";
        }
        long insDays = insuranceExpiry != null ? ChronoUnit.DAYS.between(today, insuranceExpiry) : 999;
        long regDays = registrationExpiry != null ? ChronoUnit.DAYS.between(today, registrationExpiry) : 999;
        if (insDays <= 30 || regDays <= 30) {
            return "EXPIRING_SOON";
        }
        return "VALID";
    }

    public int getRecommendedServiceIntervalDays() {
        return 180;
    }

    @Override
    public String getEntitySummary() {
        return vehicleNumber + " · " + brand + " " + model + " (" + vehicleStatus + ")";
    }

    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) { this.vehicleNumber = vehicleNumber; }

    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }

    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }

    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }

    public LocalDate getRegistrationDate() { return registrationDate; }
    public void setRegistrationDate(LocalDate registrationDate) { this.registrationDate = registrationDate; }

    public String getFuelType() { return fuelType; }
    public void setFuelType(String fuelType) { this.fuelType = fuelType; }

    public String getVehicleStatus() { return vehicleStatus; }
    public void setVehicleStatus(String vehicleStatus) { this.vehicleStatus = vehicleStatus; }

    public LocalDate getInsuranceExpiry() { return insuranceExpiry; }
    public void setInsuranceExpiry(LocalDate insuranceExpiry) { this.insuranceExpiry = insuranceExpiry; }

    public LocalDate getRegistrationExpiry() { return registrationExpiry; }
    public void setRegistrationExpiry(LocalDate registrationExpiry) { this.registrationExpiry = registrationExpiry; }

    public LocalDate getNextServiceDate() { return nextServiceDate; }
    public void setNextServiceDate(LocalDate nextServiceDate) { this.nextServiceDate = nextServiceDate; }

    public double getOdometerKm() { return odometerKm; }
    public void setOdometerKm(double odometerKm) { this.odometerKm = odometerKm; }

    public String getSampleLocation() { return sampleLocation; }
    public void setSampleLocation(String sampleLocation) { this.sampleLocation = sampleLocation; }
}
