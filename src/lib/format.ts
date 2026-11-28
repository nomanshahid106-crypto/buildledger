export function formatMoney(n: number): string {
  const v = Math.round(n || 0);
  return 'Rs ' + v.toLocaleString('en-IN');
}
export function formatDate(iso: string): string {
  if (!iso) return '-';
  const d = new Date(iso.length <= 10 ? iso + 'T00:00:00' : iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
export function todayISO(): string { return new Date().toISOString().slice(0,10); }
export function uid(prefix: string): string {
  return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}
