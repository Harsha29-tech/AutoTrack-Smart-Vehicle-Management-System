<%@ include file="_layout_start.jspf" %>

<h1 style="margin:0 0 18px; font-size:24px;">Vehicle Management</h1>

<div class="card" style="margin-bottom:20px;">
    <form method="get" action="${pageContext.request.contextPath}/vehicles" class="form-grid">
        <input class="form-input" type="text" name="q" value="${param.q}" placeholder="Search by vehicle number, brand, or model">
        <select class="form-input" name="status">
            <option value="All">All Statuses</option>
            <option value="Available" ${param.status == 'Available' ? 'selected' : ''}>Available</option>
            <option value="In Use" ${param.status == 'In Use' ? 'selected' : ''}>In Use</option>
            <option value="Maintenance" ${param.status == 'Maintenance' ? 'selected' : ''}>Maintenance</option>
        </select>
        <select class="form-input" name="type">
            <option value="All">All Types</option>
            <option value="Sedan" ${param.type == 'Sedan' ? 'selected' : ''}>Sedan</option>
            <option value="SUV" ${param.type == 'SUV' ? 'selected' : ''}>SUV</option>
            <option value="Electric SUV" ${param.type == 'Electric SUV' ? 'selected' : ''}>Electric SUV</option>
            <option value="Cargo Van" ${param.type == 'Cargo Van' ? 'selected' : ''}>Cargo Van</option>
            <option value="Logistics Truck" ${param.type == 'Logistics Truck' ? 'selected' : ''}>Logistics Truck</option>
        </select>
        <button class="btn-primary" type="submit">Filter Fleet</button>
    </form>
</div>

<div class="card" style="margin-bottom:20px;">
    <h2 style="margin:0 0 14px; font-size:16px;">Register New Vehicle</h2>
    <form method="post" action="${pageContext.request.contextPath}/vehicles" data-validate="true" class="form-grid">
        <input type="hidden" name="action" value="add">
        <input class="form-input" type="text" name="vehicleNumber" placeholder="Vehicle Number (e.g. AT-8812)" required>
        <input class="form-input" type="text" name="brand" placeholder="Brand (e.g. Ford)" required>
        <input class="form-input" type="text" name="model" placeholder="Model (e.g. Transit)" required>
        <select class="form-input" name="vehicleType" required>
            <option value="Sedan">Sedan</option>
            <option value="SUV">SUV</option>
            <option value="Electric SUV">Electric SUV</option>
            <option value="Cargo Van">Cargo Van</option>
            <option value="Logistics Truck">Logistics Truck</option>
        </select>
        <select class="form-input" name="fuelType" required>
            <option value="Petrol">Petrol</option>
            <option value="Diesel">Diesel</option>
            <option value="Electric">Electric</option>
            <option value="Hybrid">Hybrid</option>
        </select>
        <select class="form-input" name="vehicleStatus" required>
            <option value="Available">Available</option>
            <option value="In Use">In Use</option>
            <option value="Maintenance">Maintenance</option>
        </select>
        <input class="form-input" type="date" name="registrationDate" title="Registration Date" required>
        <input class="form-input" type="date" name="insuranceExpiry" title="Insurance Expiry" required>
        <input class="form-input" type="date" name="registrationExpiry" title="Registration Expiry" required>
        <input class="form-input" type="date" name="nextServiceDate" title="Next Service Date" required>
        <input class="form-input" type="number" step="0.1" name="odometerKm" placeholder="Odometer (km)" data-positive="true" required>
        <input class="form-input" type="text" name="sampleLocation" placeholder="Sample Location (Depot / Route)">
        <button class="btn-primary" type="submit">Add Vehicle</button>
    </form>
</div>

<div class="card">
    <table class="data-table">
        <thead>
            <tr>
                <th>Vehicle No</th>
                <th>Brand &amp; Model</th>
                <th>Type</th>
                <th>Fuel</th>
                <th>Status</th>
                <th>Sample Location</th>
                <th>Insurance Expiry</th>
                <th>Action</th>
            </tr>
        </thead>
        <tbody>
            <c:forEach var="v" items="${vehicles}">
                <tr>
                    <td><strong>${v.vehicleNumber}</strong></td>
                    <td>${v.brand} ${v.model}</td>
                    <td>${v.vehicleType}</td>
                    <td>${v.fuelType}</td>
                    <td>${v.vehicleStatus}</td>
                    <td>${v.sampleLocation}</td>
                    <td>${v.insuranceExpiry}</td>
                    <td>
                        <form method="post" action="${pageContext.request.contextPath}/vehicles" style="display:inline;">
                            <input type="hidden" name="action" value="delete">
                            <input type="hidden" name="vehicleId" value="${v.id}">
                            <button class="btn-danger" type="submit">Delete</button>
                        </form>
                    </td>
                </tr>
            </c:forEach>
        </tbody>
    </table>
</div>

<%@ include file="_layout_end.jspf" %>
