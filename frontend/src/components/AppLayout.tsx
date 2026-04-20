import { NavLink, Outlet } from "react-router-dom";
import { useHrData } from "../context/HrDataContext";

const nav = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/departments", label: "Departments" },
  { to: "/positions", label: "Positions" },
  { to: "/employees", label: "Employees" },
  { to: "/attendance", label: "Attendance" },
  { to: "/leave-types", label: "Leave types" },
  { to: "/leave-requests", label: "Leave requests" },
  { to: "/payroll", label: "Payroll" },
];

export function AppLayout() {
  const { connectionMode, loading, error, refresh } = useHrData();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <h1>HR-SYS</h1>
          <span>
            {connectionMode === "supabase" ? "Connected to Supabase" : "Local demo data (no .env)"}
          </span>
        </div>
        <nav>
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? "active" : "")}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="main">
        {error ? (
          <div className="connection-banner connection-banner--error" role="alert">
            <span>{error}</span>
            <button type="button" className="btn btn--sm btn--primary" onClick={() => void refresh()}>
              Retry
            </button>
          </div>
        ) : null}
        {loading ? (
          <div className="connection-banner connection-banner--loading" role="status">
            Loading data from Supabase…
          </div>
        ) : null}
        <Outlet />
      </main>
    </div>
  );
}
