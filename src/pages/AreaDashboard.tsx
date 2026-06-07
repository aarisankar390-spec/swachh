import { useState, useEffect } from "react";
import { TopHeader } from "@/components/TopHeader";
import { BottomNav } from "@/components/BottomNav";
import { motion } from "framer-motion";
import { Edit2, Save, Truck, Trash2, MapPin, Activity } from "lucide-react";
import { formatIndianTime } from "@/lib/utils";

const initialAreaData: Record<string, any> = {
  Peelamedu: {
    binStatus: "Normal",
    complianceScore: 85,
    vehicleActive: "Yes",
    vehicleStatus: "On Route",
    vehicleTracking: "11.0263° N, 77.0069° E",
    wasteCollected: "700 kg",
    collectionStatus: "In Progress",
  },
  Ganapathy: {
    binStatus: "Full",
    complianceScore: 72,
    vehicleActive: "No",
    vehicleStatus: "Maintenance",
    vehicleTracking: "Garage Station A",
    wasteCollected: "1200 kg",
    collectionStatus: "Pending",
  }
};

const AreaDashboard = () => {
  const [user, setUser] = useState<any>(null);
  const [areaData, setAreaData] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [reports, setReports] = useState<any[]>([]);

  const fetchReports = async (currentUser: any) => {
    const area = currentUser.area || "Peelamedu";
    try {
      const response = await fetch(`http://${window.location.hostname}:5000/api/complaints?area=${area}`);
      if (response.ok) {
        const data = await response.json();
        setReports(data.map((item: any) => ({
          id: item.id.toString(),
          category: item.title,
          description: item.description,
          location: `${item.assigned_area}, CBE ${item.assigned_zone}`,
          time: formatIndianTime(item.created_at),
          status: item.status,
          image: item.image
        })));
      } else {
        throw new Error("API failed");
      }
    } catch (e) {
      // Fallback to localStorage
      const local = localStorage.getItem("allComplaints");
      if (local) {
        const parsed = JSON.parse(local);
        // Filter by the sub admin's area
        setReports(parsed.filter((c: any) => c.area?.toLowerCase() === area.toLowerCase()));
      }
    }
  };

  useEffect(() => {
    const session = localStorage.getItem("userSession");
    if (session) {
      const u = JSON.parse(session);
      setUser(u);

      const area = u.area || "Peelamedu";
      // Load saved state or default
      const savedData = localStorage.getItem(`areaData_${area}`);
      if (savedData) {
        setAreaData(JSON.parse(savedData));
      } else {
        setAreaData(initialAreaData[area] || {
          binStatus: "Normal",
          complianceScore: 80,
          vehicleActive: "Yes",
          vehicleStatus: "Idle",
          vehicleTracking: "Not Available",
          wasteCollected: "0 kg",
          collectionStatus: "Pending",
        });
      }
      fetchReports(u);
    }
  }, []);

  const handleStatusChange = async (reportId: string, newStatus: "pending" | "in-progress" | "resolved" | "closed") => {
    try {
      const response = await fetch(`http://${window.location.hostname}:5000/api/complaints/${reportId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      if (!response.ok) throw new Error("API failed");
    } catch (err) {
      console.warn("Backend update failed. Updating in localStorage.", err);
    }

    // Sync in localStorage regardless to stay consistent
    const local = localStorage.getItem("allComplaints");
    if (local) {
      const parsed = JSON.parse(local);
      const updated = parsed.map((c: any) => c.id === reportId ? { ...c, status: newStatus } : c);
      localStorage.setItem("allComplaints", JSON.stringify(updated));
    }

    // Update state
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: newStatus } : r));
  };

  const handleSave = () => {
    setIsEditing(false);
    localStorage.setItem(`areaData_${user.area}`, JSON.stringify(areaData));
  };

  const handleChange = (field: string, value: string | number) => {
    setAreaData({ ...areaData, [field]: value });
  };

  if (!user || !areaData) return <div className="p-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <TopHeader />
      <main className="container py-8 max-w-4xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/70 flex items-center gap-2">
              <MapPin className="h-8 w-8 text-primary" />
              {user.area} Area Status
            </h1>
            <p className="text-muted-foreground mt-1">Manage operations and live tracking for this sub-admin area.</p>
          </div>

          <div>
            {isEditing ? (
              <button onClick={handleSave} className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-medium shadow-sm hover:opacity-90 transition-all">
                <Save className="h-4 w-4" /> Save Changes
              </button>
            ) : (
              <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 bg-primary/10 text-primary px-5 py-2.5 rounded-xl font-medium shadow-sm hover:bg-primary/20 transition-colors">
                <Edit2 className="h-4 w-4" /> Edit Area Metrics
              </button>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Card 1: Compliance & Bins */}
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="surface-1 rounded-2xl p-6 border border-primary/10 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><Activity className="h-5 w-5 text-primary" /> Area Compliance</h2>

            <div className="space-y-6">
              <div>
                <label className="text-sm font-semibold opacity-80 block mb-2">Compliance Score</label>
                {isEditing ? (
                  <input
                    type="number"
                    value={areaData.complianceScore}
                    onChange={(e) => handleChange('complianceScore', parseInt(e.target.value) || 0)}
                    className="w-full bg-white/50 dark:bg-black/20 border border-primary/20 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors"
                  />
                ) : (
                  <div className="text-3xl font-bold text-primary">{areaData.complianceScore}%</div>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold opacity-80 block mb-2">Bin Status</label>
                {isEditing ? (
                  <select
                    value={areaData.binStatus}
                    onChange={(e) => handleChange('binStatus', e.target.value)}
                    className="w-full bg-white/50 dark:bg-black/20 border border-primary/20 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Full">Full</option>
                    <option value="Overflowing">Overflowing</option>
                  </select>
                ) : (
                  <span className={`inline-flex px-4 py-1.5 rounded-full text-sm font-bold ${areaData.binStatus === 'Normal' ? 'bg-green-100 text-green-700' :
                    areaData.binStatus === 'Full' ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                    {areaData.binStatus}
                  </span>
                )}
              </div>
            </div>
          </motion.div>

          {/* Card 2: Vehicle Logistics */}
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="surface-1 rounded-2xl p-6 border border-primary/10 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><Truck className="h-5 w-5 text-blue-500" /> Vehicle Logistics</h2>

            <div className="space-y-6">
              <div>
                <label className="text-sm font-semibold opacity-80 block mb-2">Vehicle Active</label>
                {isEditing ? (
                  <select
                    value={areaData.vehicleActive}
                    onChange={(e) => handleChange('vehicleActive', e.target.value)}
                    className="w-full bg-white/50 dark:bg-black/20 border border-primary/20 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                ) : (
                  <span className={`inline-flex px-4 py-1.5 rounded-full text-sm font-bold ${areaData.vehicleActive === 'Yes' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                    {areaData.vehicleActive}
                  </span>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold opacity-80 block mb-2">Vehicle Status</label>
                {isEditing ? (
                  <select
                    value={areaData.vehicleStatus}
                    onChange={(e) => handleChange('vehicleStatus', e.target.value)}
                    className="w-full bg-white/50 dark:bg-black/20 border border-primary/20 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors"
                  >
                    <option value="On Route">On Route</option>
                    <option value="Idle">Idle</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                ) : (
                  <div className="text-md font-medium text-foreground bg-black/5 dark:bg-white/5 px-4 py-2.5 rounded-lg border border-border">
                    {areaData.vehicleStatus}
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold opacity-80 block mb-2">Live Tracking Data</label>
                <div className="text-sm font-mono bg-primary/5 text-primary px-4 py-2.5 rounded-lg border border-primary/20">
                  📍 {areaData.vehicleTracking}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Card 3: Garbage Waste Status */}
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="surface-1 rounded-2xl p-6 border border-primary/10 shadow-sm relative overflow-hidden md:col-span-2 lg:col-span-1">
            <div className="absolute top-0 left-0 w-1 h-full bg-orange-500" />
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><Trash2 className="h-5 w-5 text-orange-500" /> Garbage Waste Status</h2>

            <div className="space-y-6">
              <div>
                <label className="text-sm font-semibold opacity-80 block mb-2">Waste Collected (Daily)</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={areaData.wasteCollected}
                    onChange={(e) => handleChange('wasteCollected', e.target.value)}
                    className="w-full bg-white/50 dark:bg-black/20 border border-primary/20 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors"
                  />
                ) : (
                  <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">{areaData.wasteCollected}</div>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold opacity-80 block mb-2">Collection Status</label>
                {isEditing ? (
                  <select
                    value={areaData.collectionStatus}
                    onChange={(e) => handleChange('collectionStatus', e.target.value)}
                    className="w-full bg-white/50 dark:bg-black/20 border border-primary/20 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                ) : (
                  <span className={`inline-flex px-4 py-1.5 rounded-full text-sm font-bold ${areaData.collectionStatus === 'Completed' ? 'bg-green-100 text-green-700' :
                    areaData.collectionStatus === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>
                    {areaData.collectionStatus}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Section: Citizen Reports for this Area */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }} 
          animate={{ y: 0, opacity: 1 }} 
          transition={{ delay: 0.3 }}
          className="surface-1 rounded-2xl p-6 border border-primary/10 shadow-sm mt-6"
        >
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">📢 Citizen Reports for {user.area}</h2>
          <div className="space-y-4">
            {reports.map((report) => (
              <div key={report.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/40 dark:bg-black/20 border border-primary/15 rounded-xl gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-foreground">{report.category}</span>
                    <span className="text-xs text-muted-foreground">ID: #{report.id}</span>
                  </div>
                  {report.description && <p className="text-sm text-foreground/85 mt-1 mb-2">{report.description}</p>}
                  {report.image && report.image !== "" && (
                    <div className="mt-2 mb-2">
                      <img src={report.image} alt="Evidence" className="max-w-xs max-h-32 object-cover rounded-lg border border-primary/10 shadow-sm" />
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">Reported: {report.time}</p>
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={report.status}
                    onChange={(e) => handleStatusChange(report.id, e.target.value as any)}
                    className="bg-white/50 dark:bg-black/20 border border-primary/20 rounded-xl px-3 py-2 text-sm outline-none font-medium text-foreground cursor-pointer"
                  >
                    <option value="pending" className="text-foreground bg-background">Pending</option>
                    <option value="in-progress" className="text-foreground bg-background">In Progress</option>
                    <option value="resolved" className="text-foreground bg-background">Resolved</option>
                    <option value="closed" className="text-foreground bg-background">Closed</option>
                  </select>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase ${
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
              <p className="text-sm text-muted-foreground text-center py-6">No citizen reports filed for this area yet.</p>
            )}
          </div>
        </motion.div>
      </main>
      <BottomNav />
    </div>
  );
};

export default AreaDashboard;
