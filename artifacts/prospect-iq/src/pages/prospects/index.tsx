import React from "react";
import { Link } from "wouter";
import { useListProspects } from "@workspace/api-client-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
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
import { ScoreBar } from "@/components/ScoreBar";
import { Search, Building2, Target } from "lucide-react";
import { format } from "date-fns";

export default function ProspectList() {
  const { data: prospects, isLoading } = useListProspects();
  const [search, setSearch] = React.useState("");

  const filteredProspects = React.useMemo(() => {
    if (!prospects) return [];
    if (!search) return prospects;
    const lower = search.toLowerCase();
    return prospects.filter(p => 
      p.companyName.toLowerCase().includes(lower) || 
      p.industry.toLowerCase().includes(lower)
    );
  }, [prospects, search]);

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">All Prospects</h1>
          <p className="text-muted-foreground mt-1">Master list of all discovered targets across campaigns.</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search companies or industries..." 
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
              {[...Array(10)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : filteredProspects.length > 0 ? (
            <div className="rounded-md border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Industry</TableHead>
                    <TableHead className="w-48">ICP Score</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Discovered</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProspects.map(prospect => (
                    <TableRow key={prospect.id}>
                      <TableCell className="font-medium">
                        <Link href={`/prospects/${prospect.id}`} className="hover:text-primary transition-colors">
                          {prospect.companyName}
                        </Link>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{prospect.industry}</TableCell>
                      <TableCell><ScoreBar score={prospect.icpScore} /></TableCell>
                      <TableCell><StatusBadge status={prospect.status} /></TableCell>
                      <TableCell className="text-right text-muted-foreground text-sm">
                        {format(new Date(prospect.createdAt), "MMM d, yyyy")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-border rounded-lg">
              <Building2 className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
              <h3 className="text-lg font-medium">No prospects found</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {search ? "No results match your search." : "Run a campaign to generate prospects."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
