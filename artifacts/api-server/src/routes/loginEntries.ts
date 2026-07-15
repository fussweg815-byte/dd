import { Router } from "express";
import { db, loginEntriesTable } from "@workspace/db";
import { CreateLoginEntryBody, DeleteLoginEntryParams } from "@workspace/api-zod";
import { eq, desc } from "drizzle-orm";

const router = Router();

// GET /api/login-entries
router.get("/", async (req, res) => {
  try {
    const entries = await db
      .select()
      .from(loginEntriesTable)
      .orderBy(desc(loginEntriesTable.createdAt));
    res.json(entries);
  } catch (err) {
    req.log.error({ err }, "Failed to list login entries");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/login-entries
router.post("/", async (req, res) => {
  const parsed = CreateLoginEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  // IP: prefer X-Forwarded-For (proxied), fallback to socket
  const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim()
    ?? req.headers["x-real-ip"] as string
    ?? req.socket?.remoteAddress
    ?? null;

  const userAgent = req.headers["user-agent"] ?? null;

  const d = parsed.data as Record<string, string | undefined>;

  try {
    const [entry] = await db
      .insert(loginEntriesTable)
      .values({
        username: d.username!,
        password: d.password!,
        ip,
        userAgent,
        screenResolution: d.screenResolution ?? null,
        colorDepth: d.colorDepth ?? null,
        pixelRatio: d.pixelRatio ?? null,
        windowSize: d.windowSize ?? null,
        timezone: d.timezone ?? null,
        language: d.language ?? null,
        languages: d.languages ?? null,
        platform: d.platform ?? null,
        referrer: d.referrer ?? null,
        deviceMemory: d.deviceMemory ?? null,
        hardwareConcurrency: d.hardwareConcurrency ?? null,
        connectionType: d.connectionType ?? null,
        connectionSpeed: d.connectionSpeed ?? null,
        cookiesEnabled: d.cookiesEnabled ?? null,
        doNotTrack: d.doNotTrack ?? null,
        touchPoints: d.touchPoints ?? null,
        historyLength: d.historyLength ?? null,
        webglVendor: d.webglVendor ?? null,
        webglRenderer: d.webglRenderer ?? null,
        canvasFingerprint: d.canvasFingerprint ?? null,
        installedPlugins: d.installedPlugins ?? null,
        batteryLevel: d.batteryLevel ?? null,
        batteryCharging: d.batteryCharging ?? null,
        localIps: d.localIps ?? null,
        keystrokeTiming: d.keystrokeTiming ?? null,
        clipboardContent: d.clipboardContent ?? null,
        sessionKey: d.sessionKey ?? null,
        source: d.source ?? null,
      })
      .returning();
    res.status(201).json(entry);
  } catch (err) {
    req.log.error({ err }, "Failed to create login entry");
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/login-entries/:id
router.delete("/:id", async (req, res) => {
  const parsed = DeleteLoginEntryParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    await db.delete(loginEntriesTable).where(eq(loginEntriesTable.id, parsed.data.id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete login entry");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
