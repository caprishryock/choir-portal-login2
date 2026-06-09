import { Outlet, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin-sidebar";
import { AdminHeader } from "@/components/admin-header";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const { isAdmin, ready } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (ready && !isAdmin) navigate({ to: "/admin-login", replace: true });
  }, [ready, isAdmin, navigate]);

  if (!ready || !isAdmin) {
    return (
      <div
        className="flex min-h-screen items-center justify-center"
        style={{ background: "var(--gradient-bg)" }}
      >
        <div className="text-sm text-muted-foreground">Verifying admin session…</div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full" style={{ background: "var(--gradient-bg)" }}>
        <AdminSidebar />
        <SidebarInset className="flex min-w-0 flex-1 flex-col bg-transparent">
          <AdminHeader />
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </main>
          <footer className="border-t border-border/60 px-6 py-5 text-center text-[11px] leading-relaxed text-muted-foreground">
            This application uses dummy data only and was developed for educational purposes
            in compliance with Republic Act 10173 — Data Privacy Act of 2012.
          </footer>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
