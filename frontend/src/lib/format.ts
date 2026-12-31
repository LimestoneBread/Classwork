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
