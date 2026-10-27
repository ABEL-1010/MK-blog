"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  Folder,
  LayoutDashboard,
  BarChart3,
  MessageCircle,
  MessagesSquare,
  MonitorSmartphone,
  Pencil,
  ScrollText,
  Shield,
  Tag,
  Users,
  VenetianMask,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { NavUser } from "@/components/admin/nav-user";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/editorial", label: "Editorial", icon: Pencil },
  { href: "/admin/articles", label: "Articles", icon: FileText },
  { href: "/admin/categories", label: "Categories", icon: Folder },
  { href: "/admin/tags", label: "Tags", icon: Tag },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/sessions", label: "Sessions", icon: MonitorSmartphone },
  { href: "/admin/audit", label: "Audit log", icon: ScrollText },
  { href: "/admin/roles", label: "Roles", icon: Shield },
  { href: "/admin/comments", label: "Comments", icon: MessagesSquare },
  { href: "/admin/confessions", label: "Confessions", icon: VenetianMask },
  { href: "/admin/messages", label: "Messages", icon: MessageCircle },
];

// Matches the PTGR admin nav item: taller, rounded, primary when active.
const NAV_ITEM =
  "h-11 gap-3 rounded-2xl px-3 font-medium text-muted-foreground transition-all hover:bg-background hover:text-foreground data-[active=true]:bg-primary data-[active=true]:text-primary-foreground data-[active=true]:shadow-md data-[active=true]:shadow-primary/15";

export function AppSidebar() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <Sidebar collapsible="icon" variant="inset" className="border-sidebar-border/70">
      <SidebarHeader className="px-3 pb-2 pt-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              className="rounded-xl border border-sidebar-border/70 bg-sidebar-accent/30 text-sidebar-foreground shadow-none hover:bg-sidebar-accent active:bg-sidebar-accent dark:bg-sidebar-accent/60 dark:hover:bg-sidebar-accent"
            >
              <Link href="/admin">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-foreground text-xs font-bold text-background">
                  M
                </span>
                <span className="font-semibold group-data-[collapsible=icon]:hidden">
                  MK Admin
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="px-1 py-2">
        <SidebarGroup className="px-2">
          <SidebarGroupLabel className="mb-1 px-3 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground/70">
            Workspace
          </SidebarGroupLabel>
          <SidebarMenu className="gap-1">
            {NAV.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive(item.href)}
                  tooltip={item.label}
                  className={NAV_ITEM}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-3 pb-3 pt-2">
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
