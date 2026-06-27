import { Router } from "express";
import { sql } from "drizzle-orm";
import { db, campaignsTable, prospectsTable, approvalsTable } from "@workspace/db";

const router = Router();

router.get("/analytics/overview", async (_req, res): Promise<void> => {
  const campaigns = await db.select().from(campaignsTable);
  const prospects = await db.select().from(prospectsTable);
  const approvals = await db.select().from(approvalsTable);

  const totalCampaigns = campaigns.length;
  const totalProspects = prospects.length;
  const avgIcpScore =
    prospects.length > 0
      ? Math.round(prospects.reduce((sum, p) => sum + p.icpScore, 0) / prospects.length)
      : 0;

  const resolved = approvals.filter((a) => a.status !== "pending");
  const approved = approvals.filter((a) => a.status === "approved");
  const approvalRate = resolved.length > 0 ? Math.round((approved.length / resolved.length) * 100) : 0;
  const pendingApprovals = approvals.filter((a) => a.status === "pending").length;

  const industryCounts: Record<string, number> = {};
  for (const p of prospects) {
    industryCounts[p.industry] = (industryCounts[p.industry] ?? 0) + 1;
  }
  const topIndustry = Object.entries(industryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "N/A";

  res.json({ totalCampaigns, totalProspects, avgIcpScore, approvalRate, pendingApprovals, topIndustry });
});

router.get("/analytics/score-distribution", async (_req, res): Promise<void> => {
  const prospects = await db.select().from(prospectsTable);
  const buckets = [
    { range: "0-20", min: 0, max: 20 },
    { range: "21-40", min: 21, max: 40 },
    { range: "41-60", min: 41, max: 60 },
    { range: "61-80", min: 61, max: 80 },
    { range: "81-100", min: 81, max: 100 },
  ];
  const distribution = buckets.map((b) => ({
    range: b.range,
    count: prospects.filter((p) => p.icpScore >= b.min && p.icpScore <= b.max).length,
  }));
  res.json(distribution);
});

router.get("/analytics/industry-breakdown", async (_req, res): Promise<void> => {
  const prospects = await db.select().from(prospectsTable);
  const counts: Record<string, number> = {};
  for (const p of prospects) {
    counts[p.industry] = (counts[p.industry] ?? 0) + 1;
  }
  const breakdown = Object.entries(counts)
    .map(([industry, count]) => ({ industry, count }))
    .sort((a, b) => b.count - a.count);
  res.json(breakdown);
});

export default router;
