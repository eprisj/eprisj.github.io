/* Шрифты сайта отдаются с нашего домена: файлы public/fonts/*.woff2, правила src/fonts.css
   (входят в общий файл стилей) и public/fonts/*.css для отдельных страниц.
   Раньше каждая страница сначала ждала таблицу Google и открывала ещё два соединения с чужими
   серверами, и только потом появлялся текст. Сценарий один раз забирает у Google те же файлы
   с теми же диапазонами символов, поэтому вид не меняется.
   Запуск: node scripts/build-fonts.mjs (нужен интернет). Чтобы добавить семейство или
   начертание, поправьте SETS и запустите снова; public/fonts/LICENSES.txt обновится сам. */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SETS = [
  // Сайт: Cousine – заголовки, Nunito – текст; PT Sans и PT Serif – запасные для кириллицы и паспорта, Playfair – паспорт.
  {
    out: 'src/fonts.css',
    families: [
      'Cousine:ital,wght@0,400;0,700;1,400;1,700',
      'Nunito:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600',
      'PT Sans:ital,wght@0,400;0,700;1,400;1,700',
      'PT Serif:ital,wght@0,400;0,700;1,400;1,700',
      'Playfair Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,700',
    ],
    header: `Шрифты сайта с нашего домена, файлы в public/fonts. Создано scripts/build-fonts.mjs из тех же файлов
   и диапазонов символов, что отдаёт Google; руками не править. Браузер качает только файлы с символами,
   которые есть на странице: английской статье хватает двух-трёх.`,
  },
  /* Отдельные страницы просили у Google свои толщины. У каждой группы свой файл ровно с теми же
     начертаниями: лишняя толщина поменяла бы вид (жирный вместо дорисованного браузером).
     Файл подключается с ?v=1 и кэшируется на 30 дней: поменялись правила – поднимите версию в страницах. */
  { out: 'public/fonts/pages.css', families: ['Cousine:wght@400', 'Nunito:wght@400;600;700'], header: 'Правовые страницы, /app, /tgapp, /support, /submissions, /clair/privacy.' },
  { out: 'public/fonts/issues.css', families: ['Cousine', 'Nunito:wght@400;500'], header: 'Спецвыпуски: /wood, /montani, /delatour, /zatvarnytska и другие.' },
  { out: 'public/fonts/fornitori.css', families: ['Cousine', 'Nunito:wght@400;600'], header: 'Страница /fornitori.' },
  { out: 'public/fonts/brandbook.css', families: ['Playfair Display:ital,wght@0,400;0,600;1,400', 'PT Serif:ital,wght@0,400;0,700;1,400', 'PT Sans:wght@400;700'], header: 'Страница /brandbook.' },
  { out: 'public/fonts/beams.css', families: ['Inter:wght@400;500;600;800'], header: 'Страница /structures/beams.' },
  { out: 'public/fonts/jost.css', families: ['Jost:wght@400;500'], header: 'Страница книги /sunsetofthemidnightsun (src/book).' },
];
// Свежий Chrome: такому браузеру Google отдаёт woff2 с разбивкой по алфавитам (unicode-range).
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

// Один и тот же файл Google может понадобиться нескольким наборам: он скачивается один раз под одним именем.
const fileByUrl = new Map();
const urlByFile = new Map();
for (const set of SETS) {
  const url = `https://fonts.googleapis.com/css2?${set.families.map((f) => `family=${f.replace(/ /g, '+')}`).join('&')}&display=swap`;
  const css = await (await fetch(url, { headers: { 'user-agent': UA } })).text();
  set.faces = [...css.matchAll(/\/\* ([\w-]+) \*\/\s*@font-face \{([^}]*)\}/g)].map(([, subset, body]) => ({
    subset,
    family: body.match(/font-family: '([^']+)'/)[1],
    style: body.match(/font-style: (\w+)/)[1],
    weight: body.match(/font-weight: (\d+);/)[1],
    src: body.match(/url\((https:[^)]+)\)/)[1],
    range: body.match(/unicode-range: ([^;]+);/)[1],
  }));
  if (!set.faces.length) throw new Error(`Google не вернул ни одного @font-face для ${set.out}`);
  // Переменный шрифт (Nunito, Playfair, Inter) – один файл на все толщины; такой файл называется …-var-….
  const weightsByUrl = new Map();
  for (const f of set.faces) weightsByUrl.set(f.src, new Set([...(weightsByUrl.get(f.src) || []), f.weight]));
  for (const f of set.faces) {
    if (!fileByUrl.has(f.src)) {
      const base = `${f.family.toLowerCase().replace(/ /g, '-')}-${f.style}-${weightsByUrl.get(f.src).size > 1 ? 'var' : f.weight}-${f.subset}`;
      let name = `${base}.woff2`;
      for (let i = 2; urlByFile.has(name); i++) name = `${base}-${i}.woff2`;
      fileByUrl.set(f.src, name);
      urlByFile.set(name, f.src);
    }
    f.file = fileByUrl.get(f.src);
  }
}

const dir = join(root, 'public', 'fonts');
mkdirSync(dir, { recursive: true });
// В этой же папке лежат TTF для PDF-выпуска (MagazinePDF): трогаем только woff2.
for (const file of readdirSync(dir)) if (file.endsWith('.woff2') && !urlByFile.has(file)) rmSync(join(dir, file));
for (const [name, src] of urlByFile) {
  const res = await fetch(src);
  if (!res.ok) throw new Error(`${res.status} ${src}`);
  writeFileSync(join(dir, name), Buffer.from(await res.arrayBuffer()));
}

for (const set of SETS) {
  const rules = set.faces.map((f) => `/* ${f.subset} */
@font-face {
  font-family: '${f.family}';
  font-style: ${f.style};
  font-weight: ${f.weight};
  font-display: swap;
  src: url(/fonts/${f.file}) format('woff2');
  unicode-range: ${f.range};
}`).join('\n');
  const header = set.out.startsWith('src/') ? set.header : `${set.header} Те же начертания, что страница просила у Google.\n   Создано scripts/build-fonts.mjs, руками не править.`;
  writeFileSync(join(root, set.out), `/* ${header} */\n${rules}\n`);
}

// Все семейства под SIL Open Font License 1.1: строки авторских прав и сам текст лицензии лежат рядом с файлами.
const copyrights = [];
let licence = '';
for (const family of new Set(SETS.flatMap((s) => s.faces.map((f) => f.family)))) {
  const text = await (await fetch(`https://raw.githubusercontent.com/google/fonts/main/ofl/${family.toLowerCase().replace(/ /g, '')}/OFL.txt`)).text();
  const cut = text.indexOf('This Font Software is licensed');
  if (cut < 0) throw new Error(`Нет текста OFL для ${family}: проверьте лицензию вручную`);
  copyrights.push(`${family}\n${text.slice(0, cut).replace(/^\uFEFF/, '').trim()}`);
  licence ||= text.slice(cut).trim();
}
writeFileSync(join(dir, 'LICENSES.txt'), `${copyrights.join('\n\n')}\n\n${licence}\n`);

console.log(`${SETS.map((s) => `${s.out}: ${s.faces.length}`).join(', ')}; файлов ${urlByFile.size} → public/fonts`);
