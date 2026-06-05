import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, questionsTable, userProgressTable } from "@workspace/db";
import { GetStatsResponse, ResetProgressResponse } from "@workspace/api-zod";

const router: IRouter = Router();

async function computeStats() {
  const questions = await db.select().from(questionsTable);
  const progress = await db.select().from(userProgressTable);

  const solvedSet = new Set(progress.filter(p => p.solved).map(p => p.questionId));

  const easyQs = questions.filter(q => q.difficulty === "easy");
  const mediumQs = questions.filter(q => q.difficulty === "medium");
  const hardQs = questions.filter(q => q.difficulty === "hard");

  return {
    total: questions.length,
    solved: solvedSet.size,
    easyTotal: easyQs.length,
    easySolved: easyQs.filter(q => solvedSet.has(q.id)).length,
    mediumTotal: mediumQs.length,
    mediumSolved: mediumQs.filter(q => solvedSet.has(q.id)).length,
    hardTotal: hardQs.length,
    hardSolved: hardQs.filter(q => solvedSet.has(q.id)).length,
  };
}

router.get("/stats", async (_req, res): Promise<void> => {
  const stats = await computeStats();
  res.json(GetStatsResponse.parse(stats));
});

router.post("/stats/reset", async (_req, res): Promise<void> => {
  await db.delete(userProgressTable);
  const stats = await computeStats();
  res.json(ResetProgressResponse.parse(stats));
});

export default router;
