import React from "react";
import { useParams, Link } from "wouter";
import { 
  useGetCampaign, 
  getGetCampaignQueryKey,
  useListProspects,
  useListAgentRuns,
  useRunCampaign
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/StatusBadge";
import { ScoreBar } from "@/components/ScoreBar";
import { Rocket, Play, Activity, Target, Users, MapPin, Building2, ExternalLink } from "lucide-react";
import { format } from "date-fns";

export default function CampaignDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: campaign, isLoading: isCampaignLoading } = useGetCampaign(id, {
    query: { enabled: !!id, queryKey: getGetCampaignQueryKey(id) }
  });

  const { data: prospects, isLoading: isProspectsLoading } = useListProspects({ campaignId: id });
  const { data: agentRuns, isLoading: isAgentRunsLoading } = useListAgentRuns({ campaignId: id });

  const runCampaignMutation = useRunCampaign();

  const handleRunAgain = async () => {
    try {
      await runCampaignMutation.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getGetCampaignQueryKey(id) });
      toast({
        title: "Agents Deployed",
        description: "The discovery pipeline has been started.",
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Failed to run",
        description: "Could not trigger agent pipeline.",
      });
    }
  };

  if (isCampaignLoading && !campaign) {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-8">
        <Skeleton className="h-12 w-1/3" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!campaign) {
    return <div className="p-8">Campaign not found</div>;
  }

  const isRunning = campaign.status === 'running' || agentRuns?.some(r => r.status === 'running');

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{campaign.name}</h1>
            <StatusBadge status={campaign.status} />
          </div>
          <p className="text-muted-foreground flex items-center gap-2 text-sm">
            <Target className="h-4 w-4" /> {campaign.industry}
            <span className="text-border">•</span>
            <MapPin className="h-4 w-4" /> {campaign.location}
            <span className="text-border">•</span>
            <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded">{format(new Date(campaign.createdAt), "MMM d, yyyy")}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={handleRunAgain} 
            disabled={isRunning || runCampaignMutation.isPending}
            className={isRunning ? "animate-pulse" : ""}
          >
            {isRunning ? (
              <><Activity className="mr-2 h-4 w-4" /> Agents Running...</>
            ) : (
              <><Play className="mr-2 h-4 w-4" /> Run Pipeline Again</>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="py-4">
            <CardTitle className="text-sm font-medium text-muted-foreground">Prospects Found</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{campaign.prospectsFound || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="py-4">
            <CardTitle className="text-sm font-medium text-muted-foreground">Company Size</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold">{campaign.companySize}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="py-4">
            <CardTitle className="text-sm font-medium text-muted-foreground">Revenue Range</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold">{campaign.revenueRange}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="py-4">
            <CardTitle className="text-sm font-medium text-muted-foreground">Target Persona</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold truncate" title={campaign.targetPersona}>{campaign.targetPersona}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="prospects" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="prospects" className="text-sm"><Users className="w-4 h-4 mr-2" /> Prospects</TabsTrigger>
          <TabsTrigger value="agents" className="text-sm"><Activity className="w-4 h-4 mr-2" /> Agent Activity</TabsTrigger>
          <TabsTrigger value="config" className="text-sm"><Target className="w-4 h-4 mr-2" /> Configuration</TabsTrigger>
        </TabsList>
        
        <TabsContent value="prospects" className="mt-0">
          <Card>
            <CardContent className="p-0">
              {isProspectsLoading ? (
                <div className="p-6 space-y-4">
                  {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : prospects && prospects.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Company</TableHead>
                      <TableHead>Industry</TableHead>
                      <TableHead>ICP Score</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {prospects.map(prospect => (
                      <TableRow key={prospect.id}>
                        <TableCell className="font-medium">
                          <Link href={`/prospects/${prospect.id}`} className="hover:text-primary transition-colors">
                            {prospect.companyName}
                          </Link>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{prospect.industry}</TableCell>
                        <TableCell className="w-48"><ScoreBar score={prospect.icpScore} /></TableCell>
                        <TableCell><StatusBadge status={prospect.status} /></TableCell>
                        <TableCell className="text-right">
                          <Link href={`/prospects/${prospect.id}`}>
                            <Button variant="ghost" size="sm">Review</Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground">
                  <Building2 className="h-12 w-12 opacity-20 mb-4" />
                  <p>No prospects found yet.</p>
                  <p className="text-sm mt-1">Run the pipeline to start discovery.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="agents" className="mt-0">
          <Card>
            <CardContent className="p-0">
              {isAgentRunsLoading ? (
                <div className="p-6 space-y-4">
                  {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : agentRuns && agentRuns.length > 0 ? (
                <div className="divide-y border-border">
                  {agentRuns.map(run => (
                    <div key={run.id} className="p-4 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm">{run.agentName}</span>
                          <StatusBadge status={run.status} />
                        </div>
                        <span className="text-xs text-muted-foreground font-mono">
                          {format(new Date(run.startedAt), "HH:mm:ss")}
                          {run.durationMs ? ` • ${run.durationMs}ms` : ''}
                        </span>
                      </div>
                      {run.outputSummary && (
                        <div className="text-sm text-muted-foreground bg-muted/30 p-3 rounded border border-border/50 font-mono">
                          {run.outputSummary}
                        </div>
                      )}
                      {run.errorMessage && (
                        <div className="text-sm text-destructive bg-destructive/10 p-3 rounded border border-destructive/20 font-mono">
                          Error: {run.errorMessage}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">No agent activity logged.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="config" className="mt-0">
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">Targeting</h3>
                  <dl className="space-y-4 text-sm">
                    <div className="flex flex-col gap-1">
                      <dt className="text-muted-foreground">Business Goal</dt>
                      <dd className="font-medium bg-muted/30 p-3 rounded">{campaign.businessGoal}</dd>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1">
                        <dt className="text-muted-foreground">Funding Stage</dt>
                        <dd className="font-medium">{campaign.fundingStage}</dd>
                      </div>
                    </div>
                  </dl>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
