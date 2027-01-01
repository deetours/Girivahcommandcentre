import { ROOMS, SITE } from "./config";

export function inr(amount: number): string {
  if (!Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function inrCompact(amount: number): string {
  if (!Number.isFinite(amount)) return "—";
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(1)}L`;
  }
  if (abs >= 1000) {
    return `${sign}₹${Math.round(abs / 1000)}k`;
  }
  return `${sign}₹${Math.round(abs)}`;
}

export function todayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDaysIso(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDaysToIso(isoDate: string, days: number): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  parsed.setDate(parsed.getDate() + days);
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function dHi(isoDate: string): string {
  if (!isoDate) return "—";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("hi-IN", {
    day: "numeric",
    month: "short",
  }).format(parsed);
}

export function relDays(isoDate: string): string {
  if (!isoDate) return "—";
  const today = new Date(`${todayIso()}T00:00:00`).getTime();
  const target = new Date(`${isoDate}T00:00:00`).getTime();
  if (Number.isNaN(target)) return isoDate;
  const diff = Math.round((today - target) / 86400000);
  if (diff <= 0) return "आज";
  if (diff === 1) return "कल";
  return `${diff} दिन पहले`;
}

export function getRoomById(roomId: string) {
  return ROOMS.find((r) => r.id === roomId) ?? ROOMS[0];
}

export function waLink(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

/**
 * [P0-3] Suppress live wa.me links on seed rows when SITE.whatsapp is empty,
 * so tapping a fake seed phone in a live meeting never messages a real stranger.
 */
export function canOpenWaLink(isSeed?: boolean): boolean {
  if (SITE.whatsapp.trim() !== "") return true;
  return isSeed === false;
}

export function buildEnquiryMsg(params: {
  name: string;
  checkIn: string;
  nights: number;
  guests: number;
  roomId: string;
  roomNameHi?: string;
  propertyName?: string;
}): string {
  const room = getRoomById(params.roomId);
  const nameText = params.name.trim() || "अतिथि";
  const dateText = params.checkIn ? dHi(params.checkIn) : "तारीख़ तय करनी है";
  const roomLabel = params.roomNameHi ?? room.nameHi;
  const propLabel = params.propertyName ?? SITE.name;
  return `नमस्ते! मैं ${nameText}, ${propLabel} में ठहरना चाहता/चाहती हूँ। 📅 आगमन: ${dateText} · 🌙 रातें: ${params.nights} · 👥 मेहमान: ${params.guests} · 🛏 कमरा: ${roomLabel}। कृपया उपलब्धता और कुल दर बताएँ।`;
}

export function buildReplyMsg(params: {
  name: string;
  roomId: string;
  nights: number;
  checkIn: string;
  roomNameHi?: string;
  rate?: number;
}): string {
  const room = getRoomById(params.roomId);
  const rate = params.rate ?? room.rate;
  const roomLabel = params.roomNameHi ?? room.nameHi;
  const total = rate * params.nights;
  return `नमस्ते ${params.name} जी! ${dHi(params.checkIn)} से ${params.nights} रातों के लिए ${roomLabel} उपलब्ध है। नमूना दर ${inr(rate)}/रात · अनुमानित कुल ${inr(total)}। उपलब्धता और बुकिंग नियम की पुष्टि के लिए बताइएगा।`;
}

export function buildFollowupMsg(params: {
  name: string;
  roomId: string;
  checkIn: string;
}): string {
  const room = getRoomById(params.roomId);
  return `नमस्ते ${params.name} जी! ${dHi(params.checkIn)} की बुकिंग के बारे में पूछ रहे थे — ${room.nameHi} अभी उपलब्ध है। अगर योजना बन गई हो तो बताइएगा, कमरा रोक देंगे।`;
}

export function buildHisabSummary(params: {
  rate: number;
  cost: number;
  commission: number;
  perMonth: number;
  packagePrice: number;
  breakevenNights: number | null;
  paybackMonths: number | null;
  annualLeakage: number;
}): string {
  const be = params.breakevenNights === null ? "—" : `${params.breakevenNights} रातें`;
  const pb = params.paybackMonths === null ? "—" : `${params.paybackMonths} माह`;
  return `दलाल का हिसाब (${SITE.name}): ${inr(params.rate)}/रात की दर पर (${inr(params.cost)} देखरेख घटाकर) शुरुआती लागत (${inr(params.packagePrice)}) की भरपाई लगभग ${be} (~${pb}) में हो जाती है। ${params.perMonth} बुकिंग/माह पर ${params.commission}% कमीशन के हिसाब से साल में ${inr(params.annualLeakage)} कमीशन में जाता — हर साल।`;
}

/**
 * [P0-2] Mandatory execCommand fallback for insecure LAN HTTP contexts
 * (e.g. http://192.168.x.x:3000 on mobile where navigator.clipboard is undefined).
 */
export async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand
    }
  }

  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function exportCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  if (typeof document === "undefined") return;
  const escapeCell = (val: string | number) => {
    const s = String(val ?? "");
    if (/[",\n\r]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csvBody = [
    headers.map(escapeCell).join(","),
    ...rows.map((r) => r.map(escapeCell).join(",")),
  ].join("\r\n");

  // UTF-8 BOM so Hindi text opens cleanly in Microsoft Excel
  const blob = new Blob(["\uFEFF" + csvBody], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
