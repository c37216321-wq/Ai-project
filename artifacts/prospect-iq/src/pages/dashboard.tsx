import React from "react";
import { Link } from "wouter";
import { 
  useGetCampaignStats, 
  useGetAnalyticsOverview, 
  useGetTopProspects 
} from "@workspace/api-client-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Target, Users, CheckCircle2, AlertCircle, Plus, ArrowRight, Workflow } from "lucide-react";
import { ScoreBar } from "@/components/ScoreBar";

export default function Dashboard() {
  const { data: stats, isLoading: isStatsLoading } = useGetCampaignStats();
  const { data: analytics, isLoading: isAnalyticsLoading } = useGetAnalyticsOverview();
  const { data: topProspects, isLoading: isTopProspectsLoading } = useGetTopProspects({ limit: 5 });

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mission Control</h1>
          <p className="text-muted-foreground mt-1">Overview of your intelligence pipeline.</p>
        </div>
        <Link href="/campaigns/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" /> New Campaign
          </Button>
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Campaigns</CardTitle>
            <Target className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {isStatsLoading ? <Skeleton className="h-8 w-20" /> : (
              <div className="text-3xl font-bold">{stats?.active || 0}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Out of {stats?.total || 0} total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Prospects</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {isAnalyticsLoading ? <Skeleton className="h-8 w-20" /> : (
              <div className="text-3xl font-bold">{analytics?.totalProspects || 0}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Discovered all time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg ICP Score</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            {isAnalyticsLoading ? <Skeleton className="h-8 w-20" /> : (
              <div className="flex items-center gap-2 text-3xl font-bold">
                {analytics?.avgIcpScore ? Math.round(analytics.avgIcpScore) : 0}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Platform average</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Approvals</CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            {isAnalyticsLoading ? <Skeleton className="h-8 w-20" /> : (
              <div className="text-3xl font-bold">{analytics?.pendingApprovals || 0}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Awaiting review</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="col-span-1 lg:col-span-2 flex flex-col">
          <CardHeader>
            <CardTitle>Top Prospects</CardTitle>
            <CardDescription>Highest scoring leads across all active campaigns.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            {isTopProspectsLoading ? (
              <div className="space-y-4">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : topProspects && topProspects.length > 0 ? (
              <div className="space-y-4">
                {topProspects.map(prospect => (
                  <div key={prospect.id} className="flex items-center justify-between p-4 rounded-lg border border-border bg-card/50 hover:bg-muted/50 transition-colors">
                    <div className="flex flex-col gap-1">
                      <Link href={`/prospects/${prospect.id}`} className="font-semibold hover:text-primary transition-colors">
                        {prospect.companyName}
                      </Link>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{prospect.industry}</span>
                        <span>•</span>
                        <span>{prospect.location}</span>
                      </div>
                    </div>
                    <div className="w-32 flex flex-col gap-1 items-end">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Score</span>
                      <ScoreBar score={prospect.icpScore} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-muted-foreground text-sm border border-dashed border-border rounded-lg">
                No prospects found yet. Run a campaign to discover leads.
              </div>
            )}
          </CardContent>
          <div className="p-4 border-t border-border mt-auto">
            <Link href="/prospects">
              <Button variant="ghost" className="w-full text-sm">
                View All Prospects <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>

        <Card className="col-span-1 flex flex-col">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col gap-3">
            <Link href="/campaigns/new">
              <Button variant="outline" className="w-full justify-start h-12">
                <Target className="mr-3 h-5 w-5 text-primary" />
                Build ICP Campaign
              </Button>
            </Link>
            <Link href="/agent-workflow">
              <Button variant="outline" className="w-full justify-start h-12">
                <Workflow className="mr-3 h-5 w-5 text-blue-500" />
                View Agent Pipeline
              </Button>
            </Link>
            <Link href="/approvals">
              <Button variant="outline" className="w-full justify-start h-12 relative">
                <CheckCircle2 className="mr-3 h-5 w-5 text-yellow-500" />
                Review Approvals
                {analytics?.pendingApprovals ? (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 bg-yellow-500 text-yellow-950 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {analytics.pendingApprovals}
                  </span>
                ) : null}
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
