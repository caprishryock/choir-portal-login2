import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { verifyPassword } from "./password-utils";

export type ChoirUser = {
  name: string;
  email: string;
  phone?: string;
  role: "member";
};

type AuthContextValue = {
  user: ChoirUser | null;
  isAdmin: boolean;
  ready: boolean;
  signIn: (identifier: string) => void;
  signInAsGuest: () => void;
  setUser: (user: ChoirUser) => void;
  signOut: () => void;
  adminSignIn: (password: string) => Promise<boolean>;
  adminSignOut: () => void;
};

const STORAGE_KEY = "choir-portal-auth";
const ADMIN_KEY = "choir-portal-admin";
const ADMIN_PASSWORD_HASH = import.meta.env.VITE_ADMIN_PASSWORD_HASH || "$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36XQuvKO";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PH_MOBILE_RE = /^(09\d{9}|\+639\d{9})$/;

export function isEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

export function isPhMobile(value: string): boolean {
  return PH_MOBILE_RE.test(value.trim().replace(/\s|-/g, ""));
}

export function normalizePhone(value: string): string {
  return value.trim().replace(/\s|-/g, "");
}

function readStored(): ChoirUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ChoirUser) : null;
  } catch {
    return null;
  }
}

function readAdmin(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(ADMIN_KEY) === "1";
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<ChoirUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUserState(readStored());
    setIsAdmin(readAdmin());
    setReady(true);
  }, []);

  const persist = (next: ChoirUser | null) => {
    setUserState(next);
    if (typeof window === "undefined") return;
    if (next) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    else window.sessionStorage.removeItem(STORAGE_KEY);
  };

  const signIn = (identifier: string) => {
    const trimmed = identifier.trim();
    if (isPhMobile(trimmed)) {
      const phone = normalizePhone(trimmed);
      persist({
        name: `Singer ${phone.slice(-4)}`,
        email: "",
        phone,
        role: "member",
      });
      return;
    }
    const email = trimmed;
    const handle = email.split("@")[0] || "Singer";
    const name = handle
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    persist({ name, email, role: "member" });
  };

  const signInAsGuest = () => {
    persist({ name: "Guest Visitor", email: "guest@choir.ph", role: "member" });
  };

  const setUser = (next: ChoirUser) => persist(next);

  const signOut = () => persist(null);

  const adminSignIn = async (password: string) => {
    try {
      const isValid = await verifyPassword(password.trim(), ADMIN_PASSWORD_HASH);
      if (isValid) {
        setIsAdmin(true);
        if (typeof window !== "undefined") window.sessionStorage.setItem(ADMIN_KEY, "1");
      }
      return isValid;
    } catch (error) {
      console.error("Admin sign in error:", error);
      return false;
    }
  };

  const adminSignOut = () => {
    setIsAdmin(false);
    if (typeof window !== "undefined") window.sessionStorage.removeItem(ADMIN_KEY);
  };

  return (
    <AuthContext.Provider
      value={{ user, isAdmin, ready, signIn, signInAsGuest, setUser, signOut, adminSignIn, adminSignOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function getStoredUser(): ChoirUser | null {
  return readStored();
}

export function getStoredAdmin(): boolean {
  return readAdmin();
}
