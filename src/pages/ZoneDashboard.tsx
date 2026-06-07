import { useState, useEffect } from "react";
import { TopHeader } from "@/components/TopHeader";
import { BottomNav } from "@/components/BottomNav";
import { motion } from "framer-motion";
import { Edit2, Save, Trash2 } from "lucide-react";
import { formatIndianTime } from "@/lib/utils";

const initialZoneData: Record<string, any[]> = {
  North: [
    { id: 1, area: "Gandhipuram", binStatus: "Normal", compliance: 82, vehicleActive: "Yes", vehicleStatus: "On Route", wasteCollected: "450 kg", collectionStatus: "In Progress" },
    { id: 2, area: "RS Puram", binStatus: "Full", compliance: 78, vehicleActive: "Yes", vehicleStatus: "Idle", wasteCollected: "1200 kg", collectionStatus: "Pending" },
    { id: 3, area: "Saibaba Colony", binStatus: "Normal", compliance: 88, vehicleActive: "No", vehicleStatus: "Maintenance", wasteCollected: "800 kg", collectionStatus: "Completed" },
    { id: 4, area: "Tatabad", binStatus: "Normal", compliance: 90, vehicleActive: "Yes", vehicleStatus: "On Route", wasteCollected: "300 kg", collectionStatus: "In Progress" },
    { id: 5, area: "Selvapuram", binStatus: "Overflowing", compliance: 65, vehicleActive: "Yes", vehicleStatus: "Idle", wasteCollected: "150 kg", collectionStatus: "Pending" },
  ],
  South: [
    { id: 6, area: "Singanallur", binStatus: "Overflowing", compliance: 72, vehicleActive: "No", vehicleStatus: "Maintenance", wasteCollected: "900 kg", collectionStatus: "Pending" },
    { id: 7, area: "Ramanathapuram", binStatus: "Normal", compliance: 85, vehicleActive: "Yes", vehicleStatus: "On Route", wasteCollected: "500 kg", collectionStatus: "In Progress" },
    { id: 8, area: "Podanur", binStatus: "Full", compliance: 70, vehicleActive: "Yes", vehicleStatus: "Idle", wasteCollected: "200 kg", collectionStatus: "Pending" },
    { id: 9, area: "Sundarapuram", binStatus: "Normal", compliance: 80, vehicleActive: "Yes", vehicleStatus: "On Route", wasteCollected: "400 kg", collectionStatus: "Completed" },
  ],
  East: [
    { id: 10, area: "Peelamedu", binStatus: "Normal", compliance: 85, vehicleActive: "Yes", vehicleStatus: "On Route", wasteCollected: "700 kg", collectionStatus: "In Progress" },
    { id: 11, area: "Kalapatti", binStatus: "Normal", compliance: 92, vehicleActive: "Yes", vehicleStatus: "On Route", wasteCollected: "1100 kg", collectionStatus: "Completed" },
    { id: 12, area: "Chinniyampalayam", binStatus: "Full", compliance: 75, vehicleActive: "No", vehicleStatus: "Maintenance", wasteCollected: "250 kg", collectionStatus: "Pending" },
  ],
  West: [
    { id: 13, area: "Kuniamuthur", binStatus: "Overflowing", compliance: 68, vehicleActive: "Yes", vehicleStatus: "Idle", wasteCollected: "600 kg", collectionStatus: "Pending" },
    { id: 14, area: "Madukkarai", binStatus: "Normal", compliance: 89, vehicleActive: "Yes", vehicleStatus: "On Route", wasteCollected: "850 kg", collectionStatus: "Completed" },
    { id: 15, area: "Kovaipudur", binStatus: "Normal", compliance: 95, vehicleActive: "Yes", vehicleStatus: "On Route", wasteCollected: "300 kg", collectionStatus: "In Progress" },
  ]
};

const ZoneDashboard = () => {
  const [user, setUser] = useState<any>(null);
  const [areas, setAreas] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [reports, setReports] = useState<any[]>([]);

  const fetchReports = async (currentUser: any) => {
    const zone = currentUser.zone || "North";
    try {
      const response = await fetch(`http://${window.location.hostname}:5000/api/complaints?zone=${zone}`);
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
        const parsed = JSON.parse(local);
        // Filter by the zone admin's zone
        setReports(parsed.filter((c: any) => c.zone?.toLowerCase() === zone.toLowerCase()));
      }
    }
  };

  useEffect(() => {
    const session = localStorage.getItem("userSession");
    if (session) {
      const u = JSON.parse(session);
      setUser(u);
      
      // Load saved state or default
      const savedData = localStorage.getItem(`zoneData_${u.zone}`);
      if (savedData) {
        const parsed = JSON.parse(savedData);
        const defaultData = initialZoneData[u.zone] || [];
        
        // Merge to ensure vehicleActive and vehicleStatus exist on old saved data
        const merged = parsed.map((item: any) => {
          const defaults = defaultData.find((d: any) => d.id === item.id) || {};
          return {
            vehicleActive: "Yes",
            vehicleStatus: "On Route",
            wasteCollected: "0 kg",
            collectionStatus: "Pending",
            ...defaults,
            ...item
          };
        });
        setAreas(merged);
      } else {
        setAreas(initialZoneData[u.zone] || []);
      }
      fetchReports(u);
    }
  }, []);

  const handleSave = (id: number) => {
    setEditingId(null);
    localStorage.setItem(`zoneData_${user.zone}`, JSON.stringify(areas));
  };

  const updateArea = (id: number, field: string, value: string | number) => {
    setAreas(areas.map(a => a.id === id ? { ...a, [field]: value } : a));
  };

  if (!user) return <div className="p-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <TopHeader />
      <main className="container py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/70">
              {user.zone} Zone Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">Manage compliance and bin status for all areas in {user.zone}.</p>
          </div>
        </div>

        <div className="grid gap-4">
          {areas.map((area) => (
            <motion.div 
              key={area.id}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="surface-1 p-5 rounded-2xl border border-primary/10 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
            >
              <div className="flex-1">
                <h3 className="text-xl font-bold text-foreground">{area.area}</h3>
                
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 mt-4 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold opacity-80">Bin Status:</span>
                    {editingId === area.id ? (
                      <select 
                        value={area.binStatus} 
                        onChange={(e) => updateArea(area.id, 'binStatus', e.target.value)}
                        className="bg-white/50 dark:bg-black/20 border border-primary/20 rounded-md px-2 py-1 text-sm outline-none"
                      >
                        <option value="Normal">Normal</option>
                        <option value="Full">Full</option>
                        <option value="Overflowing">Overflowing</option>
                      </select>
                    ) : (
                      <span className={`text-sm px-2 py-1 rounded-full font-medium ${
                        area.binStatus === 'Normal' ? 'bg-green-100 text-green-700' : 
                        area.binStatus === 'Full' ? 'bg-orange-100 text-orange-700' : 
                        'bg-red-100 text-red-700'
                      }`}>
                        {area.binStatus}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold opacity-80">Compliance Score:</span>
                    {editingId === area.id ? (
                      <input 
                        type="number" 
                        value={area.compliance} 
                        onChange={(e) => updateArea(area.id, 'compliance', parseInt(e.target.value) || 0)}
                        className="w-20 bg-white/50 dark:bg-black/20 border border-primary/20 rounded-md px-2 py-1 text-sm outline-none"
                      />
                    ) : (
                      <span className="text-sm font-bold text-primary">{area.compliance}%</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold opacity-80">Vehicle Active:</span>
                    {editingId === area.id ? (
                      <select 
                        value={area.vehicleActive} 
                        onChange={(e) => updateArea(area.id, 'vehicleActive', e.target.value)}
                        className="bg-white/50 dark:bg-black/20 border border-primary/20 rounded-md px-2 py-1 text-sm outline-none"
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    ) : (
                      <span className={`text-sm px-2 py-1 rounded-full font-medium ${
                        area.vehicleActive === 'Yes' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {area.vehicleActive}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold opacity-80">Waste Collected:</span>
                    {editingId === area.id ? (
                      <input 
                        type="text" 
                        value={area.wasteCollected} 
                        onChange={(e) => updateArea(area.id, 'wasteCollected', e.target.value)}
                        className="w-24 bg-white/50 dark:bg-black/20 border border-primary/20 rounded-md px-2 py-1 text-sm outline-none"
                      />
                    ) : (
                      <span className="text-sm font-medium border px-2 py-1 rounded-md">
                        {area.wasteCollected}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold opacity-80">Collection Status:</span>
                    {editingId === area.id ? (
                      <select 
                        value={area.collectionStatus} 
                        onChange={(e) => updateArea(area.id, 'collectionStatus', e.target.value)}
                        className="bg-white/50 dark:bg-black/20 border border-primary/20 rounded-md px-2 py-1 text-sm outline-none"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    ) : (
                      <span className={`text-sm px-2 py-1 rounded-full font-medium ${
                        area.collectionStatus === 'Completed' ? 'bg-green-100 text-green-700' : 
                        area.collectionStatus === 'In Progress' ? 'bg-blue-100 text-blue-700' : 
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {area.collectionStatus}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {editingId === area.id ? (
                  <button onClick={() => handleSave(area.id)} className="flex items-center gap-1 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">
                    <Save className="h-4 w-4" /> Save
                  </button>
                ) : (
                  <button onClick={() => setEditingId(area.id)} className="flex items-center gap-1 bg-primary/10 text-primary px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/20 transition-colors">
                    <Edit2 className="h-4 w-4" /> Edit Status
                  </button>
                )}
              </div>
            </motion.div>
          ))}

          {areas.length === 0 && (
            <div className="text-center p-12 surface-1 rounded-2xl border border-dashed border-primary/20">
              <p className="text-muted-foreground">No areas assigned to this zone yet.</p>
            </div>
          )}
        </div>

        {/* Section: Citizen Reports in this Zone */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }} 
          animate={{ y: 0, opacity: 1 }} 
          transition={{ delay: 0.2 }}
          className="surface-1 rounded-2xl p-6 border border-primary/10 shadow-sm mt-8"
        >
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">📢 Citizen Reports in {user.zone} Zone</h2>
          <div className="space-y-4">
            {reports.map((report) => (
              <div key={report.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/40 dark:bg-black/20 border border-primary/15 rounded-xl gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-foreground">{report.category}</span>
                    <span className="text-xs text-muted-foreground">ID: #{report.id}</span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
                    <span>Area: <strong className="text-primary">{report.area}</strong></span>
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
              <p className="text-sm text-muted-foreground text-center py-6">No citizen reports filed for this zone yet.</p>
            )}
          </div>
        </motion.div>
      </main>
      <BottomNav />
    </div>
  );
};

export default ZoneDashboard;
