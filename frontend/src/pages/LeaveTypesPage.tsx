import { useState } from "react";
import { Modal } from "../components/Modal";
import { useHrData } from "../context/HrDataContext";
import type { LeaveType } from "../types";

export function LeaveTypesPage() {
  const { leaveTypes, addLeaveType, updateLeaveType, removeLeaveType } = useHrData();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<LeaveType | null>(null);
  const [name, setName] = useState("");
  const [days, setDays] = useState("");

  function openCreate() {
    setEditing(null);
    setName("");
    setDays("12");
    setModalOpen(true);
  }

  function openEdit(l: LeaveType) {
    setEditing(l);
    setName(l.leaveTypeName);
    setDays(String(l.annualAllowanceDays));
    setModalOpen(true);
  }

  function save() {
    const n = name.trim();
    const d = Number(days);
    if (!n || !Number.isFinite(d)) return;
    if (editing) {
      updateLeaveType(editing.leaveTypeId, { leaveTypeName: n, annualAllowanceDays: d });
    } else {
      addLeaveType({ leaveTypeName: n, annualAllowanceDays: d });
    }
    setModalOpen(false);
  }

  function onDelete(l: LeaveType) {
    const res = removeLeaveType(l.leaveTypeId);
    if (!res.ok) window.alert(res.message ?? "Cannot delete.");
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Leave types</h2>
          <p>Matches <strong>LeaveTypes</strong>: catalog and annual allowance (days).</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          Add leave type
        </button>
      </div>

      <div className="card">
        <div className="table-wrap card__body" style={{ padding: 0 }}>
          {leaveTypes.length === 0 ? (
            <div className="empty">No leave types yet.</div>
          ) : (
            <table className="data">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Annual allowance (days)</th>
                  <th style={{ width: 160 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaveTypes.map((l) => (
                  <tr key={l.leaveTypeId}>
                    <td>{l.leaveTypeId}</td>
                    <td>{l.leaveTypeName}</td>
                    <td>{l.annualAllowanceDays}</td>
                    <td>
                      <div className="btn-row">
                        <button type="button" className="btn btn--sm" onClick={() => openEdit(l)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn--sm btn--danger" onClick={() => onDelete(l)}>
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
        title={editing ? "Edit leave type" : "New leave type"}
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
          <div className="field field--full">
            <label>Leave type name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label>Annual allowance (days)</label>
            <input inputMode="decimal" value={days} onChange={(e) => setDays(e.target.value)} />
          </div>
        </div>
      </Modal>
    </>
  );
}
