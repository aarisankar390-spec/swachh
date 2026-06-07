import { Leaf, Home, Camera, BookOpen, BarChart3, Building, MapPin, LogOut } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export function TopHeader() {
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const session = localStorage.getItem("userSession");
    if (session) {
      setUser(JSON.parse(session));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("userSession");
    localStorage.removeItem("token");
    setUser(null);
    navigate("/login");
  };

  const getNavItems = () => {
    if (!user) return [];
    switch (user.role) {
      case "main_admin":
        return [
          { to: "/dashboard", icon: Home, label: "Dashboard" },
          { to: "/report", icon: Camera, label: "Report" },
          { to: "/training", icon: BookOpen, label: "Training" },
          { to: "/admin", icon: BarChart3, label: "Admin" },
        ];
      case "zone_admin":
        return [
          { to: "/zone-dashboard", icon: Building, label: "Zone Dash" },
          { to: "/report", icon: Camera, label: "Report" },
        ];
      case "sub_admin":
        return [
          { to: "/area-dashboard", icon: MapPin, label: "Area Dash" },
        ];
      case "citizen":
      default:
        return [
          { to: "/dashboard", icon: Home, label: "Dashboard" },
          { to: "/training", icon: BookOpen, label: "Training" },
          { to: "/report", icon: Camera, label: "Report" },
        ];
    }
  };

  const desktopNav = getNavItems();

  return (
    <>
      <div className="bg-primary text-primary-foreground py-2 px-4 text-xs font-semibold tracking-wide flex flex-wrap justify-center items-center gap-x-6 gap-y-1 border-b border-primary/10 shadow-sm relative z-50">
        <span className="flex items-center gap-1.5">
          📞 Contact No: <span className="font-bold">7092671818</span>
        </span>
        <span className="hidden sm:inline text-white/30">|</span>
        <span className="flex items-center gap-1.5">
          ✉️ Email: <span className="font-bold">aarisankar200@gmail.com</span>
        </span>
      </div>
      <header className="sticky top-0 z-50 surface-1 border-b">
        <div className="container flex items-center justify-between h-14">
          <Link to="/" className="flex items-center gap-2 press-in">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Leaf className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-display text-lg hidden sm:block">SwachhNet</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {desktopNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
                activeClassName="bg-muted text-primary"
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium hidden sm:block">
                  {user.role === "citizen" ? `Welcome, ${user.area} User` : `Hello, ${user.name}`}
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-sm font-medium bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 px-4 py-2 rounded-md press-in hover:opacity-90 transition-opacity"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:block">Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-md press-in hover:opacity-90 transition-opacity"
              >
                Login / Register
              </Link>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
