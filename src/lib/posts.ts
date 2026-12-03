import postMeta from "virtual:post-meta";
import { defaultLocale, formatDate, localeMeta, localizePath, type Locale } from "$lib/i18n";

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
  /** Language of the title, summary and text (BCP 47). English when the article has no translation. */
  contentLang: string;
};

type Translation = { title: string; summary: string; tags: string[] };
type PostSource = {
  slug: string;
  date: string;
  // English and Serbian are required. Other languages may be missing (archived articles): English is shown.
  translations: Record<"en" | "sr", Translation> & Partial<Record<Locale, Translation>>;
};

// Newest first. Every article has an English and a Serbian version in src/lib/content/posts/; current
// articles are also translated into the other languages.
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
      sl: {
        title: "Po Questradovo",
        summary: "Pridružujem se Questradu kot Principal Engineer, da bom načrtoval agentske sisteme in pomagal graditi platformo.",
        tags: ["Kariera", "Fintech", "UI"],
      },
      es: {
        title: "A la manera de Questrade",
        summary: "Me uno a Questrade como Principal Engineer para diseñar sistemas agénticos y ayudar a construir la plataforma.",
        tags: ["Carrera", "Fintech", "IA"],
      },
      it: {
        title: "Alla maniera di Questrade",
        summary: "Entro in Questrade come Principal Engineer per progettare sistemi agentici e contribuire a costruire la piattaforma.",
        tags: ["Carriera", "Fintech", "IA"],
      },
      pt: {
        title: "Do jeito Questrade",
        summary: "Estou entrando na Questrade como Principal Engineer para projetar sistemas agênticos e ajudar a construir a plataforma.",
        tags: ["Carreira", "Fintech", "IA"],
      },
      de: {
        title: "Der Questrade-Weg",
        summary: "Ich wechsle als Principal Engineer zu Questrade, um agentische Systeme zu entwerfen und die Plattform mitzugestalten.",
        tags: ["Karriere", "Fintech", "KI"],
      },
      ja: {
        title: "Questradeのやり方",
        summary: "Principal EngineerとしてQuestradeに加わり、エージェント型システムを設計し、プラットフォームづくりに携わります。",
        tags: ["キャリア", "フィンテック", "AI"],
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
      sl: {
        title: "Misija React Native",
        summary: "Osem mesecev pri Neo Financial: splet, iOS in Android postopoma na skupnem React Nativu, ena inženirska ekipa in delo z modeli umetne inteligence.",
        tags: ["Kariera", "React Native", "UI"],
      },
      es: {
        title: "Misión React Native",
        summary: "Ocho meses en Neo Financial: web, iOS y Android sobre React Native compartido de forma gradual, un solo equipo de ingeniería y desarrollo con modelos de IA.",
        tags: ["Carrera", "React Native", "IA"],
      },
      it: {
        title: "Missione React Native",
        summary: "Otto mesi in Neo Financial: web, iOS e Android portati gradualmente su React Native condiviso, un unico team di ingegneria e lo sviluppo con i modelli di IA.",
        tags: ["Carriera", "React Native", "IA"],
      },
      pt: {
        title: "Missão React Native",
        summary: "Oito meses na Neo Financial: web, iOS e Android migrando aos poucos para um React Native compartilhado, uma só equipe de engenharia e desenvolvimento com modelos de IA.",
        tags: ["Carreira", "React Native", "IA"],
      },
      de: {
        title: "Mission React Native",
        summary: "Acht Monate bei Neo Financial: Web, iOS und Android schrittweise auf gemeinsamem React Native, ein Engineering-Team und Entwicklung mit KI-Modellen.",
        tags: ["Karriere", "React Native", "KI"],
      },
      ja: {
        title: "ミッション：React Native",
        summary: "Neo Financialでの8か月。Web・iOS・Androidをブラウンフィールド方式で共通のReact Nativeへ移行し、ひとつのエンジニアリングチームとなり、AIモデルとともに開発した記録。",
        tags: ["キャリア", "React Native", "AI"],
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
      sl: {
        title: "Neo Financial",
        summary: "Pridružujem se Neo Financial kot Staff Software Developer in se vračam v kanadski svet zagonskih podjetij.",
        tags: ["Kariera", "Fintech"],
      },
      es: {
        title: "Neo Financial",
        summary: "Me uno a Neo Financial como Staff Software Developer y vuelvo al mundo de las startups canadienses.",
        tags: ["Carrera", "Fintech"],
      },
      it: {
        title: "Neo Financial",
        summary: "Entro in Neo Financial come Staff Software Developer e torno nel mondo delle startup canadesi.",
        tags: ["Carriera", "Fintech"],
      },
      pt: {
        title: "Neo Financial",
        summary: "Estou entrando na Neo Financial como Staff Software Developer e voltando ao mundo das startups canadenses.",
        tags: ["Carreira", "Fintech"],
      },
      de: {
        title: "Neo Financial",
        summary: "Ich wechsle als Staff Software Developer zu Neo Financial und kehre in die kanadische Start-up-Welt zurück.",
        tags: ["Karriere", "Fintech"],
      },
      ja: {
        title: "Neo Financial",
        summary: "Staff Software DeveloperとしてNeo Financialに加わり、カナダのスタートアップの世界に戻ります。",
        tags: ["キャリア", "フィンテック"],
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
      sl: {
        title: "SSAI v pretakanju videa v živo",
        summary: "Pogled nazaj na Lumenalto in na gradnjo platforme za strežniško vstavljanje oglasov v športne prenose v živo z MediaTailorjem, Go in dražbami v realnem času.",
        tags: ["Kariera", "Oglaševalska tehnologija", "AWS"],
      },
      es: {
        title: "SSAI en streaming de vídeo en directo",
        summary: "Una mirada atrás a Lumenalta y a la creación de una plataforma de inserción de anuncios en el servidor para deportes en directo con MediaTailor, Go y pujas en tiempo real.",
        tags: ["Carrera", "Ad tech", "AWS"],
      },
      it: {
        title: "SSAI nello streaming video dal vivo",
        summary: "Uno sguardo indietro a Lumenalta e alla costruzione di una piattaforma di inserimento pubblicitario lato server per lo sport dal vivo con MediaTailor, Go e offerte in tempo reale.",
        tags: ["Carriera", "Ad tech", "AWS"],
      },
      pt: {
        title: "SSAI em streaming de vídeo ao vivo",
        summary: "Um olhar para trás na Lumenalta e na construção de uma plataforma de inserção de anúncios no servidor para esportes ao vivo com MediaTailor, Go e lances em tempo real.",
        tags: ["Carreira", "Ad tech", "AWS"],
      },
      de: {
        title: "SSAI im Live-Videostreaming",
        summary: "Ein Rückblick auf Lumenalta und den Aufbau einer Plattform für serverseitige Werbeeinblendung bei Live-Sport mit MediaTailor, Go und Echtzeitgeboten.",
        tags: ["Karriere", "Ad-Tech", "AWS"],
      },
      ja: {
        title: "ライブ動画配信のSSAI",
        summary: "Lumenaltaでの日々と、MediaTailor・Go・リアルタイム入札を使ったライブスポーツ向けサーバーサイド広告挿入基盤の構築を振り返ります。",
        tags: ["キャリア", "アドテク", "AWS"],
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
      sl: {
        title: "Pridružujem se Lumenalti",
        summary: "Zapuščam ekipo Vidflex, se pridružujem Lumenalti in se pripravljam na nov izziv.",
        tags: ["Kariera", "Svetovanje", "Delo na daljavo"],
      },
      es: {
        title: "Me uno a Lumenalta",
        summary: "Dejo el equipo de Vidflex, me uno a Lumenalta y me preparo para un nuevo reto.",
        tags: ["Carrera", "Consultoría", "Trabajo remoto"],
      },
      it: {
        title: "Entro in Lumenalta",
        summary: "Lascio il team di Vidflex, entro in Lumenalta e mi preparo a una nuova sfida.",
        tags: ["Carriera", "Consulenza", "Lavoro da remoto"],
      },
      pt: {
        title: "Entrando na Lumenalta",
        summary: "Deixo a equipe da Vidflex, entro na Lumenalta e me preparo para um novo desafio.",
        tags: ["Carreira", "Consultoria", "Trabalho remoto"],
      },
      de: {
        title: "Wechsel zu Lumenalta",
        summary: "Ich verlasse das Vidflex-Team, wechsle zu Lumenalta und mache mich bereit für eine neue Herausforderung.",
        tags: ["Karriere", "Beratung", "Remote-Arbeit"],
      },
      ja: {
        title: "Lumenaltaへ",
        summary: "Vidflexのチームを離れてLumenaltaに加わり、新しい挑戦に備えます。",
        tags: ["キャリア", "コンサルティング", "リモートワーク"],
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
  return sources.map((source) => {
    const translation = source.translations[locale];
    return {
      slug: source.slug,
      locale,
      date: source.date,
      displayDate: formatDate(locale, source.date),
      url: localizePath(locale, `/journal/${source.slug}/`),
      archived: isArchived(source.slug),
      contentLang: localeMeta[translation ? locale : defaultLocale].htmlLang,
      ...(translation ?? source.translations.en),
    };
  });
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
