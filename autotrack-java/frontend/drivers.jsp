<%@ include file="_layout_start.jspf" %>

<h1 style="margin:0 0 18px; font-size:24px;">Driver Management</h1>

<div class="card" style="margin-bottom:20px;">
    <h2 style="margin:0 0 14px; font-size:16px;">Add Driver</h2>
    <form method="post" action="${pageContext.request.contextPath}/drivers" data-validate="true" class="form-grid">
        <input type="hidden" name="action" value="add">
        <input class="form-input" type="text" name="driverName" placeholder="Full Name" required>
        <input class="form-input" type="text" name="contactNumber" placeholder="Contact Number" required>
        <input class="form-input" type="text" name="licenseNumber" placeholder="Driving License Number" required>
        <input class="form-input" type="date" name="licenseExpiry" title="License Expiry Date" required>
        <select class="form-input" name="assignedVehicleId">
            <option value="">Unassigned</option>
            <c:forEach var="v" items="${vehicles}">
                <option value="${v.id}">${v.vehicleNumber} · ${v.brand} ${v.model}</option>
            </c:forEach>
        </select>
        <select class="form-input" name="driverStatus">
            <option value="Active">Active</option>
            <option value="On Trip">On Trip</option>
            <option value="Off Duty">Off Duty</option>
        </select>
        <button class="btn-primary" type="submit">Add Driver</button>
    </form>
</div>

<div class="card">
    <table class="data-table">
        <thead>
            <tr>
                <th>Driver Name</th>
                <th>Contact</th>
                <th>License No</th>
                <th>License Expiry</th>
                <th>Assigned Vehicle</th>
                <th>Status</th>
                <th>Action</th>
            </tr>
        </thead>
        <tbody>
            <c:forEach var="d" items="${drivers}">
                <tr>
                    <td><strong>${d.driverName}</strong></td>
                    <td>${d.contactNumber}</td>
                    <td>${d.licenseNumber}</td>
                    <td>${d.licenseExpiry}</td>
                    <td>${empty d.assignedVehicleLabel ? 'Unassigned' : d.assignedVehicleLabel}</td>
                    <td>${d.driverStatus}</td>
                    <td>
                        <form method="post" action="${pageContext.request.contextPath}/drivers" style="display:inline;">
                            <input type="hidden" name="action" value="delete">
                            <input type="hidden" name="driverId" value="${d.id}">
                            <button class="btn-danger" type="submit">Delete</button>
                        </form>
                    </td>
                </tr>
            </c:forEach>
        </tbody>
    </table>
</div>

<%@ include file="_layout_end.jspf" %>
