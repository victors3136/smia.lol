import type { ReactNode } from "react";

type AdminTextFieldProps = {
  id: string;
  label: string;
  name: string;
  type: "text" | "password";
  autoComplete?: string;
  maxLength?: number;
  placeholder?: string;
  required?: boolean;
};

const TEXT_FIELD_CLASS = "admin-field w-full border-0 bg-transparent px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-[var(--accent)]/15";

export function AdminField({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium" htmlFor={id}>
        {label}
      </label>
      <div className="pixel-border pixel-border--input">{children}</div>
    </div>
  );
}

export function AdminTextField({
  id,
  label,
  ...inputProps
}: AdminTextFieldProps) {
  return (
    <AdminField id={id} label={label}>
      <input className={TEXT_FIELD_CLASS} id={id} {...inputProps} />
    </AdminField>
  );
}

export function AdminFormError({ message }: { message: string }) {
  return (
    <p aria-live="polite" className="pixel-border admin-error px-4 py-3 text-sm leading-5" role="alert">
      {message}
    </p>
  );
}
