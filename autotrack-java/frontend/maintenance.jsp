<%@ include file="_layout_start.jspf" %>

<h1 style="margin:0 0 18px; font-size:24px;">Maintenance Management</h1>

<div class="card" style="margin-bottom:20px;">
    <h2 style="margin:0 0 14px; font-size:16px;">Log Service &amp; Maintenance</h2>
    <form method="post" action="${pageContext.request.contextPath}/maintenance" data-validate="true" class="form-grid">
        <input type="hidden" name="action" value="add">
        <select class="form-input" name="vehicleId" required>
            <option value="">Select Vehicle</option>
            <c:forEach var="v" items="${vehicles}">
                <option value="${v.id}">${v.vehicleNumber} · ${v.brand} ${v.model}</option>
            </c:forEach>
        </select>
        <input class="form-input" type="date" name="serviceDate" required>
        <input class="form-input" type="text" name="maintenanceType" placeholder="Maintenance Type" required>
        <input class="form-input" type="number" step="0.01" name="expense" placeholder="Expense (₹)" required>
        <input class="form-input" type="date" name="nextServiceDate" title="Next Service Due Date" required>
        <select class="form-input" name="serviceStatus">
            <option value="In Progress">In Progress (Marks Vehicle Maintenance)</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Completed">Completed</option>
        </select>
        <input class="form-input" type="text" name="serviceNotes" placeholder="Service Notes">
        <button class="btn-primary" type="submit">Log Service</button>
    </form>
</div>

<div class="card">
    <table class="data-table">
        <thead>
            <tr>
                <th>Vehicle</th>
                <th>Service Date</th>
                <th>Type</th>
                <th>Expense</th>
                <th>Next Reminder</th>
                <th>Status</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
            <c:forEach var="m" items="${maintenanceList}">
                <tr>
                    <td><strong>${m.vehicleNumber}</strong></td>
                    <td>${m.serviceDate}</td>
                    <td>${m.maintenanceType}</td>
                    <td>₹${m.expense}</td>
                    <td>${m.nextServiceDate}</td>
                    <td>${m.serviceStatus}</td>
                    <td>
                        <c:if test="${m.serviceStatus != 'Completed'}">
                            <form method="post" action="${pageContext.request.contextPath}/maintenance" style="display:inline;">
                                <input type="hidden" name="action" value="complete">
                                <input type="hidden" name="maintenanceId" value="${m.id}">
                                <button class="btn-primary" type="submit" style="padding:5px 10px;">Mark Completed</button>
                            </form>
                        </c:if>
                    </td>
                </tr>
            </c:forEach>
        </tbody>
    </table>
</div>

<%@ include file="_layout_end.jspf" %>
