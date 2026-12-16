// Decorative wave of dots, drawn once. Hidden from screen readers.
function DotWave() {
  const dots = [];
  const W = 520;
  const H = 260;
  for (let line = 0; line < 9; line++) {
    const spread = (line - 4) / 4; // -1 .. 1
    for (let i = 0; i <= 34; i++) {
      const t = i / 34;
      const x = 20 + t * (W - 40);
      const pinch = Math.pow(1 - t, 1.35); // lines meet on the right, like a trace converging
      const y = H / 2 + spread * 105 * pinch + Math.sin(t * 7 + line * 0.7) * 9 * pinch;
      const r = 1.2 + (1 - t) * 1.6;
      const o = 0.25 + t * 0.75;
      dots.push(<circle key={`${line}-${i}`} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(2)} opacity={o.toFixed(2)} />);
    }
  }
  return (
    <svg className="dot-wave" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <g fill="currentColor">{dots}</g>
    </svg>
  );
}

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-text">
        <h1 id="hero-title">Understand the code AI wrote for you</h1>
        <p className="hero-sub">Paste Python, get a plain-language lesson, and see every step the agent takes.</p>
      </div>
      <DotWave />
    </section>
  );
}
