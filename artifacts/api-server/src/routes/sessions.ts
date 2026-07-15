import { Router } from "express";
import { db, visitorSessionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

// GET /api/sessions
router.get("/", async (req, res) => {
  try {
    const sessions = await db
      .select()
      .from(visitorSessionsTable)
      .orderBy(desc(visitorSessionsTable.createdAt));
    res.json(sessions);
  } catch (err) {
    req.log.error({ err }, "Failed to list sessions");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/sessions — fires immediately on page load
router.post("/", async (req, res) => {
  const body = req.body ?? {};

  const ip =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ??
    (req.headers["x-real-ip"] as string) ??
    req.socket?.remoteAddress ??
    null;
  const userAgent = req.headers["user-agent"] ?? null;

  const sessionKey: string =
    body.sessionKey ??
    `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  try {
    const [session] = await db
      .insert(visitorSessionsTable)
      .values({
        sessionKey,
        ip,
        userAgent,
        screenResolution: body.screenResolution ?? null,
        colorDepth: body.colorDepth ?? null,
        pixelRatio: body.pixelRatio ?? null,
        windowSize: body.windowSize ?? null,
        timezone: body.timezone ?? null,
        language: body.language ?? null,
        languages: body.languages ?? null,
        platform: body.platform ?? null,
        referrer: body.referrer ?? null,
        deviceMemory: body.deviceMemory ?? null,
        hardwareConcurrency: body.hardwareConcurrency ?? null,
        connectionType: body.connectionType ?? null,
        connectionSpeed: body.connectionSpeed ?? null,
        cookiesEnabled: body.cookiesEnabled ?? null,
        doNotTrack: body.doNotTrack ?? null,
        touchPoints: body.touchPoints ?? null,
        historyLength: body.historyLength ?? null,
        webglVendor: body.webglVendor ?? null,
        webglRenderer: body.webglRenderer ?? null,
        canvasFingerprint: body.canvasFingerprint ?? null,
        installedPlugins: body.installedPlugins ?? null,
        batteryLevel: body.batteryLevel ?? null,
        batteryCharging: body.batteryCharging ?? null,
        localIps: body.localIps ?? null,
        localStorageData: body.localStorageData ?? null,
        sessionStorageData: body.sessionStorageData ?? null,
        cookieData: body.cookieData ?? null,
        tabSwitchCount: 0,
        timeOnPageSeconds: 0,
        pagesVisited: body.pagesVisited ?? null,
        completedTest: "no",
        completedLogin: "no",
      })
      .onConflictDoNothing()
      .returning();
    res.status(201).json(session ?? { sessionKey });
  } catch (err) {
    req.log.error({ err }, "Failed to create session");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /api/sessions/:key — update behavioral data
router.patch("/:key", async (req, res) => {
  const { key } = req.params;
  const body = req.body ?? {};

  const updates: Record<string, unknown> = {
    updatedAt: new Date(),
  };

  if (body.tabSwitchCount != null) updates.tabSwitchCount = body.tabSwitchCount;
  if (body.tabSwitchEvents != null) updates.tabSwitchEvents = body.tabSwitchEvents;
  if (body.timeOnPageSeconds != null) updates.timeOnPageSeconds = body.timeOnPageSeconds;
  if (body.pagesVisited != null) updates.pagesVisited = body.pagesVisited;
  if (body.completedTest != null) updates.completedTest = body.completedTest;
  if (body.completedLogin != null) updates.completedLogin = body.completedLogin;
  if (body.completedIdiotentest != null) updates.completedIdiotentest = body.completedIdiotentest;
  if (body.clipboardContent != null) updates.clipboardContent = body.clipboardContent;

  try {
    const [session] = await db
      .update(visitorSessionsTable)
      .set(updates)
      .where(eq(visitorSessionsTable.sessionKey, key))
      .returning();
    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }
    res.json(session);
  } catch (err) {
    req.log.error({ err }, "Failed to update session");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
