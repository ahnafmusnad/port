// HERO B — "Orbit": a tiny solar system. Muzie is the sun, sections are
// planets on a 3D-tilted ring. Mouse tilts the system, drag/scroll spins it.

function HeroOrbit({ palette, onOpen, active }) {
  const wrapRef = React.useRef(null);
  const sysRef = React.useRef(null);
  const planetsRef = React.useRef([]);
  const S = window.SITE;
  const roles = S.roles.length ? S.roles : [S.name || 'maker'];
  const [hover, setHover] = React.useState(null);
  const hoverRef = React.useRef(null);
  hoverRef.current = hover;

  React.useEffect(() => {
    if (!active) return;
    const wrap = wrapRef.current;
    let W = wrap.clientWidth, H = wrap.clientHeight;
    let angle = 0, vel = 0.0022, tiltX = 64, tiltY = 0, tTX = 64, tTY = 0;
    let dragging = false, lastX = 0, raf;
    const n = S.sections.length;
    const intro = performance.now();

    const onMove = e => {
      const p = e.touches ? e.touches[0] : e;
      const nx = p.clientX / W - .5, ny = p.clientY / H - .5;
      tTX = 64 + ny * 26; tTY = nx * -22;
      if (dragging) { const dx = p.clientX - lastX; vel = dx * 0.00045; angle += dx * 0.004; lastX = p.clientX; }
    };
    const onDown = e => { if (e.target.closest('.planet, image-slot, button')) return; dragging = true; lastX = (e.touches ? e.touches[0] : e).clientX; };
    const onUp = () => { dragging = false; };
    const onWheel = e => { vel += (e.deltaY + e.deltaX) * 0.00002; };
    wrap.addEventListener('mousemove', onMove);
    wrap.addEventListener('touchmove', onMove, { passive: true });
    wrap.addEventListener('mousedown', onDown);
    wrap.addEventListener('touchstart', onDown, { passive: true });
    window.addEventListener('mouseup', onUp); window.addEventListener('touchend', onUp);
    wrap.addEventListener('wheel', onWheel, { passive: true });
    const onResize = () => { W = wrap.clientWidth; H = wrap.clientHeight; };
    window.addEventListener('resize', onResize);

    const tick = now => {
      const k = Math.min(1, (now - intro) / 1600);
      const ek = 1 - Math.pow(1 - k, 4);
      tiltX += (tTX - tiltX) * .06; tiltY += (tTY - tiltY) * .06;
      if (!dragging) {
        const target = hoverRef.current ? 0 : 0.0022;
        vel += (target - vel) * 0.04;
      }
      angle += vel;
      const mobile = W < 700;
      const R = Math.min(W * (mobile ? .44 : .4), H * (mobile ? .55 : .62)) * (0.4 + .6 * ek);
      const ry = R * (mobile ? 1.15 : 1);
      const ct = Math.cos(tiltX * Math.PI / 180);
      sysRef.current.style.transform = `rotateZ(${tiltY * .4}deg)`;
      planetsRef.current.forEach((el, i) => {
        if (!el) return;
        const a = angle + i / n * Math.PI * 2;
        const x = Math.cos(a) * R + Math.sin(tiltY * Math.PI / 180) * Math.sin(a) * R * .3;
        const z = Math.sin(a);
        const y = z * ry * ct;
        const depth = (z + 1) / 2; // 0 back → 1 front
        const sc = (.62 + depth * .55) * ek;
        el.style.transform = `translate(-50%,-50%) translate(${x}px, ${y}px) scale(${sc})`;
        el.style.zIndex = z > 0 ? 30 + Math.round(depth * 10) : 5 + Math.round(depth * 10);
        el.style.filter = `blur(${(1 - depth) * 1.6}px)`;
        el.style.opacity = (.55 + depth * .45);
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      wrap.removeEventListener('mousemove', onMove); wrap.removeEventListener('touchmove', onMove);
      wrap.removeEventListener('mousedown', onDown); wrap.removeEventListener('touchstart', onDown);
      window.removeEventListener('mouseup', onUp); window.removeEventListener('touchend', onUp);
      wrap.removeEventListener('wheel', onWheel); window.removeEventListener('resize', onResize);
    };
  }, [active]);

  const hs = hover ? S.sections.find(s => s.id === hover) : null;
  return (
    <div className="hero hero-orbit" ref={wrapRef}>
      <div className="ob-flood" style={{ background: hs ? (palette.colors[hs.id] || palette.colors.about)[0] : 'transparent', opacity: hs ? 1 : 0 }} />
      <div className="ob-marquee" aria-hidden="true">
        {[0, 1].map(r => (
          <div key={r} className={'ob-row ' + (r ? 'rev' : '')}>
            {Array.from({ length: 2 }).map((_, k) => (
              <span key={k}>{(hs ? hs.blurb : S.headline.join(' ')) + ' — '}{(hs ? hs.blurb : S.headline.join(' ')) + ' — '}</span>
            ))}
          </div>
        ))}
      </div>
      <div className="ob-system" ref={sysRef}>
        <div className="ob-sun">
          <image-slot id="photo-orbit" src={window.MuzieStore?.getMedia('photo-orbit')} shape="circle" placeholder="your photo"></image-slot>
          <RingText text={`${roles.join(' ✱ ')} ✱ `} />
        </div>
        <div className="ob-ring" />
        {S.sections.map((s, i) => {
          const [c, fg] = palette.colors[s.id] || palette.colors.about;
          return (
            <button key={s.id} className={'planet planet-' + (i % 3)} ref={el => planetsRef.current[i] = el}
              style={{ background: c, color: fg }} data-cursor="open"
              onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)}
              onClick={e => onOpen(s.id, e.clientX, e.clientY)}>
              <span className="mono">0{i + 1}</span>
              <b>{s.label.toLowerCase()}</b>
            </button>
          );
        })}
      </div>
      <h1 className="ob-name" aria-label={S.name}>
        {S.name.split('').map((ch, i) => <span key={i} style={{ animationDelay: i * 60 + 'ms' }}>{ch}</span>)}
      </h1>
      <div className="ob-hint mono">{S.orbitHint}</div>
    </div>
  );
}

Object.assign(window, { HeroOrbit });
