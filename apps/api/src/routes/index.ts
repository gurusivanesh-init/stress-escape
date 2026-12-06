import { Router, type IRouter } from "express";
import { requireUser } from "../middlewares/auth";
import adaptiveRouter from "./adaptive";
import aiRouter from "./ai";
import examsRouter from "./exams";
import healthRouter from "./health";
import musicRouter from "./music";
import peerRouter from "./peer";
import scenariosRouter from "./scenarios";
import sessionsRouter from "./sessions";
import tasksRouter from "./tasks";
import userRouter from "./user";
import wellnessRouter from "./wellness";

const router: IRouter = Router();

router.use(healthRouter);

const protectedRouter: IRouter = Router();
protectedRouter.use(requireUser);
protectedRouter.use(userRouter);
protectedRouter.use(tasksRouter);
protectedRouter.use(examsRouter);
protectedRouter.use(adaptiveRouter);
protectedRouter.use(sessionsRouter);
protectedRouter.use(musicRouter);
protectedRouter.use(wellnessRouter);
protectedRouter.use(scenariosRouter);
protectedRouter.use(aiRouter);
protectedRouter.use(peerRouter);

router.use(protectedRouter);

export default router;
