<%@ include file="_layout_start.jspf" %>

<h1 style="margin:0 0 18px; font-size:24px;">Fleet Reports</h1>

<div class="card" style="margin-bottom:20px;">
    <h2 style="margin:0 0 12px; font-size:16px;">Vehicle-Wise Fuel Expense Report</h2>
    <table class="data-table">
        <thead>
            <tr>
                <th>Vehicle Number</th>
                <th>Total Fuel Expense</th>
            </tr>
        </thead>
        <tbody>
            <c:forEach var="entry" items="${vehicleFuelSummary}">
                <tr>
                    <td><strong>${entry.key}</strong></td>
                    <td>₹${entry.value}</td>
                </tr>
            </c:forEach>
        </tbody>
    </table>
</div>

<div class="card">
    <h2 style="margin:0 0 12px; font-size:16px;">Complete Trip &amp; Operations History</h2>
    <table class="data-table">
        <thead>
            <tr>
                <th>Date</th>
                <th>Vehicle</th>
                <th>Driver</th>
                <th>Route</th>
                <th>Distance</th>
                <th>Status</th>
            </tr>
        </thead>
        <tbody>
            <c:forEach var="t" items="${trips}">
                <tr>
                    <td>${t.tripDate}</td>
                    <td>${t.vehicleNumber}</td>
                    <td>${t.driverName}</td>
                    <td>${t.startLocation} &rarr; ${t.destination}</td>
                    <td>${t.distanceKm} km</td>
                    <td>${t.tripStatus}</td>
                </tr>
            </c:forEach>
        </tbody>
    </table>
</div>

<%@ include file="_layout_end.jspf" %>
