import type { Department, Employee, LeaveType, Position } from "../types";

export function employeeName(e: Employee | undefined): string {
  if (!e) return "—";
  return `${e.firstName} ${e.lastName}`.trim();
}

export function employeeLabel(
  employees: Employee[],
  id: number | null | undefined
): string {
  if (id == null) return "—";
  const e = employees.find((x) => x.employeeId === id);
  if (!e) return `#${id}`;
  const code = e.employeeCode ? ` ${e.employeeCode}` : "";
  return `${employeeName(e)}${code}`;
}

export function departmentLabel(
  departments: Department[],
  id: number | null | undefined
): string {
  if (id == null) return "—";
  const d = departments.find((x) => x.departmentId === id);
  return d?.departmentName ?? `#${id}`;
}

export function positionLabel(
  positions: Position[],
  id: number | null | undefined
): string {
  if (id == null) return "—";
  const p = positions.find((x) => x.positionId === id);
  return p?.positionTitle ?? `#${id}`;
}

export function leaveTypeLabel(
  leaveTypes: LeaveType[],
  id: number | null | undefined
): string {
  if (id == null) return "—";
  const t = leaveTypes.find((x) => x.leaveTypeId === id);
  return t?.leaveTypeName ?? `#${id}`;
}

export function formatMoney(n: number): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = iso.slice(0, 10);
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
    }).format(new Date(d + "T12:00:00"));
  } catch {
    return d;
  }
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
