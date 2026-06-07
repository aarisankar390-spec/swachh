import { motion } from "framer-motion";
import { User, Award, Shield, ChevronRight, LogOut } from "lucide-react";
import { TopHeader } from "@/components/TopHeader";
import { BottomNav } from "@/components/BottomNav";

const profileItems = [
  { label: "Green Points", value: "1,250", icon: Award },
  { label: "Compliance Score", value: "78/100", icon: Shield },
  { label: "Reports Filed", value: "12", icon: ChevronRight },
  { label: "Training Progress", value: "43%", icon: ChevronRight },
];

const Profile = () => {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <TopHeader />
      <main className="container py-6">
        <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          {/* Avatar */}
          <div className="surface-1 rounded-lg p-6 flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-lg text-display">Aarav Sharma</h1>
              <p className="text-body text-sm">Citizen · Sector 14, Gurugram</p>
              <span className="inline-flex items-center gap-1 mt-1 text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                <Award className="h-3 w-3" /> Certified
              </span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 mt-4">
            {profileItems.map((item) => (
              <div key={item.label} className="surface-1 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-1">
                  <item.icon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                </div>
                <span className="text-lg font-semibold font-mono text-foreground">{item.value}</span>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="surface-1 rounded-lg mt-4 divide-y divide-border">
            {["Edit Profile", "Notification Settings", "Language", "Help & Support"].map((item) => (
              <button key={item} className="w-full flex items-center justify-between px-4 py-3 text-sm text-foreground hover:bg-muted transition-colors press-in">
                {item}
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            ))}
          </div>

          <button className="w-full mt-4 flex items-center justify-center gap-2 py-3 rounded-md border border-destructive/20 text-destructive text-sm font-medium hover:bg-destructive/5 transition-colors press-in">
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </motion.div>
      </main>
      <BottomNav />
    </div>
  );
};

export default Profile;
