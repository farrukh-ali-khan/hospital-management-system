import { useEffect, useState } from "react";
import {
  Users,
  Stethoscope,
  CalendarClock,
  Wallet,
  Pill,
  BedDouble,
} from "lucide-react";
import api from "../../lib/axios";
import StatCard from "../../components/StatCard";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/dashboard/stats")
      .then((res) => setStats(res.data.data))
      .catch(() => setError("Could not load dashboard stats."));
  }, []);

  return (
    <div>
      <h1 className="text-xl font-semibold text-ink mb-6">Overview</h1>
      {error && <p className="text-sm text-status-cancelled mb-4">{error}</p>}
      {!stats && !error && (
        <p className="text-sm text-ink-muted">Loading stats…</p>
      )}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            label="Total patients"
            value={stats.totalPatients}
            icon={Users}
            accent="brand"
          />
          <StatCard
            label="Total doctors"
            value={stats.totalDoctors}
            icon={Stethoscope}
            accent="brand"
          />
          <StatCard
            label="Appointments today"
            value={stats.appointmentsToday}
            icon={CalendarClock}
            accent="brand"
          />
          <StatCard
            label="Pending appointments"
            value={stats.pendingAppointments}
            icon={CalendarClock}
            accent="amber"
          />
          <StatCard
            label="Revenue this month"
            value={`Rs. ${stats.revenueThisMonth}`}
            icon={Wallet}
            accent="green"
          />
          <StatCard
            label="Low stock medicines"
            value={stats.lowStockMedicines}
            icon={Pill}
            accent="red"
          />
          <StatCard
            label="Room occupancy"
            value={`${stats.roomOccupancy.occupied} / ${stats.roomOccupancy.total}`}
            icon={BedDouble}
            accent="brand"
          />
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
