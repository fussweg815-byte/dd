import { Router } from "express";
import { db, iqResultsTable } from "@workspace/db";
import { CreateIqResultBody } from "@workspace/api-zod";
import { desc } from "drizzle-orm";

const router = Router();

// GET /api/iq-results
router.get("/", async (req, res) => {
  try {
    const results = await db
      .select()
      .from(iqResultsTable)
      .orderBy(desc(iqResultsTable.createdAt));
    res.json(results);
  } catch (err) {
    req.log.error({ err }, "Failed to list IQ results");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/iq-results
router.post("/", async (req, res) => {
  const parsed = CreateIqResultBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  try {
    const [result] = await db
      .insert(iqResultsTable)
      .values({
        name: parsed.data.name,
        score: parsed.data.score,
        iqScore: parsed.data.iqScore,
        correctAnswers: parsed.data.correctAnswers,
        totalQuestions: parsed.data.totalQuestions,
        timeTakenSeconds: parsed.data.timeTakenSeconds,
      })
      .returning();
    res.status(201).json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to create IQ result");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
