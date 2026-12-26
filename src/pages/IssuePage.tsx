import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, BookOpen, ArrowRight } from 'lucide-react';
import type { Article, Issue } from '../data';
import { SupportJournal } from '../components/SupportJournal';
import { EDITIONS, EditionReader, editionWords, pageFromHash, pageSrc, useEditionManifest } from './EditionReader';
import type { EditionManifest } from './EditionReader';
import { isQuiet } from '../lib/quiet';

const COVER_BASE =
  'https://raw.githubusercontent.com/eprisj/eprisj.github.io/main/%D1%81over';

const ARTICLE_COVERS: Record<number, string> = {
  8: `${COVER_BASE}/cover_hover.jpg`,
  9: `${COVER_BASE}/cover_treshold.jpg`,
};

function coverFor(article: Article): string | null {
  if (ARTICLE_COVERS[article.id]) return ARTICLE_COVERS[article.id];
  if (article.imageUrl) return article.imageUrl;
  return null;
}

export function IssuePage({
  archive,
  t,
  onArticleClick,
  onOpenArticleId,
  lang = 'EN',
}: {
  archive: { issue: Issue; articles: Article[] }[];
  t: (key: string) => string;
  onOpenArticleId?: (id: number) => void;
  lang?: string;
  /* Материал выпуска открывается по клику. Раньше карточка носила
     cursor-pointer и подсвечивалась при наведении, но не делала ничего:
     обещание без действия. */
  onArticleClick?: (article: Article) => void;
}) {
  const edition = EDITIONS[0];
  const { manifest, status: editionStatus } = useEditionManifest(edition.base);
  const [readerPage, setReaderPage] = useState<number | null>(() => pageFromHash());
  const w = editionWords(lang);
  useEffect(() => {
    const onHash = () => { const p = pageFromHash(); if (p) setReaderPage(p); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const [selectedId, setSelectedId] = useState<number>(archive[0]?.issue.id);
  const selected = archive.find((entry) => entry.issue.id === selectedId) || archive[0];
  const { issue, articles } = selected;
  const otherIssues = archive.filter((entry) => entry.issue.id !== issue.id);
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  const handleDownload = async () => {
    setStatus('loading');
    try {
      const [{ pdf }, { MagazinePDF }, { createElement }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('./MagazinePDF'),
        import('react'),
      ]);

      const baseUrl = window.location.origin;
      const element = createElement(MagazinePDF, { issue, articles, baseUrl, t });
      const blob = await pdf(element as Parameters<typeof pdf>[0]).toBlob();

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeName = (issue.name || 'EPRIS_Issue').replace(/\s+/g, '_');
      a.download = `EPRIS_${safeName}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatus('done');
      setTimeout(() => setStatus('idle'), 3000);
    } catch (err) {
      console.error('PDF generation failed:', err);
      setStatus('error');
      setTimeout(() => setStatus('idle'), 4000);
    }
  };

  // Build the PDF contents list dynamically from the issue's articles.
  const contentsRows: { num: string; label: string }[] = [
    { num: '01', label: t('issue.coverLabel') },
    { num: '02', label: t('pdf.contents') },
  ];
  let n = 3;
  articles.forEach((article) => {
    contentsRows.push({ num: String(n++).padStart(2, '0'), label: `${t('issue.tocCover')} · ${article.title}` });
    contentsRows.push({ num: String(n++).padStart(2, '0'), label: `${t('issue.tocArticle')} · ${article.title}` });
  });

  /* Страница выпуска говорит тем же языком, что и «Статьи» с «Обзорами»:
     колонка max-w-4xl, сплошные рамки вместо теней и градиентов, один вид
     служебной подписи. До этого здесь жил отдельный диалект – скруглённые
     пилюли рядом с прямоугольными кнопками, размытая обложка-подложка с
     золотым радиальным градиентом, декоративные рамки вокруг обложки и
     коробка с тенью под оглавлением, – и на фоне остальных страниц он
     читался как чужая вёрстка. Вертикальные отступы срезаны примерно
     вдвое: воздух был рассчитан на десяток материалов, а выпуск обычно
     состоит из двух-трёх. */
  const detail = (
    <>

      {/* Шапка выпуска.
          Типографика собрана в один ритм: тонкая линия и разрядка над номером
          выпуска, крупный титул, курсивный подзаголовок сразу под ним и пара
          одинаковых по весу кнопок. Прежде здесь спорили три разных приёма –
          зажатый трекинг титула (-0.045em), подзаголовок в отрыве от него и
          две кнопки с рамками разной насыщенности, из-за чего вторая читалась
          как отключённая. */}
      <div className="border-b border-[rgb(var(--c-accent-rgb)_/_0.14)]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 py-12 sm:py-16 grid gap-10 sm:gap-14 sm:grid-cols-[1fr_minmax(190px,240px)] sm:items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-[rgb(var(--c-accent-rgb)_/_0.5)] mb-6">
              <span className="w-8 border-t border-[rgb(var(--c-accent-rgb)_/_0.24)]" aria-hidden="true" />
              {issue.season || t('issue.edition')}
            </p>
            <h1
              style={{ fontFamily: 'var(--font-display)', fontWeight: 400 }}
              className="text-[clamp(38px,6.2vw,72px)] leading-[0.96] tracking-[-0.015em] text-[var(--c-accent)] text-balance"
            >
              {issue.name}
            </h1>
            {issue.tagline && (
              <p className="text-xl md:text-[26px] font-courier text-[rgb(var(--c-accent-rgb)_/_0.62)] mt-3 leading-snug">
                {issue.tagline}
              </p>
            )}
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[rgb(var(--c-accent-rgb)_/_0.42)] mt-6">
              {t('issue.edition')}{issue.number ? ` · ${issue.number}` : ''}
            </p>
            <div className="flex flex-wrap items-stretch gap-3 mt-7">
              <DownloadButton status={status} onDownload={handleDownload} t={t} />
              <a
                href="#issue-contents"
                className="inline-flex items-center gap-2 border border-[var(--c-accent)] px-6 py-3 font-mono text-[10px] uppercase tracking-widest text-[var(--c-accent)] transition-colors hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)]"
              >
                {t('issue.contents')}
                <ArrowRight size={13} aria-hidden="true" />
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            /* Обложку показываем и на телефоне: это главный образ выпуска, а
               прятать его на самом ходовом экране странно. */
            className="order-first sm:order-none w-40 sm:w-auto"
          >
            <div className="aspect-[3/4] overflow-hidden border border-[rgb(var(--c-accent-rgb)_/_0.24)]">
              <img
                src={issue.coverUrl}
                alt={`${issue.name} – ${issue.season}`}
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Письмо редактора */}
      {(() => {
        const heading = (issue.letterHeading || '').trim() || t('issue.letter.heading');
        const body = (issue.letterBody || '').trim() || t('issue.letter.body');
        if (!heading && !body) return null;
        return (
          <div className="border-b border-[rgb(var(--c-accent-rgb)_/_0.14)]">
            <div className="max-w-4xl mx-auto px-5 sm:px-8 py-9 md:py-12">
              <p className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.55)] mb-4">
                {t('pdf.letter.kicker')}
              </p>
              <h2 className="text-2xl md:text-3xl font-courier text-[var(--c-accent)] leading-snug mb-5">
                {heading}
              </h2>
              {body.split('\n\n').map((paragraph, i) => (
                <p key={i} className="font-serif text-base md:text-lg text-[rgb(var(--c-accent-rgb)_/_0.75)] leading-relaxed mb-4 max-w-2xl">
                  {paragraph}
                </p>
              ))}
              <p className="text-lg font-courier text-[var(--c-accent)] mt-6">
                {(issue.letterSignature || '').trim() || 'Mariia Ivanova'}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.4)] mt-1">
                {t('issue.letter.role')}
              </p>
            </div>
          </div>
        );
      })()}

      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-9 md:py-12">

        {/* Материалы выпуска */}
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[rgb(var(--c-accent-rgb)_/_0.14)] pb-4 mb-8">
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 430 }} className="text-2xl md:text-4xl tracking-[-0.03em] text-[var(--c-accent)]">
            {t('issue.inThisIssue')}
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.45)]">
            {articles.length} {articles.length === 1 ? t('issue.story') : t('issue.stories')}
          </span>
        </div>

        {/* Карточка материала повторяет карточку в «Статьях»: рамка, квадрат
            изображения слева, текст справа. */}
        <div className="space-y-5 mb-10">
          {articles.map((article, index) => {
            const cover = coverFor(article);
            return (
              <motion.article
                key={article.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-6%' }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                onClick={onArticleClick ? () => onArticleClick(article) : undefined}
                onKeyDown={onArticleClick ? (event) => {
                  if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onArticleClick(article); }
                } : undefined}
                role={onArticleClick ? 'button' : undefined}
                tabIndex={onArticleClick ? 0 : undefined}
                aria-label={onArticleClick ? `${t('read.article')}: ${article.title}` : undefined}
                className={`group border border-[var(--c-accent)] grid grid-cols-1 sm:grid-cols-[minmax(0,190px)_1fr] items-stretch overflow-hidden ${onArticleClick ? 'cursor-pointer transition-colors hover:bg-[rgb(var(--c-accent-rgb)_/_0.04)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-gold)]' : ''}`}
              >
                {/* Раньше картинка занимала 42% ширины квадратом и задавала высоту
                    всей карточке: под коротким анонсом оставалось полполосы пустоты,
                    а «Read article» уезжал далеко вниз от текста. Теперь колонка
                    обложки узкая и тянется по высоте текста, а не наоборот. */}
                <div className="h-56 sm:h-auto overflow-hidden bg-[#E8DED5]">
                  {cover ? (
                    <img
                      src={cover}
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <BookOpen size={22} className="text-[rgb(var(--c-accent-rgb)_/_0.3)]" />
                    </div>
                  )}
                </div>
                <div className="flex flex-col p-4 sm:p-5">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.55)] mb-2">
                    {article.category}
                  </span>
                  <h3 className="font-display text-xl md:text-2xl text-[var(--c-accent)] leading-tight mb-3">
                    {article.title}
                  </h3>
                  <p className="font-serif text-sm md:text-base text-[rgb(var(--c-accent-rgb)_/_0.62)] leading-relaxed">
                    {article.excerpt}
                  </p>
                  <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.4)]">
                      {article.author} · {article.date}
                    </p>
                    {onArticleClick && (
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.55)] inline-flex items-center gap-1 transition-colors group-hover:text-[var(--c-accent)]">
                        {t('read.article')}
                        <ArrowRight size={12} aria-hidden="true" />
                      </span>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Оглавление PDF и загрузка */}
        <div id="issue-contents" className="border-t border-[rgb(var(--c-accent-rgb)_/_0.14)] pt-8">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.55)] mb-5 flex items-center gap-2">
            <BookOpen size={12} aria-hidden="true" />
            {t('issue.contents')}
          </p>
          <ol className="mb-8">
            {contentsRows.map(({ num, label }) => (
              <li key={num} className="flex items-baseline gap-4 border-b border-[rgb(var(--c-accent-rgb)_/_0.12)] py-2.5">
                <span className="font-mono text-[10px] text-[rgb(var(--c-accent-rgb)_/_0.45)] w-6 shrink-0">{num}</span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.6)] truncate">{label}</span>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-serif text-xl md:text-2xl leading-tight text-[var(--c-accent)]">
                {t('issue.cta.title')}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.42)] mt-1">
                {t('issue.cta.spec')}
              </p>
            </div>
            <DownloadButton status={status} onDownload={handleDownload} t={t} />
          </div>
        </div>

        {/* Прошлые выпуски */}
        {otherIssues.length > 0 && (
          <div className="border-t border-[rgb(var(--c-accent-rgb)_/_0.14)] pt-8 mt-12">
            <p className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.55)] mb-5">
              {t('issue.archive')}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
              {otherIssues.map(({ issue: pastIssue }) => (
                <button
                  key={pastIssue.id}
                  type="button"
                  onClick={() => setSelectedId(pastIssue.id)}
                  className="text-left group"
                >
                  <div className="aspect-[3/4] overflow-hidden border border-[rgb(var(--c-accent-rgb)_/_0.24)] transition-colors group-hover:border-[var(--c-accent)]">
                    <img
                      src={pastIssue.coverUrl}
                      alt={`${pastIssue.name} – ${pastIssue.season}`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-2 font-serif text-sm text-[var(--c-accent)] leading-tight truncate">
                    {pastIssue.name}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.4)]">
                    {pastIssue.season}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );

  /* Раздел «Выпуск» открывается полным изданием: онлайн-читалка и PDF, ниже –
     поддержка журнала. Если манифест издания не загрузился, раздел остаётся
     таким, каким был (прежние выпуски с архивом). */
  if (editionStatus === 'loading') return <div className="pt-16 min-h-screen bg-[var(--c-bg)]" aria-busy="true" />;
  if (!manifest) return <div className="pt-16 min-h-screen bg-[var(--c-bg)]">{detail}</div>;

  return (
    <div className="apollo-ip pt-16 min-h-screen bg-[var(--c-bg)]">
      {/* the quiet new look draws the current issue itself (components/Quiet.tsx) */}
      {!isQuiet() && <WinterIssue lang={lang} />}
      <PastEdition manifest={manifest} base={edition.base} lang={lang} onRead={setReaderPage} />

      {/* Вместо архива прежних выпусков – поддержка журнала: полное издание
          уже вобрало всё, что в них выходило. */}
      <section>
        <div className="max-w-4xl mx-auto px-5 sm:px-0 pt-8 sm:pt-12 pb-16">
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 430 }} className="text-2xl md:text-4xl tracking-[-0.03em] text-[var(--c-accent)] border-b border-[rgb(var(--c-accent-rgb)_/_0.14)] pb-4 mb-8">
            {w.support}
          </h2>
          <SupportJournal lang={lang} className="apollo-support" />
        </div>
      </section>

      {readerPage !== null && (
        <EditionReader key={readerPage} manifest={manifest} base={edition.base} startPage={readerPage} lang={lang} onClose={() => setReaderPage(null)} />
      )}
    </div>
  );
}

function DownloadButton({
  status,
  onDownload,
  t,
  large = false,
}: {
  status: 'idle' | 'loading' | 'done' | 'error';
  onDownload: () => void;
  t: (key: string) => string;
  large?: boolean;
}) {
  const base = large
    ? 'flex items-center gap-3 px-8 py-4 font-mono text-xs uppercase tracking-widest border transition-all duration-300'
    : 'flex items-center gap-2 px-6 py-3 font-mono text-[10px] uppercase tracking-widest border transition-all duration-300 shrink-0';

  if (status === 'loading') {
    return (
      <div className={`${base} border-[rgb(var(--c-accent-rgb)_/_0.24)] text-[rgb(var(--c-accent-rgb)_/_0.4)] cursor-not-allowed`}>
        <span className="inline-block w-3 h-3 border border-[rgb(var(--c-accent-rgb)_/_0.4)] border-t-[var(--c-accent)] rounded-full animate-spin" />
        {t('issue.generating')}
      </div>
    );
  }

  if (status === 'done') {
    return (
      <div className={`${base} border-[var(--c-gold)] text-[var(--c-gold)]`}>
        <ArrowRight size={large ? 16 : 13} />
        {t('issue.downloaded')}
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className={`${base} border-red-400/50 text-red-600/70`}>
        {t('issue.tryagain')}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onDownload}
      className={`${base} border-[var(--c-accent)] text-[var(--c-accent)] hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)]`}
    >
      <Download size={large ? 16 : 13} />
      {t('issue.download')}
    </button>
  );
}

/* Зимний выпуск «Inside» – главный на /issue: живёт отдельной страницей /winter/ (статика на сервере,
   вне этого репозитория; листалка открывается на странице по #page=N). Осеннее полное издание ниже,
   маленькой карточкой со своей читалкой. */
const WINTER_BASE = 'https://eprisjournal.com/winter/';
const WINTER_PDF = `${WINTER_BASE}epris-winter-2026-inside.pdf`;
const WINTER_SECTIONS: { num: string; page: number; title: string }[] = [
  { num: 'I', page: 6, title: 'Conversations' },
  { num: 'II', page: 73, title: 'Painting, Sculpture, Matter' },
  { num: 'III', page: 138, title: 'Looking Back, Looking Twice' },
  { num: 'IV', page: 182, title: 'Architecture and the City' },
  { num: 'V', page: 223, title: 'Design and the Table' },
];
const wPage = (n: number, size: 'l' | 's') => `${WINTER_BASE}pages/w-${String(n).padStart(3, '0')}-${size}.webp?v=6`;
const WINTER: Record<string, { kicker: string; lede: string; open: string; pdf: string; meta: string; inside: string; earlier: string }> = {
  EN: { kicker: 'Winter 2026 · Issue No. 02', lede: 'Forty stories and two reviews from October to December, laid out as a printed magazine. Read it page by page, or take the PDF with you.', open: 'Leaf through', pdf: 'Download PDF', meta: '245 pages · 40 stories · 2 reviews · 5 sections', inside: 'Inside the issue', earlier: 'Earlier issue' },
  RU: { kicker: 'Зима 2026 · Выпуск № 02', lede: 'Сорок материалов и две рецензии с октября по декабрь, свёрстанные как печатный журнал. Листайте здесь или возьмите PDF с собой.', open: 'Листать', pdf: 'Скачать PDF', meta: '245 страниц · 40 материалов · 2 рецензии · 5 разделов', inside: 'Внутри выпуска', earlier: 'Прошлый выпуск' },
  UA: { kicker: 'Зима 2026 · Випуск № 02', lede: 'Сорок матеріалів і дві рецензії з жовтня по грудень, зверстані як друкований журнал. Гортайте тут або візьміть PDF із собою.', open: 'Гортати', pdf: 'Завантажити PDF', meta: '245 сторінок · 40 матеріалів · 2 рецензії · 5 розділів', inside: 'Усередині випуску', earlier: 'Попередній випуск' },
  DE: { kicker: 'Winter 2026 · Ausgabe Nr. 02', lede: 'Vierzig Beiträge und zwei Kritiken von Oktober bis Dezember, gesetzt wie ein gedrucktes Magazin.', open: 'Durchblättern', pdf: 'PDF herunterladen', meta: '245 Seiten · 40 Beiträge · 2 Kritiken · 5 Rubriken', inside: 'In dieser Ausgabe', earlier: 'Frühere Ausgabe' },
  IT: { kicker: 'Inverno 2026 · Numero 02', lede: 'Quaranta articoli e due recensioni da ottobre a dicembre, impaginati come una rivista stampata.', open: 'Sfoglia', pdf: 'Scarica il PDF', meta: '245 pagine · 40 articoli · 2 recensioni · 5 sezioni', inside: 'In questo numero', earlier: 'Numero precedente' },
  ES: { kicker: 'Invierno 2026 · Número 02', lede: 'Cuarenta artículos y dos reseñas de octubre a diciembre, maquetados como una revista impresa.', open: 'Hojear', pdf: 'Descargar PDF', meta: '245 páginas · 40 artículos · 2 reseñas · 5 secciones', inside: 'En este número', earlier: 'Número anterior' },
  FR: { kicker: 'Hiver 2026 · Numéro 02', lede: 'Quarante articles et deux critiques d’octobre à décembre, mis en page comme un magazine imprimé.', open: 'Feuilleter', pdf: 'Télécharger le PDF', meta: '245 pages · 40 articles · 2 critiques · 5 rubriques', inside: 'Dans ce numéro', earlier: 'Numéro précédent' },
};
const pill = 'inline-flex items-center gap-2 border border-[var(--c-accent)] rounded-full px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest transition-colors';
const pillLoud = `${pill} bg-[var(--c-accent)] text-[var(--c-bg)] hover:bg-transparent hover:text-[var(--c-accent)]`;
const pillQuiet = `${pill} text-[var(--c-accent)] hover:bg-[var(--c-accent)] hover:text-[var(--c-bg)]`;
const kick = 'font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.16em] text-[rgb(var(--c-accent-rgb)_/_0.58)]';

function WinterIssue({ lang = 'EN' }: { lang?: string }) {
  const w = WINTER[lang] || WINTER.EN;
  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-0 pt-8 sm:pt-10 pb-4">
      <article className="apollo-ip-hero border border-[var(--c-accent)] grid grid-cols-1 sm:grid-cols-[40%_1fr] items-stretch overflow-hidden">
        <a href={WINTER_BASE} className="block bg-[#3d78b4] group" aria-label={w.open}>
          <img src={wPage(1, 'l')} alt="Inside – EPRIS Journal, Winter 2026" width={1240} height={1617} className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.02]" />
        </a>
        <div className="flex flex-col p-5 sm:p-8">
          <span className={`${kick} mb-2`}>{w.kicker}</span>
          <h1 className="font-crimson text-3xl sm:text-[42px] leading-[1.05] text-[var(--c-accent)] mb-4">Inside</h1>
          <p className="font-serif text-[15px] sm:text-base text-[rgb(var(--c-accent-rgb)_/_0.75)] leading-relaxed mb-6">{w.lede}</p>
          <div className={`mt-auto border-t border-[rgb(var(--c-accent-rgb)_/_0.14)] pt-3 mb-5 ${kick}`}>{w.meta}</div>
          <div className="flex flex-wrap gap-2.5">
            <a href={WINTER_BASE} className={pillLoud}><BookOpen size={13} aria-hidden="true" /> {w.open}</a>
            <a href={WINTER_PDF} download className={`${pillQuiet} apollo-quiet`}><Download size={13} aria-hidden="true" /> {w.pdf}</a>
          </div>
        </div>
      </article>
      <section className="apollo-ip-sections mt-12 sm:mt-16">
        <p className={`${kick} mb-5`}>{w.inside}</p>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 sm:gap-4">
          {WINTER_SECTIONS.map((sec) => (
            <a key={sec.num} href={`${WINTER_BASE}#page=${sec.page}`} className="self-start group">
              <div className="aspect-[230/300] overflow-hidden border border-[rgb(var(--c-accent-rgb)_/_0.24)] group-hover:border-[var(--c-accent)] transition-colors">
                <img src={wPage(sec.page, 's')} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
              </div>
              <p className="font-mono text-[9px] uppercase tracking-widest text-[rgb(var(--c-accent-rgb)_/_0.45)] mt-2">{sec.num}</p>
              <p className="font-crimson text-[15px] sm:text-base leading-tight text-[var(--c-accent)] group-hover:text-[var(--c-gold)] transition-colors">{sec.title}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

function PastEdition({ manifest, base, lang = 'EN', onRead }: { manifest: EditionManifest; base: string; lang?: string; onRead: (page: number) => void }) {
  const w = WINTER[lang] || WINTER.EN;
  const e = editionWords(lang);
  return (
    <div className="apollo-ip-past max-w-4xl mx-auto px-5 sm:px-0 pt-10 sm:pt-14">
      <p className={`${kick} mb-4`}>{w.earlier}</p>
      <div className="grid grid-cols-[72px_1fr] sm:grid-cols-[96px_1fr] gap-4 sm:gap-6 items-center border-t border-b border-[rgb(var(--c-accent-rgb)_/_0.14)] py-4">
        <button type="button" onClick={() => onRead(1)} aria-label={e.read} className="block">
          <img src={pageSrc(base, 1)} alt={`${manifest.title} – ${manifest.season}`} className="w-full aspect-[230/300] object-cover" />
        </button>
        <div>
          <p className={`${kick} mb-1`}>{manifest.season} · {manifest.edition}</p>
          <p className="font-crimson text-xl sm:text-2xl leading-tight text-[var(--c-accent)] mb-3">{manifest.title}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => onRead(1)} className={`${pillQuiet} apollo-quiet`}><BookOpen size={12} aria-hidden="true" /> {e.read}</button>
            <a href={`${base}${manifest.pdf}`} download className={`${pillQuiet} apollo-quiet`}><Download size={12} aria-hidden="true" /> PDF</a>
          </div>
        </div>
      </div>
    </div>
  );
}
