import { useState } from "react";
import { Modal } from "../components/Modal";
import { useHrData } from "../context/HrDataContext";
import type { LeaveRequest } from "../types";
import { employeeLabel, formatDate, leaveTypeLabel } from "../utils/labels";

export function LeaveRequestsPage() {
  const { leaveRequests, employees, leaveTypes, addLeaveRequest, updateLeaveRequest, removeLeaveRequest } = useHrData();
  const [modalOpen, setModalOpen] = useState(false);
  const [employeeId, setEmployeeId] = useState("");
  const [leaveTypeId, setLeaveTypeId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");

  function openCreate() {
    setEmployeeId(employees[0] ? String(employees[0].employeeId) : "");
    setLeaveTypeId(leaveTypes[0] ? String(leaveTypes[0].leaveTypeId) : "");
    const today = new Date().toISOString().slice(0, 10);
    setStartDate(today);
    setEndDate(today);
    setReason("");
    setModalOpen(true);
  }

  function saveRequest() {
    const eid = Number(employeeId);
    const lid = Number(leaveTypeId);
    if (!Number.isFinite(eid) || !Number.isFinite(lid) || !startDate || !endDate) return;
    addLeaveRequest({
      employeeId: eid,
      leaveTypeId: lid,
      startDate,
      endDate,
      requestedOn: new Date().toISOString().slice(0, 10),
      approvalStatus: "Pending",
      approvedByEmployeeId: null,
      approvalDate: null,
      reason: reason.trim() || null,
    });
    setModalOpen(false);
  }

  function approve(row: LeaveRequest, approverId: number) {
    updateLeaveRequest(row.leaveRequestId, {
      approvalStatus: "Approved",
      approvedByEmployeeId: approverId,
      approvalDate: new Date().toISOString().slice(0, 10),
    });
  }

  function reject(row: LeaveRequest, approverId: number) {
    updateLeaveRequest(row.leaveRequestId, {
      approvalStatus: "Rejected",
      approvedByEmployeeId: approverId,
      approvalDate: new Date().toISOString().slice(0, 10),
    });
  }

  const defaultApprover = employees[0]?.employeeId;

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Leave requests</h2>
          <p>
            Matches <strong>LeaveRequests</strong>: requester, type, dates, status, optional approver (employee).
          </p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          New request
        </button>
      </div>

      <div className="card">
        <div className="table-wrap card__body" style={{ padding: 0 }}>
          {leaveRequests.length === 0 ? (
            <div className="empty">No leave requests yet.</div>
          ) : (
            <table className="data">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Type</th>
                  <th>Dates</th>
                  <th>Requested</th>
                  <th>Status</th>
                  <th>Approver</th>
                  <th>Reason</th>
                  <th style={{ width: 220 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaveRequests.map((r) => (
                  <tr key={r.leaveRequestId}>
                    <td>{employeeLabel(employees, r.employeeId)}</td>
                    <td>{leaveTypeLabel(leaveTypes, r.leaveTypeId)}</td>
                    <td>
                      {formatDate(r.startDate)} → {formatDate(r.endDate)}
                    </td>
                    <td>{formatDate(r.requestedOn)}</td>
                    <td>
                      {r.approvalStatus === "Approved" ? (
                        <span className="badge badge--success">Approved</span>
                      ) : r.approvalStatus === "Rejected" ? (
                        <span className="badge badge--danger">Rejected</span>
                      ) : (
                        <span className="badge badge--warn">Pending</span>
                      )}
                    </td>
                    <td>{employeeLabel(employees, r.approvedByEmployeeId)}</td>
                    <td style={{ maxWidth: 200, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {r.reason ?? "—"}
                    </td>
                    <td>
                      <div className="btn-row">
                        {r.approvalStatus === "Pending" && defaultApprover != null ? (
                          <>
                            <button
                              type="button"
                              className="btn btn--sm btn--primary"
                              onClick={() => approve(r, defaultApprover)}
                            >
                              Approve
                            </button>
                            <button type="button" className="btn btn--sm btn--danger" onClick={() => reject(r, defaultApprover)}>
                              Reject
                            </button>
                          </>
                        ) : null}
                        <button type="button" className="btn btn--sm btn--danger" onClick={() => removeLeaveRequest(r.leaveRequestId)}>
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

      <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginTop: "0.75rem" }}>
        Demo shortcut: Approve/Reject uses the first employee in the list as approver. You can change this when you wire a real auth layer.
      </p>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New leave request"
        footer={
          <>
            <button type="button" className="btn" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn--primary" onClick={saveRequest}>
              Submit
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
            <label>Leave type</label>
            <select value={leaveTypeId} onChange={(e) => setLeaveTypeId(e.target.value)}>
              {leaveTypes.map((t) => (
                <option key={t.leaveTypeId} value={t.leaveTypeId}>
                  {t.leaveTypeName}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Start date</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div className="field">
            <label>End date</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
          <div className="field field--full">
            <label>Reason</label>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>
        </div>
      </Modal>
    </>
  );
}
