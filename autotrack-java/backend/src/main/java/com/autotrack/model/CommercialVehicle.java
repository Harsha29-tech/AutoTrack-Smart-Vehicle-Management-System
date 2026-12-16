package com.autotrack.model;

import java.time.LocalDate;

/**
 * Subclass of Vehicle demonstrating OOP inheritance and method overriding
 * for commercial cargo vans and logistics trucks.
 */
public class CommercialVehicle extends Vehicle {

    private double maxPayloadKg;

    public CommercialVehicle() {
        super();
    }

    public CommercialVehicle(int id, String vehicleNumber, String brand, String model,
                             String vehicleType, LocalDate registrationDate, String fuelType,
                             String vehicleStatus, double maxPayloadKg) {
        super(id, vehicleNumber, brand, model, vehicleType, registrationDate, fuelType, vehicleStatus);
        this.maxPayloadKg = maxPayloadKg;
    }

    @Override
    public int getRecommendedServiceIntervalDays() {
        return 90; // Heavy-duty commercial fleet requires shorter inspection intervals
    }

    @Override
    public String getEntitySummary() {
        return super.getEntitySummary() + " [Commercial · Payload " + maxPayloadKg + " kg]";
    }

    public double getMaxPayloadKg() { return maxPayloadKg; }
    public void setMaxPayloadKg(double maxPayloadKg) { this.maxPayloadKg = maxPayloadKg; }
}
