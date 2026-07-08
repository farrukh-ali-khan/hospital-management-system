import { useEffect, useState } from "react";
import { Users, Loader2 } from "lucide-react";
import api from "../lib/axios";

const QueueStatus = ({ doctorId, date, compact = false }) => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!doctorId) return;
    setLoading(true);
    api
      .get("/appointments/queue", { params: { doctorId, date } })
      .then((res) => setStatus(res.data.data))
      .catch(() => setStatus(null))
      .finally(() => setLoading(false));
  }, [doctorId, date]);

  if (!doctorId) return null;

  if (loading) {
    return (
      <div
        className={
          compact ? "text-xs text-ink-faint" : "text-sm text-ink-muted"
        }
      >
        <Loader2 className="w-3.5 h-3.5 animate-spin inline mr-1" />
        Checking queue…
      </div>
    );
  }

  if (!status || status.totalToday === 0) {
    return (
      <div
        className={
          compact ? "text-xs text-ink-faint" : "text-sm text-ink-muted"
        }
      >
        No appointments scheduled for this day.
      </div>
    );
  }

  if (status.currentServingToken === null) {
    return (
      <div
        className={
          compact
            ? "text-xs text-status-completed"
            : "text-sm text-status-completed"
        }
      >
        All {status.totalToday} patient{status.totalToday > 1 ? "s" : ""} seen
        for the day.
      </div>
    );
  }

  return (
    <div
      className={
        compact
          ? "flex items-center gap-1.5 text-xs font-medium text-brand-700"
          : "flex items-center gap-2 text-sm font-medium text-brand-700 bg-brand-50 rounded-lg px-3 py-2"
      }
    >
      <Users className={compact ? "w-3.5 h-3.5" : "w-4 h-4"} />
      Now serving token #{status.currentServingToken} of {status.totalToday}{" "}
      today
    </div>
  );
};

export default QueueStatus;
