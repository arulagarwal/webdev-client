export const fieldClass = (invalid = false) =>
  `rounded border px-3 py-2 ${invalid ? "border-red-600" : "border-neutral-300"}`;

export const numberValue = (value: number) =>
  Number.isNaN(value) ? "" : value;

export const errorProps = (message: string | undefined, errorId: string) => ({
  "aria-invalid": Boolean(message),
  "aria-describedby": message ? errorId : undefined,
});

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 mb-0 text-sm text-red-700">
      {message}
    </p>
  );
}
