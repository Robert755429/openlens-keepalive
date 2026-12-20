const TARGET_URL = process.env.TARGET_URL || "https://openlens-osint.onrender.com/api/health";
const INTERVAL_MS = 10 * 60 * 1000;

function isInWindowRome() {
  const hourStr = new Intl.DateTimeFormat("it-IT", {
    timeZone: "Europe/Rome",
    hour: "2-digit",
    hour12: false,
  }).format(new Date());
  const hour = parseInt(hourStr, 10);
  return hour >= 9 && hour < 21;
}

async function tick(force = false) {
  const now = new Date().toISOString();
  if (!force && !isInWindowRome()) {
    console.log(`[${now}] Fuori fascia 09:00-21:00 (Europe/Rome), skip.`);
    return;
  }
  try {
    const res = await fetch(TARGET_URL, { headers: { "User-Agent": "OpenLens-KeepAlive/1.0" } });
    console.log(`[${now}] Ping ${TARGET_URL} -> HTTP ${res.status}`);
  } catch (err) {
    console.error(`[${now}] Errore ping:`, err.message);
  }
}

await tick(process.argv.includes("--once"));
if (!process.argv.includes("--once")) {
  setInterval(() => tick(false), INTERVAL_MS);
}
