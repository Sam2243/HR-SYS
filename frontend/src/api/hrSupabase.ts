import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  AttendanceRecord,
  Department,
  Employee,
  LeaveRequest,
  LeaveType,
  PayrollRecord,
  Position,
} from "../types";

function num(v: unknown): number {
  if (typeof v === "number" && !Number.isNaN(v)) return v;
  if (typeof v === "string" && v.trim() !== "") return Number(v);
  return 0;
}

function str(v: unknown): string | null {
  if (v == null) return null;
  return String(v);
}

function dateStr(v: unknown): string {
  if (v == null) return "";
  const s = String(v);
  return s.length >= 10 ? s.slice(0, 10) : s;
}

function tsStr(v: unknown): string | null {
  if (v == null) return null;
  return String(v);
}

export function rowToDepartment(r: Record<string, unknown>): Department {
  return {
    departmentId: num(r.department_id),
    departmentName: str(r.department_name) ?? "",
    departmentCode: str(r.department_code),
  };
}

export function rowToPosition(r: Record<string, unknown>): Position {
  return {
    positionId: num(r.position_id),
    positionTitle: str(r.position_title) ?? "",
    departmentId: r.department_id == null ? null : num(r.department_id),
    isActive: Boolean(r.is_active),
  };
}

export function rowToEmployee(r: Record<string, unknown>): Employee {
  return {
    employeeId: num(r.employee_id),
    employeeCode: str(r.employee_code),
    firstName: str(r.first_name) ?? "",
    lastName: str(r.last_name) ?? "",
    gender: str(r.gender),
    dateOfBirth: r.date_of_birth == null ? null : dateStr(r.date_of_birth),
    email: str(r.email),
    phone: str(r.phone),
    address1: str(r.address1),
    city: str(r.city),
    stateProvince: str(r.state_province),
    postalCode: str(r.postal_code),
    country: str(r.country),
    hireDate: dateStr(r.hire_date),
    employmentStatus: str(r.employment_status) ?? "Active",
    departmentId: r.department_id == null ? null : num(r.department_id),
    positionId: r.position_id == null ? null : num(r.position_id),
    managerEmployeeId: r.manager_employee_id == null ? null : num(r.manager_employee_id),
    baseSalary: r.base_salary == null ? null : num(r.base_salary),
    isActive: Boolean(r.is_active),
  };
}

export function rowToAttendance(r: Record<string, unknown>): AttendanceRecord {
  return {
    attendanceId: num(r.attendance_id),
    employeeId: num(r.employee_id),
    attendanceDate: dateStr(r.attendance_date),
    checkInTime: tsStr(r.check_in_time),
    checkOutTime: tsStr(r.check_out_time),
    attendanceStatus: str(r.attendance_status) ?? "Present",
    notes: str(r.notes),
  };
}

export function rowToLeaveType(r: Record<string, unknown>): LeaveType {
  return {
    leaveTypeId: num(r.leave_type_id),
    leaveTypeName: str(r.leave_type_name) ?? "",
    annualAllowanceDays: num(r.annual_allowance_days),
  };
}

export function rowToLeaveRequest(r: Record<string, unknown>): LeaveRequest {
  const requested = tsStr(r.requested_on) ?? "";
  return {
    leaveRequestId: num(r.leave_request_id),
    employeeId: num(r.employee_id),
    leaveTypeId: num(r.leave_type_id),
    startDate: dateStr(r.start_date),
    endDate: dateStr(r.end_date),
    requestedOn: requested.length >= 10 ? requested.slice(0, 10) : requested,
    approvalStatus: str(r.approval_status) ?? "Pending",
    approvedByEmployeeId: r.approved_by_employee_id == null ? null : num(r.approved_by_employee_id),
    approvalDate: r.approval_date == null ? null : dateStr(r.approval_date),
    reason: str(r.reason),
  };
}

export function rowToPayroll(r: Record<string, unknown>): PayrollRecord {
  return {
    payrollId: num(r.payroll_id),
    employeeId: num(r.employee_id),
    payPeriodStart: dateStr(r.pay_period_start),
    payPeriodEnd: dateStr(r.pay_period_end),
    grossPay: num(r.gross_pay),
    deductions: num(r.deductions),
    netPay: num(r.net_pay),
    paymentDate: r.payment_date == null ? null : dateStr(r.payment_date),
    paymentMethod: str(r.payment_method),
  };
}

export async function fetchAllHrData(supabase: SupabaseClient) {
  const [dept, pos, emp, att, lt, lr, pr] = await Promise.all([
    supabase.from("departments").select("*").order("department_id"),
    supabase.from("positions").select("*").order("position_id"),
    supabase.from("employees").select("*").order("employee_id"),
    supabase.from("attendance").select("*").order("attendance_id"),
    supabase.from("leave_types").select("*").order("leave_type_id"),
    supabase.from("leave_requests").select("*").order("leave_request_id"),
    supabase.from("payroll").select("*").order("payroll_id"),
  ]);

  const checks = [dept, pos, emp, att, lt, lr, pr] as const;
  for (const c of checks) {
    if (c.error) throw new Error(c.error.message);
  }

  return {
    departments: (dept.data ?? []).map((r) => rowToDepartment(r as Record<string, unknown>)),
    positions: (pos.data ?? []).map((r) => rowToPosition(r as Record<string, unknown>)),
    employees: (emp.data ?? []).map((r) => rowToEmployee(r as Record<string, unknown>)),
    attendance: (att.data ?? []).map((r) => rowToAttendance(r as Record<string, unknown>)),
    leaveTypes: (lt.data ?? []).map((r) => rowToLeaveType(r as Record<string, unknown>)),
    leaveRequests: (lr.data ?? []).map((r) => rowToLeaveRequest(r as Record<string, unknown>)),
    payroll: (pr.data ?? []).map((r) => rowToPayroll(r as Record<string, unknown>)),
  };
}

function err(e: { message: string } | null): void {
  if (e) throw new Error(e.message);
}

export async function sbInsertDepartment(
  supabase: SupabaseClient,
  d: Omit<Department, "departmentId">
) {
  const { error } = await supabase.from("departments").insert({
    department_name: d.departmentName,
    department_code: d.departmentCode,
  });
  err(error);
}

export async function sbUpdateDepartment(
  supabase: SupabaseClient,
  id: number,
  d: Partial<Department>
) {
  const row: Record<string, unknown> = {};
  if (d.departmentName !== undefined) row.department_name = d.departmentName;
  if (d.departmentCode !== undefined) row.department_code = d.departmentCode;
  const { error } = await supabase.from("departments").update(row).eq("department_id", id);
  err(error);
}

export async function sbDeleteDepartment(supabase: SupabaseClient, id: number) {
  const { error } = await supabase.from("departments").delete().eq("department_id", id);
  err(error);
}

export async function sbInsertPosition(supabase: SupabaseClient, p: Omit<Position, "positionId">) {
  const { error } = await supabase.from("positions").insert({
    position_title: p.positionTitle,
    department_id: p.departmentId,
    is_active: p.isActive,
  });
  err(error);
}

export async function sbUpdatePosition(supabase: SupabaseClient, id: number, p: Partial<Position>) {
  const row: Record<string, unknown> = {};
  if (p.positionTitle !== undefined) row.position_title = p.positionTitle;
  if (p.departmentId !== undefined) row.department_id = p.departmentId;
  if (p.isActive !== undefined) row.is_active = p.isActive;
  const { error } = await supabase.from("positions").update(row).eq("position_id", id);
  err(error);
}

export async function sbDeletePosition(supabase: SupabaseClient, id: number) {
  const { error } = await supabase.from("positions").delete().eq("position_id", id);
  err(error);
}

export async function sbInsertEmployee(supabase: SupabaseClient, e: Omit<Employee, "employeeId">) {
  const { error } = await supabase.from("employees").insert({
    employee_code: e.employeeCode,
    first_name: e.firstName,
    last_name: e.lastName,
    gender: e.gender,
    date_of_birth: e.dateOfBirth || null,
    email: e.email,
    phone: e.phone,
    address1: e.address1,
    city: e.city,
    state_province: e.stateProvince,
    postal_code: e.postalCode,
    country: e.country,
    hire_date: e.hireDate,
    employment_status: e.employmentStatus,
    department_id: e.departmentId,
    position_id: e.positionId,
    manager_employee_id: e.managerEmployeeId,
    base_salary: e.baseSalary,
    is_active: e.isActive,
  });
  err(error);
}

export async function sbUpdateEmployee(supabase: SupabaseClient, id: number, e: Partial<Employee>) {
  const row: Record<string, unknown> = {};
  if (e.employeeCode !== undefined) row.employee_code = e.employeeCode;
  if (e.firstName !== undefined) row.first_name = e.firstName;
  if (e.lastName !== undefined) row.last_name = e.lastName;
  if (e.gender !== undefined) row.gender = e.gender;
  if (e.dateOfBirth !== undefined) row.date_of_birth = e.dateOfBirth || null;
  if (e.email !== undefined) row.email = e.email;
  if (e.phone !== undefined) row.phone = e.phone;
  if (e.address1 !== undefined) row.address1 = e.address1;
  if (e.city !== undefined) row.city = e.city;
  if (e.stateProvince !== undefined) row.state_province = e.stateProvince;
  if (e.postalCode !== undefined) row.postal_code = e.postalCode;
  if (e.country !== undefined) row.country = e.country;
  if (e.hireDate !== undefined) row.hire_date = e.hireDate;
  if (e.employmentStatus !== undefined) row.employment_status = e.employmentStatus;
  if (e.departmentId !== undefined) row.department_id = e.departmentId;
  if (e.positionId !== undefined) row.position_id = e.positionId;
  if (e.managerEmployeeId !== undefined) row.manager_employee_id = e.managerEmployeeId;
  if (e.baseSalary !== undefined) row.base_salary = e.baseSalary;
  if (e.isActive !== undefined) row.is_active = e.isActive;
  const { error } = await supabase.from("employees").update(row).eq("employee_id", id);
  err(error);
}

export async function sbDeleteEmployee(supabase: SupabaseClient, id: number) {
  const { error } = await supabase.from("employees").delete().eq("employee_id", id);
  err(error);
}

export async function sbInsertAttendance(
  supabase: SupabaseClient,
  a: Omit<AttendanceRecord, "attendanceId">
) {
  const { error } = await supabase.from("attendance").insert({
    employee_id: a.employeeId,
    attendance_date: a.attendanceDate,
    check_in_time: a.checkInTime,
    check_out_time: a.checkOutTime,
    attendance_status: a.attendanceStatus,
    notes: a.notes,
  });
  err(error);
}

export async function sbUpdateAttendance(
  supabase: SupabaseClient,
  id: number,
  a: Partial<AttendanceRecord>
) {
  const row: Record<string, unknown> = {};
  if (a.employeeId !== undefined) row.employee_id = a.employeeId;
  if (a.attendanceDate !== undefined) row.attendance_date = a.attendanceDate;
  if (a.checkInTime !== undefined) row.check_in_time = a.checkInTime;
  if (a.checkOutTime !== undefined) row.check_out_time = a.checkOutTime;
  if (a.attendanceStatus !== undefined) row.attendance_status = a.attendanceStatus;
  if (a.notes !== undefined) row.notes = a.notes;
  const { error } = await supabase.from("attendance").update(row).eq("attendance_id", id);
  err(error);
}

export async function sbDeleteAttendance(supabase: SupabaseClient, id: number) {
  const { error } = await supabase.from("attendance").delete().eq("attendance_id", id);
  err(error);
}

export async function sbInsertLeaveType(
  supabase: SupabaseClient,
  l: Omit<LeaveType, "leaveTypeId">
) {
  const { error } = await supabase.from("leave_types").insert({
    leave_type_name: l.leaveTypeName,
    annual_allowance_days: l.annualAllowanceDays,
  });
  err(error);
}

export async function sbUpdateLeaveType(
  supabase: SupabaseClient,
  id: number,
  l: Partial<LeaveType>
) {
  const row: Record<string, unknown> = {};
  if (l.leaveTypeName !== undefined) row.leave_type_name = l.leaveTypeName;
  if (l.annualAllowanceDays !== undefined) row.annual_allowance_days = l.annualAllowanceDays;
  const { error } = await supabase.from("leave_types").update(row).eq("leave_type_id", id);
  err(error);
}

export async function sbDeleteLeaveType(supabase: SupabaseClient, id: number) {
  const { error } = await supabase.from("leave_types").delete().eq("leave_type_id", id);
  err(error);
}

export async function sbInsertLeaveRequest(
  supabase: SupabaseClient,
  r: Omit<LeaveRequest, "leaveRequestId">
) {
  const { error } = await supabase.from("leave_requests").insert({
    employee_id: r.employeeId,
    leave_type_id: r.leaveTypeId,
    start_date: r.startDate,
    end_date: r.endDate,
    requested_on: r.requestedOn.includes("T") ? r.requestedOn : `${r.requestedOn}T12:00:00Z`,
    approval_status: r.approvalStatus,
    approved_by_employee_id: r.approvedByEmployeeId,
    approval_date: r.approvalDate,
    reason: r.reason,
  });
  err(error);
}

export async function sbUpdateLeaveRequest(
  supabase: SupabaseClient,
  id: number,
  r: Partial<LeaveRequest>
) {
  const row: Record<string, unknown> = {};
  if (r.employeeId !== undefined) row.employee_id = r.employeeId;
  if (r.leaveTypeId !== undefined) row.leave_type_id = r.leaveTypeId;
  if (r.startDate !== undefined) row.start_date = r.startDate;
  if (r.endDate !== undefined) row.end_date = r.endDate;
  if (r.requestedOn !== undefined) {
    row.requested_on = r.requestedOn.includes("T")
      ? r.requestedOn
      : `${r.requestedOn}T12:00:00Z`;
  }
  if (r.approvalStatus !== undefined) row.approval_status = r.approvalStatus;
  if (r.approvedByEmployeeId !== undefined) row.approved_by_employee_id = r.approvedByEmployeeId;
  if (r.approvalDate !== undefined) row.approval_date = r.approvalDate;
  if (r.reason !== undefined) row.reason = r.reason;
  const { error } = await supabase.from("leave_requests").update(row).eq("leave_request_id", id);
  err(error);
}

export async function sbDeleteLeaveRequest(supabase: SupabaseClient, id: number) {
  const { error } = await supabase.from("leave_requests").delete().eq("leave_request_id", id);
  err(error);
}

export async function sbInsertPayroll(
  supabase: SupabaseClient,
  p: Omit<PayrollRecord, "payrollId">
) {
  const { error } = await supabase.from("payroll").insert({
    employee_id: p.employeeId,
    pay_period_start: p.payPeriodStart,
    pay_period_end: p.payPeriodEnd,
    gross_pay: p.grossPay,
    deductions: p.deductions,
    net_pay: p.netPay,
    payment_date: p.paymentDate,
    payment_method: p.paymentMethod,
  });
  err(error);
}

export async function sbUpdatePayroll(
  supabase: SupabaseClient,
  id: number,
  p: Partial<PayrollRecord>
) {
  const row: Record<string, unknown> = {};
  if (p.employeeId !== undefined) row.employee_id = p.employeeId;
  if (p.payPeriodStart !== undefined) row.pay_period_start = p.payPeriodStart;
  if (p.payPeriodEnd !== undefined) row.pay_period_end = p.payPeriodEnd;
  if (p.grossPay !== undefined) row.gross_pay = p.grossPay;
  if (p.deductions !== undefined) row.deductions = p.deductions;
  if (p.netPay !== undefined) row.net_pay = p.netPay;
  if (p.paymentDate !== undefined) row.payment_date = p.paymentDate;
  if (p.paymentMethod !== undefined) row.payment_method = p.paymentMethod;
  const { error } = await supabase.from("payroll").update(row).eq("payroll_id", id);
  err(error);
}

export async function sbDeletePayroll(supabase: SupabaseClient, id: number) {
  const { error } = await supabase.from("payroll").delete().eq("payroll_id", id);
  err(error);
}
