import { motion } from "framer-motion";
import { Check, X, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { type Habit } from "@shared/schema";
import { Button } from "@/components/ui/button";

interface HabitCardProps {
  habit: Habit;
  status: 'completed' | 'skipped' | 'empty';
  onStatusChange: (status: 'completed' | 'skipped' | 'empty') => void;
  isPending?: boolean;
}

export function HabitCard({ habit, status, onStatusChange, isPending }: HabitCardProps) {
  // Logic to determine visual state
  const isCompleted = status === 'completed';
  const isSkipped = status === 'skipped';
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        "relative overflow-hidden group rounded-2xl border p-5 md:p-6 transition-all duration-300",
        isCompleted 
          ? "bg-primary/5 border-primary/20 shadow-sm" 
          : isSkipped
            ? "bg-muted/50 border-transparent opacity-75"
            : "bg-white border-border/50 shadow-sm hover:shadow-md hover:border-border"
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className={cn(
            "text-lg md:text-xl font-bold font-display truncate transition-colors",
            isCompleted ? "text-primary" : "text-foreground",
            isSkipped && "text-muted-foreground line-through decoration-2 decoration-muted-foreground/30"
          )}>
            {habit.name}
          </h3>
          <p className="text-sm text-muted-foreground mt-1 font-medium">
            {habit.frequency === 'daily' ? 'Daily' : 'Specific days'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Action Buttons - Visible on Hover/Mobile or based on state */}
          <div className="flex items-center gap-2">
             {status !== 'empty' && (
              <Button
                size="icon"
                variant="ghost"
                className="h-10 w-10 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary/80"
                onClick={() => onStatusChange('empty')}
                disabled={isPending}
                title="Reset"
              >
                <RotateCcw className="w-5 h-5" />
              </Button>
            )}

            {status !== 'skipped' && !isCompleted && (
              <Button
                size="icon"
                variant="ghost"
                className="h-12 w-12 rounded-full border-2 border-transparent hover:border-muted-foreground/20 hover:bg-muted/50 text-muted-foreground transition-all"
                onClick={() => onStatusChange('skipped')}
                disabled={isPending}
                title="Skip today"
              >
                <X className="w-6 h-6" />
              </Button>
            )}

            {status !== 'completed' && !isSkipped && (
              <Button
                size="icon"
                className="h-12 w-12 rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground hover:shadow-lg hover:shadow-primary/30 transition-all duration-300"
                onClick={() => onStatusChange('completed')}
                disabled={isPending}
                title="Complete"
              >
                <Check className="w-6 h-6 stroke-[3]" />
              </Button>
            )}
            
            {/* Visual Indicator of Completion */}
            {isCompleted && (
              <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/30 animate-in zoom-in duration-300">
                <Check className="w-6 h-6 stroke-[3]" />
              </div>
            )}
            
            {isSkipped && (
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground animate-in zoom-in duration-300">
                <X className="w-6 h-6" />
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Subtle progress/background bar for completed items */}
      {isCompleted && (
        <motion.div 
          layoutId={`progress-${habit.id}`}
          className="absolute bottom-0 left-0 right-0 h-1 bg-primary/20" 
        />
      )}
    </motion.div>
  );
}
