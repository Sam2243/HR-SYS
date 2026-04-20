import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  fetchAllHrData,
  sbDeleteAttendance,
  sbDeleteDepartment,
  sbDeleteEmployee,
  sbDeleteLeaveRequest,
  sbDeleteLeaveType,
  sbDeletePayroll,
  sbDeletePosition,
  sbInsertAttendance,
  sbInsertDepartment,
  sbInsertEmployee,
  sbInsertLeaveRequest,
  sbInsertLeaveType,
  sbInsertPayroll,
  sbInsertPosition,
  sbUpdateAttendance,
  sbUpdateDepartment,
  sbUpdateEmployee,
  sbUpdateLeaveRequest,
  sbUpdateLeaveType,
  sbUpdatePayroll,
  sbUpdatePosition,
} from "../api/hrSupabase";
import {
  initialAttendance,
  initialDepartments,
  initialEmployees,
  initialLeaveRequests,
  initialLeaveTypes,
  initialPayroll,
  initialPositions,
} from "../data/mockData";
import { getSupabaseClient } from "../lib/supabaseClient";
import type {
  AttendanceRecord,
  Department,
  Employee,
  LeaveRequest,
  LeaveType,
  PayrollRecord,
  Position,
} from "../types";

export type HrConnectionMode = "mock" | "supabase";

function nextId<T extends Record<string, unknown>>(rows: T[], key: keyof T): number {
  if (rows.length === 0) return 1;
  return Math.max(...rows.map((r) => Number(r[key]))) + 1;
}

type HrDataContextValue = {
  connectionMode: HrConnectionMode;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;

  departments: Department[];
  positions: Position[];
  employees: Employee[];
  attendance: AttendanceRecord[];
  leaveTypes: LeaveType[];
  leaveRequests: LeaveRequest[];
  payroll: PayrollRecord[];

  addDepartment: (d: Omit<Department, "departmentId">) => void;
  updateDepartment: (id: number, patch: Partial<Department>) => void;
  removeDepartment: (id: number) => { ok: boolean; message?: string };

  addPosition: (p: Omit<Position, "positionId">) => void;
  updatePosition: (id: number, patch: Partial<Position>) => void;
  removePosition: (id: number) => { ok: boolean; message?: string };

  addEmployee: (e: Omit<Employee, "employeeId">) => void;
  updateEmployee: (id: number, patch: Partial<Employee>) => void;
  removeEmployee: (id: number) => void;

  addAttendance: (a: Omit<AttendanceRecord, "attendanceId">) => void;
  updateAttendance: (id: number, patch: Partial<AttendanceRecord>) => void;
  removeAttendance: (id: number) => void;

  addLeaveType: (l: Omit<LeaveType, "leaveTypeId">) => void;
  updateLeaveType: (id: number, patch: Partial<LeaveType>) => void;
  removeLeaveType: (id: number) => { ok: boolean; message?: string };

  addLeaveRequest: (r: Omit<LeaveRequest, "leaveRequestId">) => void;
  updateLeaveRequest: (id: number, patch: Partial<LeaveRequest>) => void;
  removeLeaveRequest: (id: number) => void;

  addPayroll: (p: Omit<PayrollRecord, "payrollId">) => void;
  updatePayroll: (id: number, patch: Partial<PayrollRecord>) => void;
  removePayroll: (id: number) => void;
};

const HrDataContext = createContext<HrDataContextValue | null>(null);

function reportError(e: unknown) {
  window.alert(e instanceof Error ? e.message : String(e));
}

export function HrDataProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const mode: HrConnectionMode = supabase ? "supabase" : "mock";

  const [loading, setLoading] = useState(Boolean(supabase));
  const [error, setError] = useState<string | null>(null);

  const [departments, setDepartments] = useState<Department[]>(
    () => (supabase ? [] : initialDepartments)
  );
  const [positions, setPositions] = useState<Position[]>(() => (supabase ? [] : initialPositions));
  const [employees, setEmployees] = useState<Employee[]>(() => (supabase ? [] : initialEmployees));
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() =>
    supabase ? [] : initialAttendance
  );
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>(() => (supabase ? [] : initialLeaveTypes));
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(() =>
    supabase ? [] : initialLeaveRequests
  );
  const [payroll, setPayroll] = useState<PayrollRecord[]>(() => (supabase ? [] : initialPayroll));

  const refresh = useCallback(async () => {
    if (!supabase) return;
    setError(null);
    setLoading(true);
    try {
      const data = await fetchAllHrData(supabase);
      setDepartments(data.departments);
      setPositions(data.positions);
      setEmployees(data.employees);
      setAttendance(data.attendance);
      setLeaveTypes(data.leaveTypes);
      setLeaveRequests(data.leaveRequests);
      setPayroll(data.payroll);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    if (supabase) void refresh();
  }, [supabase, refresh]);

  const addDepartment = useCallback(
    (d: Omit<Department, "departmentId">) => {
      if (supabase) {
        void (async () => {
          try {
            await sbInsertDepartment(supabase, d);
            await refresh();
          } catch (e) {
            reportError(e);
          }
        })();
        return;
      }
      setDepartments((prev) => [...prev, { ...d, departmentId: nextId(prev, "departmentId") }]);
    },
    [supabase, refresh]
  );

  const updateDepartment = useCallback(
    (id: number, patch: Partial<Department>) => {
      if (supabase) {
        void (async () => {
          try {
            await sbUpdateDepartment(supabase, id, patch);
            await refresh();
          } catch (e) {
            reportError(e);
          }
        })();
        return;
      }
      setDepartments((prev) => prev.map((x) => (x.departmentId === id ? { ...x, ...patch } : x)));
    },
    [supabase, refresh]
  );

  const removeDepartment = useCallback(
    (id: number): { ok: boolean; message?: string } => {
      if (positions.some((p) => p.departmentId === id)) {
        return { ok: false, message: "Cannot delete: positions are assigned to this department." };
      }
      if (employees.some((e) => e.departmentId === id)) {
        return { ok: false, message: "Cannot delete: employees are assigned to this department." };
      }
      if (supabase) {
        void (async () => {
          try {
            await sbDeleteDepartment(supabase, id);
            await refresh();
          } catch (e) {
            reportError(e);
          }
        })();
        return { ok: true };
      }
      setDepartments((prev) => prev.filter((d) => d.departmentId !== id));
      return { ok: true };
    },
    [supabase, refresh, positions, employees]
  );

  const addPosition = useCallback(
    (p: Omit<Position, "positionId">) => {
      if (supabase) {
        void (async () => {
          try {
            await sbInsertPosition(supabase, p);
            await refresh();
          } catch (e) {
            reportError(e);
          }
        })();
        return;
      }
      setPositions((prev) => [...prev, { ...p, positionId: nextId(prev, "positionId") }]);
    },
    [supabase, refresh]
  );

  const updatePosition = useCallback(
    (id: number, patch: Partial<Position>) => {
      if (supabase) {
        void (async () => {
          try {
            await sbUpdatePosition(supabase, id, patch);
            await refresh();
          } catch (e) {
            reportError(e);
          }
        })();
        return;
      }
      setPositions((prev) => prev.map((x) => (x.positionId === id ? { ...x, ...patch } : x)));
    },
    [supabase, refresh]
  );

  const removePosition = useCallback(
    (id: number): { ok: boolean; message?: string } => {
      if (employees.some((e) => e.positionId === id)) {
        return { ok: false, message: "Cannot delete: employees hold this position." };
      }
      if (supabase) {
        void (async () => {
          try {
            await sbDeletePosition(supabase, id);
            await refresh();
          } catch (e) {
            reportError(e);
          }
        })();
        return { ok: true };
      }
      setPositions((prev) => prev.filter((p) => p.positionId !== id));
      return { ok: true };
    },
    [supabase, refresh, employees]
  );

  const addEmployee = useCallback(
    (e: Omit<Employee, "employeeId">) => {
      if (supabase) {
        void (async () => {
          try {
            await sbInsertEmployee(supabase, e);
            await refresh();
          } catch (err) {
            reportError(err);
          }
        })();
        return;
      }
      setEmployees((prev) => [...prev, { ...e, employeeId: nextId(prev, "employeeId") }]);
    },
    [supabase, refresh]
  );

  const updateEmployee = useCallback(
    (id: number, patch: Partial<Employee>) => {
      if (supabase) {
        void (async () => {
          try {
            await sbUpdateEmployee(supabase, id, patch);
            await refresh();
          } catch (err) {
            reportError(err);
          }
        })();
        return;
      }
      setEmployees((prev) => prev.map((x) => (x.employeeId === id ? { ...x, ...patch } : x)));
    },
    [supabase, refresh]
  );

  const removeEmployee = useCallback(
    (id: number) => {
      if (supabase) {
        void (async () => {
          try {
            await sbDeleteEmployee(supabase, id);
            await refresh();
          } catch (err) {
            reportError(err);
          }
        })();
        return;
      }
      setEmployees((prev) =>
        prev
          .filter((e) => e.employeeId !== id)
          .map((e) => (e.managerEmployeeId === id ? { ...e, managerEmployeeId: null } : e))
      );
      setAttendance((prev) => prev.filter((a) => a.employeeId !== id));
      setLeaveRequests((prev) =>
        prev
          .filter((r) => r.employeeId !== id)
          .map((r) =>
            r.approvedByEmployeeId === id
              ? { ...r, approvedByEmployeeId: null, approvalDate: null }
              : r
          )
      );
      setPayroll((prev) => prev.filter((p) => p.employeeId !== id));
    },
    [supabase, refresh]
  );

  const addAttendance = useCallback(
    (a: Omit<AttendanceRecord, "attendanceId">) => {
      if (supabase) {
        void (async () => {
          try {
            await sbInsertAttendance(supabase, a);
            await refresh();
          } catch (err) {
            reportError(err);
          }
        })();
        return;
      }
      setAttendance((prev) => [...prev, { ...a, attendanceId: nextId(prev, "attendanceId") }]);
    },
    [supabase, refresh]
  );

  const updateAttendance = useCallback(
    (id: number, patch: Partial<AttendanceRecord>) => {
      if (supabase) {
        void (async () => {
          try {
            await sbUpdateAttendance(supabase, id, patch);
            await refresh();
          } catch (err) {
            reportError(err);
          }
        })();
        return;
      }
      setAttendance((prev) => prev.map((x) => (x.attendanceId === id ? { ...x, ...patch } : x)));
    },
    [supabase, refresh]
  );

  const removeAttendance = useCallback(
    (id: number) => {
      if (supabase) {
        void (async () => {
          try {
            await sbDeleteAttendance(supabase, id);
            await refresh();
          } catch (err) {
            reportError(err);
          }
        })();
        return;
      }
      setAttendance((prev) => prev.filter((a) => a.attendanceId !== id));
    },
    [supabase, refresh]
  );

  const addLeaveType = useCallback(
    (l: Omit<LeaveType, "leaveTypeId">) => {
      if (supabase) {
        void (async () => {
          try {
            await sbInsertLeaveType(supabase, l);
            await refresh();
          } catch (err) {
            reportError(err);
          }
        })();
        return;
      }
      setLeaveTypes((prev) => [...prev, { ...l, leaveTypeId: nextId(prev, "leaveTypeId") }]);
    },
    [supabase, refresh]
  );

  const updateLeaveType = useCallback(
    (id: number, patch: Partial<LeaveType>) => {
      if (supabase) {
        void (async () => {
          try {
            await sbUpdateLeaveType(supabase, id, patch);
            await refresh();
          } catch (err) {
            reportError(err);
          }
        })();
        return;
      }
      setLeaveTypes((prev) => prev.map((x) => (x.leaveTypeId === id ? { ...x, ...patch } : x)));
    },
    [supabase, refresh]
  );

  const removeLeaveType = useCallback(
    (id: number): { ok: boolean; message?: string } => {
      if (leaveRequests.some((r) => r.leaveTypeId === id)) {
        return { ok: false, message: "Cannot delete: leave requests use this type." };
      }
      if (supabase) {
        void (async () => {
          try {
            await sbDeleteLeaveType(supabase, id);
            await refresh();
          } catch (err) {
            reportError(err);
          }
        })();
        return { ok: true };
      }
      setLeaveTypes((prev) => prev.filter((l) => l.leaveTypeId !== id));
      return { ok: true };
    },
    [supabase, refresh, leaveRequests]
  );

  const addLeaveRequest = useCallback(
    (r: Omit<LeaveRequest, "leaveRequestId">) => {
      if (supabase) {
        void (async () => {
          try {
            await sbInsertLeaveRequest(supabase, r);
            await refresh();
          } catch (err) {
            reportError(err);
          }
        })();
        return;
      }
      setLeaveRequests((prev) => [...prev, { ...r, leaveRequestId: nextId(prev, "leaveRequestId") }]);
    },
    [supabase, refresh]
  );

  const updateLeaveRequest = useCallback(
    (id: number, patch: Partial<LeaveRequest>) => {
      if (supabase) {
        void (async () => {
          try {
            await sbUpdateLeaveRequest(supabase, id, patch);
            await refresh();
          } catch (err) {
            reportError(err);
          }
        })();
        return;
      }
      setLeaveRequests((prev) => prev.map((x) => (x.leaveRequestId === id ? { ...x, ...patch } : x)));
    },
    [supabase, refresh]
  );

  const removeLeaveRequest = useCallback(
    (id: number) => {
      if (supabase) {
        void (async () => {
          try {
            await sbDeleteLeaveRequest(supabase, id);
            await refresh();
          } catch (err) {
            reportError(err);
          }
        })();
        return;
      }
      setLeaveRequests((prev) => prev.filter((r) => r.leaveRequestId !== id));
    },
    [supabase, refresh]
  );

  const addPayroll = useCallback(
    (p: Omit<PayrollRecord, "payrollId">) => {
      if (supabase) {
        void (async () => {
          try {
            await sbInsertPayroll(supabase, p);
            await refresh();
          } catch (err) {
            reportError(err);
          }
        })();
        return;
      }
      setPayroll((prev) => [...prev, { ...p, payrollId: nextId(prev, "payrollId") }]);
    },
    [supabase, refresh]
  );

  const updatePayroll = useCallback(
    (id: number, patch: Partial<PayrollRecord>) => {
      if (supabase) {
        void (async () => {
          try {
            await sbUpdatePayroll(supabase, id, patch);
            await refresh();
          } catch (err) {
            reportError(err);
          }
        })();
        return;
      }
      setPayroll((prev) => prev.map((x) => (x.payrollId === id ? { ...x, ...patch } : x)));
    },
    [supabase, refresh]
  );

  const removePayroll = useCallback(
    (id: number) => {
      if (supabase) {
        void (async () => {
          try {
            await sbDeletePayroll(supabase, id);
            await refresh();
          } catch (err) {
            reportError(err);
          }
        })();
        return;
      }
      setPayroll((prev) => prev.filter((p) => p.payrollId !== id));
    },
    [supabase, refresh]
  );

  const value = useMemo<HrDataContextValue>(
    () => ({
      connectionMode: mode,
      loading,
      error,
      refresh,
      departments,
      positions,
      employees,
      attendance,
      leaveTypes,
      leaveRequests,
      payroll,
      addDepartment,
      updateDepartment,
      removeDepartment,
      addPosition,
      updatePosition,
      removePosition,
      addEmployee,
      updateEmployee,
      removeEmployee,
      addAttendance,
      updateAttendance,
      removeAttendance,
      addLeaveType,
      updateLeaveType,
      removeLeaveType,
      addLeaveRequest,
      updateLeaveRequest,
      removeLeaveRequest,
      addPayroll,
      updatePayroll,
      removePayroll,
    }),
    [
      mode,
      loading,
      error,
      refresh,
      departments,
      positions,
      employees,
      attendance,
      leaveTypes,
      leaveRequests,
      payroll,
      addDepartment,
      updateDepartment,
      removeDepartment,
      addPosition,
      updatePosition,
      removePosition,
      addEmployee,
      updateEmployee,
      removeEmployee,
      addAttendance,
      updateAttendance,
      removeAttendance,
      addLeaveType,
      updateLeaveType,
      removeLeaveType,
      addLeaveRequest,
      updateLeaveRequest,
      removeLeaveRequest,
      addPayroll,
      updatePayroll,
      removePayroll,
    ]
  );

  return <HrDataContext.Provider value={value}>{children}</HrDataContext.Provider>;
}

export function useHrData(): HrDataContextValue {
  const ctx = useContext(HrDataContext);
  if (!ctx) throw new Error("useHrData must be used within HrDataProvider");
  return ctx;
}
