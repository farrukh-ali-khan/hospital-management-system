import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Search,
  Trash2,
  Loader2,
  Pill,
  AlertTriangle,
  Pencil,
} from "lucide-react";
import api, { getErrorMessage } from "../lib/axios";
import { useAuthStore } from "../store/authStore";
import Modal from "../components/Modal";
import FormField from "../components/FormField";

const emptyForm = { name: "", stockQty: "", price: "", expiryDate: "" };
const LOW_STOCK_THRESHOLD = 10;

const MedicinesPage = () => {
  const { user } = useAuthStore();
  const isAdmin = user.role === "ADMIN";
  const canDispense = user.role === "ADMIN" || user.role === "RECEPTIONIST";

  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [dispenseTarget, setDispenseTarget] = useState(null);
  const [dispenseQty, setDispenseQty] = useState("");
  const [dispenseError, setDispenseError] = useState("");

  const fetchMedicines = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/medicines", { params: { search } });
      setMedicines(data.medicines);
    } catch {
      // keep previous list on transient errors
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timeout = setTimeout(fetchMedicines, 300);
    return () => clearTimeout(timeout);
  }, [fetchMedicines]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (m) => {
    setEditingId(m.id);
    setForm({
      name: m.name,
      stockQty: m.stockQty,
      price: m.price,
      expiryDate: m.expiryDate ? m.expiryDate.slice(0, 10) : "",
    });
    setFormError("");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        stockQty: Number(form.stockQty),
        price: Number(form.price),
        expiryDate: form.expiryDate
          ? new Date(form.expiryDate).toISOString()
          : undefined,
      };
      if (editingId) {
        await api.patch(`/medicines/${editingId}`, payload);
      } else {
        await api.post("/medicines", payload);
      }
      setShowModal(false);
      fetchMedicines();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this medicine from inventory?")) return;
    try {
      await api.delete(`/medicines/${id}`);
      fetchMedicines();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleDispense = async (e) => {
    e.preventDefault();
    setDispenseError("");
    try {
      await api.patch(`/medicines/${dispenseTarget}/dispense`, {
        quantity: Number(dispenseQty),
      });
      setDispenseTarget(null);
      setDispenseQty("");
      fetchMedicines();
    } catch (err) {
      setDispenseError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-ink">Pharmacy</h1>
        {isAdmin && (
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 transition"
          >
            <Plus className="w-4 h-4" />
            Add medicine
          </button>
        )}
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search medicine…"
          className="w-full rounded-lg border border-ink/10 pl-9 pr-3 py-2 text-sm text-ink focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition"
        />
      </div>

      <div className="bg-surface-card rounded-xl border border-ink/5 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink/5 text-left text-ink-muted">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Stock</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Expiry</th>
              <th className="px-4 py-3 font-medium w-32">Actions</th>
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

            {!loading && medicines.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-ink-muted"
                >
                  <Pill className="w-6 h-6 mx-auto mb-2 text-ink-faint" />
                  No medicines found.
                </td>
              </tr>
            )}

            {!loading &&
              medicines.map((m) => {
                const lowStock = m.stockQty <= LOW_STOCK_THRESHOLD;
                return (
                  <tr
                    key={m.id}
                    className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.02]"
                  >
                    <td className="px-4 py-3 font-medium text-ink">{m.name}</td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          lowStock
                            ? "text-status-cancelled font-medium"
                            : "text-ink-muted"
                        }
                      >
                        {m.stockQty}
                      </span>
                      {lowStock && (
                        <AlertTriangle className="w-3.5 h-3.5 text-status-cancelled inline ml-1.5" />
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">Rs. {m.price}</td>
                    <td className="px-4 py-3 text-ink-muted">
                      {m.expiryDate
                        ? new Date(m.expiryDate).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {canDispense && (
                          <button
                            onClick={() => {
                              setDispenseTarget(m.id);
                              setDispenseQty("");
                              setDispenseError("");
                            }}
                            className="text-xs font-medium text-brand-600 hover:text-brand-700"
                          >
                            Dispense
                          </button>
                        )}
                        {isAdmin && (
                          <>
                            <button
                              onClick={() => openEditModal(m)}
                              className="text-ink-faint hover:text-ink transition"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(m.id)}
                              className="text-ink-faint hover:text-status-cancelled transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <Modal
          title={editingId ? "Edit medicine" : "Add medicine"}
          onClose={() => setShowModal(false)}
        >
          {formError && (
            <div className="mb-4 text-sm text-status-cancelled bg-status-cancelled/10 border border-status-cancelled/20 rounded-lg px-3 py-2">
              {formError}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              label="Medicine name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                label="Stock quantity"
                type="number"
                min="0"
                required
                value={form.stockQty}
                onChange={(e) => setForm({ ...form, stockQty: e.target.value })}
              />
              <FormField
                label="Price"
                type="number"
                min="0"
                step="0.01"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
            <FormField
              label="Expiry date (optional)"
              type="date"
              value={form.expiryDate}
              onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium py-2.5 transition disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {editingId ? "Save changes" : "Add medicine"}
            </button>
          </form>
        </Modal>
      )}

      {dispenseTarget && (
        <Modal
          title="Dispense medicine"
          onClose={() => setDispenseTarget(null)}
        >
          {dispenseError && (
            <div className="mb-4 text-sm text-status-cancelled bg-status-cancelled/10 border border-status-cancelled/20 rounded-lg px-3 py-2">
              {dispenseError}
            </div>
          )}
          <form onSubmit={handleDispense} className="space-y-4">
            <FormField
              label="Quantity to dispense"
              type="number"
              min="1"
              required
              value={dispenseQty}
              onChange={(e) => setDispenseQty(e.target.value)}
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium py-2.5 transition"
            >
              Confirm dispense
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default MedicinesPage;
