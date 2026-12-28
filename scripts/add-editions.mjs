/* Заводит в контенте записи вышедших номеров из src/editions.json: без них «Выпуски» в админке
   не знают, что уже напечатано. Веб-выпуски EPRIS No. 15–18 убирает: их статьи вошли в осенний номер
   (решение 29.12.2026), сами статьи остаются. Запуск: node scripts/add-editions.mjs <site-content.json> [--write].
   Без --write только показывает, что изменится. Повторный запуск ничего не добавляет. */
import { copyFileSync, readFileSync, renameSync, statSync, chmodSync, writeFileSync } from 'node:fs';

const [file, flag] = process.argv.slice(2);
if (!file) { console.error('Укажите файл контента'); process.exit(1); }
const editions = JSON.parse(readFileSync(new URL('../src/editions.json', import.meta.url), 'utf8'));
const data = JSON.parse(readFileSync(file, 'utf8'));
const stored = Array.isArray(data.issues) ? data.issues : [];
const isWeb = (i) => /^EPRIS No\. 1[5-8]$/.test(i.name || '') && !i.url;
const printed = new Set(editions.flatMap((e) => e.articleIds));
const removed = stored.filter(isWeb);
const orphans = removed.flatMap((i) => i.articleIds || []).filter((id) => !printed.has(Number(id)));
if (orphans.length) { console.error(`Статьи веб-выпусков не вошли ни в один номер: ${orphans.join(', ')}`); process.exit(1); }
const issues = stored.filter((i) => !isWeb(i));
const now = new Date().toISOString();
const known = new Set(['articles', 'reviews'].flatMap((key) => (data[key] || []).map((e) => `${key[0]}${Number(e.id)}`)));

const added = editions.filter((e) => !issues.some((i) => i.url === e.url)).reverse().map((e) => {
  const lost = e.sections.flatMap((s) => s.refs).filter((r) => !known.has(r));
  if (lost.length) { console.error(`«${e.name}»: нет материалов ${lost.join(', ')}`); process.exit(1); }
  const busy = issues.some((i) => Number(i.id) === e.id);
  const id = busy ? Math.max(...issues.map((i) => Number(i.id) || 0)) + 1 : e.id;
  issues.push({ ...e, id, updatedAt: now });
  return `${id} «${e.name}»: ${e.articleIds.length} статей, ${e.reviewIds.length} обзоров`;
});
if (!added.length && !removed.length) { console.log('Менять нечего'); process.exit(0); }
data.issues = issues;
console.log([added.length && `Добавить: ${added.join('; ')}`, removed.length && `Удалить: ${removed.map((i) => i.name).join(', ')}`].filter(Boolean).join('. '));
if (flag === '--write') {
  const { mode, uid, gid } = statSync(file);
  copyFileSync(file, `${file}.bak-editions`);
  // Через соседний файл: сайт не застанет запись на полпути.
  writeFileSync(`${file}.new`, JSON.stringify(data));
  chmodSync(`${file}.new`, mode);
  if (process.getuid?.() === 0) (await import('node:fs')).chownSync(`${file}.new`, uid, gid);
  renameSync(`${file}.new`, file);
  console.log('Записано, копия рядом: .bak-editions');
}
