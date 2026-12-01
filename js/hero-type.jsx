// HERO C — "Type Machine": the sections ARE the page. A stack of giant
// variable-font words that swell toward your cursor; hover floods a row
// with colour, a sticker follows you around; click to dive in.

function HeroType({ palette, onOpen, active }) {
  const wrapRef = React.useRef(null);
  const lettersRef = React.useRef([]);
  const stickerRef = React.useRef(null);
  const S = window.SITE;
  const roles = S.roles.length ? S.roles : [S.name || 'maker'];
  const [hover, setHover] = React.useState(null);
  const [role, setRole] = React.useState(0);

  React.useEffect(() => {
    const t = setInterval(() => setRole(r => (r + 1) % roles.length), 1700);
    return () => clearInterval(t);
  }, []);

  React.useEffect(() => {
    if (!active) return;
    const wrap = wrapRef.current;
    let mx = -9999, my = -9999, sx = 0, sy = 0, raf;
    let rects = [];
    const measure = () => { rects = lettersRef.current.map(el => el ? el.getBoundingClientRect() : null); };
    measure();
    const mt = setInterval(measure, 500);
    const onMove = e => { const p = e.touches ? e.touches[0] : e; mx = p.clientX; my = p.clientY; };
    const onLeave = () => { mx = -9999; my = -9999; };
    wrap.addEventListener('mousemove', onMove);
    wrap.addEventListener('touchmove', onMove, { passive: true });
    wrap.addEventListener('mouseleave', onLeave);
    window.addEventListener('resize', measure);
    const start = performance.now();
    const tick = now => {
      const t = (now - start) / 1000;
      const rad = Math.max(160, window.innerWidth * .16);
      lettersRef.current.forEach((el, i) => {
        if (!el || !rects[i]) return;
        const r = rects[i];
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const d = Math.hypot(mx - cx, (my - cy) * 1.6);
        let k = Math.max(0, 1 - d / rad); k = k * k * (3 - 2 * k);
        // idle wave when no cursor
        const idle = mx < -1000 ? (Math.sin(t * 2.2 - i * .35) * .5 + .5) * .35 : 0;
        const v = Math.max(k, idle);
        el.style.fontVariationSettings = `'wght' ${300 + v * 500}, 'wdth' ${75 + v * 25}`;
        el.style.transform = `translateY(${-k * 6}%)`;
      });
      sx += (mx - sx) * .18; sy += (my - sy) * .18;
      if (stickerRef.current) stickerRef.current.style.transform = `translate(${sx}px, ${sy}px) translate(-50%,-50%) rotate(${(mx - sx) * .15}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf); clearInterval(mt);
      wrap.removeEventListener('mousemove', onMove); wrap.removeEventListener('touchmove', onMove);
      wrap.removeEventListener('mouseleave', onLeave); window.removeEventListener('resize', measure);
    };
  }, [active]);

  let li = 0;
  const hs = hover ? S.sections.find(s => s.id === hover) : null;
  return (
    <div className="hero hero-type" ref={wrapRef}>
      <div className="ty-top">
        <div className="ty-intro">
          <span className="ty-me">{S.name}</span> is a{' '}
          <span className="ty-role-wrap"><span key={role} className="ty-role" style={{ background: Object.values(palette.colors)[role % 7][0], color: Object.values(palette.colors)[role % 7][1] }}>{roles[role]}</span></span>
          <br />{S.tagline}
        </div>
        <div className="ty-photo">
          <image-slot id="photo-type" src={window.MuzieStore?.getMedia('photo-type')} shape="rounded" radius="999" placeholder="your photo"></image-slot>
        </div>
      </div>
      <nav className="ty-list">
        {S.sections.map((s, i) => {
          const [c, fg] = palette.colors[s.id] || palette.colors.about;
          const on = hover === s.id;
          return (
            <button key={s.id} className={'ty-row' + (on ? ' on' : '')}
              style={{ '--c': c, '--fg': fg, animationDelay: 120 + i * 70 + 'ms' }}
              onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)}
              onClick={e => onOpen(s.id, e.clientX, e.clientY)}>
              <span className="ty-ix mono">0{i + 1}</span>
              <span className="ty-word">
                {s.word.split('').map((ch, j) => {
                  const idx = li++;
                  return <span key={j} className="ty-l" ref={el => lettersRef.current[idx] = el}>{ch === ' ' ? '\u00a0' : ch}</span>;
                })}
              </span>
              <span className="ty-blurb mono">{s.blurb}</span>
            </button>
          );
        })}
      </nav>
      <div className="ty-sticker" ref={stickerRef} style={{ opacity: hs ? 1 : 0 }}>
        <div className="ty-sticker-in" style={{ background: palette.ink, color: palette.bg }}>
          <span className="mono">open</span>
          <b>{hs ? hs.label : ''}</b>
          <span className="arr">↗</span>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { HeroType });
