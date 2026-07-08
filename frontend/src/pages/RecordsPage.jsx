import { useEffect, useState, useCallback } from "react";
import { Plus, Loader2, FileText } from "lucide-react";
import api, { getErrorMessage } from "../lib/axios";
import { useAuthStore } from "../store/authStore";
import Modal from "../components/Modal";
import FormField from "../components/FormField";
import SearchSelect from "../components/SearchSelect";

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

const RecordsPage = () => {
  const { user } = useAuthStore();
  const canCreate = user.role === "DOCTOR" || user.role === "ADMIN";
  const isPatient = user.role === "PATIENT";

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [diagnosis, setDiagnosis] = useState("");
  const [prescription, setPrescription] = useState("");
  const [notes, setNotes] = useState("");

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/medical-records");
      setRecords(data.records);
    } catch {
      // keep previous list on transient errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const resetForm = () => {
    setSelectedPatient(null);
    setDiagnosis("");
    setPrescription("");
    setNotes("");
    setFormError("");
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!selectedPatient) return setFormError("Please select a patient.");
    setFormError("");
    setSubmitting(true);
    try {
      await api.post("/medical-records", {
        patientId: selectedPatient.id,
        diagnosis,
        prescription: prescription || undefined,
        notes: notes || undefined,
      });
      setShowModal(false);
      resetForm();
      fetchRecords();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-ink">
          {isPatient ? "My Records" : "Medical Records"}
        </h1>
        {canCreate && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 transition"
          >
            <Plus className="w-4 h-4" />
            New record
          </button>
        )}
      </div>

      {loading && <p className="text-sm text-ink-muted">Loading records…</p>}

      {!loading && records.length === 0 && (
        <div className="flex flex-col items-center justify-center h-48 text-center text-ink-muted">
          <FileText className="w-6 h-6 mb-2 text-ink-faint" />
          No medical records yet.
        </div>
      )}

      <div className="space-y-4">
        {records.map((r) => (
          <div
            key={r.id}
            className="bg-surface-card rounded-xl border border-ink/5 p-5"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm font-semibold text-ink">
                  {isPatient
                    ? `Dr. ${r.doctor.user.name}`
                    : r.patient.user.name}
                </p>
                <p className="text-xs text-ink-faint">
                  {new Date(r.createdAt).toLocaleDateString()} ·{" "}
                  {isPatient
                    ? r.doctor.specialization
                    : `Dr. ${r.doctor.user.name}`}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div>
                <span className="text-ink-muted">Diagnosis: </span>
                <span className="text-ink">{r.diagnosis}</span>
              </div>
              {r.prescription && (
                <div>
                  <span className="text-ink-muted">Prescription: </span>
                  <span className="text-ink">{r.prescription}</span>
                </div>
              )}
              {r.notes && (
                <div>
                  <span className="text-ink-muted">Notes: </span>
                  <span className="text-ink">{r.notes}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <Modal
          title="New medical record"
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
          <form onSubmit={handleCreate} className="space-y-4">
            <SearchSelect
              label="Patient"
              placeholder="Search patient by name or email…"
              fetchOptions={fetchPatientOptions}
              value={selectedPatient}
              onSelect={setSelectedPatient}
            />
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">
                Diagnosis
              </label>
              <textarea
                required
                rows={2}
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm text-ink focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition resize-none"
                placeholder="Mild fever with cough"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">
                Prescription (optional)
              </label>
              <textarea
                rows={2}
                value={prescription}
                onChange={(e) => setPrescription(e.target.value)}
                className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm text-ink focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition resize-none"
                placeholder="Paracetamol 500mg twice daily for 3 days"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">
                Notes (optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm text-ink focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition resize-none"
                placeholder="Patient advised rest and hydration."
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium py-2.5 transition disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Save record
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default RecordsPage;
