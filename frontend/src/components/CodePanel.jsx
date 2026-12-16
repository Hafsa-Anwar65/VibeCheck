import { useImperativeHandle, useMemo, useRef, useState } from "react";
import { highlightPython } from "../highlight.jsx";

export default function CodePanel({
  ref,
  code,
  onCodeChange,
  samples,
  labels,
  activeSample,
  onPickSample,
  onRun,
  running,
}) {
  const areaRef = useRef(null);
  const gutterRef = useRef(null);
  const paintRef = useRef(null);
  // After Esc, the next Tab leaves the editor instead of indenting (no keyboard trap).
  const [tabEscapes, setTabEscapes] = useState(false);

  useImperativeHandle(ref, () => ({
    focusStart() {
      const el = areaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(0, 0);
      el.scrollTop = 0;
      el.scrollLeft = 0;
    },
  }));

  const highlighted = useMemo(() => highlightPython(code), [code]);
  const lineCount = Math.max(code.split("\n").length, 1);
  const fileName = activeSample in labels ? `${activeSample}.py` : "your_code.py";

  const onKeyDown = (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onRun();
      return;
    }
    if (e.key === "Escape") {
      setTabEscapes(true);
      return;
    }
    if (e.key === "Tab" && !tabEscapes && !e.shiftKey) {
      e.preventDefault();
      const el = e.currentTarget;
      el.setRangeText("    ", el.selectionStart, el.selectionEnd, "end");
      onCodeChange(el.value);
      return;
    }
    if (e.key !== "Tab") setTabEscapes(false);
  };

  const syncScroll = (e) => {
    const { scrollTop, scrollLeft } = e.currentTarget;
    if (gutterRef.current) gutterRef.current.scrollTop = scrollTop;
    if (paintRef.current) {
      paintRef.current.scrollTop = scrollTop;
      paintRef.current.scrollLeft = scrollLeft;
    }
  };

  const sampleKeys = Object.keys(samples);

  return (
    <section className="pane editor-pane" aria-labelledby="code-title">
      <div className="pane-head">
        <h2 id="code-title" className="pane-title">Your code</h2>
        {sampleKeys.length > 0 && (
          <div className="samples" role="group" aria-label="Load a sample">
            <span className="samples-label" aria-hidden="true">Samples</span>
            {sampleKeys.map((key) => (
              <button key={key} type="button" className="sample-btn"
                aria-pressed={activeSample === key} onClick={() => onPickSample(key)}>
                {labels[key] || key}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="ide">
        <div className="ide-tabs" aria-hidden="true">
          <span className="ide-tab">
            <span className="py-badge">py</span>
            {fileName}
          </span>
          <span className="ide-meta">{lineCount} {lineCount === 1 ? "line" : "lines"}</span>
        </div>

        <div className="ide-body">
          <div className="gutter" ref={gutterRef} aria-hidden="true">
            {Array.from({ length: lineCount }, (_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <div className="code-stack">
            <pre className="code-paint" ref={paintRef} aria-hidden="true">
              {highlighted}
              {"\n"}
            </pre>
            <textarea
              ref={areaRef}
              id="code"
              className="code-input"
              value={code}
              onChange={(e) => onCodeChange(e.target.value)}
              onKeyDown={onKeyDown}
              onScroll={syncScroll}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              wrap="off"
              aria-label="Python code to explain"
              aria-describedby="editor-help"
              placeholder="Paste Python code here, or load a sample."
            />
          </div>
        </div>
      </div>

      <div className="pane-foot">
        <p id="editor-help" className="help">
          <kbd>Ctrl</kbd>+<kbd>Enter</kbd> runs. <kbd>Tab</kbd> indents; press <kbd>Esc</kbd> first
          to move out of the editor.
        </p>
        <button type="button" className="run-btn" onClick={onRun} disabled={running}>
          {running ? (
            <>
              <span className="spinner" aria-hidden="true" />
              Explaining…
            </>
          ) : (
            <>
              Explain this code
              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                <path d="M6 4.5v11l9-5.5z" fill="currentColor" />
              </svg>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
