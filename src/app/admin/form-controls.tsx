type AdminTextFieldProps = {
  id: string;
  label: string;
  name: string;
  type: "text" | "password";
  autoComplete?: string;
  maxLength?: number;
  optional?: boolean;
  placeholder?: string;
  required?: boolean;
};

const TEXT_FIELD_CLASS = "admin-field w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15";

export function AdminTextField({
  id,
  label,
  optional = false,
  ...inputProps
}: AdminTextFieldProps) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium" htmlFor={id}>
        {label}{optional && <span className="text-[var(--muted)]"> (optional)</span>}
      </label>
      <input className={TEXT_FIELD_CLASS} id={id} {...inputProps} />
    </div>
  );
}

export function AdminFormError({ message }: { message: string }) {
  return (
    <p aria-live="polite" className="admin-error rounded-xl border px-4 py-3 text-sm leading-5" role="alert">
      {message}
    </p>
  );
}
