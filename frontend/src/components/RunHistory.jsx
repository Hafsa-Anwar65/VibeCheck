import { MODE_LABELS, SAMPLE_LABELS } from "../constants.js";

// Runs from this page visit, so the room can watch tokens and messages grow.
export default function RunHistory({ runs }) {
  if (runs.length === 0) return null;
  const maxTokens = Math.max(...runs.map((r) => r.tokens), 1);
  const latestFirst = [...runs].reverse();

  return (
    <section className="pane history-pane" aria-labelledby="history-title">
      <div className="pane-head">
        <h2 id="history-title" className="pane-title">Runs this session</h2>
        <p className="pane-sub">Newest first. In Vibe-coded mode, watch the tokens and messages grow.</p>
      </div>
      <div className="table-wrap" tabIndex={0} role="region" aria-labelledby="history-title">
        <table className="history">
          <thead>
            <tr>
              <th scope="col">Run</th>
              <th scope="col">Agent</th>
              <th scope="col">Code</th>
              <th scope="col" className="num">Messages sent</th>
              <th scope="col" className="num">Time</th>
              <th scope="col" className="tokens-col">Tokens</th>
            </tr>
          </thead>
          <tbody>
            {latestFirst.map((r) => (
              <tr key={r.id}>
                <th scope="row">{r.id}</th>
                <td>
                  <span className={`mode-tag mode-${r.mode}`}>
                    <span className="mode-dot" aria-hidden="true" />
                    {MODE_LABELS[r.mode] || r.mode}
                  </span>
                </td>
                <td>{SAMPLE_LABELS[r.source] || "Pasted code"}</td>
                <td className="num">{r.messages}</td>
                <td className="num">{r.seconds}s</td>
                <td className="tokens-col">
                  <div className="bar-cell">
                    <span className="bar" aria-hidden="true">
                      <span className={`bar-fill mode-${r.mode}`}
                        style={{ width: `${(r.tokens / maxTokens) * 100}%` }} />
                    </span>
                    <span className="num strong">{r.tokens.toLocaleString()}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
