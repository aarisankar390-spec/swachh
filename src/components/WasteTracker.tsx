import { Check, Truck, MapPin, Clock } from "lucide-react";

const steps = [
  { label: "Dispatched", time: "6:30 AM", icon: Check, done: true },
  { label: "In Transit", time: "7:15 AM", icon: Truck, done: true },
  { label: "Arriving", time: "~2 mins", icon: MapPin, done: false, active: true },
  { label: "Collected", time: "--", icon: Clock, done: false },
];

export function WasteTracker() {
  return (
    <div className="surface-1 rounded-lg p-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-4">Next Collection</h3>
      <div className="space-y-0">
        {steps.map((step, i) => (
          <div key={step.label} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center text-sm ${
                  step.done
                    ? "bg-primary text-primary-foreground"
                    : step.active
                    ? "bg-primary/20 text-primary border-2 border-primary"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <step.icon className="h-4 w-4" />
              </div>
              {i < steps.length - 1 && (
                <div className={`w-0.5 h-8 ${step.done ? "bg-primary" : "bg-border"}`} />
              )}
            </div>
            <div className="pt-1">
              <p className={`text-sm font-medium ${step.active ? "text-primary" : step.done ? "text-foreground" : "text-muted-foreground"}`}>
                {step.label}
              </p>
              <p className="text-xs text-muted-foreground font-mono">{step.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
