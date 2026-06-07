import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { UserCircle, Shield, Building, MapPin, Lock, Mail, ArrowRight, ChevronDown } from "lucide-react";
import { getApiBaseUrl } from "../lib/utils";

export type Role = "main_admin" | "zone_admin" | "sub_admin" | "citizen";
export type Zone = "East" | "West" | "North" | "South" | "All";

const coimbatoreAreas = [
  { name: "Gandhipuram", zone: "North" },
  { name: "RS Puram", zone: "North" },
  { name: "Saibaba Colony", zone: "North" },
  { name: "Tatabad", zone: "North" },
  { name: "Selvapuram", zone: "North" },
  { name: "Ganapathy", zone: "North" },
  { name: "Singanallur", zone: "South" },
  { name: "Ramanathapuram", zone: "South" },
  { name: "Podanur", zone: "South" },
  { name: "Sundarapuram", zone: "South" },
  { name: "Peelamedu", zone: "East" },
  { name: "Kalapatti", zone: "East" },
  { name: "Chinniyampalayam", zone: "East" },
  { name: "Kuniamuthur", zone: "West" },
  { name: "Madukkarai", zone: "West" },
  { name: "Kovaipudur", zone: "West" },
];

const Login = () => {
  const [role, setRole] = useState<Role>("citizen");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedArea, setSelectedArea] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (role === "citizen" && !selectedArea) {
      alert("Please select your area.");
      return;
    }
    
    try {
      let data;
      try {
        const response = await fetch(`${getApiBaseUrl()}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, role }),
        });

        data = await response.json();

        if (!response.ok) {
          alert(data.error || "Login failed");
          return;
        }

        // Assign chosen area for citizens
        if (role === "citizen") {
          const matchedZone = coimbatoreAreas.find(a => a.name === selectedArea)?.zone || "North";
          data.user.area = selectedArea;
          data.user.zone = matchedZone;
        }
      } catch (fetchErr) {
        console.warn("Server connection failed. Using mock authentication.", fetchErr);
        // Fallback to mock authentication when backend is not running
        
        let isValid = false;
        let assignedArea = "All";
        const lowerEmail = email.toLowerCase();
        
        const validAreas = [
          "gandhipuram", "rspuram", "saibabacolony", "tatabad", "selvapuram",
          "singanallur", "ramanathapuram", "podanur", "sundarapuram",
          "peelamedu", "kalapatti", "chinniyampalayam",
          "kuniamuthur", "madukkarai", "kovaipudur", "ganapathy"
        ];

        const getAreaName = (id: string) => {
          const map: Record<string, string> = {
            "rspuram": "RS Puram",
            "saibabacolony": "Saibaba Colony"
          };
          if (map[id]) return map[id];
          return id.charAt(0).toUpperCase() + id.slice(1);
        };

        if (role === "main_admin" && lowerEmail === "admin@swachhnet.com" && password === "yud123") isValid = true;
        else if (role === "citizen" && lowerEmail === "citizen@swachhnet.com" && password === "yud123") isValid = true;
        else if (role === "sub_admin" && password === "yud123" && lowerEmail.endsWith("@swachhnet.com")) {
          const areaId = lowerEmail.replace("@swachhnet.com", "");
          if (validAreas.includes(areaId)) {
            isValid = true;
            assignedArea = getAreaName(areaId);
          }
        }
        else if (role === "zone_admin" && ["north@swachhnet.com", "south@swachhnet.com", "east@swachhnet.com", "west@swachhnet.com"].includes(lowerEmail) && password === "yud123") isValid = true;

        if (!isValid) {
          alert("Invalid user credentials");
          return;
        }

        let assignedZone = "All";
        if (role === "zone_admin") {
          if (lowerEmail.includes("north")) assignedZone = "North";
          else if (lowerEmail.includes("south")) assignedZone = "South";
          else if (lowerEmail.includes("west")) assignedZone = "West";
          else assignedZone = "East";
        }

        data = {
          token: "mock-token-123",
          user: {
            id: 1,
            name: role === "main_admin" ? "Main Admin" : role === "zone_admin" ? `${assignedZone} Zone Admin` : role === "sub_admin" ? `${assignedArea} Admin` : "Citizen User",
            email: email,
            role: role,
            zone: role === "citizen" ? (coimbatoreAreas.find(a => a.name === selectedArea)?.zone || "North") : assignedZone,
            area: role === "citizen" ? selectedArea : assignedArea
          }
        };
      }

      // Store in session
      localStorage.setItem("userSession", JSON.stringify(data.user));
      localStorage.setItem("token", data.token);

      // Redirect based on role
      if (data.user.role === "main_admin") navigate("/admin");
      else if (data.user.role === "zone_admin") navigate("/zone-dashboard");
      else if (data.user.role === "sub_admin") navigate("/area-dashboard");
      else navigate("/dashboard"); // Citizen dashboard
    } catch (err) {
      console.error("Login error", err);
      alert("Failed to process login.");
    }
  };

  const roleOptions: { id: Role; label: string; icon: any }[] = [
    { id: "citizen", label: "Citizen", icon: UserCircle },
    { id: "sub_admin", label: "Sub Admin (Area)", icon: MapPin },
    { id: "zone_admin", label: "Zone Admin", icon: Building },
    { id: "main_admin", label: "Main Admin", icon: Shield },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-secondary/20 blur-[120px] pointer-events-none" />

      <motion.div 
        initial={{ y: 20, opacity: 0 }} 
        animate={{ y: 0, opacity: 1 }} 
        className="w-full max-w-md bg-white/60 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 p-8 rounded-3xl shadow-xl relative z-10"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary mb-4 shadow-sm border border-primary/10">
            <Shield className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/70 mb-2">
            SwachhNet Login
          </h1>
          <p className="text-muted-foreground text-sm">Access your Coimbatore Smart Waste Management dashboard.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          {/* Role Selection */}
          <div>
            <label className="text-sm font-semibold text-foreground block mb-3 opacity-90">Select Your Role</label>
            <div className="grid grid-cols-2 gap-3">
              {roleOptions.map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setRole(opt.id)}
                  className={`flex items-center gap-2 p-3 rounded-xl border text-sm transition-all ${
                    role === opt.id 
                      ? "border-primary bg-primary/10 text-primary shadow-sm" 
                      : "border-primary/10 hover:border-primary/30 bg-white/50 dark:bg-black/20 text-foreground/80"
                  }`}
                >
                  <opt.icon className="h-4 w-4" />
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Choose Your Area (Citizen Only) */}
          {role === "citizen" && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              className="space-y-2 overflow-hidden"
            >
              <label className="text-sm font-semibold text-foreground block opacity-90">Choose your Area</label>
              <div className="relative group">
                <select
                  required
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="w-full appearance-none bg-white/50 dark:bg-black/20 border border-primary/20 hover:border-primary/40 focus:border-primary focus:ring-1 focus:ring-primary/30 rounded-xl px-4 py-3.5 text-sm text-foreground pr-10 outline-none transition-all cursor-pointer"
                >
                  <option value="" className="text-foreground bg-background">Select your Area...</option>
                  <optgroup label="North Zone" className="text-foreground bg-background font-semibold">
                    <option value="Gandhipuram" className="text-foreground bg-background">Gandhipuram</option>
                    <option value="RS Puram" className="text-foreground bg-background">RS Puram</option>
                    <option value="Saibaba Colony" className="text-foreground bg-background">Saibaba Colony</option>
                    <option value="Tatabad" className="text-foreground bg-background">Tatabad</option>
                    <option value="Selvapuram" className="text-foreground bg-background">Selvapuram</option>
                    <option value="Ganapathy" className="text-foreground bg-background">Ganapathy</option>
                  </optgroup>
                  <optgroup label="South Zone" className="text-foreground bg-background font-semibold">
                    <option value="Singanallur" className="text-foreground bg-background">Singanallur</option>
                    <option value="Ramanathapuram" className="text-foreground bg-background">Ramanathapuram</option>
                    <option value="Podanur" className="text-foreground bg-background">Podanur</option>
                    <option value="Sundarapuram" className="text-foreground bg-background">Sundarapuram</option>
                  </optgroup>
                  <optgroup label="East Zone" className="text-foreground bg-background font-semibold">
                    <option value="Peelamedu" className="text-foreground bg-background">Peelamedu</option>
                    <option value="Kalapatti" className="text-foreground bg-background">Kalapatti</option>
                    <option value="Chinniyampalayam" className="text-foreground bg-background">Chinniyampalayam</option>
                  </optgroup>
                  <optgroup label="West Zone" className="text-foreground bg-background font-semibold">
                    <option value="Kuniamuthur" className="text-foreground bg-background">Kuniamuthur</option>
                    <option value="Madukkarai" className="text-foreground bg-background">Madukkarai</option>
                    <option value="Kovaipudur" className="text-foreground bg-background">Kovaipudur</option>
                  </optgroup>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary/60 pointer-events-none group-hover:text-primary transition-colors" />
              </div>
            </motion.div>
          )}

          {/* Email */}
          <div>
            <label className="text-sm font-semibold text-foreground block mb-2 opacity-90">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full bg-white/50 dark:bg-black/20 border border-primary/20 hover:border-primary/40 focus:border-primary focus:ring-1 focus:ring-primary/30 rounded-xl pl-10 pr-4 py-3.5 text-sm outline-none transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="text-sm font-semibold text-foreground block mb-2 opacity-90">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-white/50 dark:bg-black/20 border border-primary/20 hover:border-primary/40 focus:border-primary focus:ring-1 focus:ring-primary/30 rounded-xl pl-10 pr-4 py-3.5 text-sm outline-none transition-all"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full relative overflow-hidden flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground py-4 rounded-xl font-bold shadow-[0_8px_20px_-8px_rgba(34,197,94,0.5)] transition-all group mt-2"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
            <span className="relative z-10">Sign In to Dashboard</span>
            <ArrowRight className="h-5 w-5 relative z-10 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default Login;
