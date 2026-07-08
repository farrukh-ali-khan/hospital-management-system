const ACCENT_CLASSES = {
  brand: "bg-brand-50 text-brand-600",
  amber: "bg-status-pending/10 text-status-pending",
  red: "bg-status-cancelled/10 text-status-cancelled",
  green: "bg-status-completed/10 text-status-completed",
};

const StatCard = ({ label, value, icon: Icon, accent = "brand" }) => (
  <div className="bg-surface-card rounded-xl border border-ink/5 p-5 flex items-start justify-between">
    <div>
      <p className="text-sm text-ink-muted mb-1">{label}</p>
      <p className="text-2xl font-bold text-ink">{value}</p>
    </div>
    {Icon && (
      <div
        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${ACCENT_CLASSES[accent]}`}
      >
        <Icon className="w-5 h-5" />
      </div>
    )}
  </div>
);

export default StatCard;
