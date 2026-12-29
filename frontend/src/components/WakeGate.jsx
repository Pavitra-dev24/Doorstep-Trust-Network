import { useEffect, useState } from "react";

// Shows a wake-up screen until the backend's health route answers.
const STEPS = [
  [0, "Request sent to the server"],
  [4, "Server was asleep, waking it up"],
  [12, "Starting a fresh instance on Render"],
  [25, "Loading the application"],
  [45, "Almost there, thanks for waiting"],
  [90, "This is taking longer than usual. Still trying"],
];

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function WakeGate({ name, healthUrl, children }) {
  const [ready, setReady] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (ready) return;
    let stopped = false;
    let retry, abort;
    const controller = () => new AbortController();

    async function ping() {
      const current = (abort = controller());
      const timeout = setTimeout(() => current.abort(), 10000);
      try {
        const res = await fetch(healthUrl, { signal: current.signal, cache: "no-store" });
        if (res.ok && !stopped) return setReady(true);
      } catch {
        // Still asleep: try again below.
      } finally {
        clearTimeout(timeout);
      }
      if (!stopped) retry = setTimeout(ping, 3000);
    }

    const start = Date.now();
    const tick = setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 500);
    ping();

    return () => {
      stopped = true;
      abort?.abort();
      clearTimeout(retry);
      clearInterval(tick);
    };
  }, [ready, healthUrl]);

  if (ready) return children;

  // An awake server replies quickly, so don't flash the screen.
  if (seconds < 2) return <div style={{ minHeight: "100vh", background: "#10161d" }} />;

  const shown = STEPS.filter(([at]) => at <= seconds);

  return (
    <main style={S.page}>
      <div style={S.box}>
        <h1 style={S.title}>{name} is waking up</h1>
        <p style={S.note}>
          The server sleeps when nobody is using it. The first visit usually takes about a minute.
        </p>
        <ul style={S.list} role="status">
          {shown.map(([at, text], i) => (
            <li key={at} style={{ ...S.row, color: i === shown.length - 1 ? "#fff" : "#8493a3" }}>
              <span style={S.time}>{clock(at)}</span>
              <span>{text}…</span>
            </li>
          ))}
        </ul>
        <p style={S.time}>Waited {clock(seconds)}</p>
        {seconds >= 45 && (
          <button style={S.button} onClick={() => setReady(true)}>
            Open the app anyway
          </button>
        )}
      </div>
    </main>
  );
}

const S = {
  page: { minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center",
    padding: 24, background: "#10161d", color: "#fff", textAlign: "left",
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" },
  box: { width: "100%", maxWidth: 560 },
  title: { fontSize: 26, lineHeight: 1.3, margin: "0 0 12px", color: "#fff", fontFamily: "inherit" },
  note: { color: "#b4c0cc", lineHeight: 1.6, margin: "0 0 28px" },
  list: { listStyle: "none", padding: 0, margin: "0 0 28px", minHeight: 230 },
  row: { display: "flex", gap: 16, marginBottom: 14, lineHeight: 1.4 },
  time: { color: "#6f8091", flexShrink: 0 },
  button: { font: "inherit", background: "transparent", color: "#fff",
    border: "1px solid #6f8091", borderRadius: 6, padding: "10px 16px", cursor: "pointer" },
};
