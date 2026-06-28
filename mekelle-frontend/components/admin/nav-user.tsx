"use client";

import { UserButton } from "@daveyplate/better-auth-ui";
import { UserIcon, HouseIcon } from "@phosphor-icons/react";
import { SidebarMenu, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";

// Links shown in the account dropdown (Sign out is always rendered by UserButton).
const ADMIN_AUTH_LINKS = [
  {
    href: "/profile",
    icon: <UserIcon className="size-4" />,
    label: "Profile",
    signedIn: true,
  },
  {
    href: "/",
    icon: <HouseIcon className="size-4" />,
    label: "Back to site",
    signedIn: true,
    separator: true,
  },
];

/** Bottom-of-sidebar account button: avatar + name, with a sign-out menu. */
export function NavUser() {
  const { isMobile } = useSidebar();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <UserButton
          size="lg"
          align="end"
          side={isMobile ? "bottom" : "right"}
          sideOffset={8}
          additionalLinks={ADMIN_AUTH_LINKS}
          disableDefaultLinks
          className="h-auto w-full justify-start rounded-xl border border-sidebar-border/70 bg-sidebar-accent/45 p-2 text-sidebar-foreground shadow-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[state=open]:bg-sidebar-accent"
          classNames={{
            trigger: {
              base: "w-full data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground",
              user: {
                base: "min-w-0",
                content: "min-w-0 group-data-[collapsible=icon]:hidden",
                title: "truncate text-sidebar-foreground",
                subtitle: "truncate text-sidebar-foreground/60",
                avatar: {
                  base: "size-8 rounded-lg border border-sidebar-border bg-background",
                  fallback: "rounded-lg bg-primary/15 text-primary",
                },
              },
            },
            content: {
              base: "min-w-56 rounded-xl border-border bg-popover text-popover-foreground",
              menuItem: "cursor-pointer",
            },
          }}
        />
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
