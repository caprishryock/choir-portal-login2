import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Megaphone,
  CalendarDays,
  ClipboardCheck,
  CalendarPlus,
  QrCode,
  Users,
  Sparkles,
  BarChart3,
  Settings2,
  LogOut,
  ArrowLeft,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { ChoirBrandMark } from "@/components/choir-brand";
import inchoirLogo from "@/assets/inchoir-logo.png.asset.json";
import { useAuth } from "@/lib/auth";

const navItems = [
  { title: "Dashboard", url: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Manage Announcements", url: "/admin/announcements", icon: Megaphone },
  { title: "Manage Events", url: "/admin/events", icon: CalendarDays },
  { title: "Attendance", url: "/admin/attendance", icon: ClipboardCheck },
  { title: "New Attendance", url: "/admin/new-attendance", icon: CalendarPlus },
  { title: "Attendance QR", url: "/admin/attendance-qr", icon: QrCode },
  { title: "Members", url: "/admin/members", icon: Users },
  { title: "AI Generator", url: "/admin/ai-generator", icon: Sparkles },
  { title: "Analytics", url: "/admin/analytics", icon: BarChart3 },
  { title: "Settings", url: "/admin/settings", icon: Settings2 },
] as const;

export function AdminSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const { adminSignOut } = useAuth();
  const navigate = useNavigate();

  return (
    <Sidebar collapsible="icon" className="border-r border-border/60">
      <SidebarHeader className="border-b border-border/60 py-4">
        <div className="flex items-center px-2">
          {collapsed ? (
            <ChoirBrandMark />
          ) : (
            <div className="flex items-center gap-2">
              <img
                src={inchoirLogo.url}
                alt="InChoir"
                className="h-8 w-auto object-contain"
              />
              <span className="rounded-md bg-foreground/90 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-background">
                Admin
              </span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-1 pt-3">
        <SidebarGroup>
          {!collapsed && (
            <SidebarGroupLabel className="px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Management
            </SidebarGroupLabel>
          )}
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const active = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={item.title}
                      className="h-9 rounded-lg data-[active=true]:bg-primary/10 data-[active=true]:font-semibold data-[active=true]:text-primary"
                    >
                      <Link to={item.url} className="flex items-center gap-3">
                        <item.icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="text-sm">{item.title}</span>}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border/60 py-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Back to member view" className="h-9 rounded-lg">
              <Link to="/dashboard" className="flex items-center gap-3">
                <ArrowLeft className="h-4 w-4" />
                {!collapsed && <span className="text-sm">Member view</span>}
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Logout"
              className="h-9 rounded-lg text-muted-foreground"
              onClick={() => {
                adminSignOut();
                navigate({ to: "/admin-login", replace: true });
              }}
            >
              <LogOut className="h-4 w-4" />
              {!collapsed && <span className="text-sm">Logout</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
