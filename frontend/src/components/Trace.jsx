import { useState } from "react";
import { MODE_LABELS } from "../constants.js";

const LONG = 240;

const TOOL_NOTES = {
  detect_concepts: "Finds the concepts in your code",
  explain_concept: "Looks up an explanation",
  make_practice: "Writes a practice question",
};

function parseOutput(out) {
  if (typeof out !== "string") return out;
  try {
    return JSON.parse(out);
  } catch {
    try {
      return JSON.parse(out.replace(/'/g, '"')); // Python-style list: ['a', 'b']
    } catch {
      return out;
    }
  }
}

function inputText(input) {
  const values = Object.values(input || {});
  if (values.length === 1) return String(values[0]);
  return JSON.stringify(input, null, 2);
}

function TextBlock({ text }) {
  const [open, setOpen] = useState(false);
  const long = text.length > LONG;
  return (
    <>
      <pre className={`io-text ${long && !open ? "clipped" : ""}`}>{text}</pre>
      {long && (
        <button type="button" className="text-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Show less" : `Show all ${text.length} characters`}
        </button>
      )}
    </>
  );
}

function OutputValue({ value }) {
  if (Array.isArray(value)) {
    return value.length ? (
      <ul className="tags">
        {value.map((v, i) => (
          <li key={i} className="tag">{String(v)}</li>
        ))}
      </ul>
    ) : (
      <p className="faint">Empty list</p>
    );
  }
  const text = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  return <TextBlock text={text || "No output"} />;
}

function Summary({ result }) {
  return (
    <div className={`summary summary-${result.mode}`}>
      <p className="summary-mode">
        <span className="mode-dot" aria-hidden="true" />
        {MODE_LABELS[result.mode] || result.mode} agent
      </p>
      <dl className="metrics">
        <div><dd>{result.tokens.toLocaleString()}</dd><dt>tokens</dt></div>
        <div><dd>{result.seconds}s</dd><dt>total time</dt></div>
        <div><dd>{result.messages_sent}</dd><dt>{result.messages_sent === 1 ? "message sent" : "messages sent"}</dt></div>
        <div><dd>{result.steps.length}</dd><dt>{result.steps.length === 1 ? "tool call" : "tool calls"}</dt></div>
      </dl>
      {result.trace_url && (
        <a className="langsmith-link" href={result.trace_url} target="_blank" rel="noopener noreferrer">
          Open in LangSmith
          <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
            <path d="M8 4h8v8M16 4 5 15" fill="none" stroke="currentColor" strokeWidth="1.8"
              strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      )}
    </div>
  );
}

export default function Trace({ status, result }) {
  const done = status === "done" && result;

  return (
    <section className="pane trace-pane" aria-labelledby="trace-title">
      <div className="pane-head">
        <h2 id="trace-title" className="pane-title">Agent trace</h2>
        <p className="pane-sub">Every tool the agent called, in order, with what went in and what came out.</p>
      </div>

      {done && <Summary result={result} />}

      <div className="trace-body">
        {status === "idle" && <p className="faint">Run the agent to see its steps here.</p>}
        {status === "running" && (
          <p className="faint running-line">
            <span className="spinner" aria-hidden="true" /> The agent is working…
          </p>
        )}
        {status === "error" && <p className="faint">No steps were recorded for this run.</p>}
        {done && result.steps.length === 0 && (
          <p className="faint">The agent answered without calling any tools.</p>
        )}

        {done && result.steps.length > 0 && (
          <ol className="timeline">
            {result.steps.map((s, i) => (
              <li className="event" key={i}>
                <span className="event-num" aria-hidden="true">{i + 1}</span>
                <div className="event-main">
                  <p className="event-head">
                    <span className="sr-only">Step {i + 1}: </span>
                    <code className="event-tool">{s.tool}</code>
                    {TOOL_NOTES[s.tool] && <span className="event-note">{TOOL_NOTES[s.tool]}</span>}
                  </p>
                  <div className="io-grid">
                    <div className="io-cell">
                      <p className="io-label">Input</p>
                      <TextBlock text={inputText(s.input)} />
                    </div>
                    <div className="io-cell">
                      <p className="io-label">Output</p>
                      <OutputValue value={parseOutput(s.output)} />
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
