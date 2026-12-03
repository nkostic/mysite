import postMeta from "virtual:post-meta";
import { defaultLocale, formatDate, localizePath, type Locale } from "$lib/i18n";

export type Post = {
  slug: string;
  locale: Locale;
  title: string;
  date: string;
  displayDate: string;
  summary: string;
  tags: string[];
  url: string;
  /** Archived articles keep their URL but are left out of the home page, journal, feed and search. */
  archived: boolean;
};

type Translation = { title: string; summary: string; tags: string[] };
type PostSource = {
  slug: string;
  date: string;
  translations: Record<Locale, Translation>;
};

// Newest first. Every article has an English and a Serbian version in src/lib/content/posts/.
const sources: PostSource[] = [
  {
    slug: "the-questrade-way",
    date: "2026-07-08",
    translations: {
      en: {
        title: "The Questrade way",
        summary: "Joining Questrade as a Principal Engineer to design agentic systems and help build the platform.",
        tags: ["Career", "Fintech", "AI"],
      },
      sr: {
        title: "Na Questrade način",
        summary: "Prelazim u Questrade kao Principal Engineer da projektujem agentske sisteme i učestvujem u razvoju platforme.",
        tags: ["Karijera", "Fintech", "AI"],
      },
    },
  },
  {
    slug: "mission-react-native",
    date: "2026-06-26",
    translations: {
      en: {
        title: "Mission React Native",
        summary: "Eight months at Neo Financial: bringing web, iOS and Android onto shared React Native the brownfield way, one engineering team, and building with AI models.",
        tags: ["Career", "React Native", "AI"],
      },
      sr: {
        title: "Misija React Native",
        summary: "Osam meseci u Neo Financialu: veb, iOS i Android postepeno na zajedničkom React Nativeu, jedan inženjerski tim i rad uz AI modele.",
        tags: ["Karijera", "React Native", "AI"],
      },
    },
  },
  {
    slug: "neo",
    date: "2025-09-21",
    translations: {
      en: {
        title: "Neo Financial",
        summary: "Joining Neo Financial as a Staff Software Developer and returning to the Canadian startup world.",
        tags: ["Career", "Fintech"],
      },
      sr: {
        title: "Neo Financial",
        summary: "Prelazim u Neo Financial kao Staff Software Developer i vraćam se u kanadski startap svet.",
        tags: ["Karijera", "Fintech"],
      },
    },
  },
  {
    slug: "ssai-in-live-video-streaming",
    date: "2025-09-20",
    translations: {
      en: {
        title: "SSAI in live video streaming",
        summary: "Looking back at Lumenalta, and at building a server-side ad insertion platform for live sports with MediaTailor, Go and real-time bidding.",
        tags: ["Career", "Ad tech", "AWS"],
      },
      sr: {
        title: "SSAI u živom video strimingu",
        summary: "Osvrt na Lumenaltu i na izradu platforme za serversko umetanje reklama u sportske prenose uživo uz MediaTailor, Go i licitaciju u realnom vremenu.",
        tags: ["Karijera", "Ad tech", "AWS"],
      },
    },
  },
  {
    slug: "lumenalta",
    date: "2024-04-09",
    translations: {
      en: {
        title: "Joining Lumenalta",
        summary: "Leaving the Vidflex team, joining Lumenalta, and getting ready for a new challenge.",
        tags: ["Career", "Consulting", "Remote work"],
      },
      sr: {
        title: "Prelazak u Lumenaltu",
        summary: "Napuštam Vidflex tim, prelazim u Lumenaltu i spremam se za novi izazov.",
        tags: ["Karijera", "Konsalting", "Rad na daljinu"],
      },
    },
  },
  {
    slug: "the-best-of-2023",
    date: "2023-12-30",
    translations: {
      en: {
        title: "The best of 2023",
        summary: "Svelte, TypeScript, browsers, AI, and the tools that made a wild year memorable.",
        tags: ["Web", "Tools", "Year in review"],
      },
      sr: {
        title: "Najbolje iz 2023.",
        summary: "Svelte, TypeScript, pregledači, veštačka inteligencija i alati zbog kojih će ova ludačka godina ostati u sećanju.",
        tags: ["Web", "Alati", "Pregled godine"],
      },
    },
  },
  {
    slug: "turborepo-sveltekit",
    date: "2022-04-17",
    translations: {
      en: {
        title: "Turborepo with Svelte",
        summary: "A small monorepo with two SvelteKit sites, a shared component package, and remote build caching.",
        tags: ["Svelte", "Tooling"],
      },
      sr: {
        title: "Turborepo sa Svelteom",
        summary: "Mali monorepo sa dva SvelteKit sajta, zajedničkim paketom komponenti i udaljenim keširanjem build-a.",
        tags: ["Svelte", "Alati"],
      },
    },
  },
  {
    slug: "my-developer-tools-recomedations-2022",
    date: "2022-02-02",
    translations: {
      en: {
        title: "My web development tools for 2022",
        summary: "The development tools I picked up in 2021 and kept using in 2022.",
        tags: ["Web", "Tools"],
      },
      sr: {
        title: "Moji alati za web razvoj u 2022.",
        summary: "Razvojni alati koje sam usvojio u 2021. i nastavio da koristim u 2022.",
        tags: ["Web", "Alati"],
      },
    },
  },
  {
    slug: "new-site",
    date: "2021-07-15",
    translations: {
      en: {
        title: "A new site",
        summary: "How I rebuilt this site with SvelteKit, Tailwind CSS, MDsveX, and Cloudflare Workers.",
        tags: ["Svelte", "Web", "Meta"],
      },
      sr: {
        title: "Novi sajt",
        summary: "Kako sam ponovo napravio ovaj sajt pomoću SvelteKita, Tailwind CSS-a, MDsveX-a i Cloudflare Workersa.",
        tags: ["Svelte", "Web", "Meta"],
      },
    },
  },
];

/** Every slug that has a page, archived or not. Routes, redirects and the sitemap use this so old links keep working. */
export const slugs = sources.map((source) => source.slug);

// Front matter of the English article files. `archived: true` there retires an article (in every
// language) from the home page, journal, feed and search without breaking its URL.
// The flag is read at build time (see postMeta in vite.config.ts), so article content stays out of this module.
const isArchived = (slug: string) => postMeta[slug]?.archived === true;

function build(locale: Locale): Post[] {
  return sources.map((source) => ({
    slug: source.slug,
    locale,
    date: source.date,
    displayDate: formatDate(locale, source.date),
    url: localizePath(locale, `/journal/${source.slug}/`),
    archived: isArchived(source.slug),
    ...source.translations[locale],
  }));
}

/** Articles shown on the home page, journal, feed and search. Archived articles are left out. */
export function getPosts(locale: Locale = defaultLocale): Post[] {
  return build(locale).filter((post) => !post.archived);
}

/** Every article, archived ones included. The journal shows these when "Include archive" is ticked. */
export function getAllPosts(locale: Locale = defaultLocale): Post[] {
  return build(locale);
}

export const hasArchive = sources.some((source) => isArchived(source.slug));

/** Looks up any article, including archived ones, so their pages keep rendering. */
export function getPost(locale: Locale, slug: string): Post | undefined {
  return build(locale).find((post) => post.slug === slug);
}
