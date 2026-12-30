/* A piece about a city leads to what is on there now: the city's page of Cassiopeia, our site of exhibitions. The city
   is told by the piece's own tags; the addresses are the ones ~/dev/clair-site builds (src/pages.mjs). Only large
   cities stand here: their pages are always there. */
const ORIGIN = 'https://cassiopeia.eprisjournal.com';
const CITIES = {
  amsterdam: 'netherlands', barcelona: 'spain', berlin: 'germany', brussels: 'belgium', copenhagen: 'denmark', florence: 'italy', helsinki: 'finland',
  'hong-kong': 'hong-kong', istanbul: 'turkey', kyoto: 'japan', lisbon: 'portugal', london: 'united-kingdom', 'los-angeles': 'united-states', madrid: 'spain',
  milan: 'italy', munich: 'germany', naples: 'italy', 'new-york': 'united-states', osaka: 'japan', paris: 'france', rome: 'italy', tokyo: 'japan', turin: 'italy',
  venice: 'italy', vienna: 'austria', zurich: 'switzerland',
};
const COUNTRIES = { france: 'France', germany: 'Germany', italy: 'Italy', japan: 'Japan', spain: 'Spain' };
const slug = (tag) => String(tag || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
const name = (s) => s.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');

/** Links for these tags, two at most: cities first, a country only when no city is named. */
export function onView(tags) {
  const slugs = [...new Set((Array.isArray(tags) ? tags : []).map(slug))];
  const cities = slugs.filter((s) => Object.hasOwn(CITIES, s)).map((s) => ({ t: `On view now in ${name(s)}`, u: `${ORIGIN}/city/${s}-${CITIES[s]}/` }));
  const countries = slugs.filter((s) => Object.hasOwn(COUNTRIES, s)).map((s) => ({ t: `On view now in ${COUNTRIES[s]}`, u: `${ORIGIN}/country/${s}/` }));
  return (cities.length ? cities : countries).slice(0, 2);
}
