import { useEffect, useState } from "react";

export type SimulationLogEntry = {
  id: string;
  channel: "sms" | "email";
  recipient: string;
  subject?: string;
  body: string;
  timestamp: string;
};

const STORAGE_KEY = "choir-portal-simlogs";

type Listener = (entries: SimulationLogEntry[]) => void;

let entries: SimulationLogEntry[] = [];
let hydrated = false;
const listeners = new Set<Listener>();

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SimulationLogEntry[];
      if (Array.isArray(parsed)) entries = parsed;
    }
  } catch {
    /* ignore */
  }
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    /* ignore */
  }
}

function emit() {
  for (const l of listeners) l(entries);
}

export function logSimulatedMessage(
  entry: Omit<SimulationLogEntry, "id" | "timestamp"> & { timestamp?: string },
) {
  hydrate();
  const full: SimulationLogEntry = {
    id: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: entry.timestamp ?? new Date().toISOString(),
    channel: entry.channel,
    recipient: entry.recipient,
    subject: entry.subject,
    body: entry.body,
  };
  entries = [full, ...entries];
  persist();
  emit();
  return full;
}

export function clearSimulationLogs() {
  entries = [];
  persist();
  emit();
}

export function useSimulationLogs(): SimulationLogEntry[] {
  const [list, setList] = useState<SimulationLogEntry[]>(() => {
    hydrate();
    return entries;
  });
  useEffect(() => {
    hydrate();
    setList(entries);
    const l: Listener = (next) => setList([...next]);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return list;
}
