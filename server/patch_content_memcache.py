#!/usr/bin/env python3
"""Контент в памяти вместо чтения 15 МБ с диска на каждый запрос.

Цель: /opt/deploy-webhook.js. Идемпотентно, бэкап рядом (.bak-memcache-<время>).

Было: каждый GET /content и каждый /content/meta делал readFileSync файла
site-content.json (15 МБ) и считал sha256 по всему тексту, а GET /content ещё
и sha1 по отдаваемому телу. На каждое открытие страницы читателем и каждую
проверку версии из админки – десятки мегабайт мусора. 10.12.2026 сервис
упёрся в MemoryHigh и висел минутами.

Стало: текст держится в памяти и перечитывается, только когда у файла
сменились mtime/size/inode (запись через temp+rename меняет inode, ручная
правка по SSH – mtime). Версия считается один раз на текст. ETag собирается
из версии и параметров среза, без хеша тела; готовые тела лежат буферами.
"""
import shutil, sys, time
T = sys.argv[1] if len(sys.argv) > 1 else "/opt/deploy-webhook.js"
src = open(T, encoding="utf-8").read()
MARK = "epris-content-memcache"
if MARK in src:
    print("already patched"); sys.exit(0)

def rep(a, b):
    global src
    n = src.count(a)
    if n != 1:
        sys.exit(f"anchor found {n} times: {a[:70]!r}")
    src = src.replace(a, b)

rep('''function readContent() {
  try {
    return fs.readFileSync(CONTENT_FILE, "utf8");
  } catch {
    return null; // not seeded yet
  }
}''', '''/* epris-content-memcache: файл читается заново, только если он изменился. */
let CONTENT_MEM = null; // { mtimeMs, size, ino, text, version, bodies: Map }
function readContent() {
  try {
    const st = fs.statSync(CONTENT_FILE);
    if (CONTENT_MEM && CONTENT_MEM.mtimeMs === st.mtimeMs && CONTENT_MEM.size === st.size && CONTENT_MEM.ino === st.ino) {
      return CONTENT_MEM.text;
    }
    const text = fs.readFileSync(CONTENT_FILE, "utf8");
    CONTENT_MEM = { mtimeMs: st.mtimeMs, size: st.size, ino: st.ino, text, version: null, bodies: new Map() };
    return text;
  } catch {
    return null; // not seeded yet
  }
}''')

rep('''function contentVersion(text) {
  return crypto.createHash("sha256").update(text).digest("hex").slice(0, 16);
}''', '''function contentVersion(text) {
  if (CONTENT_MEM && CONTENT_MEM.text === text) {
    if (!CONTENT_MEM.version) CONTENT_MEM.version = crypto.createHash("sha256").update(text).digest("hex").slice(0, 16);
    return CONTENT_MEM.version;
  }
  return crypto.createHash("sha256").update(text).digest("hex").slice(0, 16);
}''')

rep('''    if (langParam) payload = sliceContentForLanguage(text, langParam, liteParam) || text;
    // epris-content-etag: the doc is ~1.6 MB, so let conditional GETs answer 304
    // instead of re-sending the whole journal on every app launch and page load.
    const etag = '"' + crypto.createHash("sha1").update(payload).digest("hex") + '"';''', '''    if (langParam) payload = sliceContentForLanguage(text, langParam, liteParam) || text;
    // epris-content-etag: the doc is ~1.6 MB, so let conditional GETs answer 304
    // instead of re-sending the whole journal on every app launch and page load.
    /* Тело однозначно задаётся версией и параметрами среза, поэтому ETag –
       это они, а не sha1 по мегабайтам. Готовый буфер переиспользуется. */
    const bodyKey = contentVersion(text) + ":" + String(langParam || "").toUpperCase() + (liteParam ? ":lite" : "");
    let cachedBody = CONTENT_MEM && CONTENT_MEM.text === text ? CONTENT_MEM.bodies.get(bodyKey) : null;
    if (!cachedBody) {
      cachedBody = { etag: '"' + bodyKey.replace(/[^A-Za-z0-9:]/g, "") + '"', buf: Buffer.from(payload, "utf8") };
      if (CONTENT_MEM && CONTENT_MEM.text === text) {
        if (CONTENT_MEM.bodies.size >= 12) CONTENT_MEM.bodies.clear();
        CONTENT_MEM.bodies.set(bodyKey, cachedBody);
      }
    }
    const etag = cachedBody.etag;
    payload = cachedBody.buf;''')

stamp = time.strftime("%Y%m%d-%H%M%S")
if T.startswith("/opt/"):
    shutil.copy2(T, f"{T}.bak-memcache-{stamp}")
open(T, "w", encoding="utf-8").write(src)
print("patched", T)
