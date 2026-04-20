import { useState } from "react";
import { Modal } from "../components/Modal";
import { useHrData } from "../context/HrDataContext";
import type { Department } from "../types";

export function DepartmentsPage() {
  const { departments, addDepartment, updateDepartment, removeDepartment } = useHrData();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");

  function openCreate() {
    setEditing(null);
    setName("");
    setCode("");
    setModalOpen(true);
  }

  function openEdit(d: Department) {
    setEditing(d);
    setName(d.departmentName);
    setCode(d.departmentCode ?? "");
    setModalOpen(true);
  }

  function save() {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (editing) {
      updateDepartment(editing.departmentId, {
        departmentName: trimmed,
        departmentCode: code.trim() || null,
      });
    } else {
      addDepartment({ departmentName: trimmed, departmentCode: code.trim() || null });
    }
    setModalOpen(false);
  }

  function onDelete(d: Department) {
    const res = removeDepartment(d.departmentId);
    if (!res.ok) window.alert(res.message ?? "Cannot delete.");
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Departments</h2>
          <p>Matches table <strong>Departments</strong>: name, optional code.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          Add department
        </button>
      </div>

      <div className="card">
        <div className="table-wrap card__body" style={{ padding: 0 }}>
          {departments.length === 0 ? (
            <div className="empty">No departments yet.</div>
          ) : (
            <table className="data">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Code</th>
                  <th style={{ width: 160 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((d) => (
                  <tr key={d.departmentId}>
                    <td>{d.departmentId}</td>
                    <td>{d.departmentName}</td>
                    <td>{d.departmentCode ?? "—"}</td>
                    <td>
                      <div className="btn-row">
                        <button type="button" className="btn btn--sm" onClick={() => openEdit(d)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn--sm btn--danger" onClick={() => onDelete(d)}>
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
        title={editing ? "Edit department" : "New department"}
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
            <label htmlFor="dept-name">Department name</label>
            <input id="dept-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="dept-code">Department code</label>
            <input id="dept-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Optional" />
          </div>
        </div>
      </Modal>
    </>
  );
}
