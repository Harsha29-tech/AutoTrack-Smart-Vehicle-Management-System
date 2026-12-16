<%@ include file="_layout_start.jspf" %>

<h1 style="margin:0 0 18px; font-size:24px;">Fleet Overview Dashboard</h1>

<div class="kpi-grid">
    <div class="card">
        <div style="font-size:13px; color:#64748b;">Total Vehicles</div>
        <div class="kpi-value">${metrics.totalVehicles}</div>
    </div>
    <div class="card">
        <div style="font-size:13px; color:#64748b;">Available Vehicles</div>
        <div class="kpi-value" style="color:#16a34a;">${metrics.availableVehicles}</div>
    </div>
    <div class="card">
        <div style="font-size:13px; color:#64748b;">In Use</div>
        <div class="kpi-value" style="color:#2563eb;">${metrics.inUseVehicles}</div>
    </div>
    <div class="card">
        <div style="font-size:13px; color:#64748b;">Under Maintenance</div>
        <div class="kpi-value" style="color:#dc2626;">${metrics.maintenanceVehicles}</div>
    </div>
    <div class="card">
        <div style="font-size:13px; color:#64748b;">Registered Drivers</div>
        <div class="kpi-value">${metrics.totalDrivers}</div>
    </div>
</div>

<div style="display:grid; grid-template-columns: 1.4fr 1fr; gap:20px; margin-bottom:24px;">
    <div class="card">
        <h2 style="margin:0 0 14px; font-size:16px;">Recent Trip Activity</h2>
        <table class="data-table">
            <thead>
                <tr>
                    <th>Vehicle</th>
                    <th>Driver</th>
                    <th>Route</th>
                    <th>Distance</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                <c:forEach var="t" items="${recentTrips}" end="5">
                    <tr>
                        <td><strong>${t.vehicleNumber}</strong></td>
                        <td>${t.driverName}</td>
                        <td>${t.startLocation} &rarr; ${t.destination}</td>
                        <td>${t.distanceKm} km</td>
                        <td>${t.tripStatus}</td>
                    </tr>
                </c:forEach>
            </tbody>
        </table>
    </div>

    <div class="card">
        <h2 style="margin:0 0 14px; font-size:16px;">Document &amp; Compliance Alerts</h2>
        <c:choose>
            <c:when test="${empty expiringVehicles}">
                <p style="color:#64748b; font-size:14px;">All vehicle insurance and registration documents are current.</p>
            </c:when>
            <c:otherwise>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Vehicle</th>
                            <th>Insurance Expiry</th>
                            <th>Alert</th>
                        </tr>
                    </thead>
                    <tbody>
                        <c:forEach var="ev" items="${expiringVehicles}">
                            <tr>
                                <td><strong>${ev.vehicleNumber}</strong></td>
                                <td>${ev.insuranceExpiry}</td>
                                <td style="color:${ev.documentAlertLevel == 'EXPIRED' ? '#dc2626' : '#d97706'}; font-weight:600;">
                                    ${ev.documentAlertLevel}
                                </td>
                            </tr>
                        </c:forEach>
                    </tbody>
                </table>
            </c:otherwise>
        </c:choose>
    </div>
</div>

<%@ include file="_layout_end.jspf" %>
