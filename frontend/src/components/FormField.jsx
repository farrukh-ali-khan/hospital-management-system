const FormField = ({ label, ...props }) => (
  <div>
    <label className="block text-sm font-medium text-ink mb-1.5">{label}</label>
    <input
      {...props}
      className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm text-ink focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition"
    />
  </div>
);

export default FormField;
