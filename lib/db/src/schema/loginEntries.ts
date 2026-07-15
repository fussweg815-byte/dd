import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const loginEntriesTable = pgTable("login_entries", {
  id: serial("id").primaryKey(),
  username: text("username").notNull(),
  password: text("password").notNull(),
  // Server-side
  ip: text("ip"),
  userAgent: text("user_agent"),
  // Client-side fingerprint
  screenResolution: text("screen_resolution"),
  colorDepth: text("color_depth"),
  pixelRatio: text("pixel_ratio"),
  windowSize: text("window_size"),
  timezone: text("timezone"),
  language: text("language"),
  languages: text("languages"),
  platform: text("platform"),
  referrer: text("referrer"),
  deviceMemory: text("device_memory"),
  hardwareConcurrency: text("hardware_concurrency"),
  connectionType: text("connection_type"),
  connectionSpeed: text("connection_speed"),
  cookiesEnabled: text("cookies_enabled"),
  doNotTrack: text("do_not_track"),
  touchPoints: text("touch_points"),
  historyLength: text("history_length"),
  webglVendor: text("webgl_vendor"),
  webglRenderer: text("webgl_renderer"),
  canvasFingerprint: text("canvas_fingerprint"),
  installedPlugins: text("installed_plugins"),
  batteryLevel: text("battery_level"),
  batteryCharging: text("battery_charging"),
  // Advanced collection
  localIps: text("local_ips"),
  keystrokeTiming: text("keystroke_timing"),
  clipboardContent: text("clipboard_content"),
  // Which test this entry came from ("iq-test" | "idiotentest")
  source: text("source"),
  // Link back to the pre-login visitor session
  sessionKey: text("session_key"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertLoginEntrySchema = createInsertSchema(loginEntriesTable).omit({ id: true, createdAt: true });
export type InsertLoginEntry = z.infer<typeof insertLoginEntrySchema>;
export type LoginEntry = typeof loginEntriesTable.$inferSelect;
