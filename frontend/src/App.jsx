import { useCallback, useEffect, useRef, useState } from "react";
import { explain, getSamples, resetHistory } from "./api.js";
import Header from "./components/Header.jsx";
import CodePanel from "./components/CodePanel.jsx";
import Explanation from "./components/Explanation.jsx";
import Trace from "./components/Trace.jsx";
import RunHistory from "./components/RunHistory.jsx";
import Hero from "./components/Hero.jsx";
import { SAMPLE_LABELS } from "./constants.js";

export default function App() {
  const [mode, setMode] = useState("buggy");
  const [samples, setSamples] = useState({});
  const [code, setCode] = useState("");
  const [source, setSource] = useState("pasted");
  const [status, setStatus] = useState("idle"); // idle | running | done | error
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [runs, setRuns] = useState([]);
  const [announcement, setAnnouncement] = useState("");
  const editorRef = useRef(null);

  useEffect(() => {
    getSamples().then(setSamples).catch(() => setSamples({}));
  }, []);

  const pickSample = (key) => {
    setCode(samples[key]);
    setSource(key);
    setAnnouncement(`${SAMPLE_LABELS[key] || key} sample loaded into the editor.`);
    editorRef.current?.focusStart();
  };

  const run = useCallback(async () => {
    if (status === "running") return;
    if (!code.trim()) {
      setError("Paste some code first, or pick a sample.");
      setStatus("error");
      editorRef.current?.focusStart();
      return;
    }
    setStatus("running");
    setError("");
    setAnnouncement("VibeCheck is reading your code. This takes a few seconds.");
    try {
      const data = await explain({ code, mode, source });
      setResult(data);
      setStatus("done");
      setRuns((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          mode: data.mode,
          source,
          tokens: data.tokens,
          seconds: data.seconds,
          messages: data.messages_sent,
          tools: data.steps.length,
        },
      ]);
      setAnnouncement(
        `Done. ${data.steps.length} tool calls, ${data.tokens} tokens, ${data.seconds} seconds.`
      );
    } catch (e) {
      setError(e.message);
      setStatus("error");
      setAnnouncement("The run failed. The error is shown in the Explanation panel.");
    }
  }, [code, mode, source, status]);

  const clearHistory = async () => {
    try {
      await resetHistory();
      setRuns([]);
      setAnnouncement("Chat history cleared. The next run starts fresh.");
      return true;
    } catch (e) {
      setAnnouncement(e.message);
      return false;
    }
  };

  return (
    <div className="app" data-mode={mode}>
      <a className="skip-link" href="#code-title">Skip to the code editor</a>
      <Header mode={mode} onModeChange={setMode} onClearHistory={clearHistory} />

      <main id="main">
        <Hero />
        <div className="work">
          <CodePanel
            ref={editorRef}
            code={code}
            onCodeChange={(v) => {
              setCode(v);
              setSource("pasted");
            }}
            samples={samples}
            labels={SAMPLE_LABELS}
            activeSample={source}
            onPickSample={pickSample}
            onRun={run}
            running={status === "running"}
          />
          <Explanation status={status} result={result} error={error} onRetry={run} />
        </div>

        <Trace status={status} result={result} />
        <RunHistory runs={runs} />
      </main>

      <footer className="footer">
        <p>Built for the workshop “Beyond Vibe Coding: Mastering AI Agent Observability”.</p>
      </footer>

      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>
    </div>
  );
}
