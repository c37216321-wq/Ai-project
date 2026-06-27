import { Router } from "express";
import { eq, desc, gte, and } from "drizzle-orm";
import { db, prospectsTable } from "@workspace/db";
import {
  GetProspectParams,
  UpdateProspectParams,
  UpdateProspectBody,
  ListProspectsQueryParams,
  GetTopProspectsQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/prospects", async (req, res): Promise<void> => {
  const query = ListProspectsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }
  const { campaignId, status, minScore } = query.data;
  let prospects = await db.select().from(prospectsTable).orderBy(desc(prospectsTable.icpScore));
  if (campaignId != null) {
    prospects = prospects.filter((p) => p.campaignId === campaignId);
  }
  if (status) {
    prospects = prospects.filter((p) => p.status === status);
  }
  if (minScore != null) {
    prospects = prospects.filter((p) => p.icpScore >= minScore);
  }
  res.json(prospects);
});

router.get("/prospects/top", async (req, res): Promise<void> => {
  const query = GetTopProspectsQueryParams.safeParse(req.query);
  const limit = query.success && query.data.limit ? query.data.limit : 5;
  const prospects = await db
    .select()
    .from(prospectsTable)
    .orderBy(desc(prospectsTable.icpScore))
    .limit(limit);
  res.json(prospects);
});

router.get("/prospects/:id", async (req, res): Promise<void> => {
  const params = GetProspectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [prospect] = await db.select().from(prospectsTable).where(eq(prospectsTable.id, params.data.id));
  if (!prospect) {
    res.status(404).json({ error: "Prospect not found" });
    return;
  }
  res.json(prospect);
});

router.patch("/prospects/:id", async (req, res): Promise<void> => {
  const params = UpdateProspectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateProspectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [prospect] = await db
    .update(prospectsTable)
    .set(parsed.data)
    .where(eq(prospectsTable.id, params.data.id))
    .returning();
  if (!prospect) {
    res.status(404).json({ error: "Prospect not found" });
    return;
  }
  res.json(prospect);
});

export default router;
