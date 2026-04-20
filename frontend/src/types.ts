export interface Department {
  departmentId: number;
  departmentName: string;
  departmentCode: string | null;
}

export interface Position {
  positionId: number;
  positionTitle: string;
  departmentId: number | null;
  isActive: boolean;
}

export interface Employee {
  employeeId: number;
  employeeCode: string | null;
  firstName: string;
  lastName: string;
  gender: string | null;
  dateOfBirth: string | null;
  email: string | null;
  phone: string | null;
  address1: string | null;
  city: string | null;
  stateProvince: string | null;
  postalCode: string | null;
  country: string | null;
  hireDate: string;
  employmentStatus: string;
  departmentId: number | null;
  positionId: number | null;
  managerEmployeeId: number | null;
  baseSalary: number | null;
  isActive: boolean;
}

export interface AttendanceRecord {
  attendanceId: number;
  employeeId: number;
  attendanceDate: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  attendanceStatus: string;
  notes: string | null;
}

export interface LeaveType {
  leaveTypeId: number;
  leaveTypeName: string;
  annualAllowanceDays: number;
}

export interface LeaveRequest {
  leaveRequestId: number;
  employeeId: number;
  leaveTypeId: number;
  startDate: string;
  endDate: string;
  requestedOn: string;
  approvalStatus: string;
  approvedByEmployeeId: number | null;
  approvalDate: string | null;
  reason: string | null;
}

export interface PayrollRecord {
  payrollId: number;
  employeeId: number;
  payPeriodStart: string;
  payPeriodEnd: string;
  grossPay: number;
  deductions: number;
  netPay: number;
  paymentDate: string | null;
  paymentMethod: string | null;
}
