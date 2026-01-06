import { useHabits, useDeleteHabit, useUpdateHabit } from "@/hooks/use-habits";
import { PageLayout } from "@/components/Navigation";
import { CreateHabitDialog } from "@/components/CreateHabitDialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2, Archive, Edit, Calendar } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";

export default function HabitsList() {
  const { data: habits, isLoading } = useHabits();
  const { mutate: deleteHabit } = useDeleteHabit();
  const { mutate: updateHabit } = useUpdateHabit();

  const activeHabits = habits?.filter(h => !h.archived) || [];
  const archivedHabits = habits?.filter(h => h.archived) || [];

  return (
    <PageLayout 
      title="All Habits" 
      subtitle="Manage your routines and rituals."
    >
      <div className="flex justify-end mb-6">
        <CreateHabitDialog />
      </div>

      <div className="space-y-8">
        <section>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            Active Habits 
            <Badge variant="secondary" className="rounded-full px-2">{activeHabits.length}</Badge>
          </h2>
          
          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
            </div>
          ) : activeHabits.length === 0 ? (
            <div className="text-center py-12 bg-secondary/30 rounded-2xl border border-dashed">
              <p className="text-muted-foreground">No active habits. Create one to get started!</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {activeHabits.map(habit => (
                <div key={habit.id} className="group relative bg-card border rounded-2xl p-6 hover:shadow-lg transition-all duration-300 flex flex-col justify-between h-full">
                  <div>
                    <h3 className="text-xl font-bold font-display text-foreground">{habit.name}</h3>
                    <div className="mt-2 flex items-center text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 mr-2" />
                      {habit.frequency === 'daily' ? 'Daily' : 'Selected days'}
                    </div>
                  </div>
                  
                  <div className="mt-6 flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      variant="ghost" 
                      size="icon"
                      title="Archive"
                      onClick={() => updateHabit({ id: habit.id, archived: true })}
                      className="hover:bg-secondary text-muted-foreground hover:text-foreground"
                    >
                      <Archive className="w-4 h-4" />
                    </Button>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                         <Button 
                          variant="ghost" 
                          size="icon"
                          className="hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete habit?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete "{habit.name}" and all associated logs. 
                            Consider archiving it instead to keep your history.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => deleteHabit(habit.id)}
                            className="bg-destructive hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {archivedHabits.length > 0 && (
          <section className="pt-8 border-t">
            <h2 className="text-lg font-semibold mb-4 text-muted-foreground">Archived</h2>
             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 opacity-60 hover:opacity-100 transition-opacity">
              {archivedHabits.map(habit => (
                <div key={habit.id} className="bg-muted/30 border border-dashed rounded-2xl p-4 flex items-center justify-between">
                  <span className="font-medium">{habit.name}</span>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => updateHabit({ id: habit.id, archived: false })}
                    className="text-xs h-8"
                  >
                    Restore
                  </Button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </PageLayout>
  );
}
