import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, AlertTriangle, Recycle, Droplets, Flame } from "lucide-react";
import { Link } from "react-router-dom";
import { TopHeader } from "@/components/TopHeader";
import { BottomNav } from "@/components/BottomNav";
import { ComplianceScore } from "@/components/ComplianceScore";
import { WasteTracker } from "@/components/WasteTracker";
import { ReportCard } from "@/components/ReportCard";
import { formatIndianTime } from "@/lib/utils";

const segregationData = [
  { label: "Dry Waste", icon: Recycle, value: "2.1 kg", color: "text-primary" },
  { label: "Wet Waste", icon: Droplets, value: "1.4 kg", color: "text-secondary" },
  { label: "Hazardous", icon: Flame, value: "0.2 kg", color: "text-warning" },
];

const Dashboard = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const session = localStorage.getItem("userSession");
    if (session) {
      setUser(JSON.parse(session));
    }
  }, []);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const url = `http://${window.location.hostname}:5000/api/complaints`;
        const response = await fetch(url);
        if (response.ok) {
          const data = await response.json();
          setReports(data.map((item: any) => ({
            id: item.id.toString(),
            category: item.title,
            description: item.description,
            image: item.image,
            location: `${item.assigned_area}, CBE ${item.assigned_zone}`,
            time: formatIndianTime(item.created_at),
            status: item.status
          })).slice(0, 3));
        } else {
          throw new Error("API failed");
        }
      } catch (e) {
        // Fallback to localStorage
        const local = localStorage.getItem("allComplaints");
        if (local) {
          const parsed = JSON.parse(local);
          setReports(parsed.slice(0, 3));
        } else {
          const initial = [
            { id: "4022", category: "Garbage Dumping", location: "Gandhipuram, CBE North", time: formatIndianTime(Date.now() - 2 * 3600 * 1000), status: "in-progress" as const, user_id: 1, area: "Gandhipuram", zone: "North" },
            { id: "4019", category: "Overflowing Bins", location: "Singanallur, CBE South", time: formatIndianTime(Date.now() - 5 * 3600 * 1000), status: "resolved" as const, user_id: 1, area: "Singanallur", zone: "South" },
            { id: "4015", category: "Burning Waste", location: "Peelamedu, CBE East", time: formatIndianTime(Date.now() - 24 * 3600 * 1000), status: "pending" as const, user_id: 1, area: "Peelamedu", zone: "East" },
          ];
          localStorage.setItem("allComplaints", JSON.stringify(initial));
          setReports(initial.slice(0, 3));
        }
      }
    };
    fetchComplaints();
  }, [user]);
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <TopHeader />
      <main className="container py-6">
        <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex flex-col md:flex-row gap-6 items-center">
          <div className="flex-1">
            <h1 className="text-2xl text-display mb-2">
              Welcome, {user?.role === "citizen" && user?.area ? `${user.area} User` : "Citizen"}
            </h1>
            <p className="text-body text-sm mb-6">Your green city waste management dashboard.</p>
          </div>
          <div className="w-full md:w-1/3 h-32 rounded-2xl overflow-hidden shadow-lg border border-primary/20 relative group">
            <img src="/clean_nature.png" alt="Clean Nature" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-3">
              <span className="text-white text-xs font-bold tracking-wide uppercase shadow-sm">Green City Vision</span>
            </div>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-4 mt-6">
          {/* Compliance Score */}
          <ComplianceScore score={78} />

          {/* Waste Tracker */}
          <WasteTracker />

          {/* Today's Segregation */}
          <div className="surface-1 rounded-lg p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-4">Today's Segregation</h3>
            <div className="space-y-4">
              {segregationData.map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <item.icon className={`h-4 w-4 ${item.color}`} />
                    <span className="text-sm text-foreground">{item.label}</span>
                  </div>
                  <span className="text-sm font-mono font-medium">{item.value}</span>
                </div>
              ))}
            </div>
            <button className="w-full mt-4 py-2 border border-border rounded-md text-sm font-medium text-foreground hover:bg-muted transition-colors press-in">
              Log Segregation
            </button>
          </div>
        </div>

        {/* Active Reports */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg text-display flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" />
              Active Reports
            </h2>
            <Link
              to="/report"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              <Plus className="h-4 w-4" />
              New Report
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {reports.map((report) => (
              <ReportCard key={report.id} {...report} />
            ))}
          </div>
        </div>
      </main>
      <BottomNav />
    </div>
  );
};

export default Dashboard;
