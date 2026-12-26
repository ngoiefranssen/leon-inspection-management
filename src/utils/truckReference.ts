/** Truck Number plus creation date, e.g. 7273AV05.2026.12.18 */
export function buildTruckReference(licensePlate: string, at: Date | string = new Date()) {
  const plate = licensePlate.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const date = typeof at === 'string' ? new Date(at) : at;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  if (!plate || Number.isNaN(date.getTime())) return plate;
  return `${plate}.${year}.${month}.${day}`;
}

/** Name when provided, otherwise a unique plate so the truck still has a reference. */
export function buildOptionalTruckReference(name: string, at: Date | string = new Date()) {
  const trimmed = name.trim();
  if (trimmed) return buildTruckReference(trimmed, at);
  const date = typeof at === 'string' ? new Date(at) : at;
  const stamp = String(date.getTime()).slice(-6);
  return buildTruckReference(stamp, date);
}
