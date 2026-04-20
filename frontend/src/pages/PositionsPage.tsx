import { useState } from "react";
import { Modal } from "../components/Modal";
import { useHrData } from "../context/HrDataContext";
import type { Position } from "../types";
import { departmentLabel } from "../utils/labels";

export function PositionsPage() {
  const { positions, departments, addPosition, updatePosition, removePosition } = useHrData();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Position | null>(null);
  const [title, setTitle] = useState("");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [isActive, setIsActive] = useState(true);

  function openCreate() {
    setEditing(null);
    setTitle("");
    setDepartmentId(departments[0] ? String(departments[0].departmentId) : "");
    setIsActive(true);
    setModalOpen(true);
  }

  function openEdit(p: Position) {
    setEditing(p);
    setTitle(p.positionTitle);
    setDepartmentId(p.departmentId != null ? String(p.departmentId) : "");
    setIsActive(p.isActive);
    setModalOpen(true);
  }

  function save() {
    const t = title.trim();
    if (!t) return;
    const dept = departmentId === "" ? null : Number(departmentId);
    if (editing) {
      updatePosition(editing.positionId, {
        positionTitle: t,
        departmentId: dept,
        isActive,
      });
    } else {
      addPosition({ positionTitle: t, departmentId: dept, isActive });
    }
    setModalOpen(false);
  }

  function onDelete(p: Position) {
    const res = removePosition(p.positionId);
    if (!res.ok) window.alert(res.message ?? "Cannot delete.");
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Positions</h2>
          <p>Matches <strong>Positions</strong>: title, department, active flag.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          Add position
        </button>
      </div>

      <div className="card">
        <div className="table-wrap card__body" style={{ padding: 0 }}>
          {positions.length === 0 ? (
            <div className="empty">No positions yet.</div>
          ) : (
            <table className="data">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Department</th>
                  <th>Active</th>
                  <th style={{ width: 160 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((p) => (
                  <tr key={p.positionId}>
                    <td>{p.positionId}</td>
                    <td>{p.positionTitle}</td>
                    <td>{departmentLabel(departments, p.departmentId)}</td>
                    <td>{p.isActive ? "Yes" : "No"}</td>
                    <td>
                      <div className="btn-row">
                        <button type="button" className="btn btn--sm" onClick={() => openEdit(p)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn--sm btn--danger" onClick={() => onDelete(p)}>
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
        title={editing ? "Edit position" : "New position"}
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
            <label htmlFor="pos-title">Position title</label>
            <input id="pos-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="pos-dept">Department</label>
            <select id="pos-dept" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
              <option value="">Unassigned</option>
              {departments.map((d) => (
                <option key={d.departmentId} value={d.departmentId}>
                  {d.departmentName}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="pos-active">Active</label>
            <select id="pos-active" value={isActive ? "yes" : "no"} onChange={(e) => setIsActive(e.target.value === "yes")}>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>
        </div>
      </Modal>
    </>
  );
}
