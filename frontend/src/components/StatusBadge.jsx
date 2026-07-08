const STATUS_CLASSES = {
  PENDING: "bg-status-pending/10 text-status-pending",
  CONFIRMED: "bg-status-confirmed/10 text-status-confirmed",
  COMPLETED: "bg-status-completed/10 text-status-completed",
  CANCELLED: "bg-status-cancelled/10 text-status-cancelled",
  UNPAID: "bg-status-unpaid/10 text-status-unpaid",
  PAID: "bg-status-paid/10 text-status-paid",
  PARTIAL: "bg-status-partial/10 text-status-partial",
  REFUNDED: "bg-ink/10 text-ink-muted",
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_CLASSES[status] || "bg-ink/10 text-ink-muted"}`}
  >
    {status}
  </span>
);

export default StatusBadge;
