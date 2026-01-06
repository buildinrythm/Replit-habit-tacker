import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/Navigation";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import HabitsList from "@/pages/HabitsList";
import Progress from "@/pages/Progress";
import Review from "@/pages/Review";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/habits" component={HabitsList} />
      <Route path="/progress" component={Progress} />
      <Route path="/review" component={Review} />
      <Route component={NotFound} />
    </Switch>
  );
}

import { ThemeProvider } from "@/components/theme-provider";

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="habit-tracker-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <div className="min-h-screen bg-background font-sans text-foreground selection:bg-primary/20">
            <Navigation />
            <Router />
          </div>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
