async function readJson(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { detail: text || `Server answered ${res.status}` };
  }
}

export async function getSamples() {
  const res = await fetch("/api/samples");
  if (!res.ok) throw new Error("Could not load the samples.");
  return res.json();
}

export async function explain({ code, mode, source }) {
  let res;
  try {
    res = await fetch("/api/explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, mode, source }),
    });
  } catch {
    throw new Error("Can't reach the VibeCheck server. Is `python server.py` still running?");
  }
  const data = await readJson(res);
  if (!res.ok) throw new Error(data.detail || "The agent could not finish.");
  return data;
}

export async function resetHistory() {
  const res = await fetch("/api/reset", { method: "POST" });
  if (!res.ok) throw new Error("Could not clear the history.");
}
