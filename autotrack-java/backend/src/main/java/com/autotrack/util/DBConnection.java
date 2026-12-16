package com.autotrack.util;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

/**
 * JDBC Connection manager for smart_vehicle_management MySQL database.
 */
public final class DBConnection {

    private static final String DB_URL = System.getProperty(
            "autotrack.db.url",
            "jdbc:mysql://localhost:3306/smart_vehicle_management?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
    );
    private static final String DB_USER = System.getProperty("autotrack.db.user", "root");
    private static final String DB_PASSWORD = System.getProperty("autotrack.db.password", "your_mysql_password");

    static {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException ex) {
            throw new IllegalStateException("MySQL JDBC Driver not found in classpath.", ex);
        }
    }

    private DBConnection() {
    }

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD);
    }
}
