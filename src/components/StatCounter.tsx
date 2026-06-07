import { motion } from "framer-motion";
import { type LucideIcon } from "lucide-react";

interface StatCounterProps {
  icon: LucideIcon;
  value: string;
  label: string;
  delay?: number;
}

export function StatCounter({ icon: Icon, value, label, delay = 0 }: StatCounterProps) {
  return (
    <motion.div
      initial={{ y: 10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay, duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="surface-1 rounded-lg p-6 text-center"
    >
      <div className="inline-flex items-center justify-center h-10 w-10 rounded-lg bg-primary/10 mb-3">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div className="text-2xl font-semibold text-display font-mono">{value}</div>
      <div className="text-body text-sm mt-1">{label}</div>
    </motion.div>
  );
}
