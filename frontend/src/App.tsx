import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { HrDataProvider } from "./context/HrDataContext";
import { AttendancePage } from "./pages/AttendancePage";
import { DashboardPage } from "./pages/DashboardPage";
import { DepartmentsPage } from "./pages/DepartmentsPage";
import { EmployeesPage } from "./pages/EmployeesPage";
import { LeaveRequestsPage } from "./pages/LeaveRequestsPage";
import { LeaveTypesPage } from "./pages/LeaveTypesPage";
import { PayrollPage } from "./pages/PayrollPage";
import { PositionsPage } from "./pages/PositionsPage";

export default function App() {
  return (
    <HrDataProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="departments" element={<DepartmentsPage />} />
            <Route path="positions" element={<PositionsPage />} />
            <Route path="employees" element={<EmployeesPage />} />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="leave-types" element={<LeaveTypesPage />} />
            <Route path="leave-requests" element={<LeaveRequestsPage />} />
            <Route path="payroll" element={<PayrollPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </HrDataProvider>
  );
}
