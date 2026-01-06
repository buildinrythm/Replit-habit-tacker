import { useHabits, useLogs, useToggleHabitLog } from "@/hooks/use-habits";
import { PageLayout } from "@/components/Navigation";
import { HabitCard } from "@/components/HabitCard";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { CreateHabitDialog } from "@/components/CreateHabitDialog";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle } from "lucide-react";

export default function Dashboard() {
  const today = new Date();
  const dateStr = format(today, 'yyyy-MM-dd');
  const dayName = format(today, 'EEEE');
  const fullDate = format(today, 'MMMM do, yyyy');

  const { data: habits, isLoading: loadingHabits } = useHabits();
  const { data: logs, isLoading: loadingLogs } = useLogs(today, today);
  const { mutate: toggleStatus, isPending: toggling } = useToggleHabitLog();

  // Filter habits for today based on frequency settings
  const todaysHabits = habits?.filter(habit => {
    if (habit.archived) return false;
    if (habit.frequency === 'daily') return true;
    const currentDayIndex = today.getDay(); // 0 = Sunday
    return habit.days?.includes(currentDayIndex);
  });

  const getStatus = (habitId: number) => {
    const log = logs?.find(l => l.habitId === habitId && l.date === dateStr);
    return (log?.status as 'completed' | 'skipped' | 'empty') || 'empty';
  };

  const handleStatusChange = (habitId: number, newStatus: 'completed' | 'skipped' | 'empty') => {
    toggleStatus({ habitId, date: dateStr, status: newStatus });
  };

  // Stats for the header
  const totalToday = todaysHabits?.length || 0;
  const completedToday = todaysHabits?.filter(h => getStatus(h.id) === 'completed').length || 0;
  const progress = totalToday > 0 ? (completedToday / totalToday) * 100 : 0;

  return (
    <PageLayout 
      title={`Good Morning`} 
      subtitle={`It's ${dayName}, ${fullDate}`}
    >
      {/* Progress Overview */}
      <section className="mb-10">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Today's Focus</h2>
            <p className="text-muted-foreground">{completedToday} of {totalToday} completed</p>
          </div>
          {totalToday > 0 && (
            <div className="text-right">
              <span className="text-3xl font-bold font-display text-primary">{Math.round(progress)}%</span>
            </div>
          )}
        </div>
        
        {/* Progress Bar */}
        <div className="h-4 bg-secondary rounded-full overflow-hidden w-full relative">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="absolute top-0 left-0 h-full bg-primary rounded-full"
          />
        </div>
      </section>

      {/* Habits List */}
      <section className="space-y-4">
        {loadingHabits || loadingLogs ? (
          // Loading Skeletons
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-card rounded-2xl border p-6 space-y-3">
              <div className="flex justify-between">
                <Skeleton className="h-6 w-1/3 rounded-lg" />
                <Skeleton className="h-10 w-10 rounded-full" />
              </div>
              <Skeleton className="h-4 w-1/4 rounded-lg" />
            </div>
          ))
        ) : todaysHabits && todaysHabits.length > 0 ? (
          <AnimatePresence>
            <div className="grid gap-4">
              {todaysHabits.map((habit, i) => (
                <motion.div
                  key={habit.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <HabitCard
                    habit={habit}
                    status={getStatus(habit.id)}
                    onStatusChange={(status) => handleStatusChange(habit.id, status)}
                    isPending={toggling}
                  />
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        ) : (
          // Empty State
          <div className="text-center py-16 bg-secondary/30 rounded-3xl border border-dashed border-border/60">
            <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mx-auto mb-4 text-muted-foreground shadow-sm">
              <AlertCircle className="w-8 h-8 opacity-50" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No habits for today</h3>
            <p className="text-muted-foreground max-w-sm mx-auto mb-8">
              You don't have any habits scheduled for {dayName}. Take a break or add a new daily habit.
            </p>
            <CreateHabitDialog />
          </div>
        )}

        {/* Create Button (Floating on Mobile, Inline on Desktop if habits exist) */}
        {todaysHabits && todaysHabits.length > 0 && (
          <div className="mt-8 flex justify-center md:justify-start">
             <CreateHabitDialog />
          </div>
        )}
      </section>
    </PageLayout>
  );
}
