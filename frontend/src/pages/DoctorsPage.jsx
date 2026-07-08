import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Search,
  UserX,
  Loader2,
  Pencil,
  CalendarClock,
} from "lucide-react";
import api, { getErrorMessage } from "../lib/axios";
import Modal from "../components/Modal";
import FormField from "../components/FormField";
import AvailabilityEditor from "../components/AvailabilityEditor";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  specialization: "",
  qualification: "",
  experienceYears: "",
  consultationFee: "",
};

const DoctorsPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [availability, setAvailability] = useState([]);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/doctors", { params: { search } });
      setDoctors(data.doctors);
    } catch {
      // keep previous list on transient errors
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timeout = setTimeout(fetchDoctors, 300);
    return () => clearTimeout(timeout);
  }, [fetchDoctors]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setAvailability([]);
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (d) => {
    setEditingId(d.id);
    setForm({
      name: d.user.name,
      email: d.user.email,
      password: "",
      specialization: d.specialization,
      qualification: d.qualification || "",
      experienceYears: d.experienceYears || "",
      consultationFee: d.consultationFee || "",
    });
    setAvailability(d.availability || []);
    setFormError("");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      if (editingId) {
        await api.patch(`/doctors/${editingId}`, {
          specialization: form.specialization,
          qualification: form.qualification || undefined,
          experienceYears: form.experienceYears
            ? Number(form.experienceYears)
            : undefined,
          consultationFee: form.consultationFee
            ? Number(form.consultationFee)
            : undefined,
          availability,
        });
      } else {
        await api.post("/doctors", {
          name: form.name,
          email: form.email,
          password: form.password,
          specialization: form.specialization,
          qualification: form.qualification || undefined,
          experienceYears: form.experienceYears
            ? Number(form.experienceYears)
            : undefined,
          consultationFee: form.consultationFee
            ? Number(form.consultationFee)
            : undefined,
          availability,
        });
      }
      setShowModal(false);
      fetchDoctors();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (id) => {
    if (
      !confirm(
        "Deactivate this doctor account? They will no longer be able to log in, but their appointments and records stay on file.",
      )
    )
      return;
    try {
      await api.patch(`/doctors/${id}/deactivate`);
      fetchDoctors();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-ink">Doctors</h1>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 transition"
        >
          <Plus className="w-4 h-4" />
          Add doctor
        </button>
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email…"
          className="w-full rounded-lg border border-ink/10 pl-9 pr-3 py-2 text-sm text-ink focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition"
        />
      </div>

      <div className="bg-surface-card rounded-xl border border-ink/5 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink/5 text-left text-ink-muted">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Specialization</th>
              <th className="px-4 py-3 font-medium">Experience</th>
              <th className="px-4 py-3 font-medium">Fee</th>
              <th className="px-4 py-3 font-medium">Schedule</th>
              <th className="px-4 py-3 font-medium w-24">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-ink-muted"
                >
                  <Loader2 className="w-5 h-5 animate-spin inline" />
                </td>
              </tr>
            )}

            {!loading && doctors.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-ink-muted"
                >
                  No doctors found.
                </td>
              </tr>
            )}

            {!loading &&
              doctors.map((d) => (
                <tr
                  key={d.id}
                  className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.02]"
                >
                  <td className="px-4 py-3">
                    <div className="font-medium text-ink">
                      Dr. {d.user.name}
                      {!d.user.isActive && (
                        <span className="ml-2 text-xs font-medium text-status-cancelled bg-status-cancelled/10 px-2 py-0.5 rounded-full">
                          Inactive
                        </span>
                      )}
                    </div>
                    <div className="text-ink-faint text-xs">{d.user.email}</div>
                  </td>
                  <td className="px-4 py-3 text-ink-muted">
                    {d.specialization}
                  </td>
                  <td className="px-4 py-3 text-ink-muted">
                    {d.experienceYears ? `${d.experienceYears} yrs` : "—"}
                  </td>
                  <td className="px-4 py-3 text-ink-muted">
                    Rs. {d.consultationFee}
                  </td>
                  <td className="px-4 py-3 text-ink-muted">
                    {d.availability && d.availability.length > 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs">
                        <CalendarClock className="w-3.5 h-3.5" />
                        {d.availability.length} day
                        {d.availability.length > 1 ? "s" : ""} set
                      </span>
                    ) : (
                      <span className="text-ink-faint text-xs">Anytime</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => openEditModal(d)}
                        title="Edit doctor"
                        className="text-ink-faint hover:text-ink transition"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      {d.user.isActive && (
                        <button
                          onClick={() => handleDeactivate(d.id)}
                          title="Deactivate account"
                          className="text-ink-faint hover:text-status-cancelled transition"
                        >
                          <UserX className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <Modal
          title={editingId ? "Edit doctor" : "Add doctor"}
          onClose={() => setShowModal(false)}
        >
          {formError && (
            <div className="mb-4 text-sm text-status-cancelled bg-status-cancelled/10 border border-status-cancelled/20 rounded-lg px-3 py-2">
              {formError}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!editingId && (
              <>
                <FormField
                  label="Full name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <FormField
                  label="Email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                <FormField
                  label="Password"
                  type="password"
                  required
                  placeholder="At least 8 characters, 1 uppercase, 1 number"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                />
              </>
            )}
            <FormField
              label="Specialization"
              required
              placeholder="Cardiology"
              value={form.specialization}
              onChange={(e) =>
                setForm({ ...form, specialization: e.target.value })
              }
            />
            <FormField
              label="Qualification"
              placeholder="MBBS, FCPS"
              value={form.qualification}
              onChange={(e) =>
                setForm({ ...form, qualification: e.target.value })
              }
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                label="Experience (years)"
                type="number"
                min="0"
                value={form.experienceYears}
                onChange={(e) =>
                  setForm({ ...form, experienceYears: e.target.value })
                }
              />
              <FormField
                label="Consultation fee"
                type="number"
                min="0"
                value={form.consultationFee}
                onChange={(e) =>
                  setForm({ ...form, consultationFee: e.target.value })
                }
              />
            </div>

            <AvailabilityEditor
              value={availability}
              onChange={setAvailability}
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium py-2.5 transition disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {editingId ? "Save changes" : "Add doctor"}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default DoctorsPage;
