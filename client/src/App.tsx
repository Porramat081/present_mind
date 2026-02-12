import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Onboarding from "@/pages/onboarding";
import Home from "@/pages/home";
import Timer from "@/pages/timer";
import Guided from "@/pages/guided";
import Stats from "@/pages/stats";
import Reminders from "@/pages/reminders";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/timer" component={Timer} />
      <Route path="/guided" component={Guided} />
      <Route path="/stats" component={Stats} />
      <Route path="/reminders" component={Reminders} />
      <Route path="/onboarding" component={Onboarding} />

      <Route path="/start">
        <Redirect to="/" />
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
