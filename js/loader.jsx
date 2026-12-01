// Cursive "Muzie" loader — the word writes itself (no pen), then the
// section colours sweep up and the word flies into the nav as the logo.

function MuzieSVG({ id, strokesRef, strokeW = 50, color = 'currentColor' }) {
  const M = window.MUZIE;
  const name = window.SITE?.name || 'Muzie';
  if (name !== 'Muzie') {
    return (
      <svg viewBox="0 0 700 250" role="img" aria-label={name}>
        <text x="350" y="178" textAnchor="middle" textLength="660" lengthAdjust="spacingAndGlyphs"
          fill={color} fontFamily="Bricolage Grotesque, Helvetica Neue, sans-serif" fontSize="168" fontWeight="800" letterSpacing="-8">{name}</text>
      </svg>
    );
  }
  return (
    <svg viewBox={M.viewBox} role="img" aria-label={name}>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x="-50" y="0" width="800" height="420">
          {M.strokes.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#fff" strokeWidth={strokeW}
              strokeLinecap="round" strokeLinejoin="round"
              ref={el => { if (strokesRef) strokesRef.current[i] = el; }}
              style={strokesRef ? { strokeDasharray: 2000, strokeDashoffset: 2000 } : null} />
          ))}
        </mask>
      </defs>
      <path d={M.fill} fill={color} mask={`url(#${id})`} />
    </svg>
  );
}

function Loader({ palette, onReveal, onDone, runKey }) {
  const strokesRef = React.useRef([]);
  const wordRef = React.useRef(null);
  const rootRef = React.useRef(null);
  const stripesRef = React.useRef(null);
  const metaRef = React.useRef(null);
  const [pct, setPct] = React.useState(0);
  const skipRef = React.useRef(false);

  React.useEffect(() => {
    const paths = strokesRef.current.filter(Boolean);
    const lens = paths.map(p => p.getTotalLength());
    paths.forEach((p, i) => { p.style.strokeDasharray = lens[i] + 1; p.style.strokeDashoffset = lens[i] + 1; });

    // timing: constant-ish pen speed, short "lifts" between strokes
    const SPEED = 0.62;          // px (svg units) per ms
    const LIFT = 70;
    const sched = []; let t = 380;
    lens.forEach((L, i) => {
      const dur = Math.max(140, L / SPEED);
      sched.push([t, dur]);
      t += dur + (i === lens.length - 2 ? 160 : LIFT);
    });
    const total = t;
    const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; // pen accel/decel
    const soft = x => 0.15 * x + 0.85 * ease(x);

    let raf, start = performance.now(), finished = false;
    const tick = now => {
      let el = now - start;
      if (skipRef.current) el = total;
      paths.forEach((p, i) => {
        const [s, d] = sched[i];
        const k = Math.min(1, Math.max(0, (el - s) / d));
        p.style.strokeDashoffset = (lens[i] + 1) * (1 - soft(k));
      });
      setPct(Math.min(100, Math.round(el / total * 100)));
      if (el < total) raf = requestAnimationFrame(tick);
      else if (!finished) { finished = true; setTimeout(exit, skipRef.current ? 50 : 450); }
    };
    raf = requestAnimationFrame(tick);

    function exit() {
      const word = wordRef.current, root = rootRef.current;
      if (!word || !root) return;
      metaRef.current.style.opacity = 0;
      // stripes sweep up (cover)
      const stripes = [...stripesRef.current.children];
      stripes.forEach((s, i) => s.animate(
        [{ transform: 'translateY(101%)' }, { transform: 'translateY(0)' }],
        { duration: 650, delay: i * 55, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' }));

      // fly word to nav logo
      const logo = document.querySelector('.nav-logo');
      const a = word.getBoundingClientRect();
      const b = logo.getBoundingClientRect();
      const sx = b.width / a.width;
      const dx = b.left - a.left, dy = b.top + (b.height - a.height * sx) / 2 - a.top;
      // pin to pixel coords so we can scale from the top-left corner
      Object.assign(word.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', transform: 'none', transformOrigin: '0 0' });
      setTimeout(() => {
        root.querySelector('.loader-bg').style.opacity = 0;
        onReveal && onReveal();
        stripes.forEach((s, i) => s.animate(
          [{ transform: 'translateY(0)' }, { transform: 'translateY(-101%)' }],
          { duration: 750, delay: (stripes.length - 1 - i) * 50, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' }));
      }, 650 + stripes.length * 55);
      const fly = word.animate([
        { transform: 'translate(0,0) scale(1)' },
        { transform: `translate(${a.width * -.02}px, ${a.height * -.02}px) scale(1.04)`, offset: .22 },
        { transform: `translate(${dx}px, ${dy}px) scale(${sx})` },
      ], { duration: 1250, delay: 250, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' });
      fly.onfinish = () => { onDone && onDone(); };
    }
    return () => cancelAnimationFrame(raf);
  }, [runKey]);

  const cols = Object.values(palette.colors).map(c => c[0]);
  return (
    <div className="loader" ref={rootRef}>
      <div className="loader-bg" style={{ transition: 'opacity .2s' }} />
      <div className="loader-stripes" ref={stripesRef}>
        {cols.map((c, i) => <i key={i} style={{ background: c }} />)}
      </div>
      <div className="loader-word" ref={wordRef}>
        <MuzieSVG id={'muzie-mask-' + runKey} strokesRef={strokesRef} />
      </div>
      <div className="loader-meta mono" ref={metaRef}>
        <span className="loader-count">{String(pct).padStart(3, '0')}%</span>
        <span>{window.SITE.roles.join(' · ')}</span>
        <button className="loader-skip mono" onClick={() => { skipRef.current = true; }}>skip ↘</button>
      </div>
    </div>
  );
}

Object.assign(window, { Loader, MuzieSVG });
