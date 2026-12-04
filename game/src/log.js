// NEON FRONTIER — the expedition log. Every scan and every collection
// writes one dated line, so the log on screen is the story of the run.
export function makeLog() {
  return { entries: [] };
}

export function addLog(log, time, text) {
  const mm = String(Math.floor(time / 60)).padStart(2, '0');
  const ss = String(Math.floor(time % 60)).padStart(2, '0');
  log.entries.push({ t: `${mm}:${ss}`, text });
  if (log.entries.length > 40) log.entries.shift();
}

export function lastEntries(log, n) {
  return log.entries.slice(-n);
}
