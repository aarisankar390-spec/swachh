import { motion } from "framer-motion";

interface ComplianceScoreProps {
  score: number;
}

export function ComplianceScore({ score }: ComplianceScoreProps) {
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? "text-primary" : score >= 50 ? "text-warning" : "text-destructive";

  return (
    <div className="surface-1 rounded-lg p-6 flex flex-col items-center">
      <h3 className="text-sm font-medium text-muted-foreground mb-4">Compliance Score</h3>
      <div className="relative h-32 w-32">
        <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted/50" />
          <motion.circle
            cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="8"
            className={color}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl font-semibold text-display font-mono">{score}</span>
        </div>
      </div>
      <p className="text-body text-sm mt-3">
        {score >= 80 ? "Excellent! Keep it up." : score >= 50 ? "Good progress. Improve segregation." : "Needs attention."}
      </p>
    </div>
  );
}
