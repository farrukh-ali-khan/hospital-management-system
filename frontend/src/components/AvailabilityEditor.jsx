const DAYS = [
  { code: "MON", label: "Mon" },
  { code: "TUE", label: "Tue" },
  { code: "WED", label: "Wed" },
  { code: "THU", label: "Thu" },
  { code: "FRI", label: "Fri" },
  { code: "SAT", label: "Sat" },
  { code: "SUN", label: "Sun" },
];

const AvailabilityEditor = ({ value, onChange }) => {
  const slotFor = (day) => value.find((s) => s.day === day);

  const toggleDay = (day) => {
    if (slotFor(day)) {
      onChange(value.filter((s) => s.day !== day));
    } else {
      onChange([...value, { day, start: "09:00", end: "17:00" }]);
    }
  };

  const updateSlot = (day, field, val) => {
    onChange(value.map((s) => (s.day === day ? { ...s, [field]: val } : s)));
  };

  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-1.5">
        Weekly availability (optional)
      </label>
      <div className="space-y-2 border border-ink/10 rounded-lg p-3">
        {DAYS.map(({ code, label }) => {
          const slot = slotFor(code);
          return (
            <div key={code} className="flex items-center gap-2">
              <label className="flex items-center gap-2 w-16 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={!!slot}
                  onChange={() => toggleDay(code)}
                  className="rounded border-ink/20 text-brand-600 focus:ring-brand-500"
                />
                {label}
              </label>
              {slot && (
                <>
                  <input
                    type="time"
                    value={slot.start}
                    onChange={(e) => updateSlot(code, "start", e.target.value)}
                    className="rounded-md border border-ink/10 px-2 py-1 text-xs text-ink outline-none focus:border-brand-500"
                  />
                  <span className="text-ink-faint text-xs">to</span>
                  <input
                    type="time"
                    value={slot.end}
                    onChange={(e) => updateSlot(code, "end", e.target.value)}
                    className="rounded-md border border-ink/10 px-2 py-1 text-xs text-ink outline-none focus:border-brand-500"
                  />
                </>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-xs text-ink-faint mt-1">
        Leave all days unchecked to allow bookings anytime (no schedule
        restriction).
      </p>
    </div>
  );
};

export default AvailabilityEditor;
