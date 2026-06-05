import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, questionsTable, userProgressTable } from "@workspace/db";
import {
  GetQuestionParams,
  RunQueryParams,
  RunQueryBody,
  SubmitQueryParams,
  SubmitQueryBody,
  ListQuestionsResponse,
  GetQuestionResponse,
  RunQueryResponse,
  SubmitQueryResponse,
} from "@workspace/api-zod";
import { executeUserQuery, compareResults } from "../lib/sql-runner";

const router: IRouter = Router();

async function getOrCreateProgress(questionId: number) {
  const [existing] = await db
    .select()
    .from(userProgressTable)
    .where(eq(userProgressTable.questionId, questionId));
  if (existing) return existing;
  const [created] = await db
    .insert(userProgressTable)
    .values({ questionId, solved: false, attempts: 0 })
    .returning();
  return created;
}

async function isQuestionUnlocked(questionId: number): Promise<boolean> {
  // First question is always unlocked
  const [question] = await db
    .select()
    .from(questionsTable)
    .where(eq(questionsTable.id, questionId));
  if (!question) return false;
  if (question.orderNum === 1) return true;

  // Find the previous question by orderNum
  const allQuestions = await db
    .select()
    .from(questionsTable)
    .orderBy(asc(questionsTable.orderNum));

  const prevQuestion = allQuestions.find(q => q.orderNum === question.orderNum - 1);
  if (!prevQuestion) return true;

  const [prevProgress] = await db
    .select()
    .from(userProgressTable)
    .where(eq(userProgressTable.questionId, prevQuestion.id));
  return !!(prevProgress && prevProgress.solved);
}

router.get("/questions", async (_req, res): Promise<void> => {
  const questions = await db
    .select()
    .from(questionsTable)
    .orderBy(asc(questionsTable.orderNum));

  const allProgress = await db.select().from(userProgressTable);
  const progressMap = new Map(allProgress.map(p => [p.questionId, p]));

  const result = [];
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const progress = progressMap.get(q.id);
    const solved = !!(progress && progress.solved);

    let status: "locked" | "unlocked" | "solved";
    if (solved) {
      status = "solved";
    } else if (q.orderNum === 1) {
      status = "unlocked";
    } else {
      const prevQ = questions[i - 1];
      const prevProgress = prevQ ? progressMap.get(prevQ.id) : undefined;
      status = prevProgress && prevProgress.solved ? "unlocked" : "locked";
    }

    result.push({
      id: q.id,
      orderNum: q.orderNum,
      title: q.title,
      difficulty: q.difficulty,
      topic: q.topic,
      status,
      attempts: progress?.attempts ?? 0,
    });
  }

  res.json(ListQuestionsResponse.parse(result));
});

router.get("/questions/:id", async (req, res): Promise<void> => {
  const params = GetQuestionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [question] = await db
    .select()
    .from(questionsTable)
    .where(eq(questionsTable.id, params.data.id));

  if (!question) {
    res.status(404).json({ error: "Question not found" });
    return;
  }

  const unlocked = await isQuestionUnlocked(question.id);
  const progress = await getOrCreateProgress(question.id);
  const solved = progress.solved;

  let status: "locked" | "unlocked" | "solved";
  if (solved) status = "solved";
  else if (unlocked) status = "unlocked";
  else status = "locked";

  if (status === "locked") {
    res.status(403).json({ error: "This question is locked. Solve the previous question first." });
    return;
  }

  res.json(GetQuestionResponse.parse({
    id: question.id,
    orderNum: question.orderNum,
    title: question.title,
    difficulty: question.difficulty,
    topic: question.topic,
    status,
    description: question.description,
    tables: question.tablesJson,
    hint: question.hint ?? null,
    attempts: progress.attempts,
    solvedAt: progress.solvedAt ? progress.solvedAt.toISOString() : null,
  }));
});

router.post("/questions/:id/run", async (req, res): Promise<void> => {
  const params = RunQueryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = RunQueryBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [question] = await db
    .select()
    .from(questionsTable)
    .where(eq(questionsTable.id, params.data.id));

  if (!question) {
    res.status(404).json({ error: "Question not found" });
    return;
  }

  const unlocked = await isQuestionUnlocked(question.id);
  if (!unlocked) {
    res.status(403).json({ error: "This question is locked." });
    return;
  }

  const result = await executeUserQuery(question.schemaName, body.data.sql);
  res.json(RunQueryResponse.parse(result));
});

router.post("/questions/:id/submit", async (req, res): Promise<void> => {
  const params = SubmitQueryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = SubmitQueryBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [question] = await db
    .select()
    .from(questionsTable)
    .where(eq(questionsTable.id, params.data.id));

  if (!question) {
    res.status(404).json({ error: "Question not found" });
    return;
  }

  const unlocked = await isQuestionUnlocked(question.id);
  if (!unlocked) {
    res.status(403).json({ error: "This question is locked." });
    return;
  }

  // Increment attempts
  const progress = await getOrCreateProgress(question.id);
  await db
    .update(userProgressTable)
    .set({ attempts: (progress.attempts || 0) + 1, updatedAt: new Date() })
    .where(eq(userProgressTable.questionId, question.id));

  // Run user's query
  const userResult = await executeUserQuery(question.schemaName, body.data.sql);

  // Run expected query
  const expectedResult = await executeUserQuery(question.schemaName, question.expectedSql);

  // Compare results
  const correct = userResult.success && expectedResult.success && compareResults(userResult, expectedResult);

  if (correct && !progress.solved) {
    await db
      .update(userProgressTable)
      .set({ solved: true, solvedAt: new Date(), updatedAt: new Date() })
      .where(eq(userProgressTable.questionId, question.id));
  }

  res.json(SubmitQueryResponse.parse({
    correct,
    message: correct
      ? "Correct! Great work."
      : userResult.success
        ? "Wrong answer. Check your output against the expected result."
        : "Query error. Fix your SQL and try again.",
    userResult,
    expectedResult,
  }));
});

export default router;
