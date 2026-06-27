import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import CampaignList from "@/pages/campaigns/index";
import CampaignNew from "@/pages/campaigns/new";
import CampaignDetail from "@/pages/campaigns/detail";
import ProspectList from "@/pages/prospects/index";
import ProspectDetail from "@/pages/prospects/detail";
import AgentWorkflow from "@/pages/agent-workflow";
import Approvals from "@/pages/approvals";
import Analytics from "@/pages/analytics";
import Settings from "@/pages/settings";
import NotFound from "@/pages/not-found";

import { AppLayout } from "@/components/layout/AppLayout";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/dashboard">
        <AppLayout><Dashboard /></AppLayout>
      </Route>
      <Route path="/campaigns">
        <AppLayout><CampaignList /></AppLayout>
      </Route>
      <Route path="/campaigns/new">
        <AppLayout><CampaignNew /></AppLayout>
      </Route>
      <Route path="/campaigns/:id">
        <AppLayout><CampaignDetail /></AppLayout>
      </Route>
      <Route path="/prospects">
        <AppLayout><ProspectList /></AppLayout>
      </Route>
      <Route path="/prospects/:id">
        <AppLayout><ProspectDetail /></AppLayout>
      </Route>
      <Route path="/agent-workflow">
        <AppLayout><AgentWorkflow /></AppLayout>
      </Route>
      <Route path="/approvals">
        <AppLayout><Approvals /></AppLayout>
      </Route>
      <Route path="/analytics">
        <AppLayout><Analytics /></AppLayout>
      </Route>
      <Route path="/settings">
        <AppLayout><Settings /></AppLayout>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
