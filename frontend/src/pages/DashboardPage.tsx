import { Link } from "react-router-dom";
import { useHrData } from "../context/HrDataContext";
import { formatMoney } from "../utils/labels";

export function DashboardPage() {
  const { employees, leaveRequests, departments, payroll } = useHrData();

  const activeEmployees = employees.filter((e) => e.isActive).length;
  const pendingLeaves = leaveRequests.filter((r) => r.approvalStatus === "Pending").length;
  const payrollTotal = payroll.reduce((s, p) => s + p.netPay, 0);

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Overview aligned with your Access schema (data is in-browser for this demo).</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card stat">
          <div className="stat__value">{activeEmployees}</div>
          <div className="stat__label">Active employees</div>
        </div>
        <div className="card stat">
          <div className="stat__value">{pendingLeaves}</div>
          <div className="stat__label">Pending leave requests</div>
        </div>
        <div className="card stat">
          <div className="stat__value">{departments.length}</div>
          <div className="stat__label">Departments</div>
        </div>
        <div className="card stat">
          <div className="stat__value">{formatMoney(payrollTotal)}</div>
          <div className="stat__label">Net payroll (sample rows)</div>
        </div>
      </div>

      <div className="card">
        <div className="card__body">
          <h3 style={{ margin: "0 0 0.75rem", fontSize: "1rem" }}>Quick links</h3>
          <div className="btn-row">
            <Link to="/employees" className="btn btn--primary">
              Manage employees
            </Link>
            <Link to="/leave-requests" className="btn">
              Review leave requests
            </Link>
            <Link to="/attendance" className="btn">
              Log attendance
            </Link>
            <Link to="/payroll" className="btn">
              Payroll runs
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
