const TARGET_URL = process.env.TARGET_URL || "https://openlens-osint.onrender.com/api/health";
const PING_INTERVAL_MS = 5 * 60 * 1000; // ogni 5 minuti nella fascia attiva
const REQUEST_TIMEOUT_MS = 60 * 1000; // 60s per assorbire il cold start di Render
const START_LABEL = "13:58";
const TIME_ZONE = "Europe/Rome";

let pingCountToday = 0;

function getRomeHourMinute() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());

  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return { hour, minute };
}

function isActiveWindow() {
  const { hour } = getRomeHourMinute();
  return hour >= 9 && hour < 21;
}

function msUntilNextNineAM() {
  const now = new Date();
  for (let offsetMinutes = 1; offsetMinutes <= 24 * 60 + 5; offsetMinutes++) {
    const candidate = new Date(now.getTime() + offsetMinutes * 60_000);
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(candidate);

    const h = Number(parts.find((p) => p.type === "hour")?.value ?? -1);
    const m = Number(parts.find((p) => p.type === "minute")?.value ?? -1);
    if (h === 9 && m === 0) {
      return offsetMinutes * 60_000;
    }
  }
  return 12 * 60 * 60 * 1000;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function sendPing() {
  pingCountToday += 1;
  const stamp = new Date().toISOString();
  const startedAt = Date.now();

  try {
    const res = await fetch(TARGET_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: { "User-Agent": "OpenLens-KeepAlive/1.3" },
    });
    const elapsedMs = Date.now() - startedAt;
    console.log(
      `[${stamp}] (start ${START_LABEL}) Ping #${pingCountToday} -> HTTP ${res.status} (${elapsedMs} ms)`
    );
  } catch (err) {
    const elapsedMs = Date.now() - startedAt;
    console.error(
      `[${stamp}] (start ${START_LABEL}) Ping #${pingCountToday} errore dopo ${elapsedMs} ms: ${err.message}`
    );
  }
}

async function runLoop() {
  console.log(
    `[${new Date().toISOString()}] Avvio keep-alive (riferimento ${START_LABEL}, ${TIME_ZONE}) verso ${TARGET_URL}`
  );

  while (true) {
    if (isActiveWindow()) {
      await sendPing();
      await sleep(PING_INTERVAL_MS);
    } else {
      const { hour } = getRomeHourMinute();
      if (hour >= 21 || hour < 9) {
        if (pingCountToday > 0) {
          console.log(
            `[${new Date().toISOString()}] Stop alle 21:00 (${pingCountToday} ping effettuati). Pausa fino alle 09:00.`
          );
          pingCountToday = 0;
        }
      }
      const waitMs = msUntilNextNineAM();
      const waitHours = (waitMs / 3_600_000).toFixed(2);
      console.log(
        `[${new Date().toISOString()}] Modalità OFF (21:00-09:00). Prossimo avvio alle 09:00 tra ~${waitHours}h.`
      );
      await sleep(waitMs);
    }
  }
}

runLoop();
