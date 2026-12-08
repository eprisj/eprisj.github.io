import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { execFileSync } from 'node:child_process';

/* Пересобирает таблицу пропорций картинок перед каждой сборкой и запуском dev:
   деплой на сервере зовёт `npx vite build` напрямую, мимо npm-скриптов. */
const mediaRatios = {
  name: 'media-ratios',
  buildStart() {
    try { execFileSync(process.execPath, ['scripts/media-ratios.mjs'], { stdio: 'inherit' }); }
    catch { /* прошлая таблица остаётся: страница лишь чуть меньше резервирует места */ }
  },
};

/* В бандл не кладём переводы (localizedCollections): это 10 МБ из 16, а читателю нужен один язык из семи.
   Сайт и так берёт свежий срез своего языка с API (/content?lang=XX), см. loadLiveContent. Итого главный
   файл с ~4,6 МБ в gzip худеет до ~0,9 МБ, и первый заход из-за границы перестаёт ждать десятки секунд.
   Файл site-content.json на диске не меняется: им пользуются генератор страниц и бот. */
const slimContent = {
  name: 'slim-content',
  enforce: 'pre' as const,
  transform(code: string, id: string) {
    if (!id.split('?')[0].endsWith('/src/content/site-content.json')) return null;
    const json = JSON.parse(code);
    /* Остаются только статьи, у которых язык виден читателю (LANG_SWITCH_ARTICLES в App.tsx: 93 на испанском,
       109 на украинском и итальянском): ссылка на итальянское интервью должна открываться сразу на итальянском,
       а не ждать срез по медленной сети. Остальным языкам бандл не нужен: сайт английский (ENGLISH_ONLY). */
    const keep: Record<string, number[]> = { ES: [93], UA: [109], IT: [109] };
    const slim: Record<string, { items: unknown[]; articles: unknown[]; reviews: unknown[]; libraryItems: unknown[] }> = {};
    for (const [lang, ids] of Object.entries(keep)) {
      const bucket = json.localizedCollections?.[lang];
      if (!bucket) continue;
      slim[lang] = { items: [], reviews: [], libraryItems: [], articles: (bucket.articles || []).filter((a: { id: number }) => ids.includes(Number(a.id))) };
    }
    json.localizedCollections = slim;
    /* Тексты статей тоже не в бандле: это ещё ~600 КБ в gzip. Сайт берёт их с API, когда статью открывают или ищут
       (ensureArticleBody / ensureAllArticleBodies в data.ts). Остаются тексты статей с языковым исключением. */
    const keepBody = new Set<number>([93, 109]);
    for (const a of json.articles || []) if (!keepBody.has(Number(a.id))) delete a.content;
    return { code: JSON.stringify(json), map: null };
  },
};

export default defineConfig({
  plugins: [slimContent, react(), mediaRatios],
  base: '/',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('@react-pdf')) return 'react-pdf';
          // three.js and its React bindings/physics were falling through into
          // the default chunk uncategorised (their ids don't match a generic
          // "react" substring check the way @react-three/* does — 'three'
          // itself has no "react" in its path). That made the main chunk 2.1MB
          // unminified and was the single biggest contributor to the VPS build
          // OOM-ing/hanging: one huge chunk means one huge minify pass held in
          // memory at once. Splitting it out shrinks the peak, independent of
          // whatever heap ceiling the build is given.
          /* Постпроцессинг нужен только музею: в three-vendor он добавлял
             триста килобайт всем, кто открывает /stage. Отдельный чанк
             грузится вместе с макетом музея и только с ним. */
          if (id.includes('postprocessing') || id.includes('/n8ao')) return 'postfx';
          if (id.includes('/three/') || id.includes('three-stdlib') || id.includes('@react-three')) return 'three-vendor';
          if (id.includes('framer-motion')) return 'motion';
          if (id.includes('lucide-react')) return 'icons';
          if (id.includes('react') || id.includes('react-dom')) return 'react-vendor';
          return undefined;
        },
      },
    },
  },
});
