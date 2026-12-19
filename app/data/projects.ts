import { t } from "~/translations";
import { NEWSBOY_APP_URL } from "~/data/game";

export type ProjectTech = {
  name: string;
  icon?: string;
};

export type ProjectCategory = "infrastructure" | "product" | "tool" | "library" | "research";
export type ProjectStatus = "published" | "active" | "development" | "archived";
export type ProjectSlug = keyof typeof t.projects.entries;

export type ProjectMetadata = {
  slug: ProjectSlug;
  category: ProjectCategory;
  tech: string[];
  status: ProjectStatus;
  github: string;
  url?: string;
  relatedLinks?: { label: string; url: string }[];
  logo?: string;
  /** Bespoke showcase blocks rendered by the project page for products without screenshots. */
  showcase?: "finance-mcp" | "waveform";
  /** Transparent composite shown below the project heading. */
  heroImage?: { src: string; alt: string; width: number; height: number };
  screenshots?: string[];
  /** Portrait phone screenshots are shown at their own aspect ratio instead of 16:9. */
  screenshotShape?: "portrait";
  /** Wrap native phone screenshots in the reusable CSS iPhone frame. */
  screenshotFrame?: "iphone";
  /** Set when the product has its own page; the Lab links there and /projects/<slug> redirects. */
  page?: string;
  /** A short silent clip shown first in the phone rail; `still` shows until the clip can play. */
  video?: { src: string; webm: string; still: string; label: string };
  /**
   * A "customize" section: one phone screenshot per setting. The shots come from
   * Thames/scripts/capture-settings.sh into public/screenshots/customize/<shot>.webp.
   */
  customize?: {
    title: string;
    intro: string;
    items: { shot: string; title: string; note: string }[];
  };
};

export type Project = ProjectMetadata & (typeof t.projects.entries)[ProjectSlug];

export type ProjectSection = {
  category: ProjectCategory;
  label: string;
  projects: Project[];
};

const kernel: Project = {
  ...t.projects.entries.kernel,
  slug: "kernel",
  category: "library",
  tech: ["TypeScript", "Node.js"],
  status: "published",
  github: "https://github.com/ponti-studios/kernel",
  url: "https://github.com/ponti-studios/kernel",
  logo: "/experiments/logo.kernel.500x500.webp",
};

const waveform: Project = {
  ...t.projects.entries.waveform,
  slug: "waveform",
  category: "library",
  tech: ["Swift", "SwiftUI", "TypeScript", "React", "Audio"],
  status: "published",
  github: "https://github.com/charlesponti/waveform-ios",
  relatedLinks: [
    { label: "React package", url: "https://github.com/charlesponti/waveform-react" },
    { label: "npm package", url: "https://www.npmjs.com/package/@thecharlesponti/waveform-react" },
  ],
  url: "https://charlesponti.github.io/voice-orb/",
  showcase: "waveform",
};

const omiro: Project = {
  ...t.projects.entries.omiro,
  slug: "omiro",
  category: "product",
  tech: ["TypeScript", "React Native", "Expo", "iOS"],
  status: "active",
  github: "https://github.com/ponti-studios/hominem",
  logo: "/experiments/logo.omiro.500x500.webp",
  heroImage: {
    src: "/screenshots/omiro-hero.webp",
    alt: "Omiro on iPhone: a chat conversation, a note being edited, and the Tasks tab.",
    width: 2000,
    height: 1508,
  },
  screenshots: [
    "/screenshots/omiro-chat.webp",
    "/screenshots/omiro-thinking.webp",
    "/screenshots/omiro-recording.webp",
    "/screenshots/omiro-notes.webp",
    "/screenshots/omiro-enhance.webp",
    "/screenshots/omiro-tasks.webp",
  ],
  screenshotShape: "portrait",
  screenshotFrame: "iphone",
};

const thames: Project = {
  ...t.projects.entries.thames,
  slug: "thames",
  page: "/thames",
  category: "product",
  tech: ["TypeScript", "React Native", "SwiftUI", "iOS", "watchOS"],
  status: "development",
  github: "https://github.com/charlesponti/Thames",
  logo: "/experiments/logo.thames.500x500.webp",
  screenshots: [
    "/screenshots/thames-listening.webp",
    "/screenshots/thames-conversation.webp",
    "/screenshots/thames-settings.webp",
    "/screenshots/thames-voice.webp",
  ],
  screenshotShape: "portrait",
  screenshotFrame: "iphone",
  video: {
    src: "/videos/thames-ribbon.mp4",
    webm: "/videos/thames-ribbon.webm",
    still: "/screenshots/thames-speaking.webp",
    label: "Thames speaking: the orb stays home and a line through it carries the state",
  },
  customize: {
    title: "Customize your assistant",
    intro: "Every setting is a short sheet. Change one and the next reply follows it.",
    items: [
      {
        shot: "settings",
        title: "Settings",
        note: "Six rows, and every choice below lives behind one.",
      },
      { shot: "replies", title: "Replies", note: "Style, length and model, plus web search." },
      {
        shot: "style",
        title: "Style",
        note: "A thinking partner, a warm friend or a straight talker.",
      },
      { shot: "length", title: "Length", note: "Brief, standard or a deep dive." },
      { shot: "model", title: "Model", note: "Five models, each with its price in plain view." },
      {
        shot: "voice",
        title: "Voice",
        note: "Pick a speech model and voice, and choose sound cues.",
      },
      { shot: "voices", title: "Voice picker", note: "Hear any voice before you choose it." },
      { shot: "memory", title: "Memory", note: "Remembering you is off until you turn it on." },
      {
        shot: "devices",
        title: "Devices",
        note: "Apple Watch, audio input and output, and the Watch orb colors.",
      },
      {
        shot: "privacy",
        title: "Privacy",
        note: "Diagnostics are yours to turn on. History stays on your iPhone.",
      },
    ],
  },
};

const still: Project = {
  ...t.projects.entries.still,
  slug: "still",
  category: "product",
  tech: ["TypeScript", "React Native", "Swift", "iOS"],
  status: "development",
  github: "https://github.com/ponti-studios/still",
  logo: "/experiments/logo.still.500x500.webp",
  screenshots: [
    "/screenshots/still-overview.webp",
    "/screenshots/still-possessions.webp",
    "/screenshots/still-shopping.webp",
    "/screenshots/still-containers.webp",
    "/screenshots/still-signin.webp",
  ],
  screenshotShape: "portrait",
};

const career: Project = {
  ...t.projects.entries.career,
  slug: "career",
  category: "product",
  tech: ["TypeScript", "React", "Hono", "PostgreSQL"],
  status: "published",
  github: "https://github.com/ponti-studios/hominem",
  url: "https://career.ponti.io",
  screenshots: ["/screenshots/career-craftd-demo-portfolio.png"],
  logo: "/experiments/logo.career.500x500.webp",
};

const finance: Project = {
  ...t.projects.entries.finance,
  slug: "finance",
  category: "infrastructure",
  tech: ["TypeScript", "MCP", "Hono", "PostgreSQL"],
  status: "active",
  github: "https://github.com/ponti-studios/hominem",
  logo: "/experiments/logo.finance.500x500.webp",
  showcase: "finance-mcp",
};

const hominemApi: Project = {
  ...t.projects.entries["hominem-api"],
  slug: "hominem-api",
  category: "infrastructure",
  tech: ["TypeScript", "Hono", "MCP", "PostgreSQL", "Drizzle"],
  status: "published",
  github: "https://github.com/ponti-studios/hominem",
  logo: "/experiments/logo.hominem-api.500x500.webp",
};

const commune: Project = {
  ...t.projects.entries.commune,
  slug: "commune",
  category: "product",
  tech: ["TypeScript", "React", "PostgreSQL", "AI"],
  status: "development",
  github: "https://github.com/ponti-studios/labs",
  logo: "/experiments/logo.commune.500x500.webp",
};

const health: Project = {
  ...t.projects.entries.health,
  slug: "health",
  category: "product",
  tech: ["TypeScript", "React", "React Router", "SQLite"],
  status: "development",
  github: "https://github.com/ponti-studios/labs",
  logo: "/experiments/logo.health.500x500.webp",
};

const earth: Project = {
  ...t.projects.entries.earth,
  slug: "earth",
  category: "product",
  tech: ["TypeScript", "React", "MapLibre", "PostgreSQL"],
  status: "development",
  github: "https://github.com/ponti-studios/labs",
  logo: "/experiments/logo.earth.500x500.webp",
};

const foundation: Project = {
  ...t.projects.entries.foundation,
  slug: "foundation",
  category: "infrastructure",
  tech: ["Docker", "PostgreSQL", "GitHub Actions"],
  status: "published",
  github: "https://github.com/ponti-studios/foundation",
  logo: "/experiments/logo.foundation.500x500.webp",
};

const switchyard: Project = {
  ...t.projects.entries.switchyard,
  slug: "switchyard",
  category: "infrastructure",
  tech: ["TypeScript", "Node.js", "SQLite", "React", "Playwright"],
  status: "active",
  github: "https://github.com/ponti-studios/switchyard",
  screenshots: [
    "/screenshots/switchyard-mission-control.webp",
    "/screenshots/switchyard-running.webp",
    "/screenshots/switchyard-crew.webp",
    "/screenshots/switchyard-learning.webp",
  ],
};

const seme: Project = {
  ...t.projects.entries.seme,
  slug: "seme",
  category: "infrastructure",
  tech: [
    "TypeScript",
    "Hono",
    "SQLite",
    "sqlite-vec",
    "FTS5",
    "Kysely",
    "OpenRouter",
    "Ollama",
    "React",
    "TanStack Start",
  ],
  status: "active",
  github: "https://github.com/charlesponti/seme",
  screenshots: [
    "/screenshots/seme-search.webp",
    "/screenshots/seme-memories.webp",
    "/screenshots/seme-graph.webp",
    "/screenshots/seme-flow.webp",
  ],
};

const hollywood: Project = {
  ...t.projects.entries.hollywood,
  slug: "hollywood",
  category: "infrastructure",
  tech: ["TypeScript", "Python", "Hono", "SQLite"],
  status: "development",
  github: "https://github.com/ponti-studios/hollywood",
  logo: "/experiments/logo.hollywood.500x500.webp",
};

const game: Project = {
  ...t.projects.entries.game,
  slug: "game",
  category: "product",
  tech: ["TypeScript", "React", "React Router", "PostgreSQL", "Drizzle"],
  status: "published",
  github: "https://github.com/ponti-studios/labs",
  url: NEWSBOY_APP_URL,
  screenshots: [
    "/screenshots/newsboy-mobile-gameplay.png",
    "/screenshots/newsboy-mobile-how-to-play.png",
  ],
  screenshotShape: "portrait",
  screenshotFrame: "iphone",
  logo: "/experiments/newsboy-logo.webp",
};

const walksgpx: Project = {
  ...t.projects.entries.walksgpx,
  slug: "walksgpx",
  category: "product",
  tech: ["Swift", "SwiftUI", "HealthKit", "MapKit", "CloudKit"],
  status: "active",
  github: "https://github.com/charlesponti/WalksGPX",
  logo: "/experiments/logo.walksgpx.500x500.png",
  screenshots: [
    "/screenshots/walksgpx-iphone-library.png",
    "/screenshots/walksgpx-iphone-detail.png",
    "/screenshots/walksgpx-iphone-library-empty.png",
  ],
  screenshotShape: "portrait",
  screenshotFrame: "iphone",
};

const toolbox: Project = {
  ...t.projects.entries.toolbox,
  slug: "toolbox",
  category: "library",
  tech: ["Rust", "Go", "Swift", "Python", "TypeScript", "Bash"],
  status: "development",
  github: "https://github.com/ponti-studios/toolbox",
};

const soapbox: Project = {
  ...t.projects.entries.soapbox,
  slug: "soapbox",
  category: "product",
  tech: ["Astro", "TypeScript", "React", "Tailwind CSS"],
  status: "published",
  github: "https://github.com/charlesponti/soapbox",
  url: "https://charlesponti.github.io/soapbox/",
};

const covid: Project = {
  ...t.projects.entries.covid,
  slug: "covid",
  category: "research",
  tech: ["TypeScript", "React", "React Router", "Recharts", "TanStack Query"],
  status: "published",
  github: "https://github.com/ponti-studios/labs",
  url: "/covid",
  logo: "/experiments/logo.covid.500x500.webp",
};

// Detail navigation order is explicit and independent from the category presentation order.
export const projects: Project[] = [
  kernel,
  waveform,
  omiro,
  thames,
  still,
  career,
  finance,
  hominemApi,
  commune,
  health,
  earth,
  foundation,
  switchyard,
  seme,
  hollywood,
  game,
  covid,
  walksgpx,
  toolbox,
  soapbox,
];

// The listing is authored in its display order so the route does not group or sort at render time.
export const projectSections: ProjectSection[] = [
  {
    category: "product",
    label: t.projects.categoryLabels.product,
    projects: [game, omiro, thames, still, walksgpx, career, commune, health, earth, soapbox],
  },
  {
    category: "infrastructure",
    label: t.projects.categoryLabels.infrastructure,
    projects: [finance, hominemApi, foundation, switchyard, seme, hollywood],
  },
  {
    category: "research",
    label: t.projects.categoryLabels.research,
    projects: [covid],
  },
  {
    category: "library",
    label: t.projects.categoryLabels.library,
    projects: [kernel, waveform, toolbox],
  },
];
