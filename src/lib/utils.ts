/**
 * Utilitas frontend murni: className join + format Indonesia.
 * Tidak ada kode backend di sini.
 */

export type ClassValue =
  | string
  | number
  | false
  | null
  | undefined
  | Record<string, boolean | null | undefined>;

export function cn(...inputs: ClassValue[]): string {
  const out: string[] = [];
  for (const value of inputs) {
    if (!value) continue;
    if (typeof value === "string" || typeof value === "number") {
      out.push(String(value));
    } else if (typeof value === "object") {
      for (const key of Object.keys(value)) {
        if (value[key]) out.push(key);
      }
    }
  }
  return out.join(" ");
}

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("id-ID");

export function formatRupiah(value: number): string {
  return rupiahFormatter.format(value);
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

const BULAN_SINGKAT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const HARI_SINGKAT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function wibParts(input: string | number | Date): {
  day: number;
  month: number;
  year: number;
  hour: number;
  minute: number;
  weekday: number;
} {
  const date = new Date(input);
  // Konversi eksplisit ke Asia/Jakarta (WIB, UTC+7) tanpa bergantung
  // pada zona waktu perangkat.
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    weekday: "short",
  });
  const parts = fmt.formatToParts(date);
  const get = (type: string): string =>
    parts.find((p) => p.type === type)?.value ?? "0";
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return {
    day: Number(get("day")),
    month: Number(get("month")) - 1,
    year: Number(get("year")),
    hour: Number(get("hour") === "24" ? "00" : get("hour")),
    minute: Number(get("minute")),
    weekday: weekdayMap[get("weekday")] ?? 0,
  };
}

function pad2(n: number): string {
  return n.toString().padStart(2, "0");
}

/** "28 Des 2026" */
export function formatTanggal(input: string | number | Date): string {
  const p = wibParts(input);
  return `${p.day} ${BULAN_SINGKAT[p.month]} ${p.year}`;
}

/** "28 Des 2026, 14:20 WIB" */
export function formatTanggalJam(input: string | number | Date): string {
  const p = wibParts(input);
  return `${p.day} ${BULAN_SINGKAT[p.month]} ${p.year}, ${pad2(p.hour)}:${pad2(
    p.minute,
  )} WIB`;
}

/** "28 Des, 14:20" — untuk kartu log. */
export function formatLogTimestamp(input: string | number | Date): string {
  const p = wibParts(input);
  return `${p.day} ${BULAN_SINGKAT[p.month]}, ${pad2(p.hour)}:${pad2(
    p.minute,
  )}`;
}

/** "14:20 WIB" */
export function formatJamWIB(input: string | number | Date): string {
  const p = wibParts(input);
  return `${pad2(p.hour)}:${pad2(p.minute)} WIB`;
}

export function formatRelatif(input: string | number | Date, now = Date.now()): string {
  const then = new Date(input).getTime();
  const diffMin = Math.round((now - then) / 60000);
  if (diffMin < 1) return "baru saja";
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffJam = Math.round(diffMin / 60);
  if (diffJam < 24) return `${diffJam} jam lalu`;
  const diffHari = Math.round(diffJam / 24);
  if (diffHari < 30) return `${diffHari} hari lalu`;
  return formatTanggal(input);
}

export interface Remaining {
  ms: number;
  hours: number;
  /** Jam yang ditampilkan (dibulatkan, minimal 1 jika masih > 0). */
  labelHours: number;
  overdue: boolean;
  urgent: boolean;
  label: string;
}

/** Hitung sisa waktu menuju deadline dengan ambang merah <= 3 jam. */
export function getRemaining(
  deadlineIso: string,
  now = Date.now(),
): Remaining {
  const ms = new Date(deadlineIso).getTime() - now;
  const overdue = ms <= 0;
  const absHours = Math.abs(ms) / 3_600_000;
  let labelHours = Math.round(absHours);
  if (!overdue && ms > 0 && labelHours === 0) labelHours = 1;
  const urgent = !overdue && ms <= 3 * 3_600_000;
  let label: string;
  if (overdue) {
    label = `Lewat ${labelHours} jam`;
  } else if (absHours < 1) {
    const mins = Math.max(1, Math.round(ms / 60_000));
    label = `Sisa ${mins} mnt`;
  } else {
    label = `Sisa ${labelHours} jam`;
  }
  return { ms, hours: ms / 3_600_000, labelHours, overdue, urgent, label };
}

export function initialsOf(name: string): string {
  const parts = name
    .replace(/\(.*?\)/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function uid(prefix: string): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}${rand}`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export { HARI_SINGKAT };
