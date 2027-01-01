import { motion, AnimatePresence, LayoutGroup, MotionConfig } from 'framer-motion';
import { currentEdition, editionKicker } from './lib/edition';
import { isNewLook, lookPath, sitePath } from './lib/look';
import { bootArticle, bootStillHere, dropBootArticle } from './lib/boot';
import { Fragment, ReactNode, useState, useEffect, useCallback, useMemo, FormEvent, MouseEvent, PointerEvent as ReactPointerEvent, TouchEvent as ReactTouchEvent, CSSProperties, useRef, Suspense, lazy, Component } from 'react';
// Heavy, rarely-visited tabs are code-split out of the critical bundle –
// e.g. DesignPage alone carries a 244-item catalogue that has no business
// loading for a reader who just opened an article. Each only downloads once
// its tab is actually clicked.
const IssuePage = lazy(() => import('./pages/IssuePage').then((m) => ({ default: m.IssuePage })));
const StudioPage = lazy(() => import('./pages/StudioPage').then((m) => ({ default: m.StudioPage })));
const RadioPage = lazy(() => import('./pages/RadioPage').then((m) => ({ default: m.RadioPage })));
const PodcastsPage = lazy(() => import('./pages/PodcastsPage').then((m) => ({ default: m.PodcastsPage })));
const PassportPage = lazy(() => import('./pages/passport/PassportPage').then((m) => ({ default: m.PassportPage })));
const DesignPage = lazy(() => import('./design/DesignPage').then((m) => ({ default: m.DesignPage })));
const CollaborationPage = lazy(() => import('./pages/CollaborationPage').then((m) => ({ default: m.CollaborationPage })));
const CodexPage = lazy(() => import('./codex/CodexPage').then((m) => ({ default: m.CodexPage })));
const ExpertisePage = lazy(() => import('./expertise/ExpertisePage').then((m) => ({ default: m.ExpertisePage })));
const SunsetPage = lazy(() => import('./book/SunsetPage').then((m) => ({ default: m.SunsetPage })));
import { ratioOf, rememberRatio } from './lib/mediaRatio';
import { useLinks, piecesOf, type Neighbour, type OnView } from './lib/links';
import { buildTopics, topicSlug, topicsBySize, topicTitle, topicDescription, TOPICS_INDEX_TITLE, TOPICS_INDEX_DESCRIPTION, type Topic } from './lib/topics';
const FormPage = lazy(() => import('./pages/FormPage').then((m) => ({ default: m.FormPage })));
import {
  Article,
  Author,
  ContentBlock,
  DEFAULT_LANGUAGE,
  getAvailableLanguages,
  getAvailableLanguagesForEntity,
  getAuthors,
  getManifest,
  getContentForLanguage,
  orderArticles,
  articleTimestamp,
  getHomepageArchive,
  getAllIssues,
  getIssueArchive,
  getStudio,
  getHomepageSettings,
  getActiveHomepagePicsRelease,
  resolveAuthor,
  translateRole,
  bylineRole,
  Item,
  Review,
  setPreviewOverride,
  setPreviewToken,
  hasPreviewToken,
  getTranslations,
  getTheme,
  getSiteSettings,
  getPicsId,
  isSectionEnabled,
  isSectionInNavigation,
  generalArticles,
  musicArticles,
  isMusicArticle,
  generalReviews,
  musicReviews,
  isMusicReview,
  itemReviewedType,
  loadLiveContent,
  ensureArticleBody,
  ensureAllArticleBodies,
  subscribeContent,
  isDailySite,
  siteOrigin,
  EDITION_ORIGIN,
  articleEdition,
  findArticleInOtherEdition
} from './data';
import { DEFAULT_HOMEPAGE_PICS_CATEGORIES } from './data';
import { SupportJournal } from './components/SupportJournal';
import { PatronPlaque } from './components/PatronPlaque';
import { useLockedPageScroll } from './hooks/useLockedPageScroll';
import type { HomepageArchiveEntry, HomepagePicsCategory, HomepageSectionKey, SiteSettings, SiteTheme, VisibilitySectionKey } from './data';
import { Search, ArrowUpRight, FileText, Menu, X, Globe, MapPin, ExternalLink, ArrowLeft, ArrowRight, Quote, Play, Music, CheckSquare, Square, BarChart, Lightbulb, Share2, Link2, Check } from 'lucide-react';

// Issue-draft preview: when the admin opens /issue?preview=1, load the unsaved
// content JSON it stashed in localStorage and override the data layer before any
// render reads it. Same-origin (both on eprisj.github.io), so this is safe.
(function initIssuePreview() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('preview') !== '1') return;
    const raw = localStorage.getItem('epris_preview');
    if (!raw) return;
    const json = JSON.parse(raw);
    const issueId = Number(localStorage.getItem('epris_preview_issue'));
    setPreviewOverride(json, Number.isFinite(issueId) ? issueId : null);
  } catch {
    /* ignore malformed preview payloads */
  }
})();

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/* Слаг записи: хранимый (CMS ставит его при первом сохранении и не меняет),
   иначе прежняя формула по заголовку. Один адрес на статью, даже если
   заголовок потом правили. */
function entrySlug(entry: { slug?: string; title?: string }): string {
  const own = entry.slug;
  if (typeof own === 'string' && own.length <= 90 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(own)) return own;
  return generateSlug(entry.title || '');
}

function ImageLightbox({ src, alt, title, description, onClose }: { src: string; alt: string; title?: string; description?: string; onClose: () => void }) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-0 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={alt || 'Image preview'}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <button
        onClick={onClose}
        className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 p-2 text-white/80 transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        aria-label="Close image preview"
      >
        <X size={24} />
      </button>
      <div className="flex max-h-[100dvh] max-w-full flex-col items-center sm:max-h-[92vh] sm:max-w-[92vw]">
        <motion.img
          src={src}
          alt={alt}
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.99 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="max-h-[calc(100dvh-6rem)] max-w-full object-contain select-none shadow-2xl sm:max-h-[calc(92vh-5rem)]"
          referrerPolicy="no-referrer"
        />
        {(title || description) && (
          <div className="mt-4 max-w-[70ch] px-4 text-center">
            {title && <p className="font-serif text-sm text-white/90 sm:text-base">{title}</p>}
            {description && <p className="mt-1 font-serif text-xs leading-relaxed text-white/60 sm:text-sm">{description}</p>}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function GalleryItemView({ item, onClose, articles, onReadArticle }: { item: Item; onClose: () => void; articles: Article[]; onReadArticle: (article: Article) => void }) {
  const photos = item.images && item.images.length > 0
    ? item.images
    : [{ url: resolveMediaSource(item.imageUrl || item.imageSeed, 1000, 750) }];
  const matchedArticle = findMatchingArticle(item, articles);

  useLockedPageScroll();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[100] bg-[var(--c-bg)] overflow-y-auto"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="fixed top-4 right-4 sm:top-8 sm:right-8 z-10 p-2 border border-[var(--c-accent)] rounded-full text-[var(--c-accent)] hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] transition-colors bg-[var(--c-bg)]"
      >
        <X size={20} />
      </button>
      <div className="max-w-3xl mx-auto px-5 sm:px-10 py-16 sm:py-24">
        <p className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.6)] mb-3">
          {item.subtitle}
        </p>
        <h2 className="font-crimson text-3xl sm:text-4xl text-[var(--c-accent)] mb-6">
          {item.title}
        </h2>
        <p className="font-serif text-base sm:text-lg text-[rgb(var(--c-accent-rgb)_/_0.75)] leading-relaxed mb-6 max-w-xl">
          {item.description}
        </p>
        {matchedArticle && (
          <button
            type="button"
            onClick={() => onReadArticle(matchedArticle)}
            className="inline-flex items-center gap-2 mb-12 border border-[var(--c-accent)] rounded-full px-5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--c-accent)] hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] transition-colors"
          >
            Read the full article →
          </button>
        )}
        <div className="space-y-10">
          {photos.map((photo, i) => (
            <figure key={i}>
              <div className="aspect-[4/3] overflow-hidden bg-[#E8DED5]">
                <img
                  src={resolveMediaSource(photo.url, 900, 675)}
                  alt={photo.caption || item.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              {photo.caption && (
                <figcaption className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.5)] mt-3">
                  {photo.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// The VPS copy of this bio is re-snapshotted nightly and lost Europa Nostra, so
// the text is owned here; it replaces the server bio when that one lacks it.
const MUNISTER_BIO: Record<string, string> = {
  EN: "Viacheslav Munister is an author, researcher, and digital heritage specialist. He is a member of the heritage associations En Quête de Patrimoine and Histoire d’en Parler, and of Europa Nostra, the European voice of civil society committed to cultural heritage. His work focuses on architecture, urban culture, collective memory, and the preservation and reinterpretation of cultural heritage through digital technologies.",
  RU: "Вячеслав Мунистер - автор, исследователь и специалист по цифровому наследию. Он является членом ассоциаций наследия En Quête de Patrimoine и Histoire d’en Parler, а также Europa Nostra, европейского голоса гражданского общества, преданного культурному наследию. Его работы посвящены архитектуре, городской культуре, коллективной памяти, а также сохранению и переосмыслению культурного наследия с помощью цифровых технологий.",
  UA: "В’ячеслав Муністер - автор, дослідник та фахівець з цифрової спадщини. Він є членом асоціацій спадщини En Quête de Patrimoine та Histoire d’en Parler, а також Europa Nostra, європейського голосу громадянського суспільства, відданого культурній спадщині. Його робота зосереджена на архітектурі, міській культурі, колективній пам’яті, а також збереженні та переосмисленні культурної спадщини за допомогою цифрових технологій.",
  DE: "Viacheslav Munister ist Autor, Forscher und Spezialist für digitales Erbe. Er ist Mitglied der Kulturerbevereine En Quête de Patrimoine und Histoire d’en Parler sowie von Europa Nostra, der europäischen Stimme der Zivilgesellschaft für das kulturelle Erbe. Seine Arbeit konzentriert sich auf Architektur, Stadtkultur, kollektives Gedächtnis und die Bewahrung und Neuinterpretation des kulturellen Erbes durch digitale Technologien.",
  IT: "Viacheslav Munister è autore, ricercatore e specialista in patrimonio digitale. È membro delle associazioni per la tutela del patrimonio En Quête de Patrimoine e Histoire d’en Parler e di Europa Nostra, la voce europea della società civile impegnata per il patrimonio culturale. Il suo lavoro si concentra su architettura, cultura urbana, memoria collettiva e conservazione e reinterpretazione del patrimonio culturale attraverso le tecnologie digitali.",
  ES: "Viacheslav Munister es autor, investigador y especialista en patrimonio digital. Es miembro de las asociaciones patrimoniales En Quête de Patrimoine e Histoire d’en Parler y de Europa Nostra, la voz europea de la sociedad civil comprometida con el patrimonio cultural. Su trabajo se centra en la arquitectura, la cultura urbana, la memoria colectiva y la preservación y reinterpretación del patrimonio cultural a través de las tecnologías digitales.",
  TR: "Viacheslav Munister bir yazar, araştırmacı ve dijital miras uzmanıdır. En Quête de Patrimoine ve Histoire d’en Parler miras derneklerinin ve kültürel mirasa bağlı Avrupa sivil toplum sesi Europa Nostra’nın bir üyesidir. Çalışmaları mimarlık, kent kültürü, kolektif bellek ve kültürel mirasın dijital teknolojiler aracılığıyla korunması ve yeniden yorumlanması üzerine odaklanmaktadır.",
  FR: "Viacheslav Munister est auteur, chercheur et spécialiste du patrimoine numérique. Il est membre des associations patrimoniales En Quête de Patrimoine et Histoire d’en Parler, ainsi que d’Europa Nostra, la voix européenne de la société civile engagée pour le patrimoine culturel. Son travail porte sur l’architecture, la culture urbaine, la mémoire collective, la préservation et la réinterprétation du patrimoine culturel à travers les technologies numériques.",
};

// UI strings introduced in code, before the editable translation table on the
// server has an entry for them. Content (site-content.json) is owned by the VPS
// and re-snapshotted nightly, so a key added to the repo copy would be
// overwritten; shipping the fallback here keeps new labels translated in every
// locale until an editor overrides them in the admin.
const UI_STRING_FALLBACK: Record<string, Record<string, string>> = {
  'nav.home': { EN: 'Home', RU: 'Главная', UA: 'Головна', DE: 'Startseite', IT: 'Home', ES: 'Inicio', TR: 'Ana sayfa', FR: 'Accueil' },
  'reviews.read': { EN: 'Read', RU: 'Читать', UA: 'Читати', DE: 'Lesen', IT: 'Leggi', ES: 'Leer', TR: 'Oku', FR: 'Lire' },
  'homepage.picsTitle': { EN: 'Daily Picks', RU: 'Daily Picks', UA: 'Daily Picks', DE: 'Daily Picks', IT: 'Daily Picks', ES: 'Daily Picks', TR: 'Daily Picks', FR: 'Daily Picks' },
  'homepage.previous': { EN: 'Previous images', RU: 'Предыдущие изображения', UA: 'Попередні зображення', DE: 'Vorherige Bilder', IT: 'Immagini precedenti', ES: 'Imágenes anteriores', TR: 'Önceki görseller', FR: 'Images précédentes' },
  'homepage.next': { EN: 'Next images', RU: 'Следующие изображения', UA: 'Наступні зображення', DE: 'Nächste Bilder', IT: 'Immagini successive', ES: 'Imágenes siguientes', TR: 'Sonraki görseller', FR: 'Images suivantes' },
  'homepage.openImage': { EN: 'Open image', RU: 'Открыть изображение', UA: 'Відкрити зображення', DE: 'Bild öffnen', IT: 'Apri immagine', ES: 'Abrir imagen', TR: 'Görseli aç', FR: 'Ouvrir l\'image' },
  'homepage.carouselLabel': { EN: 'Daily Picks categories', RU: 'Категории Daily Picks', UA: 'Категорії Daily Picks', DE: 'Daily Picks Kategorien', IT: 'Categorie Daily Picks', ES: 'Categorías de Daily Picks', TR: 'Daily Picks kategorileri', FR: 'Catégories Daily Picks' },
  'homepage.archiveEyebrow': { EN: 'Archive', RU: 'Архив', UA: 'Архів', DE: 'Archiv', IT: 'Archivio', ES: 'Archivo', TR: 'Arşiv', FR: 'Archives' },
  'homepage.archiveTitle': { EN: 'Daily Picks', RU: 'Daily Picks', UA: 'Daily Picks', DE: 'Daily Picks', IT: 'Daily Picks', ES: 'Daily Picks', TR: 'Daily Picks', FR: 'Daily Picks' },
  'homepage.archiveDescription': { EN: 'Every past composition stays here after the next one takes its place.', RU: 'Каждая предыдущая подборка остаётся здесь после выхода следующей.', UA: 'Кожна попередня добірка залишається тут після виходу наступної.', DE: 'Jede frühere Komposition bleibt hier, wenn die nächste erscheint.', IT: 'Ogni composizione precedente resta qui quando arriva la successiva.', ES: 'Cada composición anterior permanece aquí cuando llega la siguiente.', TR: 'Bir sonraki yayınlandığında her önceki kompozisyon burada kalır.', FR: 'Chaque composition précédente reste ici une fois remplacée par la suivante.' },
  'homepage.descriptionUnavailable': { EN: 'Short description coming soon.', RU: 'Краткое описание появится скоро.', UA: 'Короткий опис з’явиться незабаром.', DE: 'Eine kurze Beschreibung folgt in Kürze.', IT: 'Una breve descrizione arriverà presto.', ES: 'La breve descripción llegará pronto.', TR: 'Kısa açıklama yakında eklenecek.', FR: 'Une brève description arrive bientôt.' },
  'homepage.showDetails': { EN: 'Show description', RU: 'Показать описание', UA: 'Показати опис', DE: 'Beschreibung zeigen', IT: 'Mostra descrizione', ES: 'Mostrar descripción', TR: 'Açıklamayı göster', FR: 'Afficher la description' },
  'homepage.hideDetails': { EN: 'Hide description', RU: 'Скрыть описание', UA: 'Сховати опис', DE: 'Beschreibung ausblenden', IT: 'Nascondi descrizione', ES: 'Ocultar descripción', TR: 'Açıklamayı gizle', FR: 'Masquer la description' },
  'homepage.articlesEyebrow': { EN: 'EPRIS / editorial', RU: 'EPRIS / редакция', UA: 'EPRIS / редакція', DE: 'EPRIS / Redaktion', IT: 'EPRIS / redazione', ES: 'EPRIS / editorial', TR: 'EPRIS / editoryal', FR: 'EPRIS / éditorial' },
  'homepage.articlesTitle': { EN: 'Articles', RU: 'Статьи', UA: 'Статті', DE: 'Artikel', IT: 'Articoli', ES: 'Artículos', TR: 'Makaleler', FR: 'Articles' },
  'homepage.discoverAll': { EN: 'Discover all stories', RU: 'Все материалы', UA: 'Усі матеріали', DE: 'Alle Beiträge entdecken', IT: 'Scopri tutte le storie', ES: 'Descubrir todas las historias', TR: 'Tüm yazıları keşfet', FR: 'Découvrir tous les articles' },
  'homepage.reviewsEyebrow': { EN: 'EPRIS / reviews', RU: 'EPRIS / обзоры', UA: 'EPRIS / огляди', DE: 'EPRIS / Rezensionen', IT: 'EPRIS / recensioni', ES: 'EPRIS / reseñas', TR: 'EPRIS / incelemeler', FR: 'EPRIS / critiques' },
  'homepage.reviewsTitle': { EN: 'Reviews', RU: 'Обзоры', UA: 'Огляди', DE: 'Rezensionen', IT: 'Recensioni', ES: 'Reseñas', TR: 'İncelemeler', FR: 'Critiques' },
  'homepage.reviewsDescription': { EN: 'What we have been reading, watching and wearing lately.', RU: 'Что мы читаем, смотрим и носим в последнее время.', UA: 'Що ми читаємо, дивимось і носимо останнім часом.', DE: 'Was wir zuletzt gelesen, gesehen und getragen haben.', IT: 'Cosa abbiamo letto, visto e indossato di recente.', ES: 'Lo que hemos leído, visto y llevado últimamente.', TR: 'Son zamanlarda okuduklarımız, izlediklerimiz ve giydiklerimiz.', FR: 'Ce que nous avons lu, regardé et porté récemment.' },
  'homepage.allReviews': { EN: 'All reviews', RU: 'Все обзоры', UA: 'Усі огляди', DE: 'Alle Rezensionen', IT: 'Tutte le recensioni', ES: 'Todas las reseñas', TR: 'Tüm incelemeler', FR: 'Toutes les critiques' },
  'homepage.articlesDescription': { EN: 'The latest writing from the journal, newest first.', RU: 'Свежие тексты журнала – сначала самые новые.', UA: 'Свіжі тексти журналу – спочатку найновіші.', DE: 'Die neuesten Texte des Journals, zuerst die aktuellsten.', IT: 'Gli ultimi testi del journal, dal più recente.', ES: 'Los textos más recientes de la revista, primero los nuevos.', TR: 'Derginin en yeni yazıları, en yeniler önce.', FR: 'Les derniers textes du journal, du plus récent au plus ancien.' },
  'articles.readPreview': { EN: 'Read preview', RU: 'Читать превью', UA: 'Читати прев’ю', DE: 'Vorschau lesen', IT: 'Leggi anteprima', ES: 'Leer vista previa', TR: 'Önizlemeyi oku', FR: 'Lire l\'aperçu' },
  'articles.readFull': { EN: 'Read full article', RU: 'Читать полностью', UA: 'Читати повністю', DE: 'Vollständigen Artikel lesen', IT: 'Leggi l’articolo completo', ES: 'Leer el artículo completo', TR: 'Makalenin tamamını oku', FR: 'Lire l\'article complet' },
  'articles.closePreview': { EN: 'Close preview', RU: 'Закрыть превью', UA: 'Закрити прев’ю', DE: 'Vorschau schließen', IT: 'Chiudi anteprima', ES: 'Cerrar vista previa', TR: 'Önizlemeyi kapat', FR: 'Fermer l\'aperçu' },
  'articles.by': { EN: 'By', RU: 'Автор', UA: 'Автор', DE: 'Von', IT: 'Di', ES: 'Por', TR: 'Yazan', FR: 'Par' },
  'video.openVideo': { EN: 'Open video', RU: 'Открыть видео', UA: 'Відкрити відео', DE: 'Video öffnen', IT: 'Apri video', ES: 'Abrir vídeo', TR: 'Videoyu aç', FR: 'Ouvrir la vidéo' },
  'lang.title': { EN: 'Language', RU: 'Язык', UA: 'Мова', DE: 'Sprache', IT: 'Lingua', ES: 'Idioma', TR: 'Dil', FR: 'Langue' },
  'lang.chooseEdition': { EN: 'Choose edition', RU: 'Выберите версию', UA: 'Виберіть версію', DE: 'Ausgabe wählen', IT: 'Scegli edizione', ES: 'Elegir edición', TR: 'Baskı seç', FR: 'Choisir l\'édition' },
  'article.notFound': { EN: 'Article not found', RU: 'Статья не найдена', UA: 'Статтю не знайдено', DE: 'Artikel nicht gefunden', IT: 'Articolo non trovato', ES: 'Artículo no encontrado', TR: 'Makale bulunamadı', FR: 'Article introuvable' },
  'article.loading': { EN: 'Opening the article', RU: 'Открываем статью', UA: 'Відкриваємо статтю', DE: 'Artikel wird geöffnet', IT: 'Apertura dell\'articolo', ES: 'Abriendo el artículo', TR: 'Makale açılıyor', FR: 'Ouverture de l\'article' },
  'article.loading.body': { EN: 'Fetching the latest content. On a slow connection this can take a few seconds.', RU: 'Загружаем свежий материал. На медленной связи это занимает несколько секунд.', UA: 'Завантажуємо свіжий матеріал. На повільному зв\'язку це триває кілька секунд.', DE: 'Wir laden die neuesten Inhalte. Bei langsamer Verbindung dauert das einige Sekunden.', IT: 'Stiamo caricando i contenuti più recenti. Con una connessione lenta può richiedere qualche secondo.', ES: 'Cargando el contenido más reciente. Con una conexión lenta puede tardar unos segundos.', TR: 'En güncel içerik yükleniyor. Yavaş bağlantıda bu birkaç saniye sürebilir.', FR: 'Récupération du contenu le plus récent. Sur une connexion lente, cela peut prendre quelques secondes.' },
  'article.retry': { EN: 'Try again', RU: 'Попробовать снова', UA: 'Спробувати ще раз', DE: 'Erneut versuchen', IT: 'Riprova', ES: 'Intentar de nuevo', TR: 'Tekrar dene', FR: 'Réessayer' },
  'article.notFound.body': { EN: 'This link may be broken, or the article has moved.', RU: 'Ссылка могла устареть, либо статья была перемещена.', UA: 'Посилання могло застаріти, або статтю було переміщено.', DE: 'Dieser Link ist möglicherweise defekt oder der Artikel wurde verschoben.', IT: 'Questo link potrebbe essere non valido o l\'articolo è stato spostato.', ES: 'Este enlace puede estar roto o el artículo se ha movido.', TR: 'Bu bağlantı bozuk olabilir veya makale taşınmış olabilir.', FR: 'Ce lien est peut-être rompu, ou l\'article a été déplacé.' },
  'article.backToArticles': { EN: 'Back to Articles', RU: 'Назад к статьям', UA: 'Назад до статей', DE: 'Zurück zu Artikeln', IT: 'Torna agli articoli', ES: 'Volver a artículos', TR: 'Makalelere dön', FR: 'Retour aux articles' },
  'article.related': { EN: 'Read also', RU: 'Читать также', UA: 'Читати також', DE: 'Auch lesen', IT: 'Leggi anche', ES: 'Leer también', TR: 'Ayrıca okuyun', FR: 'À lire aussi' },
};

function getTranslation(lang: string, key: string) {
  const tr = getTranslations();
  return tr[lang]?.[key]
    || UI_STRING_FALLBACK[key]?.[lang]
    || tr[DEFAULT_LANGUAGE]?.[key]
    || UI_STRING_FALLBACK[key]?.[DEFAULT_LANGUAGE]
    || key;
}

function isCustomMediaReference(value: string): boolean {
  return /^(https?:)?\/\//i.test(value) || value.startsWith('/') || value.startsWith('./') || value.startsWith('../') || value.startsWith('data:') || value.startsWith('blob:');
}

function resolveMediaSource(value: string | undefined, width: number, height: number): string {
  const normalized = (value || '').trim();
  if (!normalized) {
    return '';
  }

  if (isCustomMediaReference(normalized)) {
    return normalized;
  }

  return `https://picsum.photos/seed/${encodeURIComponent(normalized)}/${width}/${height}`;
}

/* Похiднi розмiри (сервер: /opt/deploy-webhook.js, generateDerivatives) лежать
   поруч з оригiналом: /uploads/<stem>.jpg -> /uploads/sizes/<stem>-<w>w.webp.
   Умова навмисно вузька – лише для api.eprisjournal.com/uploads/*.<jpg|jpeg|png|webp> –
   бо тiльки цi файли сервер справдi обробляе. Зовнiшнi посилання (Wikimedia,
   /images/hero-*) i плейсхолдери picsum лишаються без srcset – не наш файл,
   немає що резати. */
const DERIVATIVE_WIDTHS = [480, 960, 1600] as const;
const UPLOAD_HOST_RE = /^https:\/\/api\.eprisjournal\.com\/uploads\/([^/?#]+)\.(jpe?g|png|webp)$/i;

function derivedSrcSet(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const m = url.match(UPLOAD_HOST_RE);
  if (!m) return undefined;
  const stem = m[1];
  return DERIVATIVE_WIDTHS
    .map((w) => `https://api.eprisjournal.com/uploads/sizes/${stem}-${w}w.webp ${w}w`)
    .join(', ');
}

// Browsers do not retry `src` after a chosen srcset candidate fails. Retry the
// original without srcset, so a partial media migration cannot break an article.
function recoverOriginalImage(event: { currentTarget: HTMLImageElement }) {
  const image = event.currentTarget;
  const original = image.dataset.originalSrc || image.getAttribute('src') || '';

  if (original && image.dataset.mediaRecovery !== 'original') {
    image.dataset.mediaRecovery = 'original';
    image.removeAttribute('srcset');
    image.removeAttribute('sizes');
    image.src = original;
    return;
  }

  image.removeAttribute('srcset');
  image.removeAttribute('sizes');
  image.removeAttribute('src');
  image.alt = '';
  image.setAttribute('aria-hidden', 'true');
}

// Pixel-heart silhouette for the 'mosaic' content block – each 'X' becomes one photo tile.
const HEART_PATTERN = [
  '.XX...XX.',
  'XXXXXXXXX',
  'XXXXXXXXX',
  'XXXXXXXXX',
  '.XXXXXXX.',
  '..XXXXX..',
  '...XXX...',
  '....X....',
];
const HEART_CELLS: [number, number][] = HEART_PATTERN.flatMap((row, r) =>
  row.split('').map((cell, c) => (cell === 'X' ? [r, c] as [number, number] : null)).filter((v): v is [number, number] => v !== null)
);

// Allow-list sanitizer for rich inline text coming from the admin editor. Only a
// small set of inline formatting tags survive; everything else is unwrapped to
// its text. Anchors keep a safe href only. Rebuilding the tree (rather than
// regex-stripping) is what makes it XSS-safe.
const RICH_ALLOWED_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'S', 'MARK', 'CODE', 'BR', 'A', 'SPAN', 'P', 'H2', 'H3', 'H4', 'UL', 'OL', 'LI', 'HR', 'BLOCKQUOTE']);
// Editorial layout classes an article body may ask for. A closed list, because
// the alternative – passing `class` through – would let stored content reach
// into the app's own stylesheet. Anything not named here is dropped silently.
const RICH_ALLOWED_CLASSES = new Set(['stats', 'stat-figure', 'stat-label', 'kicker', 'dek', 'sources']);
function escapeTextNode(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function sanitizeRichText(html: string): string {
  const input = String(html == null ? '' : html);
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    // Build/SSR fallback: strip all tags to plain text.
    return escapeTextNode(input.replace(/<[^>]*>/g, ''));
  }
  let root: HTMLElement | null = null;
  try {
    const doc = new DOMParser().parseFromString('<div id="r">' + input + '</div>', 'text/html');
    root = doc.getElementById('r');
  } catch {
    return escapeTextNode(input.replace(/<[^>]*>/g, ''));
  }
  const walk = (node: Node): string => {
    let out = '';
    node.childNodes.forEach((child) => {
      if (child.nodeType === 3) {
        out += escapeTextNode(child.textContent || '');
      } else if (child.nodeType === 1) {
        const el = child as HTMLElement;
        const tag = el.tagName;
        if (tag === 'BR') { out += '<br>'; return; }
        if (RICH_ALLOWED_TAGS.has(tag)) {
          let attrs = '';
          if (tag === 'A') {
            const href = el.getAttribute('href') || '';
            if (/^(https?:|mailto:)/i.test(href)) {
              attrs = ` href="${href.replace(/"/g, '&quot;')}" target="_blank" rel="noopener noreferrer"`;
            }
          }
          const kept = (el.getAttribute('class') || '').split(/\s+/).filter((c) => RICH_ALLOWED_CLASSES.has(c));
          if (kept.length) attrs += ` class="${kept.join(' ')}"`;
          const t = tag.toLowerCase();
          out += `<${t}${attrs}>${walk(el)}</${t}>`;
        } else {
          out += walk(el); // drop disallowed tag, keep its contents
        }
      }
    });
    return out;
  };
  return root ? walk(root) : '';
}

// ── Site theme application (colors + fonts from content.theme) ───────────────
function hexToRgbChannels(hex: string): string | null {
  const h = String(hex || '').trim().replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}
const __loadedFonts = new Set<string>();
// Эти семейства лежат на нашем домене (src/fonts.css): второй раз с Google их не грузим.
const SELF_HOSTED_FONTS = new Set(['Cousine', 'Nunito', 'PT Sans', 'PT Serif', 'Playfair Display']);
function ensureGoogleFont(name: string) {
  const fam = String(name || '').trim();
  if (!fam || SELF_HOSTED_FONTS.has(fam) || fam.startsWith('Iowan')) return; // defaults already present
  const key = fam.toLowerCase();
  if (__loadedFonts.has(key)) return;
  __loadedFonts.add(key);
  const id = 'gf-' + key.replace(/[^a-z0-9]/g, '');
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=' + fam.replace(/ /g, '+') + ':wght@400;700&display=swap';
  document.head.appendChild(link);
}
function applySiteTheme(theme: SiteTheme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement.style;
  const setColor = (varName: string, rgbVar: string, hex?: string) => {
    if (!hex) return;
    const rgb = hexToRgbChannels(hex);
    if (!rgb) return;
    root.setProperty(varName, hex);
    root.setProperty(rgbVar, rgb);
  };
  setColor('--c-accent', '--c-accent-rgb', theme.accent);
  setColor('--c-gold', '--c-gold-rgb', theme.gold);
  setColor('--c-bg', '--c-bg-rgb', theme.bg);
  // Same Cyrillic-fallback gap as the CSS default (see index.css): an
  // admin-picked display/body font that lacks Cyrillic glyphs (many
  // display serifs on Google Fonts do) would otherwise drop straight to
  // the generic keyword, breaking step with Latin headings on the same
  // page. PT Serif/PT Sans are this site's own Cyrillic-native pair -
  // not a guarantee the chosen font's *style* matches, but a real font
  // instead of whatever the browser's default serif happens to be.
  // «Playfair Display» в теме – прежний дефолт, а не выбор: заголовки теперь Cousine (index.css).
  if (theme.fontDisplay && theme.fontDisplay !== 'Playfair Display') { ensureGoogleFont(theme.fontDisplay); root.setProperty('--font-display', `'${theme.fontDisplay}', 'Cousine', 'PT Sans', monospace`); }
  /* Фолбэк за выбранным шрифтом должен быть той же природы, что и сам выбор,
     иначе сайт выглядит по-разному на разных машинах. Тема стоит на «Iowan
     Old Style»: на Mac это антиква, а везде ещё, где такого шрифта нет,
     страница проваливалась в PT Sans, то есть в гротеск. Один и тот же текст
     читался антиквой у одного посетителя и гротеском у другого. Теперь за
     выбором идут загруженные шрифты журнала. */
  /* Тема в админке до сих пор хранит старый «Crimson Text»: это не выбор, а
     прежний дефолт. Основной шрифт теперь Nunito (index.css), поэтому старое
     значение его не перебивает; любой другой выбранный шрифт работает как раньше. */
  if (theme.fontBody && theme.fontBody !== 'Crimson Text') { ensureGoogleFont(theme.fontBody); root.setProperty('--font-body', `'${theme.fontBody}', 'Nunito', 'PT Sans', sans-serif`); }
  if (theme.bgImage) { root.setProperty('--bg-image', `url("${theme.bgImage}")`); } else { root.removeProperty('--bg-image'); }
  /* Фоновая картинка тянется во весь экран только когда она есть. Постоянный
     background-attachment: fixed на iOS оставляет неокрашенную полосу у нижней
     кромки – фон считается от вьюпорта, а панель браузера меняет его высоту. */
  root.setProperty('--bg-attachment', theme.bgImage ? 'fixed' : 'scroll');
  /* Панели Safari (и встроенных браузеров) красятся по theme-color. Он был
     прибит в разметке бордовым от старой палитры, а фон сайта задаётся из
     панели «Оформление» и давно стал белым: под страницей оставалась чужая
     серо-тёмная полоса. Держим его равным фактическому фону. */
  if (theme.bg) {
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.setAttribute('content', theme.bg as string);
    });
  }
}

function Reveal({ children, delay = 0, y = 28, className = '' }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  // whileInView + viewport:{once:true} used to gate this: fine on a stable
  // page, but WebKit has a known IntersectionObserver bug where the initial
  // "is this in view" check can come back wrong while an ancestor still
  // carries a transform - exactly what routeVariants applies to the whole
  // page during its enter animation (scale: 0.99). A false "not visible" on
  // that first check, combined with once:true, means the content is stuck
  // at opacity:0 forever unless the reader scrolls enough to re-cross the
  // boundary. Reported live on iOS Safari as sections rendering blank.
  // animate fires unconditionally on mount - no observer, no failure mode -
  // at the cost of the scroll-triggered choreography for anything below the
  // fold, which is the right trade: a missing flourish beats missing content.
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay: Math.min(delay, 0.24), ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Extracts a YouTube id from watch/share/embed/shorts URLs.
function extractYouTubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

function extractVimeoId(url: string): string | null {
  const m = url.match(/vimeo\.com\/(?:.*\/)?(\d+)(?:$|[?#/])/i);
  return m ? m[1] : null;
}

function isDirectVideoUrl(url: string): boolean {
  return /\.(?:mp4|webm|ogv|ogg)(?:$|[?#])/i.test(url);
}

/* ── Источники одного и того же ролика ───────────────────────────────────────
   Файл лежит на сервере в двух видах: mp4 (H.264) и webm (VP9). WebM меньше,
   но его не понимает ни один Safari до iOS 17.4 – а именно там читатель видел
   пустой прямоугольник вместо гифки. Поэтому браузеру даётся выбор: сначала
   webm, следом mp4, и решает он сам по canPlayType, без лишних запросов.

   Старые записи хранят одну ссылку – второй формат выводится из имени файла:
   сервер кладёт оба файла рядом с одинаковым именем. Если соседа нет, эта
   ветка просто не сработает: браузер перейдёт к следующему источнику. */
function videoSources(content: string, videoWebm?: string): { src: string; type: string }[] {
  const url = String(content || '').trim();
  if (!url) return [];
  const isOurUpload = /\/uploads\//.test(url);
  /* WebM больше не додумывается из имени mp4. Раньше строка `.mp4` → `.webm`
     давала запрос к файлу, которого с 21.08.2026 просто нет (сервер перестал
     тратить на VP9 по двадцать секунд ядра), – то есть лишний 404 перед
     каждым воспроизведением. У старых записей webm на диске есть, но замеры
     показали, что он КРУПНЕЕ mp4 в каждой паре (+21…132%), поэтому первым
     источником теперь всегда идёт mp4, а webm – только если он явно записан
     в блоке, и только вторым. */
  const webm = String(videoWebm || '').trim();
  const mp4 = /\.mp4(?:$|[?#])/i.test(url)
    ? url
    : (isOurUpload && /\.webm(?:$|[?#])/i.test(url) ? url.replace(/\.webm(?=$|[?#])/i, '.mp4') : '');
  const list: { src: string; type: string }[] = [];
  if (mp4) list.push({ src: mp4, type: 'video/mp4' });
  if (webm) list.push({ src: webm, type: 'video/webm' });
  if (!list.length) list.push({ src: url, type: '' });
  /* Ссылка из блока всегда должна быть в списке: редактор мог вставить .ogv
     или файл со стороннего сайта, и додумывать за него нечего. */
  if (!list.some((item) => item.src === url)) {
    const known = /\.webm(?:$|[?#])/i.test(url) ? 'video/webm'
      : /\.mp4(?:$|[?#])/i.test(url) ? 'video/mp4'
        : /\.ogv(?:$|[?#])/i.test(url) ? 'video/ogg' : '';
    list.push({ src: url, type: known });
  }
  return list;
}

function safeExternalUrl(value?: string): string | null {
  const url = String(value || '').trim();
  return /^https?:\/\//i.test(url) ? url : null;
}

// Privacy-friendly click-to-play embeds for YouTube/Vimeo. Direct MP4/WebM
// stays native, so it is fast, accessible and never needs a third-party player.
/* ── Видео-петля ─────────────────────────────────────────────────────────────
   То, что редакция вставляет вместо гифки: играет само, по кругу, без звука и
   без панели управления. Три вещи, без которых это не работает в реальности:

   • `muted` + `playsInline` – иначе iOS не запустит воспроизведение вовсе и
     развернёт ролик на весь экран при касании;
   • пауза за пределами экрана – десяток петель в длинном материале иначе
     декодируются одновременно, грея телефон и съедая трафик;
   • уважение к системной настройке «уменьшить движение»: там, где человек
     попросил не двигать картинку, показываем постер и даём кнопку. */
function LoopingVideo({ src, webm, poster, caption }: { src: string; webm?: string; poster?: string; caption?: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [manuallyPlaying, setManuallyPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  /* Если ни один из форматов не пошёл (очень старый браузер, сломанный файл),
     петля не должна оставаться пустым прямоугольником: показываем постер. */
  const [failed, setFailed] = useState(false);
  const sources = videoSources(src, webm);
  /* Файл начинает грузиться, только когда петля подходит к экрану. Раньше
     каждая гифка в материале тянула свои мегабайты сразу при открытии
     страницы, даже если читатель до неё не дошёл, – на телефоне это самая
     дорогая часть статьи. */
  const [near, setNear] = useState(false);
  /* Экономия трафика – не догадка о скорости, а явно включённый режим:
     тогда петля стоит на постере и ждёт нажатия. */
  const [saveData, setSaveData] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReduceMotion(query.matches);
    apply();
    query.addEventListener?.('change', apply);
    return () => query.removeEventListener?.('change', apply);
  }, []);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    setSaveData(!!connection?.saveData);
  }, []);

  useEffect(() => {
    const node = frameRef.current;
    if (!node || near) return;
    /* Без IntersectionObserver отложить загрузку нечем – тогда грузим сразу,
       иначе на таком браузере петля не появилась бы вовсе. */
    if (typeof IntersectionObserver === 'undefined') { setNear(true); return; }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setNear(true);
    }, { rootMargin: '400px 0px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, [near]);

  /* Источники появляются в разметке позже самого <video> – только когда петля
     подошла к экрану. Браузер сам про них не узнает: добавленные после монтажа
     <source> не запускают загрузку, нужен явный load(). Без этого петля
     оставалась пустой навсегда. */
  useEffect(() => {
    if (!near) return;
    const node = videoRef.current;
    if (!node) return;
    try { node.load(); } catch { /* элемент мог исчезнуть */ }
  }, [near]);

  const showStill = (reduceMotion || saveData) && !manuallyPlaying;

  useEffect(() => {
    const node = videoRef.current;
    if (!node || showStill || paused) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) node.play().catch(() => { /* автозапуск может быть запрещён */ });
        else node.pause();
      });
    }, { threshold: 0.15 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [showStill, paused, near]);

  const toggle = () => {
    const node = videoRef.current;
    if (showStill) {
      setManuallyPlaying(true);
      setPaused(false);
      node?.play().catch(() => { /* запуск может быть запрещён */ });
      return;
    }
    if (paused) {
      setPaused(false);
      node?.play().catch(() => { /* запуск может быть запрещён */ });
    } else {
      setPaused(true);
      node?.pause();
    }
  };

  const stopped = showStill || paused;
  /* Рамка держит пропорции постера с первого кадра: пока видео не прислало
     метаданные, у него нет высоты, и текст под петлёй прыгал вниз. */
  const frameRatio = ratioOf(poster) ?? ratioOf(src);

  return (
    <div ref={frameRef} className="relative bg-[rgb(var(--c-accent-rgb)_/_0.05)]" style={frameRatio ? { aspectRatio: frameRatio } : undefined}>
      {failed ? (
        poster ? (
          <img src={poster} alt={caption || ''} className="w-full h-auto block" />
        ) : (
          <div className="aspect-video w-full flex items-center justify-center font-mono text-[10px] uppercase tracking-widest opacity-60">
            video
          </div>
        )
      ) : (
        <video
          ref={videoRef}
          /* Появляется, когда первый кадр готов: иначе на медленной сети видно
             пустой прямоугольник, который потом дёргается. */
          className={`w-full ${frameRatio ? 'h-full object-cover' : 'h-auto'} block transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}
          poster={poster || undefined}
          loop
          muted
          playsInline
          preload={near ? 'metadata' : 'none'}
          autoPlay={near && !showStill}
          onLoadedData={() => setReady(true)}
          /* Ошибка приходит на <video>, когда кончились все <source>. */
          onError={() => setFailed(true)}
          aria-label={caption || 'Video loop'}
        >
          {near && sources.map((item) => (
            <source key={item.src} src={item.src} type={item.type || undefined} />
          ))}
        </video>
      )}
      {!ready && !failed && poster && (
        /* Пока грузится – тот же кадр, что станет постером: переход
           получается незаметным, без вспышки пустоты. */
        <img src={poster} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover" />
      )}

      {/* Вся петля – одна кнопка. На телефоне остановить анимацию было нечем:
          она шла всё время, пока текст под ней читают. Наведения там нет,
          поэтому подпись «loop» видна всегда, а не только под курсором. */}
      {!failed && (
      <button
        type="button"
        onClick={toggle}
        aria-pressed={stopped}
        aria-label={stopped ? 'Запустить анимацию' : 'Остановить анимацию'}
        className={`absolute inset-0 flex items-center justify-center transition-colors ${
          stopped ? 'bg-[rgb(var(--c-bg-rgb)_/_0.35)]' : 'bg-transparent'
        }`}
      >
        {stopped ? (
          <span className="border border-[var(--c-accent)] bg-[var(--c-bg)] px-4 py-2 font-mono text-[10px] uppercase tracking-widest">
            {saveData && !manuallyPlaying ? 'Play · экономия трафика' : 'Play'}
          </span>
        ) : (
          <span className="absolute bottom-3 right-3 border border-[rgb(var(--c-bg-rgb)_/_0.45)] bg-[rgb(var(--c-bg-rgb)_/_0.55)] px-2 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--c-accent)] backdrop-blur-sm">
            loop
          </span>
        )}
      </button>
      )}
    </div>
  );
}

function VideoBlock({ content, videoWebm, caption, poster, credit, sourceUrl, loop, muted, t }: { content: string; videoWebm?: string; caption?: string; poster?: string; credit?: string; sourceUrl?: string; loop?: boolean; muted?: boolean; t: (key: string) => string }) {
  const [playing, setPlaying] = useState(false);
  const ytId = extractYouTubeId(content);
  const vimeoId = extractVimeoId(content);
  const directVideo = isDirectVideoUrl(content);
  const embedUrl = ytId
    ? `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1`
    : vimeoId
      ? `https://player.vimeo.com/video/${vimeoId}?autoplay=1&dnt=1`
      : null;
  const openVideoLabel = t('video.openVideo');
  const provider = ytId ? 'YouTube' : vimeoId ? 'Vimeo' : directVideo ? 'Video' : openVideoLabel;
  const cleanSource = safeExternalUrl(sourceUrl);
  /* Бывшая гифка узнаётся по имени файла: сервер сохраняет её как
     *.loop.webm. Флаг «петля» в блоке легко потерять – старая запись,
     скопированный блок, вручную вставленная ссылка, – и тогда гифка
     попадала в обычную ветку видео: с панелью управления, без цикла, в
     рамке 16:9. Имя файла эту память не теряет. */
  const looksLikeLoopFile = /[.]loop[.](webm|mp4)([?#]|$)/i.test(content || '');
  /* Загруженный ролик играет так же, как гифка: сам, без звука, по кругу и без
     кнопки «Play» – только пока он на экране. Плеер с панелью управления
     остаётся для блока, где явно записано `muted: false` (ролик со звуком).
     Ссылки на YouTube и Vimeo по-прежнему запускаются по нажатию. */
  const isLoop = directVideo && (!!loop || looksLikeLoopFile || muted !== false);

  return (
    <figure className={isLoop ? 'my-8 sm:my-12 -mx-4 sm:mx-0' : 'my-8 sm:my-12'}>
      {/* Петля живёт по правилам фотографии в статье: на телефоне тянется от
          края до края, сохраняет собственную пропорцию (гифка бывает
          квадратной и вертикальной – рамка 16:9 обрезала бы её) и не сидит на
          чёрной подложке, из-за которой светлые гифки смотрелись врезкой из
          другого материала. */}
      <div className={`${isLoop ? '' : 'aspect-video bg-black'} relative overflow-hidden`}>
        {isLoop ? (
          <LoopingVideo src={content} webm={videoWebm} poster={poster} caption={caption} />
        ) : directVideo ? (
          /* Обычный ролик: тот же приём с двумя форматами. Порядок важен –
             браузер берёт первый, который умеет, поэтому webm достаётся тем,
             кому он дешевле, а Safari спокойно уходит на mp4. */
          <video className="w-full h-full object-cover" controls playsInline preload="metadata" muted={muted} poster={poster || undefined}>
            {videoSources(content, videoWebm).map((item) => (
              <source key={item.src} src={item.src} type={item.type || undefined} />
            ))}
            Your browser does not support this video.
          </video>
        ) : playing && embedUrl ? (
          <iframe
            src={embedUrl}
            title={caption || 'Video'}
            className="w-full h-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          embedUrl ? (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="w-full h-full relative flex items-center justify-center group cursor-pointer"
              aria-label={caption || `Play ${provider} video`}
            >
              {(ytId || poster) && (
              <img
                src={poster || `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`}
                alt="" loading="lazy" referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:opacity-85 transition-opacity"
              />
              )}
              {!ytId && !poster && <span className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,.12),transparent_58%)]" />}
              <span className="relative inline-flex flex-col items-center gap-3 text-white">
                <Play size={48} className="opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-all" />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em]">{provider}</span>
              </span>
            </button>
          ) : (
            <a
              href={safeExternalUrl(content) || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-full relative flex flex-col gap-3 items-center justify-center text-white hover:bg-white/10 transition-colors"
              aria-label={caption || openVideoLabel}
            >
              <ExternalLink size={28} />
              <span className="font-mono text-[10px] uppercase tracking-[0.16em]">{openVideoLabel}</span>
            </a>
          )
        )}
      </div>
      {(caption || credit) && (
        <figcaption className="text-center font-mono text-xs text-[rgb(var(--c-accent-rgb)_/_0.6)] mt-3 sm:mt-4 uppercase tracking-widest px-4 sm:px-0">
          {caption}{caption && credit ? ' · ' : ''}{credit}
          {cleanSource && <a href={cleanSource} target="_blank" rel="noopener noreferrer" className="ml-2 underline underline-offset-4 hover:text-[var(--c-gold)] transition-colors">source</a>}
        </figcaption>
      )}
    </figure>
  );
}

// Shown briefly while a code-split tab (issue/design/studio/radio/
// podcasts) downloads its chunk. On a warm cache this basically never shows.
function TabLoadingFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.15 }}
        className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--c-accent)] opacity-50"
      >
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--c-accent)] animate-pulse" />
        Loading
      </motion.div>
    </div>
  );
}

// True cause of the intermittent white screen: every deploy replaces the
// whole dist/ folder with newly content-hashed chunk filenames, so a tab a
// visitor already has open (or a link/bookmark to a lazy route like /issue)
// can ask for a JS chunk that no longer exists on the server. That 404
// surfaces as a rejected dynamic import(), which React re-throws as a render
// error on the next tick – Suspense only handles the *loading* state, not
// this, so with no error boundary anywhere the whole app unmounted to a
// blank white screen with nothing in the UI to explain why or recover.
const CHUNK_ERROR_PATTERN = /fetch dynamically imported module|Importing a module script failed|Loading chunk/i;
const RELOAD_GUARD_KEY = 'epris_chunk_reload_once';

class TabErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    // A stale chunk is only fixable by a fresh page load (new index.html →
    // new chunk manifest) – not a React retry, which would just throw again.
    // Guard against loop: only auto-reload once per session.
    if (CHUNK_ERROR_PATTERN.test(message) && !sessionStorage.getItem(RELOAD_GUARD_KEY)) {
      sessionStorage.setItem(RELOAD_GUARD_KEY, '1');
      window.location.reload();
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.6)]">
            This section couldn't load. A new version has probably just gone live.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="border border-[var(--c-accent)] rounded-full px-6 py-2 font-mono text-[10px] uppercase tracking-widest text-[var(--c-accent)] hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] transition-colors"
          >
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ── Тихая граница ошибки ────────────────────────────────────────────────────
   Корневая защита ловит падение и показывает заглушку на весь экран. Это
   правильно для сломанной страницы и слишком грубо для одной её части: один
   кривой блок в статье – и читатель не видит ни текста, ни остальных
   иллюстраций. Ровно так и вышло с поиском: массив там, где ожидалась строка,
   уронил весь сайт.

   Эта граница отделяет часть от целого. Что упало – исчезает (или показывает
   короткую строку), остальное продолжает работать, а ошибка уходит в консоль,
   чтобы её было видно при разборе. */
class SafePart extends Component<{ children: ReactNode; label?: string; silent?: boolean }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error: unknown) {
    console.error(`[epris] часть страницы не отрисовалась${this.props.label ? `: ${this.props.label}` : ''}`, error);
  }
  render() {
    if (!this.state.hasError) return this.props.children;
    if (this.props.silent) return null;
    return (
      <div className="my-6 border border-[rgb(var(--c-accent-rgb)_/_0.24)] px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.5)]">
        Этот фрагмент не удалось показать
      </div>
    );
  }
}

function LazyTab({ children }: { children: ReactNode }) {
  return (
    <TabErrorBoundary>
      <Suspense fallback={<TabLoadingFallback />}>{children}</Suspense>
    </TabErrorBoundary>
  );
}

// Stagger container for lists
const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.055, delayChildren: 0.035 } },
};
const staggerItem = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
};

// Shared motion tokens so interactions read as one system.
const EASE = [0.22, 1, 0.36, 1] as const;
const ROUTE_SEQUENCE = ['gallery', 'articles', 'reviews', 'about', 'manifest', 'issue', 'design', 'museum', 'studio', 'radio', 'podcasts', 'passport'];
/* Route transitions run in mode="wait", so the old page leaves BEFORE the new
   one arrives and the two durations add up. Symmetrical timings therefore read
   as a lag, not as grace: the eye is waiting on nothing for the whole exit.
   Leaving is quick and small, arriving is longer and does the expressive work –
   which is also how it feels in print, where a page is turned away sharply and
   the next one settles.

   The scale is deliberately tiny. At 0.99 it reads as depth; anything more and
   an editorial page looks like it is being thrown at the reader. */
const routeVariants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 20, y: 10, scale: 0.99 }),
  center: {
    opacity: 1, x: 0, y: 0, scale: 1,
    transition: {
      opacity: { duration: 0.3, ease: EASE },
      x: { duration: 0.42, ease: EASE },
      y: { duration: 0.42, ease: EASE },
      scale: { duration: 0.42, ease: EASE },
    },
  },
  exit: (direction: number) => ({
    opacity: 0, x: direction * -10, y: -5, scale: 0.997,
    transition: { duration: 0.16, ease: [0.4, 0, 1, 1] as const },
  }),
};

function routePosition(routeKey: string): number {
  if (routeKey.startsWith('search-')) return 0.5;
  const index = ROUTE_SEQUENCE.indexOf(routeKey);
  return index === -1 ? 0 : index;
}

function RouteTransition({ routeKey, direction, children }: { routeKey: string; direction: number; children: ReactNode }) {
  /* Раздел появляется через CSS-анимацию входа, а не через AnimatePresence.
     Прежняя обвязка (mode="wait" вокруг motion.div с key={routeKey}) на этой
     связке версий вела себя так: уходящий маршрут не доигрывал exit и не
     размонтировался, а входящий оставался на initial, то есть с нулевой
     непрозрачностью. Наружу это выглядело как сломанный сайт – адрес и
     заголовок вкладки менялись, содержимое нет, а узлы разделов копились в
     DOM один поверх другого. Поиск был лишь самым заметным следствием.

     Смена key заставляет React размонтировать прошлый раздел – здесь это
     гарантия, а не побочный эффект анимации. Направление перехода остаётся
     осмысленным: оно задаёт сторону, с которой раздел выезжает. */
  return (
    <div
      key={routeKey}
      data-route-direction={direction >= 0 ? 'forward' : 'back'}
      className="route-motion-surface route-motion-enter min-h-[calc(100dvh-4rem)]"
    >
      {children}
    </div>
  );
}

const LANG_LABELS: Record<string, string> = {
  EN: 'English',
  RU: 'Русский',
  UA: 'Українська',
  TR: 'Türkçe',
  DE: 'Deutsch',
  IT: 'Italiano',
  ES: 'Español',
  FR: 'Français'
};

/* The picture search: EPRIS go (go.eprisjournal.com), opened with what was typed in the site search. */
const GO_LABEL: Record<string, string> = {
  EN: 'Pictures',
  RU: 'Картинки',
  UA: 'Зображення',
  TR: 'Görseller',
  DE: 'Bilder',
  IT: 'Immagini',
  ES: 'Imágenes',
  FR: 'Images'
};
const goUrl = (q: string) => `https://go.eprisjournal.com/${q.trim() ? `?q=${encodeURIComponent(q.trim().slice(0, 120))}` : ''}`;

/* One search field for the whole site, drawn like EPRIS go: a single dark frame with the button inside it,
   and under it one quiet line with the picture search and the hint. No card around it, no second ring on
   focus: the frame itself is the field. The search overlay and the results page both use it. */
function SearchField({
  id, value, onChange, placeholder, submitLabel, goLabel, hint, autoFocus = false, centered = false,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  submitLabel: string;
  goLabel: string;
  hint?: string;
  autoFocus?: boolean;
  centered?: boolean;
}) {
  return (
    <div className="w-full flex flex-col gap-4">
      <div className="w-full h-14 flex items-center gap-2 rounded-xl border-2 border-[var(--c-accent)] bg-[var(--c-bg)] pl-5 pr-1.5 transition-shadow focus-within:shadow-[0_4px_18px_rgb(var(--c-accent-rgb)_/_0.1)]">
        <input
          id={id}
          type="search"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={120}
          autoComplete="off"
          enterKeyHint="search"
          spellCheck={false}
          autoFocus={autoFocus}
          className="flex-1 min-w-0 h-full bg-transparent border-0 outline-none focus:outline-none focus-visible:outline-none font-sans text-lg text-[var(--c-accent)] placeholder:text-[rgb(var(--c-accent-rgb)_/_0.4)] [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="submit"
          className="shrink-0 h-11 px-6 rounded-[9px] bg-[var(--c-accent)] text-[var(--c-bg)] font-sans font-semibold text-[15px] hover:opacity-85 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--c-accent)] focus-visible:ring-offset-[var(--c-bg)]"
        >
          {submitLabel}
        </button>
      </div>
      <div className={`flex flex-wrap items-center gap-x-6 gap-y-2 font-sans text-sm text-[rgb(var(--c-accent-rgb)_/_0.5)] ${centered ? 'justify-center' : ''}`}>
        <a
          href={goUrl(value)}
          aria-label={`${goLabel}: EPRIS go`}
          className="inline-flex items-center gap-1.5 hover:text-[var(--c-accent)] transition-colors focus-visible:outline-none focus-visible:underline underline-offset-4"
        >
          {goLabel}
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
        {hint && <span className="hidden sm:inline">{hint}</span>}
      </div>
    </div>
  );
}

/* Вид в духе Apollo Magazine стоит на основных адресах журнала и Daily, прежний – на /old/… (src/lib/look.ts):
   стили apollo.css привязаны к html.look-apollo, класс ставит скрипт в index.html до первого кадра. */
const isApolloLook = isNewLook;

/* В новом виде поиск – это EPRIS go в том же оформлении (?look=new включает его там). */
const GO_NEW_URL = 'https://go.eprisjournal.com/?look=new';
function openGoSearch() {
  window.location.href = GO_NEW_URL;
}

/* The logo: the EPRIS flower (public/daily-flower.svg; a new name, never reuse one: .svg is cached as immutable) beside the
   wordmark, on Daily and everywhere in the new look. Drawn through a CSS mask so it takes the header's text colour:
   dark on the light bar, light on the dark home cell. */
function DailyMark({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{
        WebkitMaskImage: 'url(/daily-flower.svg)', maskImage: 'url(/daily-flower.svg)',
        WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center', maskPosition: 'center',
        WebkitMaskSize: 'contain', maskSize: 'contain',
      }}
    />
  );
}

function NavBar({
  activeTab,
  setActiveTab,
  onHome,
  currentLang,
  setCurrentLang,
  t,
  languages,
  onSearch,
  brandName,
}: {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onHome: () => void;
  currentLang: string;
  setCurrentLang: (lang: string) => void;
  t: (key: string) => string;
  languages: string[];
  onSearch: (q: string) => void;
  brandName: string;
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const locked = isSearchOpen || isMenuOpen || isLangOpen;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsSearchOpen(false);
      setIsMenuOpen(false);
      setIsLangOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    if (locked) document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isSearchOpen, isMenuOpen, isLangOpen]);

  const tabs = ([
    { id: 'articles', label: t('nav.articles') },
    { id: 'reviews', label: t('nav.reviews') },
    { id: 'about', label: t('nav.about') },
    { id: 'manifest', label: t('nav.manifest') },
    { id: 'issue', label: t('nav.issue') },
    { id: 'design', label: 'Design' },
    { id: 'studio', label: t('nav.studio') },
    { id: 'radio', label: t('nav.radio') },
    { id: 'podcasts', label: t('nav.podcasts') },
  ] as { id: VisibilitySectionKey; label: string }[]).filter((tab) => isSectionInNavigation(tab.id)
    // EPRIS Daily is articles and interviews only; the rest lives on the journal.
    && (!isDailySite() || DAILY_TABS.includes(tab.id)));
  /* Cross-links between the two editions sit where Museum sits: the journal
     points to Daily, Daily points back to the journal and the museum. */
  // The other edition opens in the look the reader is in.
  const externalLinks = isDailySite()
    ? [{ href: `https://eprisjournal.com${lookPath('/')}`, label: 'Journal' }, { href: 'https://museum.eprisjournal.com/', label: 'Museum' }]
    : [{ href: `https://daily.eprisjournal.com${lookPath('/')}`, label: 'Daily' }, { href: 'https://museum.eprisjournal.com/', label: 'Museum' }];

  const tabHref = (tab: string) => tab === 'gallery' ? '/' : `/${tab}`;
  const handleTabLink = (event: MouseEvent<HTMLAnchorElement>, tab: string) => {
    // Keep native link behaviour for Cmd/Ctrl-click, middle click and new-tab
    // gestures while making ordinary navigation instant inside the SPA.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setActiveTab(tab);
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    // The button is always live now (as in EPRIS go): an empty search keeps the field open instead of closing it.
    if (!q) return;
    onSearch(q);
    setSearchQuery('');
    setIsSearchOpen(false);
  };

  return (
    <>
      {/* Новый вид: первая клавиша Tab показывает переход к содержимому мимо строки меню */}
      {isApolloLook() && (
        <a
          href="#content"
          className="apollo-skip"
          onClick={(event) => {
            event.preventDefault();
            const target = document.querySelector<HTMLElement>('main, h1');
            if (!target) return;
            if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
            target.focus();
          }}
        >
          Skip to content
        </a>
      )}
      {/* ── Mobile header: menu · centred wordmark · language + issue ── */}
      <nav className="lg:hidden fixed top-0 left-0 w-full z-50 bg-[rgb(var(--c-bg-rgb)_/_0.94)] border-b border-[var(--c-accent)] h-16 flex items-center justify-between px-3 backdrop-blur-xl supports-[backdrop-filter]:bg-[rgb(var(--c-bg-rgb)_/_0.78)]">
        <button
          type="button"
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="relative z-10 w-11 h-11 inline-flex items-center justify-center rounded-full text-[var(--c-accent)] active:scale-95 transition"
        >
          <AnimatePresence initial={false} mode="wait">
            <motion.span
              key={isMenuOpen ? 'close' : 'menu'}
              initial={{ opacity: 0, rotate: isMenuOpen ? -18 : 18, scale: 0.86 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: isMenuOpen ? 18 : -18, scale: 0.86 }}
              transition={{ duration: 0.16, ease: EASE }}
              className="inline-flex"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </motion.span>
          </AnimatePresence>
        </button>
        <a
          href="/"
          onClick={(event) => { event.preventDefault(); onHome(); setIsMenuOpen(false); }}
          aria-label={`${brandName} – home`}
          aria-current={activeTab === 'gallery' ? 'page' : undefined}
          className="absolute left-1/2 -translate-x-1/2 leading-none font-display px-3 py-2 text-[var(--c-accent)]"
        >
          {isDailySite() || isApolloLook()
            ? <span className="inline-flex items-center gap-2.5"><DailyMark className="h-7 w-7" /><span className="whitespace-nowrap normal-case text-lg min-[360px]:text-xl tracking-[0.22em] pl-[0.22em]">{brandName}</span></span>
            : <span className="whitespace-nowrap text-lg min-[360px]:text-xl tracking-[0.22em] pl-[0.22em]">{brandName}</span>}
        </a>
        {/* Language is the only control that earns a place beside the wordmark
            here. Issue used to sit next to it as a filled pill, which made the
            header compete with the page: two buttons plus the mark, the loudest
            of them a shortcut to one section among eleven – all of which the
            menu already lists. The pill is small and quiet on purpose; the tap
            target underneath it is not, hence the inset ::after. */}
        <div className="relative z-10 flex items-center">
          <button
            type="button"
            onClick={() => { setIsMenuOpen(false); setIsLangOpen(true); }}
            /* Daily is English only: no language switch. */
            style={ENGLISH_ONLY || isDailySite() ? { display: 'none' } : undefined}
            aria-label={`${LANG_LABELS[currentLang] || currentLang}. Select language`}
            aria-haspopup="dialog"
            aria-expanded={isLangOpen}
            className="relative h-11 px-2.5 inline-flex items-center justify-center gap-1 rounded-full border border-[rgb(var(--c-accent-rgb)_/_0.24)] font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--c-accent)] hover:border-[var(--c-accent)] active:scale-95 transition after:absolute after:-inset-1.5 after:content-['']"
          >
            <Globe size={12} aria-hidden="true" className="opacity-70" />
            {currentLang}
          </button>
        </div>
      </nav>

      {/* ── Desktop header ── */}
      <nav className="apollo-nav hidden lg:flex fixed top-0 left-0 w-full z-50 bg-[var(--c-bg)] border-b border-[var(--c-accent)] text-xs font-display lowercase tracking-widest text-[var(--c-accent)] h-16">
        {/* Logo Section */}
        <div className={`apollo-logo w-64 px-6 flex items-center shrink-0 z-50 ${activeTab === 'gallery' && !isApolloLook() ? 'bg-[var(--c-accent)] text-[var(--c-bg)]' : 'bg-[var(--c-bg)] text-[var(--c-accent)]'} transition-colors duration-200`}>
          <a href="/" className="flex items-center font-display text-current" onClick={(event) => { event.preventDefault(); onHome(); }} aria-label={`${brandName} – home`} aria-current={activeTab === 'gallery' ? 'page' : undefined}>
            {isDailySite() || isApolloLook()
              ? <span className="inline-flex items-center gap-3"><DailyMark className="h-8 w-8" /><span className="text-xl tracking-[0.2em] pl-[0.2em] normal-case leading-none">{brandName}</span></span>
              : <span className="text-xl tracking-[0.2em] pl-[0.2em] normal-case leading-none">{brandName}</span>}
          </a>
        </div>

        {/* Desktop Navigation */}
        <LayoutGroup id="nav-tabs">
          <div
            className="grid flex-1"
            style={{ gridTemplateColumns: `repeat(${Math.max(tabs.length + externalLinks.length, 2)}, minmax(0, 1fr))` }}
          >
            {tabs.map((tab) => (
              <a
                key={tab.id}
                href={tabHref(tab.id)}
                onClick={(event) => handleTabLink(event, tab.id)}
                aria-current={activeTab === tab.id ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center group h-full overflow-hidden focus-visible:outline-none [&:focus-visible>span]:underline ${
                  activeTab === tab.id ? 'bg-[var(--c-accent)] text-[var(--c-bg)]' : 'text-[var(--c-accent)]'
                } transition-colors duration-200`}
              >
                <span className="font-normal relative z-10 decoration-1 underline-offset-[6px]">{tab.label}</span>
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-0 bg-[var(--c-accent)]"
                    style={{ zIndex: 0 }}
                    transition={{ type: 'spring', bounce: 0.18, duration: 0.55 }}
                  />
                )}
              </a>
            ))}
            {externalLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="group relative flex h-full flex-col items-center justify-center overflow-hidden text-[var(--c-accent)] focus-visible:outline-none [&:focus-visible>span]:underline"
              >
                <span className="relative z-10 font-normal decoration-1 underline-offset-[6px]">{link.label}</span>
              </a>
            ))}
          </div>
        </LayoutGroup>

        {/* Desktop Right Section */}
        <div className="flex">
          <button
            type="button"
            onClick={() => (isApolloLook() ? openGoSearch() : setIsSearchOpen(true))}
            aria-label="Open search"
            className="apollo-nav-search w-16 flex items-center justify-center hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] transition-colors"
          >
            <Search size={16} />
          </button>
          {isApolloLook() && <div className="apollo-nav-actions">
            <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="apollo-btn apollo-btn--line">Get the app</a>
            <a href={PATREON_URL} target="_blank" rel="noopener noreferrer" className="apollo-btn apollo-btn--dark">Support</a>
          </div>}
          
          <div className="relative w-16">
            <button
              type="button"
              className="w-full h-full flex items-center justify-center hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] transition-colors"
              onClick={() => setIsLangOpen(!isLangOpen)}
              /* Daily is English only: no language switch. */
              style={ENGLISH_ONLY || isDailySite() ? { display: 'none' } : undefined}
              aria-label="Select language"
            >
              {currentLang}
            </button>
            <AnimatePresence>
            {isLangOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.18, ease: EASE }}
                className="absolute top-full right-0 w-16 bg-[var(--c-bg)] border-x border-b border-[var(--c-accent)] z-50"
              >
                {languages.filter(l => l !== currentLang).map(lang => (
                  <button
                    type="button"
                    key={lang}
                    onClick={() => { setCurrentLang(lang); setIsLangOpen(false); }}
                    className="w-full py-2 hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] transition-colors block text-center border-b border-[rgb(var(--c-accent-rgb)_/_0.24)] last:border-0"
                  >
                    {lang}
                  </button>
                ))}
              </motion.div>
            )}
            </AnimatePresence>
          </div>

        </div>
      </nav>

      {/* Mobile language sheet – reachable directly from the header, with
          full language names and thumb-sized targets. */}
      <AnimatePresence>
        {isLangOpen && (
          <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Select language">
            <motion.button
              type="button"
              aria-label="Close language selector"
              className="absolute inset-0 w-full h-full bg-[rgb(var(--c-accent-rgb)_/_0.28)] backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLangOpen(false)}
            />
            {/* A sheet the thumb pulls up should answer like a physical one, so
                it arrives on a spring – damped hard enough not to wobble, which
                on a serif magazine would read as a toy. It leaves on a tween:
                springing away makes dismissal feel hesitant. */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%', transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}
              transition={{ type: 'spring', stiffness: 420, damping: 40, mass: 0.9 }}
              className="absolute inset-x-0 bottom-0 max-h-[78dvh] overflow-y-auto rounded-t-[28px] border-t border-[rgb(var(--c-accent-rgb)_/_0.24)] bg-[var(--c-bg)] px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl"
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[rgb(var(--c-accent-rgb)_/_0.22)]" aria-hidden="true" />
              <div className="flex items-center justify-between gap-4 px-1 pb-3">
                <div>
                  <p className="font-serif text-xl leading-tight">{t('lang.title')}</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] opacity-55">{t('lang.chooseEdition')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsLangOpen(false)}
                  aria-label="Close language selector"
                  className="h-11 w-11 inline-flex items-center justify-center rounded-full border border-[rgb(var(--c-accent-rgb)_/_0.24)] active:scale-95 transition"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="grid grid-cols-1 min-[430px]:grid-cols-2 gap-2">
                {languages.map(lang => {
                  const active = currentLang === lang;
                  return (
                    <button
                      type="button"
                      key={lang}
                      onClick={() => { setCurrentLang(lang); setIsLangOpen(false); }}
                      aria-pressed={active}
                      className={`min-h-14 px-4 rounded-2xl border flex items-center justify-between gap-4 text-left transition active:scale-[0.98] ${active ? 'bg-[var(--c-accent)] text-[var(--c-bg)] border-[var(--c-accent)]' : 'border-[rgb(var(--c-accent-rgb)_/_0.24)] hover:bg-[rgb(var(--c-accent-rgb)_/_0.07)]'}`}
                    >
                      <span className="font-serif text-[17px]">{LANG_LABELS[lang] || lang}</span>
                      <span className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.14em] opacity-70">
                        {lang}{active && <Check size={16} aria-hidden="true" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="fixed inset-0 z-[70] bg-[rgb(var(--c-bg-rgb)_/_0.96)] backdrop-blur-sm flex items-center justify-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="site-search-title"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setIsSearchOpen(false);
            }}
          >
            <button
              type="button"
              onClick={() => setIsSearchOpen(false)}
              aria-label="Close search"
              className="absolute top-[calc(1rem+env(safe-area-inset-top))] right-4 sm:top-8 sm:right-8 h-11 w-11 inline-flex items-center justify-center hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] rounded-full transition-colors border border-[var(--c-accent)]"
            >
              <X size={24} />
            </button>
            <motion.form
              initial={{ opacity: 0, y: 22, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: 0.28, ease: EASE }}
              onSubmit={handleSearch}
              role="search"
              className="w-full max-w-[640px]"
            >
              <label id="site-search-title" htmlFor="site-search-input" className="sr-only">{t('search.dialogTitle')}</label>
              <SearchField
                id="site-search-input"
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder={t('search.placeholder')}
                submitLabel={t('search.submit')}
                goLabel={GO_LABEL[currentLang] || GO_LABEL.EN}
                hint={t('search.hint')}
                autoFocus
                centered
              />
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: EASE }}
            className="apollo-menu fixed top-16 left-0 w-full h-[calc(100dvh-4rem)] bg-[rgb(var(--c-bg-rgb)_/_0.98)] z-40 flex flex-col lg:hidden overflow-y-auto shadow-[0_28px_80px_-50px_rgb(var(--c-accent-rgb)_/_0.65)] backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
          >
            <motion.div
              initial="hidden"
              animate="show"
              exit="hidden"
              variants={{
                hidden: { transition: { staggerChildren: 0.018, staggerDirection: -1 } },
                show: { transition: { delayChildren: 0.035, staggerChildren: 0.035 } },
              }}
              className="flex flex-col"
            >
              <motion.a
                href={tabHref('gallery')}
                variants={{
                  hidden: { opacity: 0, x: -14 },
                  show: { opacity: 1, x: 0, transition: { duration: 0.22, ease: EASE } },
                }}
                onClick={(event) => {
                  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  onHome();
                  setIsMenuOpen(false);
                }}
                aria-current={activeTab === 'gallery' ? 'page' : undefined}
                className={`min-h-[64px] px-6 py-4 flex items-center justify-between text-left transition-colors active:scale-[0.99] ${
                  activeTab === 'gallery' ? 'bg-[var(--c-accent)] text-[var(--c-bg)]' : ''
                }`}
              >
                <span className="font-display font-normal text-xl leading-tight lowercase">{t('nav.home')}</span>
              </motion.a>
              {tabs.map((tab) => (
                <motion.a
                  key={tab.id}
                  href={tabHref(tab.id)}
                  variants={{
                    hidden: { opacity: 0, x: -14 },
                    show: { opacity: 1, x: 0, transition: { duration: 0.22, ease: EASE } },
                  }}
                  onClick={(event) => { handleTabLink(event, tab.id); if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) setIsMenuOpen(false); }}
                  aria-current={activeTab === tab.id ? 'page' : undefined}
                  className={`min-h-[64px] px-6 py-4 flex items-center justify-between text-left transition-colors active:scale-[0.99] ${
                    activeTab === tab.id ? 'bg-[var(--c-accent)] text-[var(--c-bg)]' : ''
                  }`}
                >
                  <span className="font-display font-normal text-xl leading-tight lowercase">{tab.label}</span>
                </motion.a>
              ))}
              {externalLinks.map((link) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  variants={{
                    hidden: { opacity: 0, x: -14 },
                    show: { opacity: 1, x: 0, transition: { duration: 0.22, ease: EASE } },
                  }}
                  onClick={() => setIsMenuOpen(false)}
                  className="min-h-[64px] px-6 py-4 flex items-center justify-between text-left transition-colors active:scale-[0.99]"
                >
                  <span className="font-display font-normal text-xl leading-tight lowercase">{link.label}</span>
                </motion.a>
              ))}
            </motion.div>
            
            <div className="mt-auto">
              <button
                type="button"
                onClick={() => { setIsMenuOpen(false); setIsLangOpen(true); }}
                /* Daily is English only: no language switch. */
                style={ENGLISH_ONLY || isDailySite() ? { display: 'none' } : undefined}
                className="w-full min-h-14 px-5 flex items-center justify-between text-left"
              >
                <span className="flex items-center gap-3 font-serif text-lg"><Globe size={20} /> {LANG_LABELS[currentLang] || currentLang}</span>
                <span className="font-mono text-xs font-bold tracking-widest">{currentLang}</span>
              </button>
              <div className="p-4 flex justify-center">
                <button type="button" aria-label="Open search" className="h-12 min-w-12 rounded-full border border-[rgb(var(--c-accent-rgb)_/_0.24)] inline-flex items-center justify-center" onClick={() => { setIsMenuOpen(false); if (isApolloLook()) openGoSearch(); else setIsSearchOpen(true); }}>
                  <Search size={24} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function SectionMasthead({ t, brandName = 'EPRIS', variant = 'photo' }: { t: (key: string) => string; brandName?: string; variant?: 'photo' | 'plain' }) {
  const lockup = (
    <>
      <div className="leading-none shrink-0 font-mono">
        <div className="text-lg sm:text-2xl tracking-[0.18em]">{brandName}</div>
        <div className="font-mono text-[8px] sm:text-[9px] tracking-[0.3em] uppercase opacity-70 mt-1">journal</div>
      </div>
      <div className="hidden sm:flex items-center gap-4 flex-1 justify-center min-w-0">
        <span className="h-px flex-1 max-w-[80px] bg-current opacity-40" />
        <span className="font-mono text-[10px] tracking-[0.28em] uppercase whitespace-nowrap">{t('hero.tagline1')}</span>
        <span className="h-px flex-1 max-w-[80px] bg-current opacity-40" />
      </div>
      <div className="font-mono text-[9px] sm:text-[10px] tracking-[0.28em] uppercase shrink-0 opacity-90">
        {t('hero.tagline2')}
      </div>
    </>
  );

  if (variant === 'plain') {
    return (
      <div className="px-5 sm:px-10 md:px-16 pt-9 pb-8 sm:pt-20 sm:pb-14 flex items-end justify-between gap-4 sm:gap-8 text-[var(--c-accent)]">
        {lockup}
      </div>
    );
  }

  return (
    <div className="relative h-[240px] sm:h-[320px] md:h-[360px] overflow-hidden">
      <img
        src="/images/hero-kitchen.jpg"
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        draggable={false}
      />
      {/* Film grain */}
      <div
        className="absolute inset-0 opacity-[0.35] mix-blend-overlay pointer-events-none"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")",
        }}
      />
      {/* Legibility scrim */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(180deg, rgba(10,8,6,.1) 0%, rgba(10,8,6,.15) 40%, rgba(10,8,6,.62) 100%)' }}
      />
      <div className="absolute inset-x-0 bottom-0 px-5 sm:px-10 md:px-16 pb-5 sm:pb-8 flex items-end justify-between gap-4 sm:gap-8 text-[#F7F2EC]">
        {lockup}
      </div>
    </div>
  );
}

// Preserve the original order for existing records that predate the admin's
// team controls. New and edited members receive an explicit teamOrder.
const LEGACY_TEAM_ORDER = new Map([
  ['author-1784896384236-4fokw', 1],
  ['author-1785148692253-eva', 2],
  ['author-1784732936927-kw554', 3],
]);

/* Ссылка на страницу в App Store подписывается «App Store», а не «Website»:
   читатель должен знать, что попадёт в магазин приложений, а не на сайт. */
function authorLinkLabel(url: string, fallback: string): string {
  try {
    return new URL(url).hostname === 'apps.apple.com' ? 'App Store' : fallback;
  } catch {
    return fallback;
  }
}

/* New look: the round frame moves closer where the person is small or stands at the edge of the photo.
   Keyed by file name, so a new photo from the admin simply gets the default framing. */
const PORTRAIT_FRAMES: Record<string, React.CSSProperties> = {
  'mryymjle0m8gzo.webp': { objectPosition: '92% 50%' },
  'mt5yuvvra38x2n.jpg': { objectPosition: '75% 50%', transform: 'scale(1.6)', transformOrigin: '50% 18%' },
  'mt8oisq6xlwmv4.jpg': { objectPosition: '50% 22%', transform: 'scale(1.5)', transformOrigin: '1% 50%' },
  'mu8ssvil8j0lq5.jpg': { objectPosition: '50% 70%', transform: 'scale(1.67)', transformOrigin: '0% 50%' },
  'mu2eq1ka8wjapn.jpg': { objectPosition: '50% 60%', transform: 'scale(1.64)', transformOrigin: '53% 50%' },
  'yaroslav-seleznev-05.webp': { objectPosition: '50% 2%', transform: 'scale(1.39)', transformOrigin: '52% 50%' },
  'mv22n3s04rjsc4-hq.jpg': { objectPosition: '50% 10%', transform: 'scale(1.2)', transformOrigin: '62% 50%' },
  'mwkujjivg5ruvj.webp': { objectPosition: '50% 50%', transform: 'scale(1.46)', transformOrigin: '50% 44%' },
  'richard-pearson-portrait.webp': { objectPosition: '50% 50%', transform: 'scale(2.27)', transformOrigin: '0% 100%' },
};

/* New look: these photos are only 150 px (Schwerdtfeger, Downey, Wood), so their cards are hidden on About.
   A card comes back by itself once a new photo is uploaded in the admin. */
const SMALL_PORTRAITS = new Set(['mtjsvd65lq54s8.jpg', 'mtu0499hmq3zw9.jpg', 'mucp8h8ltkkkmm.jpg']);

function TeamMemberCard({
  author,
  roleLabel,
  bioText,
  websiteLabel,
  locationBadge,
}: {
  author: Author;
  roleLabel: string;
  bioText?: ReactNode;
  websiteLabel: string;
  locationBadge?: string;
}) {
  /* Портрет обрезается в круг, логотип – нет: круглая маска съедает вордмарк
     по краям, а институция узнаётся именно по нему. Тот же размер, тот же
     ритм колонки, разная маска. */
  const isLogo = author.photoIsLogo === true;
  return (
    <div className="apollo-member flex flex-col sm:flex-row items-center sm:items-start gap-8 sm:gap-12 max-w-2xl mx-auto">
      {author.photoUrl && (
        <div className={`apollo-member-photo${isLogo ? ' is-logo' : ''} w-32 h-32 sm:w-40 sm:h-40 overflow-hidden shrink-0 border border-[rgb(var(--c-accent-rgb)_/_0.24)] ${isLogo ? 'rounded-2xl bg-white p-4' : 'rounded-full'}`}>
          <img src={author.photoUrl} alt={author.name} style={isApolloLook() ? PORTRAIT_FRAMES[author.photoUrl.split('/').pop() || ''] : undefined} className={`w-full h-full ${isLogo ? 'object-contain' : 'object-cover'}`} />
        </div>
      )}
      <div className="text-center sm:text-left">
        <h4 className="font-display text-2xl md:text-3xl text-[var(--c-accent)] mb-1">{author.name}</h4>
        <div className="font-mono text-xs uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.6)] mb-4">
          {roleLabel}
          {locationBadge && (
            <span className="block mt-1.5 normal-case tracking-normal text-[rgb(var(--c-accent-rgb)_/_0.55)]">
              {locationBadge}
            </span>
          )}
        </div>
        {bioText && (
          <div className="font-serif text-[rgb(var(--c-accent-rgb)_/_0.8)] [&>p]:mb-4 last:[&>p]:mb-4">{bioText}</div>
        )}
        {(author.website || author.instagram) && (
          <div className="flex justify-center sm:justify-start gap-4 font-serif text-sm text-[var(--c-accent)]">
            {author.website && (
              <a href={author.website} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--c-gold)] transition-colors">
                {authorLinkLabel(author.website, websiteLabel)}
              </a>
            )}
            {author.instagram && (
              <a
                href={`https://instagram.com/${author.instagram.replace(/^@/, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--c-gold)] transition-colors"
              >
                Instagram
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const CONTACT_TEXT: Record<string, { kicker: string; line: string; cta: string }> = {
  EN: { kicker: 'Write to us', line: 'Pitches, corrections, collaborations, press: the editors read every message.', cta: 'Send an email' },
  RU: { kicker: 'Напишите нам', line: 'Предложения, поправки, сотрудничество, пресса: редакция читает каждое письмо.', cta: 'Написать письмо' },
  UA: { kicker: 'Напишіть нам', line: 'Пропозиції, виправлення, співпраця, преса: редакція читає кожен лист.', cta: 'Написати листа' },
  DE: { kicker: 'Schreiben Sie uns', line: 'Themenvorschläge, Korrekturen, Kooperationen, Presse: Die Redaktion liest jede Nachricht.', cta: 'E-Mail senden' },
  IT: { kicker: 'Scrivici', line: 'Proposte, correzioni, collaborazioni, stampa: la redazione legge ogni messaggio.', cta: 'Invia un’e-mail' },
  ES: { kicker: 'Escríbenos', line: 'Propuestas, correcciones, colaboraciones, prensa: la redacción lee cada mensaje.', cta: 'Enviar un correo' },
  FR: { kicker: 'Écrivez-nous', line: 'Propositions, corrections, collaborations, presse : la rédaction lit chaque message.', cta: 'Envoyer un e-mail' },
  TR: { kicker: 'Bize yazın', line: 'Öneriler, düzeltmeler, iş birlikleri, basın: editörler her mesajı okur.', cta: 'E-posta gönder' },
};

function ContactCard({ lang }: { lang: string }) {
  const t = CONTACT_TEXT[String(lang || 'EN').toUpperCase()] || CONTACT_TEXT.EN;
  const email = 'eprisjournal@outlook.com';
  return (
    <div className="apollo-contact mt-8 mb-16 mx-auto max-w-xl rounded-2xl border border-[rgb(var(--c-accent-rgb)_/_0.14)] bg-[rgb(var(--c-gold-rgb)_/_0.055)] px-6 py-7 text-center">
      <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[rgb(var(--c-accent-rgb)_/_0.5)]">{t.kicker}</div>
      <p className="mt-3 font-serif text-lg leading-snug text-[rgb(var(--c-accent-rgb)_/_0.85)]">{t.line}</p>
      <a
        href={`mailto:${email}`}
        className="mt-5 inline-flex items-center gap-2.5 rounded-xl bg-[#111111] px-5 py-3 font-mono text-[13px] font-semibold tracking-[0.02em] text-white transition-transform hover:-translate-y-0.5 hover:bg-black"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 7 8.5 6 8.5-6" /></svg>
        {email}
      </a>
      <div className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[rgb(var(--c-accent-rgb)_/_0.4)]">{t.cta}</div>
    </div>
  );
}

const ABOUT_EPRIS = 'EPRIS Journal is an independent Italian publication founded in Milan on 5 June 2024. It is a digital space for contemporary art, architecture and interior design, bringing together long-form essays, interviews, exhibition reviews and close readings of the places, objects and ideas shaping visual culture. Edited in Milan and read internationally, EPRIS follows culture where it is made and where it is lived – with curiosity, clarity and an eye for lasting work.';
const ABOUT_HOUSES = [
  { name: 'EPRIS Publishing', href: 'https://publishing.eprisjournal.com/', text: 'The publishing centre of the journal: books, exhibition catalogues, artist albums and special issues, from manuscript to print.' },
  { name: 'EPRIS Studio', href: 'https://studio.eprisjournal.com/', text: 'A creative practice in Milan: curatorial and exhibition concepts, art for spaces, editorial work.' },
];

function DailyAbout() {
  const kick = 'font-mono text-xs uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.5)]';
  const body = 'font-serif text-lg sm:text-xl text-[rgb(var(--c-accent-rgb)_/_0.85)] leading-relaxed';
  const facts: [string, string][] = [
    ['Founded', '5 June 2024, Milan'],
    ['Covers', 'Contemporary art, architecture and interior design'],
    ['Formats', 'Long-form essays, interviews, exhibition reviews'],
    ['Guests', 'Established names, museums, studios, major shows'],
    ['Languages', 'Several; Daily is English only'],
    ['Also', 'Museum, iOS app, Reader Passport'],
  ];
  return (
    <>
      <Reveal>
        <div className="mb-14 text-center max-w-xl mx-auto">
          <div className={`${kick} mb-4`}>About Daily</div>
          <h2 className="font-display text-4xl sm:text-5xl leading-tight text-[var(--c-accent)] mb-6">Short reads on art, architecture and design</h2>
          <p className={body}>Daily is the quick edition of EPRIS Journal. Every piece is short enough to read over a coffee: a new show, a building, an object, a conversation with an artist, an architect or a designer you may not have heard of yet.</p>
        </div>
      </Reveal>
      <Reveal>
        <div className="mb-14 max-w-xl mx-auto space-y-5">
          <h3 className="font-display text-2xl text-[var(--c-accent)]">What it is for</h3>
          <p className={body}>The journal takes its time: long essays and interviews with established names. Daily is where the rest of the field goes: emerging artists, small studios, young designers and the shows of the week. It keeps the same editors and the same standards, with a lighter touch, plainer language and a fast pace.</p>
          <p className={body}>It is a website only, written in English, with no account and no paywall.</p>
        </div>
      </Reveal>
      <Reveal>
        <div className="mb-16 max-w-xl mx-auto">
          <div className={`${kick} mb-4`}>The publication behind it</div>
          <h3 className="font-display text-3xl text-[var(--c-accent)] mb-4">EPRIS Journal</h3>
          <p className={`${body} mb-8`}>An independent Italian publication, edited in Milan and read internationally.</p>
          <dl className="border-t border-[rgb(var(--c-accent-rgb)_/_0.14)]">
            {facts.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7rem_1fr] gap-4 py-3.5 border-b border-[rgb(var(--c-accent-rgb)_/_0.14)]">
                <dt className={`${kick} pt-1`}>{k}</dt>
                <dd className="font-serif text-lg text-[rgb(var(--c-accent-rgb)_/_0.85)] leading-snug">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 font-mono text-[13px] uppercase tracking-[0.14em]">
            <a href="https://eprisjournal.com/" className="underline underline-offset-4 decoration-1 hover:text-[var(--c-gold)] transition-colors">Read the journal →</a>
            <a href="https://museum.eprisjournal.com/" className="underline underline-offset-4 decoration-1 hover:text-[var(--c-gold)] transition-colors">Museum →</a>
          </div>
        </div>
      </Reveal>
    </>
  );
}

function AboutSection({ t, currentLang, onOpenManifest }: { t: (key: string) => string; currentLang: string; onOpenManifest: () => void }) {
  const listed = getAuthors()
    .filter((author) => author.active !== false && author.showOnTeam !== false)
    .filter((author) => !isApolloLook() || !SMALL_PORTRAITS.has(author.photoUrl?.split('/').pop() || ''))
    .sort((a, b) => {
      const aOrder = a.teamOrder ?? LEGACY_TEAM_ORDER.get(a.id) ?? Number.MAX_SAFE_INTEGER;
      const bOrder = b.teamOrder ?? LEGACY_TEAM_ORDER.get(b.id) ?? Number.MAX_SAFE_INTEGER;
      return aOrder - bOrder || a.name.localeCompare(b.name);
    });
  // Музей или студия – не сотрудники редакции, и под заголовком «Команда»
  // они читались бы как штат. Своя группа сразу под ней, тем же строем карточек.
  const team = listed.filter((author) => author.collaborator !== true);
  const collaborators = listed.filter((author) => author.collaborator === true);

  return (
    <div className="apollo-about max-w-4xl mx-auto">
      {/*
        One team, one list, one card pattern – Mariia isn't a separate
        "editor-in-chief spread" bolted onto the team below her, she's the
        first card in it. A link to the manifesto closes out the "who we
        are" story with "what we believe".
      */}
      {isDailySite() ? <DailyAbout /> : isApolloLook() ? (
      <Reveal>
        <div className="apollo-about-lead">
          <div>
            <p className="apollo-about-kick">Milan, Italy · Founded 5 June 2024</p>
            <p className="apollo-about-text">{ABOUT_EPRIS}</p>
          </div>
          <ul>
            {ABOUT_HOUSES.map((house) => (
              <li key={house.name}><a href={house.href}><strong>{house.name}</strong><span>{house.text}</span></a></li>
            ))}
          </ul>
        </div>
      </Reveal>
      ) : (
      <Reveal>
        <div className="apollo-about-intro mb-10 text-center max-w-xl mx-auto">
          <div className="font-mono text-xs uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.5)] mb-4">Milan, Italy · Founded 5 June 2024</div>
          <p className="font-serif text-lg sm:text-xl text-[rgb(var(--c-accent-rgb)_/_0.85)] leading-relaxed">{ABOUT_EPRIS}</p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 sm:gap-8">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.5)] mb-2">EPRIS Publishing</div>
              <p className="font-serif text-base text-[rgb(var(--c-accent-rgb)_/_0.85)] leading-relaxed">{ABOUT_HOUSES[0].text}</p>
            </div>
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.5)] mb-2">EPRIS Studio</div>
              <p className="font-serif text-base text-[rgb(var(--c-accent-rgb)_/_0.85)] leading-relaxed">{ABOUT_HOUSES[1].text}</p>
            </div>
          </div>
          <div className="apollo-about-links mt-8 flex flex-wrap justify-center gap-3 sm:gap-4">
            <a href="https://publishing.eprisjournal.com/" className="group inline-flex min-h-12 min-w-[10.5rem] items-center justify-center rounded-full border border-[var(--c-accent)] px-8 py-3 font-mono text-xs uppercase tracking-[0.18em] text-[var(--c-accent)] transition-colors hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--c-accent)]">Publishing</a>
            <a href="https://studio.eprisjournal.com/" className="group inline-flex min-h-12 min-w-[10.5rem] items-center justify-center rounded-full border border-[var(--c-accent)] px-8 py-3 font-mono text-xs uppercase tracking-[0.18em] text-[var(--c-accent)] transition-colors hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--c-accent)]">Studio</a>
          </div>
        </div>
      </Reveal>
      )}
      {team.length > 0 && (
        <Reveal>
          <div className="mb-16">
            <h3 className="font-display text-3xl md:text-4xl text-[var(--c-accent)] mb-12 text-center">{t('about.team')}</h3>
            <div className="apollo-people apollo-people--team flex flex-col gap-16 sm:gap-20">
              {team.map((member) => {
                const isEditor = member.id === 'author-1784896384236-4fokw';
                const isTechDirector = member.id === 'author-1784732936927-kw554';

                // Mariia's role/quote/bio and the tech director's role/bio were
                // localized under fixed translation keys before this was a
                // uniform list; keep that behavior for them specifically, and
                // fall back to the Author record's own fields for anyone
                // added after (currently English-only, e.g. Eva).
                const roleKey = `about.team.${member.id}.role`;
                const bioKey = `about.team.${member.id}.bio`;
                const translatedRole = t(roleKey);
                const translatedBio = t(bioKey);
                let roleLabel = translatedRole !== roleKey ? translatedRole : (translateRole(member.role, currentLang) || member.role || '');
                let bioText: ReactNode = member.bio;
                if (isEditor) {
                  roleLabel = t('editor');
                  bioText = (
                    <>
                      <p>{t('about.quote1')}</p>
                      <p>{t('about.bio')}</p>
                    </>
                  );
                } else if (isTechDirector) {
                  roleLabel = t('about.techDirector.role');
                  const localizedBio = t('about.techDirector.bio');
                  const serverBio = localizedBio !== 'about.techDirector.bio' ? localizedBio : member.bio;
                  bioText = <p>{/Europa Nostra/.test(serverBio || '') ? serverBio : (MUNISTER_BIO[currentLang] || serverBio)}</p>;
                } else if (translatedBio !== bioKey || member.bio) {
                  bioText = <p>{translatedBio !== bioKey ? translatedBio : member.bio}</p>;
                }

                return (
                  <TeamMemberCard
                    key={member.id}
                    author={member}
                    roleLabel={roleLabel}
                    bioText={bioText}
                    websiteLabel={t('about.website')}
                    locationBadge={isEditor ? '🇮🇹 Based in Italy' : undefined}
                  />
                );
              })}
            </div>
          </div>
        </Reveal>
      )}

      {collaborators.length > 0 && (
        <Reveal>
          <div className="mb-16">
            <h3 className="font-display text-2xl md:text-3xl text-[var(--c-accent)] mb-12 text-center">{contributorLabel(currentLang)}</h3>
            <div className="apollo-people flex flex-col gap-16 sm:gap-20">
              {collaborators.map((member) => (
                <TeamMemberCard
                  key={member.id}
                  author={member}
                  roleLabel={translateRole(member.role, currentLang) || member.role || ''}
                  bioText={member.bio ? <p>{member.bio}</p> : undefined}
                  websiteLabel={t('about.website')}
                />
              ))}
            </div>
          </div>
        </Reveal>
      )}

      <Reveal delay={0.1}>
        <ContactCard lang={currentLang} />
      </Reveal>

      <Reveal delay={0.15}>
        <div className="apollo-manifest-link border-t border-[var(--c-accent)] pt-16 mt-24 text-center">
          <button
            type="button"
            onClick={onOpenManifest}
            className="inline-flex flex-col items-center gap-2 group"
          >
            <span className="font-mono text-xs uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.5)]">
              {t('nav.manifest')}
            </span>
            <span className="font-serif text-2xl sm:text-3xl text-[var(--c-accent)] group-hover:text-[var(--c-gold)] transition-colors underline decoration-1 underline-offset-4 decoration-[rgb(var(--c-accent-rgb)_/_0.3)]">
              {t('about.readManifest')} →
            </span>
          </button>
          <div className="mt-10 font-mono text-xs uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.45)]">
            Milan, Italy
          </div>
        </div>
      </Reveal>

      {/* The patron's plaque is the last thing on the page. */}
      <Reveal delay={0.1}>
        <div className="apollo-patron mt-24 mb-8">
          <PatronPlaque lang={currentLang} />
        </div>
      </Reveal>
    </div>
  );
}

function ManifestPage({ t, currentLang }: { t: (key: string) => string; currentLang: string }) {
  const entry = getManifest(currentLang);
  const title = entry.title || t('nav.manifest');
  const body = entry.body || '';
  return (
    <div className="max-w-3xl mx-auto py-8 sm:py-16">
      <Reveal>
        <div className="font-mono text-xs uppercase tracking-[0.3em] text-[rgb(var(--c-accent-rgb)_/_0.5)] mb-6 text-center">
          EPRIS Journal
        </div>
        <h1 className="font-display text-4xl sm:text-5xl md:text-7xl text-[var(--c-accent)] mb-10 sm:mb-16 text-center leading-tight">
          {title}
        </h1>
      </Reveal>
      <Reveal delay={0.15}>
        {body ? (
          <div
            className="manifest-body font-serif text-lg sm:text-xl leading-relaxed text-[rgb(var(--c-accent-rgb)_/_0.85)] rich-text"
            dangerouslySetInnerHTML={{ __html: sanitizeRichText(body) }}
          />
        ) : (
          <p className="text-lg text-[rgb(var(--c-accent-rgb)_/_0.6)] text-center font-courier">
            {t('manifest.empty')}
          </p>
        )}
      </Reveal>
    </div>
  );
}

const HOMEPAGE_CATEGORY_LABEL_TRANSLATIONS: Record<string, Record<string, string>> = {
  sculpture: { EN: 'Sculpture', RU: 'Скульптура', UA: 'Скульптура', DE: 'Skulptur', IT: 'Scultura', ES: 'Escultura', TR: 'Heykel', FR: 'Sculpture' },
  painting: { EN: 'Painting', RU: 'Живопись', UA: 'Живопис', DE: 'Malerei', IT: 'Pittura', ES: 'Pintura', TR: 'Resim', FR: 'Peinture' },
  architecture: { EN: 'Architecture', RU: 'Архитектура', UA: 'Архітектура', DE: 'Architektur', IT: 'Architettura', ES: 'Arquitectura', TR: 'Mimarlık', FR: 'Architecture' },
  design: { EN: 'Design', RU: 'Дизайн', UA: 'Дизайн', DE: 'Design', IT: 'Design', ES: 'Diseño', TR: 'Tasarım', FR: 'Design' },
  photography: { EN: 'Photography', RU: 'Фотография', UA: 'Фотографія', DE: 'Fotografie', IT: 'Fotografia', ES: 'Fotografía', TR: 'Fotoğraf', FR: 'Photographie' },
};

function localizedHomepageCategoryLabel(category: HomepagePicsCategory, lang: string): string {
  return category.labels?.[lang]?.trim()
    || HOMEPAGE_CATEGORY_LABEL_TRANSLATIONS[category.id]?.[lang]
    || category.label;
}

function homepageItemTitle(item: Item): string {
  return item.homeTitle?.trim() || item.title?.trim() || '';
}

function homepageItemDescription(item: Item, fallback: string): string {
  return item.homeDescription?.trim() || item.description?.trim() || item.homeSubtitle?.trim() || item.subtitle?.trim() || homepageItemTitle(item) || fallback;
}

// An article owns its byline. A linked author card enriches that byline but
// never replaces a named contributor with one default person: guest writers,
// editors and studios must remain distinct on every screen size.
type BylineEntity = Pick<Article, 'author' | 'authorId' | 'role'>;

function resolveBylineAuthor(entity: BylineEntity): Author | null {
  const direct = resolveAuthor(entity);
  if (direct) return direct;
  // Older editor versions wrote the selected person's name into `role` while
  // leaving `author` as "EPRIS Journal". Recover that unambiguous legacy shape
  // for readers; the content audit also migrates those records permanently.
  const namedAuthor = entity.author?.trim() || '';
  const legacyName = entity.role?.trim().toLocaleLowerCase() || '';
  if ((!namedAuthor || /^epris\s+journal$/i.test(namedAuthor)) && legacyName) {
    return getAuthors().find((author) => author.name.trim().toLocaleLowerCase() === legacyName) || null;
  }
  return null;
}

// A co-credited byline reads "Name A & Name B" (there is no multi-author
// array – see authors[] in data.ts). An exact-string match against the full
// byline therefore fails for the second, third, ... name even though their
// profile is exactly who the reader is looking at: check the profile's name
// as a whole word inside the byline instead of requiring an exact equality.
function bylineMentionsAuthor(byline: string, authorName: string): boolean {
  const haystack = byline.trim().toLocaleLowerCase();
  const needle = authorName.trim().toLocaleLowerCase();
  if (!haystack || !needle) return false;
  if (haystack === needle) return true;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, 'u').test(haystack);
}

function displayArticleAuthor(article: BylineEntity): string {
  const namedAuthor = article.author?.trim() || '';
  // The text stored on the material is the publication credit. An author card
  // only fills the generic EPRIS Journal fallback; it must never turn a guest
  // piece into somebody else's byline just because an older editor left an
  // authorId behind.
  if (namedAuthor && !/^epris\s+journal$/i.test(namedAuthor)) return namedAuthor;
  return resolveBylineAuthor(article)?.name?.trim() || namedAuthor || 'EPRIS Journal';
}

function GallerySection({ items, onImageClick, currentLang, t }: { items: Item[]; onImageClick: (src: string, alt: string) => void; currentLang: string; t: (key: string) => string }) {
  const homepageSettings = getHomepageSettings();
  const picsSettings = homepageSettings.picsOfWeek || {};
  const picsLayout = homepageSettings.layout?.pics || {};
  const showDescriptions = picsLayout.showDescriptions !== false;
  const showCategory = picsLayout.showCategory !== false;
  const showNavigation = picsLayout.showNavigation !== false;
  const captionsOverlay = picsLayout.captionPlacement === 'overlay';
  const mobilePeek = picsLayout.mobileMode === 'peek';
  const compactCards = picsLayout.cardStyle === 'compact';
  const picksMode = picsSettings.mode === 'auto' ? 'auto' : 'manual';
  const useLifo = picsSettings.ordering !== 'manual';
  const activeRelease = getActiveHomepagePicsRelease();
  // Daily Picks is an independent curated collection. Article covers and
  // inline article media are deliberately excluded even when they carry the
  // same category words or an image URL.
  const publishedPhotoItems = items.filter((item) => item.picsOfWeek === true && Boolean(String(item.imageUrl || '').trim()));
  // Once an editor publishes a release, its PICS ids are the single source of
  // truth for the live carousel. New cards may be prepared in the library,
  // but cannot displace the current week merely because they are newer. Sites
  // without release data retain the original LIFO/manual behaviour below.
  const activeReleaseIds = new Set((activeRelease?.picsIds || []).map((id) => String(id).trim()).filter(Boolean));
  const releasePhotoItems = activeRelease
    ? publishedPhotoItems.filter((item) => activeReleaseIds.has(getPicsId(item)) || item.picsReleaseId === activeRelease.id)
    : publishedPhotoItems;
  const orderedItems = picksMode === 'auto' || useLifo
    ? [...releasePhotoItems].sort((a, b) => {
        const stamp = (value?: string) => {
          const parsed = value ? Date.parse(value) : Number.NaN;
          return Number.isFinite(parsed) ? parsed : 0;
        };
        return stamp(b.updatedAt || b.publishAt) - stamp(a.updatedAt || a.publishAt)
          || getPicsId(b).localeCompare(getPicsId(a));
      })
    : activeRelease
      ? [...releasePhotoItems].sort((a, b) => {
          const aIndex = activeReleaseIds.size ? activeRelease.picsIds.indexOf(getPicsId(a)) : Number.MAX_SAFE_INTEGER;
          const bIndex = activeReleaseIds.size ? activeRelease.picsIds.indexOf(getPicsId(b)) : Number.MAX_SAFE_INTEGER;
          return aIndex - bIndex;
        })
      : publishedPhotoItems;
  const configuredCategories = Array.isArray(picsSettings.categories) ? picsSettings.categories : [];
  const categories = [...configuredCategories, ...DEFAULT_HOMEPAGE_PICS_CATEGORIES]
    .filter((category, index, all) => category && category.id && all.findIndex((candidate) => candidate?.id === category.id) === index)
    .slice(0, 5)
    .map((category, index) => ({
      ...(DEFAULT_HOMEPAGE_PICS_CATEGORIES.find((fallback) => fallback.id === category.id) || DEFAULT_HOMEPAGE_PICS_CATEGORIES[index]),
      ...category,
      matches: Array.isArray(category.matches) && category.matches.length ? category.matches : (DEFAULT_HOMEPAGE_PICS_CATEGORIES[index]?.matches || []),
    })) as HomepagePicsCategory[];
  const classify = (item: Item) => {
    const text = `${item.subtitle || ''} ${item.title || ''}`.toLowerCase();
    return item.homeCategory && categories.some((category) => category.id === item.homeCategory)
      ? item.homeCategory
      : categories.find((category) => (category.matches || []).some((match) => text.includes(String(match).toLowerCase())))?.id || categories[0]?.id;
  };
  const categorized = categories.map((category) => ({
    ...category,
    items: orderedItems.filter((item) => classify(item) === category.id),
  }));
  const featuredItems = categorized.map((category) => ({
    category,
    item: category.items[0] || null,
  }));
  // Keep the selected work in the visual centre (position 3) while the
  // surrounding four works stay smaller. Wrapping the order makes the arrows
  // feel continuous instead of running into an artificial end.
  const configuredCenterCategory = String(picsSettings.centerCategory || '').trim();
  const configuredCenterIndex = categories.findIndex((category) => category.id === configuredCenterCategory);
  const defaultCenterIndex = configuredCenterIndex >= 0 ? configuredCenterIndex : Math.min(2, Math.max(0, featuredItems.length - 1));
  const [centerIndex, setCenterIndex] = useState(defaultCenterIndex);
  const [carouselDirection, setCarouselDirection] = useState<-1 | 1>(1);
  const [expandedPicsId, setExpandedPicsId] = useState('');
  const previousConfiguredCenterIndexRef = useRef(configuredCenterIndex);
  const itemCount = featuredItems.length;
  const safeCenterIndex = itemCount ? ((centerIndex % itemCount) + itemCount) % itemCount : 0;
  const dragStateRef = useRef<{ pointerId: number; x: number; y: number; moved: boolean } | null>(null);
  const touchStateRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  // Safari/WebViews can expose Pointer Events inconsistently. Whichever input
  // stream starts first owns this gesture; the other becomes a harmless
  // fallback rather than advancing the carousel twice.
  const gestureSourceRef = useRef<{ source: 'pointer' | 'touch'; startedAt: number } | null>(null);
  const suppressCardClickRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const centeredItems = itemCount
    ? Array.from({ length: itemCount }, (_, position) => featuredItems[(safeCenterIndex + position - 2 + itemCount) % itemCount])
    : [];

  useEffect(() => {
    // The admin value is the starting centre, not a lock. Readers must still
    // be able to move through every work with a swipe, dot, or arrow.
    if (previousConfiguredCenterIndexRef.current !== configuredCenterIndex) {
      previousConfiguredCenterIndexRef.current = configuredCenterIndex;
      if (configuredCenterIndex >= 0) setCenterIndex(configuredCenterIndex);
    }
  }, [configuredCenterIndex]);

  useEffect(() => {
    if (!itemCount) return;
    if (centerIndex !== safeCenterIndex) setCenterIndex(safeCenterIndex);
  }, [centerIndex, itemCount, safeCenterIndex]);

  const moveCarousel = (direction: -1 | 1) => {
    if (!itemCount) return;
    setCarouselDirection(direction);
    setExpandedPicsId('');
    setCenterIndex((current) => (current + direction + itemCount) % itemCount);
  };
  const suppressNextCardClick = () => {
    suppressCardClickRef.current = true;
    window.setTimeout(() => { suppressCardClickRef.current = false; }, 500);
  };
  const finishCarouselGesture = (drag: { x: number; y: number; moved: boolean }, clientX: number, clientY: number, cancelled = false) => {
    if (cancelled) return;
    const deltaX = clientX - drag.x;
    const deltaY = clientY - drag.y;
    const horizontalSwipe = Math.abs(deltaX) >= 36 && Math.abs(deltaX) > Math.abs(deltaY) * 1.15;
    if (drag.moved) suppressNextCardClick();
    if (horizontalSwipe) moveCarousel(deltaX < 0 ? 1 : -1);
  };
  const handleCarouselPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    // iOS/WebViews may dispatch Pointer Events and Touch Events for the same
    // finger. Let the dedicated touch path own every touch gesture: it keeps
    // working even when Safari sends pointercancel during a normal swipe.
    if (event.pointerType === 'touch') return;
    if ((event.pointerType === 'mouse' && event.button !== 0) || event.isPrimary === false) return;
    const activeGesture = gestureSourceRef.current;
    if (activeGesture?.source === 'touch' && Date.now() - activeGesture.startedAt < 1200) return;
    gestureSourceRef.current = { source: 'pointer', startedAt: Date.now() };
    dragStateRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    setIsDragging(true);
  };
  const handleCarouselPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 8 && !drag.moved) {
      drag.moved = true;
      // Capture only after it is proven to be a drag. Capturing on mousedown
      // retargets a normal click from the image button to this container in
      // Chromium, which made the centred photograph look unresponsive.
      try { event.currentTarget.setPointerCapture?.(event.pointerId); } catch { /* capture is optional */ }
    }
  };
  const handleCarouselPointerEnd = (event: ReactPointerEvent<HTMLDivElement>, cancelled = false) => {
    if (event.pointerType === 'touch') return;
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragStateRef.current = null;
    if (gestureSourceRef.current?.source === 'pointer') gestureSourceRef.current = null;
    setIsDragging(false);
    if (event.pointerType === 'mouse' && drag.moved) {
      try { event.currentTarget.releasePointerCapture?.(event.pointerId); } catch { /* capture may already be released */ }
    }
    finishCarouselGesture(drag, event.clientX, event.clientY, cancelled);
  };
  const handleCarouselTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    const activeGesture = gestureSourceRef.current;
    if (activeGesture?.source === 'pointer' && Date.now() - activeGesture.startedAt < 1200) return;
    const touch = event.touches[0];
    if (!touch) return;
    gestureSourceRef.current = { source: 'touch', startedAt: Date.now() };
    touchStateRef.current = { x: touch.clientX, y: touch.clientY, moved: false };
    setIsDragging(true);
  };
  const handleCarouselTouchMove = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (gestureSourceRef.current?.source !== 'touch') return;
    const drag = touchStateRef.current;
    const touch = event.touches[0];
    if (!drag || !touch) return;
    if (Math.hypot(touch.clientX - drag.x, touch.clientY - drag.y) > 8) drag.moved = true;
  };
  const handleCarouselTouchEnd = (event: ReactTouchEvent<HTMLDivElement>, cancelled = false) => {
    if (gestureSourceRef.current?.source !== 'touch') return;
    const drag = touchStateRef.current;
    const touch = event.changedTouches[0];
    touchStateRef.current = null;
    gestureSourceRef.current = null;
    setIsDragging(false);
    if (!drag || !touch) return;
    finishCarouselGesture(drag, touch.clientX, touch.clientY, cancelled);
  };
  const handleCarouselArtworkClick = (position: number, src: string, alt: string) => {
    if (suppressCardClickRef.current) {
      suppressCardClickRef.current = false;
      return;
    }
    // The centred photograph is the only work opened in the lightbox. A
    // click on a desktop side preview first brings that work to the centre;
    // the next click opens it full-screen. This prevents a reader from
    // unexpectedly losing their place while browsing the strip.
    if (position === 2) {
      onImageClick(src, alt);
      return;
    }
    const offset = position - 2;
    setCarouselDirection(offset > 0 ? 1 : -1);
    setExpandedPicsId('');
    setCenterIndex((current) => (current + offset + itemCount) % itemCount);
  };
  const centerScale = Math.max(0.96, Math.min(1.14, Number(picsSettings.centerScale) || 1));
  const sideScale = Math.max(0.72, Math.min(0.94, Number(picsSettings.sideScale) || 0.88));
  const carouselGap = Math.max(12, Math.min(40, Number(picsSettings.gap) || 24));
  const carouselStyle = {
    '--home-carousel-gap': `${carouselGap}px`,
    '--home-carousel-center-scale': String(centerScale),
    '--home-carousel-side-scale': String(sideScale),
  } as CSSProperties;

  return (
    <section className="home-pics-section" aria-labelledby="pics-of-week-title">
      <Reveal>
        <div className="mb-7 flex items-center justify-between gap-4 border-b border-[rgb(var(--c-accent-rgb)_/_0.24)] pb-4">
          <h1 id="pics-of-week-title" className="font-crimson text-3xl text-[var(--c-accent)] sm:text-4xl">{t('homepage.picsTitle')}</h1>
        </div>
        {showNavigation && <div className="home-carousel-mobile-controls" aria-label={t('homepage.carouselLabel')}>
          <div className="home-carousel-mobile-status">
            <span className="home-carousel-mobile-count" aria-hidden="true">
              {String(safeCenterIndex + 1).padStart(2, '0')} / {String(Math.max(itemCount, 1)).padStart(2, '0')}
            </span>
            <div className="home-carousel-mobile-dots" role="tablist" aria-label={t('homepage.carouselLabel')}>
              {featuredItems.map(({ category }, index) => {
                const label = localizedHomepageCategoryLabel(category, currentLang);
                const isActive = index === safeCenterIndex;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`${label} ${index + 1}`}
                    className={`home-carousel-mobile-dot${isActive ? ' is-active' : ''}`}
                    onClick={() => {
                      setCarouselDirection(index >= safeCenterIndex ? 1 : -1);
                      setExpandedPicsId('');
                      setCenterIndex(index);
                    }}
                  >
                    <span aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>}
        <div className="home-carousel-frame">
          {showNavigation && <button type="button" onClick={() => moveCarousel(-1)} className="home-carousel-edge-arrow home-carousel-edge-arrow--prev" aria-label={t('homepage.previous')}><ArrowLeft size={17} strokeWidth={1.5} aria-hidden="true" /></button>}
          <div
            style={carouselStyle}
            className={`home-carousel${isDragging ? ' is-dragging' : ''}${captionsOverlay ? ' home-carousel--captions-overlay' : ''}${mobilePeek ? ' home-carousel--mobile-peek' : ''}${compactCards ? ' home-carousel--compact' : ''}`}
            tabIndex={-1}
            aria-label={t('homepage.carouselLabel')}
            onPointerDown={handleCarouselPointerDown}
            onPointerMove={handleCarouselPointerMove}
            onPointerUp={handleCarouselPointerEnd}
            onPointerCancel={(event) => handleCarouselPointerEnd(event, true)}
            onTouchStart={handleCarouselTouchStart}
            onTouchMove={handleCarouselTouchMove}
            onTouchEnd={handleCarouselTouchEnd}
            onTouchCancel={(event) => handleCarouselTouchEnd(event, true)}
          >
          {centeredItems.map(({ category, item }, position) => {
            const isCenter = position === 2;
            const slotClass = `home-carousel-slot ${isCenter ? 'home-carousel-slot--center' : 'home-carousel-slot--side'}`;
            if (!item) {
              return <div key={`slot-${position}`} className={`${slotClass} home-carousel-empty`}><span className="font-mono text-[10px] uppercase tracking-[0.2em]">{localizedHomepageCategoryLabel(category, currentLang)}</span><p>{t('homepage.descriptionUnavailable')}</p></div>;
            }
            const categoryLabel = localizedHomepageCategoryLabel(category, currentLang);
            // homepageItemTitle can genuinely return '' (homeTitle and title both
            // blank) – the archive view below already falls back to the category,
            // this one didn't, and a content photo would render alt="" for a
            // screen reader with nothing else nearby to explain what it is.
            const title = homepageItemTitle(item) || categoryLabel;
            const description = homepageItemDescription(item, t('homepage.descriptionUnavailable'));
            const picsId = getPicsId(item);
            const detailsOpen = isCenter && expandedPicsId === picsId;
            return (
              <div key={`slot-${position}`} className={slotClass}>
                <AnimatePresence initial={false} mode="sync">
                  <motion.article
                    key={`${getPicsId(item)}-${position}`}
                    initial={{ opacity: 0, x: carouselDirection > 0 ? 9 : -9, scale: isCenter ? centerScale * 0.992 : sideScale * 0.992 }}
                    animate={{ opacity: isCenter ? 1 : 0.8, x: 0, scale: isCenter ? centerScale : sideScale }}
                    exit={{ opacity: 0, x: carouselDirection > 0 ? -7 : 7, scale: isCenter ? centerScale * 0.996 : sideScale * 0.996 }}
                    transition={{ duration: 0.29, ease: [0.22, 1, 0.36, 1], opacity: { duration: 0.2, ease: 'easeOut' } }}
                    data-carousel-position={isCenter ? 'center' : 'side'}
                    className={`home-carousel-card group ${isCenter ? 'home-carousel-card--center' : 'home-carousel-card--side'}`}
                  >
                    <button type="button" className="home-carousel-artwork" onClick={() => handleCarouselArtworkClick(position, resolveMediaSource(item.imageUrl || item.imageSeed, 2000, 1400), `${categoryLabel}: ${title}`)} aria-label={isCenter ? `${t('homepage.openImage')}: ${categoryLabel}` : `${categoryLabel}: ${title}`} title={isCenter ? t('homepage.openImage') : undefined}>
                      <div className="home-carousel-media relative aspect-[4/5] overflow-hidden bg-[#E8DED5]">
                        {/* Не lazy: это h1-карусель – самое первое, что видно на
                            главной, и позиции всегда все пять в кадре разом, ни
                            одна не «за экраном». Хуже того, каждый поворот
                            карусели пересоздаёт <img> заново (key меняется на
                            position), и свежий loading="lazy" элемент внутри
                            анимации framer-motion (opacity/scale ещё не
                            устоялись) браузер иногда не успевал распознать как
                            видимый – отсюда «то грузится, то нет» при листании,
                            не только при первой загрузке. */}
                        {/* fetchPriority только у центра: это и есть кандидат
                            в LCP (largest contentful paint) – самая крупная
                            картинка, которую видит читатель первой. Раньше
                            все пять грузились с одним приоритетом и спорили
                            за канал с шрифтами наравне; теперь браузер знает,
                            какую тащить первой. decoding="async" – тот же
                            приём, что уже стоит на архивных превью ниже, не
                            блокирует отрисовку раскодированием картинки.

                            Одного приоритета виявилося мало. Пріоритет каже,
                            яку тягнути першою, але тягнулися все одно всі
                            п'ять – а бачить читач одну. На повільному 4G це
                            і давало LCP 21,6 с при TBT 0: головна картинка
                            стояла в черзі за тими, яких на екрані немає.
                            Тому бічні слайди тепер lazy. */}
                        <img
                          src={resolveMediaSource(item.imageUrl || item.imageSeed, 720, 900)}
                          srcSet={derivedSrcSet(resolveMediaSource(item.imageUrl || item.imageSeed, 720, 900))}
                          sizes="(min-width: 640px) 360px, 45vw"
                          data-original-src={resolveMediaSource(item.imageUrl || item.imageSeed, 720, 900)}
                          onError={recoverOriginalImage}
                          alt={title}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                          referrerPolicy="no-referrer"
                          draggable={false}
                          decoding="async"
                          fetchPriority={isCenter ? 'high' : undefined}
                          loading={isCenter ? 'eager' : 'lazy'}
                        />
                      </div>
                    </button>
                    <div className="home-carousel-caption">
                      {showCategory && <span className="home-carousel-caption-category">{categoryLabel}</span>}
                      <h2>{title}</h2>
                      {isCenter && showDescriptions && <button type="button" className="home-carousel-caption-toggle" aria-expanded={detailsOpen} aria-controls={`pics-details-${picsId}`} onClick={() => setExpandedPicsId((current) => current === picsId ? '' : picsId)}>{t(detailsOpen ? 'homepage.hideDetails' : 'homepage.showDetails')}</button>}
                      <AnimatePresence initial={false}>
                        {isCenter && showDescriptions && detailsOpen && <motion.div id={`pics-details-${picsId}`} className="home-carousel-caption-details" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }} transition={{ duration: 0.2, ease: 'easeOut' }}><p>{description}</p></motion.div>}
                      </AnimatePresence>
                    </div>
                  </motion.article>
                </AnimatePresence>
              </div>
            );
          })}
          </div>
          {showNavigation && <button type="button" onClick={() => moveCarousel(1)} className="home-carousel-edge-arrow home-carousel-edge-arrow--next" aria-label={t('homepage.next')}><ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" /></button>}
        </div>
      </Reveal>
    </section>
  );
}

/* Ordering moved to data.ts (orderArticles). It used to live here as a local
   sort by Date.parse(article.date), which the Articles grid and the homepage
   feed each called for themselves – two places deciding one thing, with no way
   for an editor to influence either. The rule now belongs to the content
   layer, where pins and the manual sequence live with it. */
/* Главная показывает ТРИ последние статьи, а не весь архив.

   Раньше без явной настройки на первую страницу выкладывались все тринадцать
   материалов, и она превращалась в бесконечную ленту: витрина журнала читалась
   как список файлов. Три свежих текста – это превью, после которого человек
   либо идёт в раздел статей за остальным, либо спускается к обзорам.

   Настройка в админке по-прежнему главнее: поставили лимит – работает он. */
const HOMEPAGE_ARTICLE_PREVIEW_COUNT = 3;

function homepageArticleFeed(articles: Article[]): Article[] {
  const settings = getHomepageSettings().articles || {};
  if (settings.enabled === false) return [];
  // hideOnHome is per article and separate from `draft`: the piece is
  // published and reachable, it just does not belong on the front page.
  // Music-desk pieces belong to /music, same as they're excluded from
  // /articles (generalArticles) – otherwise a music interview could appear
  // on the front page while remaining invisible on the general grid.
  const sorted = orderArticles(generalArticles(articles)).filter((article) => !article.hideOnHome);
  const limit = Number(settings.limit);
  const effective = Number.isFinite(limit) && limit > 0
    ? Math.max(1, Math.floor(limit))
    : HOMEPAGE_ARTICLE_PREVIEW_COUNT;
  return sorted.slice(0, effective);
}

/* Сколько статей вообще годится для главной – нужно, чтобы понять, прячет ли
   превью что-то ещё. Кнопка «все материалы» имеет смысл только тогда, и ведёт
   на /articles – тот же generalArticles, что и там, иначе лишний музыкальный
   материал обещал бы «ещё» то, чего на /articles никогда не появится. */
function homepageArticlePoolSize(articles: Article[]): number {
  return orderArticles(generalArticles(articles)).filter((article) => !article.hideOnHome).length;
}

function DailyPicksArchive({ archive, items, onImageClick, currentLang, t }: { archive: HomepageArchiveEntry[]; items: Item[]; onImageClick: (src: string, alt: string, description?: string, title?: string) => void; currentLang: string; t: (key: string) => string }) {
  if (!archive.length) return null;
  const currentByPicsId = new Map(items.map((item) => [getPicsId(item), item]));
  const currentById = new Map(items.map((item) => [Number(item.id), item]));
  const archiveCategories = [
    ...(getHomepageSettings().picsOfWeek?.categories || []),
    ...DEFAULT_HOMEPAGE_PICS_CATEGORIES,
  ].filter((category, index, all) => category?.id && all.findIndex((candidate) => candidate?.id === category.id) === index);
  const languageTags: Record<string, string> = { EN: 'en', RU: 'ru', UA: 'uk', TR: 'tr', DE: 'de', IT: 'it', ES: 'es', FR: 'fr' };
  const formatDate = (value: string) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(languageTags[currentLang] || 'en', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <section id="daily-picks" className="border-t border-[rgb(var(--c-accent-rgb)_/_0.24)] pt-12 sm:pt-16 md:pt-24" aria-labelledby="daily-picks-title">
      <div className="flex flex-col gap-4 border-b border-[rgb(var(--c-accent-rgb)_/_0.24)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[rgb(var(--c-accent-rgb)_/_0.55)]">{t('homepage.archiveEyebrow')}</p>
          <h2 id="daily-picks-title" className="mt-2 font-crimson text-3xl text-[var(--c-accent)] sm:text-4xl">{t('homepage.archiveTitle')}</h2>
        </div>
        <p className="max-w-[38ch] font-serif text-sm leading-relaxed text-[rgb(var(--c-accent-rgb)_/_0.68)] sm:text-right">
          {t('homepage.archiveDescription')}
        </p>
      </div>
      <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {archive.slice(0, 12).map((entry) => (
          <article key={entry.id} className="group min-w-0">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[rgb(var(--c-accent-rgb)_/_0.58)]">{entry.label || 'week'}</span>
              <time dateTime={entry.publishedAt} className="font-mono text-[9px] uppercase tracking-[0.12em] text-[rgb(var(--c-accent-rgb)_/_0.45)]">{formatDate(entry.publishedAt)}</time>
            </div>
            <div className="grid grid-cols-3 gap-2 md:grid-cols-5">
              {entry.cards.slice(0, 5).map((card) => {
                // Archive cards are historical snapshots. Prefer their frozen
                // image and copy (including a future per-language snapshot)
                // over a mutable card that may have been edited for a newer
                // release. The live card remains a legacy fallback only when
                // an older snapshot did not include a specific field.
                const frozen = { ...card, ...(card.localized?.[currentLang] || card.localized?.[DEFAULT_LANGUAGE] || {}) };
                const localized = currentByPicsId.get(String(card.picsId || '')) || currentById.get(Number(card.id));
                const image = frozen.imageUrl || frozen.imageSeed || localized?.imageUrl || localized?.imageSeed;
                const categoryId = String(card.category || localized?.homeCategory || '').trim();
                const categoryConfig = archiveCategories.find((candidate) => candidate.id === categoryId);
                const category = categoryId
                  ? localizedHomepageCategoryLabel(categoryConfig || { id: categoryId, label: frozen.categoryLabel || categoryId }, currentLang)
                  : frozen.categoryLabel || entry.label || 'Pics';
                const title = String(frozen.title || '').trim() || homepageItemTitle(localized || ({ id: Number(card.id), title: '', subtitle: '', fig: '', description: '', imageSeed: '' } as Item)) || category;
                const description = String(frozen.description || frozen.subtitle || '').trim()
                  || (localized ? homepageItemDescription(localized, t('homepage.descriptionUnavailable')) : t('homepage.descriptionUnavailable'));
                return (
                  <div
                    key={`${entry.id}-${card.picsId || card.id}`}
                    className="group relative min-w-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--c-accent)] focus-visible:outline-offset-2"
                    role="button"
                    tabIndex={image ? 0 : -1}
                    aria-label={`${t('homepage.openImage')}: ${category}`}
                    onClick={() => image && onImageClick(resolveMediaSource(image, 2000, 1400), `${category}: ${title}`, description, title)}
                    onKeyDown={(event) => { if (image && (event.key === 'Enter' || event.key === ' ')) onImageClick(resolveMediaSource(image, 2000, 1400), `${category}: ${title}`, description, title); }}
                  >
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#E8DED5]">
                      {image ? <img src={resolveMediaSource(image, 360, 450)} alt={category} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]" referrerPolicy="no-referrer" /> : <span className="flex h-full items-center justify-center font-mono text-[9px] text-[rgb(var(--c-accent-rgb)_/_0.45)]">{t('homepage.descriptionUnavailable')}</span>}
                    </div>
                    <div className="home-carousel-caption home-carousel-caption--archive">
                      <span className="home-carousel-caption-category">{category}</span>
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ChecklistBlock({ items, caption }: { items: string[], caption?: string }) {
  const [checkedState, setCheckedState] = useState<boolean[]>(new Array(items.length).fill(false));

  const toggle = (index: number) => {
    const updated = [...checkedState];
    updated[index] = !updated[index];
    setCheckedState(updated);
  };

  return (
    <div className="my-12 p-8 bg-[var(--c-bg)] border border-[rgb(var(--c-accent-rgb)_/_0.24)] rounded-xl">
      {caption && (
        <h4 className="font-mono text-xs uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.6)] mb-6 flex items-center gap-2">
          <CheckSquare size={14} /> {caption}
        </h4>
      )}
      <ul className="space-y-4">
        {items.map((item, index) => (
          <li
            key={index}
            role="button"
            tabIndex={0}
            onClick={() => toggle(index)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggle(index)}
            className="flex items-start gap-4 cursor-pointer group"
          >
            <div className={`mt-1 w-5 h-5 border border-[var(--c-accent)] flex items-center justify-center transition-colors ${checkedState[index] ? 'bg-[var(--c-accent)]' : 'bg-transparent'}`}>
              {checkedState[index] && <CheckSquare size={14} className="text-[var(--c-bg)]" />}
            </div>
            <span className={`font-serif text-lg transition-opacity ${checkedState[index] ? 'opacity-40 line-through' : 'opacity-100'}`}>
              {item}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function getLegacyPollStorageKey(question: string) {
  return 'epris-poll-' + question.replace(/\s+/g, '-').toLowerCase().slice(0, 60);
}

function getPollStorageKey(pollKey: string) {
  return 'epris-poll-v2-' + pollKey;
}

// Own API (api.eprisjournal.com), not a third-party counter service – votes
// are deduped server-side by (hashed) IP, so clearing localStorage or using
// incognito no longer allows a repeat vote, and results no longer depend on
// an external service's uptime.
const POLL_API_BASE = 'https://api.eprisjournal.com';

interface PollResults { counts: Record<number, number>; votedIndex: number | null }
interface PollVoteResult extends PollResults { alreadyVoted: boolean }

async function fetchPollResults(pollKey: string): Promise<PollResults> {
  const response = await fetch(`${POLL_API_BASE}/poll-results?key=${encodeURIComponent(pollKey)}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Poll results fetch failed: ${response.status}`);
  const payload = await response.json();
  return { counts: payload.counts || {}, votedIndex: payload.votedIndex ?? null };
}

async function castPollVote(pollKey: string, optionIndex: number): Promise<PollVoteResult> {
  const response = await fetch(`${POLL_API_BASE}/poll-vote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pollKey, optionIndex }),
  });
  if (!response.ok) throw new Error(`Poll vote failed: ${response.status}`);
  const payload = await response.json();
  return { counts: payload.counts || {}, votedIndex: payload.votedIndex ?? null, alreadyVoted: Boolean(payload.alreadyVoted) };
}

function readSavedPoll(storageKey: string, legacyKey: string) {
  try {
    const saved = localStorage.getItem(storageKey) || localStorage.getItem(legacyKey);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function PollBlock({ question, options, t, pollKey }: { question: string, options: { label: string, votes: number }[], t: (key: string) => string; pollKey: string }) {
  const storageKey = getPollStorageKey(pollKey);
  const legacyKey = getLegacyPollStorageKey(question);
  const [onlineVotes, setOnlineVotes] = useState<number[]>(() => options.map(() => 0));
  const [isLoadingVotes, setIsLoadingVotes] = useState(true);
  const [voteError, setVoteError] = useState('');
  const [isVoting, setIsVoting] = useState(false);

  const [votedIndex, setVotedIndex] = useState<number | null>(() => {
    const parsed = readSavedPoll(storageKey, legacyKey);
    if (parsed && typeof parsed.votedIndex === 'number') return parsed.votedIndex;
    return null;
  });

  const [localOptions, setLocalOptions] = useState(() => {
    return options;
  });

  useEffect(() => {
    const parsed = readSavedPoll(storageKey, legacyKey);
    setVotedIndex(parsed && typeof parsed.votedIndex === 'number' ? parsed.votedIndex : null);
    setLocalOptions(options);
  }, [storageKey, legacyKey, options]);

  useEffect(() => {
    let cancelled = false;
    setIsLoadingVotes(true);
    setVoteError('');

    fetchPollResults(pollKey)
      .then(({ counts, votedIndex: serverVotedIndex }) => {
        if (cancelled) return;
        setOnlineVotes(options.map((_, i) => Number(counts[i]) || 0));
        // The server (IP-based) is authoritative: it catches repeat votes
        // even after localStorage was cleared or from a different browser.
        // Only trust localStorage's own vote when the server has no record
        // for this poll yet (e.g. it was just deployed).
        setVotedIndex(serverVotedIndex);
        if (serverVotedIndex !== null) {
          localStorage.setItem(storageKey, JSON.stringify({ question, pollKey, votedIndex: serverVotedIndex, timestamp: Date.now() }));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setVoteError('Online poll is temporarily unavailable');
          setOnlineVotes(options.map(() => 0));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingVotes(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [pollKey, options, storageKey, question]);

  const handleVote = async (index: number) => {
    if (votedIndex !== null || isVoting) return;
    setIsVoting(true);
    setVoteError('');

    const previousOnlineVotes = onlineVotes;
    setVotedIndex(index);
    setOnlineVotes((votes) => votes.map((count, i) => i === index ? count + 1 : count));

    try {
      const { counts, votedIndex: serverVotedIndex, alreadyVoted } = await castPollVote(pollKey, index);
      setOnlineVotes(options.map((_, i) => Number(counts[i]) || 0));
      setVotedIndex(serverVotedIndex);
      if (alreadyVoted) setVoteError('You already voted in this poll.');
      localStorage.setItem(storageKey, JSON.stringify({
        question,
        pollKey,
        votedIndex: serverVotedIndex,
        timestamp: Date.now()
      }));
    } catch {
      setVotedIndex(null);
      setOnlineVotes(previousOnlineVotes);
      setVoteError('Could not save your vote online. Please try again.');
    } finally {
      setIsVoting(false);
    }
  };

  const displayedOptions = localOptions.map((option, index) => ({
    ...option,
    votes: option.votes + (onlineVotes[index] || 0)
  }));
  const totalVotes = displayedOptions.reduce((acc, curr) => acc + curr.votes, 0);

  return (
    <div className="my-12 border-y border-[rgb(var(--c-accent-rgb)_/_0.24)] py-8">
      <h4 className="mb-8 font-display text-[24px] leading-[1.3] sm:text-[28px]">
        {question}
      </h4>
      <div className="space-y-4">
        {displayedOptions.map((opt, index) => {
          const percentage = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
          return (
            <div key={index} onClick={() => handleVote(index)} className={`cursor-pointer ${votedIndex !== null || isVoting ? 'pointer-events-none' : ''}`}>
              <div className="flex justify-between text-sm font-mono uppercase tracking-widest mb-2 opacity-80">
                <span>{opt.label}</span>
                {votedIndex !== null && <span>{percentage}% · {opt.votes}</span>}
              </div>
              <div className="relative h-11 overflow-hidden border border-[rgb(var(--c-accent-rgb)_/_0.24)] group">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: votedIndex !== null ? `${percentage}%` : '0%' }}
                  className="absolute left-0 top-0 h-full bg-[rgb(var(--c-accent-rgb)_/_0.1)]"
                />
                <div className={`absolute inset-0 flex items-center px-4 transition-colors ${votedIndex === index ? 'bg-[rgb(var(--c-accent-rgb)_/_0.06)]' : 'group-hover:bg-[rgb(var(--c-accent-rgb)_/_0.04)]'}`}>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {isLoadingVotes && (
        <p className="mt-6 text-center font-mono text-xs uppercase tracking-widest opacity-40">
          Loading live votes...
        </p>
      )}
      {voteError && (
        <p className="mt-6 text-center font-mono text-xs uppercase tracking-widest text-[var(--c-gold)]">
          {voteError}
        </p>
      )}
      {votedIndex !== null && (
        <p className="mt-6 text-center font-mono text-xs uppercase tracking-widest opacity-40">
          {t('poll.thanks')} · {totalVotes.toLocaleString()} {t('poll.total')}
        </p>
      )}
    </div>
  );
}

function NoteBlock({ content }: { content: string }) {
  return (
    <aside className="my-12 border-y border-[rgb(var(--c-accent-rgb)_/_0.14)] py-7">
      <p className="mx-auto max-w-[46ch] font-serif text-[17px] leading-[1.6] text-[rgb(var(--c-accent-rgb)_/_0.82)]">
        {content}
      </p>
    </aside>
  );
}

/* Подпись над карточкой соавтора. Роль автора переводится отдельной таблицей
   (translateRole), а эта строка своя и короткая – держим её здесь, чтобы не
   заводить ключ перевода ради двух слов. Неизвестный язык получает английский. */
const CONTRIBUTOR_LABELS: Record<string, string> = {
  EN: 'In collaboration with',
  IT: 'In collaborazione con',
  RU: 'Совместно с',
  UA: 'Спільно з',
  DE: 'In Zusammenarbeit mit',
  ES: 'En colaboración con',
  TR: 'İş birliğiyle',
  FR: 'En collaboration avec',
};

/* Когда второй кредит - не гость, а автор самой редакции (showOnTeam), это
   соавторство, а не "сотрудничество": подпись другая. */
const COAUTHOR_LABELS: Record<string, string> = {
  EN: 'Co-written with',
  IT: 'Scritto insieme a',
  RU: 'В соавторстве с',
  UA: 'У співавторстві з',
  DE: 'Gemeinsam verfasst mit',
  ES: 'Escrito junto a',
  TR: 'Ortak yazar',
  FR: 'Coécrit avec',
};

function contributorLabel(lang: string, coauthor = false): string {
  const table = coauthor ? COAUTHOR_LABELS : CONTRIBUTOR_LABELS;
  return table[(lang || 'EN').toUpperCase()] || table.EN;
}

/* Круглая аватарка под статьёй и обзором. Кадр лица берётся из той же таблицы,
   что и на About us (PORTRAIT_FRAMES), поэтому круг показывает лицо одинаково.
   Логотип вписан с полями: круглая маска иначе съедает вордмарк. */
function CreditAvatar({ name, photoUrl, isLogo = false, small = false }: { name: string; photoUrl?: string; isLogo?: boolean; small?: boolean }) {
  const size = small ? 'h-12 w-12 sm:h-16 sm:w-16' : 'h-14 w-14 sm:h-[72px] sm:w-[72px]';
  if (!photoUrl) {
    return (
      <div aria-hidden="true" className={`apollo-avatar ${size} flex shrink-0 items-center justify-center rounded-full bg-[var(--c-accent)] font-serif text-xl text-[var(--c-bg)] sm:text-2xl`}>
        {(name || '').charAt(0)}
      </div>
    );
  }
  return (
    <div className={`apollo-avatar${isLogo ? ' is-logo' : ''} ${size} shrink-0 overflow-hidden border-2 border-[rgb(var(--c-accent-rgb)_/_0.24)] ${isLogo ? 'rounded-xl bg-white p-1.5' : 'rounded-full'}`}>
      <img
        src={photoUrl}
        alt={name}
        loading="lazy"
        style={isApolloLook() && !isLogo ? PORTRAIT_FRAMES[photoUrl.split('/').pop() || ''] : undefined}
        className={`h-full w-full ${isLogo ? 'object-contain' : 'object-cover'}`}
      />
    </div>
  );
}

/* Карточка второго и следующих кредитов под подписью статьи: соавторы из
   редакции (coAuthorIds) и институция или герой материала (contributorId). */
function CreditCard({ person, currentLang }: { person: Author; currentLang: string }) {
  return (
    <div className="apollo-credit flex items-start gap-5 sm:gap-7 rounded-2xl bg-[rgb(var(--c-accent-rgb)_/_0.035)] p-5 sm:p-7">
      <CreditAvatar name={person.name} photoUrl={person.photoUrl} isLogo={person.photoIsLogo === true} />
      <div>
        <p className="font-serif text-xl sm:text-2xl font-semibold mb-1">{person.name}</p>
        {person.role && (
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.7)] mb-3">{translateRole(person.role, currentLang)}</p>
        )}
        {person.bio && (
          <p className="font-serif text-[15px] text-[rgb(var(--c-accent-rgb)_/_0.85)] leading-relaxed mb-3 max-w-xl">{person.bio}</p>
        )}
        {(person.website || person.instagram) && (
          <div className="flex items-center gap-4">
            {person.website && (
              <a
                href={person.website}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--c-accent)] hover:text-[var(--c-gold)] underline underline-offset-4 transition-colors py-3.5 -my-3.5 inline-block"
              >
                {authorLinkLabel(person.website, 'Website')}
              </a>
            )}
            {person.instagram && (
              <a
                href={`https://instagram.com/${person.instagram.replace(/^@/, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--c-accent)] hover:text-[var(--c-gold)] underline underline-offset-4 transition-colors py-3.5 -my-3.5 inline-block"
              >
                {person.instagram}
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ArticleView({ article, instant = false, onHeroReady, related, across = [], now = [], more = [], onArticleClick, onTagClick, tagHref, onClose, onImageClick, t, currentLang, setCurrentLang, languages }: { instant?: boolean; onHeroReady?: () => void; article: Article; related: Article[]; across?: Neighbour[]; now?: OnView[]; more?: Article[]; onArticleClick: (article: Article) => void; onTagClick: (tag: string) => void; tagHref?: (tag: string) => string | undefined; onClose: () => void; onImageClick: (src: string, alt: string) => void; t: (key: string) => string; currentLang: string; setCurrentLang: (lang: string) => void; languages: string[] }) {
  const [isArticleLangOpen, setIsArticleLangOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const moreList = more.filter((m) => !related.some((r) => r.id === m.id)).slice(0, 5);
  /* Two more pieces inside the text, for the screens without the right column (phones): the end of a long interview is
     some seventy screens away, and nobody met a link before it. They stand before a heading, about a quarter of the way. */
  const inTextPicks = [related[0], moreList[0]].filter(Boolean) as Article[];
  const inTextAt = useMemo(() => {
    const blocks = article.content || [];
    if (blocks.length < 9) return -1;
    const from = Math.min(Math.round(blocks.length / 4), 10);
    for (let i = from; i < Math.min(blocks.length - 3, from + 10); i += 1) if (blocks[i].type === 'header') return i;
    for (let i = from; i < blocks.length - 3; i += 1) if (blocks[i].type === 'text' && blocks[i - 1]?.type === 'text') return i;
    return -1;
  }, [article.content]);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Only offer languages this article actually has a translation for – a
  // language that would silently fall back to the base text still shows as
  // "selected" afterwards, which reads as a broken translation rather than
  // an absent one.
  const availableLanguages = useMemo(() => {
    const translated = new Set(getAvailableLanguagesForEntity('articles', article.id));
    const allowed = ENGLISH_ONLY ? LANG_SWITCH_ARTICLES[article.id] : undefined;
    return languages.filter((lang) => translated.has(lang) && (!ENGLISH_ONLY || lang === DEFAULT_LANGUAGE || allowed?.includes(lang)));
  }, [languages, article.id]);
  const langSwitchOn = !ENGLISH_ONLY || availableLanguages.length > 1;

  // Resolve the linked author record (by authorId or name) so the byline can
  // show a real photo + bio; falls back to the plain author/role strings.
  const resolvedAuthor = resolveBylineAuthor(article);
  const authorName = displayArticleAuthor(article);
  const explicitAuthor = article.author?.trim() || '';
  // Only show a linked profile when it belongs to the visible byline. This
  // keeps a stale authorId from attaching Mariia's photo/role to another
  // contributor's article on desktop or mobile.
  const hasEditorialFallback = !explicitAuthor || /^epris\s+journal$/i.test(explicitAuthor);
  const isMatchingProfile = Boolean(
    resolvedAuthor
      && (hasEditorialFallback || bylineMentionsAuthor(authorName, resolvedAuthor.name))
  );
  // article.role is per-language (each locale bucket carries its own translated
  // string, e.g. "Arts Desk" vs "Arts Desk" translated); the Author record's
  // role is a single global string entered once in the admin, so it can only
  // ever show in whatever language it was typed in. Prefer the localized
  // article.role and only fall back to the author record's role when the
  // article doesn't specify one – otherwise the byline "role" freezes in
  // one language regardless of the reader's selected language.
  const roleWasLegacyAuthorName = Boolean(
    resolvedAuthor && article.role?.trim().toLocaleLowerCase() === resolvedAuthor.name.trim().toLocaleLowerCase()
  );
  const authorRole = roleWasLegacyAuthorName
    ? translateRole(resolvedAuthor?.role, currentLang)
    : (translateRole(article.role, currentLang) || (isMatchingProfile ? translateRole(resolvedAuthor?.role, currentLang) : undefined));
  const authorPhoto = isMatchingProfile ? resolvedAuthor?.photoUrl : undefined;
  const readMinutes = useMemo(() => {
    const text = (article.content || [])
      .filter((block) => (block.type === 'text' || block.type === 'header' || block.type === 'quote') && typeof block.content === 'string')
      .map((block) => block.content as string)
      .join(' ');
    const words = text.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    return words ? Math.max(1, Math.round(words / 220)) : 0;
  }, [article.content]);
  const heroSource = resolveMediaSource(article.imageUrl || article.imageSeed, 2000, 1143);
  // Второй кредит: институция, вместе с которой сделан материал. Она не
  // перебивает подпись автора, а стоит отдельной карточкой под ней.
  const contributor = article.contributorId ? resolveAuthor({ authorId: article.contributorId }) : null;
  const contributorIsCoauthor = contributor?.showOnTeam === true;
  // Соавторы из редакции – каждый своей карточкой. Автор подписи и
  // contributor здесь не повторяются, даже если их id попал в список.
  const coAuthors = (article.coAuthorIds || [])
    .map((id) => resolveAuthor({ authorId: id }))
    .filter((person): person is Author => Boolean(person))
    .filter((person, i, all) => person.id !== resolvedAuthor?.id
      && person.id !== contributor?.id
      && all.findIndex((other) => other.id === person.id) === i);
  // Contributor из редакции (showOnTeam) – тоже соавтор: встаёт в ту же
  // группу, чтобы над карточками не стояли две одинаковые подписи подряд.
  // contributorFirst: the person the piece is about leads the credits, above
  // the author's card, with no label of its own.
  const leadContributor = article.contributorFirst ? contributor : null;
  // With the person the piece is about leading, the co-authors follow them
  // and the byline's author closes the block: guest, co-authors, author.
  const leadCards = leadContributor ? [leadContributor, ...coAuthors] : [];
  const coAuthorCards = leadContributor ? [] : (contributorIsCoauthor && contributor ? [...coAuthors, contributor] : coAuthors);
  const separateContributor = leadContributor || contributorIsCoauthor ? null : contributor;
  // В интервью h3 – это всегда вопрос (в эссе – подзаголовок). Вопрос в три-
  // четыре предложения, набранный заголовочным шрифтом, читался как стена:
  // теперь он текстовым шрифтом, полужирный, с золотой линейкой слева, а
  // пары «вопрос – ответ» разведены воздухом.
  // Рубрика в переводе приходит уже словарной (taxonomy.ts): «Інтерв’ю»,
  // «Intervista», «Entretien»… Искать только английское слово значило терять
  // вид интервью во всех языках, кроме EN и DE.
  const isInterview = /interview|інтерв|интервью|intervista|entrevista|entretien|söyleşi/i.test(`${article.category || ''} ${article.subcategory || ''}`);
  // With a second card below, the first card is one person: the byline
  // "A & B" above that person's bio and photo read as if the bio were shared.
  const footerAuthorName = (contributor || coAuthors.length > 0) && isMatchingProfile && resolvedAuthor?.name ? resolvedAuthor.name : authorName;

  // The overlay is the only scroller while it is open – see the hook.
  useLockedPageScroll();

  /* The page came with this article already on the screen (scripts/article-boot.mjs): that layer goes once the text and
     the cover stand here, so the reader sees no change. */
  useEffect(() => {
    if (article.content === undefined || !bootArticle()) return;
    const cover = scrollRef.current?.querySelector<HTMLImageElement>('.apollo-article-hero img');
    const leave = () => dropBootArticle(scrollRef.current);
    if (!cover || cover.complete) { leave(); return; }
    const timer = window.setTimeout(leave, 1500);
    cover.addEventListener('load', leave, { once: true });
    return () => { window.clearTimeout(timer); cover.removeEventListener('load', leave); };
  }, [article.content]);

  // Jumping to a related article swaps content inside the same overlay – snap
  // the scroll back to the top so the reader starts at the new article's hero.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [article.id]);

  // Count the read once per browser session per article. Fire-and-forget: the
  // counter is a nicety and must never affect reading.
  useEffect(() => {
    const key = `epris_viewed_${article.id}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch { /* private mode etc. – just count every time */ }
    fetch(isDailySite() ? 'https://api.eprisjournal.com/daily/view' : 'https://api.eprisjournal.com/view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: article.id }),
      keepalive: true
    }).catch(() => {});
  }, [article.id]);

  const handleShare = async () => {
    const url = window.location.href;
    const title = article.title;
    const text = article.excerpt || '';

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch {}
    } else {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {}
    }
  };

  return (
    <motion.div
      ref={scrollRef}
      // Only the horizontal slide animates on entry – the backdrop itself
      // must be fully opaque from frame one, or fading its opacity from 0
      // fades the solid bg-[var(--c-bg)] along with it, letting the page
      // underneath show through for the whole transition (a genuine "ghost
      // of the homepage behind the article" flash on every open, not a
      // rendering artifact). Exit still fades – closing back onto the page
      // behind it is the correct, intentional cross-fade.
      // Opened by a direct link there is no page to slide over: the article just stands there.
      initial={{ opacity: 1, x: instant ? 0 : '3%' }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: '3%' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="apollo-article fixed inset-0 z-[60] bg-[var(--c-bg)] overflow-y-auto overflow-x-hidden"
    >
      {/* max-w-3xl (was 4xl): at the 20px body size this reads, 4xl gave
          ~832px of column - about 80 characters per line, past the ~65-75
          range comfortable for continuous reading. 3xl brings that to
          roughly 68 on a 1440px desktop, flagged directly as too wide. */}
      <div className="apollo-article-wrap max-w-3xl mx-auto px-4 sm:px-6 md:px-8 py-8 sm:py-12 md:py-24 relative">
        {/* Back/lang pills stay fixed over the scrolling article. They carry their
            own translucent blurred background; a full-width fade behind them
            only veiled the cover photo grey, so there is none. */}
        <div className="apollo-article-bar fixed top-4 left-4 right-4 sm:top-8 sm:left-8 sm:right-8 md:left-16 md:right-16 z-50 flex items-center justify-between">
          {isApolloLook() && <a href="/" className="apollo-article-mark" onClick={(event) => { if (event.button !== 0 || event.metaKey || event.ctrlKey) return; event.preventDefault(); onClose(); }}><DailyMark className="apollo-article-flower" />{isDailySite() ? 'daily' : 'EPRIS'}</a>}
          <button
            type="button"
            onClick={onClose}
            className="touch-manipulation flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--c-accent)] hover:opacity-60 transition-opacity bg-[rgb(var(--c-bg-rgb)_/_0.8)] backdrop-blur-sm px-3 py-2 sm:px-4 rounded-full border border-[rgb(var(--c-accent-rgb)_/_0.14)]"
          >
            <ArrowLeft size={16} /> {t('back')}
          </button>

          {/* Daily is English only: no language pill on its articles. */}
          <div className="relative" style={!langSwitchOn || isDailySite() ? { display: 'none' } : undefined}>
            <button
              type="button"
              onClick={() => setIsArticleLangOpen(!isArticleLangOpen)}
              aria-label="Select language"
              className="min-h-11 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--c-accent)] bg-[rgb(var(--c-bg-rgb)_/_0.8)] backdrop-blur-sm px-3 sm:px-4 rounded-full border border-[rgb(var(--c-accent-rgb)_/_0.14)] hover:opacity-60 transition-opacity"
            >
              <Globe size={14} />
              {currentLang}
            </button>
            {isArticleLangOpen && (
              <div className="absolute top-full right-0 mt-1 bg-[var(--c-bg)] border border-[rgb(var(--c-accent-rgb)_/_0.24)] rounded-xl shadow-lg overflow-hidden min-w-[170px] max-h-[70dvh] overflow-y-auto z-50">
                {availableLanguages.map(lang => (
                  <button
                    type="button"
                    key={lang}
                    onClick={() => { setCurrentLang(lang); setIsArticleLangOpen(false); }}
                    className={`w-full min-h-11 px-4 py-2 text-left font-mono text-xs tracking-wider hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] transition-colors flex items-center justify-between gap-3 ${currentLang === lang ? 'bg-[var(--c-accent)] text-[var(--c-bg)]' : 'text-[var(--c-accent)]'}`}
                  >
                    <span>{LANG_LABELS[lang] || lang}</span>
                    <span className="opacity-50">{lang}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <article className="apollo-article-grid mt-12">
          <header className="apollo-article-header mb-8 md:mb-12">
            {/* Hero image first – matches Figma layout */}
            <div
              className="apollo-article-hero relative left-1/2 w-screen -translate-x-1/2 aspect-[4/3] sm:aspect-[16/8] lg:aspect-[21/8] overflow-hidden bg-[#E8DED5] mb-8 sm:mb-12 cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label="View full image"
              onClick={() => onImageClick(heroSource, article.title)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onImageClick(heroSource, article.title)}
            >
              {/* The hero is the first thing on screen: it loads at once and first, never lazily. */}
              <img
                src={heroSource}
                srcSet={derivedSrcSet(heroSource)}
                sizes="100vw"
                data-original-src={heroSource}
                alt={article.title}
                className="w-full h-full object-cover"
                style={article.imageFocus ? { objectPosition: article.imageFocus } : undefined}
                referrerPolicy="no-referrer"
                loading="eager"
                {...{ fetchpriority: 'high' }}
                decoding="async"
                onLoad={onHeroReady}
                onError={recoverOriginalImage}
              />
              {/* Заголовок поверх снимка, как у Apollo; настоящий h1 ниже (на широком экране виден только читалкам). */}
              {isApolloLook() && <span className="apollo-article-hero-title apollo-display" aria-hidden="true">{article.title}</span>}
            </div>
            {/* Шапка как в приложении: по левому краю, по ширине текста статьи.
                Рубрика, заголовок, вступление; подпись между двумя тонкими
                линиями закрывает шапку и открывает текст. */}
            <div className="apollo-article-head mx-auto max-w-prose text-lg text-left">
              {article.category && (
                <p className="apollo-article-kicker mb-3 font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-[0.24em] text-[var(--c-gold)]">{article.category}</p>
              )}
              <h1 className="apollo-article-h1 font-display text-[28px] sm:text-4xl md:text-5xl text-[var(--c-accent)] leading-[1.15] md:leading-[1.08]">
                {article.title}
              </h1>
              {article.excerpt && (
                <p className="apollo-article-stand mt-4 text-[17px] md:text-xl leading-[1.6] text-[rgb(var(--c-accent-rgb)_/_0.66)]">{article.excerpt}</p>
              )}
              <div className="apollo-article-byline mt-6 flex flex-col gap-1.5 border-y border-[rgb(var(--c-accent-rgb)_/_0.14)] py-3.5 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.18em]">
                {authorName && (
                  <p className="apollo-article-author leading-relaxed text-[rgb(var(--c-accent-rgb)_/_0.5)]">{authorName.replace(/\s+&\s+/g, ' and ')}</p>
                )}
                <p className="apollo-article-date flex flex-wrap items-center gap-x-3 gap-y-1 text-[rgb(var(--c-accent-rgb)_/_0.5)]">
                  {article.date && <span>{article.date}</span>}
                  {article.date && readMinutes > 0 && <span aria-hidden="true">·</span>}
                  {readMinutes > 0 && <span>{readMinutes} min read</span>}
                  {bylineRole(article.role, currentLang) && <><span aria-hidden="true">·</span><span className="text-[var(--c-gold)]">{bylineRole(article.role, currentLang)}</span></>}
                </p>
              </div>
            </div>
          </header>

          {isApolloLook() && article.category && <p className="apollo-article-rubric" aria-hidden="true">{article.category}</p>}
          {isApolloLook() && moreList.length > 0 && (
            <aside className="apollo-article-aside" aria-labelledby="apollo-more-title"><div className="apollo-article-aside-in">
              <h2 id="apollo-more-title">More from EPRIS</h2>
              <ol>
                {moreList.map((m, i) => (
                  <li key={m.id}>
                    <a href={`/article/${getSlugForArticle(m)}/`} onClick={(event) => { if (event.button !== 0 || event.metaKey || event.ctrlKey) return; event.preventDefault(); onArticleClick(m); }}>
                      <span className="apollo-article-aside-n">{i + 1}</span><span>{m.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </div></aside>
          )}

          <div className="apollo-article-body prose prose-lg prose-stone mx-auto font-serif text-[rgb(var(--c-accent-rgb)_/_0.8)]">
            {article.content === undefined && (
              <div aria-busy="true" aria-label="Loading" className="space-y-4 animate-pulse">
                {[92, 100, 85, 96, 70].map((w, i) => <div key={i} className="h-4 rounded bg-black/10" style={{ width: `${w}%` }} />)}
              </div>
            )}
            {article.content?.map((block, index) => {
              /* Каждый блок под собственной защитой: один битый блок раньше
                 обрушивал весь материал, и читатель не видел ни текста, ни
                 остальных иллюстраций. */
              const renderBlock = () => {
              // Skip the first image block if it duplicates the hero cover photo
              if (
                block.type === 'image' &&
                typeof block.content === 'string' &&
                index === 0 &&
                article.imageUrl &&
                block.content.trim() === article.imageUrl.trim()
              ) return null;
              switch (block.type) {
                case 'text': {
                  if (typeof block.content !== 'string') return null;
                  return <p key={index} className="mb-6 sm:mb-8 leading-relaxed text-base sm:text-lg md:text-xl rich-text" dangerouslySetInnerHTML={{ __html: sanitizeRichText(block.content) }} />;
                }
                case 'header': {
                  if (typeof block.content !== 'string') return null;
                  const lvl = block.level === 3 ? 3 : 2;
                  const Tag = (lvl === 3 ? 'h3' : 'h2') as keyof JSX.IntrinsicElements;
                  if (isInterview && lvl === 3) {
                    return (
                      <h3
                        key={index}
                        className="rich-text font-serif font-semibold text-[var(--c-accent)] text-[17px] sm:text-[19px] leading-[1.5] mt-12 sm:mt-16 mb-5 sm:mb-6"
                        dangerouslySetInnerHTML={{ __html: sanitizeRichText(block.content) }}
                      />
                    );
                  }
                  if (isInterview) {
                    // Раздел интервью открывается линейкой: без неё «01 · …»
                    // терялся среди вопросов того же цвета.
                    return (
                      <h2
                        key={index}
                        className="rich-text font-normal text-[var(--c-accent)] text-xl sm:text-2xl mt-16 sm:mt-20 mb-2 pt-8 sm:pt-10 border-t border-[rgb(var(--c-accent-rgb)_/_0.14)]"
                        style={{ fontFamily: "var(--font-display)" }}
                        dangerouslySetInnerHTML={{ __html: sanitizeRichText(block.content) }}
                      />
                    );
                  }
                  return (
                    <Tag
                      key={index}
                      className={`rich-text font-normal text-[var(--c-accent)] mt-10 mb-4 ${lvl === 3 ? 'text-xl sm:text-2xl' : 'text-[26px] leading-[1.2] sm:text-[34px]'}`}
                      style={{ fontFamily: "var(--font-display)" }}
                      dangerouslySetInnerHTML={{ __html: sanitizeRichText(block.content) }}
                    />
                  );
                }
                case 'quote': {
                  if (typeof block.content !== 'string') return null;
                  return (
                    <blockquote key={index} className="my-10 sm:my-14 font-serif text-[19px] leading-[1.45] text-[var(--c-accent)] sm:text-[24px] sm:leading-[1.4]">
                      <span className="rich-text" dangerouslySetInnerHTML={{ __html: sanitizeRichText(block.content) }} />
                    </blockquote>
                  );
                }
                case 'image': {
                  if (typeof block.content !== 'string') return null;
                  const stretched = !!block.stretched;
                  const align = block.align || (stretched ? 'full' : 'center');
                  const imageSource = resolveMediaSource(block.content, stretched || align === 'full' ? 1600 : 800, stretched || align === 'full' ? 900 : 500);
                  if (!imageSource) return null;
                  const imageAlt = block.alt?.trim() || block.caption || 'Article image';
                  const sourceUrl = safeExternalUrl(block.sourceUrl);
                  const widthPct = block.width && block.width > 0 && block.width <= 100 ? block.width : undefined;
                  const figureClass =
                    stretched || align === 'full'
                      ? 'my-10 sm:my-14 -mx-4 sm:-mx-12 lg:-mx-24'
                      : align === 'left'
                        ? 'my-6 sm:my-8 float-left mr-6 mb-2 max-w-[80%] sm:max-w-[55%] clear-left'
                        : align === 'right'
                          ? 'my-6 sm:my-8 float-right ml-6 mb-2 max-w-[80%] sm:max-w-[55%] clear-right'
                          /* Matches the paragraph's own mb-6 sm:mb-8 below
                             (adjacent margins collapse to the larger one,
                             not the sum) so a paragraph-image transition
                             reads the same as paragraph-paragraph, instead
                             of the 32/48px jump my-8 sm:my-12 gave centred
                             images specifically - flagged directly as
                             uneven rhythm between text and photos. */
                          : 'my-6 sm:my-8 -mx-4 sm:mx-0';
                  /* Узкая центрированная картинка (width < 100) раньше прилипала к левому
                     краю: у блока была ширина в процентах, но не было автоотступов. */
                  const figureStyle = widthPct && align !== 'full' && !stretched
                    ? { width: `${widthPct}%`, maxWidth: '100%', ...(align === 'center' ? { marginLeft: 'auto', marginRight: 'auto' } : {}) }
                    : undefined;
                  /* Гифка, вставленная картинкой (старые материалы и просто
                     вставленная ссылка), остаётся картинкой – иначе она
                     перестала бы двигаться. Но грузить её вперёд текста
                     незачем: это самый тяжёлый файл в статье. */
                  const isAnimatedImage = /[.]gif([?#]|$)/i.test(imageSource);
                  return (
                    <figure key={index} className={`${figureClass} relative`} style={figureStyle}>
                      <img
                        src={imageSource}
                        data-original-src={imageSource}
                        alt={imageAlt}
                        srcSet={derivedSrcSet(imageSource)}
                        sizes={stretched || align === 'full' ? '100vw' : '(min-width: 640px) 720px, 100vw'}
                        /* Рамка занимает свою высоту ещё до загрузки файла:
                           иначе текст под фотографией прыгает при прокрутке. */
                        style={ratioOf(imageSource) ? { aspectRatio: ratioOf(imageSource) } : undefined}
                        onLoad={(event) => rememberRatio(imageSource, event.currentTarget)}
                        className="w-full h-auto cursor-pointer hover:opacity-90 transition-opacity"
                        referrerPolicy="no-referrer"
                        /* Первая картинка материала грузится сразу: она почти
                           всегда и есть то, ради чего страницу открыли. */
                        loading={index === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        onError={recoverOriginalImage}
                        onClick={() => onImageClick(imageSource, imageAlt)}
                      />
                      {isAnimatedImage && (
                        <span className="pointer-events-none absolute bottom-3 right-3 border border-[rgb(var(--c-bg-rgb)_/_0.45)] bg-[rgb(var(--c-bg-rgb)_/_0.55)] px-2 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--c-accent)] backdrop-blur-sm">
                          gif
                        </span>
                      )}
                      {(block.caption || block.credit) && (
                        <figcaption className="text-center font-mono text-xs text-[rgb(var(--c-accent-rgb)_/_0.6)] mt-3 sm:mt-4 uppercase tracking-widest px-4 sm:px-0">
                          {block.caption}{block.caption && block.credit ? ' · ' : ''}{block.credit}
                          {sourceUrl && <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="ml-2 underline underline-offset-4 hover:text-[var(--c-gold)] transition-colors">source</a>}
                        </figcaption>
                      )}
                    </figure>
                  );
                }
                case 'map': {
                  if (typeof block.content !== 'string') return null;
                  const lat = block.coordinates?.lat;
                  const lng = block.coordinates?.lng;
                  return (
                    <div key={index} className="my-12 p-6 bg-[#E8DED5] border border-[rgb(var(--c-accent-rgb)_/_0.24)]">
                      <div className="flex items-center gap-3 mb-4 text-[var(--c-accent)]">
                        <MapPin size={20} />
                        <span className="font-mono text-sm uppercase tracking-widest">{block.content}</span>
                      </div>
                      {lat !== undefined && lng !== undefined && (
                        <div className="aspect-video overflow-hidden">
                          <iframe
                            title={block.content}
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            src={`https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.02}%2C${lat - 0.01}%2C${lng + 0.02}%2C${lat + 0.01}&layer=mapnik&marker=${lat}%2C${lng}`}
                          />
                        </div>
                      )}
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 mt-4 text-xs font-mono uppercase tracking-widest text-[var(--c-accent)] hover:text-[var(--c-gold)] transition-colors"
                      >
                        {t('maps.open')} <ExternalLink size={12} />
                      </a>
                    </div>
                  );
                }
                case 'link': {
                  if (typeof block.content !== 'string') return null;
                  if (block.src) return <LinkCard key={index} block={block} />;
                  return (
                    <div key={index} className="my-8">
                      <a 
                        href={block.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-center gap-2 text-lg font-serif [overflow-wrap:anywhere] text-[var(--c-accent)] border-b border-[var(--c-accent)] hover:text-[var(--c-gold)] hover:border-[var(--c-gold)] transition-colors pb-1"
                      >
                        {/* Голый адрес длиннее строки телефона: переносится в любом месте, а не уходит за край экрана. */}
                        {block.content} <ArrowUpRight size={16} className="shrink-0" />
                      </a>
                    </div>
                  );
                }
                case 'video':
                  return <VideoBlock key={index} content={typeof block.content === 'string' ? block.content : ''} videoWebm={block.videoWebm} caption={block.caption} poster={block.poster} credit={block.credit} sourceUrl={block.sourceUrl} loop={block.loop} muted={block.muted} t={t} />;
                case 'audio':
                  return (
                    <figure key={index} className="my-8 sm:my-12 p-4 sm:p-6 bg-[#E8DED5] border border-[rgb(var(--c-accent-rgb)_/_0.24)] flex items-center gap-3 sm:gap-4">
                      <div className="w-12 h-12 rounded-full bg-[var(--c-accent)] flex items-center justify-center text-[var(--c-bg)]">
                        <Music size={20} />
                      </div>
                      <div className="flex-1">
                        <div className="h-1 bg-[rgb(var(--c-accent-rgb)_/_0.2)] rounded-full overflow-hidden">
                          <div className="h-full w-1/3 bg-[var(--c-accent)]" />
                        </div>
                        {block.caption && (
                          <figcaption className="font-mono text-xs text-[rgb(var(--c-accent-rgb)_/_0.6)] mt-2 uppercase tracking-widest">
                            {block.caption}
                          </figcaption>
                        )}
                      </div>
                    </figure>
                  );
                case 'gallery': {
                  /* fit: 'full' – снимки работ показываются целиком, в своих
                     пропорциях; без него плитки остаются квадратами с обрезкой. */
                  const fullFit = block.fit === 'full';
                  return (
                    /* stretched – на широком экране галерея выходит за колонку, как фото align: 'full'. */
                    <figure key={index} className={`my-8 sm:my-12 -mx-4 sm:mx-0${block.stretched ? ' lg:-mx-24' : ''}`}>
                      <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 sm:gap-4${fullFit ? ' items-start' : ''}`}>
                        {Array.isArray(block.content) &&
                          block.content.map((img, i) => {
                            if (typeof img !== 'string') return null;
                            const gallerySource = resolveMediaSource(img, 400, 400);
                            if (!gallerySource) return null;

                            const rawAlt = Array.isArray(block.alts) ? block.alts[i]?.trim() : '';
                            const altText = rawAlt || `Gallery image ${i + 1}`;
                            return (
                              <div key={i} className="flex flex-col gap-1.5">
                                <div className={`${fullFit ? '' : 'aspect-square '}bg-[#E8DED5] overflow-hidden cursor-pointer`} onClick={() => onImageClick(gallerySource, altText)}>
                                  <img
                                    src={gallerySource}
                                    srcSet={derivedSrcSet(gallerySource)}
                                    sizes="(min-width: 768px) 240px, (min-width: 640px) 50vw, 100vw"
                                    data-original-src={gallerySource}
                                    onError={recoverOriginalImage}
                                    alt={altText}
                                    className={`w-full ${fullFit ? 'h-auto block' : 'h-full object-cover'} transition-all duration-500`}
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                                {rawAlt && (
                                  <p className="font-mono text-[11px] leading-snug text-[rgb(var(--c-accent-rgb)_/_0.55)] px-0.5">
                                    {rawAlt}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                      </div>
                      {block.caption && (
                        <figcaption className="text-center font-mono text-xs text-[rgb(var(--c-accent-rgb)_/_0.6)] mt-3 sm:mt-4 uppercase tracking-widest px-4 sm:px-0">
                          {block.caption}
                        </figcaption>
                      )}
                    </figure>
                  );
                }
                case 'mosaic': {
                  const tiles = Array.isArray(block.content) ? block.content : [];
                  return (
                    <figure key={index} className="my-8 sm:my-12 flex flex-col items-center">
                      <div
                        className="grid gap-1 sm:gap-1.5 w-full max-w-[400px] sm:max-w-[460px] aspect-square"
                        style={{
                          gridTemplateColumns: `repeat(${HEART_PATTERN[0].length}, 1fr)`,
                          gridTemplateRows: `repeat(${HEART_PATTERN.length}, 1fr)`,
                        }}
                      >
                        {HEART_CELLS.map(([r, c], i) => {
                          const img = tiles.length ? tiles[i % tiles.length] : '';
                          const tileSource = resolveMediaSource(typeof img === 'string' ? img : '', 200, 200);
                          if (!tileSource) return null;
                          return (
                            <div
                              key={`${r}-${c}`}
                              style={{ gridRow: r + 1, gridColumn: c + 1 }}
                              className="overflow-hidden bg-[#E8DED5] rounded-sm cursor-pointer"
                              onClick={() => onImageClick(tileSource, `Mosaic tile ${i + 1}`)}
                            >
                              <img
                                src={tileSource}
                                alt=""
                                className="w-full h-full object-cover transition-all duration-500"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          );
                        })}
                      </div>
                      {block.caption && (
                        <figcaption className="text-center font-mono text-xs text-[rgb(var(--c-accent-rgb)_/_0.6)] mt-4 sm:mt-6 uppercase tracking-widest px-4 max-w-md">
                          {block.caption}
                        </figcaption>
                      )}
                    </figure>
                  );
                }
                case 'checklist':
                  if (typeof block.content === 'object' && !Array.isArray(block.content) && 'items' in block.content && Array.isArray(block.content.items)) {
                    return <ChecklistBlock key={index} items={block.content.items} caption={block.caption} />;
                  }
                  return null;
                case 'poll':
                  if (
                    typeof block.content === 'object' &&
                    !Array.isArray(block.content) &&
                    'question' in block.content &&
                    typeof block.content.question === 'string' &&
                    'options' in block.content &&
                    Array.isArray(block.content.options)
                  ) {
                    return <PollBlock key={index} question={block.content.question} options={block.content.options} t={t} pollKey={`article-${article.id}-block-${index}`} />;
                  }
                  return null;
                case 'note':
                  if (typeof block.content !== 'string') return null;
                  return <NoteBlock key={index} content={block.content} />;
                default:
                  return null;
              }
            };
              const part = <SafePart key={`block-${index}`} label={`блок ${block?.type ?? 'без типа'}`}>{renderBlock()}</SafePart>;
              if (index !== inTextAt || inTextPicks.length === 0) return part;
              return (
                <Fragment key={`block-${index}`}>
                  <aside className="article-picks not-prose" aria-label="More from EPRIS">
                    {inTextPicks.map((pick) => (
                      <a
                        key={pick.id}
                        href={`/article/${getSlugForArticle(pick)}/`}
                        onClick={(event) => {
                          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                          event.preventDefault();
                          onArticleClick(pick);
                        }}
                      >
                        <img
                          src={resolveMediaSource(pick.imageUrl || pick.imageSeed, 480, 360)}
                          srcSet={derivedSrcSet(pick.imageUrl)}
                          sizes="104px"
                          data-original-src={pick.imageUrl}
                          alt=""
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          style={pick.imageFocus ? { objectPosition: pick.imageFocus } : undefined}
                          onError={recoverOriginalImage}
                        />
                        <span>{pick.title}</span>
                      </a>
                    ))}
                  </aside>
                  {part}
                </Fragment>
              );
            })}
          </div>

          {/* Автор / теги / share / support раньше жили каждый на своей
              толщине рамки и своей прозрачности (0.2 / 0.1 / 0.14 - три
              разных серых) - выглядело как три отдельных виджета, а не один
              блок-подвал статьи. Единый вес: border-t-2 на разделителях,
              border-[1.5px] на пилюлях, тексты на ступень темнее и жирнее -
              подвал читается одним куском, а не остатком после статьи. */}
          <footer className="apollo-article-foot mt-10 sm:mt-16 pt-8 sm:pt-12 border-t-2 border-[rgb(var(--c-accent-rgb)_/_0.14)]">
            {leadCards.length > 0 && (
              <div className="mb-4 sm:mb-5 flex flex-col gap-4 sm:gap-5">
                {leadCards.map((person) => <CreditCard key={person.id} person={person} currentLang={currentLang} />)}
              </div>
            )}
            <div className="apollo-credit flex items-start gap-5 sm:gap-7 rounded-2xl bg-[rgb(var(--c-accent-rgb)_/_0.035)] p-5 sm:p-7">
              <CreditAvatar name={authorName} photoUrl={authorPhoto} isLogo={isMatchingProfile && resolvedAuthor?.photoIsLogo === true} />
              <div>
                <p className="font-serif text-xl sm:text-2xl font-semibold mb-1">{footerAuthorName}</p>
                {authorRole && (
                  <p className="font-mono text-xs font-bold uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.7)] mb-3">{authorRole}</p>
                )}
                {resolvedAuthor?.bio && (
                  <p className="font-serif text-[15px] text-[rgb(var(--c-accent-rgb)_/_0.85)] leading-relaxed mb-3 max-w-xl">{resolvedAuthor.bio}</p>
                )}
                {(resolvedAuthor?.website || resolvedAuthor?.instagram) && (
                  <div className="flex items-center gap-4 mb-3">
                    {resolvedAuthor.website && (
                      <a
                        href={resolvedAuthor.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--c-accent)] hover:text-[var(--c-gold)] underline underline-offset-4 transition-colors py-3.5 -my-3.5 inline-block"
                      >
                        {authorLinkLabel(resolvedAuthor.website, 'Website')}
                      </a>
                    )}
                    {resolvedAuthor.instagram && (
                      <a
                        href={`https://instagram.com/${resolvedAuthor.instagram.replace(/^@/, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--c-accent)] hover:text-[var(--c-gold)] underline underline-offset-4 transition-colors py-3.5 -my-3.5 inline-block"
                      >
                        {resolvedAuthor.instagram}
                      </a>
                    )}
                  </div>
                )}
                <p className="apollo-credit-date font-mono text-xs font-semibold text-[rgb(var(--c-accent-rgb)_/_0.55)]">{article.date}</p>
              </div>
            </div>
            {coAuthorCards.length > 0 && (
              <div className="mt-4 sm:mt-5">
                <p className="apollo-credit-label font-mono text-[10px] font-bold uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.55)] mb-2.5">{contributorLabel(currentLang, true)}</p>
                <div className="flex flex-col gap-4 sm:gap-5">
                  {coAuthorCards.map((person) => <CreditCard key={person.id} person={person} currentLang={currentLang} />)}
                </div>
              </div>
            )}
            {separateContributor && (
              <div className="mt-4 sm:mt-5">
                <p className="apollo-credit-label font-mono text-[10px] font-bold uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.55)] mb-2.5">{contributorLabel(currentLang)}</p>
                <CreditCard person={separateContributor} currentLang={currentLang} />
              </div>
            )}
            {article.tags && (
              <div className="apollo-tags flex flex-wrap gap-2.5 mt-8">
                {article.tags.map((tag: string, i: number) => {
                  const tagClass = "px-3.5 py-1.5 rounded-full border-[1.5px] border-[rgb(var(--c-accent-rgb)_/_0.24)] bg-[rgb(var(--c-accent-rgb)_/_0.03)] font-mono text-xs font-bold uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.75)] hover:border-[var(--c-accent)] hover:bg-[rgb(var(--c-accent-rgb)_/_0.06)] hover:text-[var(--c-accent)] transition-colors cursor-pointer";
                  /* A tag with a topic page is a real link: search engines follow it to /topic/<slug>/,
                     which gathers every article on the subject. Other tags still open the site search. */
                  const href = tagHref?.(tag);
                  return href ? (
                    <a
                      key={i}
                      href={href}
                      onClick={(event) => {
                        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                        event.preventDefault();
                        onTagClick(tag);
                      }}
                      className={tagClass}
                    >
                      {tag}
                    </a>
                  ) : (
                    <button type="button" key={i} onClick={() => onTagClick(tag)} className={tagClass}>
                      {tag}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Блок поддержки стоит перед кнопкой Share, не после: человек
                ещё не ушёл делиться в другое приложение, он всё ещё здесь,
                на странице. Своя рамка и подложка теперь у самого компонента
                (это цельный баннер, не голый div под общим разделителем),
                поэтому здесь только отступ, без border-t/pt дублем поверх
                уже готовой карточки. */}
            {!article.hideSupport && <SupportJournal lang={currentLang} className="mt-10 apollo-support" />}

            <div className="apollo-share mt-8 flex justify-center">
              <button
                type="button"
                onClick={handleShare}
                className="flex items-center gap-3 px-7 py-3.5 border-[1.5px] border-[rgb(var(--c-accent-rgb)_/_0.24)] rounded-full font-mono text-xs font-bold uppercase tracking-widest text-[var(--c-accent)] hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] transition-colors"
              >
                {copied ? <Check size={16} /> : <Share2 size={16} />}
                {copied ? t('share.copied') : t('share')}
              </button>
            </div>
          </footer>

          <ReadAlso articles={related} onArticleClick={onArticleClick} t={t} />
          <OtherEdition pieces={across} now={now} />
        </article>
      </div>
    </motion.div>
  );
}

function ReadAlso({ articles, onArticleClick, t }: { articles: Article[]; onArticleClick: (article: Article) => void; t: (key: string) => string }) {
  if (!articles.length) return null;
  return (
    <section className="apollo-related mt-12 sm:mt-20 pt-10 sm:pt-14 border-t border-[rgb(var(--c-accent-rgb)_/_0.24)]">
      <h2 className="font-mono text-xs uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.5)] mb-8">
        {t('article.related')}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
        {articles.map((rel) => (
          <a
            key={rel.id}
            href={`/article/${getSlugForArticle(rel)}/`}
            onClick={(event) => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              onArticleClick(rel);
            }}
            className="text-left group"
          >
            <div className="aspect-[4/3] overflow-hidden bg-[#E8DED5] mb-4">
              <img
                src={resolveMediaSource(rel.imageUrl || rel.imageSeed, 600, 450)}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                style={rel.imageFocus ? { objectPosition: rel.imageFocus } : undefined}
              />
            </div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--c-gold)] mb-2">{rel.category}</p>
            <h3 className="font-display text-lg sm:text-xl leading-snug text-[var(--c-accent)] group-hover:opacity-70 transition-opacity">{rel.title}</h3>
          </a>
        ))}
      </div>
    </section>
  );
}

function OnViewNow({ links }: { links: OnView[] }) {
  if (!links.length) return null;
  return (
    <p className="mt-10 flex flex-wrap gap-3">
      {links.map((link) => (
        <a key={link.u} href={link.u} className="apollo-btn apollo-btn--line inline-flex items-center min-h-11 px-5 border border-[var(--c-accent)] text-[var(--c-accent)]">{link.t}</a>
      ))}
    </p>
  );
}

/* Pieces of the other edition under a piece: the journal shows Daily's, Daily the journal's. */
function OtherEdition({ pieces, now = [] }: { pieces: Neighbour[]; now?: OnView[] }) {
  if (!pieces.length) return null;
  return (
    <section className="apollo-related apollo-across mt-12 sm:mt-16 pt-10 sm:pt-14 border-t border-[rgb(var(--c-accent-rgb)_/_0.24)]">
      <h2 className="font-mono text-xs uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.5)] mb-8">
        From {isDailySite() ? 'EPRIS Journal' : 'Daily'}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
        {pieces.map((piece) => (
          <a key={piece.u} href={piece.u} className="text-left group">
            <div className="aspect-[4/3] overflow-hidden bg-[#E8DED5] mb-4">
              <img
                src={piece.i}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                style={piece.f ? { objectPosition: piece.f } : undefined}
              />
            </div>
            {piece.c && <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--c-gold)] mb-2">{piece.c}</p>}
            <h3 className="font-display text-lg sm:text-xl leading-snug text-[var(--c-accent)] group-hover:opacity-70 transition-opacity">{piece.t}</h3>
          </a>
        ))}
      </div>
      <OnViewNow links={now} />
    </section>
  );
}

function ArticlePreviewDialog({ article, onClose, onReadFull, onImageClick, t }: { article: Article; onClose: () => void; onReadFull: () => void; onImageClick: (src: string, alt: string) => void; t: (key: string) => string }) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-preview-title"
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: .985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: .985 }}
        transition={{ duration: .24, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex max-h-[min(90dvh,48rem)] w-full max-w-3xl flex-col overflow-hidden bg-[var(--c-bg)] text-[var(--c-accent)] shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t('articles.closePreview')}
          className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[rgb(var(--c-accent-rgb)_/_0.24)] bg-[rgb(var(--c-bg-rgb)_/_0.84)] text-[var(--c-accent)] backdrop-blur-sm transition hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--c-accent)]"
        >
          <X size={18} />
        </button>
        {/* Картинка и текст растут произвольно (заголовок в три строки,
            вводка на полдесятка предложений), а кнопка «Читать полностью» -
            единственное, ради чего открыли окно. Раньше она была последней
            строкой в общей прокрутке и на длинной вводке уезжала за нижний
            край без намёка на скролл - см. скриншот. Теперь прокручивается
            только эта область, а кнопка стоит отдельной панелью снизу и видна
            всегда, независимо от длины текста над ней. */}
        <div className="flex-1 overflow-y-auto">
          <button
            type="button"
            onClick={() => onImageClick(resolveMediaSource(article.imageUrl || article.imageSeed, 2000, 1143), article.title)}
            className="group block w-full cursor-zoom-in text-left"
            aria-label={`${t('homepage.openImage')}: ${article.title}`}
          >
            <div className="aspect-[16/8] overflow-hidden bg-[#E8DED5]">
              <img src={resolveMediaSource(article.imageUrl || article.imageSeed, 1200, 600)} alt={article.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]" style={article.imageFocus ? { objectPosition: article.imageFocus } : undefined} referrerPolicy="no-referrer" />
            </div>
          </button>
          <div className="px-6 pb-8 pt-7 sm:px-10 sm:pb-8 sm:pt-8">
            <div className="mb-4 flex flex-wrap items-center gap-3 font-mono text-[9px] uppercase tracking-[0.18em] text-[rgb(var(--c-accent-rgb)_/_0.55)]">
              {article.category && <span>{article.category}</span>}
              {article.date && <><span className="h-1 w-1 rounded-full bg-[rgb(var(--c-accent-rgb)_/_0.35)]" /><span>{article.date}</span></>}
            </div>
            <h2 id="article-preview-title" className="max-w-2xl font-crimson text-3xl leading-tight sm:text-5xl">{article.title}</h2>
            <p className="mt-5 max-w-2xl font-serif text-base leading-relaxed text-[rgb(var(--c-accent-rgb)_/_0.76)] sm:text-lg">{article.excerpt}</p>
          </div>
        </div>
        <div className="flex shrink-0 justify-center border-t border-[rgb(var(--c-accent-rgb)_/_0.14)] bg-[var(--c-bg)] px-6 py-5 sm:px-10">
          <button
            type="button"
            onClick={onReadFull}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--c-accent)] px-6 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] transition hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--c-accent)]"
          >
            {t('articles.readFull')} <ArrowUpRight size={15} />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ОДНА КАРТОЧКА НА ВСЕ СПИСКИ ЖУРНАЛА.

   Статьи и обзоры были двумя независимыми вёрстками одного и того же –
   «обложка, рубрика, заголовок, вводка, автор, кнопка». Поэтому они и разошлись:
   статьи читались как журнал (ряд карточек в одну колонку, квадратная обложка
   слева), а обзоры – как каталог (плитка 2-в-ряд, широкий баннер сверху,
   строка фильтров). Одна и та же страница выглядела как два разных издания.

   Теперь композицию задаёт это место, и разойтись снова они не могут. Всё, что
   отличает обзор от статьи, приходит данными: `kicker` – то, О ЧЁМ обзор
   (адрес ресторана, автор книги), которого у статьи нет, а `verdict` – приговор,
   главная строка обзора: она набирается курсивом с золотой линейкой, потому что
   это голос критика, а не пересказ. */
type EditorialCardData = {
  key: string;
  eyebrow?: string;
  kicker?: string;
  title: string;
  standfirst?: string;
  verdict?: string;
  byline?: string;
  imageSrc?: string;
  imageFocus?: string;
};

/* The whole card is a link: search engines go from the list to every piece, and it opens in a new tab like any link. */
function EditorialListCard({
  card,
  href,
  onOpen,
  ctaLabel,
  ariaLabel,
  showDescription = true,
  showByline = true,
  showCta = true,
}: {
  card: EditorialCardData;
  href: string;
  onOpen: () => void;
  ctaLabel: string;
  ariaLabel: string;
  showDescription?: boolean;
  showByline?: boolean;
  showCta?: boolean;
}) {
  /* На телефоне рамка широкой обложки берёт пропорции самого снимка: в квадрате
     он растягивался до 1,6 раза, выглядел недогруженным и терял края. Квадрат
     остаётся для вертикальных снимков, до загрузки и на экранах от sm. */
  const [measured, setMeasured] = useState<{ src?: string; ratio: number } | null>(null);
  const natural = measured?.src === card.imageSrc ? measured?.ratio : ratioOf(card.imageSrc);
  const phoneRatio = natural && natural > 1 ? Math.min(natural, 2.4) : 1;

  return (
    <motion.a
      href={href}
      className="apollo-card w-full bg-transparent p-0 text-left group cursor-pointer grid grid-cols-1 sm:grid-cols-[45%_1fr] items-stretch overflow-hidden"
      onClick={apolloOpen(card, () => onOpen())}
      aria-label={ariaLabel}
      whileHover={{ x: 4 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Card-specific cover, headline and standfirst when the editor set
          them, the entry's own otherwise (see the preview* fields in
          data.ts). objectPosition carries the focal point: the frame is
          square and covers rarely are, so a centre crop is what cuts the
          top off a portrait. w-full + self-start: Safari (WebKit) otherwise
          stretches the frame to the row's height and derives its width from
          that through aspect-ratio – on phones the cover came out about 60%
          wide with a blank strip to its right. */}
      <div
        className="aspect-[var(--cover-ratio)] sm:aspect-square w-full self-start sm:self-auto overflow-hidden bg-[#E8DED5]"
        style={{ '--cover-ratio': phoneRatio } as React.CSSProperties}
      >
        <motion.img
          src={card.imageSrc}
          srcSet={derivedSrcSet(card.imageSrc)}
          sizes="(min-width: 1024px) 50vw, (min-width: 640px) 50vw, 100vw"
          data-original-src={card.imageSrc}
          onError={recoverOriginalImage}
          onLoad={(event) => {
            const { naturalWidth, naturalHeight } = event.currentTarget;
            if (!naturalWidth || !naturalHeight) return;
            rememberRatio(card.imageSrc, event.currentTarget);
            setMeasured({ src: card.imageSrc, ratio: naturalWidth / naturalHeight });
          }}
          alt={card.title}
          className="w-full h-full object-cover grayscale"
          style={card.imageFocus ? { objectPosition: card.imageFocus } : undefined}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="flex flex-col px-0 pt-5 pb-2 sm:p-6">
        {card.eyebrow && (
          <span className="apollo-eyebrow font-mono text-[10px] text-[rgb(var(--c-accent-rgb)_/_0.55)] uppercase tracking-widest mb-1">
            {card.eyebrow}
          </span>
        )}
        <h3 className="font-crimson text-lg sm:text-xl text-[var(--c-accent)] mb-2 group-hover:text-[var(--c-gold)] transition-colors duration-300">
          {card.title}
        </h3>
        {card.kicker && (
          <p className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.55)] -mt-1 mb-3">
            {card.kicker}
          </p>
        )}
        {showDescription && card.verdict && (
          <p className="font-serif text-[15px] leading-[1.45] text-[rgb(var(--c-accent-rgb)_/_0.9)] mb-3">
            {card.verdict}
          </p>
        )}
        {showDescription && card.standfirst && (
          <p className="font-serif text-sm text-[rgb(var(--c-accent-rgb)_/_0.75)] leading-relaxed mb-4">
            {card.standfirst}
          </p>
        )}
        {showByline && card.byline && (
          <div className="mt-auto pt-3 font-mono text-[9px] uppercase tracking-[0.16em] text-[rgb(var(--c-accent-rgb)_/_0.58)]">
            {card.byline}
          </div>
        )}
        {showCta && (
          <span className="mt-auto inline-flex items-center gap-2 self-start border border-[var(--c-accent)] rounded-full px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--c-accent)] group-hover:bg-[var(--c-accent)] group-hover:text-[var(--c-bg)] transition-colors">
            {ctaLabel} <ArrowUpRight size={14} />
          </span>
        )}
      </div>
    </motion.a>
  );
}

/* Обёртка списка – та же мера набора и те же интервалы для любого раздела.
   max-w-4xl тут не украшение: карточка «обложка + текст» рассчитана на эту
   ширину, и на всю ширину экрана она разъезжается в баннер. */
function EditorialList({ children, columns = 1 }: { children: React.ReactNode; columns?: 1 | 2 | 3 }) {
  const listClass = columns === 3
    ? 'grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3'
    : columns === 2
      ? 'grid grid-cols-1 gap-8 md:grid-cols-2'
      : 'space-y-10 sm:space-y-14';
  // Same fix as Reveal (see its comment): whileInView + viewport:{once:true}
  // depends on IntersectionObserver firing correctly on first mount, and
  // WebKit can get that wrong while an ancestor still carries the route
  // transition's transform - the article/review cards mount permanently at
  // opacity:0. animate fires on mount regardless, no observer involved.
  return (
    <div>
      <div className="apollo-list max-w-4xl mx-auto pt-8 sm:pt-10">
        <motion.div variants={staggerContainer} initial="hidden" animate="show" className={listClass}>
          {children}
        </motion.div>
      </div>
    </div>
  );
}

/* Главная в духе Apollo Magazine (apollo-magazine.com): полоса из шести материалов под шапкой,
   обложка во весь экран с заголовком капителью поверх снимка, «мозаика» (крупная карточка и две
   узкие со сдвигом, затем зеркально), полоса обзоров, ещё мозаика, чёрный блок текущего выпуска.
   Только для основного журнала: у Daily своя лента. */
type ApolloSlot = { size: 'large' | 'medium'; ratio: string };
const APOLLO_MOSAIC_A: ApolloSlot[] = [{ size: 'large', ratio: '4 / 3' }, { size: 'medium', ratio: '4 / 3' }, { size: 'medium', ratio: '3 / 4' }];
const APOLLO_MOSAIC_B: ApolloSlot[] = [{ size: 'medium', ratio: '2 / 3' }, { size: 'medium', ratio: '4 / 3' }, { size: 'large', ratio: '3 / 4' }];

/* Nearly every piece is Art, so the word says nothing over a card; Interview, Design and the rest stay. */
const cardRubric = (category?: string) => (/^\s*art\s*$/i.test(category || '') ? '' : category || '');

function apolloOpen<T>(item: T, onOpen: (item: T) => void) {
  return (event: React.MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onOpen(item);
  };
}

function ApolloCard({ article, slot, onOpen }: { article: Article; slot: ApolloSlot; onOpen: (article: Article) => void }) {
  const src = resolveMediaSource(article.previewImageUrl || article.imageUrl || article.imageSeed, slot.size === 'large' ? 1200 : 700, slot.size === 'large' ? 900 : 700);
  const stand = article.previewHideExcerpt ? '' : (article.previewExcerpt || article.excerpt || '');
  return (
    <article className={`apollo-m apollo-m--${slot.size}`}>
      <a href={`/article/${getSlugForArticle(article)}/`} onClick={apolloOpen(article, onOpen)}>
        {cardRubric(article.category) && <span className="apollo-label">{cardRubric(article.category)}</span>}
        <span className="apollo-m-img" style={{ aspectRatio: slot.ratio }}>
          <img src={src} srcSet={derivedSrcSet(src)} sizes={slot.size === 'large' ? '(min-width: 1024px) 40vw, 100vw' : '(min-width: 1024px) 24vw, 100vw'} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={recoverOriginalImage} style={article.previewFocus || article.imageFocus ? { objectPosition: article.previewFocus || article.imageFocus } : undefined} />
        </span>
        <h3>{article.previewTitle || article.title}</h3>
        {slot.size === 'large' && stand && <p className="apollo-stand">{stand}</p>}
        <span className="apollo-meta">
          {!article.previewHideAuthor && <span className="apollo-author">{displayArticleAuthor(article)}</span>}
          {article.date && <span className="apollo-date">{article.date}</span>}
        </span>
      </a>
    </article>
  );
}

function ApolloMosaic({ articles, variant, onOpen }: { articles: Article[]; variant: 'a' | 'b'; onOpen: (article: Article) => void }) {
  if (!articles.length) return null;
  const slots = variant === 'a' ? APOLLO_MOSAIC_A : APOLLO_MOSAIC_B;
  return (
    <div className={`apollo-mosaic apollo-mosaic--${variant}`}>
      {articles.map((article, i) => <ApolloCard key={article.id} article={article} slot={slots[i]} onOpen={onOpen} />)}
    </div>
  );
}

/* Текущий выпуск: слева обложка, справа заголовок, оглавление ссылками на страницы разделов и две кнопки.
   На телефоне всё в одну колонку, кнопки во всю ширину. */
function ApolloIssueBlock() {
  const issue = currentEdition(getAllIssues());
  return (
    <section className="apollo-issue" aria-labelledby="apollo-issue-title">
      <div className="apollo-issue-inner">
        <a href={issue.url} className="apollo-issue-cover" aria-label={`${issue.name}: leaf through`}>
          <img src={issue.cover} alt={`${issue.name} – EPRIS Journal, ${issue.season}`} width={1400} height={1826} loading="lazy" decoding="async" />
        </a>
        <div className="apollo-issue-text">
          <h2 id="apollo-issue-title" className="apollo-display">Current Issue</h2>
          <p className="apollo-issue-season">{editionKicker(issue)}<span aria-hidden="true"> · </span>{issue.pages} pages</p>
          <ol className="apollo-issue-contents" aria-label="Sections">
            {issue.sections.map((sec) => (
              <li key={sec.num}>
                <a href={`${issue.url}#page=${sec.page}`}>
                  <span className="apollo-issue-num" aria-hidden="true">{sec.num}</span>
                  <span className="apollo-issue-name">{sec.title}</span>
                  <span className="apollo-issue-page"><span className="sr-only">, page </span>{sec.page}</span>
                </a>
              </li>
            ))}
          </ol>
          {issue.lede && <p className="apollo-issue-lede">{issue.lede}</p>}
          <div className="apollo-issue-actions">
            <a href={issue.url} className="apollo-btn apollo-btn--light">Leaf through</a>
            <a href={issue.pdf} download className="apollo-btn apollo-btn--ghost">Download PDF</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function ApolloFront({ articles, reviews, onOpen, onOpenReview, onAllArticles, onAllReviews, t }: {
  articles: Article[]; reviews: Review[]; onOpen: (article: Article) => void; onOpenReview: (review: Review) => void;
  onAllArticles?: () => void; onAllReviews?: () => void; t: (key: string) => string;
}) {
  const list = orderArticles(articles).filter((a) => !a.hideInList);
  if (!list.length) return null;
  // the big picture of the first mosaic is always the Jimmy Delatour interview (id 112); the article due there takes his place
  const pinned = list.findIndex((a) => Number(a.id) === 112);
  if (pinned > 0 && list.length > 7) [list[7], list[pinned]] = [list[pinned], list[7]];
  const lead = list[0];
  const strip = list.slice(1, 7);
  const blocks = [list.slice(7, 10), list.slice(10, 13), list.slice(13, 16), list.slice(16, 19)];
  const leadSrc = resolveMediaSource(lead.imageUrl || lead.previewImageUrl || lead.imageSeed, 2400, 1400);
  const leadStand = lead.previewHideExcerpt ? '' : (lead.previewExcerpt || lead.excerpt || '');
  const leadAuthor = lead.previewHideAuthor ? '' : displayArticleAuthor(lead);
  const reviewHref = (r: Review) => `/review/${getSlugForReview(r)}`;
  return (
    <div className="apollo-front">
      <h2 className="sr-only">{t('homepage.articlesTitle')}</h2>
      {strip.length > 0 && (
        <ul className="apollo-strip" aria-label="Featured">
          {strip.map((a, i) => {
            const src = resolveMediaSource(a.previewImageUrl || a.imageUrl || a.imageSeed, 480, 320);
            return (
              <li key={a.id}>
                <a href={`/article/${getSlugForArticle(a)}/`} onClick={apolloOpen(a, onOpen)}>
                  {cardRubric(a.category) && <span className="apollo-label">{cardRubric(a.category)}</span>}
                  {/* на телефоне в полосе видно полторы карточки: остальные картинки догружаются при прокрутке */}
                  <span className="apollo-strip-img"><img src={src} srcSet={derivedSrcSet(src)} sizes="(min-width: 1024px) 15vw, 60vw" alt="" loading={i < 3 ? 'eager' : 'lazy'} decoding="async" referrerPolicy="no-referrer" onError={recoverOriginalImage} style={a.previewFocus ? { objectPosition: a.previewFocus } : undefined} /></span>
                  <h3>{a.previewTitle || a.title}</h3>
                </a>
              </li>
            );
          })}
        </ul>
      )}

      <article className="apollo-hero">
        <a href={`/article/${getSlugForArticle(lead)}/`} onClick={apolloOpen(lead, onOpen)}>
          <span className="apollo-hero-img">
            <img src={leadSrc} srcSet={derivedSrcSet(leadSrc)} sizes="100vw" alt="" loading="eager" {...{ fetchpriority: 'high' }} decoding="async" referrerPolicy="no-referrer" onError={recoverOriginalImage} style={lead.imageFocus ? { objectPosition: lead.imageFocus } : undefined} />
          </span>
          <span className="apollo-hero-text">
            {cardRubric(lead.category) && <span className="apollo-label apollo-hero-label">{cardRubric(lead.category)}</span>}
            <h3 className="apollo-display">{lead.previewTitle || lead.title}</h3>
            {leadStand && <span className="apollo-hero-stand">{leadStand}</span>}
            {(leadAuthor || lead.date) && (
              <span className="apollo-hero-meta">
                {leadAuthor && <span className="apollo-hero-author">{leadAuthor}</span>}
                {lead.date && <span className="apollo-date">{lead.date}</span>}
              </span>
            )}
          </span>
        </a>
      </article>

      <ApolloMosaic articles={blocks[0]} variant="a" onOpen={onOpen} />
      <ApolloMosaic articles={blocks[1]} variant="b" onOpen={onOpen} />

      {reviews.length > 0 && (
        <section className="apollo-reviews" aria-labelledby="apollo-reviews-title">
          <h2 id="apollo-reviews-title" className="apollo-display">{t('nav.reviews')}</h2>
          <ul>
            {reviews.slice(0, 6).map((r) => {
              const src = resolveMediaSource(r.imageUrl || `review-${r.id}`, 480, 360);
              return (
                <li key={r.id}>
                  <a href={reviewHref(r)} onClick={apolloOpen(r, onOpenReview)}>
                    <span className="apollo-reviews-img"><img src={src} srcSet={derivedSrcSet(src)} sizes="(min-width: 1024px) 15vw, 60vw" alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={recoverOriginalImage} /></span>
                    <span className="apollo-date">{r.category || r.date || ''}</span>
                    <h3>{r.title}</h3>
                  </a>
                </li>
              );
            })}
          </ul>
          {/* «Все обзоры» и «Все материалы» – ссылки, а не кнопки: их можно открыть в новой вкладке */}
          {onAllReviews && <div className="apollo-more"><a href="/reviews" className="apollo-btn apollo-btn--line" onClick={apolloOpen(null, onAllReviews)}>{t('homepage.allReviews')}</a></div>}
        </section>
      )}

      {blocks[2].length > 0 && <h2 className="sr-only">More articles</h2>}
      <ApolloMosaic articles={blocks[2]} variant="a" onOpen={onOpen} />
      <ApolloMosaic articles={blocks[3]} variant="b" onOpen={onOpen} />

      {onAllArticles && <div className="apollo-more"><a href="/articles" className="apollo-btn apollo-btn--dark" onClick={apolloOpen(null, onAllArticles)}>{t('homepage.discoverAll')}</a></div>}

      <ApolloIssueBlock />
    </div>
  );
}

/* Шапка страницы под строкой меню: на главной – крупное название журнала, в разделах – название раздела.
   Пока крупное название видно, маленькое в строке меню спрятано (html[data-mast="in"]). */
function ApolloMasthead({ home, title, brandName, onHome, covered = false }: { home: boolean; title?: string; brandName: string; onHome: () => void; covered?: boolean }) {
  // Under an open article the list stays in the page: the only first-level heading then is the article's own.
  const Mark = covered ? 'div' : 'h1';
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    if (!home || !ref.current || typeof IntersectionObserver === 'undefined') { delete root.dataset.mast; delete root.dataset.mastAnim; return; }
    // первое положение ставится сразу, без анимации; плавный выезд названия – только при прокрутке потом
    let timer = 0;
    const io = new IntersectionObserver(([entry]) => {
      root.dataset.mast = entry.isIntersecting ? 'in' : 'out';
      if (!timer) timer = window.setTimeout(() => { root.dataset.mastAnim = ''; }, 80);
    }, { rootMargin: '-72px 0px 0px 0px' });
    io.observe(ref.current);
    return () => { io.disconnect(); window.clearTimeout(timer); delete root.dataset.mast; delete root.dataset.mastAnim; };
  }, [home]);
  return (
    <div className="apollo-mast" ref={ref}>
      {home
        ? <Mark className="apollo-mast-mark"><a href="/" onClick={(event) => { event.preventDefault(); onHome(); }} aria-label={`${brandName} – home`}><DailyMark className="apollo-mast-flower" />{brandName}</a></Mark>
        : <Mark className="apollo-mast-title apollo-display">{title}</Mark>}
    </div>
  );
}

function ArticlesSection({
  articles,
  onArticleClick,
  onArticlePreview,
  t,
  showDescription = true,
  showPreview = true,
  showReadAll = true,
  columns = 1,
}: {
  articles: Article[];
  onArticleClick: (article: Article) => void;
  onArticlePreview?: (article: Article) => void;
  t: (key: string) => string;
  showDescription?: boolean;
  showPreview?: boolean;
  showReadAll?: boolean;
  columns?: 1 | 2 | 3;
}) {
  const filteredArticles = orderArticles(articles).filter((article) => !article.hideInList);
  const openArticle = showPreview ? (onArticlePreview || onArticleClick) : onArticleClick;

  return (
    <EditorialList columns={columns}>
      {filteredArticles.map((article) => (
        <motion.div key={article.id} variants={staggerItem}>
          <EditorialListCard
            card={{
              key: String(article.id),
              eyebrow: isApolloLook() ? cardRubric(article.category) : article.category,
              title: article.previewTitle || article.title,
              standfirst: article.previewHideExcerpt ? undefined : (article.previewExcerpt || article.excerpt),
              byline: article.previewHideAuthor ? undefined : `${t('articles.by')} ${displayArticleAuthor(article)}`,
              imageSrc: resolveMediaSource(article.previewImageUrl || article.imageUrl || article.imageSeed, 480, 480),
              imageFocus: article.previewFocus || (article.previewImageUrl ? undefined : article.imageFocus),
            }}
            href={`/article/${getSlugForArticle(article)}/`}
            onOpen={() => openArticle(article)}
            ctaLabel={showPreview ? t('articles.readPreview') : t('articles.readFull')}
            ariaLabel={`${t('articles.readPreview')}: ${article.title}`}
            showDescription={showDescription}
            showCta={showReadAll}
          />
        </motion.div>
      ))}
    </EditorialList>
  );
}

function ProsCons({ pros, cons, t }: { pros?: string[]; cons?: string[]; t: (key: string) => string }) {
  if ((!pros || !pros.length) && (!cons || !cons.length)) return null;
  return (
    <div className="apollo-pc mt-12 grid gap-8 border-t border-[rgb(var(--c-accent-rgb)_/_0.14)] pt-8 sm:grid-cols-2 sm:gap-12">
      {pros && pros.length > 0 && (
        <div>
          <p className="apollo-pc-label font-mono text-[10px] uppercase tracking-[.22em] text-[rgb(var(--c-accent-rgb)_/_0.5)]">{t('reviews.pros')}</p>
          <ul className="mt-4 space-y-3">
            {pros.map((p, i) => (
              <li key={i} className="font-serif text-[15px] leading-[1.5] text-[rgb(var(--c-accent-rgb)_/_0.85)]">{p}</li>
            ))}
          </ul>
        </div>
      )}
      {cons && cons.length > 0 && (
        <div className="sm:border-l sm:border-[rgb(var(--c-accent-rgb)_/_0.14)] sm:pl-12">
          <p className="apollo-pc-label font-mono text-[10px] uppercase tracking-[.22em] text-[rgb(var(--c-accent-rgb)_/_0.5)]">{t('reviews.cons')}</p>
          <ul className="mt-4 space-y-3">
            {cons.map((c, i) => (
              <li key={i} className="font-serif text-[15px] leading-[1.5] text-[rgb(var(--c-accent-rgb)_/_0.85)]">{c}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// The review editor's "Structure" button appends a skeleton of section headers
// with prompt text underneath ("FIRST IMPRESSION" / "What stays with you after
// the first encounter?"). It is a writing aid, not content: on Le Dauphine it
// was pressed twice and never filled in, so readers got eight lines of editor
// instructions. A prompt still verbatim means that section was never written –
// drop the header with it. Once an editor replaces the prompt, both stay.
const REVIEW_SCAFFOLD_PROMPTS: Record<string, string> = {
  'FIRST IMPRESSION': 'What stays with you after the first encounter?',
  'DETAILS THAT MATTER': 'Describe the material, rhythm, service or object in concrete terms.',
  'IN CONTEXT': 'Place the subject in its cultural or local context.',
  'WHO IT IS FOR': 'A concise editorial recommendation.',
};

const norm = (value: unknown) => typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';

function stripUnfilledScaffold(blocks: ContentBlock[]): ContentBlock[] {
  const skip = new Set<number>();
  blocks.forEach((block, i) => {
    if (block.type !== 'header') return;
    const prompt = REVIEW_SCAFFOLD_PROMPTS[norm(block.content).toUpperCase()];
    if (!prompt) return;
    const next = blocks[i + 1];
    // A scaffold header on its own (nothing after it, or another header) is
    // just as unwritten as one still carrying its prompt.
    if (!next || next.type === 'header') { skip.add(i); return; }
    // The editor now inserts the skeleton with empty text instead of a prompt.
    if (next.type === 'text' && ['', prompt.toLowerCase()].includes(norm(next.content).toLowerCase())) {
      skip.add(i);
      skip.add(i + 1);
    }
  });
  return skip.size ? blocks.filter((_, i) => !skip.has(i)) : blocks;
}

const reviewBlocks = (content: Review['content']): ContentBlock[] =>
  Array.isArray(content) ? stripUnfilledScaffold(content) : [];

const reviewPlainText = (content: Review['content']) => typeof content === 'string'
  ? content
  : reviewBlocks(content).map(block => typeof block.content === 'string' ? block.content : block.type === 'checklist' && !Array.isArray(block.content) && 'items' in block.content ? block.content.items.join(' ') : '').filter(Boolean).join(' ');

/* A `link` block with a logo is a card for the studio, museum or brand the
   text is about. Nothing on it is language-bound except name, description and
   the facts line, which come from the block (translated like captions). */
function LinkCard({ block }: { block: ContentBlock }) {
  const name = typeof block.content === 'string' ? block.content : '';
  let host = '';
  try { host = new URL(block.url || '').hostname.replace(/^www\./, ''); } catch { /* not a URL */ }
  // Портрет гостя – кругом, как его аватарка; логотип или снимок мастерской остаётся как есть.
  const isPortrait = getAuthors().some((author) => author.photoUrl === block.src && author.photoIsLogo !== true);
  return (
    <div className="my-10 w-full sm:my-14">
    <a
      href={block.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex w-full flex-col border border-[rgb(var(--c-accent-rgb)_/_0.2)] transition-colors hover:border-[var(--c-accent)] sm:flex-row"
    >
      <div className="flex shrink-0 items-center justify-center bg-[rgb(var(--c-accent-rgb)_/_0.04)] px-8 py-7 sm:w-56 sm:py-8">
        <img src={block.src} alt={name} loading="lazy" className={isPortrait ? 'h-24 w-24 rounded-full object-cover sm:h-28 sm:w-28' : 'h-24 w-auto max-w-full object-contain sm:h-28'} />
      </div>
      <div className="flex flex-1 flex-col justify-center gap-2 p-5 sm:p-7">
        {block.credit && <p className="font-mono text-[10px] uppercase tracking-[.22em] text-[rgb(var(--c-accent-rgb)_/_0.55)]">{block.credit}</p>}
        <h3 className="font-display text-2xl leading-tight sm:text-3xl">{name}</h3>
        {block.caption && <p className="font-serif text-base leading-relaxed text-[rgb(var(--c-accent-rgb)_/_0.78)] sm:text-lg">{block.caption}</p>}
        {host && (
          <span className="mt-1 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--c-accent)] group-hover:text-[var(--c-gold)]">
            {host} <ArrowUpRight size={14} />
          </span>
        )}
      </div>
    </a>
    </div>
  );
}

function ReviewBody({ content, t }: { content: Review['content']; t: (key: string) => string }) {
  if (typeof content === 'string') return <p className="font-serif text-base sm:text-lg md:text-xl leading-relaxed text-[rgb(var(--c-accent-rgb)_/_0.78)] whitespace-pre-line">{content}</p>;
  return <div className="space-y-7 sm:space-y-10">{reviewBlocks(content).map((block, index) => {
    const text = typeof block.content === 'string' ? block.content : '';
    if (block.type === 'header' && text) return <h2 key={index} className="font-display text-2xl sm:text-3xl md:text-4xl leading-tight">{text}</h2>;
    if (block.type === 'quote' && text) return <blockquote key={index} className="my-10 font-serif text-[22px] leading-[1.35] sm:text-[30px] sm:leading-[1.3]">{text}</blockquote>;
    if (block.type === 'note' && text) return <aside key={index} className="border-y border-[rgb(var(--c-accent-rgb)_/_.18)] py-5 font-courier text-xl">{text}</aside>;
    if (block.type === 'image' && text) return <figure key={index} className="space-y-2"><img src={text} alt={block.alt || block.caption || ''} className="w-full object-cover" />{block.caption && <figcaption className="font-mono text-[10px] uppercase tracking-widest opacity-60">{block.caption}</figcaption>}</figure>;
    if (block.type === 'gallery' && Array.isArray(block.content)) return <figure key={index} className="grid grid-cols-2 gap-2">{block.content.map((src, i) => <img key={i} src={src} alt={block.alts?.[i] || ''} className="aspect-square w-full object-cover" />)}</figure>;
    /* Обзор показывает видео и гифки тем же блоком, что и статья. Раньше сюда
       подставлялся <iframe src={файл}>: ссылка на YouTube ещё как-то жила, а
       загруженный из панели mp4 или бывшая гифка не показывались вовсе –
       браузер не проигрывает видеофайл внутри iframe. */
    if (block.type === 'video' && text) return <VideoBlock key={index} content={text} videoWebm={block.videoWebm} caption={block.caption} poster={block.poster} credit={block.credit} sourceUrl={block.sourceUrl} loop={block.loop} muted={block.muted} t={t} />;
    if (block.type === 'link' && text && block.src) return <LinkCard key={index} block={block} />;
    if (block.type === 'link' && text) return <a key={index} href={block.url || text} target="_blank" rel="noopener noreferrer" className="inline-flex border-b border-[var(--c-accent)] pb-1 font-mono text-xs uppercase tracking-widest">{text}<ArrowUpRight size={14} className="ml-2" /></a>;
    if (block.type === 'checklist' && typeof block.content === 'object' && !Array.isArray(block.content) && 'items' in block.content) return <ul key={index} className="space-y-2 font-serif text-base sm:text-lg">{block.content.items.map((item, i) => <li key={i} className="flex gap-3"><Check size={16} className="mt-1 shrink-0 text-[var(--c-gold)]" />{item}</li>)}</ul>;
    return text ? <p key={index} className="font-serif text-base sm:text-lg md:text-xl leading-relaxed text-[rgb(var(--c-accent-rgb)_/_0.78)] whitespace-pre-line">{text}</p> : null;
  })}</div>;
}

function ReviewView({ review, related, onArticleClick, t, onClose, currentLang, setCurrentLang, languages }: { review: Review; related: Article[]; onArticleClick: (article: Article) => void; t: (key: string) => string; onClose: () => void; currentLang: string; setCurrentLang: (lang: string) => void; languages: string[] }) {
  const [isReviewLangOpen, setIsReviewLangOpen] = useState(false);
  // Same rule as ArticleView: only offer languages this review actually has a
  // translation for, so switching never silently falls back to the base text.
  const availableLanguages = useMemo(() => {
    const translated = new Set(getAvailableLanguagesForEntity('reviews', review.id));
    return languages.filter((lang) => translated.has(lang));
  }, [languages, review.id]);
  const resolvedAuthor = resolveAuthor(review);
  const authorName = review.author?.trim() || resolvedAuthor?.name?.trim() || 'EPRIS Journal';
  const explicitAuthor = review.author?.trim() || '';
  const hasEditorialFallback = !explicitAuthor || /^epris\s+journal$/i.test(explicitAuthor);
  const isMatchingProfile = Boolean(
    resolvedAuthor
      && (hasEditorialFallback || bylineMentionsAuthor(authorName, resolvedAuthor.name))
  );
  const authorProfile = isMatchingProfile ? resolvedAuthor : null;
  const authorRole = translateRole(review.role || authorProfile?.role, currentLang);
  const authorPhoto = authorProfile?.photoUrl;
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;
    const title = review.title;
    const text = review.verdict || review.subject || '';

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch {}
    } else {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {}
    }
  };

  useLockedPageScroll();

  return <motion.article initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="apollo-review fixed inset-0 z-[90] overflow-y-auto bg-[var(--c-bg)]">
    {/* Same fixed back/lang bar as ArticleView, so the reviews section stops
        reading as a different site under the same header. */}
    <div className="apollo-article-bar fixed top-4 left-4 right-4 sm:top-8 sm:left-8 sm:right-8 md:left-16 md:right-16 z-50 flex items-center justify-between">
      {isApolloLook() && <a href="/" className="apollo-article-mark" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); onClose(); }}><DailyMark className="apollo-article-flower" />{isDailySite() ? 'daily' : 'EPRIS'}</a>}
      <button
        type="button"
        onClick={onClose}
        className="touch-manipulation flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--c-accent)] hover:opacity-60 transition-opacity bg-[rgb(var(--c-bg-rgb)_/_0.8)] backdrop-blur-sm px-3 py-2 sm:px-4 rounded-full border border-[rgb(var(--c-accent-rgb)_/_0.14)]"
      >
        <ArrowLeft size={16} /> {t('nav.reviews')}
      </button>
      {availableLanguages.length > 1 && (
        <div className="relative" style={ENGLISH_ONLY ? { display: 'none' } : undefined}>
          <button
            type="button"
            onClick={() => setIsReviewLangOpen(!isReviewLangOpen)}
            aria-label="Select language"
            className="min-h-11 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--c-accent)] bg-[rgb(var(--c-bg-rgb)_/_0.8)] backdrop-blur-sm px-3 sm:px-4 rounded-full border border-[rgb(var(--c-accent-rgb)_/_0.14)] hover:opacity-60 transition-opacity"
          >
            <Globe size={14} />
            {currentLang}
          </button>
          {isReviewLangOpen && (
            <div className="absolute top-full right-0 mt-1 bg-[var(--c-bg)] border border-[rgb(var(--c-accent-rgb)_/_0.24)] rounded-xl shadow-lg overflow-hidden min-w-[170px] max-h-[70dvh] overflow-y-auto z-50">
              {availableLanguages.map(lang => (
                <button
                  type="button"
                  key={lang}
                  onClick={() => { setCurrentLang(lang); setIsReviewLangOpen(false); }}
                  className={`w-full min-h-11 px-4 py-2 text-left font-mono text-xs tracking-wider hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] transition-colors flex items-center justify-between gap-3 ${currentLang === lang ? 'bg-[var(--c-accent)] text-[var(--c-bg)]' : 'text-[var(--c-accent)]'}`}
                >
                  <span>{LANG_LABELS[lang] || lang}</span>
                  <span className="opacity-50">{lang}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
    <div className="apollo-review-wrap mx-auto max-w-5xl px-5 pt-20 pb-6 sm:px-10 sm:pt-28 sm:pb-10">
      {review.imageUrl && <img src={review.imageUrl} alt={review.title} className="apollo-review-hero mb-10 aspect-[16/8] w-full object-cover" />}
      <header className="apollo-review-head mx-auto mb-12 max-w-3xl border-b border-[var(--c-accent)] pb-10">
        <p className="apollo-review-kicker font-mono text-[10px] uppercase tracking-[.2em] text-[var(--c-gold)]">{review.category || 'Review'}</p>
        <h1 className="apollo-review-h1 mt-4 font-display text-3xl sm:text-4xl md:text-7xl leading-tight md:leading-[.94]">{review.title}</h1>
        <p className="apollo-review-subject mt-5 font-mono text-[11px] uppercase tracking-widest opacity-60">{review.subject}</p>
        <div className="mt-6 flex flex-col gap-2">
          {authorName && <p className="font-mono text-[10px] uppercase tracking-[0.16em] leading-relaxed text-[rgb(var(--c-accent-rgb)_/_0.56)]">{authorName.replace(/\s+&\s+/g, ' and ')}</p>}
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[rgb(var(--c-accent-rgb)_/_0.56)]">
            {review.date && <span>{review.date}</span>}
            {review.date && bylineRole(authorRole, currentLang) && <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[rgb(var(--c-accent-rgb)_/_0.3)]" />}
            {bylineRole(authorRole, currentLang) && <span className="apollo-review-role text-[var(--c-gold)]">{authorRole}</span>}
          </p>
        </div>
        {review.verdict && (
          <div className="mt-10">
            <span aria-hidden="true" className="block h-px w-10 bg-[rgb(var(--c-accent-rgb)_/_0.35)]" />
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[.22em] text-[rgb(var(--c-accent-rgb)_/_0.5)]">{t('reviews.verdict')}</p>
            <p className="mt-3 font-serif text-[26px] leading-[1.32] sm:text-[32px] sm:leading-[1.28]">{review.verdict}</p>
          </div>
        )}
      </header>
      <div className="apollo-review-body mx-auto max-w-3xl">
        <ReviewBody content={review.content} t={t} />
        <ProsCons pros={review.pros} cons={review.cons} t={t} />
        <footer className="apollo-review-foot mt-10 border-t border-[rgb(var(--c-accent-rgb)_/_0.24)] pt-8 sm:mt-16 sm:pt-12">
          <div className="apollo-credit flex items-start gap-4 sm:gap-6">
            <CreditAvatar small name={authorName} photoUrl={authorPhoto} isLogo={authorProfile?.photoIsLogo === true} />
            <div className="min-w-0">
              <p className="mb-1 font-serif text-xl">{authorName}</p>
              {authorRole && <p className="mb-3 font-mono text-xs uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.6)]">{authorRole}</p>}
              {authorProfile?.bio && <p className="mb-3 max-w-xl font-serif text-sm leading-relaxed text-[rgb(var(--c-accent-rgb)_/_0.7)]">{authorProfile.bio}</p>}
              {(authorProfile?.website || authorProfile?.instagram) && (
                <div className="mb-3 flex flex-wrap items-center gap-4">
                  {authorProfile.website && <a href={authorProfile.website} target="_blank" rel="noopener noreferrer" className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.6)] underline underline-offset-4 transition-colors hover:text-[var(--c-gold)]">{authorLinkLabel(authorProfile.website, 'Website')}</a>}
                  {authorProfile.instagram && <a href={`https://instagram.com/${authorProfile.instagram.replace(/^@/, '')}`} target="_blank" rel="noopener noreferrer" className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.6)] underline underline-offset-4 transition-colors hover:text-[var(--c-gold)]">{authorProfile.instagram}</a>}
                </div>
              )}
              {(review.date || review.meta) && <p className="apollo-credit-date font-mono text-xs text-[rgb(var(--c-accent-rgb)_/_0.5)]">{[review.date, review.meta].filter(Boolean).join(' · ')}</p>}
            </div>
          </div>
          <div className="apollo-share mt-8 flex justify-center">
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center gap-3 px-7 py-3.5 border-[1.5px] border-[rgb(var(--c-accent-rgb)_/_0.24)] rounded-full font-mono text-xs font-bold uppercase tracking-widest text-[var(--c-accent)] hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] transition-colors"
            >
              {copied ? <Check size={16} /> : <Share2 size={16} />}
              {copied ? t('share.copied') : t('share')}
            </button>
          </div>
        </footer>
        <ReadAlso articles={related} onArticleClick={onArticleClick} t={t} />
        <SupportJournal lang={currentLang} className="mt-10 sm:mt-16 apollo-support" />
      </div>
    </div>
  </motion.article>;
}

/* ОБЗОРЫ НАБИРАЮТСЯ КАК СТАТЬИ.

   Раздел был устроен принципиально иначе: широкий баннер главного обзора во всю
   полосу, строка фильтров по рубрикам и плитка два-в-ряд с обложками 16:9 и
   заголовками в 3xl. Рядом со статьями – рядом карточек в одну колонку с
   квадратной обложкой – это читалось как другой сайт под той же шапкой.

   Три решения, каждое из них – отказ от чего-то:

   БАННЕРА БОЛЬШЕ НЕТ. Главный обзор просто идёт первым и помечен рубрикой
   «Featured» в надзаголовке. В журнальной полосе первенство и так означает
   «главное», а отдельная широкая плашка была единственным элементом раздела,
   который не встречается больше нигде на сайте.

   ФИЛЬТРА ПО РУБРИКАМ НЕТ. У статей его нет, а обзоров сейчас четыре, и каждая
   кнопка отбирала ровно один. Рубрика осталась надзаголовком карточки.

   ПРИГОВОР ОСТАЛСЯ. Это единственное, что отличает обзор от статьи по существу,
   и он набран так же, как был: курсив с золотой линейкой слева. Композиция общая,
   голос раздела – свой. */
function ReviewsSection({ reviews, t, onReviewClick }: { reviews: Review[]; t: (key: string) => string; onReviewClick: (review: Review) => void }) {
  // Главный обзор – первым в полосе, остальные – от нового к старому: без
  // второго ключа .sort() лишь стабильно сохраняет порядок записей в CMS
  // (обычно порядок создания, то есть старые сверху), а не порядок публикации.
  const ordered = useMemo(
    () => [...reviews].sort((a, b) =>
      Number(Boolean(b.featured)) - Number(Boolean(a.featured))
      || articleTimestamp(b) - articleTimestamp(a)
      || Number(b.id) - Number(a.id)
    ),
    [reviews],
  );

  return (
    <EditorialList>
      {ordered.map((review) => {
        const body = reviewPlainText(review.content);
        return (
          <motion.div key={review.id} variants={staggerItem}>
            <EditorialListCard
              card={{
                key: String(review.id),
                // Рубрика, а у главного обзора – метка «Featured» рядом с ней:
                // баннер её больше не несёт, а сказать это надо.
                eyebrow: [review.featured ? t('reviews.featured') : '', review.category || '']
                  .filter(Boolean).join(' · ') || undefined,
                title: review.title,
                kicker: review.subject,
                verdict: review.verdict,
                // Вводка – начало текста, и только если приговора нет: две
                // цитаты подряд в карточке шириной в половину полосы не читаются.
                standfirst: review.verdict ? undefined : (body.length > 190 ? `${body.slice(0, 190)}…` : body),
                byline: review.author ? `${t('articles.by')} ${review.author}` : undefined,
                /* У обзора обложка необязательна, а карточка без неё – дыра
                   в полосе: сетка «обложка + текст» держится на первом столбце.
                   Поэтому тот же запасной вариант, что и у статьи без своего
                   изображения – устойчивая заглушка по ключу записи. */
                imageSrc: resolveMediaSource(review.imageUrl || `review-${review.id}`, 480, 480),
              }}
              href={`/review/${getSlugForReview(review)}/`}
              onOpen={() => onReviewClick(review)}
              ctaLabel={t('reviews.read')}
              ariaLabel={`${t('reviews.read')}: ${review.title}`}
            />
          </motion.div>
        );
      })}
    </EditorialList>
  );
}

function Sidebar({ t }: { t: (key: string) => string }) {
  const labels = [t('sidebar.lifestyle'), t('sidebar.travel'), t('sidebar.taste'), t('sidebar.design'), t('sidebar.culture'), t('sidebar.lifestyle'), t('sidebar.travel')];
  return (
    <motion.aside
      initial={{ opacity: 0, x: 48 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 32 }}
      transition={{ duration: 0.26, ease: EASE }}
      className="hidden lg:flex w-12 flex-col justify-between items-center py-8 fixed right-0 top-0 h-full bg-[var(--c-bg)] z-40 pt-24"
    >
      <div className="h-full w-full relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-max h-full pt-4">
          <p className="writing-vertical-rl text-[10px] font-mono uppercase tracking-[0.3em] text-[rgb(var(--c-accent-rgb)_/_0.4)] flex gap-8 whitespace-nowrap">
            {labels.map((label, i) => (
              <span key={i}>{i > 0 && <span className="text-[var(--c-gold)] mr-8">•</span>}{label}</span>
            ))}
          </p>
        </div>
      </div>
    </motion.aside>
  );
}

// ── Search ────────────────────────────────────────────────────────────────
// The old search was a single raw substring check across every article's raw
// body text with no word boundaries – "ando" matched "abandoned", a query
// like "design" (a word that turns up in passing in most captions) surfaced
// nearly the entire article list in no particular order, and Gallery and
// Reviews weren't searched at all. Net effect: results looked
// arbitrary, so the feature read as broken even though it "worked".
//
// Tokenize (Unicode-aware, so this holds up across every UI language) and
// score whole-word / prefix matches per field, weighted by how much that
// field says about relevance (title outweighs a stray mention in a content
// block), then rank. Covers Articles, Gallery and Reviews in one
// pass so a search actually finds whatever the reader is looking for.
/* Текст для поиска приходит из живого контента, который редакция меняет без
   участия кода: поле, бывшее строкой, однажды оказывается массивом блоков или
   числом. Раньше такой случай ронял НЕ поиск, а всё приложение целиком –
   `.normalize is not a function` в рендере, белая страница вместо сайта.
   Поэтому вход приводится к строке здесь, а не предполагается строкой. */
function blocksToText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(blocksToText).join(' ');
  if (value && typeof value === 'object') {
    const block = value as { content?: unknown; text?: unknown };
    if (block.content !== undefined) return blocksToText(block.content);
    if (block.text !== undefined) return blocksToText(block.text);
    return Object.values(value as Record<string, unknown>).map(blocksToText).join(' ');
  }
  return '';
}

function normalizeSearchText(text: unknown): string {
  return blocksToText(text)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase()
    .replace(/[\u2018\u2019ʼ]/g, "'");
}

function tokenize(text: string): string[] {
  return normalizeSearchText(text).match(/[\p{L}\p{N}]+/gu) || [];
}

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
      continue;
    }
    edits += 1;
    if (edits > 1) return false;
    if (a.length > b.length) i += 1;
    else if (b.length > a.length) j += 1;
    else {
      i += 1;
      j += 1;
    }
  }
  return edits + Number(i < a.length || j < b.length) <= 1;
}

function tokenMatch(fieldToken: string, queryToken: string): number {
  if (fieldToken === queryToken) return 1;
  if (queryToken.length >= 2 && fieldToken.startsWith(queryToken)) return 0.62;
  if (queryToken.length >= 4 && fieldToken.includes(queryToken)) return 0.34;
  if (queryToken.length >= 5 && editDistanceAtMostOne(fieldToken, queryToken)) return 0.28;
  return 0;
}

/** Score exact, prefix, partial and one-character typo matches within a field. */
function scoreField(fieldTokens: string[], queryTokens: string[], weight: number): number {
  if (fieldTokens.length === 0) return 0;
  let score = 0;
  for (const qt of queryTokens) {
    const bestMatch = fieldTokens.reduce((best, ft) => Math.max(best, tokenMatch(ft, qt)), 0);
    score += bestMatch * weight;
  }
  return score;
}

function matchesEveryQueryToken(fieldTokens: string[], queryTokens: string[]): boolean {
  return queryTokens.every((queryToken) => fieldTokens.some((fieldToken) => tokenMatch(fieldToken, queryToken) > 0));
}

interface SearchHit {
  key: string;
  score: number;
  kind: 'article' | 'item' | 'review';
  title: string;
  meta: string;
  excerpt: string;
  imageUrl?: string;
  onOpen: () => void;
}

function buildSearchIndex(
  queryTokens: string[],
  { articles, items, reviews }: { articles: Article[]; items: Item[]; reviews: Review[] },
  handlers: { onArticleClick: (a: Article) => void; onItemClick: (i: Item) => void; onGoToTab: (tab: string) => void },
): SearchHit[] {
  const hits: SearchHit[] = [];

  for (const a of articles) {
    const bodyText = blocksToText(a.content);
    const allTokens = tokenize([a.title, a.category, (a.tags || []).join(' '), a.author, a.excerpt, bodyText].filter(Boolean).join(' '));
    const score =
      scoreField(tokenize(a.title), queryTokens, 10) +
      scoreField(tokenize(a.category || ''), queryTokens, 6) +
      scoreField(tokenize((a.tags || []).join(' ')), queryTokens, 6) +
      scoreField(tokenize(a.author || ''), queryTokens, 4) +
      scoreField(tokenize(a.excerpt || ''), queryTokens, 3) +
      scoreField(tokenize(bodyText), queryTokens, 1);
    if (score > 0 && matchesEveryQueryToken(allTokens, queryTokens)) {
      hits.push({
        key: `article-${a.id}`, score, kind: 'article', title: a.title,
        meta: [a.category, a.author].filter(Boolean).join(' · '),
        excerpt: a.excerpt || '', imageUrl: a.imageUrl,
        onOpen: () => handlers.onArticleClick(a),
      });
    }
  }

  for (const i of items) {
    const allTokens = tokenize([i.title, i.subtitle, i.description].filter(Boolean).join(' '));
    const score =
      scoreField(tokenize(i.title), queryTokens, 10) +
      scoreField(tokenize(i.subtitle || ''), queryTokens, 6) +
      scoreField(tokenize(i.description || ''), queryTokens, 3);
    if (score > 0 && matchesEveryQueryToken(allTokens, queryTokens)) {
      hits.push({
        key: `item-${i.id}`, score, kind: 'item', title: i.title,
        meta: i.subtitle || 'Gallery', excerpt: i.description || '', imageUrl: i.imageUrl,
        onOpen: () => handlers.onItemClick(i),
      });
    }
  }

  for (const r of reviews) {
    // Как и у статьи, тело отзыва – массив блоков, а не строка.
    const reviewBody = blocksToText(r.content);
    const allTokens = tokenize([r.title, r.subject, r.category, r.author, reviewBody].filter(Boolean).join(' '));
    const score =
      scoreField(tokenize(r.title), queryTokens, 10) +
      scoreField(tokenize(r.subject || ''), queryTokens, 6) +
      scoreField(tokenize(r.category || ''), queryTokens, 6) +
      scoreField(tokenize(r.author || ''), queryTokens, 4) +
      scoreField(tokenize(reviewBody), queryTokens, 2);
    if (score > 0 && matchesEveryQueryToken(allTokens, queryTokens)) {
      hits.push({
        key: `review-${r.id}`, score, kind: 'review', title: r.title,
        meta: [r.category, r.subject].filter(Boolean).join(' · '),
        excerpt: blocksToText(r.verdict) || reviewBody, imageUrl: r.imageUrl,
        onOpen: () => handlers.onGoToTab('reviews'),
      });
    }
  }

  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, 100);
}

const SEARCH_KIND_KEY: Record<SearchHit['kind'], string> = {
  article: 'search.kind.article', item: 'search.kind.gallery', review: 'search.kind.review',
};

function SearchResults({
  query,
  articles,
  items,
  reviews,
  onClear,
  onArticleClick,
  onItemClick,
  onGoToTab,
  onSearch,
  t,
  lang,
}: {
  query: string;
  articles: Article[];
  items: Item[];
  reviews: Review[];
  onClear: () => void;
  onArticleClick: (article: Article) => void;
  onItemClick: (item: Item) => void;
  onGoToTab: (tab: string) => void;
  onSearch: (query: string) => void;
  t: (key: string) => string;
  lang?: string;
}) {
  const [draftQuery, setDraftQuery] = useState(query);
  useEffect(() => setDraftQuery(query), [query]);
  const queryTokens = Array.from(new Set(tokenize(query)));
  const results = queryTokens.length > 0
    ? buildSearchIndex(queryTokens, { articles, items, reviews }, { onArticleClick, onItemClick, onGoToTab })
    : [];

  return (
    <div className="apollo-search max-w-4xl mx-auto">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          const nextQuery = draftQuery.trim();
          if (nextQuery) onSearch(nextQuery);
        }}
        className="max-w-[640px] mb-8"
      >
        <label htmlFor="results-search-input" className="sr-only">{t('search.dialogTitle')}</label>
        <SearchField
          id="results-search-input"
          value={draftQuery}
          onChange={setDraftQuery}
          placeholder={t('search.inputHint')}
          submitLabel={t('search.submit')}
          goLabel={GO_LABEL[lang || 'EN'] || GO_LABEL.EN}
        />
      </form>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-8 pb-6 border-b border-[rgb(var(--c-accent-rgb)_/_0.24)]" aria-live="polite">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.4)] mb-1">{t('search.results')}</p>
          <h2 className="font-display text-2xl text-[var(--c-accent)]">
            "{query}" – <span className="text-[var(--c-gold)]">{results.length}</span>
          </h2>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="min-h-11 flex items-center justify-center gap-2 font-mono text-xs uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.65)] hover:text-[var(--c-accent)] transition-colors border border-[rgb(var(--c-accent-rgb)_/_0.24)] px-4 py-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-gold)]"
        >
          <X size={12} /> {t('search.clear')}
        </button>
      </div>
      {results.length === 0 ? (
        <div className="text-center py-24">
          <Search size={28} className="mx-auto mb-5 opacity-30" aria-hidden="true" />
          <p className="font-serif text-2xl mb-2">{t('search.emptyTitle').replace('{query}', query)}</p>
          <p className="font-mono text-xs tracking-wide text-[rgb(var(--c-accent-rgb)_/_0.55)]">{t('search.emptyHint')}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {results.map((hit) => (
            <button
              key={hit.key}
              type="button"
              onClick={hit.onOpen}
              className="apollo-hit min-h-24 flex items-center gap-5 text-left border border-[rgb(var(--c-accent-rgb)_/_0.24)] hover:border-[var(--c-accent)] transition-colors p-4 sm:p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-gold)]"
            >
              {hit.imageUrl ? (
                <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-[#E8DED5] overflow-hidden">
                  <img src={resolveMediaSource(hit.imageUrl, 160, 160)} alt="" loading="lazy" width="160" height="160" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-[#E8DED5] flex items-center justify-center">
                  <FileText size={20} className="opacity-30" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--c-gold)]">{t(SEARCH_KIND_KEY[hit.kind])}</span>
                  {hit.meta && <span className="font-mono text-[9px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.4)]">{hit.meta}</span>}
                </div>
                <h3 className="font-display text-lg sm:text-xl text-[var(--c-accent)] line-clamp-2">{hit.title}</h3>
                {hit.excerpt && (
                  <p className="font-serif text-sm text-[rgb(var(--c-accent-rgb)_/_0.65)] line-clamp-1 mt-0.5">{hit.excerpt}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}


/* /topic/<slug>/ and the /topic/ index. Plain lists of links: a crawler follows them, a reader scans them.
   Kept close to what scripts/generate-og-pages.mjs prerenders for the same addresses. */
function TopicPage({
  slug,
  topics,
  across,
  now,
  onArticleClick,
  onOpenTopic,
  onAllArticles,
}: {
  slug: string;
  topics: Map<string, Topic<Article>>;
  across: Neighbour[];
  now: OnView[];
  onArticleClick: (article: Article) => void;
  onOpenTopic: (slug: string) => void;
  onAllArticles: () => void;
}) {
  const plainClick = (event: MouseEvent, run: () => void) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    run();
  };
  const linkClass = 'underline-offset-4 hover:underline focus-visible:outline-none focus-visible:underline';

  if (!slug) {
    const list = topicsBySize(topics);
    return (
      <div className="apollo-topic max-w-4xl mx-auto pt-8 sm:pt-12">
        <h1 className="font-display text-3xl sm:text-5xl text-[var(--c-accent)] mb-4">{TOPICS_INDEX_TITLE}</h1>
        <p className="font-serif text-lg text-[rgb(var(--c-accent-rgb)_/_0.7)] max-w-2xl mb-10">{TOPICS_INDEX_DESCRIPTION}</p>
        <ul className="grid sm:grid-cols-2 gap-x-10 border-t border-[rgb(var(--c-accent-rgb)_/_0.24)]">
          {list.map((topic) => (
            <li key={topic.slug} className="border-b border-[rgb(var(--c-accent-rgb)_/_0.24)]">
              <a
                href={`/topic/${topic.slug}/`}
                onClick={(event) => plainClick(event, () => onOpenTopic(topic.slug))}
                className="min-h-14 flex items-baseline justify-between gap-4 py-4 font-serif text-xl text-[var(--c-accent)] hover:opacity-70 transition-opacity focus-visible:outline-none focus-visible:underline"
              >
                <span>{topic.name}</span>
                <span className="font-sans text-sm text-[rgb(var(--c-accent-rgb)_/_0.5)]">{topic.articles.length}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const topic = topics.get(slug);
  if (!topic) {
    return (
      <div className="max-w-4xl mx-auto py-24 text-center">
        <p className="font-serif text-2xl mb-4">There is no topic at this address.</p>
        <a href="/topic/" onClick={(event) => plainClick(event, () => onOpenTopic(''))} className={`font-sans text-[rgb(var(--c-accent-rgb)_/_0.65)] ${linkClass}`}>All topics</a>
      </div>
    );
  }

  return (
    <div className="apollo-topic max-w-4xl mx-auto pt-8 sm:pt-12">
      <p className="font-sans text-sm text-[rgb(var(--c-accent-rgb)_/_0.55)] mb-3">
        <a href="/topic/" onClick={(event) => plainClick(event, () => onOpenTopic(''))} className={linkClass}>{TOPICS_INDEX_TITLE}</a>
      </p>
      <h1 className="font-display text-3xl sm:text-5xl text-[var(--c-accent)] mb-4">{topic.name}</h1>
      <p className="font-serif text-lg text-[rgb(var(--c-accent-rgb)_/_0.7)] max-w-2xl mb-10">{topicDescription(topic.name, topic.articles.length)}</p>
      <ul className="flex flex-col gap-4">
        {topic.articles.map((article) => (
          <li key={article.id}>
            <a
              href={`/article/${getSlugForArticle(article)}/`}
              onClick={(event) => plainClick(event, () => onArticleClick(article))}
              className="apollo-hit min-h-24 flex items-center gap-5 text-left border border-[rgb(var(--c-accent-rgb)_/_0.24)] hover:border-[var(--c-accent)] transition-colors p-4 sm:p-5 focus-visible:outline-none focus-visible:border-[var(--c-accent)]"
            >
              {article.imageUrl ? (
                <div className="w-16 h-16 sm:w-24 sm:h-24 shrink-0 bg-[#E8DED5] overflow-hidden">
                  <img src={resolveMediaSource(article.imageUrl, 192, 192)} alt="" loading="lazy" width="192" height="192" className="w-full h-full object-cover" />
                </div>
              ) : null}
              <div className="min-w-0 flex-1">
                {(article.category || article.author) && (
                  <p className="font-mono text-[9px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.45)] mb-1">{[article.category, article.author].filter(Boolean).join(' · ')}</p>
                )}
                <h2 className="font-display text-lg sm:text-xl text-[var(--c-accent)] line-clamp-2">{article.title}</h2>
                {article.excerpt && <p className="font-serif text-sm text-[rgb(var(--c-accent-rgb)_/_0.65)] line-clamp-2 mt-1">{article.excerpt}</p>}
              </div>
            </a>
          </li>
        ))}
      </ul>
      {across.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl text-[var(--c-accent)] mb-4">From Daily</h2>
          <ul className="border-t border-[rgb(var(--c-accent-rgb)_/_0.24)]">
            {across.map((piece) => (
              <li key={piece.u} className="border-b border-[rgb(var(--c-accent-rgb)_/_0.24)]">
                <a href={piece.u} className={`min-h-14 flex items-center py-4 font-serif text-lg text-[var(--c-accent)] ${linkClass}`}>{piece.t}</a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <OnViewNow links={now} />
      <p className="mt-10 flex flex-wrap gap-x-6 gap-y-2 font-sans text-sm text-[rgb(var(--c-accent-rgb)_/_0.6)]">
        <a href="/topic/" onClick={(event) => plainClick(event, () => onOpenTopic(''))} className={linkClass}>All topics</a>
        <a href="/articles/" onClick={(event) => plainClick(event, onAllArticles)} className={linkClass}>All articles</a>
      </p>
    </div>
  );
}

const VALID_TABS = ['gallery', 'articles', 'reviews', 'about', 'manifest', 'issue', 'studio', 'radio', 'podcasts', 'design', 'museum', 'passport'];
/** The only sections EPRIS Daily has; everything else belongs to the journal. */
/* 17.11.2026: every article is English only for now. The language pill is hidden everywhere and the language is forced to EN; saved translations stay in the data. Set to false to bring the switch back. */
const ENGLISH_ONLY = true;
/* Исключение из английского: у этих статей остаётся переключатель языка, и
   только на перечисленные языки (кроме EN). Ключ – id статьи. Ordóñez, 93: интервью
   на испанском – на нём его и читает герой. Zatvarnytska, 109: интервью
   на украинском (оригинал) и итальянском – она живёт в Салерно. */
const LANG_SWITCH_ARTICLES: Record<number, string[]> = { 93: ['ES'], 109: ['UA', 'IT'] };

const DAILY_TABS: VisibilitySectionKey[] = ['gallery', 'articles', 'about', 'manifest'];
const VISIBILITY_TABS: VisibilitySectionKey[] = ['gallery', 'articles', 'reviews', 'about', 'manifest', 'issue', 'design', 'studio', 'radio', 'podcasts'];

function buildSlugMap(): Map<string, number> {
  const allArticles = getContentForLanguage(DEFAULT_LANGUAGE).articles;
  const map = new Map<string, number>();
  for (const a of allArticles) {
    const slug = entrySlug(a);
    if (slug) map.set(slug, a.id);
    map.set(String(a.id), a.id);
  }
  // Прежний адрес по заголовку остаётся рабочей ссылкой, если слаг уже другой.
  for (const a of allArticles) {
    const legacy = generateSlug(a.title || '');
    if (legacy && !map.has(legacy)) map.set(legacy, a.id);
  }
  return map;
}

const SLUG_MAP = buildSlugMap();

function getSlugForArticle(article: Article): string {
  const canonical = getContentForLanguage(DEFAULT_LANGUAGE).articles.find((a) => a.id === article.id);
  return entrySlug(canonical || article) || String(article.id);
}

// Reviews used bare numeric URLs (/review/1) while articles have had readable
// slugs for a while. Slugs come from the DEFAULT_LANGUAGE title so one review
// keeps one canonical URL in every locale; a title with no latin characters
// leaves an empty slug, in which case the id stays the address.
function buildReviewSlugMap(): Map<string, number> {
  const map = new Map<string, number>();
  for (const r of getContentForLanguage(DEFAULT_LANGUAGE).reviews) {
    const slug = entrySlug(r);
    if (slug) map.set(slug, r.id);
    map.set(String(r.id), r.id);
  }
  for (const r of getContentForLanguage(DEFAULT_LANGUAGE).reviews) {
    const legacy = generateSlug(r.title || '');
    if (legacy && !map.has(legacy)) map.set(legacy, r.id);
  }
  return map;
}

const REVIEW_SLUG_MAP = buildReviewSlugMap();

function getSlugForReview(review: Review): string {
  const canonical = getContentForLanguage(DEFAULT_LANGUAGE).reviews.find((r) => r.id === review.id);
  return entrySlug(canonical || review) || String(review.id);
}

// Gallery items and full Articles have no shared id/slug field – some Gallery
// pieces happen to also exist as a full standalone Article (same title, its
// own /article/<slug> page with more room for photos/blocks). Matching by
// exact title is the only signal the data model offers; when it doesn't
// match anything, no link renders – deliberately conservative so this can't
// point at the wrong piece.
function findMatchingArticle(item: Item, articles: Article[]): Article | undefined {
  const title = item.title?.trim();
  if (!title) return undefined;
  // Exact title is the strongest signal.
  const exact = articles.find((a) => a.title?.trim() === title);
  if (exact) return exact;
  // Fallback: a gallery piece often carries a "Name: subtitle" headline while
  // the full article is filed under just "Name" (or vice-versa). Compare the
  // part before the first colon so the featured piece still links to its
  // article – without loosening into arbitrary substring matches.
  const base = (s: string) => s.split(':')[0].trim().toLowerCase();
  const itemBase = base(title);
  if (itemBase.length < 4) return undefined;
  return articles.find((a) => a.title && base(a.title) === itemBase);
}

/* Ссылка на черновик: /article/<slug>?preview=<token>. Токен ставится до
   первого чтения контента, иначе запись успеет отфильтроваться как черновик. */
(function readPreviewToken() {
  try {
    const token = new URLSearchParams(window.location.search).get('preview');
    if (token && token.length >= 8) setPreviewToken(token);
  } catch { /* нестандартный адрес – предпросмотра просто не будет */ }
})();

function parsePath(pathname: string, search = ''): { tab?: string; articleId?: number; reviewId?: number; passportCode?: string; searchQuery?: string; formSlug?: string; formInvite?: string; museumHall?: string; topic?: string } {
  const p = pathname.replace(/^\//, '').replace(/\/$/, '');
  if (!p) return {};
  if (p === 'search') {
    const query = new URLSearchParams(search).get('q')?.trim().slice(0, 120);
    return { tab: 'gallery', searchQuery: query || undefined };
  }
  /* /topic/ is the index of topics, /topic/<slug>/ one topic. An empty string means the index. */
  const topicMatch = p.match(/^topic(?:\/([a-z0-9-]{1,80}))?$/);
  if (topicMatch) return { tab: 'articles', topic: topicMatch[1] || '' };
  const reviewMatch = p.match(/^review\/(.+)$/);
  if (reviewMatch) {
    const id = REVIEW_SLUG_MAP.get(reviewMatch[1]);
    if (id !== undefined) return { tab: 'reviews', reviewId: id };
    // Old numeric bookmarks for a review that is no longer bundled locally:
    // keep the id so live content can still resolve it.
    if (/^\d+$/.test(reviewMatch[1])) return { tab: 'reviews', reviewId: parseInt(reviewMatch[1], 10) };
    return { tab: 'reviews' };
  }
  // Keep old bookmarks useful after the public Library section was retired.
  if (p === 'library' || p === 'materie') return { tab: 'articles' };
  /* Раздел назывался vitrine, на экране давно Museum. Адрес приведён к
     названию, а прежние ссылки продолжают открывать тот же раздел. */
  if (p === 'vitrine' || p === 'futuroshock') return { tab: 'museum' };
  /* Зал музея – это адрес, а не состояние внутри страницы: ссылку на зал
     присылают, открывают с телефона и возвращаются к ней кнопкой «назад». */
  const hallMatch = p.match(/^museum\/([a-z-]{2,24})$/);
  if (hallMatch) return { tab: 'museum', museumHall: hallMatch[1] };
  const numericMatch = p.match(/^article\/(\d+)$/);
  if (numericMatch) return { tab: 'articles', articleId: parseInt(numericMatch[1], 10) };
  const slugMatch = p.match(/^article\/(.+)$/);
  if (slugMatch) {
    const id = SLUG_MAP.get(slugMatch[1]);
    if (id !== undefined) return { tab: 'articles', articleId: id };
  }
  /* Анкета автора. Живёт отдельным адресом, а не вкладкой: ссылку присылают
     человеку, который на сайт до этого не заходил, и она должна открывать
     ровно анкету – без меню номера и без остальной витрины.
     Короткий /f/ – та же страница: этот адрес влезает в подпись письма и в
     строчку в мессенджере, а /form/ остаётся для тех, кто уже разослан. */
  /* Персональная ссылка выглядит как /f/interview-abbie-downey/abbie-downey:
     имя человека вместо строки случайных знаков. Прежний вид со знаком
     вопроса продолжает работать ради уже разосланных писем. */
  const formMatch = p.match(/^(?:form|f)\/([a-z0-9-]{1,80})(?:\/([a-z0-9-]{1,80}))?$/i);
  if (formMatch) return { tab: 'form', formSlug: formMatch[1], formInvite: formMatch[2] };

  const passportMatch = p.match(/^passport(?:\/([A-Za-z0-9-]+))?$/);
  if (passportMatch) return { tab: 'passport', passportCode: passportMatch[1] || undefined };
  if (VALID_TABS.includes(p)) return { tab: p };
  return {};
}

/* Home of daily.eprisjournal.com. Kept in step with DAILY_META in
   scripts/generate-og-pages.mjs, which prerenders the same page. */
const DAILY_HOME_META = {
  title: 'Daily by EPRIS | Art, Architecture & Design, Every Day',
  description: 'Short articles and interviews with artists, architects and designers.',
};

const ROUTE_META: Record<string, { title: string; description: string }> = {
  gallery: { title: 'EPRIS Journal | Contemporary Art, Architecture & Interior Design', description: 'Independent international journal and cultural platform exploring contemporary art, architecture, interior design and cities in context.' },
  articles: { title: 'Articles | EPRIS Journal', description: 'Editorial stories, interviews and research on contemporary art, architecture, interiors, design and cultural cities.' },
  reviews: { title: 'Reviews | EPRIS Journal', description: 'Independent EPRIS reviews of exhibitions, books, design, architecture and contemporary visual culture.' },
  about: { title: 'About EPRIS Journal', description: 'Meet EPRIS, an independent international journal and cultural platform for art, architecture and interior design.' },
  manifest: { title: 'Manifesto | EPRIS Journal', description: 'The EPRIS declaration on meaningful modernity, cultural accessibility and independent editorial practice.' },
  issue: { title: 'Current Issue | EPRIS Journal', description: 'Read the current digital issue of EPRIS Journal.' },
  studio: { title: 'EPRIS Studio', description: 'Editorial, visual and cultural projects by EPRIS Studio.' },
  design: { title: 'The Edit | EPRIS Design', description: 'A curated selection of contemporary furniture, objects and interior design by EPRIS.' },
  museum: { title: 'EPRIS Museum | EPRIS Journal', description: 'A living museum collection of works by Ukrainian artists, designers and architects, curated by EPRIS Journal.' },
  radio: { title: 'EPRIS Radio', description: 'Listen to EPRIS Radio: sound, music and cultural programming.' },
  podcasts: { title: 'EPRIS Podcasts', description: 'Conversations and audio stories about contemporary art, architecture, design and cities.' },
};

/* What updateMetaTags needs to know about an open topic page: null when none is open, slug '' for the index. */
type TopicMeta = { slug: string; name: string; count: number; articleUrls: string[] } | null;

/* The head the page arrived with (scripts/generate-og-pages.mjs): its title and description are written for search
   results. While the reader stays on that address they are kept, so a search engine that runs the scripts sees the
   same head as one that does not. */
const ARRIVED_HEAD = typeof document === 'undefined' ? null : {
  canonical: document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href || '',
  title: document.title,
  description: document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content || '',
  image: document.querySelector<HTMLMetaElement>('meta[property="og:image"]')?.content || '',
};

function updateMetaTags(article: Article | null, review: Review | null, activeTab: string, activeSearch: string, settings: SiteSettings, topicMeta: TopicMeta = null, missing = false) {
  const arrived = (canonical: string) => (ARRIVED_HEAD && ARRIVED_HEAD.canonical === canonical ? ARRIVED_HEAD : null);
  /* The page of a piece that has not loaded yet (or could not: no connection to the content server) keeps the head it
     came with. Without this it took the title and the canonical address of the home page. */
  if (!article && !review && ARRIVED_HEAD && /^\/(?:article|review)\/[^/]+\/?$/.test(sitePath())
    && ARRIVED_HEAD.canonical.replace(/^https:\/\/[^/]+/, '').replace(/\/$/, '') === sitePath().replace(/\/$/, '')) return;
  const setMeta = (property: string, content: string) => {
    let el = document.querySelector(`meta[property="${property}"]`) || document.querySelector(`meta[name="${property}"]`);
    if (!el) {
      el = document.createElement('meta');
      if (property.startsWith('og:') || property.startsWith('article:')) {
        el.setAttribute('property', property);
      } else {
        el.setAttribute('name', property);
      }
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };
  const setCanonical = (href: string) => {
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = href;
  };
  const setJsonLd = (id: string, data: unknown) => {
    let script = document.querySelector<HTMLScriptElement>(`script[type="application/ld+json"][data-epris-id="${id}"]`);
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.dataset.eprisId = id;
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
  };
  const clearJsonLd = (id: string) => {
    document.querySelector<HTMLScriptElement>(`script[type="application/ld+json"][data-epris-id="${id}"]`)?.remove();
  };
  const brandName = String(settings.brandName || 'EPRIS').trim() || 'EPRIS';
  const daily = isDailySite();
  const publicationName = daily ? 'Daily' : (/journal/i.test(brandName) ? brandName : `${brandName} Journal`);
  const SITE = siteOrigin();
  const defaultDescription = String(settings.seoDescription || '').trim();
  const defaultKeywords = String(settings.seoKeywords || '').trim() || `${publicationName}, contemporary art, architecture, interior design, design journal, art interviews, design interviews, cultural journalism`;
  const defaultOgImage = daily ? 'https://daily.eprisjournal.com/og/daily.jpg' : (safeExternalUrl(settings.ogImage) || 'https://eprisjournal.com/images/featured.png');
  const siteNode = {
    '@type': 'WebSite',
    name: publicationName,
    url: `${SITE}/`,
    publisher: { '@type': 'Organization', name: publicationName, url: `${SITE}/`, logo: defaultOgImage },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
  const routeLabel = ROUTE_META[activeTab]?.title?.replace(/\s+[|––]\s+EPRIS Journal$/, '') || publicationName;

  if (article) {
    const imageUrl = resolveMediaSource(article.imageUrl || article.imageSeed, 1200, 630);
    const onMusicDesk = isMusicArticle(article);
    // A music-desk piece's real home is the standalone showcase now - this
    // route still resolves here (only bare /music redirects at nginx), but
    // it should never be what search engines treat as canonical.
    const canonicalUrl = onMusicDesk
      ? `https://music.eprisjournal.com/article/${getSlugForArticle(article)}/`
      : `${EDITION_ORIGIN[articleEdition(article)]}/article/${getSlugForArticle(article)}/`;
    const keywords = Array.from(new Set([...(article.tags || []), article.category, article.subcategory, publicationName, 'architecture', 'design', 'contemporary art'].filter(Boolean))).join(', ');
    // `date` is free-typed editorial copy ("Jul 30, 2026", "15 серпня 2026") -
    // schema.org wants ISO 8601 here. publishedAt is the machine-readable
    // field this site already backfills/sets for exactly this reason; date
    // is only a fallback for the handful of older records without it.
    const isoPublished = article.publishedAt || article.date;
    const isoModified = article.updatedAt || isoPublished;
    document.title = arrived(canonicalUrl)?.title || `${article.title} | ${publicationName}`;
    setMeta('og:title', article.title);
    setMeta('og:description', article.excerpt);
    setMeta('og:image', imageUrl);
    setMeta('og:type', 'article');
    setMeta('og:url', canonicalUrl);
    setMeta('og:site_name', publicationName);
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', article.title);
    setMeta('twitter:description', article.excerpt);
    setMeta('twitter:image', imageUrl);
    setMeta('description', arrived(canonicalUrl)?.description || article.excerpt);
    setMeta('keywords', keywords);
    setMeta('robots', 'index, follow, max-image-preview:large');
    setCanonical(canonicalUrl);
    setJsonLd('runtime-seo', {
      '@context': 'https://schema.org',
      '@graph': [
        siteNode,
        {
          '@type': 'NewsArticle',
          headline: article.title,
          description: article.excerpt,
          image: [imageUrl],
          datePublished: isoPublished,
          dateModified: isoModified,
          author: { '@type': 'Person', name: article.author || 'EPRIS Editorial' },
          publisher: siteNode.publisher,
          articleSection: article.category,
          keywords,
          mainEntityOfPage: canonicalUrl,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: publicationName, item: `${SITE}/` },
            onMusicDesk
              ? { '@type': 'ListItem', position: 2, name: 'Music', item: 'https://music.eprisjournal.com/' }
              : { '@type': 'ListItem', position: 2, name: 'Articles', item: `${SITE}/articles/` },
            { '@type': 'ListItem', position: 3, name: article.title, item: canonicalUrl },
          ],
        },
      ],
    });
  } else if (review) {
    // Without this the SPA overwrote the build-time review page's own title and
    // canonical with the generic /reviews ones as soon as it booted.
    const imageUrl = resolveMediaSource(review.imageUrl, 1200, 630);
    const onMusicDesk = isMusicReview(review);
    const canonicalUrl = onMusicDesk
      ? `https://music.eprisjournal.com/review/${getSlugForReview(review)}/`
      : `https://eprisjournal.com/review/${getSlugForReview(review)}/`;
    const summary = review.verdict || reviewPlainText(review.content).slice(0, 200);
    document.title = arrived(canonicalUrl)?.title || `${review.title} | ${publicationName}`;
    setMeta('og:title', review.title);
    setMeta('og:description', summary);
    setMeta('og:image', imageUrl);
    setMeta('og:type', 'article');
    setMeta('og:url', canonicalUrl);
    setMeta('og:site_name', publicationName);
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', review.title);
    setMeta('twitter:description', summary);
    setMeta('twitter:image', imageUrl);
    setMeta('description', arrived(canonicalUrl)?.description || summary);
    setMeta('robots', 'index, follow, max-image-preview:large');
    setCanonical(canonicalUrl);
    setJsonLd('runtime-seo', {
      '@context': 'https://schema.org',
      '@graph': [
        siteNode,
        {
          '@type': 'Review',
          name: review.title,
          reviewBody: reviewPlainText(review.content),
          itemReviewed: { '@type': itemReviewedType(review), name: review.subject || review.title },
          author: { '@type': 'Person', name: review.author || 'EPRIS Editorial' },
          image: [imageUrl],
          publisher: siteNode.publisher,
          mainEntityOfPage: canonicalUrl,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: publicationName, item: `${SITE}/` },
            onMusicDesk
              ? { '@type': 'ListItem', position: 2, name: 'Music', item: 'https://music.eprisjournal.com/' }
              : { '@type': 'ListItem', position: 2, name: 'Reviews', item: 'https://eprisjournal.com/reviews/' },
            { '@type': 'ListItem', position: 3, name: review.title, item: canonicalUrl },
          ],
        },
      ],
    });
  } else if (topicMeta) {
    /* Same title, description, canonical and data as the prerendered /topic/ pages in generate-og-pages.mjs. */
    const isIndex = !topicMeta.slug;
    const found = isIndex || topicMeta.count > 0;
    const kept = found ? arrived(isIndex ? `${SITE}/topic/` : `${SITE}/topic/${topicMeta.slug}/`) : null;
    const title = kept?.title || `${isIndex ? TOPICS_INDEX_TITLE : found ? topicTitle(topicMeta.name, topicMeta.slug) : 'Topic not found'} | ${publicationName}`;
    const description = kept?.description || (isIndex ? TOPICS_INDEX_DESCRIPTION : found ? topicDescription(topicMeta.name, topicMeta.count) : `No topic at this address on ${publicationName}.`);
    const ogImage = kept?.image || defaultOgImage;
    const canonicalUrl = isIndex ? `${SITE}/topic/` : `${SITE}/topic/${topicMeta.slug}/`;
    document.title = title;
    setMeta('og:title', title);
    setMeta('og:description', description);
    setMeta('og:image', ogImage);
    setMeta('og:type', 'website');
    setMeta('og:url', canonicalUrl);
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', title);
    setMeta('twitter:description', description);
    setMeta('twitter:image', ogImage);
    setMeta('description', description);
    setMeta('keywords', [topicMeta.name, publicationName, 'contemporary art', 'architecture', 'design'].filter(Boolean).join(', '));
    setMeta('robots', found ? 'index, follow, max-image-preview:large' : 'noindex, follow');
    setCanonical(canonicalUrl);
    if (found) {
      setJsonLd('runtime-seo', {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            name: title,
            url: canonicalUrl,
            description,
            isPartOf: { '@type': 'WebSite', name: publicationName, url: `${SITE}/` },
            ...(isIndex ? {} : { about: { '@type': 'Thing', name: topicMeta.name } }),
            mainEntity: {
              '@type': 'ItemList',
              numberOfItems: topicMeta.articleUrls.length,
              itemListElement: topicMeta.articleUrls.map((url, index) => ({ '@type': 'ListItem', position: index + 1, url })),
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: publicationName, item: `${SITE}/` },
              { '@type': 'ListItem', position: 2, name: TOPICS_INDEX_TITLE, item: `${SITE}/topic/` },
              ...(isIndex ? [] : [{ '@type': 'ListItem', position: 3, name: topicMeta.name, item: canonicalUrl }]),
            ],
          },
        ],
      });
    } else {
      clearJsonLd('runtime-seo');
    }
  } else if (activeSearch) {
    const title = `Search: ${activeSearch} | ${publicationName}`;
    const description = `Search results for “${activeSearch}” across ${publicationName}.`;
    document.title = title;
    setMeta('og:title', title);
    setMeta('og:description', description);
    setMeta('og:image', defaultOgImage);
    setMeta('og:type', 'website');
    setMeta('og:url', window.location.href);
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', title);
    setMeta('twitter:description', description);
    setMeta('twitter:image', defaultOgImage);
    setMeta('description', description);
    setMeta('keywords', `${publicationName} search, art search, design search, architecture search`);
    setMeta('robots', 'noindex, follow');
    setCanonical(`${SITE}/search`);
    clearJsonLd('runtime-seo');
  } else {
    const baseRouteMeta = ROUTE_META[activeTab] || ROUTE_META.gallery;
    const routeMeta = daily
      ? (activeTab === 'gallery' ? DAILY_HOME_META : { ...baseRouteMeta, title: baseRouteMeta.title.replace('EPRIS Journal', 'Daily') })
      : baseRouteMeta;
    const canonicalUrl = activeTab === 'gallery' ? `${SITE}/` : `${SITE}/${activeTab}/`;
    const kept = missing ? null : arrived(canonicalUrl);
    const routeTitle = kept?.title ? kept.title : !daily && activeTab === 'gallery' && settings.seoTitle?.trim() ? settings.seoTitle.trim() : routeMeta.title;
    const routeDescription = kept?.description ? kept.description : !daily && activeTab === 'gallery' && defaultDescription ? defaultDescription : routeMeta.description;
    document.title = routeTitle;
    setMeta('og:title', routeTitle);
    setMeta('og:description', routeDescription);
    setMeta('og:image', kept?.image || defaultOgImage);
    setMeta('og:type', 'website');
    setMeta('og:url', canonicalUrl);
    setMeta('og:site_name', publicationName);
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', routeTitle);
    setMeta('twitter:description', routeDescription);
    setMeta('twitter:image', kept?.image || defaultOgImage);
    setMeta('description', routeDescription);
    setMeta('keywords', defaultKeywords);
    // The server answers 200 for any address; «Article not found» must not get into the index.
    setMeta('robots', missing ? 'noindex, follow' : 'index, follow, max-image-preview:large');
    setCanonical(canonicalUrl);
    setJsonLd('runtime-seo', {
      '@context': 'https://schema.org',
      '@graph': [
        siteNode,
        {
          '@type': activeTab === 'gallery' ? 'WebPage' : 'CollectionPage',
          name: routeTitle,
          description: routeDescription,
          url: canonicalUrl,
          isPartOf: siteNode,
        },
        ...(activeTab === 'gallery' ? [] : [{
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: publicationName, item: `${SITE}/` },
            { '@type': 'ListItem', position: 2, name: routeLabel, item: canonicalUrl },
          ],
        }]),
      ],
    });
  }
}

/* ── Підвал журналу: чорний, з описом, розділами й кнопкою App Store ──
   Тексти тут, а не в site-content.json: той файл щогодини перезаписує знімок
   з VPS. Значок – офіційний бейдж Apple (public/app/app-store-badge-*.svg). */
const APP_STORE_URL = 'https://apps.apple.com/us/app/epris-journal/id6815797964?itscg=30200&itsct=apps_box_link&mttnsubad=6815797964';
const APP_BAND_TEXT: Record<string, { kicker: string; title: string; line: string; more: string }> = {
  EN: { kicker: 'The app', title: 'EPRIS Journal for iPhone and iPad', line: 'Every piece typeset for reading, saved offline with one tap. Free, with no account and no tracking.', more: 'About the app' },
  RU: { kicker: 'Приложение', title: 'EPRIS Journal для iPhone и iPad', line: 'Каждый материал свёрстан для чтения и сохраняется офлайн одним касанием. Бесплатно, без аккаунта и слежки.', more: 'О приложении' },
  UA: { kicker: 'Застосунок', title: 'EPRIS Journal для iPhone та iPad', line: 'Кожен матеріал зверстаний для читання й зберігається офлайн одним дотиком. Безкоштовно, без акаунта й стеження.', more: 'Про застосунок' },
  DE: { kicker: 'Die App', title: 'EPRIS Journal für iPhone und iPad', line: 'Jeder Beitrag für das Lesen gesetzt, mit einem Tippen offline gespeichert. Kostenlos, ohne Konto und ohne Tracking.', more: 'Über die App' },
  IT: { kicker: "L'app", title: 'EPRIS Journal per iPhone e iPad', line: 'Ogni articolo impaginato per la lettura, salvato offline con un tocco. Gratis, senza account e senza tracciamento.', more: "Scopri l'app" },
  ES: { kicker: 'La app', title: 'EPRIS Journal para iPhone y iPad', line: 'Cada pieza maquetada para leer y guardada sin conexión con un toque. Gratis, sin cuenta y sin rastreo.', more: 'Sobre la app' },
  FR: { kicker: "L'application", title: 'EPRIS Journal pour iPhone et iPad', line: 'Chaque texte mis en page pour la lecture, enregistré hors ligne d’un geste. Gratuit, sans compte ni pistage.', more: "À propos de l'app" },
  TR: { kicker: 'Uygulama', title: 'iPhone ve iPad için EPRIS Journal', line: 'Her yazı okumak için dizildi, tek dokunuşla çevrimdışı kaydedilir. Ücretsiz, hesap ve takip yok.', more: 'Uygulama hakkında' },
};

/* Patreon: публичная страница журнала (не кабинет patreon.com/cw/…, он требует
   входа). Значок – упрощённый знак Patreon: колонка и круг. */
const PATREON_URL = 'https://www.patreon.com/epris';
function PatreonMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="3.6" height="20" />
      <circle cx="15.2" cy="9.6" r="6.8" />
    </svg>
  );
}

const FOOTER_ABOUT: Record<string, { line: string; place: string; sections: string; support: string; supportHead: string }> = {
  EN: { line: 'An independent journal of contemporary art, architecture and interior design: long-form interviews, essays and reviews.', place: 'Edited in Milan, Italy', sections: 'Sections', support: 'Support us on Patreon', supportHead: 'Support' },
  RU: { line: 'Независимый журнал о современном искусстве, архитектуре и дизайне интерьеров: большие интервью, эссе и рецензии.', place: 'Редакция в Милане, Италия', sections: 'Разделы', support: 'Поддержать на Patreon', supportHead: 'Поддержка' },
  UA: { line: 'Незалежний журнал про сучасне мистецтво, архітектуру й дизайн інтер’єрів: великі інтерв’ю, есеї та рецензії.', place: 'Редакція в Мілані, Італія', sections: 'Розділи', support: 'Підтримати на Patreon', supportHead: 'Підтримка' },
  DE: { line: 'Ein unabhängiges Journal für zeitgenössische Kunst, Architektur und Interior Design: lange Interviews, Essays und Rezensionen.', place: 'Redaktion in Mailand, Italien', sections: 'Rubriken', support: 'Auf Patreon unterstützen', supportHead: 'Unterstützen' },
  IT: { line: 'Una rivista indipendente di arte contemporanea, architettura e interior design: lunghe interviste, saggi e recensioni.', place: 'Redazione a Milano, Italia', sections: 'Sezioni', support: 'Sostienici su Patreon', supportHead: 'Sostegno' },
  ES: { line: 'Una revista independiente de arte contemporáneo, arquitectura e interiorismo: entrevistas largas, ensayos y reseñas.', place: 'Editada en Milán, Italia', sections: 'Secciones', support: 'Apóyanos en Patreon', supportHead: 'Apoyo' },
  FR: { line: 'Une revue indépendante d’art contemporain, d’architecture et de design d’intérieur : grands entretiens, essais et critiques.', place: 'Éditée à Milan, Italie', sections: 'Rubriques', support: 'Soutenez-nous sur Patreon', supportHead: 'Soutien' },
  TR: { line: 'Çağdaş sanat, mimarlık ve iç mimarlık üzerine bağımsız bir dergi: uzun söyleşiler, denemeler ve eleştiriler.', place: 'Milano, İtalya’da yayımlanır', sections: 'Bölümler', support: "Patreon'da destekleyin", supportHead: 'Destek' },
};

/* Кнопка Patreon в подвале: контурная «таблетка», на наведении заливается белым. */
const FOOTER_PILL = 'group inline-flex items-center gap-3 rounded-full border border-white/35 px-5 py-3 font-mono text-[13px] uppercase tracking-[0.14em] text-white transition-colors hover:border-white hover:bg-white hover:text-black';

function ApolloFooter({ lang, title, description, publicationName, rights, instagramUrl, contactEmail, links, onNavigate }: {
  lang: string; title: string; description: string; publicationName: string; rights: string;
  instagramUrl?: string; contactEmail?: string; links: [string, string][]; onNavigate: (tab: string) => void;
}) {
  const daily = isDailySite();
  const legal: [string, string][] = [['privacy', 'Privacy'], ['terms', 'Terms'], ['cookies', 'Cookies'], ['copyright', 'Copyright'], ['editorial-policy', 'Editorial policy'], ['accessibility', 'Accessibility'], ['legal-notice', 'Legal notice'], ['passport-terms', 'Passport'], ['support', 'Support']];
  /* Подвал: слева название, справа одна строка разделов и связь; внизу мелкая строка
     с правами, юридическими ссылками и переходом к старому виду. Без заголовков колонок. */
  const nav = (tab: string) => (e: React.MouseEvent) => { e.preventDefault(); onNavigate(tab); window.scrollTo({ top: 0 }); };
  return (
    <footer className="apollo-foot">
      <div className="apollo-foot-inner">
        <div className="apollo-foot-top">
          <p className="apollo-foot-mark"><DailyMark className={`apollo-foot-flower${daily ? '' : ' is-caps'}`} />{daily ? title.toLowerCase() : (title.replace(/\s+journal$/i, '') || title)}</p>
          <div className="apollo-foot-right">
            <nav aria-label="Footer">
              <ul className="apollo-foot-links">
                {links.map(([tab, label]) => <li key={tab}><a href={`/${tab}`} onClick={nav(tab)}>{label}</a></li>)}
                {daily ? <li><a href="https://eprisjournal.com/">Journal</a></li> : <li><a href="https://daily.eprisjournal.com/">Daily</a></li>}
                <li><a href="https://cassiopeia.eprisjournal.com/">Exhibitions</a></li>
                <li><a href="https://publishing.eprisjournal.com/">Publishing</a></li>
                <li><a href="https://studio.eprisjournal.com/">Studio</a></li>
              </ul>
            </nav>
            <ul className="apollo-foot-contact">
              {instagramUrl && <li><a href={instagramUrl} target="_blank" rel="noopener noreferrer">Instagram</a></li>}
              {contactEmail && <li><a href={`mailto:${contactEmail}`}>{contactEmail}</a></li>}
              <li><a href={PATREON_URL} target="_blank" rel="noopener noreferrer">Patreon</a></li>
              <li><a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" aria-label="Download EPRIS Journal on the App Store" className="apollo-foot-badge">
                <img src="/app/app-store-badge-white.svg" alt="Download on the App Store" width={120} height={40} loading="lazy" />
              </a></li>
            </ul>
          </div>
        </div>
        <div className="apollo-foot-base">
          <p>© {new Date().getFullYear()} {publicationName}</p>
          <nav aria-label="Legal">
            <ul>{legal.map(([slug, label]) => <li key={slug}><a href={`/${slug}/`}>{label}</a></li>)}</ul>
          </nav>
          <p><a href="/old/">Classic look</a></p>
        </div>
      </div>
    </footer>
  );
}

function SiteFooter({ lang, title, description, publicationName, rights, instagramUrl, contactEmail, links, onNavigate }: {
  lang: string; title: string; description: string; publicationName: string; rights: string;
  instagramUrl?: string; contactEmail?: string; links: [string, string][]; onNavigate: (tab: string) => void;
}) {
  if (isApolloLook()) return <ApolloFooter lang={lang} title={title} description={description} publicationName={publicationName} rights={rights} instagramUrl={instagramUrl} contactEmail={contactEmail} links={links} onNavigate={onNavigate} />;
  const tx = APP_BAND_TEXT[String(lang || 'EN').toUpperCase()] || APP_BAND_TEXT.EN;
  const about = FOOTER_ABOUT[String(lang || 'EN').toUpperCase()] || FOOTER_ABOUT.EN;
  const head = 'font-mono text-[12px] uppercase tracking-[0.22em] text-white/65';
  return (
    <footer className="bg-black text-white px-5 sm:px-8 md:px-16 pt-10 md:pt-24 pb-10 md:pb-8">
      {/* На телефоне подвал – только значок App Store по центру и место
          редакции: разделы и так в меню, а длинный подвал на узком экране
          листается дольше самой статьи. */}
      <div className="md:hidden flex flex-col items-center gap-5 text-center">
        <p className={`font-serif text-3xl leading-none tracking-tight inline-flex items-center gap-3 ${isDailySite() ? "normal-case" : "uppercase"}`}>
          {isDailySite() && <DailyMark className="h-8 w-8" />}{isDailySite() ? title.toLowerCase() : title}
        </p>
        <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" aria-label="Download EPRIS Journal on the App Store"
          className="inline-block leading-none">
          <img src="/app/app-store-badge-white.svg" alt="Download on the App Store" width={160} height={53} className="w-[160px] h-auto" loading="lazy" />
        </a>
        <a href={PATREON_URL} target="_blank" rel="noopener noreferrer" className={FOOTER_PILL}>
          <PatreonMark size={16} />{about.support}<ArrowUpRight size={14} strokeWidth={2} className="shrink-0 opacity-70" aria-hidden="true" />
        </a>
        <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-white/75">{about.place}</p>
      </div>
      <div className="hidden md:block max-w-[1600px] mx-auto">
        <div className="grid gap-12 md:gap-10 md:grid-cols-[1.35fr_.75fr_1fr]">
          <div>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl leading-none tracking-tight flex items-center gap-4">
              {isDailySite() && <DailyMark className="h-12 w-12 md:h-14 md:w-14" />}{isDailySite() ? title.toLowerCase() : title}
            </h2>
            <p className="mt-6 max-w-[44ch] text-lg sm:text-xl leading-relaxed text-white/85">{description || about.line}</p>
            <p className="mt-6 font-mono text-[12.5px] uppercase tracking-[0.2em] text-white/75">{about.place}</p>
          </div>
          <nav aria-label="Footer" className="md:border-l md:border-white/10 md:pl-10">
            <p className={head}>{about.sections}</p>
            <ul className="mt-5 space-y-3">
              {links.map(([tab, label]) => (
                <li key={tab}>
                  <a href={`/${tab}`} onClick={(e) => { e.preventDefault(); onNavigate(tab); window.scrollTo({ top: 0 }); }}
                    className="font-serif text-[22px] text-white/90 hover:text-white transition-colors">{label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="md:border-l md:border-white/10 md:pl-10">
            <p className={head}>{tx.kicker}</p>
            <p className="mt-5 font-serif text-[22px] text-white/90 leading-snug max-w-[30ch]">{tx.title}</p>
            <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" aria-label="Download EPRIS Journal on the App Store"
              className="mt-5 inline-block leading-none transition-transform hover:-translate-y-0.5">
              <img src="/app/app-store-badge-white.svg" alt="Download on the App Store" width={160} height={53} className="w-[150px] sm:w-[160px] h-auto" loading="lazy" />
            </a>
            <div className="mt-9 border-t border-white/10 pt-8">
              <p className={head}>{about.supportHead}</p>
              <a href={PATREON_URL} target="_blank" rel="noopener noreferrer" className={`mt-5 ${FOOTER_PILL}`}>
                <PatreonMark size={18} />{about.support}<ArrowUpRight size={14} strokeWidth={2} className="shrink-0 opacity-70" aria-hidden="true" />
              </a>
            </div>
            {(instagramUrl || contactEmail) && <div className="mt-9 space-y-2 font-mono text-[12.5px] uppercase tracking-[0.16em] text-white/75">
              {instagramUrl && <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="block hover:text-white transition-colors">Instagram ↗</a>}
              {contactEmail && <a href={`mailto:${contactEmail}`} className="block normal-case tracking-[0.06em] hover:text-white transition-colors">{contactEmail}</a>}
            </div>}
          </div>
        </div>
        <div className="mt-16 sm:mt-20 pt-6 border-t border-white/15 flex flex-col sm:flex-row gap-2 sm:justify-between font-mono text-[11.5px] uppercase tracking-[0.18em] text-white/65">
          <p>© 2026 {publicationName} · {rights}</p>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-1">
            {[['privacy', 'Privacy'], ['terms', 'Terms'], ['passport-terms', 'Passport'], ['cookies', 'Cookies'], ['copyright', 'Copyright'], ['editorial-policy', 'Editorial policy'], ['accessibility', 'Accessibility'], ['legal-notice', 'Legal'], ['support', 'Support']].map(([slug, label]) => (
              <a key={slug} href={`/${slug}/`} className="hover:text-white transition-colors">{label}</a>
            ))}
          </nav>
          <p>Milano · Italia</p>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  if (/^\/(?:museum|vitrine|futuroshock)(?:\/|$)/.test(sitePath())) {
    window.location.replace('https://museum.eprisjournal.com/');
    return null;
  }
  if (/^\/(?:collaboation|collaboration|collab)\/?$/.test(sitePath())) {
    if (!/^\/collaboration\/?$/.test(sitePath())) {
      window.history.replaceState(null, '', '/collaboration');
    }
    return <Suspense fallback={<div className="min-h-screen bg-[#f5f0ea]" />}><CollaborationPage /></Suspense>;
  }
  /* Showcase, Bureau, Stage and Design were taken off the site on 09.12.2026: their
     old addresses go to the front page (nginx answers 301 first; this covers
     a SPA fallback or a cached shell). */
  if (/^\/(?:bureau|showcase|works|set|design|stage)(?:\/.*)?$/i.test(sitePath())) {
    window.location.replace(lookPath('/'));
    return null;
  }
  /* Кодекс – и оглавление, и отдельная статья по своему адресу. Глубокие
     адреса отдаёт SPA-заглушка 404.html, поэтому ссылка на статью работает
     напрямую, как и в бюро. */
  if (/^\/codex(?:\/[^/]+)?\/?$/.test(sitePath())) {
    return <Suspense fallback={<div className="min-h-screen bg-[#f5f0eb]" />}><CodexPage /></Suspense>;
  }
  /* Курс по экспертизе. Оглавление и отдельный модуль по своему адресу, как
     у мануала: глубокие адреса отдаёт SPA-заглушка 404.html. */
  if (/^\/expertise(?:\/[^/]+)?\/?$/.test(sitePath())) {
    return <Suspense fallback={<div className="min-h-screen bg-[#ffffff]" />}><ExpertisePage /></Suspense>;
  }
  /* Страница готовящейся книги соредактора. Первый адрес был длинным
     (/sunsetofthemidnightsun) и уже разошёлся, поэтому он ведёт сюда же. */
  if (/^\/(?:book|sunsetofthemidnightsun)\/?$/i.test(sitePath())) {
    if (!/^\/book\/?$/.test(sitePath())) {
      window.history.replaceState(null, '', '/book');
    }
    return <Suspense fallback={<div className="min-h-screen bg-[#f5f0ea]" />}><SunsetPage /></Suspense>;
  }
  const initialRoute = parsePath(sitePath(), window.location.search);
  const [activeTab, setActiveTab] = useState(initialRoute.tab || 'gallery');
  const [selectedArticleId, setSelectedArticleId] = useState<number | null>(initialRoute.articleId ?? null);
  const [previewArticleId, setPreviewArticleId] = useState<number | null>(null);
  /* Opened by a direct link /article/…: until the reader closes it, there is nothing to slide in from.
     A draft link also waits (1.5 s at most) for its cover, so it appears whole instead of a list,
     a message and an empty frame one after another. */
  const [articleLanding, setArticleLanding] = useState(() => /^\/article\/[^/]+\/?$/.test(sitePath()));
  const [landingHeroReady, setLandingHeroReady] = useState(false);
  const [selectedReviewId, setSelectedReviewId] = useState<number | null>(initialRoute.reviewId ?? null);
  const [passportCode, setPassportCode] = useState<string | undefined>(initialRoute.passportCode);
  /* Адрес анкеты и персональный токен приглашения читаются один раз при
     загрузке: страница анкеты не участвует в навигации по вкладкам, к ней
     приходят по прямой ссылке и уходят с неё на сайт. */
  const [formSlug] = useState<string | undefined>(initialRoute.formSlug);
  const [formToken] = useState<string | undefined>(() => {
    // Приглашение приходит либо путём, либо параметром: путь главнее, потому
    // что это новый, читаемый вид ссылки.
    if (initialRoute.formInvite) return initialRoute.formInvite;
    try { return new URLSearchParams(window.location.search).get('t') || undefined; } catch { return undefined; }
  });
  const [currentLang, setCurrentLang] = useState(() => {
    /* ?lang=IT в адресе главнее сохранённого выбора: ссылкой на материал на
       другом языке (например, интервью на итальянском для героя) читатель
       сразу попадает на сайт на этом языке, а не на английский. */
    if (isDailySite()) return DEFAULT_LANGUAGE;   // English only
    if (ENGLISH_ONLY) {
      /* Английский везде, кроме статей из LANG_SWITCH_ARTICLES: ссылка с ?lang=ES
         открывает такую статью сразу на этом языке. */
      try {
        const fromUrl = (new URLSearchParams(window.location.search).get('lang') || '').toUpperCase();
        const id = initialRoute.articleId;
        if (fromUrl && id !== undefined && LANG_SWITCH_ARTICLES[id]?.includes(fromUrl)) return fromUrl;   // список языков с сервера может прийти позже страницы
      } catch { /* адрес не разобрать – английский */ }
      return DEFAULT_LANGUAGE;
    }
    try {
      const fromUrl = (new URLSearchParams(window.location.search).get('lang') || '').toUpperCase();
      if (fromUrl && getAvailableLanguages().includes(fromUrl)) return fromUrl;
    } catch { /* адрес не разобрать – берём сохранённый язык */ }
    try {
      const stored = localStorage.getItem('epris_language');
      return stored && getAvailableLanguages().includes(stored) ? stored : DEFAULT_LANGUAGE;
    } catch {
      return DEFAULT_LANGUAGE;
    }
  });
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string; title?: string; description?: string } | null>(null);
  const [selectedGalleryItem, setSelectedGalleryItem] = useState<Item | null>(null);
  const [activeSearch, setActiveSearch] = useState(initialRoute.searchQuery || '');
  /* Open topic page: null = none, '' = the /topic/ index, otherwise the topic's slug. */
  const [activeTopic, setActiveTopic] = useState<string | null>(initialRoute.topic ?? null);
  // Live content: fetch the latest from the VPS on mount and re-render when it
  // swaps in. Until then (or if the VPS is unreachable) the bundled JSON renders.
  const [contentVersion, setContentVersion] = useState(0);
  // Fresh loads of /article/<slug> only have the bundled fallback articles to match
  // against until the live fetch resolves (SLUG_MAP at module scope is built once,
  // from that same stale bundle) – so any article published after the last deploy
  // 404s silently on direct load/refresh/share instead of resolving once live data
  // arrives. Track whether the live-content attempt has settled so we know when a
  // still-unresolved /article/ path is a genuine 404 rather than "still loading."
  const [contentLoadAttempted, setContentLoadAttempted] = useState(false);
  useEffect(() => {
    applySiteTheme(getTheme()); // bundled/default theme on first paint
    const unsubscribe = subscribeContent(() => { setContentVersion((v) => v + 1); applySiteTheme(getTheme()); });
    /* Ссылка на черновик – особый случай. Обычной статье четырёх секунд хватает
       с запасом: если живой контент не пришёл, читатель всё равно увидит
       страницу из собранного бандла. Черновика в бандле нет по определению,
       поэтому там таймаут решает не «свежо или нет», а «откроется или нет»:
       контент отдаётся сжатым примерно на 700 КБ, и на мобильной связи это
       заметно дольше четырёх секунд. Отсюда «иногда не открывается»: дома
       ссылка работает, в дороге – нет.

       Поэтому под предпросмотр даём заведомо достаточное время и одну повторную
       попытку: лишние секунды ожидания честнее, чем список статей вместо
       обещанного материала. */
    const previewMode = hasPreviewToken();
    /* Язык известен ещё до первого запроса – он лежит в localStorage, – поэтому
       сразу просим срез, а не весь журнал: 216 КБ вместо 700 (для английского
       109 КБ). Именно этот вес и стоял за таймаутами предпросмотра выше. */
    const startLang = currentLang;
    /* Four seconds is how long the page waits before it shows the bundle, not how long the download may take: it used to be
       cut off there, and a reader on a slow phone never got the text at all. A prerendered article on the screen can wait. */
    const loaded = loadLiveContent(30000, startLang).then((ok) => ok || loadLiveContent(30000, startLang));
    const patient = previewMode || bootArticle();
    void Promise.race(patient ? [loaded] : [loaded, new Promise((done) => { window.setTimeout(done, 4000); })])
      .then(() => { applySiteTheme(getTheme()); setContentLoadAttempted(true); });
    return unsubscribe;
    // Стартовый язык читается один раз: переключение обрабатывает эффект ниже.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* Смена языка – это новый срез. В памяти лежит уже загруженный набор плюс
     наборы из бандла, поэтому текст на экране меняется сразу, а свежий перевод
     подъезжает следом и перекрывает его. */
  const langLoadedRef = useRef(true);
  useEffect(() => {
    if (langLoadedRef.current) { langLoadedRef.current = false; return; }
    void loadLiveContent(8000, currentLang);
  }, [currentLang]);
  // Keep the homepage editorial feed live when a reader leaves it open. The
  // first load above remains the fast path; this lightweight refresh only runs
  // on Home, pauses in hidden tabs, and respects the admin's auto-sync switch.
  useEffect(() => {
    if (activeTab !== 'gallery' || getHomepageSettings().articles?.autoSync === false) return;
    const refresh = () => {
      if (document.visibilityState === 'visible') void loadLiveContent(5000, currentLang);
    };
    const onVisibility = () => { if (document.visibilityState === 'visible') refresh(); };
    const timer = window.setInterval(refresh, 15_000);
    window.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', refresh);
    };
    // currentLang в зависимостях: иначе таймер продолжит опрашивать срез того
    // языка, который был активен при подписке.
  }, [activeTab, contentVersion, currentLang]);
  const languageOptions = getAvailableLanguages();
  /* Английский вернётся сам, как только читатель уйдёт со статьи, у которой есть
     свой переключатель: язык сайта целиком не должен застревать на испанском. */
  useEffect(() => {
    if (!ENGLISH_ONLY || currentLang === DEFAULT_LANGUAGE) return;
    const keep = selectedArticleId !== null && LANG_SWITCH_ARTICLES[selectedArticleId]?.includes(currentLang);
    if (!keep) setCurrentLang(DEFAULT_LANGUAGE);
  }, [selectedArticleId, currentLang]);
  useEffect(() => {
    try { localStorage.setItem('epris_language', currentLang); } catch { /* storage may be unavailable */ }
    const languageTags: Record<string, string> = { EN: 'en', RU: 'ru', UA: 'uk', TR: 'tr', DE: 'de', IT: 'it', ES: 'es', FR: 'fr' };
    document.documentElement.lang = languageTags[currentLang] || currentLang.toLowerCase();
  }, [currentLang]);
  const { items, articles, reviews } = getContentForLanguage(currentLang);
  const topics = useMemo(() => (isDailySite() ? new Map<string, Topic<Article>>() : buildTopics(articles)), [articles]);
  const homepageArchive = getHomepageArchive();
  const homepageArticles = homepageArticleFeed(articles);
  const homepageArticlePool = homepageArticlePoolSize(articles);
  /* Обзоров на главной столько же, сколько статей: три карточки – это превью,
     а не раздел. Главный обзор всегда среди них, иначе «Featured» на вкладке и
     на главной означали бы разное. */
  const homepageApolloReviews = useMemo(
    () => generalReviews(reviews).sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || articleTimestamp(b) - articleTimestamp(a) || Number(b.id) - Number(a.id)).slice(0, 6),
    [reviews],
  );
  const homepageReviews = useMemo(
    () => generalReviews(reviews)
      .sort((a, b) =>
        Number(Boolean(b.featured)) - Number(Boolean(a.featured))
        || articleTimestamp(b) - articleTimestamp(a)
        || Number(b.id) - Number(a.id)
      )
      .slice(0, HOMEPAGE_ARTICLE_PREVIEW_COUNT),
    [reviews],
  );
  const issueArchive = getIssueArchive(currentLang);
  const studio = getStudio();
  const defaultContent = getContentForLanguage(DEFAULT_LANGUAGE);
  /* Пока живой контент не пришёл, статью берём только из него.
     Запасная копия из сборки не знает о свежих правках видимости, поэтому
     статья, скрытая редакцией минуту назад, успевала мелькнуть на экране
     перед тем, как исчезнуть. Лучше показать пустой кадр на долю секунды,
     чем то, что читателю видеть не полагается. */
  const selectedArticle = selectedArticleId !== null
    ? articles.find((article) => article.id === selectedArticleId)
      || (contentLoadAttempted
        ? defaultContent.articles.find((article) => article.id === selectedArticleId) || null
        : null)
    : null;
  // Список статей приходит без текстов (?lite=1): у открытой статьи, если текста ещё нет, просим его сразу.
  useEffect(() => { if (selectedArticleId !== null) ensureArticleBody(selectedArticleId); }, [selectedArticleId, contentVersion]);
  // Поиск ищет и по текстам статей, а в бандле их нет: при поиске добираем.
  useEffect(() => { if (activeSearch) ensureAllArticleBodies(); }, [activeSearch, contentVersion]);
  const previewArticle = previewArticleId !== null
    ? articles.find((article) => article.id === previewArticleId)
      || (contentLoadAttempted
        ? defaultContent.articles.find((article) => article.id === previewArticleId) || null
        : null)
    : null;
  const links = useLinks(selectedArticleId !== null || selectedReviewId !== null || activeTopic !== null);
  const selectedReview = selectedReviewId !== null
    ? reviews.find((review) => review.id === selectedReviewId) || defaultContent.reviews.find((review) => review.id === selectedReviewId) || null
    : null;
  // Retry resolving /article/<slug> against live articles once they load – the
  // synchronous initial parse only had the stale bundled SLUG_MAP to check against.
  useEffect(() => {
    if (selectedArticleId !== null) return;
    const m = sitePath().match(/^\/article\/([^/]+)\/?$/);
    if (!m) return;
    const slug = decodeURIComponent(m[1]);
    if (/^\d+$/.test(slug)) return; // numeric ids already resolved by parsePath
    const match = defaultContent.articles.find((a) => getSlugForArticle(a) === slug);
    if (match) {
      setSelectedArticleId(match.id);
      setActiveTab('articles');
    }
  }, [defaultContent.articles, selectedArticleId]);
  // The same for /review/<slug>: a review published after the last release opened the list instead of itself.
  useEffect(() => {
    if (selectedReviewId !== null) return;
    const m = sitePath().match(/^\/review\/([^/]+)\/?$/);
    if (!m || /^\d+$/.test(m[1])) return;
    const slug = decodeURIComponent(m[1]);
    const match = defaultContent.reviews.find((r) => getSlugForReview(r) === slug);
    if (match) {
      setSelectedReviewId(match.id);
      setActiveTab('reviews');
    }
  }, [defaultContent.reviews, selectedReviewId]);
  // Only a genuine 404 once the live fetch has had its chance – otherwise a
  // fresh load would flash "not found" before the retry effect above can run.
  const articleSlugNotFound = contentLoadAttempted
    && selectedArticleId === null
    && /^\/article\/([^/]+)\/?$/.test(sitePath());
  /* Адрес указывает на конкретную статью, а её нет среди загруженных.
     Раньше этот случай ничего не рисовал: ArticleView не появлялся, и читатель
     оставался на списке статей – той самой вкладке, которую включил разбор
     адреса. Выглядит как «ссылка привела не туда», хотя на деле материал ещё
     едет (или не доехал). Разделяем два состояния честно: пока живой контент
     не ответил – ждём, после ответа – говорим, что не нашли. */
  const articleAwaitingContent = !contentLoadAttempted
    && !selectedArticle
    && (selectedArticleId !== null || articleLanding);
  /* The prerendered article stays while its address does: the app may still be loading, or the content server may not
     answer. It goes when the reader leaves for another page. */
  useEffect(() => {
    const boot = bootArticle();
    if (boot && !bootStillHere(boot)) dropBootArticle();
  });
  const holdForHero = articleLanding && hasPreviewToken() && !!selectedArticle && !landingHeroReady;
  // Any other way out of the article (a tag, a tab) ends the landing as well.
  const landingArticleSeen = useRef(false);
  useEffect(() => {
    if (selectedArticle) landingArticleSeen.current = true;
    else if (landingArticleSeen.current) setArticleLanding(false);
  }, [selectedArticle]);
  useEffect(() => {
    if (!holdForHero) return;
    const timer = window.setTimeout(() => setLandingHeroReady(true), 1500);
    return () => window.clearTimeout(timer);
  }, [holdForHero]);
  const articleIdNotFound = contentLoadAttempted
    && selectedArticleId !== null
    && !selectedArticle;
  // "Read also": the nearest by subject from links.json; until it is here, same-category articles first, then the
  // rest (newest ids first), excluding the one being read. Three cards max.
  /* Правая колонка статьи («More from EPRIS»): пять свежих материалов, кроме открытого и тех, что уже в «Related». */
  const moreArticles = selectedArticle
    ? orderArticles(generalArticles(articles)).filter((a) => a.id !== selectedArticle.id && !a.hideInList).slice(0, 8)
    : [];
  const byIds = (ids?: number[]) => (ids || []).map((id) => articles.find((a) => a.id === id)).filter((a): a is Article => Boolean(a)).slice(0, 3);
  const nearArticles = selectedArticle ? byIds(links?.near[selectedArticle.id]) : [];
  const relatedArticles = nearArticles.length === 3 ? nearArticles : selectedArticle
    ? [...articles]
        .filter((a) => a.id !== selectedArticle.id)
        .sort((a, b) => {
          const sameA = a.category === selectedArticle.category ? 1 : 0;
          const sameB = b.category === selectedArticle.category ? 1 : 0;
          return sameB - sameA || b.id - a.id;
        })
        .slice(0, 3)
    : [];
  const reviewArticles = selectedReview ? byIds(links?.reviews?.[selectedReview.id]) : [];
  const t = (key: string) => getTranslation(currentLang, key);
  const siteSettings = getSiteSettings();
  const daily = isDailySite();
  const baseBrandName = String(siteSettings.brandName || 'EPRIS').trim().slice(0, 32) || 'EPRIS';
  const brandName = daily ? 'daily' : baseBrandName;
  const publicationName = daily ? 'Daily' : (/journal/i.test(baseBrandName) ? baseBrandName : `${baseBrandName} Journal`);
  // The footer title/description in the CMS describe the journal; Daily has its own.
  const footerTitle = daily ? publicationName : (String(siteSettings.footerTitle || publicationName).trim() || publicationName);
  const footerDescription = daily ? DAILY_HOME_META.description : String(siteSettings.footerDescription || '').trim();
  const instagramUrl = safeExternalUrl(siteSettings.instagramUrl);
  const contactEmail = String(siteSettings.contactEmail || '').trim();
  const fallbackTab = VISIBILITY_TABS.find((tab) => isSectionEnabled(tab)) || 'gallery';
  const homepageLayout = getHomepageSettings().layout || {};
  const homepageDefaultSectionOrder: HomepageSectionKey[] = ['pics', 'articles', 'reviews', 'archive'];
  /* Порядок секций: сохранённый в админке – главный, но НОВАЯ секция должна
     встать на своё место по замыслу, а не в хвост.

     Наивное слияние «сохранённые, затем дефолтные» отправляло обзоры за архив:
     в сохранённом списке их просто нет, ведь он записан до их появления. Идём
     по дефолтному порядку и для каждой секции берём позицию из сохранённого,
     если она там есть; отсутствующие остаются там, где стоят по умолчанию. */
  const savedSectionOrder = (Array.isArray(homepageLayout.sectionOrder) ? homepageLayout.sectionOrder : [])
    .filter((section) => homepageDefaultSectionOrder.includes(section));
  const homepageSectionOrder = (() => {
    const known = homepageDefaultSectionOrder.filter((section) => savedSectionOrder.includes(section));
    const savedQueue = savedSectionOrder.filter((section) => known.includes(section));
    return homepageDefaultSectionOrder.map((section) => (
      known.includes(section) ? savedQueue.shift() as HomepageSectionKey : section
    ));
  })();
  const homepageSectionVisible = (section: string) => {
    // Обзоры на главной подчиняются той же галочке раздела, что и вкладка:
    // выключили раздел в админке – он исчезает целиком, а не наполовину.
    if (section === 'reviews' && !isSectionEnabled('reviews')) return false;
    // Reviews belong to the journal; EPRIS Daily is articles and interviews.
    if (section === 'reviews' && daily) return false;
    // Daily Picks (carousel and its archive) are hidden for now, 2026-11-09.
    if (section === 'pics' || section === 'archive') return false;
    return homepageLayout.visibility?.[section as HomepageSectionKey] !== false;
  };
  const homepageArticleLayout = homepageLayout.articles || {};
  const homepageArticleColumns = homepageArticleLayout.columns === 2 || homepageArticleLayout.columns === 3 ? homepageArticleLayout.columns : 1;
  const renderHomepageSection = (section: string) => {
    if (!homepageSectionVisible(section)) return null;
    if (section === 'pics') {
      return <GallerySection items={items} onImageClick={handleImageClick} currentLang={currentLang} t={t} />;
    }
    if (section === 'articles') {
      if (!homepageArticles.length) return null;
      // Daily opens straight on its list: no rule and no 180px gap above it on a phone.
      if (isApolloLook()) {
        return <section className="homepage-articles" aria-label={t('homepage.articlesTitle')}>
          <ApolloFront
            articles={orderArticles(generalArticles(articles)).filter((article) => !article.hideOnHome).slice(0, 19)}
            reviews={isSectionEnabled('reviews') ? homepageApolloReviews : []}
            onOpen={(article) => handleSelectArticle(article.id, article)}
            onOpenReview={handleSelectReview}
            onAllArticles={homepageArticlePool > 19 ? () => openSection('articles') : undefined}
            onAllReviews={isSectionEnabled('reviews') && generalReviews(reviews).length > 6 ? () => openSection('reviews') : undefined}
            t={t}
          />
        </section>;
      }
      return <section className={daily ? "homepage-articles pt-2 sm:pt-6" : "homepage-articles mt-12 border-t border-[rgb(var(--c-accent-rgb)_/_0.24)] pt-10 sm:mt-16 sm:pt-12"} aria-labelledby="homepage-articles-title">
        <div className="mb-8 flex flex-col gap-2 border-b border-[rgb(var(--c-accent-rgb)_/_0.24)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[rgb(var(--c-accent-rgb)_/_0.5)]">{daily ? 'Daily / editorial' : t('homepage.articlesEyebrow')}</p>
            <h2 id="homepage-articles-title" className="mt-2 font-crimson text-3xl text-[var(--c-accent)] sm:text-4xl">{t('homepage.articlesTitle')}</h2>
          </div>
          {!daily && <p className="max-w-[34ch] font-serif text-sm leading-relaxed text-[rgb(var(--c-accent-rgb)_/_0.68)] sm:text-right">{t('homepage.articlesDescription')}</p>}
        </div>
        <ArticlesSection
          articles={homepageArticles}
          onArticleClick={(article) => handleSelectArticle(article.id, article)}
          onArticlePreview={handlePreviewArticle}
          t={t}
          showDescription={homepageArticleLayout.showDescription !== false}
          showPreview={homepageArticleLayout.showPreview !== false}
          showReadAll={homepageArticleLayout.showReadAll !== false}
          columns={homepageArticleColumns}
        />
        {/* Выход в раздел статей стоит там, где превью заканчивается, и только
            если за ним действительно что-то есть: кнопка «все материалы» под
            полным списком обманывала бы. */}
        {homepageArticlePool > homepageArticles.length && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => openSection('articles')}
              className="font-mono text-[11px] uppercase tracking-[0.2em] border border-[var(--c-accent)] rounded-full px-7 py-3 text-[var(--c-accent)] transition-colors hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)]"
            >
              {t('homepage.discoverAll')}
            </button>
          </div>
        )}
      </section>;
    }
    /* ОБЗОРЫ СРАЗУ ПОСЛЕ СТАТЕЙ.

       До сих пор они жили только на своей вкладке, и с главной о них нельзя
       было узнать. Теперь три свежих текста, выход в архив статей и следом
       обзоры – главная читается как оглавление номера, а не как одна лента. */
    if (section === 'reviews') {
      if (isApolloLook()) return null;
      if (!homepageReviews.length) return null;
      return <section className="homepage-reviews mt-12 border-t border-[rgb(var(--c-accent-rgb)_/_0.24)] pt-10 sm:mt-16 sm:pt-12" aria-labelledby="homepage-reviews-title">
        <div className="mb-8 flex flex-col gap-2 border-b border-[rgb(var(--c-accent-rgb)_/_0.24)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[rgb(var(--c-accent-rgb)_/_0.5)]">{t('homepage.reviewsEyebrow')}</p>
            <h2 id="homepage-reviews-title" className="mt-2 font-crimson text-3xl text-[var(--c-accent)] sm:text-4xl">{t('homepage.reviewsTitle')}</h2>
          </div>
          <p className="max-w-[34ch] font-serif text-sm leading-relaxed text-[rgb(var(--c-accent-rgb)_/_0.68)] sm:text-right">{t('homepage.reviewsDescription')}</p>
        </div>
        <ReviewsSection reviews={homepageReviews} t={t} onReviewClick={handleSelectReview} />
        {generalReviews(reviews).length > homepageReviews.length && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => openSection('reviews')}
              className="font-mono text-[11px] uppercase tracking-[0.2em] border border-[var(--c-accent)] rounded-full px-7 py-3 text-[var(--c-accent)] transition-colors hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)]"
            >
              {t('homepage.allReviews')}
            </button>
          </div>
        )}
      </section>;
    }
    if (section === 'archive') {
      return <DailyPicksArchive archive={homepageArchive} items={items} onImageClick={handleImageClick} currentLang={currentLang} t={t} />;
    }
    return null;
  };

  useEffect(() => {
    const topic = activeTopic ? topics.get(activeTopic) : undefined;
    const topicMeta: TopicMeta = activeTopic === null ? null : {
      slug: activeTopic,
      name: topic ? topic.name : '',
      count: activeTopic ? (topic ? topic.articles.length : 0) : topics.size,
      articleUrls: activeTopic
        ? (topic ? topic.articles.map((a) => `${siteOrigin()}/article/${getSlugForArticle(a)}/`) : [])
        : topicsBySize(topics).map((tp) => `${siteOrigin()}/topic/${tp.slug}/`),
    };
    updateMetaTags(selectedArticle, selectedReview, activeTab, activeSearch, siteSettings, selectedArticle || selectedReview || activeSearch ? null : topicMeta, articleIdNotFound || articleSlugNotFound);
  }, [selectedArticle, selectedReview, activeTab, activeSearch, activeTopic, topics, contentVersion, articleIdNotFound, articleSlugNotFound]);


  const handleImageClick = useCallback((src: string, alt: string, description?: string, title?: string) => {
    setLightboxImage({ src, alt, description, title });
  }, []);

  const navigate = useCallback((path: string) => {
    window.history.pushState({ epris: 1 }, '', path);
  }, []);
  /* Закрытие статьи или обзора. Если читатель пришёл по прямой ссылке (из
     мессенджера, Instagram), это единственная запись в истории: кнопка «назад»
     подменяет её списком, а не добавляет новую. Иначе системное «назад» после
     нашей кнопки снова открывало ту же статью, и казалось, что кнопка не
     работает. Если в статью пришли с самого сайта, всё как раньше. */
  const navigateAway = useCallback((path: string) => {
    if (window.history.state && window.history.state.epris) window.history.pushState({ epris: 1 }, '', path);
    else window.history.replaceState(null, '', path);
  }, []);

  const handleSearch = useCallback((q: string) => {
    const normalizedQuery = q.trim().replace(/\s+/g, ' ').slice(0, 120);
    if (!normalizedQuery) return;
    setActiveSearch(normalizedQuery);
    setActiveTopic(null);
    setSelectedArticleId(null);
    setPreviewArticleId(null);
    setActiveTab('gallery');
    navigate(`/search?q=${encodeURIComponent(normalizedQuery)}`);
  }, [navigate]);

  const handleSetTab = useCallback((tab: string) => {
    const managedTab = VISIBILITY_TABS.includes(tab as VisibilitySectionKey) ? tab as VisibilitySectionKey : null;
    const target = managedTab && !isSectionEnabled(managedTab) ? fallbackTab : tab;
    setActiveTab(target);
    setSelectedArticleId(null);
    setPreviewArticleId(null);
    setSelectedReviewId(null);
    setActiveSearch('');
    setActiveTopic(null);
    setPassportCode(undefined);
    navigate(target === 'gallery' ? '/' : `/${target}`);
  }, [fallbackTab, navigate]);

  /* A topic page, or the /topic/ index for ''. Tags under an article open the topic when it has a page,
     the site search otherwise. */
  const handleOpenTopic = useCallback((slug: string) => {
    setActiveTopic(slug);
    setActiveSearch('');
    setSelectedArticleId(null);
    setPreviewArticleId(null);
    setSelectedReviewId(null);
    setActiveTab('articles');
    navigate(slug ? `/topic/${slug}/` : '/topic/');
    window.scrollTo(0, 0);
  }, [navigate]);
  const handleTagClick = useCallback((tag: string) => {
    const slug = topicSlug(tag);
    if (slug && topics.has(slug)) handleOpenTopic(slug);
    else handleSearch(tag);
  }, [topics, handleOpenTopic, handleSearch]);
  const tagHref = useCallback((tag: string) => {
    const slug = topicSlug(tag);
    return slug && topics.has(slug) ? `/topic/${slug}/` : undefined;
  }, [topics]);

  /* Переход из превью в раздел ведёт к началу раздела.

     Кнопка стоит глубоко на главной, и без прокрутки человек оказывался в
     середине списка статей – ровно там, где была кнопка. Выглядит так, будто
     ничего не произошло, только пропала половина страницы.

     Тонкость в двух вещах, и обе видны только на собранной странице.

     Первая: в html стоит `scroll-behavior: smooth`, поэтому behavior 'auto'
     означает не «мгновенно», а «как задано в CSS» – читателя плавно везло
     через полстраницы, и переход выглядел как долгая поездка вместо смены
     раздела. Нужен явный 'instant'.

     Вторая: одного requestAnimationFrame мало – в этот момент новый раздел ещё
     не отрисован, страница короткая, и прокрутка проходит вхолостую. Поэтому
     тот же мгновенный переход повторяется после отрисовки. */
  const scrollToTop = useCallback(() => {
    const jump = () => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    jump();
    window.requestAnimationFrame(jump);
    window.setTimeout(jump, 180);
  }, []);

  const openSection = useCallback((tab: string) => {
    handleSetTab(tab);
    scrollToTop();
  }, [handleSetTab, scrollToTop]);

  const handleHome = useCallback(() => {
    handleSetTab('gallery');
    // Та же болезнь, что и у перехода в раздел: возврат домой с середины
    // длинной страницы якорение прокрутки отматывало обратно.
    scrollToTop();
  }, [handleSetTab, scrollToTop]);

  const handleSelectArticle = useCallback((id: number, article?: Article) => {
    setPreviewArticleId(null);
    setSelectedArticleId(id);
    if (article) {
      navigate(`/article/${getSlugForArticle(article)}`);
    } else {
      const a = defaultContent.articles.find(a => a.id === id);
      navigate(`/article/${a ? getSlugForArticle(a) : id}`);
    }
  }, [navigate, defaultContent.articles]);

  const handleCloseArticle = useCallback(() => {
    setArticleLanding(false);
    setSelectedArticleId(null);
    navigateAway(activeTopic !== null ? (activeTopic ? `/topic/${activeTopic}/` : '/topic/') : activeTab === 'gallery' ? '/' : `/${activeTab}`);
  }, [activeTab, activeTopic, navigateAway]);
  const handlePreviewArticle = useCallback((article: Article) => {
    setPreviewArticleId(article.id);
  }, []);
  const handleCloseArticlePreview = useCallback(() => {
    setPreviewArticleId(null);
  }, []);
  const handleSelectReview = useCallback((review: Review) => {
    setPreviewArticleId(null);
    setSelectedArticleId(null);
    setSelectedReviewId(review.id);
    setActiveTab('reviews');
    navigate(`/review/${getSlugForReview(review)}`);
  }, [navigate]);
  const handleCloseReview = useCallback(() => {
    setSelectedReviewId(null);
    navigateAway('/reviews');
  }, [navigateAway]);

  useEffect(() => {
    const onPopState = () => {
      setArticleLanding(false);
      const parsed = parsePath(sitePath(), window.location.search);
      if (/^\/(?:library|materie)\/?$/.test(sitePath())) {
        window.history.replaceState(null, '', '/articles');
      }
      setActiveSearch(parsed.searchQuery || '');
      setActiveTopic(parsed.topic ?? null);
      if (parsed.articleId !== undefined) {
        setSelectedArticleId(parsed.articleId);
        setActiveTab('articles');
        setPassportCode(undefined);
      } else {
        setSelectedArticleId(null);
        setSelectedReviewId(parsed.reviewId ?? null);
        setActiveTab(parsed.tab || 'gallery');
        setPassportCode(parsed.passportCode);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (/^\/(?:library|materie)\/?$/.test(sitePath())) {
      window.history.replaceState(null, '', '/articles');
    }
    if (initialRoute.articleId !== undefined) {
      const slug = sitePath().match(/\/article\/(\d+)$/);
      if (slug) {
        const a = defaultContent.articles.find(a => a.id === initialRoute.articleId);
        if (a) {
          window.history.replaceState(null, '', `/article/${getSlugForArticle(a)}`);
        }
      }
    }
    // Same upgrade for the numeric review URLs that are already out there.
    // The static landing pages are directories, so the server hands the reader
    // /review/1/ with a trailing slash – match it or the address bar keeps the id.
    if (initialRoute.reviewId !== undefined && /\/review\/\d+\/?$/.test(sitePath())) {
      const r = defaultContent.reviews.find((review) => review.id === initialRoute.reviewId);
      if (r) window.history.replaceState(null, '', `/review/${getSlugForReview(r)}`);
    }
  }, []);

  // Visibility is loaded live from the CMS. If an editor disables the route
  // currently open in a reader's browser, move to the first enabled section
  // instead of leaving a blank or stale page behind.
  useEffect(() => {
    if (!VISIBILITY_TABS.includes(activeTab as VisibilitySectionKey)) return;
    if (isSectionEnabled(activeTab as VisibilitySectionKey)) return;
    setActiveTab(fallbackTab);
    setSelectedArticleId(null);
    setActiveSearch('');
    setActiveTopic(null);
    setPassportCode(undefined);
    window.history.replaceState(null, '', fallbackTab === 'gallery' ? '/' : `/${fallbackTab}`);
  }, [activeTab, contentVersion, fallbackTab]);

  /* Two editions, one build. A journal section opened on daily.eprisjournal.com
     (/reviews, /studio, a review…) belongs to the journal: send the reader
     there with the same address instead of showing an empty Daily page. */
  useEffect(() => {
    if (!daily) return;
    const onJournalOnlyTab = activeTab !== 'gallery' && !DAILY_TABS.includes(activeTab as VisibilitySectionKey)
      && activeTab !== 'articles';
    if (onJournalOnlyTab || selectedReviewId !== null) {
      window.location.replace(`${EDITION_ORIGIN.main}${window.location.pathname}${window.location.search}`);
    }
  }, [daily, activeTab, selectedReviewId]);

  /* A piece of the other edition opened on this host (an old link, a share
     from the wrong domain): move to the host it belongs to. Checked only once
     live content has answered, the same moment "not found" would show. */
  const articleInOtherEdition = (articleIdNotFound || articleSlugNotFound)
    ? findArticleInOtherEdition((a) => {
      if (selectedArticleId !== null) return Number(a.id) === Number(selectedArticleId);
      const m = sitePath().match(/^\/article\/([^/]+)\/?$/);
      return Boolean(m) && (entrySlug(a) === decodeURIComponent(m![1]) || generateSlug(a.title) === decodeURIComponent(m![1]));
    })
    : null;
  useEffect(() => {
    if (!articleInOtherEdition) return;
    const target = EDITION_ORIGIN[articleEdition(articleInOtherEdition)];
    window.location.replace(`${target}${lookPath(`/article/${entrySlug(articleInOtherEdition) || articleInOtherEdition.id}`)}${window.location.search}`);
  }, [articleInOtherEdition]);

  const routeKey = activeSearch ? `search-${activeSearch}` : activeTopic !== null ? `topic-${activeTopic}` : activeTab;
  const previousRouteKey = useRef(routeKey);
  const routeDirection = routePosition(routeKey) >= routePosition(previousRouteKey.current) ? 1 : -1;
  useEffect(() => {
    previousRouteKey.current = routeKey;
  }, [routeKey]);

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[var(--c-bg)] text-[var(--c-accent)] selection:bg-[var(--c-gold)] selection:text-white">
      <NavBar
        activeTab={activeTab}
        setActiveTab={handleSetTab}
        onHome={handleHome}
        currentLang={currentLang}
        setCurrentLang={setCurrentLang}
        t={t}
        languages={languageOptions}
        onSearch={handleSearch}
        brandName={brandName}
      />

      <RouteTransition routeKey={routeKey} direction={routeDirection}>
      <div className="under-article">
        {activeTab === 'issue' ? (
          <LazyTab>
            {isApolloLook() && (
              <div className="apollo-issue-mast max-w-[1600px] mx-auto px-4 sm:px-8 md:px-16">
                <ApolloMasthead home={false} title={t('nav.issue')} brandName={brandName} onHome={handleHome} />
              </div>
            )}
            <IssuePage archive={issueArchive} t={t} lang={currentLang} onArticleClick={(article) => handleSelectArticle(article.id, article)} onOpenArticleId={(id) => handleSelectArticle(id)} />
          </LazyTab>
        ) : activeTab === 'design' ? (
          <LazyTab>
            <DesignPage lang={currentLang} />
          </LazyTab>
        ) : activeTab === 'studio' ? (
          <LazyTab>
            <StudioPage studio={studio} t={t} />
          </LazyTab>
        ) : activeTab === 'radio' ? (
          <LazyTab>
            <RadioPage t={t} />
          </LazyTab>
        ) : activeTab === 'podcasts' ? (
          <LazyTab>
            <PodcastsPage t={t} />
          </LazyTab>
        ) : activeTab === 'form' ? (
          <LazyTab>
            <FormPage slug={formSlug || ''} token={formToken || undefined} />
          </LazyTab>
        ) : activeTab === 'passport' ? (
          <LazyTab>
            <PassportPage viewCode={passportCode ?? null} onBack={() => handleSetTab('gallery')} />
          </LazyTab>
        ) : (
          <main className="site-main max-w-[1600px] mx-auto px-4 sm:px-8 md:px-16 pb-8 sm:pb-12 md:pb-24">
            {isApolloLook() && !activeSearch && activeTopic === null && (activeTab === 'gallery' || activeTab === 'articles' || activeTab === 'reviews' || activeTab === 'about') && (
              <ApolloMasthead
                covered={Boolean(selectedArticle || selectedReview)}
                home={activeTab === 'gallery'}
                title={activeTab === 'articles' ? t('nav.articles') : activeTab === 'reviews' ? t('nav.reviews') : activeTab === 'about' ? t('nav.about') : ''}
                brandName={brandName}
                onHome={handleHome}
              />
            )}
            {activeSearch ? (
              <SafePart label="результаты поиска">
              <SearchResults
                query={activeSearch}
                articles={articles}
                items={items}
                reviews={reviews}
                onClear={() => { setActiveSearch(''); setActiveTopic(null); navigate(activeTab === 'gallery' ? '/' : `/${activeTab}`); }}
                onArticleClick={(article) => handleSelectArticle(article.id, article)}
                onItemClick={(item) => { setActiveSearch(''); handleSetTab('gallery'); setSelectedGalleryItem(item); }}
                onGoToTab={handleSetTab}
                onSearch={handleSearch}
                t={t}
                lang={currentLang}
              />
              </SafePart>
            ) : activeTopic !== null ? (
              <SafePart label="тема">
              <TopicPage
                slug={activeTopic}
                topics={topics}
                across={piecesOf(links, links?.topics?.[activeTopic || ''])}
                now={links?.topicsNow?.[activeTopic || ''] || []}
                onArticleClick={(article) => handleSelectArticle(article.id, article)}
                onOpenTopic={handleOpenTopic}
                onAllArticles={() => handleSetTab('articles')}
              />
              </SafePart>
            ) : (
              <>
                {activeTab === 'gallery' && (
                  <>{homepageSectionOrder.map((section) => (
                    /* Каждая секция главной отделена: сломанная карусель не
                       должна забирать с собой ленту статей и подвал. */
                    <SafePart key={section} label={`секция ${section}`} silent>
                      <div className="contents">{renderHomepageSection(section)}</div>
                    </SafePart>
                  ))}</>
                )}
                {activeTab === 'articles' && <ArticlesSection articles={generalArticles(articles)} onArticleClick={(article) => handleSelectArticle(article.id, article)} t={t} />}
                {activeTab === 'reviews' && <ReviewsSection reviews={generalReviews(reviews)} t={t} onReviewClick={handleSelectReview} />}
                {activeTab === 'about' && <AboutSection t={t} currentLang={currentLang} onOpenManifest={() => handleSetTab('manifest')} />}
                {activeTab === 'manifest' && <ManifestPage t={t} currentLang={currentLang} />}
              </>
            )}
          </main>
        )}

        {activeTab !== 'issue' && activeTab !== 'design' && activeTab !== 'museum' && activeTab !== 'studio' && activeTab !== 'radio' && activeTab !== 'podcasts' && activeTab !== 'passport' && <SiteFooter
          lang={currentLang}
          title={footerTitle}
          description={footerDescription}
          publicationName={publicationName}
          rights={t('footer.rights')}
          instagramUrl={instagramUrl ?? undefined}
          contactEmail={contactEmail || 'eprisjournal@outlook.com'}
          links={(daily
            ? [['articles', t('nav.articles')], ['about', t('nav.about')], ['museum', 'Museum']]
            : [['articles', t('nav.articles')], ['reviews', t('nav.reviews')], ['issue', t('nav.issue')], ['about', t('nav.about')], ['museum', 'Museum']]) as [string, string][]}
          onNavigate={handleSetTab}
        />}
      </div>
      </RouteTransition>
      
      <AnimatePresence initial={false}>
      </AnimatePresence>

      <AnimatePresence>
        {previewArticle && (
          <ArticlePreviewDialog
            article={previewArticle}
            onClose={handleCloseArticlePreview}
            onReadFull={() => handleSelectArticle(previewArticle.id, previewArticle)}
            onImageClick={handleImageClick}
            t={t}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedArticle && (
          <ArticleView article={selectedArticle} instant={articleLanding} onHeroReady={() => setLandingHeroReady(true)} related={relatedArticles} across={piecesOf(links, links?.across[selectedArticle.id])} now={links?.now?.[selectedArticle.id]} more={moreArticles} onArticleClick={(a) => handleSelectArticle(a.id, a)} onTagClick={handleTagClick} tagHref={tagHref} onClose={handleCloseArticle} onImageClick={handleImageClick} t={t} currentLang={currentLang} setCurrentLang={setCurrentLang} languages={languageOptions} />
        )}
      </AnimatePresence>
      <AnimatePresence>{selectedReview && <ReviewView review={selectedReview} related={reviewArticles} onArticleClick={(a) => { setSelectedReviewId(null); handleSelectArticle(a.id, a); }} t={t} onClose={handleCloseReview} currentLang={currentLang} setCurrentLang={setCurrentLang} languages={languageOptions} />}</AnimatePresence>

      {/* Материал ещё едет: адрес указывает на статью, живой контент не ответил.
          Без этого экрана читатель видел список статей и решал, что ссылка
          сломана. */}
      <AnimatePresence>
        {(articleAwaitingContent || holdForHero) && !bootArticle() && (
          <motion.div
            key="article-waiting"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0 } }}
            className="fixed inset-0 z-[70] bg-[var(--c-bg)] flex items-center justify-center px-6"
          >
            {/* The words come only if the wait is a real one. */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 0.3 }} className="text-center max-w-md">
              <p className="font-mono text-xs uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.5)] mb-4">EPRIS</p>
              <h1 className="font-display text-2xl sm:text-3xl text-[var(--c-accent)] mb-4">{t('article.loading')}</h1>
              <p className="font-serif text-[rgb(var(--c-accent-rgb)_/_0.7)]">{t('article.loading.body')}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {articleIdNotFound && !articleInOtherEdition && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[var(--c-bg)] flex items-center justify-center px-6"
          >
            <div className="text-center max-w-md">
              <p className="font-mono text-xs uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.5)] mb-4">404</p>
              <h1 className="font-display text-3xl sm:text-4xl text-[var(--c-accent)] mb-4">{t('article.notFound')}</h1>
              <p className="font-serif text-[rgb(var(--c-accent-rgb)_/_0.7)] mb-8">{t('article.notFound.body')}</p>
              <div className="flex flex-wrap gap-3 justify-center">
                {/* Чаще всего это не сломанная ссылка, а неудачная загрузка:
                    повтор возвращает материал, не заставляя искать его руками. */}
                <button
                  type="button"
                  onClick={() => { setContentLoadAttempted(false); void loadLiveContent(25000).finally(() => setContentLoadAttempted(true)); }}
                  className="font-mono text-xs uppercase tracking-widest border border-[var(--c-accent)] rounded-full px-6 py-3 hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] transition-colors"
                >
                  {t('article.retry')}
                </button>
                <button
                  type="button"
                  onClick={() => { window.history.replaceState(null, '', '/articles'); setSelectedArticleId(null); setActiveTab('articles'); }}
                  className="font-mono text-xs uppercase tracking-widest border border-[rgb(var(--c-accent-rgb)_/_0.24)] rounded-full px-6 py-3 hover:border-[var(--c-accent)] transition-colors"
                >
                  {t('article.backToArticles')}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {articleSlugNotFound && !articleInOtherEdition && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[var(--c-bg)] flex items-center justify-center px-6"
          >
            <div className="text-center max-w-md">
              <p className="font-mono text-xs uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.5)] mb-4">404</p>
              <h1 className="font-display text-3xl sm:text-4xl text-[var(--c-accent)] mb-4">{t('article.notFound')}</h1>
              <p className="font-serif text-[rgb(var(--c-accent-rgb)_/_0.7)] mb-8">{t('article.notFound.body')}</p>
              <button
                type="button"
                onClick={() => { window.history.replaceState(null, '', '/articles'); setActiveTab('articles'); }}
                className="font-mono text-xs uppercase tracking-widest border border-[var(--c-accent)] rounded-full px-6 py-3 hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)] transition-colors"
              >
                {t('article.backToArticles')}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {lightboxImage && (
          <ImageLightbox
            src={lightboxImage.src}
            alt={lightboxImage.alt}
            title={lightboxImage.title}
            description={lightboxImage.description}
            onClose={() => setLightboxImage(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedGalleryItem && (
          <GalleryItemView
            item={selectedGalleryItem}
            onClose={() => setSelectedGalleryItem(null)}
            articles={articles}
            onReadArticle={(a) => { setSelectedGalleryItem(null); handleSelectArticle(a.id, a); }}
          />
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}
