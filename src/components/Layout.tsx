import { Outlet, Link, useLocation } from "react-router-dom";
import { useAuth } from "@/src/contexts/AuthContext";
import { Calendar, LayoutDashboard, Video, Users, LogOut } from "lucide-react";
import { cn } from "@/src/lib/utils";

export function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Meetings", href: "/meetings", icon: Video },
    { name: "Calendar", href: "/calendar", icon: Calendar },
    ...(user?.role === "ADMIN" ? [
      { name: "Zoom Rooms", href: "/rooms", icon: Video },
      { name: "Users", href: "/users", icon: Users },
    ] : []),
  ];

  return (
    <div className="flex h-screen bg-zinc-50/50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-zinc-200/60 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-zinc-200/60">
          <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center mr-3">
            <Video className="w-5 h-5 text-white" />
          </div>
          <span className="font-semibold text-lg tracking-tight text-zinc-900">ZoomManager</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-6">
          <ul className="space-y-1.5 px-4">
            {navItems.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <li key={item.name}>
                  <Link
                    to={item.href}
                    className={cn(
                      "flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                      isActive
                        ? "bg-zinc-100 text-zinc-900"
                        : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
                    )}
                  >
                    <item.icon className={cn("mr-3 h-4 w-4", isActive ? "text-zinc-900" : "text-zinc-400")} />
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="p-4 border-t border-zinc-200/60">
          <div className="flex items-center mb-4 px-2">
            <div className="w-9 h-9 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-900 font-semibold mr-3 border border-zinc-200/50">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-zinc-900 truncate">{user?.name}</p>
              <p className="text-xs text-zinc-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center w-full px-3 py-2.5 text-sm font-medium text-red-600 rounded-xl hover:bg-red-50 transition-colors"
          >
            <LogOut className="mr-3 h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-8 max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
