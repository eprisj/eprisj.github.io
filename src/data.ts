import rawContent from './content/site-content.json';
import { withLocalizedTaxonomy } from './taxonomy';

export const DEFAULT_LANGUAGE = 'EN';

export interface Item {
  /** Internal media-record id. It is never presented as a Pics of the week id. */
  id: number;
  /** Stable public/editorial identity for a Pics of the week photo card. */
  picsId?: string;
  /**
   * Weekly-release membership for Pics of the week. This is intentionally
   * separate from the internal media id and from an article id: a fresh draft
   * can exist in the library without replacing the release readers see.
   */
  picsReleaseId?: string;
  /**
   * Explicit membership in the independent Pics of the week collection.
   * Article covers and article-gallery images must keep this unset, even when
   * they happen to have a visually similar category.
   */
  picsOfWeek?: boolean;
  /** Optional editorial source reference retained for attribution only. */
  articleId?: number;
  title: string;
  subtitle: string;
  fig: string;
  description: string;
  imageSeed: string;
  imageUrl?: string;
  /** Optional additional photos for contexts that support a detail view. */
  images?: { url: string; caption?: string }[];
  /** Hidden from the public site until unset. */
  draft?: boolean;
  /** Токен ссылки предпросмотра: открывает этот черновик по адресу ?preview=… */
  previewToken?: string;
  /** ISO datetime; hidden from the public site until this moment passes. */
  publishAt?: string;
  /** Server-stamped on every /content/entity save – see mergeLocalizedArray. */
  updatedAt?: string;
  /** Legacy placement retained for backwards-compatible content imports. */
  homeSlot?: 'left' | 'center' | 'right';
  /** Homepage Pics of the week category id (for example "sculpture"). */
  homeCategory?: string;
  /** Optional short label shown below a homepage card (for example "week 32"). */
  homeLabel?: string;
  /** Standalone artwork metadata used by Pics of the week; keeps article metadata separate. */
  homeTitle?: string;
  homeSubtitle?: string;
  homeDescription?: string;
  homeCredit?: string;
  homeSourceUrl?: string;
}

/**
 * The image strip has a namespace of its own. `Item.id` is an internal media
 * record and can coincide with an article id; it must never be used as the
 * public/editorial identity of a Pics of the week card.
 */
export function getPicsId(item: Pick<Item, 'picsId' | 'imageUrl' | 'imageSeed' | 'homeTitle' | 'title'>): string {
  const explicit = String(item.picsId || '').trim();
  if (explicit) return explicit;
  // Safe fallback for old VPS snapshots until the admin migration writes a
  // permanent PICS id. It is derived from the image/card fingerprint, never
  // from an article or media record id.
  const source = [item.imageUrl || item.imageSeed || '', item.homeTitle || item.title || ''].join('|');
  let hash = 2166136261;
  for (let index = 0; index < source.length; index += 1) {
    hash ^= source.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `PICS-L-${(hash >>> 0).toString(36).toUpperCase().padStart(6, '0')}`;
}

/** A frozen snapshot of one published "Pics of the week" composition. */
export interface HomepageArchiveCard {
  /** Legacy internal media id, retained only to read old archive entries. */
  id: number;
  /** Independent Pics of the week card id. Preferred over the legacy media id. */
  picsId?: string;
  category?: string;
  categoryLabel?: string;
  title: string;
  subtitle?: string;
  description?: string;
  /** Attribution stays with the frozen weekly card when it is reused later. */
  credit?: string;
  /** Original image/source link retained with the archived card. */
  sourceUrl?: string;
  imageSeed?: string;
  imageUrl?: string;
  /**
   * Optional frozen localized copy. Older entries only contain the base copy;
   * the public reader falls back safely without rewriting that historical
   * snapshot from a later edit of the source card.
   */
  localized?: Record<string, Partial<Pick<HomepageArchiveCard, 'categoryLabel' | 'title' | 'subtitle' | 'description' | 'credit' | 'sourceUrl' | 'imageSeed' | 'imageUrl'>>>;
}

export interface HomepageArchiveEntry {
  id: string;
  label?: string;
  publishedAt: string;
  /** Stable card-id signature prevents duplicate entries on repeated publish. */
  signature?: string;
  /**
   * `false` hides this historical week from the public archive while keeping
   * it available to the editorial team. Missing keeps legacy entries public.
   */
  publicArchive?: boolean;
  /** Legacy-friendly alias for integrations that used a generic visibility flag. */
  visibleOnSite?: boolean;
  archivedAt?: string;
  cards: HomepageArchiveCard[];
}

/** A release is a deliberate five-card weekly composition, not a LIFO bucket. */
export interface HomepagePicsRelease {
  id: string;
  label?: string;
  status: 'draft' | 'published' | 'archived';
  createdAt?: string;
  publishedAt?: string;
  archivedAt?: string;
  /** `false` keeps an archived release in the editorial history only. */
  publicArchive?: boolean;
  /** Ordered PICS ids, never internal media or article ids. */
  picsIds: string[];
}

export interface ContentBlock {
  type: 'text' | 'header' | 'image' | 'quote' | 'map' | 'link' | 'video' | 'audio' | 'gallery' | 'checklist' | 'poll' | 'note' | 'mosaic';
  content: string | string[] | { question: string; options: { label: string; votes: number }[] } | { items: string[] };
  caption?: string;
  /** Accessible description for a single editorial image. Falls back to caption. */
  alt?: string;
  /** Photographer, studio, archive or other image/video credit. */
  credit?: string;
  /** Optional source / rights link displayed next to the credit. */
  sourceUrl?: string;
  /** Poster image for Vimeo or self-hosted video. */
  poster?: string;
  /** Второй формат того же ролика (WebM/VP9): меньше весит, но играет не везде.
   *  Основная ссылка в `content` – всегда mp4, он понятен любому браузеру. */
  videoWebm?: string;
  /** Видео-петля: играет само, по кругу и без звука – так ведут себя гифки. */
  loop?: boolean;
  /** Запускать без действия читателя. Работает только вместе с muted. */
  autoplay?: boolean;
  /** Без звука. Для петли включено всегда: иначе браузер не даст автозапуск. */
  muted?: boolean;
  coordinates?: { lat: number; lng: number };
  url?: string;
  /** `link` blocks only: a logo makes the link a card (studio, museum, brand).
   *  `content` is the name, `caption` a short description, `credit` a line of
   *  facts (city, field), `url` the site. `src` is a structural key, so the
   *  translation queue leaves the address alone. */
  src?: string;
  level?: number;
  stretched?: boolean;
  align?: 'left' | 'center' | 'right' | 'full';
  width?: number;
  alts?: string[]; // per-photo alt text for gallery blocks, index-aligned with content
  /** `gallery` blocks only: `full` shows every photo whole, in its own proportions (no square crop). */
  fit?: 'full';
}

export interface Author {
  id: string;
  name: string;
  role?: string;
  bio?: string;
  photoUrl?: string;
  website?: string;
  instagram?: string;
  active?: boolean;
  /** Controls whether the author appears in the public About / Team section. */
  showOnTeam?: boolean;
  /** Lower numbers appear first in the About / Team section. */
  teamOrder?: number;
  /**
   * A museum, studio or institution we made something with, not a member of
   * the editorial team. Shown on About in its own group under the team, and
   * with the logo fitted whole rather than cropped into a portrait circle.
   */
  collaborator?: boolean;
  /**
   * Forces the square "logo fitted whole" treatment instead of the round
   * portrait crop, regardless of `collaborator`. Only for institutions
   * credited by wordmark (a museum, a brand) – a real person, even an
   * external collaborator, still gets the round photo like the rest of
   * the team.
   */
  photoIsLogo?: boolean;
}

export interface Article {
  slug?: string;
  id: number;
  title: string;
  author: string;
  role?: string;
  /** Optional link to an entry in SiteContent.authors; falls back to the `author`/`role` strings when absent. */
  authorId?: string;
  /**
   * Optional second credit: the studio, museum or institution the material was
   * made together with. It is rendered as its own card under the author's and
   * never touches the byline – the byline belongs to whoever wrote the piece.
   */
  contributorId?: string;
  /**
   * Further authors of the editorial team who wrote the piece together with
   * the byline's author ("A & B"). Each gets its own card under the author's,
   * labelled as co-authorship, above the `contributorId` card. Without it the
   * second name in a shared byline had no card, photo or bio at all.
   */
  coAuthorIds?: string[];
  /**
   * Hides the "support the journal" banner under this article. The banner is
   * shown under every article by default; set this only where the author has
   * asked for a piece to go without it.
   */
  hideSupport?: boolean;
  /**
   * Puts the `contributorId` card above the author's card, without a label.
   * For a profile where the person the piece is about should lead the
   * credits and the writer follows. Co-authors (`coAuthorIds`) then stand
   * between the two: guest, co-authors, author.
   */
  contributorFirst?: boolean;
  /**
   * Human-facing date, exactly as an editor typed it ("Jul 30, 2026",
   * "15 серпня 2026"). Display only.
   */
  date: string;
  /**
   * Machine-readable publication date (ISO 8601) and the ONLY key the feed
   * sorts by. `date` used to carry both jobs and could not: the base content
   * holds "July 18, 2026", "Jul 30, 2026" and "Aug 2, 2026" side by side, and
   * the moment an editor writes a date in any other shape (a Cyrillic month,
   * 15.08.2026, a typo) Date.parse returns NaN and the article slides silently
   * to wherever `updatedAt` and `id` happen to put it. Backfilled by
   * scripts/backfill-published-at.mjs; new articles get it from the admin.
   */
  publishedAt?: string;
  excerpt: string;
  category: string;
  subcategory?: string;
  tags: string[];
  imageSeed: string;
  imageUrl?: string;
  /**
   * Focal point of the cover in the article's hero, as an object-position
   * value (`center top`, `50% 20%`). The hero is a wide strip (up to 21:8)
   * and covers rarely are, so the default centre crop cut the face off a
   * portrait. Not translated: the picture is the same in every language.
   */
  imageFocus?: string;
  content: ContentBlock[];
  /** Hidden from the public site until unset. */
  draft?: boolean;
  /** Токен ссылки предпросмотра: открывает этот черновик по адресу ?preview=… */
  previewToken?: string;
  /** ISO datetime; hidden from the public site until this moment passes. */
  publishAt?: string;
  /** Server-stamped on every /content/entity save – see mergeLocalizedArray. */
  updatedAt?: string;

  /* ── How this article looks as a CARD ──────────────────────────────────────
     The gallery has had per-surface preview fields (homeTitle, homeSubtitle,
     homeDescription, homeCredit) for a while; articles had none, so a headline
     written for the top of a page had to also work at 18px in a grid, and an
     editor who wanted a shorter line had to damage the article to get it.

     All of these are optional and fall back to the real field, so an article
     that sets none behaves exactly as before. The two text ones are ordinary
     translatable copy; the image and the layout switches are base-owned (see
     BASE_AUTHORITATIVE_FIELDS), because a card that is a different size or
     shows a different photo per language is a bug, not a translation. */
  /** Card headline. Falls back to `title`. */
  previewTitle?: string;
  /** Card standfirst. Falls back to `excerpt`. */
  previewExcerpt?: string;
  /** Card cover. Falls back to `imageUrl`/`imageSeed`. */
  previewImageUrl?: string;
  /**
   * Focal point of the card cover as `x% y%`, fed to object-position. Cards
   * are square while covers rarely are, so the default centre crop is what
   * decapitates a portrait.
   */
  previewFocus?: string;
  /** Hide the standfirst on this card even where the surface shows one. */
  previewHideExcerpt?: boolean;
  /** Hide the byline on this card. */
  previewHideAuthor?: boolean;
  /**
   * Keep the article out of the homepage feed while leaving it in /articles.
   * Not the same as a draft: the piece is published and readable, it just does
   * not belong on the front page (a short note, a correction, a re-run).
   */
  hideOnHome?: boolean;
  /** The mirror image: on the homepage, absent from the /articles grid. */
  hideInList?: boolean;
  /**
   * Which editorial desk the piece belongs to. Absent (the default) means the
   * general desk and the /articles grid; 'music' routes it to /music instead.
   *
   * Music interviews are articles in every way that matters – same editor,
   * same block model, same /article/<slug> reader, same translation pipeline –
   * so they are a facet of this collection rather than a parallel one. A
   * separate `music` array would have meant a second copy of the reader, the
   * slug map, the localisation merge and the preview-token flow, all to hold
   * records with an identical shape.
   */
  desk?: 'music';
  /**
   * Which edition the piece belongs to. Absent = the main journal
   * (eprisjournal.com). 'daily' = EPRIS Daily (daily.eprisjournal.com): the
   * same kind of articles and interviews, lighter, with less famous guests.
   * Same collection, same editor, same reader – each host simply shows its
   * own edition (see siteEdition / getContentForLanguage).
   */
  edition?: 'daily';
}

export interface Review {
  slug?: string;
  id: number;
  title: string;
  subject: string;
  rating: number;
  /** Reviews use the same block model as articles; legacy plain text remains supported. */
  content: string | ContentBlock[];
  author: string;
  role?: string;
  /** Optional link to the shared author registry, matching the article byline model. */
  authorId?: string;
  category?: string;
  imageUrl?: string;
  verdict?: string;
  pros?: string[];
  cons?: string[];
  meta?: string;
  link?: string;
  date?: string;
  featured?: boolean;
  /**
   * Which editorial desk the piece belongs to. Absent (the default) means the
   * general desk and the /reviews grid; 'music' routes it to /music instead –
   * same flag, same meaning as Article.desk.
   */
  desk?: 'music';
  /** Hidden from the public site until unset. */
  draft?: boolean;
  /** Токен ссылки предпросмотра: открывает этот черновик по адресу ?preview=… */
  previewToken?: string;
  /** ISO datetime; hidden from the public site until this moment passes. */
  publishAt?: string;
  /** Server-stamped on every /content/entity save – see mergeLocalizedArray. */
  updatedAt?: string;
}

export interface LibraryItem {
  id: number;
  title: string;
  type: string;
  size: string;
  year: string;
  url?: string;
  /** Hidden from the public site until unset. */
  draft?: boolean;
  /** Токен ссылки предпросмотра: открывает этот черновик по адресу ?preview=… */
  previewToken?: string;
  /** ISO datetime; hidden from the public site until this moment passes. */
  publishAt?: string;
  /** Server-stamped on every /content/entity save – see mergeLocalizedArray. */
  updatedAt?: string;
}

export interface LocalizedContentCollection {
  items?: Item[];
  articles?: Article[];
  reviews?: Review[];
  libraryItems?: LibraryItem[];
}

export interface LanguageContent {
  items: Item[];
  articles: Article[];
  reviews: Review[];
  libraryItems: LibraryItem[];
}

export interface StudioCaseStep {
  title: string;
  detail: string;
}

export interface StudioProject {
  id: number;
  title: string;
  category: string;
  year: string;
  imageUrl: string;
  location?: string;
  description?: string;
  role?: string;
  gallery?: string[];
  featured?: boolean;
  beforeImage?: string;
  materials?: string[];
  caseSteps?: StudioCaseStep[];
}

export interface StudioOffering {
  title: string;
  summary: string;
  items: string[];
  kind?: 'service' | 'ergonomics';
}

export interface StudioStat {
  value: string;
  key: string;
}

export interface StudioPackage {
  name: string;
  price: string;
  desc: string;
  features: string[];
  highlight?: boolean;
}

export interface Studio {
  name: string;
  instagram: string;
  email?: string;
  heroImage: string;
  statement?: string;
  services: string[];
  offerings?: StudioOffering[];
  stats?: StudioStat[];
  packages?: StudioPackage[];
  availability?: string;
  projects: StudioProject[];
}

export interface FuturoshockWork {
  id: string;
  title: string;
  author: string;
  /** City and country of the author or the work's current location. */
  location?: string;
  year: string;
  format: '2d' | '3d';
  medium: string;
  statement: string;
  imageUrl?: string;
  modelUrl?: string;
  /** Built-in display study used while a commissioned GLB/GLTF is not supplied. */
  openingScene?: 'amber' | 'fold' | 'orbit' | 'totem';
  /** Curatorial room placement for the digital exhibition. */
  room?: 'room-01' | 'room-02' | 'room-03';
  /** Physical position in the Futuroshock shelf, counted left-to-right and top-to-bottom. */
  shelfSlot?: number;
  /** Optional object scale tuned for the fixed Futuroshock shelf. */
  shelfScale?: number;
  /** A concise physical description displayed in the object dossier. */
  textureNote?: string;
  /** Dimensions or edition scale, for example "28 x 16 x 12 cm". */
  dimensions?: string;
  materials?: string[];
  edition?: string;
  relatedArticleUrl?: string;
  draft?: boolean;
  /** Токен ссылки предпросмотра: открывает этот черновик по адресу ?preview=… */
  previewToken?: string;
  publishAt?: string;
  updatedAt?: string;
}

/** A per-language manifesto shown at /manifest. Each locale carries its own
 *  title + HTML body; the page falls back to DEFAULT_LANGUAGE when a locale is
 *  missing. Edited from the admin "Manifest" tab. */
export interface ManifestEntry {
  title?: string;
  body?: string; // HTML (rendered with the same sanitizer as article text)
}
export type Manifest = Record<string, ManifestEntry>;

export interface Issue {
  id: number;
  name: string;
  season: string;
  tagline?: string;
  coverUrl: string;
  articleIds: number[];
  status: 'draft' | 'published' | 'archived';
  publishedAt?: string;
  number?: string;
  letterHeading?: string;
  letterBody?: string;
  letterSignature?: string;
  /** Position in the archive, set by the admin's issue list. Without it the archive goes by date. */
  order?: number;
  /* Номер со своим изданием («Выпуски» в админке, см. lib/edition.ts). refs: 'a112' – статья, 'r14' – обзор. */
  lede?: string;
  url?: string;
  pdfUrl?: string;
  pages?: number;
  reviewIds?: number[];
  sections?: { title: string; page?: number; refs: string[] }[];
}

export interface SiteTheme {
  accent?: string;       // burgundy / primary text+accent (hex)
  gold?: string;         // gold accent (hex)
  bg?: string;           // page background (hex)
  bgImage?: string;      // optional page background image URL (overlays bg color)
  fontDisplay?: string;  // heading font family name (Google Font)
  fontBody?: string;     // body font family name (Google Font)
}

/** Homepage feature controls edited from the admin's Homepage tab. */
export interface HomepageShowcaseSettings {
  /** Hide the homepage teaser without removing its editorial configuration. */
  enabled?: boolean;
  mode?: 'auto' | 'manual';
  /** Ordering used by automatic selection and by the full Showcase route. */
  sort?: 'editorial' | 'score' | 'newest' | 'oldest';
  /** Minimum editorial score. Zero keeps every published, image-backed work. */
  minScore?: number;
  /** Number of cards in the homepage teaser (2–6 in the admin). */
  limit?: number;
  eyebrow?: string;
  title?: string;
  description?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  /** Showcase work ids, in the order used by the four-card teaser. */
  featuredWorkIds?: string[];
}

/**
 * Ordering for every list of articles on the site.
 *
 * `mode` decides the base sequence and `pinned` sits on top of it, in the order
 * given. Chronological is the default because that is what a journal is; manual
 * exists for an editor who wants a run of pieces to read in a set order.
 *
 * `manualOrder` is a LIST of ids, not a number on each article. The per-article
 * `order` field this replaces is exactly the failure a list avoids: it holds
 * 1..11 on the older articles, nothing at all on the four newest, and no code
 * has read it since the feed started sorting by date. A list cannot half-exist,
 * cannot need renumbering, and an article missing from it has one obvious
 * meaning (it has not been placed yet) instead of an ambiguous undefined.
 *
 * Ordering lives on the base content, never inside a translation bucket: a
 * per-language order would drift apart the same way translated article bodies
 * did before the text-overlay fix.
 */
export interface ArticleOrderSettings {
  mode?: 'chronological' | 'manual';
  /** Article ids shown first, in this order, in both modes. */
  pinned?: number[];
  /** Article ids in editor-defined order; used when mode is 'manual'. */
  manualOrder?: number[];
  /**
   * Where articles absent from `manualOrder` go. 'top' suits a journal that
   * keeps publishing into a hand-arranged run; 'bottom' suits a fixed
   * anthology whose tail is deliberate.
   */
  unplaced?: 'top' | 'bottom';
}

/* 'reviews' – секция обзоров на главной, сразу после трёх свежих статей.
   Ключ входит сюда, а не живёт строкой в компоненте: порядок и видимость
   секций редактируются в админке, и незнакомый ей ключ она бы отбросила. */
export type HomepageSectionKey = 'pics' | 'articles' | 'reviews' | 'showcase' | 'archive';

/**
 * Editorial layout controls for the public homepage. These values intentionally
 * stay data-driven so an editor can change the composition without a code deploy.
 */
export interface HomepageLayoutSettings {
  /** Ordered list of homepage sections. Unknown/duplicate keys are ignored. */
  sectionOrder?: HomepageSectionKey[];
  /** Per-section visibility switches; missing values use the public defaults. */
  visibility?: Partial<Record<HomepageSectionKey, boolean>>;
  /** Visual controls for the five-card Pics of the week composition. */
  pics?: {
    captionPlacement?: 'below' | 'overlay';
    showDescriptions?: boolean;
    showCategory?: boolean;
    showNavigation?: boolean;
    mobileMode?: 'single' | 'peek';
    cardStyle?: 'editorial' | 'compact';
  };
  /** Editorial controls for the article feed below the image selection. */
  articles?: {
    showDescription?: boolean;
    showPreview?: boolean;
    showReadAll?: boolean;
    columns?: 1 | 2 | 3;
  };
}

export interface HomepagePicsCategory {
  id: string;
  label: string;
  /** Optional per-locale category labels; standard categories also have code fallbacks. */
  labels?: Record<string, string>;
  /** Words used by the safe fallback classifier when an item has no explicit category. */
  matches?: string[];
}

/** Stable public defaults; the admin can rename the labels and keywords without a code deploy. */
export const DEFAULT_HOMEPAGE_PICS_CATEGORIES: HomepagePicsCategory[] = [
  { id: 'sculpture', label: 'Sculpture', matches: ['sculpture', 'sculptural', 'statue', 'object', 'installation', 'ceramic', 'vase'] },
  { id: 'painting', label: 'Painting', matches: ['painting', 'paint', 'canvas', 'portrait', 'art', 'culture', 'history', 'restoration'] },
  { id: 'architecture', label: 'Architecture', matches: ['architecture', 'building', 'urban', 'space', 'city'] },
  { id: 'design', label: 'Design', matches: ['design', 'interior', 'furniture', 'travel', 'material'] },
  { id: 'photography', label: 'Photography', matches: ['photography', 'photograph', 'photo', 'lens', 'camera', 'visual'] },
];

export interface HomepageSettings {
  /** Select newest items using LIFO or preserve the explicit items order. */
  picsOfWeek?: {
    mode?: 'auto' | 'manual';
    ordering?: 'lifo' | 'manual';
    categories?: HomepagePicsCategory[];
    /** Category shown in the centre of the five-card carousel. */
    centerCategory?: string;
    /** Visual tuning values edited in the homepage admin controls. */
    centerScale?: number;
    sideScale?: number;
    gap?: number;
    /** The only weekly release eligible for the public carousel. */
    activeReleaseId?: string;
    /** Historical/current release records. Omitted content keeps legacy LIFO behaviour. */
    releases?: HomepagePicsRelease[];
  };
  /** Homepage editorial feed. New published articles are included by default. */
  articles?: {
    enabled?: boolean;
    /** Keep the homepage feed live while a reader leaves the page open. */
    autoSync?: boolean;
    /** 0 means all published articles, otherwise show the newest N. */
    limit?: number;
  };
  /**
   * How every article surface is ordered. One setting, not one per surface:
   * the homepage feed, the Articles grid and search all used to sort for
   * themselves, which is how two of them could already disagree.
   */
  articleOrder?: ArticleOrderSettings;
  layout?: HomepageLayoutSettings;
  /** When enabled, safe homepage edits are pushed after a short debounce. */
  autoPublish?: boolean;
  showcase?: HomepageShowcaseSettings;
}

/** Public-shell copy, contacts and default SEO set in the editorial admin. */
export interface SiteSettings {
  brandName?: string;
  footerTitle?: string;
  footerDescription?: string;
  instagramUrl?: string;
  contactEmail?: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  ogImage?: string;
}

export type VisibilitySectionKey = 'gallery' | 'articles' | 'reviews' | 'music' | 'about' | 'manifest' | 'issue' | 'design' | 'studio' | 'radio' | 'podcasts';
export type VisibilityEntityKey = 'articles' | 'items' | 'reviews' | 'libraryItems' | 'authors' | 'studioProjects';

export interface SectionVisibility {
  /** Whether the route itself can be opened. */
  page?: boolean;
  /** Whether the route is listed in the public navigation. */
  navigation?: boolean;
}

export interface SiteVisibility {
  sections?: Partial<Record<VisibilitySectionKey, SectionVisibility>>;
  /** Record ids are stringified so numeric articles and string author ids share one stable schema. */
  entities?: Partial<Record<VisibilityEntityKey, Record<string, boolean>>>;
}

export interface SiteContent {
  theme?: SiteTheme;
  site?: SiteSettings;
  homepage?: HomepageSettings;
  visibility?: SiteVisibility;
  translations: Record<string, Record<string, string>>;
  items: Item[];
  homepageArchive?: HomepageArchiveEntry[];
  articles: Article[];
  reviews: Review[];
  libraryItems: LibraryItem[];
  localizedCollections?: Record<string, LocalizedContentCollection>;
  issue?: Issue;
  issues?: Issue[];
  studio?: Studio;
  authors?: Author[];
  manifest?: Manifest;
  futuroshock?: FuturoshockWork[];
  /* Приходит только в языковом срезе (`?lang=`): в нём translations урезаны до
     двух языков, а переключателю нужен полный список. */
  languages?: string[];
  /* Список статей без текстов (?lite=1): тексты приезжают отдельно, см. restoreArticleBodies. */
  lite?: boolean;
}

/* Довгого тире на сайті немає: скрізь середнє «–» (вказівка редактора, 2026-10-03).
   Тексти приходять з адмінки й від перекладача, там довге тире трапляється
   постійно, тож правимо його один раз на вході, на місці, без копії об'єкта. */
function normaliseDashes<T>(node: T): T {
  if (node && typeof node === 'object') {
    const obj = node as unknown as Record<string, unknown>;
    for (const key of Object.keys(obj)) {
      const v = obj[key];
      if (typeof v === 'string') {
        if (v.includes('\u2014') || v.includes('&mdash;')) obj[key] = v.replace(/\u2014/g, '\u2013').replace(/&mdash;/g, '&ndash;');
      } else if (v && typeof v === 'object') {
        normaliseDashes(v);
      }
    }
  }
  return node;
}

const content = normaliseDashes(rawContent) as SiteContent;

// ── Live content layer (VPS is the source of truth) ──────────────────────────
// The admin saves content to the VPS API, and the public site fetches it live
// on startup via loadLiveContent(). The bundled `content` above is the offline
// fallback: if the VPS is unreachable, the site keeps rendering the last build.
/* Daily keeps its own document (api.eprisjournal.com/daily/content): own
   records, own ids, English only. The journal reads /content as before. */
export const CONTENT_API = 'https://api.eprisjournal.com/content';
export const DAILY_CONTENT_API = 'https://api.eprisjournal.com/daily/content';
const contentApi = (): string => (siteEdition() === 'daily' ? DAILY_CONTENT_API : CONTENT_API);

let liveContent: SiteContent | null = null;
/* ETag свой на каждый языковой срез: у /content?lang=UA и ?lang=DE разные тела,
   и общий тег заставлял бы сервер отвечать 200 на заведомо неизменившийся срез
   (или, хуже, 304 на чужой). */
const liveContentEtags: Record<string, string> = {};
const contentListeners = new Set<() => void>();

/** Subscribe to live-content swaps; returns an unsubscribe fn. */
export function subscribeContent(cb: () => void): () => void {
  contentListeners.add(cb);
  return () => { contentListeners.delete(cb); };
}
function notifyContentChanged(): void {
  contentListeners.forEach((cb) => { try { cb(); } catch { /* ignore */ } });
}

/* ЯЗЫКОВЫЕ СРЕЗЫ НАКАПЛИВАЮТСЯ, А НЕ ВЫТЕСНЯЮТ ДРУГ ДРУГА.

   `?lang=UA` привозит только украинский набор. Если просто положить ответ на
   место предыдущего, то переключение на немецкий покажет английский текст –
   немецкого набора в памяти уже нет, – и так до конца загрузки следующего
   среза. Поэтому наборы по языкам сливаются поверх предыдущего состояния, а
   стартовой основой служит собранный бандл: в нём есть все языки, пусть и от
   последней сборки. Переключение мгновенно показывает осмысленный текст, а
   свежий срез приезжает следом и перекрывает его.

   Устаревшие наборы из бандла безопасны: mergeLocalizedArray накладывает
   перевод только на записи, которые есть в ЖИВОЙ базе, поэтому перевод
   удалённой статьи никуда не всплывёт. */
export function applyLiveContent(json: SiteContent): void {
  normaliseDashes(json);
  if (siteEdition() === 'daily') {
    /* Daily's own document: every record in it is a Daily piece, and nothing
       of the journal's bundled translations may be merged into it (ids of the
       two publications overlap). English only. */
    for (const a of json.articles || []) (a as Article).edition = 'daily';
    json.localizedCollections = {};
    liveContent = { ...json };
    notifyContentChanged();
    return;
  }
  const previous = liveContent || content;
  if (json.lite) restoreArticleBodies(json, previous);
  const merged: SiteContent = { ...json };
  merged.localizedCollections = {
    ...(previous.localizedCollections || {}),
    ...(json.localizedCollections || {}),
  };
  merged.translations = { ...(previous.translations || {}), ...(json.translations || {}) };
  if (previous.manifest || json.manifest) {
    merged.manifest = { ...(previous.manifest || {}), ...(json.manifest || {}) } as Manifest;
  }
  liveContent = merged;
  notifyContentChanged();
}

/* ЛЁГКИЙ СРЕЗ БЕЗ ТЕКСТОВ СТАТЕЙ.

   /content?lang=EN&lite=1 отдаёт список статей без `content`: 1,8 МБ из 2,2 МБ английского среза (130 КБ в gzip
   вместо 710). Тексты, которые не менялись с последней сборки, берём из неё же (или из уже загруженного):
   совпадают id и updatedAt – значит, это тот же текст. Остальные (а сам бандл тоже без текстов) добираем отдельным запросом
   /content/bodies: когда статью открывают и когда пользуются поиском. */
function restoreArticleBodies(json: SiteContent, previous: SiteContent): void {
  const old = new Map<string, Article>();
  for (const a of previous.articles || []) old.set(String(a.id), a);
  for (const a of json.articles || []) {
    if (a.content !== undefined) continue;
    const o = old.get(String(a.id));
    if (o && o.content !== undefined && (o.updatedAt || '') === (a.updatedAt || '')) a.content = o.content;
  }
}

const bodiesInflight = new Set<string>();
async function fetchArticleBodies(ids: string[]): Promise<void> {
  const todo = ids.filter((id) => !bodiesInflight.has(id));
  if (!todo.length) return;
  todo.forEach((id) => bodiesInflight.add(id));
  try {
    for (let i = 0; i < todo.length; i += 20) {
      const chunk = todo.slice(i, i + 20);
      const token = previewToken ? `&token=${encodeURIComponent(previewToken)}` : '';
      const ask = () => fetch(`${CONTENT_API}/bodies?section=articles&ids=${chunk.join(',')}${token}`, { cache: 'no-store' }).catch(() => null);
      let res = await ask();
      if (!res?.ok) { await new Promise((done) => { setTimeout(done, 1500); }); res = await ask(); }
      if (!res?.ok) continue;
      const data = await res.json().catch(() => null) as { bodies?: Record<string, Article['content']> } | null;
      if (!data || !data.bodies || !liveContent) continue;
      let changed = false;
      for (const a of liveContent.articles || []) {
        const body = data.bodies[String(a.id)];
        if (body !== undefined && a.content === undefined) { a.content = normaliseDashes(body); changed = true; }
      }
      if (changed) notifyContentChanged();
    }
  } finally {
    todo.forEach((id) => bodiesInflight.delete(id));
  }
}
/** Статьи живого списка, у которых текста пока нет (не доехал или запрос не удался). */
function missingBodyIds(): string[] {
  if (!liveContent || !liveContent.lite) return [];
  return (liveContent.articles || []).filter((a) => a.content === undefined).map((a) => String(a.id));
}
/** Поиск ищет и по текстам: когда им пользуются, добираем недостающие (один раз, ~600 КБ в gzip). */
export function ensureAllArticleBodies(): void {
  const miss = missingBodyIds();
  if (miss.length) void fetchArticleBodies(miss);
}
/** Открытой статье нужен текст прямо сейчас: просим его отдельно, не дожидаясь очередного обновления. */
export function ensureArticleBody(id: number | string): void {
  const key = String(id);
  if (missingBodyIds().includes(key)) void fetchArticleBodies([key]);
}

/**
 * Fetches the live content from the VPS and swaps it in. Repeat calls use the
 * ETag from the previous response, so unchanged content answers with a tiny
 * 304 response instead of downloading the whole editorial JSON again.
 * Resolves to true on success (including 304), false on any failure (network,
 * timeout, bad shape) – in which case the bundled fallback stays unaffected.
 */
export async function loadLiveContent(timeoutMs = 12000, lang?: string): Promise<boolean> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  /* Читателю нужен один язык из семи. Полный документ – это ~700 КБ в gzip,
     срез – 216 КБ (109 КБ для английского), и на мобильной связи разница
     решает, откроется ли страница вообще: см. таймауты предпросмотра в
     App.tsx. Без параметра сервер по-прежнему отдаёт всё целиком. */
  const code = String(lang || '').trim().toUpperCase();
  const api = contentApi();
  /* Английский (а сайт теперь английский) берём без текстов статей: 130 КБ вместо 710. Другие языки и Daily – как раньше. */
  const lite = code === 'EN' && siteEdition() !== 'daily';
  const url = /^[A-Z]{2}$/.test(code) ? `${api}?lang=${code}${lite ? '&lite=1' : ''}` : api;
  const etagKey = /^[A-Z]{2}$/.test(code) ? code + (lite ? '-lite' : '') : '*';
  try {
    const known = liveContentEtags[etagKey];
    const headers = known ? { 'If-None-Match': known } : undefined;
    const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store', headers });
    if (res.status === 304) return true;
    if (!res.ok) return false;
    const json = await res.json();
    if (!json || typeof json !== 'object' || !json.translations || !Array.isArray(json.articles)) {
      return false;
    }
    liveContentEtags[etagKey] = res.headers.get('ETag') || known || '';
    applyLiveContent(json as SiteContent);
    return true;
  } catch {
    return false; // keep bundled fallback
  } finally {
    clearTimeout(timer);
  }
}

// ── Preview override ─────────────────────────────────────────────────────────
// The admin can preview an unsaved issue draft by writing its full content JSON
// to localStorage and opening /issue?preview=1. App.tsx reads it and calls
// setPreviewOverride before render; the issue/studio/content read-paths below
// then resolve against the override instead of the live/bundled content.
let previewContent: SiteContent | null = null;
let previewIssueId: number | null = null;

/* ── Ссылка на черновик ──────────────────────────────────────────────────────
   Прежний предпросмотр жил в localStorage: он показывал черновик только тому,
   кто нажал кнопку в панели, и переслать его автору или редактору было нечем.
   Теперь у записи может быть `previewToken`, и ссылка вида
   /article/<slug>?preview=<token> открывает её у любого, кому эту ссылку дали,
   не публикуя запись на сайте. Токен сверяется с конкретной записью, поэтому
   одна ссылка открывает ровно один материал, а не все черновики разом. */
let previewToken: string | null = null;
export function setPreviewToken(token: string | null): void {
  previewToken = token && token.trim() ? token.trim() : null;
}
/* Открыта ли страница по ссылке на черновик. Приложению это нужно до того, как
   что-то отрисовано: черновика нет в собранном бандле, он приходит только из
   живого контента, и ждать его в этом случае надо иначе, чем обычную статью. */
export function hasPreviewToken(): boolean {
  return previewToken !== null;
}
function matchesPreviewToken(entry: unknown): boolean {
  if (!previewToken) return false;
  const token = (entry as { previewToken?: string } | null)?.previewToken;
  return typeof token === 'string' && token.length > 0 && token === previewToken;
}

/* Тот же вопрос, но по коллекции и идентификатору: проверка видимости знает
   только их, а не саму запись. */
function matchesPreviewTokenFor(collection: string, id: string | number): boolean {
  if (!previewToken) return false;
  const list = (src() as unknown as Record<string, unknown>)[collection];
  if (!Array.isArray(list)) return false;
  const entry = list.find((candidate) => String((candidate as { id?: unknown })?.id) === String(id));
  return matchesPreviewToken(entry);
}
export function setPreviewOverride(json: SiteContent | null, issueId?: number | null): void {
  previewContent = json;
  previewIssueId = issueId ?? null;
}
function src(): SiteContent {
  return previewContent || liveContent || content;
}
function isPreview(): boolean {
  return previewContent !== null;
}

const DEFAULT_SECTION_VISIBILITY: Record<VisibilitySectionKey, Required<SectionVisibility>> = {
  gallery:   { page: true, navigation: true },
  articles:  { page: true, navigation: true },
  reviews:   { page: true, navigation: true },
  // Hidden by default until there's actual content to show - flip both to
  // true from the admin's visibility panel (or here) when ready to launch.
  music:     { page: false, navigation: false },
  about:     { page: true, navigation: true },
  manifest:  { page: true, navigation: false },
  issue:     { page: true, navigation: true },
  design:    { page: true, navigation: true },
  studio:    { page: true, navigation: false },
  radio:     { page: true, navigation: true },
  podcasts:  { page: true, navigation: true },
};

export function getSectionVisibility(key: VisibilitySectionKey): Required<SectionVisibility> {
  const fallback = DEFAULT_SECTION_VISIBILITY[key];
  const configured = src().visibility?.sections?.[key];
  return {
    page: typeof configured?.page === 'boolean' ? configured.page : fallback.page,
    navigation: typeof configured?.navigation === 'boolean' ? configured.navigation : fallback.navigation,
  };
}

/**
 * music.eprisjournal.com is the section's own front door: it makes no sense
 * for that domain to redirect a visitor away from the one thing it exists to
 * show, whatever the CMS visibility toggle (meant for the eprisjournal.com
 * nav/route) currently says. eprisjournal.com/music keeps obeying the toggle
 * as before – this only widens what counts as "enabled" on the subdomain.
 */
export function isMusicHost(): boolean {
  try {
    return window.location.hostname === 'music.eprisjournal.com';
  } catch {
    return false;
  }
}

/* ── Editions: main journal vs EPRIS Daily ─────────────────────────────
   One build serves both hosts. daily.eprisjournal.com shows only pieces
   marked edition: 'daily'; eprisjournal.com shows everything else. Locally
   (localhost, previews) `?edition=daily` switches to the Daily view for the
   tab's session, `?edition=main` switches back. */
export type Edition = 'main' | 'daily';
export const DAILY_HOST = 'daily.eprisjournal.com';
export const EDITION_ORIGIN: Record<Edition, string> = {
  main: 'https://eprisjournal.com',
  daily: 'https://daily.eprisjournal.com',
};

export function articleEdition(entry: { edition?: string } | null | undefined): Edition {
  return entry && entry.edition === 'daily' ? 'daily' : 'main';
}

let cachedEdition: Edition | null = null;
export function siteEdition(): Edition {
  if (cachedEdition) return cachedEdition;
  let edition: Edition = 'main';
  try {
    const host = window.location.hostname;
    if (host === DAILY_HOST) {
      edition = 'daily';
    } else if (host !== 'eprisjournal.com' && host !== 'www.eprisjournal.com') {
      const param = new URLSearchParams(window.location.search).get('edition');
      if (param === 'daily' || param === 'main') {
        try { sessionStorage.setItem('epris_edition', param); } catch { /* storage may be unavailable */ }
      }
      let stored: string | null = null;
      try { stored = sessionStorage.getItem('epris_edition'); } catch { /* storage may be unavailable */ }
      if ((param || stored) === 'daily') edition = 'daily';
    }
  } catch { /* no window (build scripts) */ }
  cachedEdition = edition;
  return edition;
}

export function isDailySite(): boolean {
  return siteEdition() === 'daily';
}

/** Canonical origin of the site being viewed (no trailing slash). */
export function siteOrigin(): string {
  return EDITION_ORIGIN[siteEdition()];
}

/**
 * An article that belongs to the OTHER edition, matched by numeric id or by
 * a slug predicate. Used to send a reader who followed a link to the wrong
 * host over to the right one instead of showing "not found".
 */
export function findArticleInOtherEdition(match: (article: Article) => boolean): Article | null {
  const mine = siteEdition();
  // On Daily the journal is only known from the bundled snapshot; the journal
  // site does not load Daily's document, so it never redirects there.
  const pool = mine === 'daily' ? content : src();
  const list = Array.isArray(pool.articles) ? pool.articles : [];
  return list.find((a) => articleEdition(a) !== mine && isEntityLive(a) && match(a)) || null;
}

export function isSectionEnabled(key: VisibilitySectionKey): boolean {
  if (key === 'music' && isMusicHost()) return true;
  return getSectionVisibility(key).page;
}

export function isSectionInNavigation(key: VisibilitySectionKey): boolean {
  const state = getSectionVisibility(key);
  return state.page && state.navigation;
}

function isEntityVisible(collection: VisibilityEntityKey, id: string | number): boolean {
  if (isPreview()) return true;
  /* Ссылка предпросмотра обязана открывать и СКРЫТУЮ запись.
     Первая версия обходила только фильтр черновиков, а видимость проверялась
     отдельно и записывала статью обратно в невидимые – то есть ссылка не
     работала ровно в том случае, ради которого её и делают: показать на
     утверждение материал, который ещё не должен стоять на сайте. */
  if (matchesPreviewTokenFor(collection, id)) return true;
  return src().visibility?.entities?.[collection]?.[String(id)] !== false;
}

// Admin "add new" seeds every collection with a blueprint stub whose fields are
// obvious placeholders ("New editorial story", "…– replace me"). If the author
// never fills it in, that stub used to leak onto the public site – and once an
// AI translate pass ran over it, translated placeholders ("замініть мене") got
// stored per-locale and overrode the real base content for that language even
// after the base entry was rewritten into a real piece. Both are the same bug:
// unedited blueprint text being treated as real content.
//
// Detection is anchored on the FULL, distinctive seed strings (exact blueprint
// titles + whole "replace me"/"before publishing" phrases and their translated
// forms) – never on short fragments, because fragments like "замін" also occur
// inside real words ("незамінне"/"irreplaceable") and would wrongly hide real
// translations. Any real edit changes the title or copy and clears the flag.
// Blueprint titles, EN seeds + the AI-translated forms found in every locale.
// An unedited stub keeps one of these titles verbatim; real content never does.
const PLACEHOLDER_TITLES = new Set([
  // EN blueprint titles (admin)
  'new editorial story', 'new practical guide', 'new photo essay',
  'new review', 'new gallery item', 'new file',
  // "New gallery item" translated
  'neues galerieelement', 'nuevo elemento de la galería', 'yeni galeri öğesi',
  'nuovo elemento della galleria', 'новый элемент галереи', 'новий елемент галереї',
  // "New editorial story" translated
  'neue redaktionelle geschichte', 'nueva historia editorial', 'yeni editoryal hikaye',
  'nuova storia editoriale', 'новая редакционная история', 'нова редакційна історія',
]);
// The "…– replace me" subtitle imperative, one distinctive token per language.
// These never appear in real prose (unlike the fragment "замін", which is inside
// real words like "незамінне"), so substring matching is safe.
const PLACEHOLDER_PHRASES = [
  'replace me', 'replace with real copy before publishing',
  'замініть мене', 'замініть на справжню копію',     // UA
  'замените меня', 'замените реальной копией',        // RU
  'ersetze mich',                                     // DE
  'reemplázame',                                      // ES
  'beni değiştir',                                    // TR
  'sostituiscimi',                                    // IT
];

/**
 * True when an entity is still an unedited blueprint stub (its title is a known
 * seed title, or its subtitle/description/excerpt still carries a placeholder
 * phrase). Used to hide such stubs from the public site and to ignore
 * placeholder localized overrides so they fall back to the real base content.
 */
export function isPlaceholderEntity(entry: unknown): boolean {
  if (!entry || typeof entry !== 'object') return false;
  const e = entry as Record<string, unknown>;
  const title = typeof e.title === 'string' ? e.title.trim().toLowerCase() : '';
  if (title && PLACEHOLDER_TITLES.has(title)) return true;
  const haystack = [e.subtitle, e.description, e.excerpt]
    .filter((v): v is string => typeof v === 'string')
    .join(' ')
    .toLowerCase();
  return PLACEHOLDER_PHRASES.some((p) => haystack.includes(p));
}

function hasLocalizedPayload(entry: unknown): boolean {
  // A localized entry that is still a translated placeholder must not override
  // real base content – treat it as no payload so the merge falls back.
  if (isPlaceholderEntity(entry)) return false;
  if (!entry || typeof entry !== 'object') return false;
  const record = entry as Record<string, unknown>;
  const textKeys = ['title', 'excerpt', 'content', 'subject', 'author', 'category', 'caption', 'alt', 'credit', 'description'];
  return textKeys.some((key) => {
    const value = record[key];
    if (typeof value === 'string') return value.trim().length > 0;
    if (Array.isArray(value)) return value.length > 0;
    return value && typeof value === 'object' && Object.keys(value).length > 0;
  });
}

// A localized entry is a full deep-clone snapshot of the base entry, taken when
// its translation was first created (admin app.js: getSectionArray →
// deepClone(base)). It then drifts: later edits to the BASE entry – a swapped
// hero image, added/removed content blocks, a new gallery – never reach the
// snapshot, so a whole-object override froze every language at translation time
// while English moved on. That is the root cause of "content differs by
// language": readers saw stale images and truncated articles in every locale
// that had ever been translated.
//
// The fix is to treat a localized entry as a TEXT OVERLAY, not a replacement:
// the base entry is authoritative for structure and media, and only translated
// text fields are overlaid from the localized copy. These fields are structure/
// media/state/links – never translated prose – so they always come from base.
const BASE_AUTHORITATIVE_FIELDS = new Set([
  // A person's name is identity, not translated copy. Keeping both author
  // fields base-owned prevents a stale locale from showing a different writer
  // (or an old placeholder) on the same article/review.
  'id', 'picsId', 'imageSeed', 'imageUrl', 'imageFocus', 'author', 'authorId', 'draft', 'publishAt', 'updatedAt',
  // The other credits are identities too, and the translator, handed a
  // locale's copy, may return their ids "translated".
  'contributorId', 'coAuthorIds', 'hideSupport', 'contributorFirst',
  'url', 'link', 'rating', 'featured', 'coordinates',
  // When an article was published is a fact about the article, not a translated
  // string. Left overlayable, a stale locale bucket could order that language's
  // feed differently from every other one – the same class of drift that made
  // translated article bodies diverge from the base before the text-overlay fix.
  'publishedAt',
  // Card media and card layout are properties of the design, not of a
  // language. Translations may override previewTitle/previewExcerpt, which are
  // copy, and nothing else about the card.
  'previewImageUrl', 'previewFocus', 'previewHideExcerpt', 'previewHideAuthor',
  // Where a piece appears is an editorial decision about the whole article,
  // taken once, not per language. `desk` included: a translation that could
  // flip it would put the same piece under /articles in one language and
  // /music in another.
  'hideOnHome', 'hideInList', 'desk',
]);

// Content-block types whose `content` field is translatable prose (a string).
// For every other block type `content` is media/data (an image URL, a gallery
// URL array, a map's coordinates) and must come from the base block.
const BLOCK_PROSE_TYPES = new Set(['text', 'header', 'quote', 'note']);

// Merge one localized block's text onto a base block, keeping the base block's
// structure and media. Blocks are matched positionally; if the types differ at
// this index the localized array has structurally diverged from base, so we keep
// the base block wholesale (English but correct) rather than paint mismatched
// text onto it.
function mergeContentBlock(base: ContentBlock, localized: ContentBlock | undefined): ContentBlock {
  if (!localized || base.type !== localized.type) return base;
  const merged: ContentBlock = { ...base };
  if (typeof localized.caption === 'string' && localized.caption.trim()) merged.caption = localized.caption;
  if (typeof localized.alt === 'string' && localized.alt.trim()) merged.alt = localized.alt;
  if (typeof localized.credit === 'string' && localized.credit.trim()) merged.credit = localized.credit;
  if (Array.isArray(localized.alts) && localized.alts.length) merged.alts = localized.alts;

  if (BLOCK_PROSE_TYPES.has(base.type)) {
    if (typeof localized.content === 'string') merged.content = localized.content;
  } else if (base.type === 'checklist') {
    const lc = localized.content as { items?: string[] } | undefined;
    if (lc && typeof lc === 'object' && Array.isArray(lc.items)) merged.content = localized.content;
  } else if (base.type === 'poll') {
    // Translate question + option labels, but keep vote counts from base (they
    // are live data, not text, and the localized snapshot's counts are stale).
    const bc = base.content as { question?: string; options?: { label: string; votes: number }[] } | undefined;
    const lc = localized.content as { question?: string; options?: { label: string; votes: number }[] } | undefined;
    if (bc && lc && Array.isArray(bc.options) && Array.isArray(lc.options)) {
      merged.content = {
        question: typeof lc.question === 'string' ? lc.question : (bc.question || ''),
        options: bc.options.map((opt, i) => ({
          ...opt,
          label: (lc.options![i] && typeof lc.options![i].label === 'string') ? lc.options![i].label : opt.label,
        })),
      };
    }
  }
  // image / gallery / mosaic / video / audio / link / map: content stays base.
  return merged;
}

// Base defines the block count and structure; localized supplies text where an
// index exists and its type matches. Extra base blocks (added after translation)
// render in the base language instead of vanishing – a full article beats a
// silently truncated one.
function mergeContentBlocks(base: ContentBlock[], localized: unknown): ContentBlock[] {
  if (!Array.isArray(localized)) return base;
  return base.map((b, i) => mergeContentBlock(b, (localized as ContentBlock[])[i]));
}

// Overlay a localized entry's translated text onto the base entry. Structure and
// media always come from base (see BASE_AUTHORITATIVE_FIELDS); `content` blocks
// and item `images` get a per-index text merge so their media stays base-owned.
function mergeEntryTextOntoBase<T extends { id: number }>(base: T, localized: T): T {
  const merged: Record<string, unknown> = { ...base };
  const baseRec = base as Record<string, unknown>;
  const localizedRec = localized as Record<string, unknown>;
  for (const [key, value] of Object.entries(localized as Record<string, unknown>)) {
    if (BASE_AUTHORITATIVE_FIELDS.has(key)) continue;

    if (key === 'content' && Array.isArray(baseRec.content)) {
      merged.content = mergeContentBlocks(baseRec.content as ContentBlock[], value);
      continue;
    }
    if (key === 'images' && Array.isArray(baseRec.images)) {
      // Item detail photos: URLs are media (base), only captions are translated.
      const localizedImages = Array.isArray(value) ? (value as { url: string; caption?: string }[]) : [];
      merged.images = (baseRec.images as { url: string; caption?: string }[]).map((img, i) => {
        const li = localizedImages[i];
        return (li && typeof li.caption === 'string' && li.caption.trim()) ? { ...img, caption: li.caption } : img;
      });
      continue;
    }

    // Generic translated text field: overlay only when it carries real payload,
    // so an empty/missing localized field never blanks a populated base one.
    if (typeof value === 'string') { if (value.trim()) merged[key] = value; }
    else if (Array.isArray(value)) { if (value.length) merged[key] = value; }
    else if (value && typeof value === 'object') { if (Object.keys(value).length) merged[key] = value; }
  }
  // Homepage artwork fields inherit from the localized editorial source when
  // an older translation snapshot has no dedicated home copy. This keeps the
  // always-inherited card metadata multilingual instead of leaking EN values
  // into RU/UA/DE/IT/ES/TR until somebody manually opens every card.
  if (!String(localizedRec.homeTitle || '').trim() && typeof localizedRec.title === 'string' && localizedRec.title.trim()) {
    merged.homeTitle = localizedRec.title;
  }
  if (!String(localizedRec.homeSubtitle || '').trim() && typeof localizedRec.subtitle === 'string' && localizedRec.subtitle.trim()) {
    merged.homeSubtitle = localizedRec.subtitle;
  }
  if (!String(localizedRec.homeDescription || '').trim() && typeof localizedRec.description === 'string' && localizedRec.description.trim()) {
    merged.homeDescription = localizedRec.description;
  }
  return merged as T;
}

// A localized snapshot with a different content shape belongs to an older
// version of the record. Never let its title/metadata overlay the current
// entry: that is how a recycled review id ended up showing the Olea title on
// top of the Le Dauphine photo essay. The current base remains the safe,
// structure-authoritative fallback until the locale is repaired.
function hasContentShapeMismatch<T extends { id: number }>(base: T, localized: T): boolean {
  const baseRec = base as Record<string, unknown>;
  const localizedRec = localized as Record<string, unknown>;
  if (!('content' in baseRec) || !('content' in localizedRec)) return false;
  const baseContent = baseRec.content;
  const localizedContent = localizedRec.content;
  if (Array.isArray(baseContent) !== Array.isArray(localizedContent)) return true;
  return Array.isArray(baseContent)
    && Array.isArray(localizedContent)
    && baseContent.length !== localizedContent.length;
}

function mergeLocalizedArray<T extends { id: number }>(value: T[] | undefined, fallback: T[]): T[] {
  if (!Array.isArray(value)) {
    return fallback;
  }

  // Only override entries that exist in root (fallback). Never add extra
  // localized-only entries. Prefer a localized entry whenever it has real
  // payload; fall back for empty shells so language switching never silently
  // drops back to English. The overlay itself (mergeEntryTextOntoBase) keeps
  // structure/media base-owned so a stale snapshot can't freeze this language.
  const localizedById = new Map(value.map((entry) => [Number(entry.id), entry]));
  return fallback.map((entry) => {
    const localized = localizedById.get(Number(entry.id));
    if (!localized) return entry;
    if (!hasLocalizedPayload(localized)) return entry;
    if (hasContentShapeMismatch(entry, localized)) return entry;
    return mergeEntryTextOntoBase(entry, localized);
  });
}

// The homepage Gallery ("items") had a real incident: its root collection was
// completely restructured (old travel captions replaced with new long-form
// pieces, ids reused) while stale per-locale translations for those same ids
// were never cleared – every non-English reader kept seeing the old, unrelated
// item merged with the new one's id. mergeLocalizedArray's per-id merge can't
// tell "this id still means the same thing" from "this id was recycled for
// different content," and a timestamp-based check was already tried and
// reverted elsewhere in this file for making valid translations disappear.
// Two cheap, unambiguous signals that need no admin-side bookkeeping – if
// either fires, the whole locale items bucket is untrustworthy and it's safer
// to show the current English items than a bucket that may no longer correspond
// to the same entries:
//   1. Different LENGTH than the current root – structurally diverged.
//   2. Contains a placeholder stub ("New gallery item" and its translations) –
//      an unfinished/stale translation pass, so the "real-looking" siblings in
//      the same bucket (which the per-id merge can't tell are stale) can't be
//      trusted either. This is what caught the recycled-id incident again: every
//      locale's items still translated the OLD deleted pieces on reused ids.
/* ЗАЩИТА ОТ ЧУЖОГО ПЕРЕВОДА – ПОЗАПИСНО, А НЕ ВСЕМ НАБОРОМ.
 *
 * Прежняя версия выключала перевод ЦЕЛИКОМ, если в языковом наборе оказалось
 * не столько же записей, сколько в базе, или хоть одна заглушка. Замысел был
 * верный (перевод удалённого обзора однажды подменил собой живой), но цена
 * оказалась несоразмерной: в наборе обзоров лежит шесть записей против трёх
 * в базе – переводы двух удалённых и один черновик, – и из-за них читатель на
 * украинском видел ВСЕ обзоры по-английски. Причём навсегда: сам собой лишний
 * перевод не исчезнет.
 *
 * Сопоставление идёт по id. Перевод записи применяется, если запись есть в
 * базе, её структура совпадает и в переводе действительно что-то написано.
 * Лишние записи в языковом наборе просто игнорируются – они больше не могут
 * ни подменить живой обзор, ни отменить перевод остальных.
 *
 * Разбор мусора при этом остаётся нужным: см. уборку осиротевших переводов –
 * данные чистятся отдельно, но сайт не должен зависеть от их чистоты. */
function mergeLocalizedItems<T extends { id: number }>(value: T[] | undefined, fallback: T[]): T[] {
  if (!Array.isArray(value)) return fallback;
  const baseIds = new Set(fallback.map((entry) => Number(entry.id)));
  const usable = value.filter((localized) => baseIds.has(Number(localized.id)) && !isPlaceholderEntity(localized));
  return mergeLocalizedArray(usable, fallback);
}

export function getAvailableLanguages(): string[] {
  if (siteEdition() === 'daily') return [DEFAULT_LANGUAGE];   // Daily is English only
  /* В языковом срезе translations урезаны до своего языка плюс EN, поэтому
     список берётся из явного поля `languages`. Без него (полный ответ или
     собранный бандл) остаётся прежний путь – по ключам словаря. */
  const declared = src().languages;
  const allLangs = Array.isArray(declared) && declared.length
    ? [...declared]
    : Object.keys(src().translations);
  if (!allLangs.includes(DEFAULT_LANGUAGE)) {
    allLangs.unshift(DEFAULT_LANGUAGE);
  }
  return allLangs;
}

/**
 * Which of the site's languages actually have a real translation for one
 * article/review, so the per-piece language switcher can hide options that
 * would silently fall back to English rather than offer a language that
 * looks selected but changes nothing on screen. The base language is always
 * available; every other language needs a non-placeholder localized entry
 * for this id (the same signal `getContentForLanguage` already merges on).
 */
export function getAvailableLanguagesForEntity(section: 'articles' | 'reviews', id: number): string[] {
  const c = src();
  const localized = c.localizedCollections || {};
  return getAvailableLanguages().filter((lang) => {
    if (lang === DEFAULT_LANGUAGE) return true;
    const bucket = localized[lang]?.[section];
    const entry = Array.isArray(bucket) ? bucket.find((e) => Number(e.id) === Number(id)) : undefined;
    return hasLocalizedPayload(entry);
  });
}

/**
 * True when an entity (article, review, item, library item) should be
 * visible to readers: not a draft, and its publishAt moment (if any) has
 * passed. The admin preview bypasses this so drafts can be proofread on
 * the real site.
 */
export function isEntityLive(e: { draft?: boolean; publishAt?: string }): boolean {
  // Черновик, открытый по своей ссылке предпросмотра, читается как обычная
  // запись – но только он один и только при точном совпадении токена.
  if (matchesPreviewToken(e)) return true;
  if (e.draft) return false;
  const publishTimestamp = e.publishAt ? Date.parse(e.publishAt) : NaN;
  // A blueprint is never reader-facing content. Older admin versions could
  // remove `draft` before the first real edit, which made a template look
  // published on mobile clients. A title/copy placeholder stays hidden until
  // the editor replaces it with actual material, regardless of legacy flags.
  if (isPlaceholderEntity(e)) return false;
  if (e.publishAt) {
    if (Number.isFinite(publishTimestamp) && publishTimestamp > Date.now()) return false;
  }
  return true;
}

/** @deprecated use isEntityLive – kept as an alias for back-compat. */
export const isArticleLive = isEntityLive;

export function getContentForLanguage(lang: string): LanguageContent {
  const c = src();
  const bucket = (c.localizedCollections || {})[lang] || {};

  // "Is this an unfilled blueprint stub?" is a property of the BASE entry, not
  // of any translation. A localized overlay carries the *translated* stub text
  // (e.g. base "New editorial story" → UA "Нова редакційна історія"), which a
  // post-merge check can't recognise. So drop placeholder base entries here,
  // before the merge – mergeLocalizedArray never adds locale-only entries, so
  // an orphaned localized stub for the same id is dropped along with it. Admin
  // preview keeps everything so stubs remain visible for editing.
  const liveBase = <T,>(arr: T[]): T[] => isPreview() ? arr : arr.filter((e) => matchesPreviewToken(e) || !isPlaceholderEntity(e));

  // Rubrics come from one editorial dictionary keyed by the English rubric (see taxonomy.ts).
  const articles = withLocalizedTaxonomy(mergeLocalizedArray(bucket.articles, liveBase(c.articles)), c.articles, lang);
  // Reviews hit the same recycled-id trap the Gallery did: every locale still
  // carries a translation of a deleted restaurant review on id 1, so readers of
  // UA/RU/DE opened "Симфонія смаків / Ресторан «Олеа», Лімасол" sitting on top
  // of the Le Dauphine body. The buckets also hold a "New review" stub and one
  // entry more than the root. Both signals are exactly what mergeLocalizedItems
  // screens for, so reviews get the same guard: an untrustworthy bucket falls
  // back to the base language instead of mixing two different reviews together.
  const reviews = withLocalizedTaxonomy(mergeLocalizedItems(bucket.reviews, liveBase(c.reviews)), c.reviews, lang);
  const items = mergeLocalizedItems(bucket.items, liveBase(c.items));
  const libraryItems = mergeLocalizedArray(bucket.libraryItems, liveBase(c.libraryItems));

  // Each host shows its own edition. A draft opened by its preview link is
  // shown on either host, so editors can proofread a Daily piece anywhere.
  // The edition is read from the BASE entry: a translation may not carry it.
  const edition = siteEdition();
  const baseEdition = new Map((c.articles || []).map((a) => [Number(a.id), articleEdition(a)]));
  const liveArticles = isPreview()
    ? articles
    : articles.filter((entry) => isEntityLive(entry) && isEntityVisible('articles', entry.id)
      && ((baseEdition.get(Number(entry.id)) || articleEdition(entry)) === edition || matchesPreviewToken(entry)));
  const liveItems = isPreview() ? items : items.filter((entry) => isEntityLive(entry) && isEntityVisible('items', entry.id));

  return {
    // Pics of the week is a photo-only editorial collection. Articles remain
    // available in the Articles section below the gallery, but are never
    // promoted into this image strip automatically.
    items: liveItems,
    articles: liveArticles,
    reviews: isPreview() ? reviews : reviews.filter((entry) => isEntityLive(entry) && isEntityVisible('reviews', entry.id)),
    libraryItems: isPreview() ? libraryItems : libraryItems.filter((entry) => isEntityLive(entry) && isEntityVisible('libraryItems', entry.id))
  };
}

/** Music-desk pieces: interviews with musicians and artists, shown at /music. */
export function isMusicArticle(article: Article): boolean {
  return article.desk === 'music';
}

/** Everything the general /articles grid shows – i.e. every desk but music. */
export function generalArticles(articles: Article[]): Article[] {
  return articles.filter((a) => !isMusicArticle(a));
}

export function musicArticles(articles: Article[]): Article[] {
  return articles.filter(isMusicArticle);
}

/** Music-desk reviews: albums, releases, live performances, shown at /music. */
export function isMusicReview(review: Review): boolean {
  return review.desk === 'music';
}

/** Everything the general /reviews grid shows – every desk but music. */
export function generalReviews(reviews: Review[]): Review[] {
  return reviews.filter((r) => !isMusicReview(r));
}

export function musicReviews(reviews: Review[]): Review[] {
  return reviews.filter(isMusicReview);
}

/**
 * The schema.org type for a review's `itemReviewed`. Search Console flagged
 * the previous value ('Thing') as invalid – Google's Review snippet only
 * recognises a fixed list of types (Book, Event, LocalBusiness, Movie,
 * MusicPlaylist, MusicRecording, Product, …), and 'Thing' – the type every
 * one of those inherits from – isn't itself on it.
 *
 * Categories are free-text editorial labels, not a schema, so this reads
 * them loosely rather than requiring an exact match. Reviewed subjects here
 * are almost always a named restaurant or venue at a real address – that's
 * LocalBusiness, the type schema.org defines for exactly this, and Google's
 * "self-reviewed" restriction on it doesn't apply: EPRIS is a third party
 * reviewing places it has no stake in, the ordinary case the type exists
 * for. Anything that isn't clearly a business, a book or a film falls back
 * to Product, the general type Google documents for a reviewed creative or
 * physical work with no more specific match.
 */
export function itemReviewedType(review: Review): string {
  if (isMusicReview(review)) return 'MusicPlaylist';
  const category = (review.category || '').toLowerCase();
  if (/\b(dining|food|restaurant|café|cafe|bar)\b/.test(category)) return 'LocalBusiness';
  if (/\bbook\b/.test(category)) return 'Book';
  if (/\b(film|movie|cinema)\b/.test(category)) return 'Movie';
  if (/\bgame\b/.test(category)) return 'Game';
  return 'Product';
}

/** Live-aware authors list (preview → live → bundled). Only active authors are returned. */
export function getAuthors(): Author[] {
  return (src().authors || []).filter((a) => a && a.active !== false && isEntityVisible('authors', a.id));
}

/**
 * Resolve the Author record for an article: by explicit authorId first, then by
 * a case-insensitive name match against the `author` string. Returns null when
 * nothing matches so callers can fall back to the plain `author`/`role` fields.
 */
export function resolveAuthor(article: { authorId?: string; author?: string }): Author | null {
  const all = src().authors || [];
  if (article.authorId) {
    const byId = all.find((a) => a.id === article.authorId);
    if (byId) return byId;
  }
  const name = (article.author || '').trim().toLowerCase();
  if (name) {
    const byName = all.find((a) => (a.name || '').trim().toLowerCase() === name);
    if (byName) return byName;
  }
  return null;
}

// Author.role is entered once in the admin in a single language, so it would
// otherwise freeze in that language regardless of the reader's selected
// locale. This lookup translates known role strings per language; unknown
// roles fall back to the raw string as typed.
/* Роль набирается один раз, в одном языке, и раньше таблица знала только один
   вход – русское «Автор». Всё, что редактор написал по-английски, оставалось
   английским для русского читателя, а всё, что осталось по-русски (например,
   роль в старом обзоре), показывалось кириллицей и в английской, и в
   немецкой, и в итальянской версии. Теперь ключом служит ЛЮБОЕ написание из
   строки: ищем по нижнему регистру среди всех вариантов набора. */
const ROLE_SETS: Record<string, string>[] = [
  { EN: 'Author', RU: 'Автор', UA: 'Автор', DE: 'Autor', ES: 'Autor', TR: 'Yazar', IT: 'Autore', FR: 'Auteur' },
  { EN: 'Guest Editor', RU: 'Приглашённый редактор', UA: 'Запрошений редактор', DE: 'Gastredakteur', ES: 'Editor invitado', TR: 'Konuk editör', IT: 'Redattore ospite', FR: 'Rédacteur invité' },
  { EN: 'Editorial Desk', RU: 'Редакция', UA: 'Редакція', DE: 'Redaktion', ES: 'Redacción', TR: 'Yayın kurulu', IT: 'Redazione', FR: 'Rédaction' },
  { EN: 'Editorial team', RU: 'Редакция', UA: 'Редакція', DE: 'Redaktion', ES: 'Redacción', TR: 'Yayın kurulu', IT: 'Redazione', FR: 'Rédaction' },
  { EN: 'Contributing Editor', RU: 'Редактор-корреспондент', UA: 'Редактор-кореспондент', DE: 'Mitarbeitender Redakteur', ES: 'Editor colaborador', TR: 'Katkıda bulunan editör', IT: 'Redattore collaboratore', FR: 'Rédacteur collaborateur' },
  { EN: 'Editor-in-Chief', RU: 'Главный редактор', UA: 'Головний редактор', DE: 'Chefredakteurin', ES: 'Editora jefa', TR: 'Genel yayın yönetmeni', IT: 'Direttrice', FR: 'Rédactrice en chef' },
];

const ROLE_INDEX: Record<string, Record<string, string>> = (() => {
  const index: Record<string, Record<string, string>> = {};
  for (const set of ROLE_SETS) {
    for (const value of Object.values(set)) {
      const key = value.trim().toLocaleLowerCase();
      if (!index[key]) index[key] = set;
    }
  }
  return index;
})();

/** Translate a `role` string into the given language, if the role is known. */
export function translateRole(role: string | undefined, lang: string): string | undefined {
  if (!role) return role;
  const set = ROLE_INDEX[role.trim().toLocaleLowerCase()];
  return set?.[(lang || 'EN').toUpperCase()] || role;
}

/** Роль для строки под заголовком: общее «Author» там ничего не говорит
    (имена стоят строкой выше), поэтому прячется; настоящие роли остаются. */
export function bylineRole(role: string | undefined, lang: string): string | undefined {
  if (!role) return undefined;
  if (ROLE_INDEX[role.trim().toLocaleLowerCase()] === ROLE_SETS[0]) return undefined;
  return translateRole(role, lang);
}

// Back-compat: the bundled translations map. Prefer getTranslations() for
// live-aware lookups (it resolves against the active content source).
export const translations = content.translations;

/** Live-aware translations map (preview → live → bundled). */
export function getTranslations(): Record<string, Record<string, string>> {
  return src().translations;
}

/** Site theme (colors/fonts) from content; empty object falls back to CSS defaults. */
export function getTheme(): SiteTheme {
  return src().theme || {};
}

export function getSiteSettings(): SiteSettings {
  return src().site || {};
}

/**
 * The publication moment of an article, as a number.
 *
 * `publishedAt` first: it is the field that exists to answer this. `date` is a
 * free-text display string and is only a fallback for content written before
 * the backfill; `updatedAt` after it, and 0 last, which sorts an undated piece
 * to the end rather than to the top.
 */
export function articleTimestamp(article: { publishedAt?: string; date?: string; updatedAt?: string }): number {
  for (const value of [article.publishedAt, article.date, article.updatedAt]) {
    const timestamp = value ? Date.parse(value) : Number.NaN;
    if (Number.isFinite(timestamp)) return timestamp;
  }
  return 0;
}

/**
 * THE order of articles. Every surface calls this one function, so the
 * homepage feed, the Articles grid, an issue and search cannot answer the same
 * question differently – which they already did, with two separate sorts in
 * App.tsx and a dead `order` field in the data.
 *
 * Pinned ids come first in the order the editor pinned them. The rest follow
 * the mode. Ids that no longer exist are ignored rather than leaving holes.
 */
export function orderArticles<T extends { id: number; publishedAt?: string; date?: string; updatedAt?: string }>(
  articles: T[],
  settings: ArticleOrderSettings = getHomepageSettings().articleOrder || {},
): T[] {
  const byId = new Map(articles.map((article) => [Number(article.id), article]));
  const taken = new Set<number>();
  const out: T[] = [];

  const take = (id: number) => {
    const key = Number(id);
    if (taken.has(key)) return;
    const article = byId.get(key);
    if (!article) return;      // deleted since it was pinned/placed
    taken.add(key);
    out.push(article);
  };

  (settings.pinned || []).forEach(take);

  const chronological = articles
    .slice()
    .sort((a, b) => articleTimestamp(b) - articleTimestamp(a) || Number(b.id) - Number(a.id));

  if (settings.mode === 'manual') {
    const placed = (settings.manualOrder || []).filter((id) => byId.has(Number(id)));
    const unplaced = chronological.filter((article) => !placed.includes(Number(article.id)));
    // Newly published pieces should not vanish into the middle of a hand-made
    // run: they go to one deliberate end of it, and which end is a setting.
    if (settings.unplaced === 'bottom') {
      placed.forEach(take);
      unplaced.forEach((article) => take(article.id));
    } else {
      unplaced.forEach((article) => take(article.id));
      placed.forEach(take);
    }
  } else {
    chronological.forEach((article) => take(article.id));
  }

  return out;
}

export function getHomepageSettings(): HomepageSettings {
  return src().homepage || {};
}

/**
 * Resolve the deliberately published five-card composition. Returning null is
 * significant: old content did not have release records, so public pages must
 * keep their established category/LIFO fallback until an editor publishes the
 * first explicit release.
 */
export function getActiveHomepagePicsRelease(): HomepagePicsRelease | null {
  const pics = getHomepageSettings().picsOfWeek;
  const activeId = String(pics?.activeReleaseId || '').trim();
  if (!activeId || !Array.isArray(pics?.releases)) return null;
  const release = pics.releases.find((candidate) => String(candidate?.id || '').trim() === activeId);
  if (!release || release.status !== 'published' || !Array.isArray(release.picsIds)) return null;
  return release;
}

/** Published weekly homepage snapshots, newest first. */
export function getHomepageArchive(): HomepageArchiveEntry[] {
  const archive = Array.isArray(src().homepageArchive) ? src().homepageArchive : [];
  return archive
    .filter((entry): entry is HomepageArchiveEntry => Boolean(
      entry
      && Array.isArray(entry.cards)
      && entry.cards.length
      && entry.publicArchive !== false
      && entry.visibleOnSite !== false
    ))
    .slice()
    .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
}

const DEFAULT_ISSUE: Issue = {
  id: 1,
  name: 'Issue 15',
  season: 'Spring 2026',
  coverUrl: 'https://raw.githubusercontent.com/eprisj/eprisj.github.io/main/%D1%81over/main_cover.PNG',
  articleIds: content.articles.map((a) => a.id),
  status: 'published',
};

/**
 * Returns every issue (current schema: content.issues[]). Falls back to the
 * legacy single content.issue object (wrapped in an array) for older saves.
 */
export function getAllIssues(): Issue[] {
  const c = src();
  if (Array.isArray(c.issues) && c.issues.length > 0) {
    return c.issues;
  }
  if (c.issue) {
    return [{ ...c.issue, id: c.issue.id ?? 1 }];
  }
  return [DEFAULT_ISSUE];
}

/**
 * Returns the issue to show by default: the published one, or the most
 * recent one if none is marked published.
 *
 * More than one issue can carry status "published" at once (the admin panel
 * doesn't enforce exclusivity), and .find() used to just grab whichever one
 * happened to sit first in the array – meaning the oldest published issue
 * could silently outrank a newer one published the same day. Picking the
 * highest id among the published ones instead always favours the
 * most-recently-created issue, since ids are assigned in creation order.
 */
export function getLiveIssue(): Issue {
  const issues = getAllIssues();
  if (isPreview() && previewIssueId != null) {
    const target = issues.find((i) => i.id === previewIssueId);
    if (target) return target;
  }
  const published = issues.filter((i) => i.status === 'published');
  if (published.length) {
    return published.reduce((latest, i) => (i.id > latest.id ? i : latest), published[0]);
  }
  return issues[issues.length - 1] || DEFAULT_ISSUE;
}

/**
 * Resolves an issue's articleIds into localized Article objects, in order.
 * Falls back to every article if nothing resolves.
 */
export function resolveIssueArticles(issue: Issue, lang: string = DEFAULT_LANGUAGE): Article[] {
  const localizedArticles = getContentForLanguage(lang).articles;
  const byId = new Map(localizedArticles.map((a) => [Number(a.id), a]));

  const ordered = Array.isArray(issue.articleIds) ? issue.articleIds : [];
  let resolved = ordered
    .map((id) => byId.get(Number(id)))
    .filter((a): a is Article => Boolean(a));

  if (resolved.length === 0) {
    resolved = localizedArticles;
  }

  return resolved;
}

/**
 * Returns the published issue (or the most recent one) with its articles
 * resolved for the given language. id, if provided, selects a specific issue
 * from the archive instead.
 */
export function getIssue(lang: string = DEFAULT_LANGUAGE, id?: number): { issue: Issue; articles: Article[] } {
  const issues = getAllIssues();
  const issue = (id != null ? issues.find((i) => i.id === id) : null) || getLiveIssue();
  return { issue, articles: resolveIssueArticles(issue, lang) };
}

/**
 * Returns all issues (archive + live) with their articles resolved, ordered
 * with the live (published) issue first, then the rest by publishedAt desc.
 */
const DEFAULT_STUDIO: Studio = {
  name: 'Masha Peut Studio',
  instagram: 'https://www.instagram.com/mashapeut/',
  heroImage: '/images/mariia-ivanova.jpg',
  statement: '',
  services: [],
  stats: [],
  projects: [],
};

/**
 * Returns the design studio profile (bio/services/portfolio shown on /studio).
 */
export function getStudio(): Studio {
  const studio = src().studio || DEFAULT_STUDIO;
  if (isPreview()) return studio;
  return {
    ...studio,
    projects: (studio.projects || []).filter((project) => isEntityVisible('studioProjects', project.id)),
  };
}

/* ПРЕДМЕТЫ В ЗАЛАХ МУЗЕЯ.
 *
 * До этого работы в залах были нарисованы кодом и одинаковы для всех: макет
 * умел показать зал, но не умел показать ЭТУ выставку. Теперь расстановку
 * задавала редакция в /admin/museum.html (убран 09.12.2026), а сцена только читает список.
 *
 * Координаты в метрах от центра зала: x поперёк, z вдоль. Высота не
 * хранится – её задаёт `stand`: пол, подиум или стена. Так расстановка
 * переживает изменение габаритов зала, чего абсолютная высота не умеет.
 */
export type MuseumObject = {
  id: string;
  hall: string;
  kind: 'bronze' | 'stone' | 'steel' | 'vitrine' | 'canvas';
  x: number;
  z: number;
  rot?: number;
  scale?: number;
  stand?: 'floor' | 'plinth' | 'wall';
  wall?: 'left' | 'right' | 'back';
  tone?: string;
  width?: number;
  height?: number;
  title?: string;
  author?: string;
  year?: string;
  material?: string;
  dimensions?: string;
  note?: string;
  imageUrl?: string;
  /* Ссылка на материал EPRIS: у объекта в музее почти всегда есть текст,
     который его объясняет, и вести к нему должен сам объект. */
  link?: string;
  draft?: boolean;
  publishAt?: string;
};

export function getMuseumObjects(hall?: string): MuseumObject[] {
  const all = ((src() as { museum?: { objects?: MuseumObject[] } }).museum?.objects || [])
    .filter((item) => item && item.id && isEntityLive(item));
  return hall ? all.filter((item) => item.hall === hall) : all;
}

export function getFuturoshock(): FuturoshockWork[] {
  return (src().futuroshock || []).filter((work) => isEntityLive(work));
}

/**
 * Returns the manifesto entry for a language, falling back to DEFAULT_LANGUAGE
 * (and then to an empty entry) so /manifest always has something to render.
 */
export function getManifest(lang: string = DEFAULT_LANGUAGE): ManifestEntry {
  const all = src().manifest || {};
  return all[lang] || all[DEFAULT_LANGUAGE] || {};
}

export function getIssueArchive(lang: string = DEFAULT_LANGUAGE): { issue: Issue; articles: Article[] }[] {
  // In preview mode, keep drafts so an unpublished issue can be previewed.
  const issues = getAllIssues().filter((i) => isPreview() || i.status !== 'draft');
  const live = getLiveIssue();
  const rest = issues
    .filter((i) => i.id !== live.id)
    .sort((a, b) => {
      const ao = Number(a.order); const bo = Number(b.order);
      if (a.order != null && b.order != null && Number.isFinite(ao) && Number.isFinite(bo)) return ao - bo;
      return (b.publishedAt || '').localeCompare(a.publishedAt || '');
    });
  return [live, ...rest].map((issue) => ({ issue, articles: resolveIssueArticles(issue, lang) }));
}
