import { useEffect, useState, useCallback } from "react";
import { Plus, Search, UserX, Loader2, Pencil } from "lucide-react";
import api, { getErrorMessage } from "../lib/axios";
import { useAuthStore } from "../store/authStore";
import Modal from "../components/Modal";
import FormField from "../components/FormField";

const emptyCreateForm = {
  name: "",
  email: "",
  password: "",
  gender: "",
  bloodGroup: "",
};
const emptyEditForm = {
  gender: "",
  bloodGroup: "",
  address: "",
  emergencyContact: "",
  medicalHistory: "",
};

const PatientsPage = () => {
  const { user } = useAuthStore();
  const isStaff = user.role === "ADMIN" || user.role === "RECEPTIONIST";

  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState(emptyCreateForm);
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(emptyEditForm);
  const [editError, setEditError] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/patients", { params: { search } });
      setPatients(data.patients);
    } catch {
      // silently keep previous list on transient errors
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timeout = setTimeout(fetchPatients, 300);
    return () => clearTimeout(timeout);
  }, [fetchPatients]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError("");
    setCreating(true);
    try {
      await api.post("/patients", createForm);
      setShowCreateModal(false);
      setCreateForm(emptyCreateForm);
      fetchPatients();
    } catch (err) {
      setCreateError(getErrorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  const openEditModal = (p) => {
    setEditingId(p.id);
    setEditForm({
      gender: p.gender || "",
      bloodGroup: p.bloodGroup || "",
      address: p.address || "",
      emergencyContact: p.emergencyContact || "",
      medicalHistory: p.medicalHistory || "",
    });
    setEditError("");
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setEditError("");
    setSaving(true);
    try {
      await api.patch(`/patients/${editingId}`, editForm);
      setEditingId(null);
      fetchPatients();
    } catch (err) {
      setEditError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (id) => {
    if (
      !confirm(
        "Deactivate this patient account? They will no longer be able to log in, but their appointments, bills, and records stay on file.",
      )
    )
      return;
    try {
      await api.patch(`/patients/${id}/deactivate`);
      fetchPatients();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-ink">Patients</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 transition"
        >
          <Plus className="w-4 h-4" />
          Add patient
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
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Gender</th>
              <th className="px-4 py-3 font-medium">Blood group</th>
              <th className="px-4 py-3 font-medium w-24">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-ink-muted"
                >
                  <Loader2 className="w-5 h-5 animate-spin inline" />
                </td>
              </tr>
            )}

            {!loading && patients.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-ink-muted"
                >
                  No patients found.
                </td>
              </tr>
            )}

            {!loading &&
              patients.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.02]"
                >
                  <td className="px-4 py-3 font-medium text-ink">
                    {p.user.name}
                    {!p.user.isActive && (
                      <span className="ml-2 text-xs font-medium text-status-cancelled bg-status-cancelled/10 px-2 py-0.5 rounded-full">
                        Inactive
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-ink-muted">{p.user.email}</td>
                  <td className="px-4 py-3 text-ink-muted">
                    {p.gender || "—"}
                  </td>
                  <td className="px-4 py-3 text-ink-muted">
                    {p.bloodGroup || "—"}
                  </td>
                  <td className="px-4 py-3">
                    {isStaff && (
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => openEditModal(p)}
                          title="Edit patient"
                          className="text-ink-faint hover:text-ink transition"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {user.role === "ADMIN" && p.user.isActive && (
                          <button
                            onClick={() => handleDeactivate(p.id)}
                            title="Deactivate account"
                            className="text-ink-faint hover:text-status-cancelled transition"
                          >
                            <UserX className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Create modal */}
      {showCreateModal && (
        <Modal title="Add patient" onClose={() => setShowCreateModal(false)}>
          {createError && (
            <div className="mb-4 text-sm text-status-cancelled bg-status-cancelled/10 border border-status-cancelled/20 rounded-lg px-3 py-2">
              {createError}
            </div>
          )}
          <form onSubmit={handleCreate} className="space-y-4">
            <FormField
              label="Full name"
              required
              value={createForm.name}
              onChange={(e) =>
                setCreateForm({ ...createForm, name: e.target.value })
              }
            />
            <FormField
              label="Email"
              type="email"
              required
              value={createForm.email}
              onChange={(e) =>
                setCreateForm({ ...createForm, email: e.target.value })
              }
            />
            <FormField
              label="Password"
              type="password"
              required
              placeholder="At least 8 characters, 1 uppercase, 1 number"
              value={createForm.password}
              onChange={(e) =>
                setCreateForm({ ...createForm, password: e.target.value })
              }
            />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">
                  Gender
                </label>
                <select
                  value={createForm.gender}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, gender: e.target.value })
                  }
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm text-ink focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition"
                >
                  <option value="">Select</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <FormField
                label="Blood group"
                placeholder="O+"
                value={createForm.bloodGroup}
                onChange={(e) =>
                  setCreateForm({ ...createForm, bloodGroup: e.target.value })
                }
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium py-2.5 transition disabled:opacity-60"
            >
              {creating && <Loader2 className="w-4 h-4 animate-spin" />}
              Add patient
            </button>
          </form>
        </Modal>
      )}

      {/* Edit modal */}
      {editingId && (
        <Modal title="Edit patient" onClose={() => setEditingId(null)}>
          {editError && (
            <div className="mb-4 text-sm text-status-cancelled bg-status-cancelled/10 border border-status-cancelled/20 rounded-lg px-3 py-2">
              {editError}
            </div>
          )}
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">
                  Gender
                </label>
                <select
                  value={editForm.gender}
                  onChange={(e) =>
                    setEditForm({ ...editForm, gender: e.target.value })
                  }
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm text-ink focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition"
                >
                  <option value="">Select</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <FormField
                label="Blood group"
                placeholder="O+"
                value={editForm.bloodGroup}
                onChange={(e) =>
                  setEditForm({ ...editForm, bloodGroup: e.target.value })
                }
              />
            </div>
            <FormField
              label="Address"
              value={editForm.address}
              onChange={(e) =>
                setEditForm({ ...editForm, address: e.target.value })
              }
            />
            <FormField
              label="Emergency contact"
              placeholder="Name — phone number"
              value={editForm.emergencyContact}
              onChange={(e) =>
                setEditForm({ ...editForm, emergencyContact: e.target.value })
              }
            />
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">
                Medical history
              </label>
              <textarea
                rows={3}
                value={editForm.medicalHistory}
                onChange={(e) =>
                  setEditForm({ ...editForm, medicalHistory: e.target.value })
                }
                className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm text-ink focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition resize-none"
                placeholder="Known allergies, chronic conditions, past surgeries…"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium py-2.5 transition disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Save changes
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default PatientsPage;
