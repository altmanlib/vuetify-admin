function isInvalidNumber(value: unknown): value is null | undefined {
  return value === null || value === undefined || value === "" || Number.isNaN(Number(value));
}

export function formatNumber(value: number | string | null | undefined, digits?: number): string {
  if (isInvalidNumber(value)) return "-";
  const num = Number(value);
  return num.toLocaleString("zh-CN", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function formatCurrency(value: number | string | null | undefined, symbol = "¥", digits = 0): string {
  if (isInvalidNumber(value)) return "-";
  return `${symbol} ${formatNumber(value, digits)}`;
}

export function formatPercent(value: number | string | null | undefined, digits = 1): string {
  if (isInvalidNumber(value)) return "-";
  return `${Number(value).toFixed(digits)}%`;
}

export function formatDateTime(value: Date | string | number | null | undefined, withTime = true): string {
  if (value === null || value === undefined || value === "") return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  const pad = (n: number) => String(n).padStart(2, "0");
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  if (!withTime) return `${y}-${m}-${d}`;

  const hh = pad(date.getHours());
  const mm = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  return `${y}-${m}-${d} ${hh}:${mm}:${ss}`;
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (isInvalidNumber(bytes) || Number(bytes) < 0) return "-";
  const size = Number(bytes);
  if (size < 1024) return `${size} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let val = size / 1024;
  let idx = 0;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  return `${val.toFixed(val >= 100 ? 0 : 1)} ${units[idx]}`;
}
