// HERO A — "Toy Box": every section is a chunky physical toy.
// Drag & throw them, tap one to open it, tap empty space to spawn more toys.

function HeroToybox({ palette, onOpen, active }) {
  const wrapRef = React.useRef(null);
  const layerRef = React.useRef(null);
  const apiRef = React.useRef({});
  const S = window.SITE;
  const roles = S.roles.length ? S.roles : [S.name || 'maker'];

  React.useEffect(() => {
    if (!active) return;
    const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint, Events, Runner } = Matter;
    const wrap = wrapRef.current, layer = layerRef.current;
    let W = wrap.clientWidth, H = wrap.clientHeight;
    const mobile = W < 700;
    const unit = Math.min(W, H * 1.4) / (mobile ? 9 : 15);

    const engine = Engine.create({ gravity: { y: 1.1 } });
    const world = engine.world;
    const T = 400;
    let walls = [];
    const makeWalls = () => {
      walls.forEach(w => Composite.remove(world, w));
      walls = [
        Bodies.rectangle(W / 2, H + T / 2, W * 3, T, { isStatic: true }),
        Bodies.rectangle(-T / 2, H / 2 - 2000, T, H * 2 + 4000, { isStatic: true }),
        Bodies.rectangle(W + T / 2, H / 2 - 2000, T, H * 2 + 4000, { isStatic: true }),
      ];
      Composite.add(world, walls);
    };
    makeWalls();

    const items = [];
    const cols = palette.colors;
    const shapes = ['circle', 'square', 'pill', 'circle', 'square'];
    const glyphs = ['✱', '✦', '●', '◆', '+', '✺', '↗', '☺'];

    function addToy({ kind, label, id, x, y, color, fg, size }) {
      const el = document.createElement('div');
      let body, w, h;
      if (kind === 'section') {
        const fs = unit * (mobile ? .52 : .56);
        el.className = 'toy toy-section';
        const ix = document.createElement('span');
        ix.className = 'toy-ix mono';
        ix.textContent = '0' + (S.sections.findIndex(s => s.id === id) + 1);
        const text = document.createElement('span');
        text.className = 'toy-label';
        text.textContent = label;
        el.append(ix, text);
        el.style.fontSize = fs + 'px';
        el.style.visibility = 'hidden';
        layer.appendChild(el);
        w = el.offsetWidth; h = el.offsetHeight;
        body = Bodies.rectangle(x, y, w, h, { chamfer: { radius: h / 2 }, restitution: .35, friction: .3, density: .002 });
      } else {
        el.className = 'toy toy-' + kind;
        el.innerHTML = `<span>${glyphs[Math.floor(Math.random() * glyphs.length)]}</span>`;
        w = size; h = kind === 'pill' ? size * .5 : size;
        if (kind === 'pill') w = size * 1.4;
        el.style.width = w + 'px'; el.style.height = h + 'px'; el.style.fontSize = h * .45 + 'px';
        layer.appendChild(el);
        body = kind === 'circle'
          ? Bodies.circle(x, y, size / 2, { restitution: .6, friction: .2, density: .001 })
          : Bodies.rectangle(x, y, w, h, { chamfer: { radius: kind === 'pill' ? h / 2 : size * .18 }, restitution: .45, density: .001 });
      }
      el.style.background = color; el.style.color = fg;
      el.style.visibility = 'visible';
      Body.setAngle(body, (Math.random() - .5) * (kind === 'section' ? .5 : 1.2));
      Body.setAngularVelocity(body, (Math.random() - .5) * .1);
      body.plugin = { el, w, h, id };
      el.dataset.cursor = id ? 'open' : 'drag';
      Composite.add(world, body);
      items.push(body);
      return body;
    }

    // drop sections in, staggered
    const timers = [];
    S.sections.forEach((s, i) => {
      timers.push(setTimeout(() => {
        const [c, fg] = cols[s.id] || cols.about;
        addToy({ kind: 'section', label: s.label.toLowerCase(), id: s.id, x: W * (.15 + Math.random() * .7), y: -120 - i * 30, color: c, fg });
      }, 250 + i * 160));
    });
    const decoN = mobile ? 7 : 12;
    const colorList = Object.values(cols);
    for (let i = 0; i < decoN; i++) {
      timers.push(setTimeout(() => {
        const [c, fg] = colorList[i % colorList.length];
        addToy({ kind: shapes[i % shapes.length], x: W * (.08 + Math.random() * .84), y: -200, color: i % 4 === 3 ? palette.ink : c, fg: i % 4 === 3 ? palette.bg : fg, size: unit * (.7 + Math.random() * .7) });
      }, 1400 + i * 110));
    }

    // mouse
    const mouse = Mouse.create(wrap);
    mouse.pixelRatio = 1;
    // don't eat page wheel
    mouse.element.removeEventListener('wheel', mouse.mousewheel);
    mouse.element.removeEventListener('mousewheel', mouse.mousewheel);
    mouse.element.removeEventListener('DOMMouseScroll', mouse.mousewheel);
    const mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: .2, damping: .1, render: { visible: false } } });
    Composite.add(world, mc);

    let down = null;
    const onDown = e => {
      const p = e.touches ? e.touches[0] : e;
      const r = wrap.getBoundingClientRect();
      down = { x: p.clientX, y: p.clientY, t: performance.now(), body: Matter.Query.point(items, { x: p.clientX - r.left, y: p.clientY - r.top })[0] };
    };
    const onUp = e => {
      if (!down) return;
      const p = e.changedTouches ? e.changedTouches[0] : e;
      const moved = Math.hypot(p.clientX - down.x, p.clientY - down.y);
      const quick = performance.now() - down.t < 350;
      if (moved < 8 && quick) {
        if (down.body && down.body.plugin.id) {
          onOpen(down.body.plugin.id, p.clientX, p.clientY);
        } else if (down.body) {
          Body.setVelocity(down.body, { x: (Math.random() - .5) * 8, y: -14 });
          Body.setAngularVelocity(down.body, (Math.random() - .5) * .4);
        } else if (!e.target.closest('image-slot, button, a')) {
          const r = wrap.getBoundingClientRect();
          const [c, fg] = colorList[Math.floor(Math.random() * colorList.length)];
          const b = addToy({ kind: shapes[Math.floor(Math.random() * shapes.length)], x: p.clientX - r.left, y: p.clientY - r.top, color: c, fg, size: unit * (.5 + Math.random() * .6) });
          Body.setVelocity(b, { x: (Math.random() - .5) * 6, y: -6 });
          // cap toys
          const deco = items.filter(b => !b.plugin.id);
          if (deco.length > 40) { const old = deco[0]; Composite.remove(world, old); old.plugin.el.remove(); items.splice(items.indexOf(old), 1); }
        }
      }
      down = null;
    };
    wrap.addEventListener('mousedown', onDown);
    wrap.addEventListener('touchstart', onDown, { passive: true });
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchend', onUp);

    apiRef.current.shake = () => {
      items.forEach(b => {
        Body.setVelocity(b, { x: (Math.random() - .5) * 30, y: -10 - Math.random() * 22 });
        Body.setAngularVelocity(b, (Math.random() - .5) * .5);
      });
    };

    // tilt gravity on device motion
    const onOrient = e => {
      if (e.gamma == null) return;
      engine.gravity.x = Math.max(-1, Math.min(1, e.gamma / 35));
    };
    window.addEventListener('deviceorientation', onOrient);

    const runner = Runner.create();
    Runner.run(runner, engine);
    let raf;
    const sync = () => {
      for (const b of items) {
        // gentle self-righting so section labels stay readable
        if (b.plugin.id && mc.body !== b) {
          let a = ((b.angle + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
          if (Math.abs(a) > .35) Body.setAngularVelocity(b, b.angularVelocity - Math.sign(a) * .006);
        }
        const { el, w, h } = b.plugin;
        el.style.transform = `translate(${b.position.x - w / 2}px, ${b.position.y - h / 2}px) rotate(${b.angle}rad)`;
      }
      raf = requestAnimationFrame(sync);
    };
    raf = requestAnimationFrame(sync);

    const onResize = () => {
      W = wrap.clientWidth; H = wrap.clientHeight; makeWalls();
      items.forEach(b => { if (b.position.x > W) Body.setPosition(b, { x: W - 60, y: b.position.y }); });
    };
    window.addEventListener('resize', onResize);

    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf); Runner.stop(runner); Engine.clear(engine);
      wrap.removeEventListener('mousedown', onDown); wrap.removeEventListener('touchstart', onDown);
      window.removeEventListener('mouseup', onUp); window.removeEventListener('touchend', onUp);
      window.removeEventListener('resize', onResize); window.removeEventListener('deviceorientation', onOrient);
      Mouse.clearSourceEvents && Mouse.clearSourceEvents(mouse);
      layer.innerHTML = '';
    };
  }, [active, palette]);

  return (
    <div className="hero hero-toybox" ref={wrapRef}>
      <div className="tb-copy">
        <div className="tb-hello mono">{S.greeting}</div>
        <h1 className="tb-name">{S.name}<span className="tb-dot" /></h1>
        <p className="tb-line">{S.headline.join(' ')}</p>
        <div className="tb-hint mono">
          <span>{S.heroHint}</span>
          <button className="tb-shake mono" onClick={() => apiRef.current.shake && apiRef.current.shake()}>{S.heroAction}</button>
        </div>
      </div>
      <div className="tb-photo">
        <image-slot id="photo-toybox" src={window.MuzieStore?.getMedia('photo-toybox')} shape="circle" placeholder="your photo"></image-slot>
          <RingText text={`${roles.join(' ✱ ')} ✱ `} />
      </div>
      <div className="toy-layer" ref={layerRef} />
    </div>
  );
}

function RingText({ text }) {
  const id = React.useId().replace(/:/g, '');
  return (
    <svg className="ring-text" viewBox="0 0 200 200" aria-hidden="true">
      <defs><path id={id} d="M100,100 m-88,0 a88,88 0 1,1 176,0 a88,88 0 1,1 -176,0" /></defs>
      <text><textPath href={'#' + id} textLength="548">{text}</textPath></text>
    </svg>
  );
}

Object.assign(window, { HeroToybox, RingText });
