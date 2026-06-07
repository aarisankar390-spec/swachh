import { Home, Camera, BookOpen, User, BarChart3, Building, MapPin } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useEffect, useState } from "react";

export function BottomNav() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const session = localStorage.getItem("userSession");
    if (session) setUser(JSON.parse(session));
  }, []);

  const getNavItems = () => {
    if (!user) return [];
    switch (user.role) {
      case "main_admin":
        return [
          { to: "/dashboard", icon: Home, label: "Dash" },
          { to: "/report", icon: Camera, label: "Report" },
          { to: "/training", icon: BookOpen, label: "Learn" },
          { to: "/admin", icon: BarChart3, label: "Admin" },
        ];
      case "zone_admin":
        return [
          { to: "/zone-dashboard", icon: Building, label: "Zone" },
          { to: "/report", icon: Camera, label: "Report" },
        ];
      case "sub_admin":
        return [
          { to: "/area-dashboard", icon: MapPin, label: "Area" },
          { to: "/report", icon: Camera, label: "Report" },
        ];
      case "citizen":
      default:
        return [
          { to: "/dashboard", icon: Home, label: "Home" },
          { to: "/report", icon: Camera, label: "Report" },
          { to: "/training", icon: BookOpen, label: "Learn" },
        ];
    }
  };

  const navItems = getNavItems();

  if (navItems.length === 0) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 surface-1 border-t md:hidden">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end
            className="flex flex-col items-center gap-1 px-3 py-2 text-muted-foreground transition-colors press-in"
            activeClassName="text-primary"
          >
            <item.icon className="h-5 w-5" />
            <span className="text-xs font-medium">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
