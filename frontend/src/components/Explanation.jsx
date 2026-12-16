import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { highlightPython } from "../highlight.jsx";

// The model writes "## Section" headings; this pane's own title is the h2.
const shift = (Tag) => ({ node, ...props }) => <Tag {...props} />;

function Code({ node, className, children, ...props }) {
  const text = String(children ?? "");
  const block = /language-/.test(className || "") || text.includes("\n");
  if (!block) return <code {...props}>{children}</code>;
  return <code className="hl">{highlightPython(text.replace(/\n$/, ""))}</code>;
}

const MD = {
  h1: shift("h3"),
  h2: shift("h3"),
  h3: shift("h4"),
  h4: shift("h5"),
  code: Code,
  a: ({ node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
};

function Elapsed() {
  const [s, setS] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setS((v) => v + 1), 1000);
    return () => clearInterval(t);
  }, []);
  return <span className="elapsed">{s}s</span>;
}

export default function Explanation({ status, result, error, onRetry }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.answer);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <section className="pane doc-pane" aria-labelledby="answer-title" aria-busy={status === "running"}>
      <div className="pane-head">
        <h2 id="answer-title" className="pane-title">Explanation</h2>
        {status === "done" && result && (
          <button type="button" className="quiet-btn" onClick={copy}>
            {copied ? "Copied" : "Copy text"}
          </button>
        )}
      </div>

      <div className="doc-body">
        {status === "idle" && (
          <div className="doc-empty">
            <p className="doc-empty-title">Paste code, get a lesson</p>
            <p>
              VibeCheck reads your code and writes three things: what it does, the concepts
              inside it, and one question to practise with.
            </p>
            <ol className="doc-empty-steps">
              <li><span>Paste code or load a sample</span></li>
              <li><span>Press <strong>Explain this code</strong></span></li>
              <li><span>Read the explanation, then check the agent trace below</span></li>
            </ol>
          </div>
        )}

        {status === "running" && (
          <div className="doc-loading">
            <p className="doc-loading-line">
              <span className="spinner" aria-hidden="true" />
              Reading your code <Elapsed />
            </p>
            <div className="skeleton" aria-hidden="true">
              <span style={{ width: "40%" }} />
              <span style={{ width: "92%" }} />
              <span style={{ width: "78%" }} />
              <span style={{ width: "35%", marginTop: "1.4rem" }} />
              <span style={{ width: "88%" }} />
              <span style={{ width: "70%" }} />
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="error-box" role="alert">
            <p className="error-title">The agent stopped before finishing</p>
            <p className="error-text">{error}</p>
            <p className="error-hint">
              Check that <code>python server.py</code> is running and your API key in{" "}
              <code>.env</code> is valid, then run it again.
            </p>
            <button type="button" className="quiet-btn" onClick={onRetry}>Run again</button>
          </div>
        )}

        {status === "done" && result && (
          <article className="markdown">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={MD}>
              {result.answer}
            </ReactMarkdown>
          </article>
        )}
      </div>
    </section>
  );
}
