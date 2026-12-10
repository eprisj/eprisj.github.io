#!/bin/sh
# Сторож сервиса контента EPRIS (eprisjournal-webhook).
# Процесс может быть жив, но висеть (память, блокировка): systemd такое не
# лечит, потому что Restart=always срабатывает только на падение. Раз в минуту
# спрашиваем /content/meta; три неудачи подряд (по 10 с) – перезапуск.
STATE=/run/epris-content-watchdog.fail
if curl -fsS -m 10 -o /dev/null http://127.0.0.1:9876/content/meta; then
  rm -f "$STATE"
  # warm: держим в кэше nginx свежие копии того, что читает сайт, чтобы при
  # зависании сервиса читателям было что отдать (HIT стоит ~ничего).
  for q in "lang=EN" "lang=EN&lite=1"; do
    curl -fsS -m 15 -o /dev/null -H "Host: api.eprisjournal.com" --resolve api.eprisjournal.com:443:127.0.0.1 "https://api.eprisjournal.com/content?$q" || true
  done
  exit 0
fi
n=$(cat "$STATE" 2>/dev/null || echo 0); n=$((n + 1)); echo "$n" > "$STATE"
logger -t epris-watchdog "content service did not answer ($n)"
if [ "$n" -ge 3 ]; then
  logger -t epris-watchdog "restarting eprisjournal-webhook"
  systemctl restart eprisjournal-webhook
  rm -f "$STATE"
fi
