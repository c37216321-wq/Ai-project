import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, agentRunsTable } from "@workspace/db";
import { ListAgentRunsQueryParams, GetAgentRunParams } from "@workspace/api-zod";

const router = Router();

router.get("/agents/runs", async (req, res): Promise<void> => {
  const query = ListAgentRunsQueryParams.safeParse(req.query);
  let runs = await db.select().from(agentRunsTable).orderBy(agentRunsTable.startedAt);
  if (query.success && query.data.campaignId != null) {
    runs = runs.filter((r) => r.campaignId === query.data.campaignId);
  }
  res.json(runs);
});

router.get("/agents/runs/:id", async (req, res): Promise<void> => {
  const params = GetAgentRunParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [run] = await db.select().from(agentRunsTable).where(eq(agentRunsTable.id, params.data.id));
  if (!run) {
    res.status(404).json({ error: "Agent run not found" });
    return;
  }
  res.json(run);
});

export default router;
