"use client";

import { useFormStatus } from "react-dom";

function DeleteSubmit({
  label,
  pendingLabel,
  itemName,
}: {
  label: string;
  pendingLabel: string;
  itemName: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button className="pill" type="submit" disabled={pending}>
      {pending ? pendingLabel : label}
      <span className="sr-only"> {itemName}</span>
    </button>
  );
}

export function ConfirmDelete({
  action,
  fields,
  confirmText,
  label,
  itemName,
  pendingLabel = "Deleting…",
}: {
  action: (formData: FormData) => void | Promise<void>;
  fields: Record<string, string | number>;
  confirmText: string;
  label: string;
  itemName: string;
  pendingLabel?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirmText)) event.preventDefault();
      }}
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <DeleteSubmit label={label} pendingLabel={pendingLabel} itemName={itemName} />
    </form>
  );
}
