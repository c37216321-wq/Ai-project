import React from "react";
import { useListAgentRuns } from "@workspace/api-client-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/StatusBadge";
import { BrainCircuit, Search, Database, Target, CheckCircle2, UserCircle2, Lightbulb, ArrowDown } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

const AGENTS = [
  { id: "planner", name: "Strategic Planner", icon: BrainCircuit, color: "text-blue-400" },
  { id: "discovery", name: "Company Discovery", icon: Search, color: "text-indigo-400" },
  { id: "research", name: "Deep Research", icon: Database, color: "text-violet-400" },
  { id: "icp_matching", name: "ICP Matching", icon: Target, color: "text-fuchsia-400" },
  { id: "scoring", name: "Lead Scoring", icon: CheckCircle2, color: "text-pink-400" },
  { id: "decision_maker", name: "Decision Maker Id", icon: UserCircle2, color: "text-rose-400" },
  { id: "recommendation", name: "Strategy Output", icon: Lightbulb, color: "text-orange-400" },
];

export default function AgentWorkflow() {
  const { data: runs, isLoading } = useListAgentRuns({ limit: 10 } as any);

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col gap-8 w-full">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Agent Workflow</h1>
        <p className="text-muted-foreground mt-1">Live view of the autonomous intelligence pipeline.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card className="sticky top-8">
            <CardHeader>
              <CardTitle>The Pipeline</CardTitle>
              <CardDescription>7-stage autonomous processing.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col">
                {AGENTS.map((agent, i) => (
                  <React.Fragment key={agent.id}>
                    <div className="flex items-center gap-4 p-3 rounded-lg border border-border bg-card/50">
                      <div className={`h-10 w-10 rounded-full bg-muted flex items-center justify-center ${agent.color} bg-opacity-10`}>
                        <agent.icon className="h-5 w-5" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-sm">{agent.name}</span>
                        <span className="text-xs text-muted-foreground">Stage {i + 1}</span>
                      </div>
                    </div>
                    {i < AGENTS.length - 1 && (
                      <div className="flex justify-center py-1 text-border">
                        <ArrowDown className="h-4 w-4" />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-4">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            Recent Activity Log
          </h3>
          
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
            </div>
          ) : runs && runs.length > 0 ? (
            <div className="space-y-4">
              {runs.map((run, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={run.id}
                >
                  <Card className="overflow-hidden border-border/60 shadow-none">
                    <div className="flex border-b border-border bg-muted/30 px-4 py-2 items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold font-mono text-sm tracking-tight text-primary">[{run.agentName}]</span>
                        <StatusBadge status={run.status} />
                      </div>
                      <span className="text-xs font-mono text-muted-foreground">
                        {format(new Date(run.startedAt), "HH:mm:ss.SSS")}
                      </span>
                    </div>
                    <CardContent className="p-4">
                      {run.outputSummary && (
                        <div className="text-sm font-mono text-muted-foreground whitespace-pre-wrap">
                          {run.outputSummary}
                        </div>
                      )}
                      {run.errorMessage && (
                        <div className="text-sm font-mono text-destructive bg-destructive/10 p-3 rounded mt-2">
                          FATAL: {run.errorMessage}
                        </div>
                      )}
                      {run.durationMs && (
                        <div className="text-xs text-muted-foreground mt-3 text-right">
                          Exec time: {run.durationMs}ms
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-muted-foreground border border-dashed border-border rounded-xl">
              No recent agent activity to display.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
