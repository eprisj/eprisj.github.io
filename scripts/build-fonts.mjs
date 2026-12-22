/* Шрифты сайта отдаются с нашего домена: файлы public/fonts/*.woff2, правила src/fonts.css.
   Раньше каждая страница сначала ждала таблицу Google на восемь семейств и открывала ещё два
   соединения с чужими серверами, и только потом появлялся текст. Сценарий один раз забирает
   у Google те же файлы с теми же диапазонами символов, поэтому вид не меняется.
   Запуск: node scripts/build-fonts.mjs (нужен интернет). Чтобы добавить семейство или
   начертание, поправьте FAMILIES и запустите снова; public/fonts/LICENSES.txt обновится сам. */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// Cousine – заголовки, Nunito – текст; PT Sans и PT Serif – запасные для кириллицы и паспорта, Playfair – паспорт.
const FAMILIES = [
  'Cousine:ital,wght@0,400;0,700;1,400;1,700',
  'Nunito:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600',
  'PT Sans:ital,wght@0,400;0,700;1,400;1,700',
  'PT Serif:ital,wght@0,400;0,700;1,400;1,700',
  'Playfair Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,700',
];
// Свежий Chrome: такому браузеру Google отдаёт woff2 с разбивкой по алфавитам (unicode-range).
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const url = `https://fonts.googleapis.com/css2?${FAMILIES.map((f) => `family=${f.replace(/ /g, '+')}`).join('&')}&display=swap`;
const css = await (await fetch(url, { headers: { 'user-agent': UA } })).text();
const faces = [...css.matchAll(/\/\* ([\w-]+) \*\/\s*@font-face \{([^}]*)\}/g)].map(([, subset, body]) => ({
  subset,
  family: body.match(/font-family: '([^']+)'/)[1],
  style: body.match(/font-style: (\w+)/)[1],
  weight: body.match(/font-weight: (\d+);/)[1],
  src: body.match(/url\((https:[^)]+)\)/)[1],
  range: body.match(/unicode-range: ([^;]+);/)[1],
}));
if (!faces.length) throw new Error('Google не вернул ни одного @font-face');

// Переменный шрифт (Nunito, Playfair) – один файл на все толщины; такой файл называется …-var-….
const weightsByFile = new Map();
for (const f of faces) weightsByFile.set(f.src, new Set([...(weightsByFile.get(f.src) || []), f.weight]));
const nameOf = (f) => `${f.family.toLowerCase().replace(/ /g, '-')}-${f.style}-${weightsByFile.get(f.src).size > 1 ? 'var' : f.weight}-${f.subset}.woff2`;

const dir = join(root, 'public', 'fonts');
mkdirSync(dir, { recursive: true });
const names = new Set(faces.map(nameOf));
// В этой же папке лежат TTF для PDF-выпуска (MagazinePDF): трогаем только woff2.
for (const file of readdirSync(dir)) if (file.endsWith('.woff2') && !names.has(file)) rmSync(join(dir, file));
const fetched = new Set();
for (const f of faces) {
  const name = nameOf(f);
  if (fetched.has(name)) continue;
  fetched.add(name);
  const res = await fetch(f.src);
  if (!res.ok) throw new Error(`${res.status} ${f.src}`);
  writeFileSync(join(dir, name), Buffer.from(await res.arrayBuffer()));
}

const rules = faces.map((f) => `/* ${f.subset} */
@font-face {
  font-family: '${f.family}';
  font-style: ${f.style};
  font-weight: ${f.weight};
  font-display: swap;
  src: url(/fonts/${nameOf(f)}) format('woff2');
  unicode-range: ${f.range};
}`).join('\n');
writeFileSync(join(root, 'src', 'fonts.css'), `/* Шрифты сайта с нашего домена, файлы в public/fonts. Создано scripts/build-fonts.mjs из тех же файлов
   и диапазонов символов, что отдаёт Google; руками не править. Браузер качает только файлы с символами,
   которые есть на странице: английской статье хватает двух-трёх. */
${rules}
`);

// Все пять семейств под SIL Open Font License 1.1: строки авторских прав и сам текст лицензии лежат рядом с файлами.
const copyrights = [];
let licence = '';
for (const family of new Set(faces.map((f) => f.family))) {
  const text = await (await fetch(`https://raw.githubusercontent.com/google/fonts/main/ofl/${family.toLowerCase().replace(/ /g, '')}/OFL.txt`)).text();
  const cut = text.indexOf('This Font Software is licensed');
  if (cut < 0) throw new Error(`Нет текста OFL для ${family}: проверьте лицензию вручную`);
  copyrights.push(`${family}\n${text.slice(0, cut).replace(/^\uFEFF/, '').trim()}`);
  licence ||= text.slice(cut).trim();
}
writeFileSync(join(dir, 'LICENSES.txt'), `${copyrights.join('\n\n')}\n\n${licence}\n`);

console.log(`${faces.length} правил, ${fetched.size} файлов → public/fonts, src/fonts.css, public/fonts/LICENSES.txt`);
