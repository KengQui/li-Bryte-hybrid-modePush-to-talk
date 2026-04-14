import { useRef } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { Landing } from "@/pages/Landing";
import { Home } from "@/pages/Home";
import { Chat } from "@/pages/Chat";
import { Timecard } from "@/pages/Timecard";
import { AIFirstFlow } from "@/pages/AIFirstFlow";
import { Clock } from "@/pages/Clock";

function ChatWithKey() {
  const chatKeyRef = useRef(Date.now());

  return <Chat key={chatKeyRef.current} />;
}

function Router() {
  return (
    <Switch>
      {/* Add pages below */}
      <Route path="/" component={Landing} />
      <Route path="/home" component={Home} />
      <Route path="/chat" component={ChatWithKey} />
      <Route path="/timecard" component={Timecard} />
      <Route path="/ai" component={AIFirstFlow} />
      <Route path="/clock" component={Clock} />
      {/* Fallback to 404 */}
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
