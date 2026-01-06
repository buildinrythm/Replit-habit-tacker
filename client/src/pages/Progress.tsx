import { useHabits, useLogs } from "@/hooks/use-habits";
import { PageLayout } from "@/components/Navigation";
import { startOfMonth, endOfMonth, eachDayOfInterval, format, isSameDay, subMonths, addMonths } from "date-fns";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Trophy, Flame, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export default function Progress() {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  const { data: habits } = useHabits();
  const { data: logs } = useLogs(monthStart, monthEnd);

  const activeHabits = habits?.filter(h => !h.archived) || [];

  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));

  // Calculate Overall Consistency
  const calculateConsistency = () => {
    if (!logs || !habits || habits.length === 0) return 0;
    // This is a simplified metric: completed / total possible days for active habits
    // Ideally we should calculate based on creation date, etc.
    const totalLogs = logs.length; // Only fetching this month's logs
    const completed = logs.filter(l => l.status === 'completed').length;
    // Total opportunities is rough here, assuming everyday active for MVP
    const opportunities = activeHabits.length * daysInMonth.length; 
    return Math.round((completed / Math.max(opportunities, 1)) * 100);
  };
  
  const consistency = calculateConsistency();

  return (
    <PageLayout 
      title="Progress" 
      subtitle="Visualize your journey and consistency."
    >
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-primary/5 border border-primary/20 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-primary/20 rounded-xl text-primary">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold font-display">{consistency}%</div>
            <div className="text-sm text-muted-foreground">Monthly Consistency</div>
          </div>
        </div>

        <div className="bg-orange-50 dark:bg-orange-950/30 border border-orange-100 dark:border-orange-900/40 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-orange-100 dark:bg-orange-900/50 rounded-xl text-orange-600 dark:text-orange-400">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold font-display text-orange-900 dark:text-orange-100">{activeHabits.length}</div>
            <div className="text-sm text-muted-foreground">Active Habits</div>
          </div>
        </div>

        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 p-6 rounded-2xl flex items-center gap-4">
           <div className="p-3 bg-blue-100 dark:bg-blue-900/50 rounded-xl text-blue-600 dark:text-blue-400">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold font-display text-blue-900 dark:text-blue-100">
              {logs?.filter(l => l.status === 'completed').length || 0}
            </div>
            <div className="text-sm text-muted-foreground">Total Completions</div>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <section className="bg-card rounded-3xl border shadow-sm overflow-hidden">
        <div className="p-6 flex items-center justify-between border-b bg-secondary/20">
          <h2 className="text-xl font-bold font-display">{format(currentDate, 'MMMM yyyy')}</h2>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={prevMonth} className="h-8 w-8 rounded-full">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={nextMonth} className="h-8 w-8 rounded-full">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr>
                <th className="p-4 text-left font-medium text-muted-foreground w-48 sticky left-0 bg-background z-10 shadow-[4px_0_24px_-10px_rgba(0,0,0,0.1)]">Habit</th>
                {daysInMonth.map(day => (
                  <th key={day.toISOString()} className="p-2 min-w-[40px] text-center font-normal text-xs text-muted-foreground">
                    <div className={cn("mb-1", isSameDay(day, new Date()) && "text-primary font-bold")}>{format(day, 'EEE')[0]}</div>
                    <div className={cn("w-6 h-6 mx-auto flex items-center justify-center rounded-full", isSameDay(day, new Date()) && "bg-primary text-primary-foreground")}>
                      {format(day, 'd')}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeHabits.map((habit) => (
                <tr key={habit.id} className="border-t hover:bg-secondary/10 transition-colors">
                  <td className="p-4 font-medium text-sm sticky left-0 bg-background z-10 shadow-[4px_0_24px_-10px_rgba(0,0,0,0.1)] border-r truncate">
                    {habit.name}
                  </td>
                  {daysInMonth.map(day => {
                    const dateStr = format(day, 'yyyy-MM-dd');
                    const log = logs?.find(l => l.habitId === habit.id && l.date === dateStr);
                    const status = log?.status || 'empty';
                    const isToday = isSameDay(day, new Date());
                    
                    return (
                      <td key={dateStr} className="p-2 text-center">
                        <Tooltip>
                          <TooltipTrigger>
                            <div className={cn(
                              "w-3 h-3 md:w-4 md:h-4 rounded-sm mx-auto transition-all duration-200",
                              status === 'completed' && "bg-primary shadow-sm shadow-primary/30",
                              status === 'skipped' && "bg-muted-foreground/30",
                              status === 'empty' && "bg-secondary/50",
                              isToday && status === 'empty' && "ring-2 ring-primary/20"
                            )} />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="capitalize">{status === 'empty' ? 'Pending' : status}</p>
                          </TooltipContent>
                        </Tooltip>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {activeHabits.length === 0 && (
          <div className="p-12 text-center text-muted-foreground">
            No active habits to display.
          </div>
        )}
      </section>
    </PageLayout>
  );
}
