import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/new-attendance")({
  beforeLoad: () => {
    throw redirect({ to: "/admin/attendance-qr", replace: true });
  },
  component: () => null,
});
