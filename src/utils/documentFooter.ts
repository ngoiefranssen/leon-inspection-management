export function formatFooterDate(value?: string) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return '-';
  const weekday = date.toLocaleDateString('fr-FR', { weekday: 'long' });
  const dayName = weekday.charAt(0).toLocaleUpperCase('fr-FR') + weekday.slice(1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const timePart = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).replace(/[\u202f\u00a0]/g, ' ');
  return `${dayName}, ${year}.${month}.${day} ${timePart}`;
}
