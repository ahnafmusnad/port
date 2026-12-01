// Section panels — each opens as a colour circle expanding from where you clicked.

function Reveal({ i = 0, children, className = '', style }) {
  return <div className={'reveal ' + className} style={{ transitionDelay: 350 + i * 70 + 'ms', ...style }}>{children}</div>;
}

function safeContentHref(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  try {
    const parsed = new URL(raw, window.location.href);
    return ['https:', 'http:', 'mailto:', 'tel:'].includes(parsed.protocol) ? raw : '';
  } catch (_) { return ''; }
}

function AboutBody() {
  const A = window.SITE.about;
  return (
    <div className="sx-about">
      <Reveal i={0} className="sx-about-photo"><image-slot id="photo-about" src={window.MuzieStore?.getMedia('photo-about')} shape="rounded" radius="28" placeholder="portrait / candid shot"></image-slot></Reveal>
      <div>
        <Reveal i={1}><p className="sx-lead">{A.intro}</p></Reveal>
        {A.paras.map((p, i) => <Reveal key={i} i={2 + i}><p className="sx-p">{p}</p></Reveal>)}
        <Reveal i={4}>
          <dl className="sx-facts">
            {A.facts.map(([k, v]) => <div key={k}><dt className="mono">{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </Reveal>
      </div>
    </div>
  );
}

function AchievementsBody() {
  const list = window.SITE.achievements;
  return (
    <div className="sx-ach">
      {list.map((a, i) => (
        <Reveal key={i} i={i}>
          <div className="sx-ach-card" style={{ '--r': ((i * 37) % 7 - 3) + 'deg' }}>
            <span className="sx-ach-year">{a.year}</span>
            <h3>{a.title}</h3>
            <p>{a.desc}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

function SkillsBody() {
  const S = window.SITE;
  return (
    <div className="sx-skills">
      {S.skills.map((g, gi) => (
        <Reveal key={g.group} i={gi} className="sx-skill-group">
          <h3 className="mono">{g.group}</h3>
          <div className="sx-chips">
            {g.items.map(([name, lvl]) => (
              <span key={name} className="sx-chip" style={{ fontSize: 16 + lvl * 7 + 'px' }}>
                {name}<i className="mono">{'●'.repeat(lvl)}{'○'.repeat(5 - lvl)}</i>
              </span>
            ))}
          </div>
        </Reveal>
      ))}
      <Reveal i={3} className="sx-learning">
        <span className="mono">currently learning →</span> {S.learning.map(l => <span key={l} className="sx-chip ghost">{l}</span>)}
      </Reveal>
    </div>
  );
}

function ProjectsBody() {
  const list = window.SITE.projects;
  const [hov, setHov] = React.useState(0);
  return (
    <div className="sx-proj">
      <div className="sx-proj-list">
        {list.map((p, i) => (
          <Reveal key={p.id || i} i={i}>
            <a href={safeContentHref(p.url) || '#'} target={safeContentHref(p.url) ? '_blank' : undefined} rel={safeContentHref(p.url) ? 'noreferrer' : undefined}
             className={'sx-proj-row' + (hov === i ? ' on' : '')} onMouseEnter={() => setHov(i)} onClick={e => { if (!safeContentHref(p.url)) e.preventDefault(); }} data-cursor="view">
              <span className="mono">{p.year}</span>
              <h3>{p.name}</h3>
              <span className="sx-tags">{p.tags.map(t => <i key={t} className="mono">{t}</i>)}</span>
            </a>
          </Reveal>
        ))}
      </div>
      <Reveal i={2} className="sx-proj-preview">
        {list.map((p, i) => (
          <div key={p.id || i} className={'sx-proj-shot' + (hov === i ? ' on' : '')}>
            <image-slot id={'project-' + (p.id || i)} src={window.MuzieStore?.getMedia('project-' + (p.id || i))} shape="rounded" radius="20" placeholder={p.name + ' — screenshot'}></image-slot>
            <p className="sx-proj-desc">{p.desc}</p>
          </div>
        ))}
      </Reveal>
    </div>
  );
}

function BlogBody() {
  const posts = window.SITE.posts;
  return (
    <div className="sx-blog">
      {posts.map((p, i) => (
        <Reveal key={i} i={i}>
          <a href={safeContentHref(p.url) || '#'} target={safeContentHref(p.url) ? '_blank' : undefined} rel={safeContentHref(p.url) ? 'noreferrer' : undefined}
             onClick={e => { if (!safeContentHref(p.url)) e.preventDefault(); }} className={'sx-post' + (i === 0 ? ' big' : '')} data-cursor="read">
            <div className="sx-post-meta mono"><span>{p.date}</span><span>{p.tag}</span><span>{p.mins} min</span></div>
            <h3>{p.title}</h3>
            <span className="sx-post-arr">↗</span>
          </a>
        </Reveal>
      ))}
    </div>
  );
}

function InterestsBody({ palette }) {
  const items = window.SITE.interests;
  const cols = Object.values(palette.colors);
  return (
    <div className="sx-int">
      {items.map((t, i) => (
        <Reveal key={t} i={i} className="sx-int-wrap">
          <span className="sx-int-sticker" style={{ background: i % 3 === 0 ? 'var(--pfg)' : cols[(i * 3) % cols.length][0], color: i % 3 === 0 ? 'var(--pbg)' : cols[(i * 3) % cols.length][1], '--r': ((i * 53) % 17 - 8) + 'deg' }}>{t}</span>
        </Reveal>
      ))}
    </div>
  );
}

function ContactBody() {
  const C = window.SITE.contact;
  const [copied, setCopied] = React.useState(false);
  return (
    <div className="sx-contact">
      <Reveal i={0}>
        <button className="sx-email" data-cursor="copy" onClick={() => { navigator.clipboard && navigator.clipboard.writeText(C.email); setCopied(true); setTimeout(() => setCopied(false), 1600); }}>
          {C.email}
          <span className="sx-copied mono" style={{ opacity: copied ? 1 : 0 }}>copied ✓</span>
        </button>
      </Reveal>
      <div className="sx-links">
        {C.links.map((l, i) => (
          <Reveal key={l.label + i} i={1 + i}>
            <a href={safeContentHref(l.url) || '#'} target={safeContentHref(l.url) ? '_blank' : undefined} rel={safeContentHref(l.url) ? 'noreferrer' : undefined}
               onClick={e => { if (!safeContentHref(l.url)) e.preventDefault(); }} className="sx-link">
              <span>{l.label}</span><span className="mono">{l.handle}</span><span>↗</span>
            </a>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

function CustomSectionBody({ sectionId }) {
  const section = (window.SITE.customSections || []).find(item => item.id === sectionId);
  if (!section) return null;
  return (
    <div className="sx-custom">
      {section.intro && <Reveal i={0}><p className="sx-lead">{section.intro}</p></Reveal>}
      <div className="sx-custom-grid">
        {section.items.map((item, i) => {
          const href = safeContentHref(item.url);
          return (
            <Reveal key={item.id || i} i={i} className="sx-custom-card">
              <span className="mono">{String(i + 1).padStart(2, '0')}</span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
              {href && <a href={href} target="_blank" rel="noreferrer">Explore ↗</a>}
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}

const SECTION_BODIES = {
  about: AboutBody, achievements: AchievementsBody, skills: SkillsBody, projects: ProjectsBody,
  blog: BlogBody, interests: InterestsBody, contact: ContactBody,
};

function Panel({ openId, origin, palette, onClose, onGo }) {
  const S = window.SITE;
  const [shown, setShown] = React.useState(null);
  const [isOpen, setIsOpen] = React.useState(false);
  const ref = React.useRef(null);

  React.useEffect(() => {
    if (openId) {
      setShown(openId);
      requestAnimationFrame(() => requestAnimationFrame(() => setIsOpen(true)));
      if (ref.current) ref.current.scrollTop = 0;
    } else if (shown) {
      setIsOpen(false);
      const t = setTimeout(() => setShown(null), 750);
      return () => clearTimeout(t);
    }
  }, [openId]);

  React.useEffect(() => {
    const k = e => { if (e.key === 'Escape' && openId) onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [openId]);

  if (!shown) return null;
  const idx = S.sections.findIndex(s => s.id === shown);
  const sec = S.sections[idx];
  const next = S.sections[(idx + 1) % S.sections.length];
  const [bg, fg] = palette.colors[shown] || palette.colors.about;
  const Body = SECTION_BODIES[shown] || CustomSectionBody;
  return (
    <section ref={ref} className={'panel' + (isOpen ? ' open' : ' closing')} data-screen-label={'Panel ' + sec.label}
      style={{ '--pbg': bg, '--pfg': fg, '--px': origin.x + 'px', '--py': origin.y + 'px' }}>
      <button className="panel-close" onClick={onClose} aria-label="Close" data-cursor="close">×</button>
      <div className="panel-inner" key={shown}>
        <div className="panel-head">
          <Reveal i={0}><h2 className="panel-title"><span className="ix">0{idx + 1}</span>{sec.word}</h2></Reveal>
          <Reveal i={1}><p className="panel-blurb mono">{sec.blurb}</p></Reveal>
        </div>
        <Body palette={palette} sectionId={shown} />
        <div className="panel-foot">
          <span className="mono">next up</span>
          <button className="panel-next" onClick={e => onGo(next.id, e.clientX, e.clientY)} data-cursor="next">{next.word} →</button>
        </div>
      </div>
    </section>
  );
}

Object.assign(window, { Panel });
