import React from "react";
import { useParams, Link, useLocation } from "wouter";
import { 
  useGetProspect, 
  getGetProspectQueryKey,
  useUpdateProspect,
  useGetCampaign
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
import { StatusBadge } from "@/components/StatusBadge";
import { ScoreBar } from "@/components/ScoreBar";
import { Building2, Globe, MapPin, Users, DollarSign, Target, Check, X, ArrowLeft, Lightbulb } from "lucide-react";

export default function ProspectDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: prospect, isLoading: isProspectLoading } = useGetProspect(id, {
    query: { enabled: !!id, queryKey: getGetProspectQueryKey(id) }
  });

  const { data: campaign } = useGetCampaign(prospect?.campaignId || 0, {
    query: { enabled: !!prospect?.campaignId }
  });

  const updateProspectMutation = useUpdateProspect();

  const handleUpdateStatus = async (status: string) => {
    try {
      await updateProspectMutation.mutateAsync({
        id,
        data: { status }
      });
      queryClient.invalidateQueries({ queryKey: getGetProspectQueryKey(id) });
      toast({
        title: "Status Updated",
        description: `Prospect marked as ${status}.`,
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: "Could not update prospect status.",
      });
    }
  };

  if (isProspectLoading || !prospect) {
    return (
      <div className="p-8 max-w-5xl mx-auto space-y-8">
        <Skeleton className="h-12 w-1/3" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto flex flex-col gap-6">
      <div className="flex items-center text-sm text-muted-foreground mb-[-1rem]">
        <Button variant="link" className="px-0 text-muted-foreground hover:text-foreground" onClick={() => window.history.back()}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <span className="mx-2">/</span>
        {campaign ? (
          <Link href={`/campaigns/${campaign.id}`} className="hover:text-primary">
            {campaign.name}
          </Link>
        ) : "Campaign"}
      </div>

      <div className="flex flex-col md:flex-row items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-bold tracking-tight">{prospect.companyName}</h1>
            <StatusBadge status={prospect.status} />
          </div>
          {prospect.website && (
            <a href={prospect.website} target="_blank" rel="noreferrer" className="flex items-center text-sm text-primary hover:underline">
              <Globe className="h-4 w-4 mr-1" /> {prospect.website}
            </a>
          )}
        </div>
        
        <div className="flex flex-col items-end gap-2 bg-card border border-border p-4 rounded-xl min-w-[200px]">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">ICP Match Score</span>
          <div className="w-full mt-1">
            <ScoreBar score={prospect.icpScore} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Company Intelligence</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                {prospect.description || "No description available."}
              </p>
              
              <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-border pt-6">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center text-muted-foreground text-xs font-medium uppercase"><Target className="w-3 h-3 mr-1"/> Industry</div>
                  <span className="font-medium text-sm">{prospect.industry}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center text-muted-foreground text-xs font-medium uppercase"><MapPin className="w-3 h-3 mr-1"/> Location</div>
                  <span className="font-medium text-sm">{prospect.location}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center text-muted-foreground text-xs font-medium uppercase"><Users className="w-3 h-3 mr-1"/> Size</div>
                  <span className="font-medium text-sm">{prospect.companySize}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center text-muted-foreground text-xs font-medium uppercase"><DollarSign className="w-3 h-3 mr-1"/> Revenue</div>
                  <span className="font-medium text-sm">{prospect.revenue || "Unknown"}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-yellow-500" />
                <CardTitle>AI Recommendation</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-primary/5 border border-primary/20 p-5 rounded-lg text-sm leading-relaxed">
                {prospect.recommendation || "No recommendation generated yet."}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Decision Makers</CardTitle>
            </CardHeader>
            <CardContent>
              {prospect.decisionMakers ? (
                <div className="whitespace-pre-wrap text-sm leading-relaxed border-l-2 border-primary/30 pl-4 py-1">
                  {prospect.decisionMakers}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">No decision maker data extracted.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Match Reasoning</CardTitle>
            </CardHeader>
            <CardContent>
               {prospect.icpMatchReasons ? (
                <div className="whitespace-pre-wrap text-sm text-muted-foreground leading-relaxed font-mono bg-muted/30 p-4 rounded">
                  {prospect.icpMatchReasons}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">No reasoning provided.</p>
              )}
            </CardContent>
          </Card>

          <div className="flex flex-col gap-3">
            <Button 
              className="w-full" 
              size="lg"
              variant="default"
              onClick={() => handleUpdateStatus("approved")}
              disabled={updateProspectMutation.isPending || prospect.status === "approved"}
            >
              <Check className="mr-2 h-4 w-4" /> Approve for Outreach
            </Button>
            <Button 
              className="w-full" 
              size="lg"
              variant="outline"
              onClick={() => handleUpdateStatus("rejected")}
              disabled={updateProspectMutation.isPending || prospect.status === "rejected"}
            >
              <X className="mr-2 h-4 w-4" /> Reject Prospect
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
