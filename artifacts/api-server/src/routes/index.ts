import { Router, type IRouter } from "express";
import healthRouter from "./health";
import loginEntriesRouter from "./loginEntries";
import iqResultsRouter from "./iqResults";
import adminRouter from "./admin";
import sessionsRouter from "./sessions";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/login-entries", loginEntriesRouter);
router.use("/iq-results", iqResultsRouter);
router.use("/admin", adminRouter);
router.use("/sessions", sessionsRouter);

export default router;
