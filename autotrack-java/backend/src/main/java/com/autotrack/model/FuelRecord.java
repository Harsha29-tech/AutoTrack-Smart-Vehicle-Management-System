package com.autotrack.model;

import java.time.LocalDate;

public class FuelRecord extends BaseEntity {

    private int vehicleId;
    private String vehicleNumber;
    private String fuelType;
    private double quantity;
    private double unitPrice;
    private double totalPrice;
    private LocalDate fuelDate;
    private String stationName;

    public FuelRecord() {
        super();
    }

    public void calculateTotalPrice() {
        this.totalPrice = Math.round((this.quantity * this.unitPrice) * 100.0) / 100.0;
    }

    @Override
    public String getEntitySummary() {
        return fuelType + " · " + quantity + " units (₹" + String.format("%.2f", totalPrice) + ")";
    }

    public int getVehicleId() { return vehicleId; }
    public void setVehicleId(int vehicleId) { this.vehicleId = vehicleId; }

    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) { this.vehicleNumber = vehicleNumber; }

    public String getFuelType() { return fuelType; }
    public void setFuelType(String fuelType) { this.fuelType = fuelType; }

    public double getQuantity() { return quantity; }
    public void setQuantity(double quantity) { this.quantity = quantity; }

    public double getUnitPrice() { return unitPrice; }
    public void setUnitPrice(double unitPrice) { this.unitPrice = unitPrice; }

    public double getTotalPrice() { return totalPrice; }
    public void setTotalPrice(double totalPrice) { this.totalPrice = totalPrice; }

    public LocalDate getFuelDate() { return fuelDate; }
    public void setFuelDate(LocalDate fuelDate) { this.fuelDate = fuelDate; }

    public String getStationName() { return stationName; }
    public void setStationName(String stationName) { this.stationName = stationName; }
}
