package com.autotrack.model;

import java.sql.Timestamp;

/**
 * Abstract base entity demonstrating OOP abstraction and encapsulation
 * shared across all AutoTrack fleet domain models.
 */
public abstract class BaseEntity {

    private int id;
    private Timestamp createdAt;

    protected BaseEntity() {
    }

    protected BaseEntity(int id) {
        this.id = id;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public Timestamp getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Timestamp createdAt) {
        this.createdAt = createdAt;
    }

    public abstract String getEntitySummary();
}
