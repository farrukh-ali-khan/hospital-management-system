import { useState, useEffect, useRef } from "react";
import { Search, Check } from "lucide-react";

const SearchSelect = ({
  label,
  placeholder,
  fetchOptions,
  value,
  onSelect,
}) => {
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState([]);
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setOptions([]);
      return;
    }
    const timeout = setTimeout(async () => {
      const results = await fetchOptions(query);
      setOptions(results);
    }, 300);
    return () => clearTimeout(timeout);
  }, [query, fetchOptions]);

  return (
    <div ref={boxRef} className="relative">
      <label className="block text-sm font-medium text-ink mb-1.5">
        {label}
      </label>

      {value ? (
        <div className="flex items-center justify-between rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-sm">
          <span className="text-brand-800 font-medium">{value.label}</span>
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="text-brand-600 hover:text-brand-800 text-xs font-medium"
          >
            Change
          </button>
        </div>
      ) : (
        <div className="relative">
          <Search className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder={placeholder}
            className="w-full rounded-lg border border-ink/10 pl-9 pr-3 py-2 text-sm text-ink focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition"
          />
          {open && options.length > 0 && (
            <div className="absolute z-10 mt-1 w-full bg-surface-card border border-ink/10 rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {options.map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => {
                    onSelect(opt);
                    setQuery("");
                    setOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm text-left hover:bg-brand-50 transition"
                >
                  <span>
                    <span className="font-medium text-ink">{opt.label}</span>
                    {opt.sublabel && (
                      <span className="text-ink-faint ml-1.5">
                        {opt.sublabel}
                      </span>
                    )}
                  </span>
                  <Check className="w-4 h-4 text-brand-600 opacity-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchSelect;
