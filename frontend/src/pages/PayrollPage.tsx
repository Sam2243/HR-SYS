import { useMemo, useState } from "react";
import { Modal } from "../components/Modal";
import { useHrData } from "../context/HrDataContext";
import type { PayrollRecord } from "../types";
import { employeeLabel, formatDate, formatMoney } from "../utils/labels";

export function PayrollPage() {
  const { payroll, employees, addPayroll, updatePayroll, removePayroll } = useHrData();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PayrollRecord | null>(null);
  const [employeeId, setEmployeeId] = useState("");
  const [payPeriodStart, setPayPeriodStart] = useState("");
  const [payPeriodEnd, setPayPeriodEnd] = useState("");
  const [grossPay, setGrossPay] = useState("");
  const [deductions, setDeductions] = useState("");
  const [netPay, setNetPay] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Bank Transfer");

  const totals = useMemo(() => {
    const gross = payroll.reduce((s, p) => s + p.grossPay, 0);
    const ded = payroll.reduce((s, p) => s + p.deductions, 0);
    const net = payroll.reduce((s, p) => s + p.netPay, 0);
    return { gross, ded, net };
  }, [payroll]);

  function openCreate() {
    setEditing(null);
    setEmployeeId(employees[0] ? String(employees[0].employeeId) : "");
    const start = "2026-04-01";
    const end = "2026-04-30";
    setPayPeriodStart(start);
    setPayPeriodEnd(end);
    setGrossPay("");
    setDeductions("0");
    setNetPay("");
    setPaymentDate("2026-05-01");
    setPaymentMethod("Bank Transfer");
    setModalOpen(true);
  }

  function openEdit(row: PayrollRecord) {
    setEditing(row);
    setEmployeeId(String(row.employeeId));
    setPayPeriodStart(row.payPeriodStart.slice(0, 10));
    setPayPeriodEnd(row.payPeriodEnd.slice(0, 10));
    setGrossPay(String(row.grossPay));
    setDeductions(String(row.deductions));
    setNetPay(String(row.netPay));
    setPaymentDate(row.paymentDate?.slice(0, 10) ?? "");
    setPaymentMethod(row.paymentMethod ?? "Bank Transfer");
    setModalOpen(true);
  }

  function save() {
    const eid = Number(employeeId);
    const g = Number(grossPay);
    const d = Number(deductions);
    const n = Number(netPay);
    if (!Number.isFinite(eid) || !payPeriodStart || !payPeriodEnd || !Number.isFinite(g) || !Number.isFinite(n)) {
      window.alert("Check employee, period dates, gross pay, and net pay.");
      return;
    }
    const payload = {
      employeeId: eid,
      payPeriodStart,
      payPeriodEnd,
      grossPay: g,
      deductions: Number.isFinite(d) ? d : 0,
      netPay: n,
      paymentDate: paymentDate.trim() || null,
      paymentMethod: paymentMethod.trim() || null,
    };
    if (editing) {
      updatePayroll(editing.payrollId, payload);
    } else {
      addPayroll(payload);
    }
    setModalOpen(false);
  }

  const sorted = useMemo(
    () => payroll.slice().sort((a, b) => b.payPeriodStart.localeCompare(a.payPeriodStart)),
    [payroll]
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Payroll</h2>
          <p>Matches <strong>Payroll</strong>: pay period, amounts, payment date and method.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          Add payroll row
        </button>
      </div>

      <div className="dashboard-grid" style={{ marginBottom: "1rem" }}>
        <div className="card stat">
          <div className="stat__value">{formatMoney(totals.gross)}</div>
          <div className="stat__label">Total gross (visible rows)</div>
        </div>
        <div className="card stat">
          <div className="stat__value">{formatMoney(totals.ded)}</div>
          <div className="stat__label">Total deductions</div>
        </div>
        <div className="card stat">
          <div className="stat__value">{formatMoney(totals.net)}</div>
          <div className="stat__label">Total net pay</div>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap card__body" style={{ padding: 0 }}>
          {sorted.length === 0 ? (
            <div className="empty">No payroll rows yet.</div>
          ) : (
            <table className="data">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Period</th>
                  <th>Gross</th>
                  <th>Deductions</th>
                  <th>Net</th>
                  <th>Payment</th>
                  <th>Method</th>
                  <th style={{ width: 140 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((p) => (
                  <tr key={p.payrollId}>
                    <td>{employeeLabel(employees, p.employeeId)}</td>
                    <td>
                      {formatDate(p.payPeriodStart)} – {formatDate(p.payPeriodEnd)}
                    </td>
                    <td>{formatMoney(p.grossPay)}</td>
                    <td>{formatMoney(p.deductions)}</td>
                    <td>{formatMoney(p.netPay)}</td>
                    <td>{formatDate(p.paymentDate)}</td>
                    <td>{p.paymentMethod ?? "—"}</td>
                    <td>
                      <div className="btn-row">
                        <button type="button" className="btn btn--sm" onClick={() => openEdit(p)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn--sm btn--danger" onClick={() => removePayroll(p.payrollId)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit payroll" : "Add payroll"}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn--primary" onClick={save}>
              Save
            </button>
          </>
        }
      >
        <div className="form-grid">
          <div className="field">
            <label>Employee</label>
            <select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)}>
              {employees.map((e) => (
                <option key={e.employeeId} value={e.employeeId}>
                  {e.firstName} {e.lastName}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Period start</label>
            <input type="date" value={payPeriodStart} onChange={(e) => setPayPeriodStart(e.target.value)} />
          </div>
          <div className="field">
            <label>Period end</label>
            <input type="date" value={payPeriodEnd} onChange={(e) => setPayPeriodEnd(e.target.value)} />
          </div>
          <div className="field">
            <label>Gross pay</label>
            <input inputMode="decimal" value={grossPay} onChange={(e) => setGrossPay(e.target.value)} />
          </div>
          <div className="field">
            <label>Deductions</label>
            <input inputMode="decimal" value={deductions} onChange={(e) => setDeductions(e.target.value)} />
          </div>
          <div className="field">
            <label>Net pay</label>
            <input inputMode="decimal" value={netPay} onChange={(e) => setNetPay(e.target.value)} />
          </div>
          <div className="field">
            <label>Payment date</label>
            <input type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} />
          </div>
          <div className="field">
            <label>Payment method</label>
            <input value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} />
          </div>
        </div>
      </Modal>
    </>
  );
}
