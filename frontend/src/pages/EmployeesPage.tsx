import { useMemo, useState } from "react";
import { Modal } from "../components/Modal";
import { useHrData } from "../context/HrDataContext";
import type { Employee } from "../types";
import { departmentLabel, employeeLabel, formatDate, formatMoney, positionLabel } from "../utils/labels";

const emptyForm = {
  employeeCode: "",
  firstName: "",
  lastName: "",
  gender: "",
  dateOfBirth: "",
  email: "",
  phone: "",
  address1: "",
  city: "",
  stateProvince: "",
  postalCode: "",
  country: "",
  hireDate: "",
  employmentStatus: "Active",
  departmentId: "",
  positionId: "",
  managerEmployeeId: "",
  baseSalary: "",
  isActive: true,
};

type FormState = typeof emptyForm;

function employeeToForm(e: Employee): FormState {
  return {
    employeeCode: e.employeeCode ?? "",
    firstName: e.firstName,
    lastName: e.lastName,
    gender: e.gender ?? "",
    dateOfBirth: e.dateOfBirth ?? "",
    email: e.email ?? "",
    phone: e.phone ?? "",
    address1: e.address1 ?? "",
    city: e.city ?? "",
    stateProvince: e.stateProvince ?? "",
    postalCode: e.postalCode ?? "",
    country: e.country ?? "",
    hireDate: e.hireDate,
    employmentStatus: e.employmentStatus,
    departmentId: e.departmentId != null ? String(e.departmentId) : "",
    positionId: e.positionId != null ? String(e.positionId) : "",
    managerEmployeeId: e.managerEmployeeId != null ? String(e.managerEmployeeId) : "",
    baseSalary: e.baseSalary != null ? String(e.baseSalary) : "",
    isActive: e.isActive,
  };
}

function parseNum(s: string): number | null {
  const t = s.trim();
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function EmployeesPage() {
  const { employees, departments, positions, addEmployee, updateEmployee, removeEmployee } = useHrData();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  const managerOptions = useMemo(() => {
    const id = editing?.employeeId;
    return employees.filter((e) => e.employeeId !== id);
  }, [employees, editing]);

  function openCreate() {
    setEditing(null);
    setForm({
      ...emptyForm,
      departmentId: departments[0] ? String(departments[0].departmentId) : "",
      positionId: positions[0] ? String(positions[0].positionId) : "",
      hireDate: new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  }

  function openEdit(e: Employee) {
    setEditing(e);
    setForm(employeeToForm(e));
    setModalOpen(true);
  }

  function save() {
    const fn = form.firstName.trim();
    const ln = form.lastName.trim();
    const hd = form.hireDate.trim();
    if (!fn || !ln || !hd) {
      window.alert("First name, last name, and hire date are required.");
      return;
    }
    const payload: Omit<Employee, "employeeId"> = {
      employeeCode: form.employeeCode.trim() || null,
      firstName: fn,
      lastName: ln,
      gender: form.gender.trim() || null,
      dateOfBirth: form.dateOfBirth.trim() || null,
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      address1: form.address1.trim() || null,
      city: form.city.trim() || null,
      stateProvince: form.stateProvince.trim() || null,
      postalCode: form.postalCode.trim() || null,
      country: form.country.trim() || null,
      hireDate: hd,
      employmentStatus: form.employmentStatus.trim() || "Active",
      departmentId: parseNum(form.departmentId),
      positionId: parseNum(form.positionId),
      managerEmployeeId: parseNum(form.managerEmployeeId),
      baseSalary: parseNum(form.baseSalary),
      isActive: form.isActive,
    };
    if (editing && payload.managerEmployeeId === editing.employeeId) {
      window.alert("An employee cannot be their own manager.");
      return;
    }
    if (editing) {
      updateEmployee(editing.employeeId, payload);
    } else {
      addEmployee(payload);
    }
    setModalOpen(false);
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Employees</h2>
          <p>Matches <strong>Employees</strong>: profile, org links, manager hierarchy, salary.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          Add employee
        </button>
      </div>

      <div className="card">
        <div className="table-wrap card__body" style={{ padding: 0 }}>
          {employees.length === 0 ? (
            <div className="empty">No employees yet.</div>
          ) : (
            <table className="data">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Position</th>
                  <th>Manager</th>
                  <th>Hire date</th>
                  <th>Salary</th>
                  <th>Status</th>
                  <th style={{ width: 160 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((e) => (
                  <tr key={e.employeeId}>
                    <td>{e.employeeCode ?? "—"}</td>
                    <td>
                      {e.firstName} {e.lastName}
                    </td>
                    <td>{departmentLabel(departments, e.departmentId)}</td>
                    <td>{positionLabel(positions, e.positionId)}</td>
                    <td>{employeeLabel(employees, e.managerEmployeeId)}</td>
                    <td>{formatDate(e.hireDate)}</td>
                    <td>{e.baseSalary != null ? formatMoney(e.baseSalary) : "—"}</td>
                    <td>
                      <span className={e.isActive ? "badge badge--success" : "badge badge--muted"}>
                        {e.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="btn-row">
                        <button type="button" className="btn btn--sm" onClick={() => openEdit(e)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn--sm btn--danger"
                          onClick={() => {
                            if (window.confirm(`Remove ${e.firstName} ${e.lastName} and related attendance/payroll rows?`)) {
                              removeEmployee(e.employeeId);
                            }
                          }}
                        >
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
        title={editing ? "Edit employee" : "New employee"}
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
            <label>Employee code</label>
            <input value={form.employeeCode} onChange={(ev) => setForm((f) => ({ ...f, employeeCode: ev.target.value }))} />
          </div>
          <div className="field">
            <label>First name</label>
            <input value={form.firstName} onChange={(ev) => setForm((f) => ({ ...f, firstName: ev.target.value }))} />
          </div>
          <div className="field">
            <label>Last name</label>
            <input value={form.lastName} onChange={(ev) => setForm((f) => ({ ...f, lastName: ev.target.value }))} />
          </div>
          <div className="field">
            <label>Gender</label>
            <input value={form.gender} onChange={(ev) => setForm((f) => ({ ...f, gender: ev.target.value }))} />
          </div>
          <div className="field">
            <label>Date of birth</label>
            <input type="date" value={form.dateOfBirth} onChange={(ev) => setForm((f) => ({ ...f, dateOfBirth: ev.target.value }))} />
          </div>
          <div className="field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={(ev) => setForm((f) => ({ ...f, email: ev.target.value }))} />
          </div>
          <div className="field">
            <label>Phone</label>
            <input value={form.phone} onChange={(ev) => setForm((f) => ({ ...f, phone: ev.target.value }))} />
          </div>
          <div className="field field--full">
            <label>Address</label>
            <input value={form.address1} onChange={(ev) => setForm((f) => ({ ...f, address1: ev.target.value }))} />
          </div>
          <div className="field">
            <label>City</label>
            <input value={form.city} onChange={(ev) => setForm((f) => ({ ...f, city: ev.target.value }))} />
          </div>
          <div className="field">
            <label>State / province</label>
            <input value={form.stateProvince} onChange={(ev) => setForm((f) => ({ ...f, stateProvince: ev.target.value }))} />
          </div>
          <div className="field">
            <label>Postal code</label>
            <input value={form.postalCode} onChange={(ev) => setForm((f) => ({ ...f, postalCode: ev.target.value }))} />
          </div>
          <div className="field">
            <label>Country</label>
            <input value={form.country} onChange={(ev) => setForm((f) => ({ ...f, country: ev.target.value }))} />
          </div>
          <div className="field">
            <label>Hire date</label>
            <input type="date" required value={form.hireDate} onChange={(ev) => setForm((f) => ({ ...f, hireDate: ev.target.value }))} />
          </div>
          <div className="field">
            <label>Employment status</label>
            <input value={form.employmentStatus} onChange={(ev) => setForm((f) => ({ ...f, employmentStatus: ev.target.value }))} />
          </div>
          <div className="field">
            <label>Department</label>
            <select value={form.departmentId} onChange={(ev) => setForm((f) => ({ ...f, departmentId: ev.target.value }))}>
              <option value="">Unassigned</option>
              {departments.map((d) => (
                <option key={d.departmentId} value={d.departmentId}>
                  {d.departmentName}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Position</label>
            <select value={form.positionId} onChange={(ev) => setForm((f) => ({ ...f, positionId: ev.target.value }))}>
              <option value="">Unassigned</option>
              {positions.map((p) => (
                <option key={p.positionId} value={p.positionId}>
                  {p.positionTitle}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Manager</label>
            <select
              value={form.managerEmployeeId}
              onChange={(ev) => setForm((f) => ({ ...f, managerEmployeeId: ev.target.value }))}
            >
              <option value="">None</option>
              {managerOptions.map((m) => (
                <option key={m.employeeId} value={m.employeeId}>
                  {m.firstName} {m.lastName}
                  {m.employeeCode ? ` (${m.employeeCode})` : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Base salary</label>
            <input inputMode="decimal" value={form.baseSalary} onChange={(ev) => setForm((f) => ({ ...f, baseSalary: ev.target.value }))} />
          </div>
          <div className="field">
            <label>Active</label>
            <select value={form.isActive ? "yes" : "no"} onChange={(ev) => setForm((f) => ({ ...f, isActive: ev.target.value === "yes" }))}>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>
        </div>
      </Modal>
    </>
  );
}
