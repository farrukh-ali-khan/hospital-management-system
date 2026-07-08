import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity,
  LayoutDashboard,
  Users,
  Stethoscope,
  CalendarDays,
  FileText,
  Receipt,
  Pill,
  BedDouble,
  Bell,
  LogOut,
} from "lucide-react";
import { useAuthStore } from "../store/authStore";

const NAV_BY_ROLE = {
  ADMIN: [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/admin/patients", label: "Patients", icon: Users },
    { to: "/admin/doctors", label: "Doctors", icon: Stethoscope },
    { to: "/admin/appointments", label: "Appointments", icon: CalendarDays },
    { to: "/admin/invoices", label: "Billing", icon: Receipt },
    { to: "/admin/medicines", label: "Pharmacy", icon: Pill },
    { to: "/admin/rooms", label: "Rooms", icon: BedDouble },
  ],
  DOCTOR: [
    { to: "/doctor", label: "Dashboard", icon: LayoutDashboard, end: true },
    {
      to: "/doctor/appointments",
      label: "My Appointments",
      icon: CalendarDays,
    },
    { to: "/doctor/records", label: "Medical Records", icon: FileText },
  ],
  RECEPTIONIST: [
    {
      to: "/receptionist",
      label: "Dashboard",
      icon: LayoutDashboard,
      end: true,
    },
    { to: "/receptionist/patients", label: "Patients", icon: Users },
    {
      to: "/receptionist/appointments",
      label: "Appointments",
      icon: CalendarDays,
    },
    { to: "/receptionist/invoices", label: "Billing", icon: Receipt },
    { to: "/receptionist/rooms", label: "Rooms", icon: BedDouble },
    { to: "/receptionist/medicines", label: "Pharmacy", icon: Pill },
  ],
  PATIENT: [
    { to: "/patient", label: "Dashboard", icon: LayoutDashboard, end: true },
    {
      to: "/patient/appointments",
      label: "My Appointments",
      icon: CalendarDays,
    },
    { to: "/patient/records", label: "My Records", icon: FileText },
    { to: "/patient/invoices", label: "My Bills", icon: Receipt },
  ],
};

const DashboardLayout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const navItems = NAV_BY_ROLE[user?.role] || [];

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex bg-surface">
      <aside className="w-64 shrink-0 border-r border-ink/5 bg-surface-card flex flex-col">
        <div className="h-16 flex items-center gap-2 px-6 border-b border-ink/5">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
            <Activity className="w-4 h-4 text-white" strokeWidth={2.5} />
          </div>
          <span className="font-bold text-ink tracking-tight">HMS</span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-ink-muted hover:bg-ink/5 hover:text-ink"
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-ink/5">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink-muted hover:bg-status-cancelled/10 hover:text-status-cancelled transition"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 flex items-center justify-between px-6 border-b border-ink/5 bg-surface-card">
          <div className="text-sm text-ink-muted">
            Signed in as{" "}
            <span className="font-medium text-ink">{user?.name}</span>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative text-ink-muted hover:text-ink transition">
              <Bell className="w-5 h-5" />
            </button>
            <span className="text-xs font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full bg-brand-50 text-brand-700">
              {user?.role}
            </span>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
