/** 展示格式化工具（统一在展示层做格式化，接口层保留原始值） */

const pad = (n: number) => String(n).padStart(2, "0");

function toDate(input: string | number | Date | null | undefined): Date | null {
  if (input === null || input === undefined || input === "") return null;
  const date = input instanceof Date ? input : new Date(input);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** 2026-12-29 */
export function formatDate(input: string | number | Date | null | undefined, fallback = "—"): string {
  const date = toDate(input);
  if (!date) return fallback;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** 2026-12-29 14:30 */
export function formatDateTime(input: string | number | Date | null | undefined, fallback = "—"): string {
  const date = toDate(input);
  if (!date) return fallback;
  return `${formatDate(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** ¥1,280.00 */
export function formatCurrency(amount: number | null | undefined, fallback = "—"): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return fallback;
  return `¥${amount.toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** 取姓名首字作为头像占位；英文取前两位大写 */
export function initialsOf(name: string | null | undefined): string {
  const trimmed = (name ?? "").trim();
  if (!trimmed) return "?";
  if (/^[\x20-\x7e]+$/.test(trimmed)) return trimmed.slice(0, 2).toUpperCase();
  return trimmed.slice(0, 1);
}

/** 本地时区的今天，格式 YYYY-MM-DD（用于 <input type="date">） */
export function todayString(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

/** 在 YYYY-MM-DD 上增加天数，返回 YYYY-MM-DD */
export function addDays(dateStr: string, days: number): string {
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** 后端 LocalDateTime（2027-01-01T10:00:00）→ <input type="datetime-local"> 值 */
export function toDatetimeLocalValue(input: string | null | undefined): string {
  if (!input) return "";
  return input.slice(0, 16);
}

/** <input type="datetime-local"> 值（2027-01-01T10:00）→ 后端 LocalDateTime 字符串 */
export function fromDatetimeLocalValue(value: string): string {
  if (!value) return "";
  return value.length === 16 ? `${value}:00` : value;
}
