import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Megaphone, Mail, History, Settings,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarFooter, SidebarGroupLabel, SidebarHeader, useSidebar,
} from "@/components/ui/sidebar";

type NavItem = { title: string; url: string; icon: any;};

const mainItems: NavItem[] = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard,},
];

const settingsItems: NavItem[] = [
  { title: "Marketing", url: "/marketing", icon: Megaphone, },
  { title: "Email Templates", url: "/marketing/email-templates", icon: Mail, },
  { title: "Email History", url: "/marketing/history", icon: History, },
  { title: "Settings", url: "/settings", icon: Settings, },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { pathname } = useLocation();
  const isActive = (path: string) => {
    if (path === "/") {
      return pathname === "/";
    }
    return pathname === path;
  };

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="border-b border-sidebar-border/50">
        <div className="flex items-center gap-3 px-2 py-3">
          <div className="h-9 w-9 rounded-lg bg-white/10 backdrop-blur flex items-center justify-center overflow-hidden shrink-0 ring-1 ring-white/10">
            <div className="h-7 w-7 bg-gradient-to-br from-primary to-accent rounded-md" />
          </div>
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold text-sidebar-foreground">Email Maker</span>
              <span className="text-[11px] text-sidebar-foreground/60 uppercase tracking-wider">Template Suite</span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-3">
        {mainItems.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-sidebar-foreground/50 text-[11px] uppercase tracking-wider">
              Overview
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {mainItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}
                      className="data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground hover:bg-sidebar-accent/50 transition-base">
                      <NavLink to={item.url} className="flex items-center gap-3">
                        <item.icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="text-sm">{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {settingsItems.length > 0 && (
          <SidebarGroup className="mt-4">
            <SidebarGroupLabel className="text-sidebar-foreground/50 text-[11px] uppercase tracking-wider">
              Workspace
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {settingsItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}
                      className="data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground hover:bg-sidebar-accent/50 transition-base">
                      <NavLink to={item.url} className="flex items-center gap-3">
                        <item.icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="text-sm">{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/50 px-2 py-3">
        {!collapsed ? (
          <div className="flex items-center gap-2 px-2 py-1">
            <div
              className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold text-white shrink-0"
              style={{ backgroundColor: "hsl(var(--accent))" }}
            >
              G
            </div>
            <div className="flex flex-col leading-tight min-w-0 flex-1">
              <span className="text-xs font-medium text-sidebar-foreground truncate">Guest</span>
              <span className="text-[11px] text-sidebar-foreground/60 truncate">
                User
              </span>
            </div>
          </div>
        ) : (
          <div
            className="h-8 w-8 mx-auto rounded-full flex items-center justify-center text-xs font-semibold text-white"
            style={{ backgroundColor: "hsl(var(--accent))" }}
          >
            G
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
