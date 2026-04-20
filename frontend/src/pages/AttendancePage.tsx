import { useMemo, useState } from "react";
import { Modal } from "../components/Modal";
import { useHrData } from "../context/HrDataContext";
import type { AttendanceRecord } from "../types";
import { employeeLabel, formatDate, formatDateTime } from "../utils/labels";

const statuses = ["Present", "Absent", "Leave", "Half-day", "Remote"];

export function AttendancePage() {
  const { attendance, employees, addAttendance, updateAttendance, removeAttendance } = useHrData();
  const [employeeFilter, setEmployeeFilter] = useState<string>("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AttendanceRecord | null>(null);
  const [employeeId, setEmployeeId] = useState("");
  const [attendanceDate, setAttendanceDate] = useState("");
  const [checkInTime, setCheckInTime] = useState("");
  const [checkOutTime, setCheckOutTime] = useState("");
  const [attendanceStatus, setAttendanceStatus] = useState("Present");
  const [notes, setNotes] = useState("");

  const filtered = useMemo(() => {
    const eid = employeeFilter === "" ? null : Number(employeeFilter);
    return attendance
      .filter((a) => (eid == null || Number.isNaN(eid) ? true : a.employeeId === eid))
      .slice()
      .sort((a, b) => b.attendanceDate.localeCompare(a.attendanceDate));
  }, [attendance, employeeFilter]);

  function openCreate() {
    setEditing(null);
    setEmployeeId(employees[0] ? String(employees[0].employeeId) : "");
    setAttendanceDate(new Date().toISOString().slice(0, 10));
    setCheckInTime("");
    setCheckOutTime("");
    setAttendanceStatus("Present");
    setNotes("");
    setModalOpen(true);
  }

  function openEdit(row: AttendanceRecord) {
    setEditing(row);
    setEmployeeId(String(row.employeeId));
    setAttendanceDate(row.attendanceDate.slice(0, 10));
    setCheckInTime(row.checkInTime ? row.checkInTime.slice(0, 16) : "");
    setCheckOutTime(row.checkOutTime ? row.checkOutTime.slice(0, 16) : "");
    setAttendanceStatus(row.attendanceStatus);
    setNotes(row.notes ?? "");
    setModalOpen(true);
  }

  function toIsoDateTime(local: string): string | null {
    const t = local.trim();
    if (!t) return null;
    const d = new Date(t);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  }

  function save() {
    const eid = Number(employeeId);
    if (!Number.isFinite(eid) || !attendanceDate.trim()) return;
    const payload = {
      employeeId: eid,
      attendanceDate: attendanceDate.trim(),
      checkInTime: toIsoDateTime(checkInTime),
      checkOutTime: toIsoDateTime(checkOutTime),
      attendanceStatus,
      notes: notes.trim() || null,
    };
    if (editing) {
      updateAttendance(editing.attendanceId, payload);
    } else {
      addAttendance(payload);
    }
    setModalOpen(false);
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Attendance</h2>
          <p>Matches <strong>Attendance</strong>: daily status and optional check-in/out.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          Log attendance
        </button>
      </div>

      <div className="filters card card__body">
        <div className="field">
          <label htmlFor="attn-filter-emp">Filter by employee</label>
          <select id="attn-filter-emp" value={employeeFilter} onChange={(e) => setEmployeeFilter(e.target.value)}>
            <option value="">All employees</option>
            {employees.map((e) => (
              <option key={e.employeeId} value={e.employeeId}>
                {e.firstName} {e.lastName}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap card__body" style={{ padding: 0 }}>
          {filtered.length === 0 ? (
            <div className="empty">No attendance rows for this filter.</div>
          ) : (
            <table className="data">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Employee</th>
                  <th>Status</th>
                  <th>Check in</th>
                  <th>Check out</th>
                  <th>Notes</th>
                  <th style={{ width: 160 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr key={a.attendanceId}>
                    <td>{formatDate(a.attendanceDate)}</td>
                    <td>{employeeLabel(employees, a.employeeId)}</td>
                    <td>{a.attendanceStatus}</td>
                    <td>{formatDateTime(a.checkInTime)}</td>
                    <td>{formatDateTime(a.checkOutTime)}</td>
                    <td>{a.notes ?? "—"}</td>
                    <td>
                      <div className="btn-row">
                        <button type="button" className="btn btn--sm" onClick={() => openEdit(a)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn--sm btn--danger" onClick={() => removeAttendance(a.attendanceId)}>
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
        title={editing ? "Edit attendance" : "Log attendance"}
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
            <label>Attendance date</label>
            <input type="date" value={attendanceDate} onChange={(e) => setAttendanceDate(e.target.value)} />
          </div>
          <div className="field">
            <label>Status</label>
            <select value={attendanceStatus} onChange={(e) => setAttendanceStatus(e.target.value)}>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Check in (optional)</label>
            <input type="datetime-local" value={checkInTime} onChange={(e) => setCheckInTime(e.target.value)} />
          </div>
          <div className="field">
            <label>Check out (optional)</label>
            <input type="datetime-local" value={checkOutTime} onChange={(e) => setCheckOutTime(e.target.value)} />
          </div>
          <div className="field field--full">
            <label>Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </div>
      </Modal>
    </>
  );
}
