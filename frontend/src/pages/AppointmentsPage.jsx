import { useEffect, useState, useCallback } from "react";
import { Plus, Loader2, CalendarClock, Search, Trash2 } from "lucide-react";
import api, { getErrorMessage } from "../lib/axios";
import { useAuthStore } from "../store/authStore";
import Modal from "../components/Modal";
import FormField from "../components/FormField";
import SearchSelect from "../components/SearchSelect";
import StatusBadge from "../components/StatusBadge";
import QueueStatus from "../components/QueueStatus";

const STATUS_OPTIONS = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

const fetchPatientOptions = async (query) => {
  const { data } = await api.get("/patients", {
    params: { search: query, limit: 8 },
  });
  return data.patients.map((p) => ({
    id: p.id,
    label: p.user.name,
    sublabel: p.user.email,
  }));
};

const fetchDoctorOptions = async (query) => {
  const { data } = await api.get("/doctors", {
    params: { search: query, limit: 8 },
  });
  return data.doctors.map((d) => ({
    id: d.id,
    label: `Dr. ${d.user.name}`,
    sublabel: d.specialization,
  }));
};

const AppointmentsPage = () => {
  const { user } = useAuthStore();
  const isStaff = user.role === "ADMIN" || user.role === "RECEPTIONIST";
  const isDoctor = user.role === "DOCTOR";
  const canBook = isStaff || user.role === "PATIENT";
  const canUpdateStatus = isStaff || user.role === "DOCTOR";
  const canReschedule = isStaff || user.role === "PATIENT";
  const canDelete = isStaff || user.role === "PATIENT";

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [dateTime, setDateTime] = useState("");
  const [reason, setReason] = useState("");
  const [paymentPreference, setPaymentPreference] = useState("PAY_LATER");

  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState("");

  const [queueCheckDoctor, setQueueCheckDoctor] = useState(null);
  const [queueCheckDate, setQueueCheckDate] = useState(
    new Date().toISOString().slice(0, 10),
  );

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/appointments");
      setAppointments(data.appointments);
    } catch {
      // keep previous list on transient errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const resetForm = () => {
    setSelectedPatient(null);
    setSelectedDoctor(null);
    setDateTime("");
    setReason("");
    setPaymentPreference("PAY_LATER");
    setFormError("");
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!selectedDoctor) return setFormError("Please select a doctor.");
    if (isStaff && !selectedPatient)
      return setFormError("Please select a patient.");

    setFormError("");
    setSubmitting(true);
    try {
      await api.post("/appointments", {
        ...(isStaff && { patientId: selectedPatient.id }),
        doctorId: selectedDoctor.id,
        date: new Date(dateTime).toISOString(),
        reason: reason || undefined,
        paymentPreference,
      });
      setShowModal(false);
      resetForm();
      fetchAppointments();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      fetchAppointments();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleReschedule = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/appointments/${rescheduleTarget}/reschedule`, {
        date: new Date(rescheduleDate).toISOString(),
      });
      setRescheduleTarget(null);
      setRescheduleDate("");
      fetchAppointments();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this appointment? This cannot be undone.")) return;
    try {
      await api.delete(`/appointments/${id}`);
      fetchAppointments();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const ownDoctorId =
    isDoctor && appointments.length > 0 ? appointments[0].doctorId : null;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-ink">Appointments</h1>
        {canBook && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 transition"
          >
            <Plus className="w-4 h-4" />
            Book appointment
          </button>
        )}
      </div>

      {isDoctor && ownDoctorId && (
        <div className="mb-4">
          <QueueStatus
            doctorId={ownDoctorId}
            date={new Date().toISOString().slice(0, 10)}
          />
        </div>
      )}

      {isStaff && (
        <div className="mb-4 bg-surface-card border border-ink/5 rounded-xl p-4">
          <p className="text-sm font-medium text-ink mb-2">
            Check a doctor's queue
          </p>
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-64">
              <SearchSelect
                label=""
                placeholder="Search doctor by name…"
                fetchOptions={fetchDoctorOptions}
                value={queueCheckDoctor}
                onSelect={setQueueCheckDoctor}
              />
            </div>
            <FormField
              label=""
              type="date"
              value={queueCheckDate}
              onChange={(e) => setQueueCheckDate(e.target.value)}
            />
            {queueCheckDoctor && (
              <div className="pb-0.5">
                <QueueStatus
                  doctorId={queueCheckDoctor.id}
                  date={queueCheckDate}
                  compact
                />
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-surface-card rounded-xl border border-ink/5 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink/5 text-left text-ink-muted">
              {isStaff && <th className="px-4 py-3 font-medium">Patient</th>}
              {(isStaff || user.role === "PATIENT") && (
                <th className="px-4 py-3 font-medium">Doctor</th>
              )}
              {user.role === "DOCTOR" && (
                <th className="px-4 py-3 font-medium">Patient</th>
              )}
              <th className="px-4 py-3 font-medium">Token</th>
              <th className="px-4 py-3 font-medium">Date &amp; time</th>
              <th className="px-4 py-3 font-medium">Payment</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium w-40">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-8 text-center text-ink-muted"
                >
                  <Loader2 className="w-5 h-5 animate-spin inline" />
                </td>
              </tr>
            )}

            {!loading && appointments.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-10 text-center text-ink-muted"
                >
                  <CalendarClock className="w-6 h-6 mx-auto mb-2 text-ink-faint" />
                  No appointments yet.
                </td>
              </tr>
            )}

            {!loading &&
              appointments.map((a) => (
                <tr
                  key={a.id}
                  className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.02]"
                >
                  {isStaff && (
                    <td className="px-4 py-3 text-ink">
                      {a.patient.user.name}
                    </td>
                  )}
                  {(isStaff || user.role === "PATIENT") && (
                    <td className="px-4 py-3 text-ink">
                      Dr. {a.doctor.user.name}
                    </td>
                  )}
                  {user.role === "DOCTOR" && (
                    <td className="px-4 py-3 text-ink">
                      {a.patient.user.name}
                    </td>
                  )}
                  <td className="px-4 py-3 text-ink font-medium">
                    {a.tokenNumber ? `#${a.tokenNumber}` : "—"}
                  </td>
                  <td className="px-4 py-3 text-ink-muted">
                    {new Date(a.date).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-ink-muted text-xs">
                    {a.paymentPreference === "PAY_NOW"
                      ? "Pay now"
                      : "Pay later"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {canUpdateStatus &&
                        (a.status !== "COMPLETED" && a.status !== "CANCELLED"
                          ? true
                          : user.role === "ADMIN") && (
                          <select
                            value={a.status}
                            onChange={(e) =>
                              handleStatusChange(a.id, e.target.value)
                            }
                            title={
                              (a.status === "COMPLETED" ||
                                a.status === "CANCELLED") &&
                              user.role === "ADMIN"
                                ? "Admin override — this reopens a closed appointment"
                                : undefined
                            }
                            className="text-xs border border-ink/10 rounded-md px-1.5 py-1 outline-none focus:border-brand-500"
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        )}
                      {canReschedule &&
                        a.status !== "COMPLETED" &&
                        a.status !== "CANCELLED" && (
                          <button
                            onClick={() => setRescheduleTarget(a.id)}
                            className="text-xs font-medium text-brand-600 hover:text-brand-700"
                          >
                            Reschedule
                          </button>
                        )}
                      {canDelete && (
                        <button
                          onClick={() => handleDelete(a.id)}
                          title="Delete appointment"
                          className="text-ink-faint hover:text-status-cancelled transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    {isStaff &&
                      a.status === "CANCELLED" &&
                      a.paymentPreference === "PAY_NOW" && (
                        <p className="text-xs text-status-cancelled mt-1">
                          Paid upfront — check if a refund is needed.
                        </p>
                      )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <Modal
          title="Book appointment"
          onClose={() => {
            setShowModal(false);
            resetForm();
          }}
        >
          {formError && (
            <div className="mb-4 text-sm text-status-cancelled bg-status-cancelled/10 border border-status-cancelled/20 rounded-lg px-3 py-2">
              {formError}
            </div>
          )}
          <form onSubmit={handleBook} className="space-y-4">
            {isStaff && (
              <SearchSelect
                label="Patient"
                placeholder="Search patient by name or email…"
                fetchOptions={fetchPatientOptions}
                value={selectedPatient}
                onSelect={setSelectedPatient}
              />
            )}
            <SearchSelect
              label="Doctor"
              placeholder="Search doctor by name…"
              fetchOptions={fetchDoctorOptions}
              value={selectedDoctor}
              onSelect={setSelectedDoctor}
            />
            <FormField
              label="Date & time"
              type="datetime-local"
              required
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
            />
            {selectedDoctor && dateTime && (
              <QueueStatus
                doctorId={selectedDoctor.id}
                date={dateTime.slice(0, 10)}
                compact
              />
            )}
            <FormField
              label="Reason (optional)"
              placeholder="Regular checkup"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />

            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">
                Payment
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm text-ink">
                  <input
                    type="radio"
                    name="paymentPreference"
                    value="PAY_NOW"
                    checked={paymentPreference === "PAY_NOW"}
                    onChange={() => setPaymentPreference("PAY_NOW")}
                    className="text-brand-600 focus:ring-brand-500"
                  />
                  Pay now
                </label>
                <label className="flex items-center gap-2 text-sm text-ink">
                  <input
                    type="radio"
                    name="paymentPreference"
                    value="PAY_LATER"
                    checked={paymentPreference === "PAY_LATER"}
                    onChange={() => setPaymentPreference("PAY_LATER")}
                    className="text-brand-600 focus:ring-brand-500"
                  />
                  Pay after consultation
                </label>
              </div>
              <p className="text-xs text-ink-faint mt-1">
                "Pay now" tells the front desk to collect payment at
                booking/check-in. "Pay after consultation" defers billing until
                after the visit.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium py-2.5 transition disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Book appointment
            </button>
          </form>
        </Modal>
      )}

      {rescheduleTarget && (
        <Modal
          title="Reschedule appointment"
          onClose={() => setRescheduleTarget(null)}
        >
          <form onSubmit={handleReschedule} className="space-y-4">
            <FormField
              label="New date & time"
              type="datetime-local"
              required
              value={rescheduleDate}
              onChange={(e) => setRescheduleDate(e.target.value)}
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium py-2.5 transition"
            >
              Confirm reschedule
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default AppointmentsPage;
