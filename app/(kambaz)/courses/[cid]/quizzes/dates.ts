export const formatDate = (iso: string) => {
  const date = new Date(iso);
  const sameYear = date.getFullYear() === new Date().getFullYear();
  const day = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: sameYear ? undefined : "numeric",
  });
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const hour = hours % 12 || 12;
  const time =
    minutes === 0 ? `${hour}` : `${hour}:${String(minutes).padStart(2, "0")}`;
  return `${day} at ${time}${hours < 12 ? "am" : "pm"}`;
};

export const compareDates = (a: string | null, b: string | null) => {
  if (a === b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return new Date(a).getTime() - new Date(b).getTime();
};
