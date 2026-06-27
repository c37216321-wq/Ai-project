import React from "react";
import { Link } from "wouter";
import { 
  useListApprovals,
  useResolveApproval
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
import { ScoreBar } from "@/components/ScoreBar";
import { Check, X, Inbox, ArrowRight } from "lucide-react";

export default function Approvals() {
  const { data: approvals, isLoading } = useListApprovals();
  const resolveMutation = useResolveApproval();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleResolve = async (id: number, decision: "approved" | "rejected") => {
    try {
      await resolveMutation.mutateAsync({
        id,
        data: { decision }
      });
      queryClient.invalidateQueries();
      toast({
        title: decision === "approved" ? "Approved" : "Rejected",
        description: "Approval queue updated.",
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Action failed",
        description: "Could not resolve approval.",
      });
    }
  };

  const pendingApprovals = approvals?.filter(a => a.status === "pending") || [];

  return (
    <div className="p-8 max-w-5xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Approval Queue</h1>
          <p className="text-muted-foreground mt-1">Review AI recommendations before outreach.</p>
        </div>
        {pendingApprovals.length > 0 && (
          <div className="bg-yellow-500/10 text-yellow-500 font-semibold px-3 py-1 rounded-full text-sm border border-yellow-500/20">
            {pendingApprovals.length} Pending
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-4 mt-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}
        </div>
      ) : pendingApprovals.length > 0 ? (
        <div className="space-y-6 mt-4">
          {pendingApprovals.map(approval => (
            <Card key={approval.id} className="border-primary/20 shadow-[0_0_20px_-10px_var(--color-primary)]">
              <CardHeader className="flex flex-row items-start justify-between pb-2 bg-muted/10 border-b border-border">
                <div className="flex flex-col gap-1">
                  <Link href={`/prospects/${approval.prospectId}`} className="text-xl font-bold hover:text-primary transition-colors">
                    {approval.companyName}
                  </Link>
                  <span className="text-xs font-mono text-muted-foreground">From Campaign ID: {approval.campaignId}</span>
                </div>
                <div className="w-48 text-right">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">ICP Score</span>
                  <ScoreBar score={approval.icpScore || 0} />
                </div>
              </CardHeader>
              <CardContent className="pt-4 flex flex-col gap-4">
                <div className="bg-primary/5 p-4 rounded-lg border border-primary/10 text-sm leading-relaxed">
                  <span className="font-semibold text-primary block mb-1">AI Recommendation:</span>
                  {approval.recommendation || "No recommendation text."}
                </div>
                
                <div className="flex items-center justify-between pt-2">
                  <Link href={`/prospects/${approval.prospectId}`}>
                    <Button variant="link" className="px-0">
                      View Full Profile <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                  <div className="flex gap-3">
                    <Button 
                      variant="outline" 
                      onClick={() => handleResolve(approval.id, "rejected")}
                      disabled={resolveMutation.isPending}
                    >
                      <X className="mr-2 h-4 w-4" /> Reject
                    </Button>
                    <Button 
                      onClick={() => handleResolve(approval.id, "approved")}
                      disabled={resolveMutation.isPending}
                    >
                      <Check className="mr-2 h-4 w-4" /> Approve for Outreach
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-32 text-center border border-dashed border-border rounded-xl mt-4">
          <Inbox className="h-16 w-16 text-muted-foreground mb-6 opacity-20" />
          <h3 className="text-xl font-medium">Inbox Zero</h3>
          <p className="text-muted-foreground mt-2 max-w-sm">
            All prospects have been reviewed. Run a new campaign to discover more leads.
          </p>
        </div>
      )}
    </div>
  );
}
