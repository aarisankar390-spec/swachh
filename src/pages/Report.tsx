import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Camera, MapPin, Send, ChevronDown, Check, Download, Building } from "lucide-react";
import { TopHeader } from "@/components/TopHeader";
import { BottomNav } from "@/components/BottomNav";
import { ReportCard } from "@/components/ReportCard";
import exifr from "exifr";
import { formatIndianTime } from "../lib/utils";
import { supabase } from "../lib/supabase";

const categories = [
  "Garbage Dumping",
  "Burning Waste",
  "Overflowing Bins",
  "Waste in Water Bodies",
  "Open Defecation",
  "Other",
];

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

const Report = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [category, setCategory] = useState("");
  const [selectedArea, setSelectedArea] = useState("");
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [location, setLocation] = useState("Auto-detecting location...");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [user, setUser] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const session = localStorage.getItem("userSession");
    if (session) {
      const parsed = JSON.parse(session);
      setUser(parsed);
      if (parsed.role === "citizen" || parsed.role === "sub_admin") {
        setSelectedArea(parsed.area || "");
        setCategory("");
      }
    }
  }, []);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        let query = supabase
          .from("complaints")
          .select(`
            *,
            users (
              name
            )
          `)
          .order("created_at", { ascending: false });

        if (user && user.role === "citizen") {
          query = query.eq("user_id", user.id);
        }

        const { data, error } = await query;
        if (error) throw error;

        setReports(data.map((item: any) => ({
          id: item.id.toString(),
          category: item.title,
          description: item.description,
          image: item.image,
          location: `${item.assigned_area}, CBE ${item.assigned_zone}`,
          time: formatIndianTime(item.created_at),
          status: item.status
        })));
      } catch (e) {
        // Fallback to localStorage
        const local = localStorage.getItem("allComplaints");
        if (local) {
          const parsed = JSON.parse(local);
          if (user && user.role === "citizen") {
            setReports(parsed.filter((r: any) => r.user_id === user.id));
          } else {
            setReports(parsed);
          }
        } else {
          const initial = [
            { id: "4022", category: "Garbage Dumping", location: "Gandhipuram, CBE North", time: formatIndianTime(Date.now() - 2 * 3600 * 1000), status: "in-progress" as const, user_id: 1, area: "Gandhipuram", zone: "North" },
            { id: "4019", category: "Overflowing Bins", location: "Singanallur, CBE South", time: formatIndianTime(Date.now() - 5 * 3600 * 1000), status: "resolved" as const, user_id: 1, area: "Singanallur", zone: "South" },
            { id: "4015", category: "Burning Waste", location: "Peelamedu, CBE East", time: formatIndianTime(Date.now() - 24 * 3600 * 1000), status: "pending" as const, user_id: 1, area: "Peelamedu", zone: "East" },
          ];
          localStorage.setItem("allComplaints", JSON.stringify(initial));
          setReports(initial);
        }
      }
    };
    fetchComplaints();
  }, [user]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Convert image to Base64 data URL for persistence across devices
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedImage(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Fetch live location
    setIsExtracting(true);
    setLocation("Detecting precise location...");
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation(`Lat: ${position.coords.latitude.toFixed(4)}, Lng: ${position.coords.longitude.toFixed(4)}`);
          setIsExtracting(false);
        },
        async (error) => {
          console.log("Geolocation error, falling back to EXIF:", error);
          // Fallback to EXIF if geolocation fails or is denied
          try {
            const output = await exifr.parse(file);
            if (output && output.latitude != null && output.longitude != null) {
              setLocation(`Lat: ${output.latitude.toFixed(4)}, Lng: ${output.longitude.toFixed(4)}`);
            } else {
              setLocation("Location access denied. Please enable GPS.");
            }
          } catch (err) {
            console.error("Error parsing EXIF", err);
            setLocation("Could not determine location.");
          } finally {
            setIsExtracting(false);
          }
        },
        { enableHighAccuracy: true }
      );
    } else {
      setIsExtracting(false);
      setLocation("Geolocation is not supported by this browser.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedArea) {
      alert("Please select the target Area.");
      return;
    }
    setSubmitted(true);
    
    const matchedZone = coimbatoreAreas.find(a => a.name === selectedArea)?.zone || "North";
    const citizenUser = user || { id: 1, name: "Citizen User" };
    const currentTime = new Date().toISOString();

    const newReportData = {
      user_id: citizenUser.id,
      title: category || "Other",
      description: description || "",
      image: uploadedImage || "",
      assigned_zone: matchedZone,
      assigned_area: selectedArea,
      created_at: currentTime
    };

    let newReport: any = null;
    try {
      const { data: saved, error } = await supabase
        .from("complaints")
        .insert([newReportData])
        .select()
        .maybeSingle();

      if (error || !saved) throw error || new Error("Failed to save complaint");
      
      newReport = {
        id: saved.id.toString(),
        category: category || "Other",
        description: description || "",
        image: uploadedImage || "",
        location: `${selectedArea}, CBE ${matchedZone}`,
        time: formatIndianTime(saved.created_at || currentTime),
        status: "pending" as const,
        user_id: citizenUser.id,
        area: selectedArea,
        zone: matchedZone
      };
    } catch (err) {
      console.warn("Backend connection failed. Saving report to localStorage.", err);
      const newReportId = Math.floor(1000 + Math.random() * 9000).toString();
      newReport = {
        id: newReportId,
        category: category || "Other",
        description: description || "",
        image: uploadedImage || "",
        location: `${selectedArea}, CBE ${matchedZone}`,
        time: formatIndianTime(currentTime),
        status: "pending" as const,
        user_id: citizenUser.id,
        area: selectedArea,
        zone: matchedZone,
        created_at: currentTime
      };

      // Also sync to local storage list
      const local = localStorage.getItem("allComplaints");
      const currentList = local ? JSON.parse(local) : [];
      const updatedList = [newReport, ...currentList];
      localStorage.setItem("allComplaints", JSON.stringify(updatedList));
    }

    if (newReport) {
      setReports(prev => [newReport, ...prev]);
    }

    setTimeout(() => setSubmitted(false), 3000);
    if (user?.role === "citizen" || user?.role === "sub_admin") {
      setCategory("");
      setSelectedArea(user.area || "");
    } else {
      setCategory("");
      setSelectedArea("");
    }
    setDescription("");
    setUploadedImage(null);
    setLocation("Auto-detecting location...");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-secondary/20 blur-[120px] pointer-events-none" />

      <TopHeader />
      <main className="container py-6 relative z-10">
        <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-8 text-center pt-4">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary mb-4 shadow-sm border border-primary/10">
            <Send className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/70 mb-2">Report Waste</h1>
          <p className="text-body text-sm max-w-[280px] mx-auto">Help keep our city clean. Snap a photo of illegal dumping and report it instantly.</p>
        </motion.div>

        {/* Report Form */}
        <motion.form 
          initial={{ y: 20, opacity: 0 }} 
          animate={{ y: 0, opacity: 1 }} 
          transition={{ delay: 0.1 }}
          onSubmit={handleSubmit} 
          className="surface-1 rounded-2xl p-6 space-y-6 relative overflow-hidden"
        >
          {/* subtle gradient top border */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/50 via-primary to-secondary/50" />

          {/* Photo Upload */}
          <div>
            <label className="text-sm font-semibold text-foreground block mb-3 opacity-90 flex items-center gap-2">
              <Camera className="h-4 w-4 text-primary" />
              Photo Evidence
            </label>
            <input 
              type="file" 
              accept="image/*"
              capture="environment" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
            />
            <motion.div 
              whileHover={{ scale: 0.99 }}
              whileTap={{ scale: 0.97 }}
              className="border-2 border-dashed border-primary/30 rounded-xl p-2 min-h-[160px] flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-primary/5 hover:border-primary/50 transition-all relative overflow-hidden bg-white/40 dark:bg-black/20"
              onClick={() => fileInputRef.current?.click()}
            >
              {uploadedImage ? (
                <>
                  <img src={uploadedImage} alt="Uploaded evidence" className="absolute inset-0 w-full h-full object-cover opacity-60" />
                  <div className="z-10 bg-background/80 backdrop-blur-sm p-2 rounded-full shadow-sm">
                    <Check className="h-6 w-6 text-primary" />
                  </div>
                  <span className="z-10 text-xs font-medium text-foreground bg-background/80 backdrop-blur-sm px-2 py-1 rounded-md">Photo attached. Tap to change.</span>
                </>
              ) : (
                <>
                  <Camera className="h-8 w-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Tap to capture or upload photo</span>
                </>
              )}
            </motion.div>
          </div>

          {/* Category & Area info banner for Citizens and Sub-Admins */}
          {(user?.role === "citizen" || user?.role === "sub_admin") && (
            <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl flex items-center gap-3">
              <Building className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-semibold text-foreground">Reporting Area: {user.area}</p>
                <p className="text-xs text-muted-foreground">This report will automatically route to the {user.area} Sub-Admin and the {user.zone} Zonal Admin.</p>
              </div>
            </div>
          )}

          {/* Category */}
          <div>
            <label className="text-sm font-semibold text-foreground block mb-3 opacity-90">Type of Waste</label>
            <div className="relative group">
              <select
                value={category}
                required
                onChange={(e) => setCategory(e.target.value)}
                className="w-full appearance-none bg-white/50 dark:bg-black/20 border border-primary/20 hover:border-primary/40 focus:border-primary focus:ring-1 focus:ring-primary/30 rounded-xl px-4 py-3.5 text-sm text-foreground pr-10 outline-none transition-all"
              >
                <option value="">Select category...</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary/60 pointer-events-none group-hover:text-primary transition-colors" />
            </div>
          </div>

          {/* Area Selection */}
          {user?.role !== "citizen" && user?.role !== "sub_admin" && (
            <div>
              <label className="text-sm font-semibold text-foreground block mb-3 opacity-90 flex items-center gap-2">
                <Building className="h-4 w-4 text-primary" />
                Target Area
              </label>
              <div className="relative group">
                <select
                  value={selectedArea}
                  required
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="w-full appearance-none bg-white/50 dark:bg-black/20 border border-primary/20 hover:border-primary/40 focus:border-primary focus:ring-1 focus:ring-primary/30 rounded-xl px-4 py-3.5 text-sm text-foreground pr-10 outline-none transition-all"
                >
                  <option value="">Select area to report to...</option>
                  {coimbatoreAreas
                    .filter((a) => user?.role !== "zone_admin" || a.zone === user.zone)
                    .map((a) => (
                      <option key={a.name} value={a.name}>
                        {a.name} ({a.zone} Zone)
                      </option>
                    ))}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary/60 pointer-events-none group-hover:text-primary transition-colors" />
              </div>
            </div>
          )}

          {/* Location */}
          <div>
            <label className="text-sm font-semibold text-foreground block mb-3 opacity-90">Exact Location</label>
            <div className="flex items-center gap-3 px-4 py-3.5 border border-primary/10 rounded-xl bg-primary/5 text-primary-foreground shadow-sm">
              <div className={`p-2 rounded-full bg-white/80 dark:bg-black/50 shadow-sm ${isExtracting ? 'animate-pulse' : ''}`}>
                <MapPin className="h-4 w-4 text-primary" />
              </div>
              <span className="text-sm font-medium text-foreground/80 break-all">{location}</span>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-semibold text-foreground block mb-3 opacity-90">Additional Details (Optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide any helpful context..."
              rows={3}
              className="w-full bg-white/50 dark:bg-black/20 border border-primary/20 hover:border-primary/40 focus:border-primary focus:ring-1 focus:ring-primary/30 rounded-xl px-4 py-3.5 text-sm text-foreground resize-none outline-none transition-all placeholder:text-muted-foreground/60"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full relative overflow-hidden flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground py-4 rounded-xl font-bold shadow-[0_8px_20px_-8px_rgba(34,197,94,0.5)] press-in transition-all group"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
            <Send className="h-5 w-5 relative z-10 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
            <span className="relative z-10">Submit Report Securely</span>
          </button>

          {submitted && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-3 rounded-md bg-primary/10 border border-primary/20 text-sm text-primary font-medium text-center"
            >
              ✓ Report #4023 Submitted. Green Champion notified.
            </motion.div>
          )}
        </motion.form>

        {/* Past Reports */}
        <h2 className="text-lg text-display mt-8 mb-4">Your Reports</h2>
        <div className="space-y-3">
          {reports.map((r) => (
            <ReportCard key={r.id} {...r} />
          ))}
        </div>
      </main>
      <BottomNav />
    </div>
  );
};

export default Report;
