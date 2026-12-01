// ───────────────────────────────────────────────────────────────
//  All site copy lives here. Replace placeholders with your own.
// ───────────────────────────────────────────────────────────────
window.SITE = {
  name: 'Muzie',
  roles: ['designer', 'developer', 'storyteller', 'tinkerer'],
  location: 'Planet Earth',
  available: 'open to new things',
  ctaLabel: 'say hi',
  greeting: '( hello, world — I’m )',
  headline: ['I design, build', '& break things', 'for the internet.'],
  tagline: 'who makes things for the internet.',
  heroHint: '↓ drag · throw · tap a toy to open it · tap anywhere for more',
  heroAction: 'shake it ↯',
  orbitHint: 'drag or scroll to spin · hover a planet',

  sections: [
    { id: 'about',        label: 'About',        word: 'about me',     blurb: 'who I am, in a nutshell' },
    { id: 'achievements', label: 'Achievements', word: 'wins',         blurb: 'trophies, milestones & proud moments' },
    { id: 'skills',       label: 'Skills',       word: 'skills',       blurb: 'the toolbox I carry around' },
    { id: 'projects',     label: 'Projects',     word: 'projects',     blurb: 'things I\u2019ve made & shipped' },
    { id: 'blog',         label: 'Blog',         word: 'writing',      blurb: 'thoughts, notes & long reads' },
    { id: 'interests',    label: 'Interests',    word: 'obsessions',   blurb: 'what I do when I\u2019m not working' },
    { id: 'contact',      label: 'Contact',      word: 'say hi',       blurb: 'let\u2019s make something together' },
  ],

  about: {
    intro: 'Hey, I\u2019m Muzie \u2014 a curious maker who likes turning half-baked ideas into things people can actually touch.',
    paras: [
      'Write a few sentences here about what you do, how you got into it, and what drives you. Keep it human \u2014 this is the part people remember.',
      'A second paragraph for the fun stuff: where you\u2019re based, what you\u2019re working on right now, and what you want to do next.',
    ],
    facts: [
      ['based in', 'Your city'],
      ['currently', 'Building something new'],
      ['studying', 'Your field / school'],
      ['fuelled by', 'Coffee & curiosity'],
    ],
  },

  achievements: [
    { year: '2026', title: 'Achievement title', desc: 'One line on what you did and why it mattered.' },
    { year: '2025', title: 'Hackathon winner', desc: 'Built X in 48 hours with a team of 3.' },
    { year: '2025', title: 'Award or recognition', desc: 'Who gave it, and what it was for.' },
    { year: '2024', title: 'Big milestone', desc: '10k users, first client, published paper\u2026' },
    { year: '2023', title: 'Certification', desc: 'Name of the course or program.' },
    { year: '2022', title: 'Where it started', desc: 'The first thing you were proud of.' },
  ],

  skills: [
    { group: 'Design', items: [['UI / UX', 5], ['Figma', 5], ['Motion', 4], ['Branding', 3], ['Illustration', 3]] },
    { group: 'Code', items: [['JavaScript', 5], ['React', 5], ['TypeScript', 4], ['Node', 4], ['Python', 3], ['Three.js', 2]] },
    { group: 'Other', items: [['Writing', 4], ['Public speaking', 3], ['Product thinking', 4], ['Photography', 3]] },
  ],
  learning: ['Rust', 'Shaders', 'Japanese'],

  projects: [
    { id: 'project-one', name: 'Project One', year: '2026', tags: ['web app', 'react'], desc: 'A short line about what it does.', url: '' },
    { id: 'project-two', name: 'Project Two', year: '2025', tags: ['brand', 'motion'], desc: 'A short line about what it does.', url: '' },
    { id: 'project-three', name: 'Project Three', year: '2025', tags: ['mobile', 'ux'], desc: 'A short line about what it does.', url: '' },
    { id: 'project-four', name: 'Project Four', year: '2024', tags: ['open source'], desc: 'A short line about what it does.', url: '' },
    { id: 'project-five', name: 'Project Five', year: '2023', tags: ['experiment', 'webgl'], desc: 'A short line about what it does.', url: '' },
  ],

  posts: [
    { date: 'Nov 2026', title: 'Your latest blog post title goes here', mins: 6, tag: 'design', url: '' },
    { date: 'Sep 2026', title: 'What I learned shipping my first product', mins: 9, tag: 'career', url: '' },
    { date: 'Jul 2026', title: 'A love letter to tiny interactions', mins: 4, tag: 'ux', url: '' },
    { date: 'Mar 2026', title: 'Notes on building in public', mins: 7, tag: 'life', url: '' },
  ],

  customSections: [],

  interests: ['Film photography', 'Synths', 'Football', 'Sci-fi novels', 'Cooking', 'Travel', 'Anime', 'Vinyl', 'Hiking', 'Chess'],

  contact: {
    email: 'hello@muzie.dev',
    links: [
      { label: 'GitHub', handle: '@muzie', url: '' },
      { label: 'LinkedIn', handle: 'in/muzie', url: '' },
      { label: 'X / Twitter', handle: '@muzie', url: '' },
      { label: 'Instagram', handle: '@muzie', url: '' },
    ],
  },
};

// Section colors per palette: [background, foreground]
window.PALETTES = {
  candy: {
    bg: '#f5efe3', ink: '#1b1714',
    colors: {
      about: ['#ff5b3a', '#1b1714'], achievements: ['#ffcf2e', '#1b1714'], skills: ['#22c993', '#1b1714'],
      projects: ['#3d5afe', '#f5efe3'], blog: ['#ff8ccf', '#1b1714'], interests: ['#9a6bff', '#f5efe3'],
      contact: ['#ff9a1f', '#1b1714'],
    },
  },
  night: {
    bg: '#141215', ink: '#f3ede2',
    colors: {
      about: ['#ff5b3a', '#141215'], achievements: ['#ffd84a', '#141215'], skills: ['#2ee6a6', '#141215'],
      projects: ['#5c76ff', '#f3ede2'], blog: ['#ff9bd6', '#141215'], interests: ['#a982ff', '#141215'],
      contact: ['#ffa53a', '#141215'],
    },
  },
  riso: {
    bg: '#f2ece0', ink: '#22201c',
    colors: {
      about: ['#ff48b0', '#22201c'], achievements: ['#ffe800', '#22201c'], skills: ['#00a95c', '#f2ece0'],
      projects: ['#0078bf', '#f2ece0'], blog: ['#ff6c2f', '#22201c'], interests: ['#765ba7', '#f2ece0'],
      contact: ['#e45d50', '#f2ece0'],
    },
  },
};
