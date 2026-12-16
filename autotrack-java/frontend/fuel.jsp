<%@ include file="_layout_start.jspf" %>

<h1 style="margin:0 0 18px; font-size:24px;">Fuel Management</h1>

<div class="kpi-grid">
    <div class="card">
        <div style="font-size:13px; color:#64748b;">Total Fleet Fuel Expense</div>
        <div class="kpi-value" style="color:#2563eb;">₹${totalFuelExpense}</div>
    </div>
</div>

<div class="card" style="margin-bottom:20px;">
    <h2 style="margin:0 0 14px; font-size:16px;">Record Fuel Purchase</h2>
    <form method="post" action="${pageContext.request.contextPath}/fuel" data-validate="true" class="form-grid">
        <input type="hidden" name="action" value="add">
        <select class="form-input" name="vehicleId" required>
            <option value="">Select Vehicle</option>
            <c:forEach var="v" items="${vehicles}">
                <option value="${v.id}">${v.vehicleNumber} · ${v.brand} ${v.model}</option>
            </c:forEach>
        </select>
        <select class="form-input" name="fuelType" required>
            <option value="Petrol">Petrol</option>
            <option value="Diesel">Diesel</option>
            <option value="Electric">Electric</option>
            <option value="Hybrid">Hybrid</option>
        </select>
        <input class="form-input" type="number" step="0.01" name="quantity" placeholder="Quantity (L / kWh)" data-positive="true" required>
        <input class="form-input" type="number" step="0.01" name="unitPrice" placeholder="Unit Price (₹)" data-positive="true" required>
        <input class="form-input" type="date" name="fuelDate" required>
        <input class="form-input" type="text" name="stationName" placeholder="Fuel Station">
        <button class="btn-primary" type="submit">Add Fuel Entry</button>
    </form>
</div>

<div class="card">
    <table class="data-table">
        <thead>
            <tr>
                <th>Vehicle</th>
                <th>Fuel Type</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Total Cost</th>
                <th>Date</th>
                <th>Station</th>
            </tr>
        </thead>
        <tbody>
            <c:forEach var="f" items="${fuelRecords}">
                <tr>
                    <td><strong>${f.vehicleNumber}</strong></td>
                    <td>${f.fuelType}</td>
                    <td>${f.quantity}</td>
                    <td>₹${f.unitPrice}</td>
                    <td><strong>₹${f.totalPrice}</strong></td>
                    <td>${f.fuelDate}</td>
                    <td>${f.stationName}</td>
                </tr>
            </c:forEach>
        </tbody>
    </table>
</div>

<%@ include file="_layout_end.jspf" %>
