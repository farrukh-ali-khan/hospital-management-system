import { useEffect, useState, useCallback } from "react";
import { Plus, Loader2, Receipt, Trash2 } from "lucide-react";
import api, { getErrorMessage } from "../lib/axios";
import { useAuthStore } from "../store/authStore";
import Modal from "../components/Modal";
import FormField from "../components/FormField";
import SearchSelect from "../components/SearchSelect";
import StatusBadge from "../components/StatusBadge";

const PAYMENT_OPTIONS = ["UNPAID", "PARTIAL", "PAID", "REFUNDED"];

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

const emptyItem = () => ({ description: "", amount: "" });

const InvoicesPage = () => {
  const { user } = useAuthStore();
  const isStaff = user.role === "ADMIN" || user.role === "RECEPTIONIST";
  const isAdmin = user.role === "ADMIN";

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [items, setItems] = useState([emptyItem()]);

  const [paymentTarget, setPaymentTarget] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState("PAID");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paidAmount, setPaidAmount] = useState("");
  const [targetInvoiceTotal, setTargetInvoiceTotal] = useState(0);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/invoices");
      setInvoices(data.invoices);
    } catch {
      // keep previous list on transient errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const resetForm = () => {
    setSelectedPatient(null);
    setItems([emptyItem()]);
    setFormError("");
  };

  const updateItem = (index, field, value) => {
    setItems((prev) =>
      prev.map((it, i) => (i === index ? { ...it, [field]: value } : it)),
    );
  };

  const addItemRow = () => setItems((prev) => [...prev, emptyItem()]);
  const removeItemRow = (index) =>
    setItems((prev) => prev.filter((_, i) => i !== index));

  const total = items.reduce((sum, it) => sum + (Number(it.amount) || 0), 0);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!selectedPatient) return setFormError("Please select a patient.");
    const validItems = items.filter((it) => it.description && it.amount);
    if (validItems.length === 0)
      return setFormError("Add at least one billing item.");

    setFormError("");
    setSubmitting(true);
    try {
      await api.post("/invoices", {
        patientId: selectedPatient.id,
        items: validItems.map((it) => ({
          description: it.description,
          amount: Number(it.amount),
        })),
      });
      setShowModal(false);
      resetForm();
      fetchInvoices();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/invoices/${paymentTarget}/payment`, {
        paymentStatus,
        paymentMethod: paymentMethod || undefined,
        paidAmount:
          paymentStatus === "PARTIAL" ? Number(paidAmount) : undefined,
      });
      setPaymentTarget(null);
      setPaymentMethod("");
      setPaidAmount("");
      fetchInvoices();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleDeleteInvoice = async (id) => {
    if (!confirm("Delete this invoice? This cannot be undone.")) return;
    try {
      await api.delete(`/invoices/${id}`);
      fetchInvoices();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-ink">
          {isStaff ? "Billing" : "My Bills"}
        </h1>
        {isStaff && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 transition"
          >
            <Plus className="w-4 h-4" />
            New invoice
          </button>
        )}
      </div>

      <div className="bg-surface-card rounded-xl border border-ink/5 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink/5 text-left text-ink-muted">
              {isStaff && <th className="px-4 py-3 font-medium">Patient</th>}
              <th className="px-4 py-3 font-medium">Items</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Payment</th>
              <th className="px-4 py-3 font-medium">Date</th>
              {isStaff && (
                <th className="px-4 py-3 font-medium w-32">Actions</th>
              )}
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

            {!loading && invoices.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-ink-muted"
                >
                  <Receipt className="w-6 h-6 mx-auto mb-2 text-ink-faint" />
                  No invoices yet.
                </td>
              </tr>
            )}

            {!loading &&
              invoices.map((inv) => (
                <tr
                  key={inv.id}
                  className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.02]"
                >
                  {isStaff && (
                    <td className="px-4 py-3 text-ink">
                      {inv.patient.user.name}
                    </td>
                  )}
                  <td className="px-4 py-3 text-ink-muted">
                    {inv.items.map((it) => it.description).join(", ")}
                  </td>
                  <td className="px-4 py-3 font-medium text-ink">
                    Rs. {inv.totalAmount}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={inv.paymentStatus} />
                    {inv.paymentMethod && (
                      <span className="text-ink-faint text-xs ml-1.5">
                        via {inv.paymentMethod}
                      </span>
                    )}
                    {inv.paymentStatus === "PARTIAL" && (
                      <div className="text-xs text-ink-faint mt-1">
                        Paid Rs. {inv.paidAmount} · Remaining Rs.{" "}
                        {(
                          Number(inv.totalAmount) - Number(inv.paidAmount)
                        ).toFixed(2)}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-ink-muted">
                    {new Date(inv.createdAt).toLocaleDateString()}
                  </td>
                  {isStaff && (
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            setPaymentTarget(inv.id);
                            setPaymentStatus(inv.paymentStatus);
                            setPaymentMethod(inv.paymentMethod || "");
                            setPaidAmount(
                              inv.paymentStatus === "PARTIAL"
                                ? inv.paidAmount
                                : "",
                            );
                            setTargetInvoiceTotal(Number(inv.totalAmount));
                          }}
                          className="text-xs font-medium text-brand-600 hover:text-brand-700"
                        >
                          Update payment
                        </button>
                        {isAdmin && inv.paymentStatus !== "PAID" && (
                          <button
                            onClick={() => handleDeleteInvoice(inv.id)}
                            title="Delete invoice"
                            className="text-ink-faint hover:text-status-cancelled transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Create invoice modal */}
      {showModal && (
        <Modal
          title="New invoice"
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
                Billing items
              </label>
              <div className="space-y-2">
                {items.map((item, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={item.description}
                      onChange={(e) =>
                        updateItem(i, "description", e.target.value)
                      }
                      placeholder="Description"
                      className="flex-1 rounded-lg border border-ink/10 px-3 py-2 text-sm text-ink focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition"
                    />
                    <input
                      type="number"
                      min="0"
                      value={item.amount}
                      onChange={(e) => updateItem(i, "amount", e.target.value)}
                      placeholder="Amount"
                      className="w-28 rounded-lg border border-ink/10 px-3 py-2 text-sm text-ink focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition"
                    />
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItemRow(i)}
                        className="text-ink-faint hover:text-status-cancelled transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={addItemRow}
                className="mt-2 text-xs font-medium text-brand-600 hover:text-brand-700"
              >
                + Add item
              </button>
            </div>

            <div className="flex items-center justify-between border-t border-ink/5 pt-3">
              <span className="text-sm text-ink-muted">Total</span>
              <span className="text-lg font-semibold text-ink">
                Rs. {total}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium py-2.5 transition disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Create invoice
            </button>
          </form>
        </Modal>
      )}

      {/* Update payment modal */}
      {paymentTarget && (
        <Modal
          title="Update payment"
          onClose={() => {
            setPaymentTarget(null);
            setPaidAmount("");
          }}
        >
          <form onSubmit={handlePaymentUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">
                Payment status
              </label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm text-ink focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition"
              >
                {PAYMENT_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {paymentStatus === "PARTIAL" && (
              <div>
                <FormField
                  label={`Amount paid so far (of Rs. ${targetInvoiceTotal})`}
                  type="number"
                  min="0.01"
                  max={targetInvoiceTotal - 0.01}
                  step="0.01"
                  required
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                />
                {paidAmount !== "" && (
                  <p className="text-xs text-ink-faint mt-1">
                    Remaining: Rs.{" "}
                    {(targetInvoiceTotal - Number(paidAmount || 0)).toFixed(2)}
                  </p>
                )}
              </div>
            )}

            <FormField
              label="Payment method (optional)"
              placeholder="Cash, Card, Bank Transfer…"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium py-2.5 transition"
            >
              Save
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default InvoicesPage;
