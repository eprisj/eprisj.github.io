/* «Посещения»: панель трекера (munister-pulse на сервере журнала) внутри админки.
   Панель живёт на api.eprisjournal.com/sv/ и открывается во фрейме. Пароль редакции
   в адрес не попадает: панель сама просит его сообщением, а админка отвечает
   только своему фрейму и только по его адресу. Фрейм загружается при первом
   открытии раздела, чтобы вход в админку не ждал лишний запрос. */
(function () {
  'use strict';
  var KEY = 'epris_admin_pw_saved';
  var BASE = 'https://api.eprisjournal.com/sv/';
  try { var own = localStorage.getItem('epris_pulse_base'); if (own) BASE = own; } catch (e) { /* приватный режим */ }
  var ORIGIN = new URL(BASE, location.href).origin;
  var panel = document.getElementById('tab-pulse');
  var frame = document.getElementById('pulseFrame');
  if (!panel || !frame) return;

  function password() {
    try { var b = localStorage.getItem(KEY); return b ? atob(b) : ''; } catch (e) { return ''; }
  }
  function give() {
    var pw = password();
    if (pw && frame.contentWindow) frame.contentWindow.postMessage({ type: 'pulse-key', key: pw }, ORIGIN);
  }
  function open() {
    if (!frame.getAttribute('src')) frame.setAttribute('src', BASE + '?embed=1');
    else give();
  }

  // панель сообщает, что готова: только наш фрейм и только с адреса панели
  window.addEventListener('message', function (e) {
    if (e.origin !== ORIGIN || e.source !== frame.contentWindow) return;
    if (e.data && e.data.type === 'pulse-ready') give();
  });

  // раздел открыт кликом, ссылкой с # или кнопкой поиска по меню: смотрим на саму панель
  function active() { return panel.classList.contains('active'); }
  new MutationObserver(function () { if (active()) open(); }).observe(panel, { attributes: true, attributeFilter: ['class'] });
  if (active()) open();
})();
