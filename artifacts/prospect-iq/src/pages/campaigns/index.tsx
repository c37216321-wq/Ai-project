import React from "react";
import { Link, useLocation } from "wouter";
import { useListCampaigns } from "@workspace/api-client-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { StatusBadge } from "@/components/StatusBadge";
import { Plus, Search, Target } from "lucide-react";
import { format } from "date-fns";

export default function CampaignList() {
  const { data: campaigns, isLoading } = useListCampaigns();
  const [search, setSearch] = React.useState("");

  const filteredCampaigns = React.useMemo(() => {
    if (!campaigns) return [];
    if (!search) return campaigns;
    const lower = search.toLowerCase();
    return campaigns.filter(c => 
      c.name.toLowerCase().includes(lower) || 
      c.industry.toLowerCase().includes(lower)
    );
  }, [campaigns, search]);

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
          <p className="text-muted-foreground mt-1">Manage your ICP discovery missions.</p>
        </div>
        <Link href="/campaigns/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" /> New Campaign
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search campaigns..." 
                className="pl-9"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : filteredCampaigns.length > 0 ? (
            <div className="rounded-md border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Target Persona</TableHead>
                    <TableHead>Industry</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Prospects</TableHead>
                    <TableHead className="text-right">Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCampaigns.map(campaign => (
                    <TableRow key={campaign.id}>
                      <TableCell className="font-medium">
                        <Link href={`/campaigns/${campaign.id}`} className="hover:text-primary transition-colors">
                          {campaign.name}
                        </Link>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{campaign.targetPersona}</TableCell>
                      <TableCell className="text-muted-foreground">{campaign.industry}</TableCell>
                      <TableCell><StatusBadge status={campaign.status} /></TableCell>
                      <TableCell className="text-right font-medium">{campaign.prospectsFound || 0}</TableCell>
                      <TableCell className="text-right text-muted-foreground text-sm">
                        {format(new Date(campaign.createdAt), "MMM d, yyyy")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center border border-dashed border-border rounded-lg">
              <Target className="h-10 w-10 text-muted-foreground mb-4 opacity-20" />
              <h3 className="text-lg font-medium">No campaigns found</h3>
              <p className="text-sm text-muted-foreground mt-1 mb-4">
                {search ? "Try adjusting your search query." : "Create your first campaign to start discovering prospects."}
              </p>
              {!search && (
                <Link href="/campaigns/new">
                  <Button variant="outline">Create Campaign</Button>
                </Link>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
