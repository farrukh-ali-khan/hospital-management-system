import { Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./store/authStore";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import NotFound from "./pages/NotFound";
import Unauthorized from "./pages/Unauthorized";

import DashboardLayout from "./components/DashboardLayout";
import ProtectedRoute from "./routes/ProtectedRoute";

import AdminDashboard from "./pages/admin/AdminDashboard";
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import ReceptionistDashboard from "./pages/receptionist/ReceptionistDashboard";
import PatientDashboard from "./pages/patient/PatientDashboard";
import PatientsPage from "./pages/PatientsPage";
import DoctorsPage from "./pages/DoctorsPage";
import AppointmentsPage from "./pages/AppointmentsPage";
import InvoicesPage from "./pages/InvoicesPage";
import MedicinesPage from "./pages/MedicinesPage";
import RoomsPage from "./pages/RoomsPage";
import RecordsPage from "./pages/RecordsPage";

const roleHome = {
  ADMIN: "/admin",
  DOCTOR: "/doctor",
  RECEPTIONIST: "/receptionist",
  PATIENT: "/patient",
};

function App() {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <Routes>
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Navigate to={roleHome[user?.role] || "/login"} replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="patients" element={<PatientsPage />} />
        <Route path="doctors" element={<DoctorsPage />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="invoices" element={<InvoicesPage />} />
        <Route path="medicines" element={<MedicinesPage />} />
        <Route path="rooms" element={<RoomsPage />} />
      </Route>

      <Route
        path="/doctor"
        element={
          <ProtectedRoute roles={["DOCTOR"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DoctorDashboard />} />
        <Route path="appointments" element={<AppointmentsPage />} />

        <Route path="records" element={<RecordsPage />} />
      </Route>

      <Route
        path="/receptionist"
        element={
          <ProtectedRoute roles={["RECEPTIONIST"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ReceptionistDashboard />} />
        <Route path="patients" element={<PatientsPage />} />
        <Route path="appointments" element={<AppointmentsPage />} />

        <Route path="invoices" element={<InvoicesPage />} />
        <Route path="medicines" element={<MedicinesPage />} />
        <Route path="rooms" element={<RoomsPage />} />
      </Route>

      <Route
        path="/patient"
        element={
          <ProtectedRoute roles={["PATIENT"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<PatientDashboard />} />
        <Route path="appointments" element={<AppointmentsPage />} />

        <Route path="records" element={<RecordsPage />} />
        <Route path="invoices" element={<InvoicesPage />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
