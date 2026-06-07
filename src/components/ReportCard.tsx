import { MapPin, Clock, AlertTriangle, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import jsPDF from "jspdf";

interface ReportCardProps {
  id: string;
  category: string;
  location: string;
  time: string;
  status: "pending" | "in-progress" | "resolved" | "closed";
  description?: string;
  image?: string;
}

const statusStyles = {
  pending: "bg-warning/20 text-warning-foreground border-warning/30 shadow-[0_2px_10px_-4px_rgba(234,179,8,0.3)]",
  "in-progress": "bg-secondary/20 text-secondary-foreground border-secondary/30 shadow-[0_2px_10px_-4px_rgba(59,130,246,0.3)]",
  resolved: "bg-brand-success/20 text-brand-success font-semibold border-brand-success/30 shadow-[0_2px_10px_-4px_rgba(34,197,94,0.3)]",
  closed: "bg-muted text-muted-foreground border-muted shadow-sm",
};

export function ReportCard({ id, category, location, time, status, description, image }: ReportCardProps) {
  const handleDownload = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("Swachh Report", 20, 20);

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Report ID: #${id}`, 20, 40);
    doc.text(`Category: ${category}`, 20, 50);
    doc.text(`Location: ${location}`, 20, 60);
    doc.text(`Time Reported: ${time}`, 20, 70);
    doc.text(`Status: ${status.toUpperCase()}`, 20, 80);

    doc.save(`Report_${id}.pdf`);
  };

  return (
    <div className="surface-1 rounded-2xl p-5 group relative transition-all duration-300 hover:shadow-lg">
      <div className="absolute top-5 right-5 md:right-5 md:opacity-0 group-hover:opacity-100 transition-opacity">
        <button 
          onClick={handleDownload}
          className="p-2 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 hover:scale-105 transition-all shadow-sm"
          title="Download Report (PDF)"
        >
          <Download className="h-4 w-4" />
        </button>
      </div>
      <div className="flex items-start justify-between pr-12">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-warning/10 rounded-xl mt-0.5">
            <AlertTriangle className="h-4 w-4 text-warning" />
          </div>
          <div>
            <span className="text-base font-semibold text-foreground/90">{category}</span>
          </div>
        </div>
        <Badge variant="outline" className={`capitalize rounded-full px-3 py-1 ${statusStyles[status]}`}>
          {status}
        </Badge>
      </div>
      <div className="mt-4 space-y-2 pl-[44px]">
        <div className="flex items-center gap-2 text-sm text-foreground/70">
          <MapPin className="h-3.5 w-3.5 text-primary/60" />
          {location}
        </div>
        <div className="flex items-center gap-2 text-sm text-foreground/70">
          <Clock className="h-3.5 w-3.5 text-primary/60" />
          {time}
        </div>
      </div>
      {description && (
        <div className="mt-2.5 pl-[44px]">
          <p className="text-sm text-foreground/80 leading-relaxed">{description}</p>
        </div>
      )}
      {image && image !== "" && (
        <div className="mt-3 pl-[44px]">
          <img 
            src={image} 
            alt="Waste evidence" 
            className="w-full max-h-[220px] object-cover rounded-xl border border-primary/10 shadow-sm hover:opacity-95 transition-opacity" 
          />
        </div>
      )}
      <div className="mt-3 pl-[44px]">
        <p className="text-xs font-mono text-muted-foreground bg-black/5 dark:bg-white/5 inline-block px-2 py-0.5 rounded-md">ID: {id}</p>
      </div>
    </div>
  );
}
