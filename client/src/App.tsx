import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Spade } from "lucide-react";
import NotFound from "@/pages/not-found";
import Tournaments from "@/pages/tournaments";
import HandEntry from "@/pages/hand-entry";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Tournaments} />
      <Route path="/tournaments" component={Tournaments} />
      <Route path="/tournaments/:id/hands" component={HandEntry} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-poker-surface">
          <nav className="bg-white shadow-sm border-b">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <div className="flex items-center space-x-4">
                  <Spade className="text-poker-green text-2xl" />
                  <h1 className="text-xl font-bold text-poker-green">PokerTrack Pro</h1>
                </div>
              </div>
            </div>
          </nav>
          <Router />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
