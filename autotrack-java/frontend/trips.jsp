<%@ include file="_layout_start.jspf" %>

<h1 style="margin:0 0 18px; font-size:24px;">Trip Management</h1>

<div class="card" style="margin-bottom:20px;">
    <h2 style="margin:0 0 14px; font-size:16px;">Assign New Trip (Available Vehicles Only)</h2>
    <form method="post" action="${pageContext.request.contextPath}/trips" data-validate="true" class="form-grid">
        <input type="hidden" name="action" value="create">
        <select class="form-input" name="vehicleId" required>
            <option value="">Select Available Vehicle</option>
            <c:forEach var="v" items="${availableVehicles}">
                <option value="${v.id}">${v.vehicleNumber} · ${v.brand} ${v.model}</option>
            </c:forEach>
        </select>
        <select class="form-input" name="driverId" required>
            <option value="">Select Driver</option>
            <c:forEach var="d" items="${drivers}">
                <option value="${d.id}">${d.driverName} (${d.driverStatus})</option>
            </c:forEach>
        </select>
        <input class="form-input" type="text" name="startLocation" placeholder="Start Location" required>
        <input class="form-input" type="text" name="destination" placeholder="Destination" required>
        <input class="form-input" type="date" name="tripDate" required>
        <input class="form-input" type="number" step="0.1" name="distanceKm" placeholder="Distance (km)" data-positive="true" required>
        <select class="form-input" name="tripStatus">
            <option value="Pending">Pending</option>
            <option value="Ongoing">Ongoing</option>
        </select>
        <input class="form-input" type="text" name="notes" placeholder="Dispatch Notes">
        <button class="btn-primary" type="submit">Assign Trip</button>
    </form>
</div>

<div class="card">
    <table class="data-table">
        <thead>
            <tr>
                <th>Vehicle</th>
                <th>Driver</th>
                <th>Route</th>
                <th>Date</th>
                <th>Distance</th>
                <th>Status</th>
                <th>Update Status</th>
            </tr>
        </thead>
        <tbody>
            <c:forEach var="t" items="${trips}">
                <tr>
                    <td><strong>${t.vehicleNumber}</strong></td>
                    <td>${t.driverName}</td>
                    <td>${t.startLocation} &rarr; ${t.destination}</td>
                    <td>${t.tripDate}</td>
                    <td>${t.distanceKm} km</td>
                    <td>${t.tripStatus}</td>
                    <td>
                        <form method="post" action="${pageContext.request.contextPath}/trips" style="display:flex; gap:6px;">
                            <input type="hidden" name="action" value="updateStatus">
                            <input type="hidden" name="tripId" value="${t.id}">
                            <select class="form-input" name="tripStatus" style="padding:4px 8px; width:auto;">
                                <option value="Pending" ${t.tripStatus == 'Pending' ? 'selected' : ''}>Pending</option>
                                <option value="Ongoing" ${t.tripStatus == 'Ongoing' ? 'selected' : ''}>Ongoing</option>
                                <option value="Completed" ${t.tripStatus == 'Completed' ? 'selected' : ''}>Completed</option>
                            </select>
                            <button class="btn-primary" type="submit" style="padding:5px 10px;">Save</button>
                        </form>
                    </td>
                </tr>
            </c:forEach>
        </tbody>
    </table>
</div>

<%@ include file="_layout_end.jspf" %>
