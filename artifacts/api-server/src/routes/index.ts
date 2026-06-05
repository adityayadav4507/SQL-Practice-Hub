import { Router, type IRouter } from "express";
import healthRouter from "./health";
import questionsRouter from "./questions";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(questionsRouter);
router.use(statsRouter);

export default router;
