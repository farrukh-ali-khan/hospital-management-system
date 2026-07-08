import { useEffect, useState, useCallback } from "react";
import { Plus, Loader2, BedDouble, LogOut, Pencil, Trash2 } from "lucide-react";
import api, { getErrorMessage } from "../lib/axios";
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

const RoomsPage = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [roomForm, setRoomForm] = useState({ roomNo: "", type: "" });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [admitTarget, setAdmitTarget] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [admitError, setAdmitError] = useState("");

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/rooms");
      setRooms(data.rooms);
    } catch {
      // keep previous list on transient errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const openAddModal = () => {
    setEditingId(null);
    setRoomForm({ roomNo: "", type: "" });
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (room) => {
    setEditingId(room.id);
    setRoomForm({ roomNo: room.roomNo, type: room.type });
    setFormError("");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      if (editingId) {
        await api.patch(`/rooms/${editingId}`, roomForm);
      } else {
        await api.post("/rooms", roomForm);
      }
      setShowModal(false);
      fetchRooms();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRoom = async (id) => {
    if (!confirm("Delete this room? This cannot be undone.")) return;
    try {
      await api.delete(`/rooms/${id}`);
      fetchRooms();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleAdmit = async (e) => {
    e.preventDefault();
    if (!selectedPatient) return setAdmitError("Please select a patient.");
    setAdmitError("");
    try {
      await api.patch(`/rooms/${admitTarget}/admit`, {
        patientId: selectedPatient.id,
      });
      setAdmitTarget(null);
      setSelectedPatient(null);
      fetchRooms();
    } catch (err) {
      setAdmitError(getErrorMessage(err));
    }
  };

  const handleDischarge = async (id) => {
    if (!confirm("Discharge the patient from this room?")) return;
    try {
      await api.patch(`/rooms/${id}/discharge`);
      fetchRooms();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-ink">Rooms</h1>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 transition"
        >
          <Plus className="w-4 h-4" />
          Add room
        </button>
      </div>

      {loading && <p className="text-sm text-ink-muted">Loading rooms…</p>}

      {!loading && rooms.length === 0 && (
        <div className="flex flex-col items-center justify-center h-48 text-center text-ink-muted">
          <BedDouble className="w-6 h-6 mb-2 text-ink-faint" />
          No rooms yet.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {rooms.map((room) => {
          const occupied = room.status === "OCCUPIED";
          return (
            <div
              key={room.id}
              className="bg-surface-card rounded-xl border border-ink/5 p-5"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-lg font-semibold text-ink">
                    Room {room.roomNo}
                  </p>
                  <p className="text-sm text-ink-muted">{room.type}</p>
                </div>
                <div className="flex items-start gap-2">
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                      occupied
                        ? "bg-status-cancelled/10 text-status-cancelled"
                        : "bg-status-completed/10 text-status-completed"
                    }`}
                  >
                    {occupied ? "Occupied" : "Available"}
                  </span>
                </div>
              </div>

              {occupied && room.patient ? (
                <div className="border-t border-ink/5 pt-3">
                  <p className="text-sm text-ink font-medium">
                    {room.patient.user.name}
                  </p>
                  <p className="text-xs text-ink-faint mb-3">
                    {room.patient.user.email}
                  </p>
                  <button
                    onClick={() => handleDischarge(room.id)}
                    className="flex items-center gap-1.5 text-xs font-medium text-status-cancelled hover:text-status-cancelled/80"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Discharge patient
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setAdmitTarget(room.id);
                    setSelectedPatient(null);
                    setAdmitError("");
                  }}
                  className="w-full text-sm font-medium text-brand-600 hover:text-brand-700 border-t border-ink/5 pt-3"
                >
                  Admit patient
                </button>
              )}

              <div className="flex items-center gap-4 border-t border-ink/5 mt-3 pt-3">
                <button
                  onClick={() => openEditModal(room)}
                  className="flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
                {!occupied && (
                  <button
                    onClick={() => handleDeleteRoom(room.id)}
                    className="flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-status-cancelled"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <Modal
          title={editingId ? "Edit room" : "Add room"}
          onClose={() => setShowModal(false)}
        >
          {formError && (
            <div className="mb-4 text-sm text-status-cancelled bg-status-cancelled/10 border border-status-cancelled/20 rounded-lg px-3 py-2">
              {formError}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              label="Room number"
              required
              placeholder="101"
              value={roomForm.roomNo}
              onChange={(e) =>
                setRoomForm({ ...roomForm, roomNo: e.target.value })
              }
            />
            <FormField
              label="Room type"
              required
              placeholder="General Ward, ICU, Private…"
              value={roomForm.type}
              onChange={(e) =>
                setRoomForm({ ...roomForm, type: e.target.value })
              }
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium py-2.5 transition disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {editingId ? "Save changes" : "Add room"}
            </button>
          </form>
        </Modal>
      )}

      {admitTarget && (
        <Modal title="Admit patient" onClose={() => setAdmitTarget(null)}>
          {admitError && (
            <div className="mb-4 text-sm text-status-cancelled bg-status-cancelled/10 border border-status-cancelled/20 rounded-lg px-3 py-2">
              {admitError}
            </div>
          )}
          <form onSubmit={handleAdmit} className="space-y-4">
            <SearchSelect
              label="Patient"
              placeholder="Search patient by name or email…"
              fetchOptions={fetchPatientOptions}
              value={selectedPatient}
              onSelect={setSelectedPatient}
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium py-2.5 transition"
            >
              Confirm admission
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default RoomsPage;
