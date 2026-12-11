export function isIsoDate(value: string): boolean {
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isLocalDateTime(value: string): boolean {
  if (!/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}$/.test(value)) return false;
  const [datePart, timePart] = value.split("T");
  const [hours, minutes] = timePart.split(":").map(Number);
  return isIsoDate(datePart) && hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
}
