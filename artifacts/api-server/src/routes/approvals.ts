import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, approvalsTable, prospectsTable } from "@workspace/db";
import { ResolveApprovalParams, ResolveApprovalBody } from "@workspace/api-zod";

const router = Router();

router.get("/approvals", async (_req, res): Promise<void> => {
  const approvals = await db.select().from(approvalsTable).orderBy(approvalsTable.createdAt);
  res.json(approvals);
});

router.patch("/approvals/:id", async (req, res): Promise<void> => {
  const params = ResolveApprovalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = ResolveApprovalBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [approval] = await db
    .update(approvalsTable)
    .set({
      status: parsed.data.decision,
      reviewedAt: new Date(),
      reviewNotes: parsed.data.reviewNotes ?? null,
    })
    .where(eq(approvalsTable.id, params.data.id))
    .returning();
  if (!approval) {
    res.status(404).json({ error: "Approval not found" });
    return;
  }
  await db
    .update(prospectsTable)
    .set({ status: parsed.data.decision })
    .where(eq(prospectsTable.id, approval.prospectId));
  res.json(approval);
});

export default router;
