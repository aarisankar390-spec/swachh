import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BarChart3, Users, Truck, Recycle, AlertTriangle, TrendingUp, MapPin, ChevronDown, Map, Download, Activity } from "lucide-react";
import { TopHeader } from "@/components/TopHeader";
import { StatCounter } from "@/components/StatCounter";
import { formatIndianTime } from "@/lib/utils";

const metrics = [
  { icon: Recycle, value: "847 T", label: "Waste Collected Today" },
  { icon: Users, value: "92%", label: "Training Completion" },
  { icon: Truck, value: "342", label: "Active Vehicles" },
  { icon: AlertTriangle, value: "28", label: "Open Complaints" },
];

const zoneData = [
  { area: "CBE North", compliance: 94, trend: "up" },
  { area: "CBE South", compliance: 87, trend: "up" },
  { area: "CBE East", compliance: 72, trend: "down" },
  { area: "CBE West", compliance: 85, trend: "up" },
];

const cbeHierarchy = {
  "Main Admin (Coimbatore)": ["CBE North", "CBE South", "CBE East", "CBE West"],
};

const quickActionsData = [
  {
    id: "heatmap",
    title: "View Complaint Heatmap",
    content: "The heatmap shows high-density complaint areas. Currently, Gandhipuram has the highest number of pending issues. Use the map view to drill down into specific streets."
  },
  {
    id: "fleet",
    title: "Vehicle Fleet Status",
    content: "342 vehicles active. 12 vehicles are currently undergoing maintenance. All active vehicles are tracking perfectly and on schedule for today's collection routes."
  },
  {
    id: "penalty",
    title: "Issue Penalty Notices",
    content: "Form to issue a penalty notice. Please ensure you have visual evidence from the citizen report before submitting a penalty to a commercial entity."
  },
  {
    id: "segregation",
    title: "Download Segregation Report",
    content: "Clicking the 'Download Full City Report' button above provides comprehensive segregation and compliance data in a structured CSV format."
  },
  {
    id: "champions",
    title: "Manage Green Champions",
    content: "You have 14 Active Green Champions in your zone. Review their recent activities, approve rewards, and assign new community drives."
  }
];

const cbeAreas = {
  "CBE North": ["Gandhipuram", "RS Puram", "Saibaba Colony", "Tatabad", "Selvapuram"],
  "CBE South": ["Singanallur", "Ramanathapuram", "Podanur", "Sundarapuram"],
  "CBE East": ["Peelamedu", "Kalapatti", "Chinniyampalayam"],
  "CBE West": ["Kuniamuthur", "Madukkarai", "Kovaipudur"],
};

const getStatusColor = (status: string) => {
  if (status === "Normal" || status === "Low") return "text-brand-success bg-brand-success/20 shadow-[0_0_15px_rgba(34,197,94,0.3)]";
  if (status === "Full" || status === "Medium") return "text-warning bg-warning/20 shadow-[0_0_15px_rgba(234,179,8,0.3)]";
  return "text-destructive bg-destructive/20 shadow-[0_0_15px_rgba(239,68,68,0.3)]";
};

const getStatusBorder = (status: string) => {
  if (status === "Normal" || status === "Low") return "border-brand-success/50";
  if (status === "Full" || status === "Medium") return "border-warning/50";
  return "border-destructive/50";
};

const Admin = () => {
  const [corporation, setCorporation] = useState("Main Admin (Coimbatore)");
  const [zonalHead, setZonalHead] = useState("CBE North");
  const [subAdmin, setSubAdmin] = useState("Sub Admin 1");
  const [expandedAction, setExpandedAction] = useState<string | null>(null);
  const [reports, setReports] = useState<any[]>([]);

  const fetchAllReports = async () => {
    try {
      const response = await fetch(`http://${window.location.hostname}:5000/api/complaints`);
      if (response.ok) {
        const data = await response.json();
        setReports(data.map((item: any) => ({
          id: item.id.toString(),
          category: item.title,
          description: item.description,
          location: `${item.assigned_area}, CBE ${item.assigned_zone}`,
          time: formatIndianTime(item.created_at),
          status: item.status,
          area: item.assigned_area,
          zone: item.assigned_zone,
          image: item.image
        })));
      } else {
        throw new Error("API failed");
      }
    } catch (e) {
      // Fallback to localStorage
      const local = localStorage.getItem("allComplaints");
      if (local) {
        setReports(JSON.parse(local));
      }
    }
  };

  useEffect(() => {
    fetchAllReports();
  }, []);

  // Handle corporation change to reset zone
  const handleCorpChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const corp = e.target.value;
    setCorporation(corp);
    setZonalHead(cbeHierarchy[corp as keyof typeof cbeHierarchy][0]);
    setSubAdmin("Sub Admin 1");
  };

  const currentAreas = cbeAreas[zonalHead as keyof typeof cbeAreas] || [];

  // Fetch real data directly from localStorage (simulating DB query for Main Admin)
  const getRealAreaData = (zoneStr: string, areaName: string) => {
    const z = zoneStr.replace("CBE ", "");
    let binStatus = "Normal";
    let compliance = 80;
    
    // Area level storage takes precedence (sub admin overrides)
    const areaStorage = localStorage.getItem(`areaData_${areaName}`);
    if (areaStorage) {
      const parsed = JSON.parse(areaStorage);
      binStatus = parsed.binStatus || binStatus;
      compliance = parsed.complianceScore || compliance;
    } else {
      // Fallback to Zone level storage
      const zoneStorage = localStorage.getItem(`zoneData_${z}`);
      if (zoneStorage) {
         const parsed = JSON.parse(zoneStorage);
         const found = parsed.find((a: any) => a.area === areaName);
         if (found) {
           binStatus = found.binStatus || binStatus;
           compliance = found.compliance || compliance;
         }
      }
    }
    return { binStatus, compliance };
  };

  const handleDownloadReport = () => {
    const headers = ["Area", "Zone", "Status", "Compliance %"];
    const rows: string[] = [];

    Object.entries(cbeAreas).forEach(([zone, areas]) => {
      areas.forEach((area) => {
        const data = getRealAreaData(zone, area);
        rows.push(`${area},${zone},${data.binStatus},${data.compliance}`);
      });
    });

    const csvContent = "data:text/csv;charset=utf-8,"
      + headers.join(",") + "\n"
      + rows.join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Full_City_Report_${corporation.replace(/ /g, "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-0 right-[10%] w-[40%] h-[30%] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] left-[-10%] w-[30%] h-[30%] rounded-full bg-secondary/10 blur-[100px] pointer-events-none" />

      <TopHeader />
      <main className="container py-6 relative z-10 space-y-6">

        {/* Alerts Section & Hero Image */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="surface-1 h-full rounded-2xl p-4 border-l-4 border-l-destructive flex items-center justify-between shadow-sm bg-gradient-to-r from-destructive/10 to-transparent">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-destructive animate-pulse" />
                <span className="text-sm font-semibold text-foreground/90">Alert: Bin Full in CBE North (Gandhipuram) - Collection delayed!</span>
              </div>
              <button className="text-xs font-bold text-destructive hover:underline">View Map</button>
            </motion.div>
          </div>
          <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="h-20 rounded-2xl overflow-hidden shadow-sm border border-primary/20 relative group">
            <img src="/smart_waste.png" alt="Smart Waste Cleaning" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90" />
            <div className="absolute inset-0 bg-primary/20 mix-blend-overlay"></div>
          </motion.div>
        </div>

        <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex flex-col md:flex-row items-center justify-between gap-4 mt-2">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="p-2 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-xl border border-primary/10">
                <BarChart3 className="h-5 w-5 text-primary" />
              </div>
              <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">Admin Dashboard</h1>
            </div>
            <p className="text-body text-sm font-medium opacity-80 text-foreground/70 ml-[52px]">Coimbatore City Reporting Overview</p>
          </div>
          <button onClick={handleDownloadReport} className="px-5 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-primary to-secondary shadow-[0_4px_15px_-3px_rgba(34,197,94,0.4)] hover:shadow-[0_8px_25px_-5px_rgba(59,130,246,0.5)] press-in transition-all flex items-center gap-2">
            Download Full City Report <Download className="h-4 w-4" />
          </button>
        </motion.div>

        {/* Hierarchical Filter */}
        <div className="surface-1 rounded-2xl p-5 flex flex-col gap-5 relative overflow-hidden border-t-2 border-t-primary/30 shadow-lg">
          <h2 className="text-sm font-bold text-primary tracking-wider uppercase flex items-center gap-2 mb-2"><Users className="h-4 w-4" /> Hierarchy View</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-foreground/80 tracking-wider uppercase mb-2 flex items-center gap-1.5 opacity-80"><Map className="h-3.5 w-3.5" /> Main Admin</label>
              <div className="relative group">
                <select
                  value={corporation}
                  onChange={handleCorpChange}
                  className="w-full appearance-none bg-white/50 dark:bg-black/20 border border-primary/10 hover:border-primary/40 focus:border-primary focus:ring-1 focus:ring-primary/30 rounded-xl px-4 py-3 text-sm font-medium text-foreground pr-10 outline-none transition-all shadow-sm"
                >
                  {Object.keys(cbeHierarchy).map((corp) => (
                    <option key={corp} value={corp}>{corp}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/60 pointer-events-none group-hover:text-primary transition-colors" />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-foreground/80 tracking-wider uppercase mb-2 flex items-center gap-1.5 opacity-80"><MapPin className="h-3.5 w-3.5" /> Zone Admin</label>
              <div className="relative group">
                <select
                  value={zonalHead}
                  onChange={(e) => { setZonalHead(e.target.value); setSubAdmin("Sub Admin 1"); }}
                  className="w-full appearance-none bg-white/50 dark:bg-black/20 border border-primary/10 hover:border-primary/40 focus:border-primary focus:ring-1 focus:ring-primary/30 rounded-xl px-4 py-3 text-sm font-medium text-foreground pr-10 outline-none transition-all shadow-sm"
                >
                  {cbeHierarchy[corporation as keyof typeof cbeHierarchy].map((zone) => (
                    <option key={zone} value={zone}>{zone}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/60 pointer-events-none group-hover:text-primary transition-colors" />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-foreground/80 tracking-wider uppercase mb-2 flex items-center gap-1.5 opacity-80"><Users className="h-3.5 w-3.5" /> Sub Admin</label>
              <div className="relative group">
                <select
                  value={subAdmin}
                  onChange={(e) => setSubAdmin(e.target.value)}
                  className="w-full appearance-none bg-white/50 dark:bg-black/20 border border-primary/10 hover:border-primary/40 focus:border-primary focus:ring-1 focus:ring-primary/30 rounded-xl px-4 py-3 text-sm font-medium text-foreground pr-10 outline-none transition-all shadow-sm"
                >
                  {["Sub Admin 1", "Sub Admin 2", "Sub Admin 3", "Sub Admin 4"].map((sa) => (
                    <option key={sa} value={sa}>{sa}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/60 pointer-events-none group-hover:text-primary transition-colors" />
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Zone Area Cards */}
        <div className="mt-4">
          <h3 className="text-lg font-bold text-foreground mb-4">Areas under <span className="text-secondary">{zonalHead}</span></h3>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {currentAreas.map((area) => {
              const data = getRealAreaData(zonalHead, area);
              const status = data.binStatus;
              
              return (
                <div key={area} className={`surface-1 rounded-2xl p-5 border shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${getStatusBorder(status)} group`}>
                  <h4 className="font-bold text-foreground text-lg mb-4 group-hover:text-secondary transition-colors">{area}</h4>

                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-semibold text-foreground/60 uppercase tracking-wide">Bin Status</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide ${getStatusColor(status)}`}>
                      {status}
                    </span>
                  </div>

                  <div className="space-y-3 mt-4 pt-4 border-t border-border/50">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground flex items-center gap-2"><Activity className="h-4 w-4 text-primary" /> Compliance</span>
                      <span className="font-bold text-primary">{data.compliance}%</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground flex items-center gap-2"><Truck className="h-4 w-4" /> Vehicles</span>
                      <span className="font-semibold">{Math.floor(Math.random() * 10) + 2} Active</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
          {metrics.map((m, i) => (
            <div key={m.label} className="surface-1 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm">
              <div className="p-2.5 bg-primary/10 text-primary rounded-full mb-3 shadow-[0_0_15px_rgba(34,197,94,0.15)]">
                <m.icon className="h-5 w-5" />
              </div>
              <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">{m.value}</span>
              <span className="text-xs text-muted-foreground mt-1 font-medium">{m.label}</span>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4 mt-6">
          {/* Area Performance */}
          <div className="surface-1 rounded-2xl p-6 relative overflow-hidden flex flex-col">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl" />
            <h3 className="text-sm font-bold text-primary/80 tracking-wider uppercase mb-5 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Zone-wise Compliance
            </h3>
            <div className="space-y-4 flex-1">
              {zoneData.map((area) => (
                <div key={area.area} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground/90">{area.area}</span>
                    <div className="flex items-center gap-1.5 bg-white/50 dark:bg-black/20 px-2 py-0.5 rounded-md">
                      <span className="text-xs font-mono font-bold">{area.compliance}%</span>
                      <TrendingUp className={`h-3 w-3 shadow-sm rounded-full ${area.trend === "up" ? "text-primary" : "text-destructive rotate-180"}`} />
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-muted/60 dark:bg-muted/20 rounded-full overflow-hidden shadow-inner">
                    <div
                      className={`h-full rounded-full shadow-sm ${area.compliance >= 80 ? "bg-gradient-to-r from-primary/80 to-primary" : area.compliance >= 60 ? "bg-gradient-to-r from-warning/80 to-warning" : "bg-gradient-to-r from-destructive/80 to-destructive"}`}
                      style={{ width: `${area.compliance}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="surface-1 rounded-2xl p-6 relative overflow-hidden flex flex-col">
            <h3 className="text-sm font-bold text-primary/80 tracking-wider uppercase mb-5">Quick Actions</h3>
            <div className="flex flex-col gap-3 flex-1 relative z-10">
              {quickActionsData.map((action) => {
                const isExpanded = expandedAction === action.id;
                return (
                  <div key={action.id} className="w-full bg-white/30 dark:bg-black/10 rounded-xl shadow-sm border border-primary/5 transition-all overflow-hidden">
                    <button
                      onClick={() => setExpandedAction(isExpanded ? null : action.id)}
                      className="w-full text-left px-5 py-3.5 text-sm font-semibold text-foreground/80 hover:text-primary hover:bg-primary/10 transition-all flex items-center justify-between group"
                    >
                      {action.title}
                      <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${isExpanded ? "rotate-180 text-primary" : "opacity-50 group-hover:opacity-100 group-hover:translate-x-1 -rotate-90"}`} />
                    </button>
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden bg-white/50 dark:bg-black/20"
                        >
                          <div className="p-4 text-sm text-foreground/70 border-t border-primary/10 leading-relaxed whitespace-pre-wrap">
                            {action.content}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section: All City Citizen Reports */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }} 
          animate={{ y: 0, opacity: 1 }} 
          transition={{ delay: 0.3 }}
          className="surface-1 rounded-2xl p-6 border border-primary/10 shadow-sm mt-6"
        >
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-foreground">📢 Coimbatore Citizen Reports (All Areas & Zones)</h2>
          <div className="space-y-4">
            {reports.map((report) => (
              <div key={report.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/40 dark:bg-black/20 border border-primary/15 rounded-xl gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-foreground">{report.category}</span>
                    <span className="text-xs text-muted-foreground">ID: #{report.id}</span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
                    <span>Zone: <strong className="text-primary">{report.zone}</strong></span>
                    <span>Area: <strong className="text-secondary">{report.area}</strong></span>
                    <span>Reported: {report.time}</span>
                  </div>
                  {report.description && <p className="text-sm text-foreground/85 mt-1">{report.description}</p>}
                  {report.image && report.image !== "" && (
                    <div className="mt-2 mb-2">
                      <img src={report.image} alt="Evidence" className="max-w-xs max-h-32 object-cover rounded-lg border border-primary/10 shadow-sm" />
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-3 py-1.5 rounded-full font-bold uppercase tracking-wide ${
                    report.status === 'resolved' ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300' :
                    report.status === 'in-progress' ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300' :
                    report.status === 'closed' ? 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300' :
                    'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300'
                  }`}>
                    {report.status}
                  </span>
                </div>
              </div>
            ))}
            {reports.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-6">No citizen reports filed in the city yet.</p>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Admin;
