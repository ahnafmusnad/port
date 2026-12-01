// Shared content store for the portfolio and admin dashboard.
// Supabase is the source of truth when configured; localStorage is the offline cache.
(() => {
  const STORAGE_KEY = 'muzie-content-studio-v1';
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const defaultSite = clone(window.SITE);
  const defaultPalettes = clone(window.PALETTES);
  const defaultPrefs = { hero: 'toybox', palette: 'candy', cursor: true, showLoader: true };
  const knownSectionIds = new Set(defaultSite.sections.map((section) => section.id));
  const SUPABASE_TABLE = 'muzie_site_content';
  let supabaseClient = null;
  let cloudWriteQueue = Promise.resolve();

  try {
    const config = window.MUZIE_SUPABASE_CONFIG;
    if (config && config.url && config.publishableKey && window.supabase?.createClient) {
      supabaseClient = window.supabase.createClient(config.url, config.publishableKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      });
    }
  } catch (error) {
    console.warn('Supabase client could not be initialized:', error);
  }

  function merge(base, override) {
    if (Array.isArray(base)) return Array.isArray(override) ? clone(override) : clone(base);
    if (base && typeof base === 'object') {
      const next = {};
      const source = override && typeof override === 'object' && !Array.isArray(override) ? override : {};
      Object.keys(base).forEach((key) => {
        next[key] = merge(base[key], source[key]);
      });
      Object.keys(source).forEach((key) => {
        if (!Object.prototype.hasOwnProperty.call(base, key)) next[key] = clone(source[key]);
      });
      return next;
    }
    return override === undefined ? base : override;
  }

  function slug(value, fallback) {
    const result = String(value || '').toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);
    return result || fallback;
  }

  function normalize(input) {
    const data = merge({
      site: defaultSite,
      palettes: defaultPalettes,
      prefs: defaultPrefs,
      media: {},
    }, input || {});

    const site = data.site;
    site.name = String(site.name == null ? defaultSite.name : site.name).slice(0, 48);
    site.roles = Array.isArray(site.roles) ? site.roles.map(String).filter(Boolean) : [];
    site.headline = Array.isArray(site.headline) ? site.headline.map(String) : [];
    site.sections = Array.isArray(site.sections) ? site.sections : [];
    site.customSections = Array.isArray(site.customSections) ? site.customSections : [];
    site.customSections = site.customSections.map((section, index) => ({
      id: slug(section.id, `custom-${index + 1}`),
      intro: String(section.intro || ''),
      items: Array.isArray(section.items) ? section.items.map((item, itemIndex) => ({
        id: slug(item.id, `item-${itemIndex + 1}`),
        title: String(item.title || ''),
        desc: String(item.desc || ''),
        url: String(item.url || ''),
      })) : [],
    }));
    const customIds = new Set(site.customSections.map((section) => section.id));
    const seenSectionIds = new Set();
    site.sections = site.sections.filter((section) => {
      if (!section || typeof section !== 'object') return false;
      const id = String(section.id || '');
      const allowed = knownSectionIds.has(id) || customIds.has(id);
      if (!allowed || seenSectionIds.has(id)) return false;
      seenSectionIds.add(id);
      section.id = id;
      section.label = String(section.label || id);
      section.word = String(section.word || section.label).slice(0, 48);
      section.blurb = String(section.blurb || '').slice(0, 160);
      return true;
    });
    if (!site.sections.length) site.sections = clone(defaultSite.sections);

    site.about = site.about || clone(defaultSite.about);
    site.about.intro = String(site.about.intro || '');
    site.about.paras = Array.isArray(site.about.paras) ? site.about.paras.map(String) : [];
    site.about.facts = Array.isArray(site.about.facts) ? site.about.facts.map((fact) => [String(fact[0] || ''), String(fact[1] || '')]) : [];
    site.achievements = Array.isArray(site.achievements) ? site.achievements : [];
    site.skills = Array.isArray(site.skills) ? site.skills.map((group, groupIndex) => ({
      group: String(group.group || `Group ${groupIndex + 1}`),
      items: Array.isArray(group.items) ? group.items.map((item) => [String(item[0] || ''), Math.max(1, Math.min(5, Number(item[1]) || 1))]) : [],
    })) : [];
    site.learning = Array.isArray(site.learning) ? site.learning.map(String) : [];
    site.projects = Array.isArray(site.projects) ? site.projects.map((project, index) => ({
      ...project,
      id: slug(project.id, `project-${slug(project.name, String(index + 1))}`),
      name: String(project.name || ''),
      year: String(project.year || ''),
      tags: Array.isArray(project.tags) ? project.tags.map(String) : [],
      desc: String(project.desc || ''),
      url: String(project.url || ''),
    })) : [];
    site.posts = Array.isArray(site.posts) ? site.posts.map((post) => ({
      ...post,
      date: String(post.date || ''),
      title: String(post.title || ''),
      mins: Math.max(1, Number(post.mins) || 1),
      tag: String(post.tag || ''),
      url: String(post.url || ''),
    })) : [];
    site.interests = Array.isArray(site.interests) ? site.interests.map(String) : [];
    site.contact = site.contact || clone(defaultSite.contact);
    site.contact.email = String(site.contact.email || '');
    site.contact.links = Array.isArray(site.contact.links) ? site.contact.links.map((link) => ({
      label: String(link.label || ''),
      handle: String(link.handle || ''),
      url: String(link.url || ''),
    })) : [];

    data.prefs = { ...defaultPrefs, ...(data.prefs || {}) };
    if (!['toybox', 'orbit', 'type'].includes(data.prefs.hero)) data.prefs.hero = defaultPrefs.hero;
    if (!data.palettes[data.prefs.palette]) data.prefs.palette = 'candy';
    data.prefs.cursor = Boolean(data.prefs.cursor);
    data.prefs.showLoader = Boolean(data.prefs.showLoader);

    Object.keys(defaultPalettes).forEach((paletteName) => {
      const palette = data.palettes[paletteName] || clone(defaultPalettes[paletteName]);
      const defaults = defaultPalettes[paletteName];
      palette.bg = String(palette.bg || defaults.bg);
      palette.ink = String(palette.ink || defaults.ink);
      palette.colors = palette.colors || {};
      Object.keys(defaults.colors).forEach((id) => {
        if (!Array.isArray(palette.colors[id]) || palette.colors[id].length < 2) {
          palette.colors[id] = clone(defaults.colors[id]);
        }
      });
      site.customSections.forEach((section) => {
        if (!Array.isArray(palette.colors[section.id])) {
          palette.colors[section.id] = clone(palette.colors.about || defaults.colors.about);
        }
      });
      data.palettes[paletteName] = palette;
    });

    data.media = data.media && typeof data.media === 'object' && !Array.isArray(data.media) ? data.media : {};
    Object.keys(data.media).forEach((key) => {
      const value = data.media[key];
      if (typeof value !== 'string' || !/^data:image\/(png|jpeg|webp|avif);base64,/i.test(value)) delete data.media[key];
    });
    return data;
  }

  function apply(data) {
    const normalized = normalize(data);
    window.MUZIE_STATE = normalized;
    window.SITE = normalized.site;
    window.PALETTES = normalized.palettes;
    return normalized;
  }

  function read() {
    let stored = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      stored = raw ? JSON.parse(raw) : null;
    } catch (error) {
      console.warn('Could not read saved Muzie content:', error);
    }
    return normalize(stored || {});
  }

  function save(data) {
    const normalized = normalize(data);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    apply(normalized);
    return normalized;
  }

  function reset() {
    window.localStorage.removeItem(STORAGE_KEY);
    return apply({ site: defaultSite, palettes: defaultPalettes, prefs: defaultPrefs, media: {} });
  }

  function updatePreferences(edits) {
    const current = read();
    current.prefs = { ...current.prefs, ...(edits || {}) };
    return save(current);
  }

  function missingSchema(error) {
    const message = String((error && error.message) || error || '').toLowerCase();
    return message.includes('could not find the table') || message.includes('does not exist') ||
      message.includes('schema cache') || message.includes('relation') && message.includes('not found');
  }

  async function loadCloud(timeoutMs = 3200) {
    if (!supabaseClient) return { configured: false, loaded: false, data: null, error: null };
    let timer;
    const request = supabaseClient.from(SUPABASE_TABLE).select('content, updated_at').eq('id', 'main').maybeSingle()
      .then(({ data, error }) => ({ data, error }))
      .catch((error) => ({ data: null, error }));
    const result = await Promise.race([
      request,
      new Promise((resolve) => { timer = setTimeout(() => resolve({ timeout: true, error: new Error('Supabase request timed out.') }), timeoutMs); }),
    ]);
    clearTimeout(timer);
    if (result.timeout || result.error) {
      return { configured: true, loaded: false, data: null, error: result.error, setupMissing: missingSchema(result.error), timeout: !!result.timeout };
    }
    if (!result.data) return { configured: true, loaded: false, data: null, error: null, empty: true };
    const normalized = normalize(result.data.content || {});
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized)); } catch (_) { /* cloud remains usable if the local cache is full */ }
    apply(normalized);
    return { configured: true, loaded: true, data: normalized, updatedAt: result.data.updated_at || null, error: null };
  }

  async function checkAdmin(user) {
    if (!supabaseClient) return { allowed: false, configured: false, setupMissing: false };
    const email = String((user && user.email) || '').trim().toLowerCase();
    if (!email) return { allowed: false, configured: true, setupMissing: false, error: new Error('This account does not have an email address.') };
    const { data, error } = await supabaseClient.from('muzie_admins').select('email').eq('email', email).maybeSingle();
    if (error) return { allowed: false, configured: true, setupMissing: missingSchema(error), error };
    return { allowed: !!data, configured: true, setupMissing: false, email };
  }

  function saveCloud(data, user) {
    if (!supabaseClient) return Promise.reject(new Error('Supabase is not configured in this browser.'));
    if (!user || !user.id) return Promise.reject(new Error('Sign in with an allowlisted admin account before syncing.'));
    const content = normalize(data);
    const payload = { id: 'main', content, updated_by: user.id, updated_at: new Date().toISOString() };
    const write = async () => {
      const { error } = await supabaseClient.from(SUPABASE_TABLE).upsert(payload, { onConflict: 'id' });
      if (error) throw error;
      return { saved: true, updatedAt: payload.updated_at };
    };
    cloudWriteQueue = cloudWriteQueue.catch(() => {}).then(write);
    return cloudWriteQueue;
  }

  const initial = apply(read());
  window.MuzieStore = {
    key: STORAGE_KEY,
    defaults: { site: defaultSite, palettes: defaultPalettes, prefs: defaultPrefs, media: {} },
    read,
    save,
    reset,
    normalize,
    updatePreferences,
    client: supabaseClient,
    get configured() { return !!supabaseClient; },
    loadCloud,
    checkAdmin,
    saveCloud,
    getMedia: (key) => (window.MUZIE_STATE && window.MUZIE_STATE.media && window.MUZIE_STATE.media[key]) || '',
    get current() { return window.MUZIE_STATE || initial; },
  };
})();
