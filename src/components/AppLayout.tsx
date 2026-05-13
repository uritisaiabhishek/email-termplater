import { Outlet, useLocation } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";

const titleMap: Record<string, string> = {
  "/": "Dashboard",
  "/marketing": "Marketing",
  "/settings": "Settings",
};

export default function AppLayout() {
  const { pathname } = useLocation();
  const title = titleMap[pathname] ?? Object.entries(titleMap).find(([k]) => pathname.startsWith(k) && k !== "/")?.[1] ?? "Email Maker";

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-subtle">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 flex items-center gap-3 border-b border-border/60 bg-background/80 backdrop-blur-md px-4 sticky top-0 z-30">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
            <div className="h-5 w-px bg-border" />
            <h1 className="text-base font-semibold text-foreground">{title}</h1>
          </header>

          <main className="flex-1 p-4 md:p-6 lg:p-8 animate-fade-in">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
