import { useEffect, useState } from "react";
import { members as seedMembers, type Member } from "./dummy-data";

const STORAGE_KEY = "choir-portal-members";

type Listener = (members: Member[]) => void;

let currentMembers: Member[] = [...seedMembers];
let hydrated = false;
const listeners = new Set<Listener>();

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Member[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        currentMembers = parsed;
      }
    }
  } catch {
    /* ignore */
  }
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentMembers));
  } catch {
    /* ignore */
  }
}

function emit() {
  for (const l of listeners) l(currentMembers);
}

export function getMembers(): Member[] {
  hydrate();
  return currentMembers;
}

export function setMembers(next: Member[]) {
  currentMembers = next;
  persist();
  emit();
}

export function addMember(member: Member) {
  hydrate();
  // de-dupe by id or email
  const exists = currentMembers.some(
    (m) => m.id === member.id || (member.email && m.email === member.email),
  );
  if (!exists) {
    currentMembers = [member, ...currentMembers];
    persist();
    emit();
  }
}

export function useMembers(): Member[] {
  const [list, setList] = useState<Member[]>(() => {
    hydrate();
    return currentMembers;
  });
  useEffect(() => {
    hydrate();
    setList(currentMembers);
    const l: Listener = (next) => setList(next);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return list;
}

export function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
