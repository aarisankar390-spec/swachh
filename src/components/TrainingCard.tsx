import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, CheckCircle2, Clock, ChevronRight, ChevronDown } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface TrainingCardProps {
  title: string;
  description: string;
  progress: number;
  duration: string;
  completed: boolean;
  index: number;
  content?: string;
  videoUrl?: string;
}

export function TrainingCard({ title, description, progress, duration, completed, index, content, videoUrl }: TrainingCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      initial={{ y: 10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="surface-1 rounded-lg p-4 hover:shadow-[0_1px_3px_rgba(0,0,0,0.1)] transition-shadow cursor-pointer press-in"
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="flex items-start gap-3">
        <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${completed ? "bg-primary/10" : "bg-secondary/10"}`}>
          {completed ? (
            <CheckCircle2 className="h-5 w-5 text-primary" />
          ) : (
            <BookOpen className="h-5 w-5 text-secondary" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-foreground truncate">{title}</h4>
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{description}</p>
          <div className="flex items-center gap-3 mt-2">
            <Progress value={progress} className="h-1.5 flex-1" />
            <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
              <Clock className="h-3 w-3" />
              {duration}
            </div>
          </div>
        </div>
      </div>
      
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-4 mt-4 border-t border-border">
              {videoUrl && (
                <div className="mb-4 aspect-video rounded-lg overflow-hidden bg-muted">
                  <iframe 
                    width="100%" 
                    height="100%" 
                    src={videoUrl} 
                    title={title} 
                    frameBorder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowFullScreen
                  ></iframe>
                </div>
              )}
              {content && (
                <div className="text-sm text-foreground/80 leading-relaxed space-y-2 whitespace-pre-wrap">
                  <p>{content}</p>
                </div>
              )}
              
              {!completed && (
                <button className="mt-4 w-full py-2 bg-primary/10 hover:bg-primary/20 text-primary font-semibold rounded-lg transition-colors text-sm">
                  Mark as Completed
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
