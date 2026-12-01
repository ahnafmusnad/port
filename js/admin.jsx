const ADMIN_NAV = [
  { group: 'Workspace', items: [{ id: 'overview', label: 'Overview', icon: '⌂' }] },
  { group: 'Your content', items: [
    { id: 'profile', label: 'Profile & story', icon: '◉' },
    { id: 'sections', label: 'Site sections', icon: '▤' },
    { id: 'achievements', label: 'Achievements', icon: '✳' },
    { id: 'skills', label: 'Skills', icon: '⌘' },
    { id: 'projects', label: 'Projects', icon: '↗' },
    { id: 'writing', label: 'Writing', icon: '≋' },
    { id: 'interests', label: 'Interests', icon: '✦' },
    { id: 'contact', label: 'Contact & links', icon: '↗' },
  ] },
  { group: 'Design', items: [
    { id: 'appearance', label: 'Appearance', icon: '◐' },
    { id: 'settings', label: 'Backup & settings', icon: '⚙' },
  ] },
];

const ADMIN_PAGE_INFO = {
  overview: ['Overview', 'A clear view of everything your portfolio is made of.'],
  profile: ['Profile & story', 'The first impression, your story, photos, and the details that make it yours.'],
  sections: ['Site sections', 'Choose what appears on the site, set the order, and shape each section.'],
  achievements: ['Achievements', 'Milestones, awards, and moments worth remembering.'],
  skills: ['Skills', 'Organize your craft into groups and show what you are learning now.'],
  projects: ['Projects', 'Keep your work portfolio up to date with images and links.'],
  writing: ['Writing', 'Manage the articles and notes visitors can browse.'],
  interests: ['Interests', 'The things you like beyond your work.'],
  contact: ['Contact & links', 'Make it easy for people to reach you and find you elsewhere.'],
  appearance: ['Appearance', 'Tune the home concept, color palettes, and little details.'],
  settings: ['Backup & settings', 'Export a backup, import one later, or restore the starter content.'],
};

const ADMIN_CLONE = value => JSON.parse(JSON.stringify(value));
const ADMIN_UID = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function adminMove(list, from, to) {
  const next = [...list];
  if (to < 0 || to >= next.length) return next;
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function AdminField({ label, value, onChange, help, placeholder, type = 'text', maxLength, min, max, step, rows = 4, autoComplete }) {
  return (
    <label className="admin-field">
      <span className="admin-field-label">{label}{help && <small>{help}</small>}</span>
      {type === 'textarea' ? (
        <textarea value={value == null ? '' : value} placeholder={placeholder} rows={rows} maxLength={maxLength}
          onChange={e => onChange(e.target.value)} />
      ) : (
        <input type={type} value={value == null ? '' : value} placeholder={placeholder} maxLength={maxLength}
          min={min} max={max} step={step} autoComplete={autoComplete}
          onChange={e => onChange(type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)} />
      )}
    </label>
  );
}

function AdminSelect({ label, value, onChange, options, help }) {
  return (
    <label className="admin-field">
      <span className="admin-field-label">{label}{help && <small>{help}</small>}</span>
      <select value={value} onChange={e => onChange(e.target.value)}>
        {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

function AdminSwitch({ label, checked, onChange, help }) {
  return (
    <label className="admin-switch-row">
      <span><strong>{label}</strong>{help && <small>{help}</small>}</span>
      <button type="button" className={'admin-switch' + (checked ? ' on' : '')} role="switch" aria-checked={checked}
        onClick={() => onChange(!checked)}><i /></button>
    </label>
  );
}

function AdminCard({ title, eyebrow, children, className = '', action }) {
  return (
    <section className={'admin-card ' + className}>
      {(title || action) && (
        <div className="admin-card-head">
          <div>{eyebrow && <span className="admin-eyebrow">{eyebrow}</span>}{title && <h2>{title}</h2>}</div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

function AdminAddButton({ children, onClick, secondary = false }) {
  return <button type="button" className={'admin-add' + (secondary ? ' secondary' : '')} onClick={onClick}><span>＋</span>{children}</button>;
}

function AdminDeleteButton({ onClick, label = 'Remove' }) {
  return <button type="button" className="admin-icon-button danger" aria-label={label} title={label} onClick={onClick}>×</button>;
}

function AdminMoveButtons({ index, total, onMove }) {
  return (
    <span className="admin-move-buttons">
      <button type="button" disabled={index === 0} aria-label="Move up" title="Move up" onClick={() => onMove(index - 1)}>↑</button>
      <button type="button" disabled={index === total - 1} aria-label="Move down" title="Move down" onClick={() => onMove(index + 1)}>↓</button>
    </span>
  );
}

function AdminTextList({ title, values, onChange, addLabel = 'Add item', placeholder = 'Type something…', multiline = false, emptyText = 'Nothing here yet.' }) {
  const list = Array.isArray(values) ? values : [];
  return (
    <div className="admin-list-editor">
      {title && <div className="admin-list-title">{title}<span>{list.length}</span></div>}
      {list.length === 0 && <p className="admin-empty-inline">{emptyText}</p>}
      {list.map((value, index) => (
        <div className={'admin-list-row' + (multiline ? ' multiline' : '')} key={index}>
          {multiline ? (
            <textarea value={value} rows="3" placeholder={placeholder} onChange={e => onChange(list.map((item, i) => i === index ? e.target.value : item))} />
          ) : (
            <input value={value} placeholder={placeholder} onChange={e => onChange(list.map((item, i) => i === index ? e.target.value : item))} />
          )}
          <AdminDeleteButton label="Remove item" onClick={() => onChange(list.filter((_, i) => i !== index))} />
        </div>
      ))}
      <AdminAddButton secondary onClick={() => onChange([...list, ''])}>{addLabel}</AdminAddButton>
    </div>
  );
}

function AdminFactList({ facts, onChange }) {
  const list = Array.isArray(facts) ? facts : [];
  return (
    <div className="admin-repeat-list">
      {list.length === 0 && <p className="admin-empty-inline">Add a few short details people can scan.</p>}
      {list.map(([key, value], index) => (
        <div className="admin-fact-row" key={index}>
          <input aria-label="Fact label" value={key} placeholder="label, e.g. based in" onChange={e => onChange(list.map((f, i) => i === index ? [e.target.value, value] : f))} />
          <input aria-label="Fact value" value={value} placeholder="value, e.g. Chattogram" onChange={e => onChange(list.map((f, i) => i === index ? [key, e.target.value] : f))} />
          <AdminDeleteButton label="Remove fact" onClick={() => onChange(list.filter((_, i) => i !== index))} />
        </div>
      ))}
      <AdminAddButton secondary onClick={() => onChange([...list, ['', '']])}>Add a fact</AdminAddButton>
    </div>
  );
}

async function adminCompressImage(file) {
  if (!file || !file.type.startsWith('image/')) throw new Error('Choose a PNG, JPEG, WebP, or AVIF image.');
  if (!window.createImageBitmap) throw new Error('This browser cannot resize images. Try a current version of Chrome, Firefox, or Safari.');
  const bitmap = await createImageBitmap(file);
  try {
    const maxDimension = 1400;
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.82);
  } finally {
    if (bitmap.close) bitmap.close();
  }
}

function AdminImageEditor({ title, note, value, onChange }) {
  const inputRef = React.useRef(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');
  const upload = async event => {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true);
    setError('');
    try { onChange(await adminCompressImage(file)); }
    catch (err) { setError(err.message || 'Could not read that image.'); }
    finally { setBusy(false); }
  };
  return (
    <div className="admin-media-card">
      <div className="admin-media-preview">
        {value ? <img src={value} alt="" /> : <div className="admin-media-placeholder"><span>＋</span><small>IMAGE</small></div>}
        {value && <span className="admin-media-ready">READY</span>}
      </div>
      <div className="admin-media-info">
        <div><strong>{title}</strong><p>{note}</p></div>
        <div className="admin-media-actions">
          <input ref={inputRef} className="admin-visually-hidden" type="file" accept="image/png,image/jpeg,image/webp,image/avif" onChange={upload} />
          <button type="button" className="admin-button small" onClick={() => inputRef.current?.click()} disabled={busy}>{busy ? 'Optimizing…' : value ? 'Replace image' : 'Upload image'}</button>
          {value && <button type="button" className="admin-text-button" onClick={() => { setError(''); onChange(''); }}>Remove</button>}
        </div>
        {error && <p className="admin-error">{error}</p>}
      </div>
    </div>
  );
}

function AdminOverview({ data, go, cloudUser }) {
  const site = data.site;
  const skillCount = site.skills.reduce((sum, group) => sum + group.items.length, 0);
  const stats = [
    ['Visible sections', site.sections.length, 'NAVIGATION'],
    ['Projects', site.projects.length, 'PORTFOLIO'],
    ['Articles', site.posts.length, 'WRITING'],
    ['Skills', skillCount, 'TOOLKIT'],
  ];
  const shortcuts = [
    ['profile', '01', 'Make it yours', 'Update your name, intro, location and photos.'],
    ['projects', '02', 'Show your work', 'Add projects, cover images, and live links.'],
    ['sections', '03', 'Shape the page', 'Reorder, hide, or create a new content section.'],
    ['appearance', '04', 'Set the mood', 'Pick a home concept and tune the colors.'],
  ];
  return (
    <>
      <section className="admin-welcome">
        <div className="admin-welcome-copy">
          <span className="admin-eyebrow"><i /> YOUR PORTFOLIO WORKSPACE</span>
          <h2>Your site,<br /><em>under control.</em></h2>
          <p>Edit the story, work, images, links, and look of your portfolio. {cloudUser ? 'Changes sync to Supabase as you edit.' : 'Changes save locally in this browser.'}</p>
          <button type="button" className="admin-button lime" onClick={() => go('profile')}>Start with your profile <span>↗</span></button>
        </div>
        <div className="admin-welcome-art" aria-hidden="true">
          <div className="admin-art-orbit orbit-one" /><div className="admin-art-orbit orbit-two" />
          <div className="admin-art-card art-main"><span className="mono">PORTFOLIO / 01</span><b>{site.name || 'Your name'}<i /></b><small>{site.headline.filter(Boolean).join(' ') || 'Your point of view, in one line.'}</small></div>
          <div className="admin-art-card art-float"><span>↗</span><b>{site.projects.length.toString().padStart(2, '0')}</b><small>PROJECTS</small></div>
          <span className="admin-art-spark">✳</span>
        </div>
      </section>

      <div className="admin-stat-grid">
        {stats.map(([label, value, tag], i) => <article className="admin-stat-card" key={label}>
          <span className="admin-stat-tag">{tag}<i>0{i + 1}</i></span>
          <strong>{String(value).padStart(2, '0')}</strong>
          <span>{label}</span>
        </article>)}
      </div>

      <div className="admin-dashboard-grid">
        <AdminCard title="Make it yours" eyebrow="A GOOD PLACE TO START" className="admin-shortcuts-card">
          <div className="admin-shortcut-list">
            {shortcuts.map(([id, number, title, desc]) => <button key={id} type="button" className="admin-shortcut" onClick={() => go(id)}>
              <span className="admin-shortcut-number">{number}</span><span className="admin-shortcut-copy"><strong>{title}</strong><small>{desc}</small></span><span className="admin-shortcut-arrow">↗</span>
            </button>)}
          </div>
        </AdminCard>
        <AdminCard title="Your current setup" eyebrow="LIVE CONFIGURATION" className="admin-setup-card">
          <div className="admin-setup-row"><span>Home concept</span><strong>{({ toybox: 'Toy box', orbit: 'Orbit', type: 'Type machine' })[data.prefs.hero]}</strong></div>
          <div className="admin-setup-row"><span>Color palette</span><strong className="admin-palette-label"><i style={{ background: data.palettes[data.prefs.palette].colors.about[0] }} />{data.prefs.palette}</strong></div>
          <div className="admin-setup-row"><span>Availability</span><strong><i className="admin-live-dot" />{site.available || 'Not set'}</strong></div>
          <div className="admin-setup-note"><span>↳</span><p>Want to change the look? Appearance has your hero, palette, loader, and cursor controls.</p></div>
          <button type="button" className="admin-inline-link" onClick={() => go('appearance')}>Open appearance settings <span>→</span></button>
        </AdminCard>
      </div>
      <div className="admin-local-note"><span>◌</span><p><strong>{cloudUser ? 'Synced to your Supabase project.' : 'Local-only workspace.'}</strong> {cloudUser ? 'The portfolio reads shared content from Supabase. Keep an exported backup as a safety copy.' : 'These changes stay in this browser and will not publish for other visitors. Connect Supabase or export a backup.'}</p><button type="button" onClick={() => go('settings')}>{cloudUser ? 'Cloud & backups' : 'Connect / backup'} ↗</button></div>
    </>
  );
}

function AdminProfile({ data, updateSite, updateData, notify }) {
  const site = data.site;
  const setAbout = change => updateSite(current => ({ ...current, about: { ...current.about, ...change } }));
  const setMedia = key => value => updateData(current => {
    const media = { ...current.media };
    if (value) media[key] = value; else delete media[key];
    return { ...current, media };
  });
  return (
    <div className="admin-page-grid">
      <div className="admin-editor-column">
        <AdminCard title="The basics" eyebrow="IDENTITY">
          <div className="admin-form-grid two-col">
            <AdminField label="Name / brand" value={site.name} maxLength={32} placeholder="Your name" onChange={value => updateSite({ name: value })} />
            <AdminField label="Based in" value={site.location} placeholder="City, country" onChange={value => updateSite({ location: value })} />
          </div>
          <AdminField label="Availability status" value={site.available} maxLength={48} placeholder="Open to new projects" onChange={value => updateSite({ available: value })} />
          <div className="admin-form-grid two-col">
            <AdminField label="Contact button label" value={site.ctaLabel} maxLength={24} placeholder="say hi" onChange={value => updateSite({ ctaLabel: value })} />
            <AdminField label="Hero greeting" value={site.greeting} maxLength={64} placeholder="( hello, world — I’m )" onChange={value => updateSite({ greeting: value })} />
          </div>
          <AdminField label="Home headline" value={site.headline.join('\n')} type="textarea" rows={3} help="Use a new line for each line. The portfolio joins these together where needed." placeholder={'I design, build\n& break things\nfor the internet.'}
            onChange={value => updateSite({ headline: value.split('\n') })} />
          <AdminField label="Short tagline" value={site.tagline} type="textarea" rows={2} placeholder="who makes things for the internet." onChange={value => updateSite({ tagline: value })} />
          <div className="admin-form-grid two-col">
            <AdminField label="Toy box helper" value={site.heroHint} type="textarea" rows={2} placeholder="Instructions shown on the toy box home" onChange={value => updateSite({ heroHint: value })} />
            <AdminField label="Toy box action" value={site.heroAction} maxLength={24} placeholder="shake it ↯" onChange={value => updateSite({ heroAction: value })} />
          </div>
          <AdminField label="Orbit helper" value={site.orbitHint} maxLength={80} placeholder="drag or scroll to spin · hover a planet" onChange={value => updateSite({ orbitHint: value })} />
          <AdminTextList title="Roles / rotating descriptors" values={site.roles} placeholder="designer" addLabel="Add a role" onChange={roles => updateSite({ roles })} />
        </AdminCard>

        <AdminCard title="Your story" eyebrow="ABOUT">
          <AdminField label="Short introduction" value={site.about.intro} type="textarea" rows={4} placeholder="A warm, human intro about you…" onChange={value => setAbout({ intro: value })} />
          <AdminTextList title="Story paragraphs" values={site.about.paras} multiline placeholder="Tell people a little more about what you do…" addLabel="Add a paragraph" onChange={paras => setAbout({ paras })} />
          <div className="admin-subsection">
            <div className="admin-list-title">Quick facts<span>{site.about.facts.length}</span></div>
            <AdminFactList facts={site.about.facts} onChange={facts => setAbout({ facts })} />
          </div>
        </AdminCard>
      </div>

      <div className="admin-editor-column">
        <AdminCard title="Profile photos" eyebrow="IMAGES" className="admin-profile-media-card">
          <p className="admin-card-intro">Each home concept has its own image slot. Upload the same photo to all three, or choose a different one for each.</p>
          <div className="admin-media-stack">
            <AdminImageEditor title="Toy box portrait" note="Circular photo on the physics home." value={data.media['photo-toybox'] || ''} onChange={setMedia('photo-toybox')} />
            <AdminImageEditor title="Orbit portrait" note="Photo at the center of the orbit." value={data.media['photo-orbit'] || ''} onChange={setMedia('photo-orbit')} />
            <AdminImageEditor title="Type machine portrait" note="Small photo above the type-led navigation." value={data.media['photo-type'] || ''} onChange={setMedia('photo-type')} />
            <AdminImageEditor title="About portrait" note="The larger portrait inside your About section." value={data.media['photo-about'] || ''} onChange={setMedia('photo-about')} />
          </div>
          <div className="admin-media-footnote"><span>↳</span> Images are resized and stored with your portfolio content. They sync to Supabase when you are signed in.</div>
        </AdminCard>
        <div className="admin-tip-card"><span className="admin-tip-icon">✳</span><div><strong>Keep it human.</strong><p>A specific detail or honest sentence is more memorable than a list of buzzwords.</p></div></div>
      </div>
    </div>
  );
}

function AdminSections({ data, updateSite, updateData, notify }) {
  const site = data.site;
  const standardSections = ADMIN_CLONE(window.MuzieStore.defaults.site.sections);
  const available = standardSections.filter(section => !site.sections.some(current => current.id === section.id));
  const [toAdd, setToAdd] = React.useState(available[0]?.id || '');
  const sectionPatch = (id, edits) => updateSite(current => ({ ...current, sections: current.sections.map(section => section.id === id ? { ...section, ...edits } : section) }));
  const moveSection = (index, nextIndex) => updateSite(current => ({ ...current, sections: adminMove(current.sections, index, nextIndex) }));
  const addStandard = () => {
    const fresh = standardSections.find(section => section.id === toAdd);
    if (!fresh) return;
    updateSite(current => ({ ...current, sections: [...current.sections, ADMIN_CLONE(fresh)] }));
    setToAdd(available.find(section => section.id !== toAdd)?.id || '');
    notify('Section added to your site');
  };
  const addCustom = () => {
    const id = ADMIN_UID('custom');
    const section = { id, label: 'New section', word: 'new ideas', blurb: 'Add a short description' };
    updateData(current => {
      const palettes = { ...current.palettes };
      Object.keys(palettes).forEach(name => {
        const palette = palettes[name];
        palettes[name] = { ...palette, colors: { ...palette.colors, [id]: [...(palette.colors.about || ['#ff5b3a', '#1b1714'])] } };
      });
      return {
        ...current,
        palettes,
        site: {
          ...current.site,
          sections: [...current.site.sections, section],
          customSections: [...(current.site.customSections || []), { id, intro: '', items: [] }],
        },
      };
    });
    notify('Custom section created');
  };
  const removeSection = id => {
    if (site.sections.length <= 1) { notify('Keep at least one section on your homepage.'); return; }
    updateSite(current => ({ ...current, sections: current.sections.filter(item => item.id !== id) }));
    notify('Section hidden; its content stays saved');
  };
  const deleteCustom = id => {
    const section = site.customSections.find(item => item.id === id);
    const isVisible = site.sections.some(item => item.id === id);
    if (isVisible && site.sections.length <= 1) { notify('Keep at least one section on your homepage.'); return; }
    if (!section || !window.confirm('Delete this custom section and all its cards? This cannot be undone.')) return;
    updateData(current => {
      const palettes = { ...current.palettes };
      Object.keys(palettes).forEach(name => {
        const colors = { ...palettes[name].colors };
        delete colors[id];
        palettes[name] = { ...palettes[name], colors };
      });
      return {
        ...current,
        palettes,
        site: {
          ...current.site,
          sections: current.site.sections.filter(item => item.id !== id),
          customSections: current.site.customSections.filter(item => item.id !== id),
        },
      };
    });
    notify('Custom section deleted');
  };
  const updateCustom = (id, update) => updateSite(current => ({
    ...current,
    customSections: current.customSections.map(section => section.id === id ? update(section) : section),
  }));
  const patchCustomItem = (sectionId, itemIndex, field, value) => updateCustom(sectionId, section => ({
    ...section,
    items: section.items.map((item, index) => index === itemIndex ? { ...item, [field]: value } : item),
  }));

  return (
    <div className="admin-page-grid">
      <div className="admin-editor-column">
        <AdminCard title="Your navigation" eyebrow="VISIBLE ON THE SITE" action={<span className="admin-count-pill">{site.sections.length} ACTIVE</span>}>
          <p className="admin-card-intro">These sections appear across every home concept. Drag-free ordering controls the sequence visitors see. Remove a section to hide it; its saved content stays in your dashboard.</p>
          <div className="admin-section-list">
            {site.sections.map((section, index) => (
              <div className="admin-section-row" key={section.id}>
                <span className="admin-section-index">{String(index + 1).padStart(2, '0')}</span>
                <div className="admin-section-fields">
                  <div className="admin-form-grid two-col">
                    <AdminField label="Navigation label" value={section.label} maxLength={32} placeholder="About" onChange={value => sectionPatch(section.id, { label: value })} />
                    <AdminField label="Big title" value={section.word} maxLength={48} placeholder="about me" onChange={value => sectionPatch(section.id, { word: value })} />
                  </div>
                  <AdminField label="Short description" value={section.blurb} maxLength={120} placeholder="who I am, in a nutshell" onChange={value => sectionPatch(section.id, { blurb: value })} />
                </div>
                <div className="admin-section-actions"><AdminMoveButtons index={index} total={site.sections.length} onMove={next => moveSection(index, next)} /><AdminDeleteButton label="Hide section" onClick={() => removeSection(section.id)} /></div>
              </div>
            ))}
          </div>
          <div className="admin-add-section-row">
            {available.length > 0 ? <>
              <select value={toAdd} onChange={e => setToAdd(e.target.value)} aria-label="Choose a section to add">
                {available.map(section => <option key={section.id} value={section.id}>{section.label}</option>)}
              </select>
              <AdminAddButton onClick={addStandard}>Add existing section</AdminAddButton>
            </> : <span className="admin-all-sections">All built-in sections are already available.</span>}
            <AdminAddButton secondary onClick={addCustom}>Create custom section</AdminAddButton>
          </div>
        </AdminCard>
      </div>

      <div className="admin-editor-column">
        <AdminCard title="Custom section content" eyebrow="YOUR OWN CONTENT">
          {site.customSections.length === 0 && <div className="admin-empty-state"><span>✳</span><strong>Make room for something new.</strong><p>Add a custom section and give it a headline, an intro, and as many content cards as you need.</p></div>}
          {site.customSections.map((section, sectionIndex) => {
            const nav = site.sections.find(item => item.id === section.id);
            return <div className="admin-custom-editor" key={section.id}>
              <div className="admin-record-head"><div><span className="admin-record-index">CUSTOM / {String(sectionIndex + 1).padStart(2, '0')}</span><strong>{nav?.label || 'Hidden custom section'}</strong></div>
                <div className="admin-record-controls">{!nav && <button type="button" className="admin-text-button" onClick={() => updateSite(current => ({ ...current, sections: [...current.sections, { id: section.id, label: 'New section', word: 'new ideas', blurb: 'Add a short description' }] }))}>Show on site ↗</button>}
                  <AdminDeleteButton label="Delete custom section and all content" onClick={() => deleteCustom(section.id)} />
                </div>
              </div>
              <AdminField label="Section introduction" value={section.intro} type="textarea" rows={3} placeholder="A short intro for this section…" onChange={value => updateCustom(section.id, current => ({ ...current, intro: value }))} />
              <div className="admin-list-title">Content cards<span>{section.items.length}</span></div>
              {section.items.map((item, itemIndex) => <div className="admin-mini-record" key={item.id || itemIndex}>
                <div className="admin-mini-record-head"><strong>Card {String(itemIndex + 1).padStart(2, '0')}</strong><AdminDeleteButton label="Remove card" onClick={() => updateCustom(section.id, current => ({ ...current, items: current.items.filter((_, i) => i !== itemIndex) }))} /></div>
                <div className="admin-form-grid two-col">
                  <AdminField label="Card title" value={item.title} placeholder="A thing I want to share" onChange={value => patchCustomItem(section.id, itemIndex, 'title', value)} />
                  <AdminField label="Link (optional)" value={item.url} placeholder="https://…" onChange={value => patchCustomItem(section.id, itemIndex, 'url', value)} />
                </div>
                <AdminField label="Description" value={item.desc} type="textarea" rows={3} placeholder="Write a little more about it…" onChange={value => patchCustomItem(section.id, itemIndex, 'desc', value)} />
              </div>)}
              <AdminAddButton secondary onClick={() => updateCustom(section.id, current => ({ ...current, items: [...current.items, { id: ADMIN_UID('card'), title: '', desc: '', url: '' }] }))}>Add content card</AdminAddButton>
            </div>;
          })}
        </AdminCard>
        <div className="admin-tip-card"><span className="admin-tip-icon">↕</span><div><strong>Built for your current page.</strong><p>Built-in sections use their matching layouts. Custom sections give you flexible text-and-card blocks.</p></div></div>
      </div>
    </div>
  );
}

function AdminAchievements({ data, updateSite, notify }) {
  const list = data.site.achievements;
  const setList = next => updateSite({ achievements: next });
  return (
    <AdminCard title="Milestones & recognition" eyebrow="ACHIEVEMENTS" action={<span className="admin-count-pill">{list.length} ITEMS</span>}>
      <p className="admin-card-intro">Add the things you are proud of. New items appear in order from top to bottom.</p>
      {list.length === 0 && <div className="admin-empty-state"><span>✳</span><strong>No milestones yet.</strong><p>Add an award, launch, learning milestone, or small win.</p></div>}
      <div className="admin-record-list">
        {list.map((item, index) => <div className="admin-record-card" key={index}>
          <div className="admin-record-head"><div><span className="admin-record-index">MILESTONE / {String(index + 1).padStart(2, '0')}</span><strong>{item.title || 'Untitled milestone'}</strong></div>
            <div className="admin-record-controls"><AdminMoveButtons index={index} total={list.length} onMove={next => setList(adminMove(list, index, next))} /><AdminDeleteButton label="Remove achievement" onClick={() => setList(list.filter((_, i) => i !== index))} /></div>
          </div>
          <div className="admin-form-grid two-col"><AdminField label="Year" value={item.year} maxLength={16} placeholder="2026" onChange={value => setList(list.map((entry, i) => i === index ? { ...entry, year: value } : entry))} /><AdminField label="Title" value={item.title} placeholder="Hackathon winner" onChange={value => setList(list.map((entry, i) => i === index ? { ...entry, title: value } : entry))} /></div>
          <AdminField label="Why it matters" value={item.desc} type="textarea" rows={3} placeholder="A short line about what you did…" onChange={value => setList(list.map((entry, i) => i === index ? { ...entry, desc: value } : entry))} />
        </div>)}
      </div>
      <AdminAddButton onClick={() => { setList([...list, { year: String(new Date().getFullYear()), title: '', desc: '' }]); notify('Achievement added'); }}>Add an achievement</AdminAddButton>
    </AdminCard>
  );
}

function AdminSkills({ data, updateSite, notify }) {
  const groups = data.site.skills;
  const setGroups = next => updateSite({ skills: next });
  return (
    <div className="admin-page-grid">
      <div className="admin-editor-column">
        <AdminCard title="Skill groups" eyebrow="YOUR TOOLKIT" action={<span className="admin-count-pill">{groups.reduce((sum, group) => sum + group.items.length, 0)} SKILLS</span>}>
          <p className="admin-card-intro">Give each group a name, add as many skills as you like, and set a confidence level from one to five.</p>
          {groups.map((group, groupIndex) => <div className="admin-skill-group" key={groupIndex}>
            <div className="admin-record-head"><div><span className="admin-record-index">GROUP / {String(groupIndex + 1).padStart(2, '0')}</span><strong>{group.group || 'Untitled group'}</strong></div>
              <div className="admin-record-controls"><AdminMoveButtons index={groupIndex} total={groups.length} onMove={next => setGroups(adminMove(groups, groupIndex, next))} /><AdminDeleteButton label="Remove skill group" onClick={() => setGroups(groups.filter((_, i) => i !== groupIndex))} /></div>
            </div>
            <AdminField label="Group name" value={group.group} placeholder="Design" onChange={value => setGroups(groups.map((item, i) => i === groupIndex ? { ...item, group: value } : item))} />
            <div className="admin-skill-list">
              {group.items.map(([name, level], itemIndex) => <div className="admin-skill-row" key={itemIndex}>
                <input value={name} aria-label="Skill name" placeholder="Skill name" onChange={e => setGroups(groups.map((item, gi) => gi !== groupIndex ? item : ({ ...item, items: item.items.map((skill, si) => si === itemIndex ? [e.target.value, level] : skill) })))} />
                <span className="admin-skill-level-label">LEVEL</span>
                <select value={level} aria-label="Skill level" onChange={e => setGroups(groups.map((item, gi) => gi !== groupIndex ? item : ({ ...item, items: item.items.map((skill, si) => si === itemIndex ? [name, Number(e.target.value)] : skill) })))}>
                  {[1, 2, 3, 4, 5].map(value => <option key={value} value={value}>{value} / 5</option>)}
                </select>
                <AdminDeleteButton label="Remove skill" onClick={() => setGroups(groups.map((item, gi) => gi !== groupIndex ? item : ({ ...item, items: item.items.filter((_, si) => si !== itemIndex) })))} />
              </div>)}
              <AdminAddButton secondary onClick={() => setGroups(groups.map((item, i) => i === groupIndex ? { ...item, items: [...item.items, ['', 3]] } : item))}>Add a skill</AdminAddButton>
            </div>
          </div>)}
          <AdminAddButton onClick={() => { setGroups([...groups, { group: 'New group', items: [] }]); notify('Skill group added'); }}>Add a skill group</AdminAddButton>
        </AdminCard>
      </div>
      <div className="admin-editor-column">
        <AdminCard title="Currently learning" eyebrow="IN PROGRESS">
          <p className="admin-card-intro">A small, honest list of what you are exploring right now.</p>
          <AdminTextList values={data.site.learning} placeholder="Rust" addLabel="Add something you are learning" onChange={learning => updateSite({ learning })} />
        </AdminCard>
        <div className="admin-tip-card"><span className="admin-tip-icon">●</span><div><strong>Keep the levels useful.</strong><p>The site shows a five-dot scale next to each skill. A level is a visual cue, not a formal score.</p></div></div>
      </div>
    </div>
  );
}

function AdminProjects({ data, updateSite, updateData, notify }) {
  const projects = data.site.projects;
  const setProjects = next => updateSite({ projects: next });
  const setProjectMedia = (id, value) => updateData(current => {
    const key = `project-${id}`;
    const media = { ...current.media };
    if (value) media[key] = value; else delete media[key];
    return { ...current, media };
  });
  const removeProject = (index) => updateData(current => {
    const project = current.site.projects[index];
    const media = { ...current.media };
    delete media[`project-${project?.id || index}`];
    return { ...current, media, site: { ...current.site, projects: current.site.projects.filter((_, i) => i !== index) } };
  });
  return (
    <AdminCard title="Selected work" eyebrow="PROJECTS" action={<span className="admin-count-pill">{projects.length} PROJECTS</span>}>
      <p className="admin-card-intro">Add a clear title, one line about the work, tags, and a link. A cover image makes the project panel feel complete.</p>
      {projects.length === 0 && <div className="admin-empty-state"><span>↗</span><strong>Your next project goes here.</strong><p>Add the work you want people to see first.</p></div>}
      <div className="admin-project-list">
        {projects.map((project, index) => <div className="admin-project-card" key={project.id || index}>
          <div className="admin-record-head"><div><span className="admin-record-index">PROJECT / {String(index + 1).padStart(2, '0')}</span><strong>{project.name || 'Untitled project'}</strong></div>
            <div className="admin-record-controls"><AdminMoveButtons index={index} total={projects.length} onMove={next => setProjects(adminMove(projects, index, next))} /><AdminDeleteButton label="Remove project" onClick={() => removeProject(index)} /></div>
          </div>
          <div className="admin-project-layout">
            <div className="admin-project-fields">
              <div className="admin-form-grid two-col"><AdminField label="Project name" value={project.name} placeholder="A project name" onChange={value => setProjects(projects.map((item, i) => i === index ? { ...item, name: value } : item))} /><AdminField label="Year" value={project.year} placeholder="2026" onChange={value => setProjects(projects.map((item, i) => i === index ? { ...item, year: value } : item))} /></div>
              <AdminField label="Description" value={project.desc} type="textarea" rows={3} placeholder="What does it do? What was your part?" onChange={value => setProjects(projects.map((item, i) => i === index ? { ...item, desc: value } : item))} />
              <AdminField label="Tags" value={project.tags.join(', ')} placeholder="web app, design, open source" help="Separate each tag with a comma." onChange={value => setProjects(projects.map((item, i) => i === index ? { ...item, tags: value.split(',').map(tag => tag.trim()).filter(Boolean) } : item))} />
              <AdminField label="Project link" value={project.url} placeholder="https://your-project.com" onChange={value => setProjects(projects.map((item, i) => i === index ? { ...item, url: value } : item))} />
            </div>
            <AdminImageEditor title="Project cover" note="Shown in the project preview." value={data.media[`project-${project.id || index}`] || ''} onChange={value => setProjectMedia(project.id || index, value)} />
          </div>
        </div>)}
      </div>
      <AdminAddButton onClick={() => {
        const id = ADMIN_UID('project');
        setProjects([...projects, { id, name: '', year: String(new Date().getFullYear()), tags: [], desc: '', url: '' }]);
        notify('Project added');
      }}>Add a project</AdminAddButton>
    </AdminCard>
  );
}

function AdminWriting({ data, updateSite, notify }) {
  const posts = data.site.posts;
  const setPosts = next => updateSite({ posts: next });
  return (
    <AdminCard title="Articles & notes" eyebrow="WRITING" action={<span className="admin-count-pill">{posts.length} POSTS</span>}>
      <p className="admin-card-intro">The first item is featured larger. Include an article URL to make a card open the real post.</p>
      {posts.length === 0 && <div className="admin-empty-state"><span>≋</span><strong>No writing added yet.</strong><p>Add a note, article, or link to something you have published.</p></div>}
      <div className="admin-record-list">
        {posts.map((post, index) => <div className="admin-record-card" key={index}>
          <div className="admin-record-head"><div><span className="admin-record-index">ARTICLE / {String(index + 1).padStart(2, '0')}{index === 0 ? ' · FEATURED' : ''}</span><strong>{post.title || 'Untitled article'}</strong></div>
            <div className="admin-record-controls"><AdminMoveButtons index={index} total={posts.length} onMove={next => setPosts(adminMove(posts, index, next))} /><AdminDeleteButton label="Remove article" onClick={() => setPosts(posts.filter((_, i) => i !== index))} /></div>
          </div>
          <AdminField label="Title" value={post.title} placeholder="What did you learn?" onChange={value => setPosts(posts.map((item, i) => i === index ? { ...item, title: value } : item))} />
          <div className="admin-form-grid three-col"><AdminField label="Date / issue" value={post.date} placeholder="Nov 2026" onChange={value => setPosts(posts.map((item, i) => i === index ? { ...item, date: value } : item))} /><AdminField label="Category" value={post.tag} placeholder="design" onChange={value => setPosts(posts.map((item, i) => i === index ? { ...item, tag: value } : item))} /><AdminField label="Read time (min)" type="number" min="1" max="999" value={post.mins} placeholder="5" onChange={value => setPosts(posts.map((item, i) => i === index ? { ...item, mins: value } : item))} /></div>
          <AdminField label="Article URL" value={post.url} placeholder="https://…" onChange={value => setPosts(posts.map((item, i) => i === index ? { ...item, url: value } : item))} />
        </div>)}
      </div>
      <AdminAddButton onClick={() => { setPosts([...posts, { date: '', title: '', mins: 5, tag: '', url: '' }]); notify('Article added'); }}>Add an article</AdminAddButton>
    </AdminCard>
  );
}

function AdminInterests({ data, updateSite }) {
  return (
    <AdminCard title="Things you love" eyebrow="OFF THE CLOCK" action={<span className="admin-count-pill">{data.site.interests.length} INTERESTS</span>}>
      <p className="admin-card-intro">A playful list of hobbies, fascinations, and the things that make you you.</p>
      <AdminTextList values={data.site.interests} placeholder="Film photography" addLabel="Add an interest" emptyText="Your interests will show as colorful stickers." onChange={interests => updateSite({ interests })} />
    </AdminCard>
  );
}

function AdminContact({ data, updateSite, notify }) {
  const links = data.site.contact.links;
  const setLinks = next => updateSite(current => ({ ...current, contact: { ...current.contact, links: next } }));
  return (
    <div className="admin-page-grid">
      <div className="admin-editor-column">
        <AdminCard title="Say hello" eyebrow="CONTACT">
          <p className="admin-card-intro">This address is shown as the main call to action on your Contact page.</p>
          <AdminField label="Email address" value={data.site.contact.email} type="email" placeholder="hello@example.com" autoComplete="email" onChange={email => updateSite(current => ({ ...current, contact: { ...current.contact, email } }))} />
          <div className="admin-contact-preview"><span className="mono">YOUR CONTACT CTA</span><strong>{data.site.contact.email || 'your@email.com'}</strong></div>
        </AdminCard>
        <div className="admin-tip-card"><span className="admin-tip-icon">↗</span><div><strong>Give every link a real destination.</strong><p>Paste a full URL such as https://github.com/you. Links without a URL stay visible but are not clickable.</p></div></div>
      </div>
      <div className="admin-editor-column">
        <AdminCard title="Social profiles" eyebrow="AROUND THE WEB" action={<span className="admin-count-pill">{links.length} LINKS</span>}>
          <p className="admin-card-intro">Add, remove, and reorder the places people can find you.</p>
          {links.map((link, index) => <div className="admin-record-card compact" key={index}>
            <div className="admin-record-head"><div><span className="admin-record-index">LINK / {String(index + 1).padStart(2, '0')}</span><strong>{link.label || 'New link'}</strong></div>
              <div className="admin-record-controls"><AdminMoveButtons index={index} total={links.length} onMove={next => setLinks(adminMove(links, index, next))} /><AdminDeleteButton label="Remove social link" onClick={() => setLinks(links.filter((_, i) => i !== index))} /></div>
            </div>
            <div className="admin-form-grid two-col"><AdminField label="Platform" value={link.label} placeholder="GitHub" onChange={value => setLinks(links.map((item, i) => i === index ? { ...item, label: value } : item))} /><AdminField label="Handle / display text" value={link.handle} placeholder="@yourname" onChange={value => setLinks(links.map((item, i) => i === index ? { ...item, handle: value } : item))} /></div>
            <AdminField label="Profile URL" value={link.url} placeholder="https://…" onChange={value => setLinks(links.map((item, i) => i === index ? { ...item, url: value } : item))} />
          </div>)}
          <AdminAddButton onClick={() => { setLinks([...links, { label: '', handle: '', url: '' }]); notify('Social link added'); }}>Add a link</AdminAddButton>
        </AdminCard>
      </div>
    </div>
  );
}

function AdminAppearance({ data, updateData, notify }) {
  const activePalette = data.prefs.palette;
  const palette = data.palettes[activePalette];
  const paletteLabels = { candy: 'Candy', night: 'Night', riso: 'Riso' };
  const setPref = (key, value) => updateData(current => ({ ...current, prefs: { ...current.prefs, [key]: value } }));
  const updatePalette = (field, value) => updateData(current => ({ ...current, palettes: { ...current.palettes, [activePalette]: { ...current.palettes[activePalette], [field]: value } } }));
  const updateSectionColor = (id, part, value) => updateData(current => {
    const active = current.palettes[activePalette];
    const old = active.colors[id] || active.colors.about;
    const colors = { ...active.colors, [id]: part === 'background' ? [value, old[1]] : [old[0], value] };
    return { ...current, palettes: { ...current.palettes, [activePalette]: { ...active, colors } } };
  });
  const heroOptions = [
    { value: 'toybox', label: 'Toy box — playful physics' },
    { value: 'orbit', label: 'Orbit — floating planets' },
    { value: 'type', label: 'Type machine — giant typography' },
  ];
  return (
    <div className="admin-page-grid">
      <div className="admin-editor-column">
        <AdminCard title="Home experience" eyebrow="FIRST IMPRESSION">
          <AdminSelect label="Home concept" value={data.prefs.hero} options={heroOptions} onChange={value => setPref('hero', value)} help="Visitors can open every section from any concept." />
          <div className="admin-palette-chooser">
            <span className="admin-field-label">Default palette<small>Choose the colors visitors see first.</small></span>
            <div className="admin-palette-options">
              {Object.keys(data.palettes).map(name => <button type="button" className={'admin-palette-option' + (activePalette === name ? ' selected' : '')} key={name} onClick={() => setPref('palette', name)}>
                <span className="admin-palette-swatches"><i style={{ background: data.palettes[name].bg }} /><i style={{ background: data.palettes[name].colors.about[0] }} /><i style={{ background: data.palettes[name].colors.projects[0] }} /><i style={{ background: data.palettes[name].ink }} /></span>
                <strong>{paletteLabels[name] || name}</strong><small>{activePalette === name ? 'SELECTED' : 'USE THIS'}</small>
              </button>)}
            </div>
          </div>
          <div className="admin-switch-stack">
            <AdminSwitch label="Custom cursor" help="Show the animated cursor on devices with a mouse." checked={data.prefs.cursor} onChange={value => setPref('cursor', value)} />
            <AdminSwitch label="Intro animation" help="Play the logo-writing intro when the site opens." checked={data.prefs.showLoader} onChange={value => setPref('showLoader', value)} />
          </div>
        </AdminCard>
        <AdminCard title={`${paletteLabels[activePalette] || activePalette} palette`} eyebrow="COLOR EDITOR">
          <p className="admin-card-intro">These colors are saved to the selected palette. Choose background and text colors for every visible section.</p>
          <div className="admin-form-grid two-col admin-base-colors">
            <AdminField label="Page background" type="color" value={palette.bg} onChange={value => updatePalette('bg', value)} />
            <AdminField label="Main text" type="color" value={palette.ink} onChange={value => updatePalette('ink', value)} />
          </div>
          <div className="admin-color-list">
            {data.site.sections.map((section, index) => {
              const colors = palette.colors[section.id] || palette.colors.about;
              return <div className="admin-color-row" key={section.id}>
                <span className="admin-color-name"><i style={{ background: colors[0] }} />{section.label || section.id}<small>{String(index + 1).padStart(2, '0')}</small></span>
                <label><span>BACKGROUND</span><input type="color" value={colors[0]} aria-label={`${section.label} background color`} onChange={e => updateSectionColor(section.id, 'background', e.target.value)} /></label>
                <label><span>TEXT</span><input type="color" value={colors[1]} aria-label={`${section.label} text color`} onChange={e => updateSectionColor(section.id, 'foreground', e.target.value)} /></label>
              </div>;
            })}
          </div>
          <div className="admin-palette-footer"><span>↳ Editing only the <strong>{paletteLabels[activePalette]}</strong> palette.</span><button type="button" className="admin-text-button" onClick={() => {
            updateData(current => ({ ...current, palettes: { ...current.palettes, [activePalette]: ADMIN_CLONE(window.MuzieStore.defaults.palettes[activePalette]) } }));
            notify(`${paletteLabels[activePalette]} palette restored`);
          }}>Reset palette colors</button></div>
        </AdminCard>
      </div>
      <div className="admin-editor-column">
        <div className="admin-appearance-preview" style={{ '--preview-bg': palette.bg, '--preview-ink': palette.ink, '--preview-accent': palette.colors.about[0] }}>
          <div className="admin-preview-header"><span className="admin-preview-mark">{data.site.name.slice(0, 1) || 'M'}</span><span>LIVE LOOK <i /></span></div>
          <div className="admin-preview-copy"><span className="mono">( HELLO, WORLD — I’M )</span><strong>{data.site.name || 'Your name'}<i /></strong><p>{data.site.headline.join(' ') || 'Your headline goes here.'}</p></div>
          <div className="admin-preview-chips">{data.site.sections.slice(0, 3).map((section, i) => <span key={section.id} style={{ background: (palette.colors[section.id] || palette.colors.about)[0] }}>{section.label.toLowerCase()}</span>)}</div>
          <small className="admin-preview-caption">A quick color preview · open the site for the full experience</small>
        </div>
        <div className="admin-tip-card"><span className="admin-tip-icon">◐</span><div><strong>Check the contrast.</strong><p>Every section has its own text color. Use the live site preview to make sure the text stays easy to read.</p></div></div>
      </div>
    </div>
  );
}

function AdminSettings({ data, cloudUser, cloudStatus, onExport, onImport, onReset, importRef, notify, onSignOut, onExitOffline }) {
  return (
    <div className="admin-page-grid">
      <div className="admin-editor-column">
        <AdminCard title="Back up your portfolio" eyebrow="PORTABLE CONTENT">
          <p className="admin-card-intro">Export your content, settings, and compressed images to one JSON file. Keep it somewhere safe before clearing your browser or moving to another device.</p>
          <div className="admin-backup-card"><div className="admin-backup-icon">↓</div><div><strong>Content backup</strong><p>Includes copy, section order, colors, preferences, and uploaded images.</p></div><button type="button" className="admin-button" onClick={onExport}>Export JSON</button></div>
          <div className="admin-backup-card"><div className="admin-backup-icon upload">↑</div><div><strong>Restore a backup</strong><p>Import a JSON backup created by this Content Studio.</p></div>
            <input ref={importRef} className="admin-visually-hidden" type="file" accept=".json,application/json" onChange={onImport} />
            <button type="button" className="admin-button secondary" onClick={() => importRef.current?.click()}>Choose file</button>
          </div>
          <div className="admin-warning"><span>!</span><p>Importing replaces the current portfolio content{cloudUser ? ' in this browser and Supabase' : ' in this browser'}. Export a backup first if you might want to return to it.</p></div>
        </AdminCard>
      </div>
      <div className="admin-editor-column">
        <AdminCard title="Storage & privacy" eyebrow={cloudUser ? 'SUPABASE CLOUD' : 'LOCAL WORKSPACE'}>
          <div className={'admin-storage-status' + (cloudUser && cloudStatus === 'error' ? ' needs-attention' : '')}><i /><div><strong>{cloudUser ? cloudStatus === 'synced' ? 'Synced to Supabase' : cloudStatus === 'error' ? 'Cloud sync needs attention' : 'Syncing your portfolio' : 'Saved in this browser'}</strong><p>{cloudUser ? `Signed in as ${cloudUser.email || 'your admin account'}` : 'This workspace is not connected to a Supabase session.'}</p></div></div>
          <div className="admin-storage-facts"><div><span>STORAGE</span><strong>{cloudUser ? 'Supabase · muzie_site_content' : 'Browser local storage'}</strong></div><div><span>MEDIA</span><strong>Compressed in content backup</strong></div><div><span>ACCESS</span><strong>{cloudUser ? 'Auth + allowlist + RLS' : 'Local-only mode'}</strong></div></div>
          <p className="admin-storage-disclaimer">{cloudUser ? 'The public portfolio reads the published content row. Only an authenticated email on the admin allowlist can write it.' : 'Local-only edits do not sync to Supabase or other devices.'}</p>
          {cloudUser ? <button type="button" className="admin-button secondary" onClick={onSignOut}>Sign out of Supabase</button> : <button type="button" className="admin-button secondary" onClick={onExitOffline}>Exit local-only mode</button>}
        </AdminCard>
        <AdminCard title="Restore starter content" eyebrow="DANGER ZONE" className="admin-danger-card">
          <p className="admin-card-intro">This permanently clears this browser's saved content and uploaded photos{cloudUser ? ' and replaces the Supabase portfolio with the starter content' : ''}.</p>
          <button type="button" className="admin-button danger-button" onClick={onReset}>Reset everything</button>
        </AdminCard>
        <div className="admin-settings-summary"><span className="mono">CURRENT SETUP</span><strong>{data.site.sections.length} sections · {data.site.projects.length} projects · {data.site.posts.length} articles</strong><button type="button" onClick={() => notify('Your content is saving automatically.')}>How saving works ↗</button></div>
      </div>
    </div>
  );
}

function AdminAccessScreen({ phase, message, hasSupabase, onSignIn, onRetry, onOffline, onSignOut }) {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [formError, setFormError] = React.useState('');
  const submit = async event => {
    event.preventDefault();
    setBusy(true);
    setFormError('');
    try { await onSignIn(email.trim(), password); }
    catch (error) { setFormError(error.message || 'Could not sign in. Check your email and password.'); }
    finally { setBusy(false); }
  };

  return (
    <main className="admin-access-shell">
      <section className="admin-access-brand">
        <a href="Muzie.html" className="admin-brand"><span className="admin-brand-mark">M<span>✳</span></span><span className="admin-brand-type"><strong>MUZIE</strong><small>CONTENT STUDIO</small></span></a>
        <div className="admin-access-brand-copy"><span className="admin-eyebrow"><i /> PRIVATE EDITOR ACCESS</span><h1>Your site.<br /><em>Your rules.</em></h1><p>One calm place to manage your portfolio, update your work, and keep every detail in sync.</p></div>
        <div className="admin-access-brand-bottom"><span>01 / CONTENT</span><span>02 / DESIGN</span><span>03 / PUBLISH</span></div>
        <div className="admin-access-decoration"><i /><i /><i /><b>✳</b></div>
      </section>
      <section className="admin-access-panel">
        <div className="admin-access-panel-top"><span>CONTENT STUDIO</span><span className={'admin-access-connection' + (hasSupabase ? ' connected' : '')}><i />{hasSupabase ? 'SUPABASE' : 'OFFLINE'}</span></div>
        <div className="admin-access-form-wrap">
          {phase === 'checking' ? <div className="admin-access-wait"><span className="admin-access-spinner" /><strong>Checking your workspace…</strong><p>Connecting securely to Supabase.</p></div> : null}
          {(phase === 'signed-out' || phase === 'unavailable') && <>
            <span className="admin-eyebrow">WELCOME BACK</span>
            <h2>Sign in to<br />your workspace.</h2>
            <p className="admin-access-intro">Use the email and password for the admin user you created in Supabase Authentication.</p>
            {message && phase === 'signed-out' && <div className="admin-access-message warning">{message}</div>}
            {phase === 'unavailable' && <div className="admin-access-message warning">Supabase could not be reached from this page. You can continue in local-only mode, or check the project setup.</div>}
            {formError && <div className="admin-access-message error">{formError}</div>}
            <form className="admin-access-form" onSubmit={submit}>
              <AdminField label="Email address" type="email" autoComplete="username" placeholder="you@example.com" value={email} onChange={setEmail} />
              <AdminField label="Password" type="password" autoComplete="current-password" placeholder="Your Supabase Auth password" value={password} onChange={setPassword} />
              <button className="admin-button lime admin-access-submit" type="submit" disabled={busy || !hasSupabase}>{busy ? 'Signing in…' : 'Sign in securely'}<span>↗</span></button>
            </form>
            <p className="admin-access-footnote">Create admin users in Supabase and allowlist their email in <code>public.muzie_admins</code>. There is no sign-up form here; disable public sign-ups in Supabase Auth settings.</p>
          </>}
          {phase === 'setup' && <>
            <span className="admin-eyebrow">ONE-TIME SETUP</span><h2>Finish connecting<br />your database.</h2>
            <div className="admin-access-message warning">{message || 'The required Supabase tables are not ready yet.'}</div>
            <ol className="admin-access-steps"><li>Open <code>supabase/schema.sql</code> from this project.</li><li>Verify the allowlist email matches your Supabase Auth email.</li><li>Run the SQL in Supabase → SQL Editor, then try again.</li></ol>
            <a className="admin-button" href="supabase/schema.sql" target="_blank" rel="noreferrer">Open schema.sql <span>↗</span></a>
            <button type="button" className="admin-text-button admin-access-retry" onClick={onRetry}>I ran the SQL — check again</button>
          </>}
          {phase === 'denied' && <>
            <span className="admin-eyebrow">ACCESS NOT ALLOWED</span><h2>This account<br />isn’t on the list.</h2>
            <div className="admin-access-message error">{message || 'Add this email to public.muzie_admins in Supabase SQL Editor to enable cloud editing.'}</div>
            <button type="button" className="admin-button secondary" onClick={onSignOut}>Sign out and use another account</button>
          </>}
          {phase === 'connection-error' && <>
            <span className="admin-eyebrow">DATABASE CONNECTION</span><h2>Couldn’t load<br />your content.</h2>
            <div className="admin-access-message error">{message || 'Check that the schema is installed and your Supabase project is online.'}</div>
            <button type="button" className="admin-button" onClick={onRetry}>Try again <span>↻</span></button>
          </>}
          <div className="admin-access-divider"><span />OR<span /></div>
          <button type="button" className="admin-access-offline" onClick={onOffline}>Continue in local-only mode <span>→</span></button>
          <p className="admin-access-local-note">Local-only changes stay in this browser and will not sync to Supabase.</p>
        </div>
        <div className="admin-access-panel-footer"><span>SECURED BY SUPABASE AUTH + ROW LEVEL SECURITY</span><a href="SUPABASE_SETUP.md" target="_blank" rel="noreferrer">Setup guide ↗</a></div>
      </section>
    </main>
  );
}

function AdminRoot() {
  const client = window.MuzieStore.client;
  const [session, setSession] = React.useState(null);
  const sessionRef = React.useRef(null);
  sessionRef.current = session;
  const [phase, setPhase] = React.useState(client ? 'checking' : 'unavailable');
  const [message, setMessage] = React.useState('');
  const [initialData, setInitialData] = React.useState(null);
  const [localOnly, setLocalOnly] = React.useState(false);
  const [retryTick, setRetryTick] = React.useState(0);

  React.useEffect(() => {
    if (!client) { setPhase('unavailable'); return; }
    let active = true;
    client.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) { setMessage(error.message); setPhase('signed-out'); return; }
      setSession(data.session || null);
      setPhase(data.session ? 'checking' : 'signed-out');
    }).catch(error => { if (active) { setMessage(error.message || 'Could not connect to Supabase Auth.'); setPhase('connection-error'); } });
    const { data } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession || null);
      if (!nextSession) { setLocalOnly(false); setPhase('signed-out'); }
      else setPhase('checking');
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [client]);

  const userId = session && session.user && session.user.id;
  React.useEffect(() => {
    if (localOnly) { setPhase('local'); return; }
    if (!client) { setPhase('unavailable'); return; }
    if (!userId) {
      if (phase !== 'unavailable' && phase !== 'connection-error') setPhase('signed-out');
      return;
    }
    let active = true;
    setPhase('checking');
    setMessage('');
    (async () => {
      const access = await window.MuzieStore.checkAdmin(sessionRef.current.user);
      if (!active) return;
      if (access.setupMissing) {
        setMessage('The admin allowlist table is missing. Run supabase/schema.sql after confirming the allowlist email at the bottom is correct.');
        setPhase('setup');
        return;
      }
      if (access.error) {
        setMessage(access.error.message || 'Could not verify this account against the admin allowlist.');
        setPhase('connection-error');
        return;
      }
      if (!access.allowed) {
        setMessage(`Add ${access.email || 'this email'} to public.muzie_admins in Supabase SQL Editor before signing in here.`);
        setPhase('denied');
        return;
      }
      const remote = await window.MuzieStore.loadCloud();
      if (!active) return;
      if (remote.error) {
        setMessage(remote.error.message || 'The portfolio content table could not be read.');
        setPhase(remote.setupMissing ? 'setup' : 'connection-error');
        return;
      }
      setInitialData(remote.data || window.MuzieStore.read());
      setPhase('authorized');
    })().catch(error => {
      if (active) { setMessage(error.message || 'Could not load your Supabase content.'); setPhase('connection-error'); }
    });
    return () => { active = false; };
  }, [client, userId, localOnly, retryTick]);

  const signIn = async (email, password) => {
    if (!client) throw new Error('Supabase is not configured.');
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    setSession(data.session || null);
    setLocalOnly(false);
    setMessage('');
  };
  const signOut = async () => {
    setLocalOnly(false);
    setInitialData(null);
    if (client) await client.auth.signOut();
    setSession(null);
    setPhase('signed-out');
  };
  const useOffline = () => {
    setInitialData(window.MuzieStore.read());
    setLocalOnly(true);
    setPhase('local');
  };
  const retry = async () => {
    setMessage('');
    setRetryTick(value => value + 1);
    if (!client) { setPhase('unavailable'); return; }
    const { data, error } = await client.auth.getSession();
    if (error) { setMessage(error.message); setPhase('connection-error'); return; }
    setSession(data.session || null);
    if (data.session) setPhase('checking'); else setPhase('signed-out');
  };

  if (phase === 'authorized') return <AdminApp key={`cloud-${userId}`} initialData={initialData} cloudUser={session.user} onSignOut={signOut} />;
  if (phase === 'local') return <AdminApp key="local-only" initialData={initialData || window.MuzieStore.read()} onExitOffline={() => { setLocalOnly(false); retry(); }} />;
  return <AdminAccessScreen phase={phase} message={message} hasSupabase={!!client} onSignIn={signIn} onRetry={retry} onOffline={useOffline} onSignOut={signOut} />;
}

function AdminApp({ initialData, cloudUser, onSignOut, onExitOffline }) {
  const [data, setData] = React.useState(() => initialData || window.MuzieStore.read());
  const dataRef = React.useRef(data);
  dataRef.current = data;
  const [activeTab, setActiveTab] = React.useState('overview');
  const [saveStatus, setSaveStatus] = React.useState('saved');
  const [cloudStatus, setCloudStatus] = React.useState(cloudUser ? 'syncing' : 'local');
  const [toast, setToast] = React.useState('');
  const [toastType, setToastType] = React.useState('');
  const importRef = React.useRef(null);
  const toastTimer = React.useRef(null);
  const currentInfo = ADMIN_PAGE_INFO[activeTab] || ADMIN_PAGE_INFO.overview;

  const updateData = React.useCallback(updater => {
    const previous = dataRef.current;
    const next = typeof updater === 'function' ? updater(previous) : updater;
    dataRef.current = next;
    setData(next);
    setSaveStatus('saving');
  }, []);
  const updateSite = React.useCallback(change => updateData(current => ({
    ...current,
    site: typeof change === 'function' ? change(current.site) : { ...current.site, ...change },
  })), [updateData]);
  const notify = React.useCallback((message, type = '') => {
    setToast(message);
    setToastType(type);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2800);
  }, []);

  React.useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        window.MuzieStore.save(data);
        if (active) setSaveStatus('saved');
      } catch (error) {
        console.error('Could not save the local portfolio cache:', error);
        if (active) {
          setSaveStatus('error');
          setToastType('error');
          setToast('Browser storage is full. Export a backup or remove a large image.');
        }
      }
      if (!cloudUser) {
        if (active) setCloudStatus('local');
        return;
      }
      if (active) setCloudStatus('syncing');
      try {
        await window.MuzieStore.saveCloud(data, cloudUser);
        if (active) setCloudStatus('synced');
      } catch (error) {
        console.error('Could not sync portfolio content to Supabase:', error);
        if (active) {
          setCloudStatus('error');
          setToastType('error');
          setToast(error.message || 'Supabase sync failed. Check your database policies.');
        }
      }
    }, 450);
    return () => { active = false; clearTimeout(timer); };
  }, [data, cloudUser && cloudUser.id]);

  React.useEffect(() => {
    const flush = () => {
      try { window.MuzieStore.save(dataRef.current); } catch (error) { console.warn('Could not save before leaving:', error); }
    };
    window.addEventListener('beforeunload', flush);
    return () => { window.removeEventListener('beforeunload', flush); clearTimeout(toastTimer.current); };
  }, []);

  React.useEffect(() => { document.title = `Content Studio — ${data.site.name || 'Portfolio'}`; }, [data.site.name]);

  const saveNow = () => {
    try {
      window.MuzieStore.save(dataRef.current);
      setSaveStatus('saved');
      return true;
    } catch (error) {
      setSaveStatus('error');
      notify('Storage is full. Export a backup or remove a large image.', 'error');
      return false;
    }
  };

  const previewSite = async event => {
    event.preventDefault();
    const preview = window.open('about:blank', '_blank');
    if (!preview) { notify('Allow pop-ups to open the portfolio preview.', 'error'); return; }
    preview.opener = null;
    saveNow();
    let useLocalPreview = !cloudUser;
    if (cloudUser) {
      setCloudStatus('syncing');
      try { await window.MuzieStore.saveCloud(dataRef.current, cloudUser); setCloudStatus('synced'); }
      catch (error) { useLocalPreview = true; setCloudStatus('error'); notify(error.message || 'Could not sync before previewing; opening your local draft.', 'error'); }
    }
    const previewUrl = new URL('Muzie.html', window.location.href);
    if (useLocalPreview) previewUrl.searchParams.set('local', '1');
    preview.location.href = previewUrl.toString();
  };

  const exportData = () => {
    const saved = saveNow();
    const payload = {
      format: 'muzie-content-studio',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: dataRef.current,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(dataRef.current.site.name || 'portfolio').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-content-backup.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(saved ? 'Backup downloaded' : 'Backup downloaded; browser storage is still full', saved ? '' : 'error');
  };

  const importData = async event => {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const incoming = parsed.data || parsed;
      if (!incoming.site || !incoming.palettes) throw new Error('That file is not a Content Studio backup.');
      const normalized = window.MuzieStore.normalize(incoming);
      updateData(normalized);
      setActiveTab('overview');
      notify('Backup imported successfully');
    } catch (error) {
      notify(error.message || 'Could not read that backup file.', 'error');
    }
  };

  const resetAll = () => {
    const warning = cloudUser
      ? 'Reset all saved text, settings, and images in this browser and replace the Supabase portfolio with the starter content? This cannot be undone.'
      : 'Reset all saved text, settings, and images in this browser? This cannot be undone.';
    if (!window.confirm(warning)) return;
    try {
      const restored = window.MuzieStore.reset();
      updateData(restored);
      setActiveTab('overview');
      notify('Starter content restored');
    } catch (error) {
      notify('Could not clear browser storage.', 'error');
    }
  };

  const saveLabel = saveStatus === 'saving' ? 'Saving changes…' : cloudUser ? cloudStatus === 'synced' ? 'Synced to Supabase' : cloudStatus === 'error' ? 'Cloud sync issue' : 'Syncing to Supabase…' : saveStatus === 'error' ? 'Browser storage full' : 'Saved locally';
  const pageContent = (() => {
    switch (activeTab) {
      case 'profile': return <AdminProfile data={data} updateSite={updateSite} updateData={updateData} notify={notify} />;
      case 'sections': return <AdminSections data={data} updateSite={updateSite} updateData={updateData} notify={notify} />;
      case 'achievements': return <AdminAchievements data={data} updateSite={updateSite} notify={notify} />;
      case 'skills': return <AdminSkills data={data} updateSite={updateSite} notify={notify} />;
      case 'projects': return <AdminProjects data={data} updateSite={updateSite} updateData={updateData} notify={notify} />;
      case 'writing': return <AdminWriting data={data} updateSite={updateSite} notify={notify} />;
      case 'interests': return <AdminInterests data={data} updateSite={updateSite} />;
      case 'contact': return <AdminContact data={data} updateSite={updateSite} notify={notify} />;
      case 'appearance': return <AdminAppearance data={data} updateData={updateData} notify={notify} />;
      case 'settings': return <AdminSettings data={data} cloudUser={cloudUser} cloudStatus={cloudStatus} onExport={exportData} onImport={importData} onReset={resetAll} importRef={importRef} notify={notify} onSignOut={onSignOut} onExitOffline={onExitOffline} />;
      default: return <AdminOverview data={data} go={setActiveTab} cloudUser={cloudUser} />;
    }
  })();

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a href="Muzie.html" className="admin-brand" onClick={previewSite}>
          <span className="admin-brand-mark">M<span>✳</span></span>
          <span className="admin-brand-type"><strong>MUZIE</strong><small>CONTENT STUDIO</small></span>
        </a>
        <div className="admin-workspace-label"><span className="admin-workspace-avatar">{(data.site.name || 'M').slice(0, 1).toUpperCase()}</span><span><strong>{data.site.name || 'Your portfolio'}</strong><small>Personal site</small></span><i>⌄</i></div>
        <nav className="admin-navigation" aria-label="Content Studio navigation">
          {ADMIN_NAV.map(group => <div className="admin-nav-group" key={group.group}>
            <span className="admin-nav-heading">{group.group}</span>
            {group.items.map(item => <button type="button" key={item.id} aria-label={item.label} title={item.label} className={'admin-nav-link' + (activeTab === item.id ? ' active' : '')} onClick={() => setActiveTab(item.id)}>
              <span className="admin-nav-icon">{item.icon}</span><span>{item.label}</span>{item.id === 'projects' && data.site.projects.length > 0 && <small>{data.site.projects.length}</small>}
            </button>)}
          </div>)}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-workspace-status"><i /><span>{cloudUser ? 'SUPABASE CLOUD' : 'LOCAL-ONLY MODE'}</span></div>
          <p>{cloudUser ? 'Changes sync to your Supabase project. Export a backup for safekeeping.' : 'Changes stay in this browser. Export a backup to move them elsewhere.'}</p>
          <button type="button" onClick={() => setActiveTab('settings')}>{cloudUser ? 'Cloud & backups' : 'Backup & settings'} <span>↗</span></button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb"><span>CONTENT STUDIO</span><b>/</b><strong>{currentInfo[0]}</strong></div>
          <div className="admin-top-actions">
            <span className={'admin-save-indicator ' + (cloudUser ? cloudStatus : saveStatus)}><i />{saveLabel}</span>
            {cloudUser ? <button type="button" className="admin-account-chip" onClick={onSignOut} title={`Signed in as ${cloudUser.email || 'admin'} · click to sign out`}><i />{cloudUser.email || 'Admin'} · sign out</button> : <button type="button" className="admin-account-chip local" onClick={onExitOffline} title="Exit local-only mode">LOCAL ONLY <span>×</span></button>}
            <button type="button" className="admin-button secondary export-top" onClick={exportData}>Export</button>
            <button type="button" className="admin-button preview-button" onClick={previewSite}>Preview site <span>↗</span></button>
          </div>
        </header>
        <div className="admin-page-wrap">
          <div className="admin-page-heading">
            <div><span className="admin-eyebrow">PORTFOLIO / {activeTab.toUpperCase()}</span><h1>{currentInfo[0]}</h1><p>{currentInfo[1]}</p></div>
            {activeTab !== 'overview' && <button type="button" className="admin-button secondary page-preview-button" onClick={exportData}>Export backup <span>↓</span></button>}
          </div>
          {pageContent}
          <footer className="admin-footer"><span>MUZIE CONTENT STUDIO <i>✳</i></span><span>Made to make it yours.</span></footer>
        </div>
      </main>
      {toast && <div className={'admin-toast' + (toastType === 'error' ? ' error' : '')} role="status"><span>{toastType === 'error' ? '!' : '✓'}</span>{toast}</div>}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('admin-root')).render(<AdminRoot />);
