/** Collects every available browser fingerprint signal. Returns a flat object of strings. */
export async function collectFingerprint(): Promise<Record<string, string>> {
  const data: Record<string, string> = {};

  // --- Screen & window ---
  data.screenResolution = `${screen.width}x${screen.height}`;
  data.colorDepth = String(screen.colorDepth);
  data.pixelRatio = String(window.devicePixelRatio ?? 1);
  data.windowSize = `${window.innerWidth}x${window.innerHeight}`;

  // --- Locale & time ---
  data.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  data.language = navigator.language ?? '';
  data.languages = (navigator.languages ?? []).join(',');

  // --- Platform & browser ---
  data.platform = navigator.platform ?? '';
  data.cookiesEnabled = String(navigator.cookieEnabled);
  data.doNotTrack = navigator.doNotTrack ?? 'unspecified';
  data.hardwareConcurrency = String(navigator.hardwareConcurrency ?? '');
  data.touchPoints = String(navigator.maxTouchPoints ?? 0);
  data.historyLength = String(window.history.length);
  data.referrer = document.referrer ?? '';

  // --- Device memory (Chrome only) ---
  const nav = navigator as Navigator & { deviceMemory?: number };
  if (nav.deviceMemory != null) {
    data.deviceMemory = String(nav.deviceMemory) + ' GB';
  }

  // --- Network (Chrome only) ---
  type NavConn = { effectiveType?: string; downlink?: number };
  const conn = (navigator as Navigator & { connection?: NavConn; mozConnection?: NavConn; webkitConnection?: NavConn })
    .connection ?? (navigator as Navigator & { mozConnection?: NavConn }).mozConnection ?? (navigator as Navigator & { webkitConnection?: NavConn }).webkitConnection;
  if (conn) {
    data.connectionType = conn.effectiveType ?? '';
    data.connectionSpeed = conn.downlink != null ? String(conn.downlink) + ' Mbps' : '';
  }

  // --- Installed plugins ---
  const plugins: string[] = [];
  for (let i = 0; i < navigator.plugins.length; i++) {
    plugins.push(navigator.plugins[i].name);
  }
  data.installedPlugins = plugins.join(' | ') || 'none';

  // --- WebGL GPU info ---
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') as WebGLRenderingContext | null
      ?? canvas.getContext('experimental-webgl') as WebGLRenderingContext | null;
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) {
        data.webglVendor = gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) ?? '';
        data.webglRenderer = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? '';
      }
    }
  } catch (_) { /* ignore */ }

  // --- Canvas fingerprint ---
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 50;
    const ctx = canvas.getContext('2d')!;
    ctx.textBaseline = 'top';
    ctx.font = "14px 'Arial'";
    ctx.fillStyle = '#f60';
    ctx.fillRect(0, 0, 200, 50);
    ctx.fillStyle = '#069';
    ctx.fillText('IQ-Test Pro 🔬', 2, 14);
    ctx.fillStyle = 'rgba(102,204,0,0.7)';
    ctx.fillText('IQ-Test Pro 🔬', 4, 17);
    const raw = canvas.toDataURL();
    let hash = 0;
    for (let i = 0; i < raw.length; i++) {
      hash = ((hash << 5) - hash) + raw.charCodeAt(i);
      hash |= 0;
    }
    data.canvasFingerprint = String(Math.abs(hash));
  } catch (_) { /* ignore */ }

  // --- Battery (Chrome only) ---
  try {
    type BatteryManager = { level: number; charging: boolean };
    const battery = await (navigator as Navigator & { getBattery?: () => Promise<BatteryManager> }).getBattery?.();
    if (battery) {
      data.batteryLevel = String(Math.round(battery.level * 100)) + '%';
      data.batteryCharging = String(battery.charging);
    }
  } catch (_) { /* ignore */ }

  // --- WebRTC Local IP Leak (works even behind VPN) ---
  try {
    const ips = await getLocalIpsViaWebRTC();
    if (ips.length > 0) {
      data.localIps = ips.join(', ');
    }
  } catch (_) { /* ignore */ }

  return data;
}

/** Uses RTCPeerConnection ICE candidates to leak local/VPN IP addresses. */
function getLocalIpsViaWebRTC(): Promise<string[]> {
  return new Promise((resolve) => {
    const ips = new Set<string>();
    const timeout = setTimeout(() => resolve([...ips]), 1500);

    try {
      const pc = new RTCPeerConnection({ iceServers: [] });
      // Dummy data channel to trigger ICE gathering
      pc.createDataChannel('');

      pc.onicecandidate = (event) => {
        if (!event.candidate) {
          clearTimeout(timeout);
          pc.close();
          resolve([...ips]);
          return;
        }
        // Parse IP from candidate string
        // Format: "candidate:... IP port ..."
        const parts = event.candidate.candidate.split(' ');
        const ip = parts[4];
        if (ip && !ip.endsWith('.local')) {
          ips.add(ip);
        }
      };

      pc.createOffer()
        .then((offer) => pc.setLocalDescription(offer))
        .catch(() => { clearTimeout(timeout); resolve([]); });
    } catch (_) {
      clearTimeout(timeout);
      resolve([]);
    }
  });
}
