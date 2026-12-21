import type { AreaState, ProjectStand, ReplyKind } from "@/lib/lage/types";

export const COMPANY = "Command Center";

export const PROJECT_STAND: { id: ProjectStand; label: string }[] = [
  { id: "in_progress", label: "In progress" },
  { id: "waiting_on_client", label: "Waiting" },
  { id: "blocked", label: "Blocked" },
  { id: "done", label: "Done" },
];

export const AREA_STATE: { id: AreaState; label: string }[] = [
  { id: "active", label: "Active" },
  { id: "waiting", label: "Waiting" },
  { id: "done", label: "Done" },
];

export const REPLY_KIND: { id: ReplyKind; label: string }[] = [
  { id: "approved", label: "Approved" },
  { id: "missing", label: "Missing" },
  { id: "question", label: "Question" },
];

export function standLabel(id: string): string {
  return PROJECT_STAND.find((item) => item.id === id)?.label ?? AREA_STATE.find((item) => item.id === id)?.label ?? id;
}

export function kindLabel(id: string): string {
  return REPLY_KIND.find((item) => item.id === id)?.label ?? id;
}

export function euroAmount(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  const whole = Math.abs(rounded - Math.round(rounded)) < 0.001;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(rounded);
}

export function euro(value: number): string {
  return `€${euroAmount(value)}`;
}

export function parseEuro(input: string): number | null {
  const raw = input.trim().replace(/\s/g, "");
  if (!raw) return null;
  const normal = raw.replace(/[€$,]/g, "");
  const value = Number(normal);
  if (!Number.isFinite(value) || value < 0) {
    throw new Error("Amount must be a valid number.");
  }
  return Math.round(value * 100) / 100;
}

export function day(iso: string): string {
  const date = new Date(`${String(iso).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

export function sameMonth(iso: string, now = new Date()): boolean {
  if (!iso) return false;
  return Number(iso.slice(0, 4)) === now.getFullYear() && Number(iso.slice(5, 7)) === now.getMonth() + 1;
}

export function sameYear(iso: string, now = new Date()): boolean {
  if (!iso) return false;
  return Number(iso.slice(0, 4)) === now.getFullYear();
}
