// "2026-03-02T09:00:00" -> "2 mrt 2026, 09:00"
export function formatDateTime(value) {
  const date = new Date(value);
  return date.toLocaleString("nl-BE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// "2026-03-02T09:00:00" -> "2026-03-02T09:00" (formaat van een datetime-local veld)
export function toInputValue(value) {
  return value.slice(0, 16);
}

// "2026-03-02T09:00" -> "2026-03-02T09:00:00" (formaat dat de API verwacht)
export function toApiValue(value) {
  if (value.length === 16) {
    return value + ":00";
  }
  return value;
}
