import { AdminGuard } from "@/components/admin/admin-guard";
import { AppSidebar } from "@/components/admin/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <TooltipProvider delayDuration={0}>
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset>
            <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
              <SidebarTrigger />
              <span className="text-sm font-medium">Admin console</span>
            </header>
            <main className="flex min-w-0 flex-1 flex-col gap-6 p-4 sm:p-6">{children}</main>
          </SidebarInset>
        </SidebarProvider>
      </TooltipProvider>
    </AdminGuard>
  );
}
