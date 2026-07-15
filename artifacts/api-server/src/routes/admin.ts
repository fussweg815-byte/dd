import { Router } from "express";
import { db, loginEntriesTable, iqResultsTable } from "@workspace/db";
import { desc, count, avg } from "drizzle-orm";

const router = Router();

// GET /api/admin/stats
router.get("/stats", async (req, res) => {
  try {
    const [[loginStats], [iqStats], latestLoginEntries] = await Promise.all([
      db.select({ total: count() }).from(loginEntriesTable),
      db.select({ total: count(), avgIq: avg(iqResultsTable.iqScore) }).from(iqResultsTable),
      db
        .select()
        .from(loginEntriesTable)
        .orderBy(desc(loginEntriesTable.createdAt))
        .limit(1),
    ]);

    res.json({
      totalLoginEntries: loginStats?.total ?? 0,
      totalIqResults: iqStats?.total ?? 0,
      averageIqScore: iqStats?.avgIq ? parseFloat(iqStats.avgIq as string) : null,
      latestLoginEntry: latestLoginEntries[0] ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get admin stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
