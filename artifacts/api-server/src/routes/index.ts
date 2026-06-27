import { Router, type IRouter } from "express";
import healthRouter from "./health";
import campaignsRouter from "./campaigns";
import prospectsRouter from "./prospects";
import agentsRouter from "./agents";
import approvalsRouter from "./approvals";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(campaignsRouter);
router.use(prospectsRouter);
router.use(agentsRouter);
router.use(approvalsRouter);
router.use(analyticsRouter);

export default router;
