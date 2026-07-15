import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";

export const visitorSessionsTable = pgTable("visitor_sessions", {
  id: serial("id").primaryKey(),
  sessionKey: text("session_key").notNull().unique(),
  // Fingerprint (collected immediately on page load)
  ip: text("ip"),
  userAgent: text("user_agent"),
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
  localIps: text("local_ips"),
  // Storage & cookies (our domain only)
  localStorageData: text("local_storage_data"),
  sessionStorageData: text("session_storage_data"),
  cookieData: text("cookie_data"),
  // Behavioral tracking (updated as user navigates)
  tabSwitchCount: integer("tab_switch_count").default(0),
  tabSwitchEvents: text("tab_switch_events"), // JSON array
  timeOnPageSeconds: integer("time_on_page_seconds").default(0),
  pagesVisited: text("pages_visited"), // JSON array
  // Idiotentest clipboard grab
  clipboardContent: text("clipboard_content"),
  // Completion status
  completedTest: text("completed_test").default("no"),
  completedLogin: text("completed_login").default("no"),
  completedIdiotentest: text("completed_idiotentest").default("no"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type VisitorSession = typeof visitorSessionsTable.$inferSelect;
