// ── i18n: admin panel interface language (EN default; RU/UK selectable) ────
// Scope is deliberately the shell only: navigation, login, sidebar actions,
// and the handful of system messages shown on every visit (auth errors,
// the logout confirm, the article autosave indicator). Article/content text
// is authored by editors in whatever language they wrote it in and is not
// touched here.
/* ── Daily: the same editor, its own data ──────────────────────────────────
   daily.eprisjournal.com/admin is this very panel working against Daily's own
   document (api.eprisjournal.com/daily/…): separate records, separate id
   numbering, English only. Uploads, accounts and analytics stay shared.
   Locally `?daily=1` opens the panel in Daily mode. */
const IS_DAILY_ADMIN = (() => {
  try {
    if (location.hostname === 'daily.eprisjournal.com') return true;
    if (location.hostname === 'eprisjournal.com' || location.hostname === 'www.eprisjournal.com') return false;
    const q = new URLSearchParams(location.search).get('daily');
    if (q === '1') sessionStorage.setItem('epris_admin_daily', '1');
    if (q === '0') sessionStorage.removeItem('epris_admin_daily');
    return sessionStorage.getItem('epris_admin_daily') === '1';
  } catch { return false; }
})();
const CONTENT_API_BASE = IS_DAILY_ADMIN ? 'https://api.eprisjournal.com/daily/content' : 'https://api.eprisjournal.com/content';
const VIEWS_API = IS_DAILY_ADMIN ? 'https://api.eprisjournal.com/daily/views' : 'https://api.eprisjournal.com/views';
if (IS_DAILY_ADMIN) {
  document.documentElement.classList.add('is-daily-admin');
  document.title = 'DAILY · Редакция';
  for (const el of document.querySelectorAll('.auth-logo-epris, .sb-wordmark')) el.textContent = 'DAILY';
  // The «Journal» group here holds Daily's own About and Manifest.
  const journalHead = document.querySelector('.sb-group[data-group="journal"] .sb-group-head span');
  if (journalHead) { journalHead.removeAttribute('data-i18n'); journalHead.textContent = 'Daily'; }
}

const I18N_LANG_KEY = 'epris_admin_lang';
const I18N_STRINGS = {
  en: {
    'auth.editionLabel': 'Editorial',
    'auth.langGroupAria': 'Interface language',
    'auth.roleGroupAria': 'Sign-in role',
    'auth.role.admin': 'Admin',
    'auth.role.editor': 'Editor',
    'auth.field.login': 'Username',
    'auth.field.loginPlaceholder': 'Username…',
    'auth.field.password': 'Password',
    'auth.field.passwordPlaceholder': 'Enter password…',
    'auth.remember': 'Remember on this browser',
    'auth.loginBtn': 'Sign in',
    'auth.loading': 'Checking…',
    'auth.err.enterLogin': 'Enter your username',
    'auth.err.enterPassword': 'Enter your password',
    'auth.err.roleMismatch': 'This password is not valid for the “%role%” role — check the tab selected above.',
    'auth.err.invalidLoginPassword': 'Invalid username or password',
    'auth.err.connectionOrWrongPassword': 'Connection error or wrong password',
    'auth.err.loginErrorPrefix': 'Sign-in error: ',
    'sidebar.collapseTitle': 'Collapse menu (key [)',
    'sidebar.collapseSr': 'Collapse menu',
    'sidebar.expandTitle': 'Expand menu (key [)',
    'sb.brandOpenAria': 'Open EPRIS Journal site',
    'sb.edition': 'Journal · Editorial',
    'sb.navAriaLabel': 'Editorial sections',
    'sb.group.pinned': 'Pinned',
    'sb.pinHint': 'Hover a section and click the pin to add it here.',
    'sb.group.edit': 'Editing',
    'sb.group.media': 'Media',
    'sb.group.journal': 'Journal',
    'sb.group.brand': 'Brand & design',
    'sb.group.system': 'System',
    'sb.pinTitle': 'Pin to Pinned',
    'sb.unpinTitle': 'Unpin',
    'sb.pinAria': 'Pin section “%s” to Pinned',
    'nav.dashboard': 'Overview',
    'nav.analytics': 'Analytics',
    'nav.content': 'Publications',
    'nav.order': 'Article order',
    'nav.reviews-shortcut': 'Reviews',
    'nav.daily-shortcut': 'Daily',
    'nav.issues': 'Issues',
    'nav.homepage': 'Homepage / Gallery',
    'nav.visibility': 'Visibility',
    'nav.studio': 'Studio',
    'nav.transcripts': 'Transcription',
    'nav.transcriptsSub': 'Audio & video to text',
    'nav.radio': 'Radio',
    'nav.podcasts': 'Podcasts',
    'nav.upload': 'Photo upload',
    'nav.translations': 'Translations',
    'nav.polls': 'Polls',
    'nav.authors': 'About / Team',
    'nav.manifest': 'Manifesto',
    'nav.forms': 'Forms',
    'nav.crm': 'CRM',
    'nav.appaccess': 'App access',
    'nav.passports': 'Passports',
    'nav.showcase': 'Showcase',
    'nav.design': 'Design',
    'nav.appearance': 'Appearance',
    'nav.monitor': 'Monitoring',
    'nav.history': 'Version history',
    'nav.settings': 'Settings',
    'nav.sectionsSheet': 'Sections',
    'sidebar.autosave': 'Autosave',
    'sidebar.noChanges': 'No changes',
    'sidebar.save': 'Save',
    'sidebar.loadTitle': 'Load data from server',
    'sidebar.load': 'Load',
    'sidebar.deployTitle': 'Push changes to server',
    'sidebar.deploy': 'Deploy',
    'sidebar.siteTitle': 'Open site',
    'sidebar.site': 'Site',
    'sidebar.more': 'More',
    'sidebar.autopublishHint': 'Push edits to the VPS every 2 minutes. The site updates immediately.',
    'sidebar.autopublish': 'Auto-publish',
    'sidebar.draftTitle': 'Restore draft from trash',
    'sidebar.draft': 'Draft',
    'sidebar.snapshotsTitle': 'Autosave history',
    'sidebar.snapshots': 'Snapshots',
    'sidebar.darkTheme': 'Dark theme',
    'sidebar.logout': 'Log out',
    'confirm.logoutTitle': 'Log out of the editorial panel?',
    'confirm.logoutBody': "You'll need to enter your password again.",
    'confirm.logoutBtn': 'Log out',
    'autosave.editing': 'Editing…',
    'autosave.saved': 'Saved locally',
    'autosave.publishing': 'Saving to VPS…',
    'autosave.published': 'Saved to VPS ✓',
    'autosave.error': 'Save failed — retrying…',
    'autosave.errorFinal': 'Could not save to VPS (local copy kept)',
    'autosave.nopw': 'Saved locally (no editorial password)',
    'content.restrictedNote': 'You can edit and publish only the articles you created yourself.',
  },
  ru: {
    'auth.editionLabel': 'Редакция',
    'auth.langGroupAria': 'Язык интерфейса',
    'auth.roleGroupAria': 'Роль для входа',
    'auth.role.admin': 'Админ',
    'auth.role.editor': 'Редактор',
    'auth.field.login': 'Логин',
    'auth.field.loginPlaceholder': 'Логин…',
    'auth.field.password': 'Пароль',
    'auth.field.passwordPlaceholder': 'Введите пароль…',
    'auth.remember': 'Запомнить в этом браузере',
    'auth.loginBtn': 'Войти',
    'auth.loading': 'Проверка…',
    'auth.err.enterLogin': 'Введите логин',
    'auth.err.enterPassword': 'Введите пароль',
    'auth.err.roleMismatch': 'Этот пароль не подходит для роли «%role%» — проверьте выбор вкладки выше.',
    'auth.err.invalidLoginPassword': 'Неверный логин или пароль',
    'auth.err.connectionOrWrongPassword': 'Ошибка соединения или неверный пароль',
    'auth.err.loginErrorPrefix': 'Ошибка входа: ',
    'sidebar.collapseTitle': 'Свернуть меню (клавиша [)',
    'sidebar.collapseSr': 'Свернуть меню',
    'sidebar.expandTitle': 'Развернуть меню (клавиша [)',
    'sb.brandOpenAria': 'Открыть сайт EPRIS Journal',
    'sb.edition': 'Journal · редакция',
    'sb.navAriaLabel': 'Разделы редакции',
    'sb.group.pinned': 'Часто',
    'sb.pinHint': 'Наведите на раздел и нажмите булавку, чтобы закрепить его здесь.',
    'sb.group.edit': 'Редакция',
    'sb.group.media': 'Медиа',
    'sb.group.journal': 'Журнал',
    'sb.group.brand': 'Бренд и дизайн',
    'sb.group.system': 'Система',
    'sb.pinTitle': 'Закрепить в «Часто»',
    'sb.unpinTitle': 'Открепить',
    'sb.pinAria': 'Закрепить раздел «%s» в блоке «Часто»',
    'nav.dashboard': 'Обзор',
    'nav.analytics': 'Аналитика',
    'nav.content': 'Публикации',
    'nav.order': 'Порядок статей',
    'nav.reviews-shortcut': 'Обзоры',
    'nav.daily-shortcut': 'Daily',
    'nav.issues': 'Выпуски',
    'nav.homepage': 'Главная / Галерея',
    'nav.visibility': 'Видимость',
    'nav.studio': 'Студия',
    'nav.transcripts': 'Транскрипция',
    'nav.transcriptsSub': 'Аудио и видео в текст',
    'nav.radio': 'Радио',
    'nav.podcasts': 'Подкасты',
    'nav.upload': 'Загрузка фото',
    'nav.translations': 'Переводы',
    'nav.polls': 'Опросы',
    'nav.authors': 'About / Команда',
    'nav.manifest': 'Манифест',
    'nav.forms': 'Анкеты',
    'nav.crm': 'CRM',
    'nav.appaccess': 'Доступ к приложению',
    'nav.passports': 'Паспорта',
    'nav.showcase': 'Витрина',
    'nav.design': 'Дизайн',
    'nav.appearance': 'Оформление',
    'nav.monitor': 'Мониторинг',
    'nav.history': 'История версий',
    'nav.settings': 'Настройки',
    'nav.sectionsSheet': 'Разделы',
    'sidebar.autosave': 'Автосохранение',
    'sidebar.noChanges': 'Нет изменений',
    'sidebar.save': 'Сохранить',
    'sidebar.loadTitle': 'Загрузить данные с сервера',
    'sidebar.load': 'Загрузить',
    'sidebar.deployTitle': 'Отправить изменения на сервер',
    'sidebar.deploy': 'Деплой',
    'sidebar.siteTitle': 'Открыть сайт',
    'sidebar.site': 'Сайт',
    'sidebar.more': 'Ещё',
    'sidebar.autopublishHint': 'Каждые 2 минуты отправлять правки на VPS. Сайт обновляется сразу.',
    'sidebar.autopublish': 'Авто-публикация',
    'sidebar.draftTitle': 'Вернуть черновик из корзины',
    'sidebar.draft': 'Черновик',
    'sidebar.snapshotsTitle': 'История автоснимков',
    'sidebar.snapshots': 'Снимки',
    'sidebar.darkTheme': 'Тёмная тема',
    'sidebar.logout': 'Выйти',
    'confirm.logoutTitle': 'Выйти из редакции?',
    'confirm.logoutBody': 'Потребуется снова ввести пароль.',
    'confirm.logoutBtn': 'Выйти',
    'autosave.editing': 'Изменяю…',
    'autosave.saved': 'Сохранено локально',
    'autosave.publishing': 'Сохраняю на VPS…',
    'autosave.published': 'Сохранено на VPS ✓',
    'autosave.error': 'Ошибка сохранения — повторяю…',
    'autosave.errorFinal': 'Не удалось сохранить на VPS (есть локальная копия)',
    'autosave.nopw': 'Сохранено локально (нет пароля редакции)',
    'content.restrictedNote': 'Вы можете редактировать и публиковать только те статьи, которые создали сами.',
  },
  uk: {
    'auth.editionLabel': 'Редакція',
    'auth.langGroupAria': 'Мова інтерфейсу',
    'auth.roleGroupAria': 'Роль для входу',
    'auth.role.admin': 'Адмін',
    'auth.role.editor': 'Редактор',
    'auth.field.login': 'Логін',
    'auth.field.loginPlaceholder': 'Логін…',
    'auth.field.password': 'Пароль',
    'auth.field.passwordPlaceholder': 'Введіть пароль…',
    'auth.remember': "Запам'ятати в цьому браузері",
    'auth.loginBtn': 'Увійти',
    'auth.loading': 'Перевірка…',
    'auth.err.enterLogin': 'Введіть логін',
    'auth.err.enterPassword': 'Введіть пароль',
    'auth.err.roleMismatch': 'Цей пароль не підходить для ролі «%role%» — перевірте вибір вкладки вище.',
    'auth.err.invalidLoginPassword': 'Невірний логін або пароль',
    'auth.err.connectionOrWrongPassword': "Помилка з'єднання або невірний пароль",
    'auth.err.loginErrorPrefix': 'Помилка входу: ',
    'sidebar.collapseTitle': 'Згорнути меню (клавіша [)',
    'sidebar.collapseSr': 'Згорнути меню',
    'sidebar.expandTitle': 'Розгорнути меню (клавіша [)',
    'sb.brandOpenAria': 'Відкрити сайт EPRIS Journal',
    'sb.edition': 'Journal · редакція',
    'sb.navAriaLabel': 'Розділи редакції',
    'sb.group.pinned': 'Часто',
    'sb.pinHint': 'Наведіть на розділ і натисніть булавку, щоб закріпити його тут.',
    'sb.group.edit': 'Редакція',
    'sb.group.media': 'Медіа',
    'sb.group.journal': 'Журнал',
    'sb.group.brand': 'Бренд і дизайн',
    'sb.group.system': 'Система',
    'sb.pinTitle': 'Закріпити в «Часто»',
    'sb.unpinTitle': 'Відкріпити',
    'sb.pinAria': 'Закріпити розділ «%s» у блоці «Часто»',
    'nav.dashboard': 'Огляд',
    'nav.analytics': 'Аналітика',
    'nav.content': 'Публікації',
    'nav.order': 'Порядок статей',
    'nav.reviews-shortcut': 'Огляди',
    'nav.daily-shortcut': 'Daily',
    'nav.issues': 'Випуски',
    'nav.homepage': 'Головна / Галерея',
    'nav.visibility': 'Видимість',
    'nav.studio': 'Студія',
    'nav.transcripts': 'Транскрипція',
    'nav.transcriptsSub': 'Аудіо і відео в текст',
    'nav.radio': 'Радіо',
    'nav.podcasts': 'Подкасти',
    'nav.upload': 'Завантаження фото',
    'nav.translations': 'Переклади',
    'nav.polls': 'Опитування',
    'nav.authors': 'About / Команда',
    'nav.manifest': 'Маніфест',
    'nav.forms': 'Анкети',
    'nav.crm': 'CRM',
    'nav.appaccess': 'Доступ до застосунку',
    'nav.passports': 'Паспорти',
    'nav.showcase': 'Вітрина',
    'nav.design': 'Дизайн',
    'nav.appearance': 'Оформлення',
    'nav.monitor': 'Моніторинг',
    'nav.history': 'Історія версій',
    'nav.settings': 'Налаштування',
    'nav.sectionsSheet': 'Розділи',
    'sidebar.autosave': 'Автозбереження',
    'sidebar.noChanges': 'Без змін',
    'sidebar.save': 'Зберегти',
    'sidebar.loadTitle': 'Завантажити дані з сервера',
    'sidebar.load': 'Завантажити',
    'sidebar.deployTitle': 'Надіслати зміни на сервер',
    'sidebar.deploy': 'Деплой',
    'sidebar.siteTitle': 'Відкрити сайт',
    'sidebar.site': 'Сайт',
    'sidebar.more': 'Ще',
    'sidebar.autopublishHint': 'Кожні 2 хвилини надсилати правки на VPS. Сайт оновлюється одразу.',
    'sidebar.autopublish': 'Автопублікація',
    'sidebar.draftTitle': 'Повернути чернетку з кошика',
    'sidebar.draft': 'Чернетка',
    'sidebar.snapshotsTitle': 'Історія автознімків',
    'sidebar.snapshots': 'Знімки',
    'sidebar.darkTheme': 'Темна тема',
    'sidebar.logout': 'Вийти',
    'confirm.logoutTitle': 'Вийти з редакції?',
    'confirm.logoutBody': 'Знадобиться знову ввести пароль.',
    'confirm.logoutBtn': 'Вийти',
    'autosave.editing': 'Змінюю…',
    'autosave.saved': 'Збережено локально',
    'autosave.publishing': 'Зберігаю на VPS…',
    'autosave.published': 'Збережено на VPS ✓',
    'autosave.error': 'Помилка збереження — повторюю…',
    'autosave.errorFinal': 'Не вдалося зберегти на VPS (є локальна копія)',
    'autosave.nopw': 'Збережено локально (немає пароля редакції)',
    'content.restrictedNote': 'Ви можете редагувати й публікувати лише ті статті, які створили самі.',
  },
};
function getLang() {
  try {
    const stored = localStorage.getItem(I18N_LANG_KEY);
    if (stored && I18N_STRINGS[stored]) return stored;
  } catch { /* private mode */ }
  return 'en';
}
function t(key) {
  const lang = getLang();
  return I18N_STRINGS[lang]?.[key] ?? I18N_STRINGS.en[key] ?? key;
}
function applyI18n() {
  const lang = getLang();
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.getAttribute('data-i18n')); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder'))); });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => { el.setAttribute('title', t(el.getAttribute('data-i18n-title'))); });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
  // Pin buttons interpolate the section label that was just translated above
  // rather than carrying their own per-tab key; their pinned/unpinned title
  // text is finished off separately by the sidebar's own applyPins().
  document.querySelectorAll('.sb-pin[data-pin]').forEach((btn) => {
    const label = document.querySelector(`.tab-btn[data-tab="${btn.dataset.pin}"] .sb-label`)?.textContent || '';
    btn.setAttribute('aria-label', t('sb.pinAria').replace('%s', label));
    const tabBtn = document.querySelector(`.tab-btn[data-tab="${btn.dataset.pin}"]`);
    if (tabBtn) tabBtn.dataset.navLabel = label;
  });
  document.querySelectorAll('.i18n-lang-toggle').forEach((group) => {
    group.querySelectorAll('.auth-role-btn[data-lang]').forEach((btn) => {
      const active = btn.dataset.lang === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  });
}
function setLang(lang) {
  if (!I18N_STRINGS[lang]) return;
  try { localStorage.setItem(I18N_LANG_KEY, lang); } catch { /* private mode */ }
  applyI18n();
}
window.eprisT = t;
document.querySelectorAll('.i18n-lang-toggle').forEach((group) => {
  group.addEventListener('click', (e) => {
    const btn = e.target.closest('.auth-role-btn[data-lang]');
    if (!btn) return;
    setLang(btn.dataset.lang);
  });
});
applyI18n();

const DEFAULTS = Object.freeze({
  owner: 'eprisj',
  repo: 'eprisj.github.io',
  branch: 'main',
  path: 'src/content/site-content.json',
  uploadDir: 'public/uploads',
  message: 'chore(content): обновление контента через админку',
  rememberToken: false,
  token: '',
  autoLoadOnStart: true,
  autosaveInterval: 2,
  autosaveHistoryLimit: 10,
  autosaveToVps: false,
  imageCompression: true,
  imageMaxDimension: 2000
});

const STORAGE_KEY = 'epris-admin-settings-v3';
const DRAFT_KEY = 'epris-admin-draft-v1';
const DRAFT_SESSION_KEY = `${DRAFT_KEY}-session`;
const DEFAULT_LANGUAGE = 'EN';

const SECTION_CONFIG = {
  articles: { label: 'Статьи', titleField: 'title' },
  reviews: { label: 'Обзоры', titleField: 'title' },
  items: { label: 'Галерея', titleField: 'title' },
  libraryItems: { label: 'Библиотека', titleField: 'title' }
};

const ownerInput = byId('owner');
const repoInput = byId('repo');
const branchInput = byId('branch');
const pathInput = byId('path');
const uploadDirInput = byId('uploadDir');
const tokenInput = byId('token');
const rememberTokenInput = byId('rememberToken');
const autoLoadOnStartInput = byId('autoLoadOnStart');
const messageInput = byId('message');
const settingsAutosaveIntervalInput = byId('settingsAutosaveInterval');
const settingsAutosaveHistoryLimitInput = byId('settingsAutosaveHistoryLimit');
const settingsAutosaveToVpsInput = byId('settingsAutosaveToVps');
const settingsImageCompressionInput = byId('settingsImageCompression');
const settingsImageMaxDimensionInput = byId('settingsImageMaxDimension');
const workspaceCheckBtn = byId('workspaceCheckBtn');
const workspaceCheckResult = byId('workspaceCheckResult');
const exportRecoveryBtn = byId('exportRecoveryBtn');
const clearRecoveryBtn = byId('clearRecoveryBtn');
const editor = byId('editor');
const statusEl = byId('status');
const editorStateEl = byId('editorState');
const statsEl = byId('stats');
const repoSummaryEl = byId('repoSummary');

const loadBtn = byId('loadBtn');
const validateBtn = byId('validateBtn');
const formatBtn = byId('formatBtn');
const downloadBtn = byId('downloadBtn');
const saveBtn = byId('saveBtn');

const applyDefaultsBtn = byId('applyDefaultsBtn');
const resetSettingsBtn = byId('resetSettingsBtn');
const copySiteBtn = byId('copySiteBtn');

const visualSectionSelect = byId('visualSection');
const visualLangSelect = byId('visualLang');
// The site is English only since 11.11.2026: no translation nags in the admin.
const TRANSLATIONS_OFF = true;
const visualEntrySelect = byId('visualEntry');
const visualSearchInput = byId('visualSearch');
const visualStatusFilter = byId('visualStatusFilter');

const visualSort = byId('visualSort');
const visualPublicationSummary = byId('visualPublicationSummary');
const visualPublishBtn = byId('visualPublishBtn');
const visualDraftBtn = byId('visualDraftBtn');
const visualHideBtn = byId('visualHideBtn');
const addEntryBtn = byId('addEntryBtn');
const moveEntryUpBtn = byId('moveEntryUpBtn');
const moveEntryDownBtn = byId('moveEntryDownBtn');
const duplicateEntryBtn = byId('duplicateEntryBtn');
const deleteEntryBtn = byId('deleteEntryBtn');
const copyFromEnBtn = byId('copyFromEnBtn');
const translateEntryBtn = byId('translateEntryBtn');
const translateAllArticlesBtn = byId('translateAllArticlesBtn');
const downloadOriginalsBtn = byId('downloadOriginalsBtn');
const downloadAllOriginalsBtn = byId('downloadAllOriginalsBtn');
const downloadOriginalsText = byId('downloadOriginalsText');
const downloadAllOriginalsText = byId('downloadAllOriginalsText');
const mediaExportMeta = byId('mediaExportMeta');
const mediaExportProgress = byId('mediaExportProgress');
const languageSyncProgress = byId('languageSyncProgress');
const languageSyncScope = byId('languageSyncScope');
const applyEntryBtn = byId('applyEntryBtn');
const saveEntryBtn = byId('saveEntryBtn');
const saveEntryBtnText = byId('saveEntryBtnText');
const creatorQualityEl = document.getElementById('creatorQuality');
const creatorTitleInput = byId('creatorTitle');
const creatorCategoryInput = byId('creatorCategory');
const creatorSeedInput = byId('creatorSeed');
const creatorImageUrlInput = byId('creatorImageUrl');
const creatorImagePreview = byId('creatorImagePreview');
const insertStructureBtn = byId('insertStructureBtn');
const insertChecklistTemplateBtn = byId('insertChecklistTemplateBtn');
const insertPollTemplateBtn = byId('insertPollTemplateBtn');
const contentAuditMetricsEl = byId('contentAuditMetrics');
const entryPreviewEl = byId('entryPreview');
const findMissingLangBtn = byId('findMissingLangBtn');
const findNoPhotoBtn = byId('findNoPhotoBtn');
const findNoPollBtn = byId('findNoPollBtn');
const findThinTextBtn = byId('findThinTextBtn');
const visualFormEl = byId('visualForm');
const visualNoticeEl = byId('visualNotice');
const uploadDropZone = byId('uploadDropZone');
const imageFileInput = byId('imageFileInput');
const pickImageBtn = byId('pickImageBtn');
const uploadedImageUrlInput = byId('uploadedImageUrl');
const uploadedImagePagesUrlInput = byId('uploadedImagePagesUrl');
const useUploadedUrlBtn = byId('useUploadedUrlBtn');
const useUploadedPagesUrlBtn = byId('useUploadedPagesUrlBtn');
const copyUploadedUrlBtn = byId('copyUploadedUrlBtn');
const uploadHintEl = byId('uploadHint');
const monitorRunBtn = byId('monitorRunBtn');
const monitorSummaryEl = byId('monitorSummary');
const monitorGridEl = byId('monitorGrid');
const monitorTimestampEl = byId('monitorTimestamp');
const openRepoLink = byId('openRepoLink');
const openActionsLink = byId('openActionsLink');
const openPagesLink = byId('openPagesLink');

const interactiveButtons = [
  loadBtn,
  validateBtn,
  formatBtn,
  downloadBtn,
  saveBtn,
  applyDefaultsBtn,
  resetSettingsBtn,
  copySiteBtn,
  addEntryBtn,
  visualPublishBtn,
  visualDraftBtn,
  visualHideBtn,
  moveEntryUpBtn,
  moveEntryDownBtn,
  duplicateEntryBtn,
  deleteEntryBtn,
  copyFromEnBtn,
  translateEntryBtn,
  translateAllArticlesBtn,
  downloadOriginalsBtn,
  downloadAllOriginalsBtn,
  applyEntryBtn,
  saveEntryBtn,
  insertStructureBtn,
  insertChecklistTemplateBtn,
  insertPollTemplateBtn,
  findMissingLangBtn,
  findNoPhotoBtn,
  findNoPollBtn,
  findThinTextBtn,
  pickImageBtn,
  useUploadedUrlBtn,
  useUploadedPagesUrlBtn,
  copyUploadedUrlBtn,
  monitorRunBtn
];

let currentSha = '';
let lastSyncedSnapshot = '';
let pendingVisualEntryId = null;
let pendingHomepageCategory = null;
let visualRefreshTimer = null;
let draftSaveTimer = null;
let draftStorageWarningShown = false;
let monitorTimer = null;
let lastSyncedTime = null;

const toastContainerEl = byId('toastContainer');
const loadingBarEl = byId('loadingBar');
const lastSyncedEl = byId('lastSynced');
const helpBtn = byId('helpBtn');

function byId(id) {
  const element = document.getElementById(id);
  /* Панели, которых больше нет на сайте (Daily Picks, радио, переводы…), убраны
     из разметки вместе с кнопками; их старый код получает пустой узел вместо
     вылета всего редактора. */
  return element || document.createElement('div');
}


// Setup via URL: ?setup=TOKEN seeds localStorage and reloads clean
(function setupFromUrl() {
  const p = new URLSearchParams(location.search);
  const t = p.get('setup');
  if (t && t.length > 20) {
    localStorage.setItem('epris_admin_token', t);
    location.replace(location.pathname);
  }
})();

// Keep editorial punctuation literal. macOS/iOS and some writing extensions can
// silently turn a typed hyphen into an em dash; editors asked for the exact
// character they entered. This affects new typing only and never rewrites
// already published copy or pasted archival text.
document.addEventListener('focusin', (event) => {
  const field = event.target.closest('input, textarea, [contenteditable="true"]');
  if (!field) return;
  field.setAttribute('autocorrect', 'off');
  field.setAttribute('autocapitalize', 'off');
  field.setAttribute('spellcheck', 'false');
  field.setAttribute('data-gramm', 'false');
  field.setAttribute('data-gramm_editor', 'false');
});
document.addEventListener('beforeinput', (event) => {
  if (!['insertText', 'insertReplacementText'].includes(event.inputType)) return;
  if (!event.data || !event.data.includes('—')) return;
  const field = event.target.closest('input, textarea, [contenteditable="true"]');
  if (!field) return;
  event.preventDefault();
  const literal = event.data.replaceAll('—', '-');
  if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
    const start = field.selectionStart ?? field.value.length;
    const end = field.selectionEnd ?? start;
    field.setRangeText(literal, start, end, 'end');
    field.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }
  document.execCommand('insertText', false, literal);
}, true);

// ═══════════════════════════════════════════════════════════
// ── PUBLIC VISIBILITY REGISTRY ─────────────────────────────
// One non-destructive control plane for navigation, routes and individual
// editorial records. Missing values always fall back to the established site
// defaults, so older content JSON remains fully compatible.
(() => {
  const sectionRoot = document.getElementById('visibilitySections');
  const entityTabsRoot = document.getElementById('visibilityEntityTabs');
  const entityListRoot = document.getElementById('visibilityEntityList');
  const summaryRoot = document.getElementById('visibilitySummary');
  const searchInput = document.getElementById('visibilitySearch');
  const publishBtn = document.getElementById('visibilityPublishBtn');
  const showAllBtn = document.getElementById('visibilityShowAllBtn');
  const hideAllBtn = document.getElementById('visibilityHideAllBtn');
  const visibilityStatus = document.getElementById('visibilityStatus');
  if (!sectionRoot || !entityTabsRoot || !entityListRoot || !summaryRoot) return;

  const SECTION_DEFS = [
    { key: 'articles', label: 'Статьи',             path: '/articles',  page: true, navigation: true },
    { key: 'reviews',  label: 'Reviews',            path: '/reviews',   page: true, navigation: true },
    // Music moved to its own subdomain (music.eprisjournal.com) - it is
    // always live there regardless of this panel, so a page/navigation
    // toggle here would just be a control that visibly does nothing.
    { key: 'about',    label: 'About / Команда',    path: '/about',     page: true, navigation: true },
    { key: 'manifest', label: 'Манифест',           path: '/manifest',  page: true, navigation: false },
    { key: 'issue',    label: 'Текущий выпуск',     path: '/issue',     page: true, navigation: true },
  ];
  const ENTITY_DEFS = [
    { key: 'articles', label: 'Статьи' },
    { key: 'reviews', label: 'Reviews' },
    { key: 'authors', label: 'Команда' },
  ];

  let activeEntityKey = 'articles';
  let visibilityDirty = false;

  function currentData() {
    try { return JSON.parse(editor.value || '{}'); } catch { return null; }
  }

  function ensureConfig(data) {
    if (!data.visibility || typeof data.visibility !== 'object' || Array.isArray(data.visibility)) data.visibility = {};
    if (!data.visibility.sections || typeof data.visibility.sections !== 'object' || Array.isArray(data.visibility.sections)) data.visibility.sections = {};
    if (!data.visibility.entities || typeof data.visibility.entities !== 'object' || Array.isArray(data.visibility.entities)) data.visibility.entities = {};
    SECTION_DEFS.forEach((def) => {
      const current = data.visibility.sections[def.key];
      if (!current || typeof current !== 'object' || Array.isArray(current)) {
        data.visibility.sections[def.key] = { page: def.page, navigation: def.navigation };
      } else {
        if (typeof current.page !== 'boolean') current.page = def.page;
        if (typeof current.navigation !== 'boolean') current.navigation = def.navigation;
      }
    });
    ENTITY_DEFS.forEach((def) => {
      if (!data.visibility.entities[def.key] || typeof data.visibility.entities[def.key] !== 'object' || Array.isArray(data.visibility.entities[def.key])) {
        data.visibility.entities[def.key] = {};
      }
    });
    return data.visibility;
  }

  function sectionState(data, def) {
    const state = data?.visibility?.sections?.[def.key];
    return {
      page: typeof state?.page === 'boolean' ? state.page : def.page,
      navigation: typeof state?.navigation === 'boolean' ? state.navigation : def.navigation,
    };
  }

  function entityEntries(data, key) {
    if (!data) return [];
    if (key === 'studioProjects') return Array.isArray(data.studio?.projects) ? data.studio.projects : [];
    return Array.isArray(data[key]) ? data[key] : [];
  }

  function entityVisible(data, key, id) {
    return data?.visibility?.entities?.[key]?.[String(id)] !== false;
  }

  function entityTitle(entry, key) {
    if (key === 'authors') return entry.name || 'Без имени';
    return entry.title || entry.name || `Запись #${entry.id ?? '—'}`;
  }

  function entityMeta(entry, key) {
    const bits = [];
    if (entry.id != null) bits.push(`#${entry.id}`);
    if (key === 'articles') bits.push(entry.category, entry.date);
    else if (key === 'items') bits.push(entry.subtitle, entry.fig);
    else if (key === 'reviews') bits.push(entry.category, entry.subject);
    else if (key === 'authors') bits.push(entry.role, entry.active === false ? 'неактивен' : 'активен');
    else if (key === 'studioProjects') bits.push(entry.category, entry.year);
    if (entry.draft) bits.push('черновик');
    return bits.filter(Boolean).join(' · ');
  }

  function switchMarkup({ on, labelOn, labelOff, section, entity, field, disabled = false }) {
    const attrs = [
      section ? `data-visibility-section="${escapeHtml(section)}"` : '',
      entity != null ? `data-visibility-entity="${escapeHtml(String(entity))}"` : '',
      field ? `data-visibility-field="${escapeHtml(field)}"` : '',
    ].filter(Boolean).join(' ');
    return `<button type="button" class="visibility-switch${on ? ' is-on' : ''}" role="switch" aria-checked="${on}" ${attrs}${disabled ? ' disabled' : ''}>
      <span class="visibility-switch-dot" aria-hidden="true"></span>
      <span>${escapeHtml(on ? labelOn : labelOff)}</span>
    </button>`;
  }

  function renderSections(data) {
    sectionRoot.innerHTML = SECTION_DEFS.map((def) => {
      const state = sectionState(data, def);
      return `<div class="visibility-section-row${state.page ? '' : ' is-closed'}">
        <div class="visibility-row-copy">
          <div class="visibility-row-title">${escapeHtml(def.label)}</div>
          <div class="visibility-row-meta">${escapeHtml(def.path)}${!state.page ? ' · прямая ссылка закрыта' : (!state.navigation ? ' · доступен только по ссылке' : '')}</div>
        </div>
        ${switchMarkup({ on: state.navigation && state.page, labelOn: 'В меню', labelOff: 'Не в меню', section: def.key, field: 'navigation', disabled: !state.page })}
        ${switchMarkup({ on: state.page, labelOn: 'Страница', labelOff: 'Закрыта', section: def.key, field: 'page' })}
      </div>`;
    }).join('');
  }

  function renderEntityTabs(data) {
    entityTabsRoot.innerHTML = ENTITY_DEFS.map((def) => {
      const entries = entityEntries(data, def.key);
      const visible = entries.filter((entry) => entityVisible(data, def.key, entry.id)).length;
      return `<button type="button" class="visibility-entity-tab" role="tab" aria-selected="${activeEntityKey === def.key}" data-visibility-entity-tab="${def.key}">${escapeHtml(def.label)} · ${visible}/${entries.length}</button>`;
    }).join('');
  }

  function renderEntities(data) {
    const query = (searchInput?.value || '').trim().toLocaleLowerCase();
    const entries = entityEntries(data, activeEntityKey).filter((entry) => {
      if (!query) return true;
      return `${entityTitle(entry, activeEntityKey)} ${entityMeta(entry, activeEntityKey)}`.toLocaleLowerCase().includes(query);
    });
    if (!entries.length) {
      entityListRoot.innerHTML = `<div class="visibility-empty">${query ? 'По этому запросу ничего не найдено.' : 'В этом разделе пока нет записей.'}</div>`;
      return;
    }
    entityListRoot.innerHTML = entries.map((entry) => {
      const on = entityVisible(data, activeEntityKey, entry.id);
      return `<div class="visibility-entity-row${on ? '' : ' is-hidden'}">
        <div class="visibility-row-copy">
          <div class="visibility-row-title">${escapeHtml(entityTitle(entry, activeEntityKey))}</div>
          <div class="visibility-row-meta">${escapeHtml(entityMeta(entry, activeEntityKey))}</div>
        </div>
        ${switchMarkup({ on, labelOn: 'Показывается', labelOff: 'Скрыто', entity: entry.id, field: activeEntityKey })}
      </div>`;
    }).join('');
  }

  function renderSummary(data) {
    const pageVisible = SECTION_DEFS.filter((def) => sectionState(data, def).page).length;
    const navigationVisible = SECTION_DEFS.filter((def) => {
      const state = sectionState(data, def);
      return state.page && state.navigation;
    }).length;
    let total = 0;
    let visible = 0;
    ENTITY_DEFS.forEach((def) => {
      const entries = entityEntries(data, def.key);
      total += entries.length;
      visible += entries.filter((entry) => entityVisible(data, def.key, entry.id)).length;
    });
    summaryRoot.innerHTML = [
      { value: `${pageVisible}/${SECTION_DEFS.length}`, label: 'открытых разделов' },
      { value: navigationVisible, label: 'пунктов в меню' },
      { value: `${visible}/${total}`, label: 'видимых материалов' },
    ].map((item) => `<div class="visibility-summary-card"><div class="visibility-summary-value">${item.value}</div><div class="visibility-summary-label">${item.label}</div></div>`).join('');
  }

  function render() {
    const data = currentData();
    if (!data || !Array.isArray(data.articles)) {
      sectionRoot.innerHTML = '<div class="visibility-empty">Сначала загрузите контент с VPS.</div>';
      entityTabsRoot.innerHTML = '';
      entityListRoot.innerHTML = '<div class="visibility-empty">Контент не загружен.</div>';
      summaryRoot.innerHTML = '';
      if (publishBtn) publishBtn.disabled = true;
      return;
    }
    if (publishBtn) publishBtn.disabled = false;
    if (!isEditorDirty()) visibilityDirty = false;
    renderSummary(data);
    renderSections(data);
    renderEntityTabs(data);
    renderEntities(data);
    if (visibilityStatus) visibilityStatus.textContent = visibilityDirty ? 'Изменения в локальном черновике' : 'Синхронизировано с контентом';
  }

  function commit(data, message) {
    editor.value = JSON.stringify(data, null, 2);
    visibilityDirty = true;
    saveDraft();
    updateStats(data);
    updateEditorState();
    try { renderDashboard(); } catch {}
    render();
    setStatus('info', message, { sticky: true });
  }

  sectionRoot.addEventListener('click', (event) => {
    const button = event.target.closest('[data-visibility-section]');
    if (!button || button.disabled) return;
    const data = currentData();
    if (!data) return;
    const visibility = ensureConfig(data);
    const key = button.dataset.visibilitySection;
    const field = button.dataset.visibilityField;
    const state = visibility.sections[key];
    if (!state || !['page', 'navigation'].includes(field)) return;

    if (field === 'page' && state.page) {
      const openCount = SECTION_DEFS.filter((def) => sectionState(data, def).page).length;
      if (openCount <= 1) {
        showToast('error', 'Нельзя закрыть последний доступный раздел сайта.');
        return;
      }
    }
    state[field] = !state[field];
    if (field === 'page' && !state.page) state.navigation = false;
    if (field === 'navigation' && state.navigation) state.page = true;
    commit(data, `Видимость раздела «${SECTION_DEFS.find((def) => def.key === key)?.label || key}» изменена.`);
  });

  entityTabsRoot.addEventListener('click', (event) => {
    const button = event.target.closest('[data-visibility-entity-tab]');
    if (!button) return;
    activeEntityKey = button.dataset.visibilityEntityTab;
    if (searchInput) searchInput.value = '';
    render();
  });

  entityListRoot.addEventListener('click', (event) => {
    const button = event.target.closest('[data-visibility-entity]');
    if (!button) return;
    const data = currentData();
    if (!data) return;
    const visibility = ensureConfig(data);
    const key = button.dataset.visibilityField;
    const id = String(button.dataset.visibilityEntity);
    const bucket = visibility.entities[key];
    bucket[id] = bucket[id] === false;
    commit(data, `${bucket[id] ? 'Показана' : 'Скрыта'} запись «${entityTitle(entityEntries(data, key).find((entry) => String(entry.id) === id) || {}, key)}».`);
  });

  searchInput?.addEventListener('input', () => renderEntities(currentData()));

  showAllBtn?.addEventListener('click', () => {
    const data = currentData();
    if (!data) return;
    const visibility = ensureConfig(data);
    entityEntries(data, activeEntityKey).forEach((entry) => { visibility.entities[activeEntityKey][String(entry.id)] = true; });
    commit(data, 'Все записи выбранного раздела будут показаны.');
  });

  hideAllBtn?.addEventListener('click', async () => {
    const data = currentData();
    if (!data) return;
    const def = ENTITY_DEFS.find((item) => item.key === activeEntityKey);
    const confirmed = await showConfirmModal(
      `Скрыть все: ${def?.label || activeEntityKey}?`,
      'Записи не удалятся и останутся в редакторе. На публичном сайте выбранный список станет пустым после публикации.',
      'Скрыть все'
    );
    if (!confirmed) return;
    const visibility = ensureConfig(data);
    entityEntries(data, activeEntityKey).forEach((entry) => { visibility.entities[activeEntityKey][String(entry.id)] = false; });
    commit(data, 'Все записи выбранного раздела будут скрыты.');
  });

  publishBtn?.addEventListener('click', async () => {
    const data = currentData();
    if (!data) { showToast('error', 'Сначала загрузите контент.'); return; }
    const confirmed = await showConfirmModal(
      'Опубликовать видимость?',
      'Настройки видимости и остальные изменения текущего черновика будут сохранены на <strong>VPS</strong>. Сайт обновится сразу.',
      'Опубликовать'
    );
    if (!confirmed) return;
    const pw = getAdminPassword();
    if (!pw) { showToast('error', 'Сессия истекла — войдите в админку заново.'); return; }
    publishBtn.disabled = true;
    if (visibilityStatus) visibilityStatus.textContent = 'Публикация…';
    try {
      validateShape(data);
      const res = await fetch(CONTENT_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Password': pw },
        body: JSON.stringify(data),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok || !result.ok) throw new Error(result.error || `VPS вернул статус ${res.status}`);
      editor.value = JSON.stringify(data, null, 2);
      setLastSyncedSnapshotFromText(editor.value);
      clearStoredDraft();
      lastSyncedTime = new Date();
      visibilityDirty = false;
      updateLastSyncedBadge();
      setStatus('success', 'Видимость опубликована — сайт обновлён мгновенно');
      render();
    } catch (error) {
      showToast('error', getErrorMessage(error));
      if (visibilityStatus) visibilityStatus.textContent = 'Ошибка публикации — изменения сохранены локально';
    } finally {
      publishBtn.disabled = false;
    }
  });

  document.querySelector('[data-tab="visibility"]')?.addEventListener('click', () => setTimeout(render, 40));
  window._renderVisibility = render;
  setTimeout(render, 900);
})();

// ===== AUTH GATE =====
const AUTH_STORAGE_KEY    = 'epris_admin_token';
const AUTH_PW_STORAGE_KEY = 'epris_admin_pw_saved';
const AUTH_LOGIN_STORAGE_KEY = 'epris_admin_login_saved';

// ── Content API: the VPS is the source of truth (instant publish, no rebuild) ──
const CONTENT_API = CONTENT_API_BASE;
function getAdminPassword() {
  try {
    const b64 = localStorage.getItem(AUTH_PW_STORAGE_KEY);
    return b64 ? atob(b64) : '';
  } catch { return ''; }
}
const authOverlay = byId('authOverlay');
const authRememberCheck = byId('authRememberCheck');
const authError = byId('authError');
const authLoading = byId('authLoading');

async function verifyToken(token) {
  const resp = await fetch('https://api.github.com/user', {
    headers: { 'Authorization': `token ${token}`, 'Accept': 'application/vnd.github.v3+json' }
  });
  if (!resp.ok) throw new Error('Недействительный токен');
  return await resp.json();
}

// Suppresses the floating toast popups while the post-login content load runs,
// so logging in doesn't immediately throw a notification banner at the user.
// The inline status line still updates — only the toast is skipped.
let suppressLoginToasts = false;
async function initAfterLogin() {
  suppressLoginToasts = true;
  try {
    await init({ fromLogin: true });
  } finally {
    suppressLoginToasts = false;
  }
}

function setAuthBusy(isBusy) {
  authLoading.hidden = !isBusy;
  if (byId('authLoginPwBtn')) byId('authLoginPwBtn').disabled = isBusy;
}

function showAuthError(msg) {
  authError.textContent = msg;
  authError.hidden = false;
  setAuthBusy(false);
}

function hideAuthOverlay() {
  authOverlay.classList.add('hidden');
  setTimeout(() => { authOverlay.style.display = 'none'; }, 350);
}

// removed handleLogin

async function tryAutoLogin() {
  // 1. Try saved PAT — trusted as-is, the VPS doesn't depend on GitHub being
  // reachable, so we don't re-verify it against GitHub on every page load.
  const savedPat = localStorage.getItem(AUTH_STORAGE_KEY);
  if (savedPat) {
    tokenInput.value = savedPat;
    rememberTokenInput.checked = true;
    const rt = localStorage.getItem('epris_radio_admin_pw');
    if (rt) applyRadioToken(rt);
    // No /token round-trip on this path, so the role is whatever the last
    // real login stored — not re-derived, just re-applied.
    applyRoleVisibility(getSessionRole());
    hideAuthOverlay();
    await initAfterLogin();
    return;
  }
  // 2. Exchange a previously-remembered password for a fresh PAT (only present
  // if the user logged in with "Запомнить" checked — VPS-validated; GitHub PAT
  // is only carried along for the optional GitHub-dependent features below)
  const savedPwB64 = localStorage.getItem(AUTH_PW_STORAGE_KEY);
  if (savedPwB64) {
    setAuthBusy(true);
    try {
      const pw = atob(savedPwB64);
      const login = localStorage.getItem(AUTH_LOGIN_STORAGE_KEY) || '';
      const res = await fetch(TOKEN_API, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password: pw }),
      });
      const data = await res.json();
      // Editor accounts never get a GitHub PAT back (see /token on the VPS) —
      // token is deliberately "" for them, so only admin logins require it.
      if (data.ok && (data.token || data.role !== 'admin')) {
        tokenInput.value = data.token;
        localStorage.setItem(AUTH_STORAGE_KEY, data.token);
        applyRadioToken(data.radio_token);
        setSessionRole(data.role);
        setSessionRestricted(data.restricted);
        applyRoleVisibility(data.role);
        rememberTokenInput.checked = true;
        hideAuthOverlay();
        await initAfterLogin();
        return;
      }
    } catch { /* fall through to login form */ }
    localStorage.removeItem(AUTH_PW_STORAGE_KEY);
  }
  setAuthBusy(false);
}

// ── Password login (exchanges password → GitHub PAT + radio token) ──
const TOKEN_API = 'https://api.eprisjournal.com/token';
const authPasswordInput = byId('authPasswordInput');
const authLoginInput = byId('authLoginInput');
const authLoginField = byId('authLoginField');
const authLoginPwBtn = byId('authLoginPwBtn');
const authFormPassword = byId('authFormPassword');

// ── Role: which tab is selected at login, and which role the server actually
// granted. Two different things on purpose — the button is just what you
// clicked; the server is what decides, based on the password you typed. ──
const AUTH_ROLE_STORAGE_KEY = 'epris_admin_role';
const authRoleToggle = byId('authRoleToggle');
let selectedLoginRole = 'admin';

// Only editor accounts are named/shared enough to need a login — the admin
// password is the owner's own credential, so that tab skips straight to
// password-only, same as before editor accounts existed.
function applyLoginFieldVisibility() {
  if (authLoginField) authLoginField.hidden = selectedLoginRole !== 'editor';
}
authRoleToggle?.addEventListener('click', (e) => {
  const btn = e.target.closest('.auth-role-btn');
  if (!btn) return;
  selectedLoginRole = btn.dataset.role;
  authRoleToggle.querySelectorAll('.auth-role-btn').forEach((b) => {
    const active = b === btn;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  applyLoginFieldVisibility();
});
applyLoginFieldVisibility();

function getSessionRole() {
  try { return localStorage.getItem(AUTH_ROLE_STORAGE_KEY) || ''; } catch { return ''; }
}
function setSessionRole(role) {
  try {
    if (role) localStorage.setItem(AUTH_ROLE_STORAGE_KEY, role);
    else localStorage.removeItem(AUTH_ROLE_STORAGE_KEY);
  } catch { /* */ }
}
// A restricted editor (see ACCOUNTS in deploy-webhook.js) can only edit or
// publish articles/reviews it created itself — enforced server-side on every
// /content save. This flag only drives the client-side heads-up (a note in
// Публикации); it is never the actual gate.
const AUTH_RESTRICTED_STORAGE_KEY = 'epris_admin_restricted';
function getSessionRestricted() {
  try { return localStorage.getItem(AUTH_RESTRICTED_STORAGE_KEY) === '1'; } catch { return false; }
}
function setSessionRestricted(flag) {
  try {
    if (flag) localStorage.setItem(AUTH_RESTRICTED_STORAGE_KEY, '1');
    else localStorage.removeItem(AUTH_RESTRICTED_STORAGE_KEY);
  } catch { /* */ }
}
// An editor's job is writing and publishing — everything else (taxonomy,
// site design, homepage placement, system/infra tabs) is an owner decision.
// Публикации already covers both articles and reviews via its own "Раздел"
// dropdown, and the article/block editor has its own inline image upload,
// so no other tab is actually needed to write and publish a piece — hence
// a whitelist, not a growing blacklist. (radio/passports/showcase also
// reject a non-admin password outright server-side; monitor/history/
// settings/appearance hold the raw GitHub PAT and site-wide config — an
// editor reaching Settings could read out full repo-write access.)
const EDITOR_VISIBLE_TABS = ['content'];
function applyRoleVisibility(role) {
  const isEditor = role === 'editor';
  document.body.classList.toggle('role-editor', isEditor);
  document.querySelectorAll('.tab-btn[data-tab]').forEach((btn) => {
    const hide = isEditor && !EDITOR_VISIBLE_TABS.includes(btn.dataset.tab);
    const item = btn.closest('.sb-item') || btn;
    item.hidden = hide;
    // If an editor session had a now-hidden tab open from a prior admin
    // session sharing the same browser, don't leave it selected-but-hidden.
    if (hide && btn.classList.contains('active')) {
      document.querySelector('.tab-btn[data-tab="content"]')?.click();
    }
  });
  // Collapse sidebar groups left with nothing visible in them (every group
  // except Публикации's own, once an editor is signed in) rather than
  // showing empty collapsible headers.
  document.querySelectorAll('.sb-group').forEach((group) => {
    const anyVisible = Array.from(group.querySelectorAll('.sb-item')).some((item) => !item.hidden);
    group.hidden = isEditor && !anyVisible;
  });
  if (isEditor) document.querySelector('.tab-btn[data-tab="content"]')?.click();
  // The media-library delete button (Upload tab, shared with the article
  // image picker) is gated separately, at render time in renderGrid — that
  // grid re-renders on every picker open, so a one-time sweep here wouldn't
  // reach buttons drawn after login.
  const restrictedNote = byId('restrictedEditorNote');
  if (restrictedNote) restrictedNote.hidden = !(isEditor && getSessionRestricted());
}

function applyRadioToken(rt) {
  if (!rt) return;
  try { localStorage.setItem('epris_radio_admin_pw', rt); } catch { /* */ }
  const el = byId('radioAdminToken');
  if (el) el.value = rt;
}

async function handlePasswordLogin() {
  const login = (authLoginInput?.value || '').trim();
  const pw = (authPasswordInput?.value || '').trim();
  if (selectedLoginRole === 'editor' && !login) { showAuthError(t('auth.err.enterLogin')); return; }
  if (!pw) { showAuthError(t('auth.err.enterPassword')); return; }
  authError.hidden = true;
  setAuthBusy(true);
  try {
    const res = await fetch(TOKEN_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login, password: pw, role: selectedLoginRole }),
    });
    const data = await res.json();
    // Editor accounts never get a GitHub PAT back (see /token on the VPS) —
    // token is deliberately "" for them, so only admin logins require it.
    if (!data.ok || (data.role === 'admin' && !data.token)) throw new Error(data.error || 'invalid password');
    applyRadioToken(data.radio_token);
    setSessionRole(data.role);
    setSessionRestricted(data.restricted);
    applyRoleVisibility(data.role);
    // Password is already validated by the VPS — log in immediately. The
    // GitHub PAT is only carried along for optional GitHub-dependent features
    // (Monitoring tab), never required for the login itself.
    tokenInput.value = data.token;
    if (authRememberCheck?.checked ?? true) {
      localStorage.setItem(AUTH_STORAGE_KEY, data.token);
      localStorage.setItem(AUTH_PW_STORAGE_KEY, btoa(pw));
      localStorage.setItem(AUTH_LOGIN_STORAGE_KEY, login);
      rememberTokenInput.checked = true;
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(AUTH_PW_STORAGE_KEY);
      localStorage.removeItem(AUTH_LOGIN_STORAGE_KEY);
      rememberTokenInput.checked = false;
    }
    hideAuthOverlay();
    await initAfterLogin();
  } catch (e) {
    const roleLabel = selectedLoginRole === 'admin' ? t('auth.role.admin') : t('auth.role.editor');
    if (/not valid for the .* role/i.test(e.message)) {
      showAuthError(t('auth.err.roleMismatch').replace('%role%', roleLabel));
    } else if (/invalid login or password/i.test(e.message)) {
      showAuthError(t('auth.err.invalidLoginPassword'));
    } else {
      showAuthError(e.message === 'invalid password' || /invalid/i.test(e.message) || /fetch/i.test(e.message) ? t('auth.err.connectionOrWrongPassword') : t('auth.err.loginErrorPrefix') + e.message);
    }
  }
}

function logout() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(AUTH_PW_STORAGE_KEY);
  localStorage.removeItem(AUTH_LOGIN_STORAGE_KEY);
  localStorage.removeItem('epris_radio_admin_pw');
  setSessionRole(null);
  setSessionRestricted(false);
  window.location.reload();
}

// Password login bound directly
authLoginPwBtn?.addEventListener('click', handlePasswordLogin);
authLoginInput?.addEventListener('keydown', (e) => { if (e.key === 'Enter') handlePasswordLogin(); });
authPasswordInput?.addEventListener('keydown', (e) => { if (e.key === 'Enter') handlePasswordLogin(); });
byId('logoutBtn')?.addEventListener('click', async () => {
  if (await showConfirmModal(t('confirm.logoutTitle'), t('confirm.logoutBody'), t('confirm.logoutBtn'))) logout();
});

// Bootstrap: auth gate first, then init
setTimeout(() => { if (!authOverlay.classList.contains('hidden')) authLoginInput?.focus(); }, 200);
// Deferred to a fresh task: tryAutoLogin's synchronous call chain reaches deep
// into the file (init -> refreshVisualEditor -> renderContentCommand ->
// buildSectionAudit -> getTranslationLanguages -> getTranslationTargetCode),
// which touches `const TRANSLATION_TARGET_CODES` declared thousands of lines
// below this point. Calling it inline here threw "Cannot access before
// initialization" (TDZ) on every load, which aborted init() before it ever
// reached loadFromGitHub() — the admin silently never fetched fresh content
// and was stuck on whatever was last saved to localStorage. setTimeout(0)
// lets the rest of the module finish evaluating first.
setTimeout(tryAutoLogin, 0);

async function init(options = {}) {
  const { fromLogin = false } = options;
  hydrateSettings();
  bindEvents();
  syncRepoSummary();
  syncUploadHint();
  syncExternalLinks();
  updateStatsFromEditor();
  refreshVisualEditor();
  updateEditorState();
  saveSettings();

  if (fromLogin || getConfig().autoLoadOnStart) {
    await loadFromGitHub();
  } else {
    await loadAutosaveHistory();
    await restoreDraftIfAny();
  }
  queueMonitoringChecks(320, 'local');
}

function bindEvents() {
  loadBtn.addEventListener('click', loadFromGitHub);
  validateBtn.addEventListener('click', validateJson);
  formatBtn.addEventListener('click', formatJson);
  downloadBtn.addEventListener('click', downloadJson);
  saveBtn.addEventListener('click', saveToGitHub);

  applyDefaultsBtn.addEventListener('click', () => applyDefaults(true));
  resetSettingsBtn.addEventListener('click', resetSavedSettings);
  copySiteBtn.addEventListener('click', copyPagesUrl);
  workspaceCheckBtn.addEventListener('click', () => { void runWorkspaceDiagnostics(); });
  exportRecoveryBtn.addEventListener('click', () => { void exportLocalRecovery(); });
  clearRecoveryBtn.addEventListener('click', () => { void clearLocalRecovery(); });
  settingsAutosaveToVpsInput.addEventListener('change', () => {
    setAutosavePublishPreference(settingsAutosaveToVpsInput.checked);
    saveSettings();
  });

  visualSectionSelect.addEventListener('change', () => {
    pendingVisualEntryId = null;
    pendingHomepageCategory = null;
    refreshVisualEditor();
  });

  visualLangSelect.addEventListener('change', () => {
    pendingVisualEntryId = null;
    pendingHomepageCategory = null;
    refreshVisualEditor();
  });

  visualEntrySelect.addEventListener('change', () => {
    pendingVisualEntryId = null;
    pendingHomepageCategory = null;
    renderVisualForm();
    // Scroll editor into view
    setTimeout(() => {
      const pane = document.getElementById('editorSplit');
      if (pane) pane.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  });

  visualSearchInput.addEventListener('input', () => {
    pendingVisualEntryId = null;
    pendingHomepageCategory = null;
    refreshVisualEditor();
  });

  visualStatusFilter.addEventListener('change', () => {
    pendingVisualEntryId = null;
    pendingHomepageCategory = null;
    refreshVisualEditor();
  });

  visualSort.addEventListener('change', () => {
    pendingVisualEntryId = null;
    pendingHomepageCategory = null;
    refreshVisualEditor();
  });

  document.getElementById('entryLangSyncBtn')?.addEventListener('click', () => {
    translateSelectedEntryToAvailableLanguages();
  });
  document.getElementById('entryLangAuto')?.addEventListener('change', (event) => {
    try { localStorage.setItem(ENTRY_AUTOTRANSLATE_KEY, event.target.checked ? '1' : '0'); } catch { /* приватный режим */ }
    setStatus('info', event.target.checked
      ? 'Переводы будут обновляться сразу после сохранения английской версии.'
      : 'Переводы обновляются только по кнопке «Синхронизировать».');
  });
  document.getElementById('previewLinkBtn')?.addEventListener('click', copyEntryPreviewLink);
  addEntryBtn.addEventListener('click', openEntryWizard);
  bindEntryWizard();
  moveEntryUpBtn.addEventListener('click', () => moveVisualEntry(-1));
  moveEntryDownBtn.addEventListener('click', () => moveVisualEntry(1));
  duplicateEntryBtn.addEventListener('click', duplicateVisualEntry);
  deleteEntryBtn.addEventListener('click', deleteVisualEntry);
  copyFromEnBtn.addEventListener('click', copyFromEnglishEntry);
  translateEntryBtn.addEventListener('click', translateSelectedEntryToAvailableLanguages);
  translateAllArticlesBtn.addEventListener('click', translateCurrentSectionToAvailableLanguages);
  downloadOriginalsBtn.addEventListener('click', () => downloadArticleOriginals(false));
  downloadAllOriginalsBtn.addEventListener('click', () => downloadArticleOriginals(true));
  applyEntryBtn.addEventListener('click', applyVisualChanges);
  saveEntryBtn.addEventListener('click', saveCurrentEntryOnly);
  visualPublishBtn.addEventListener('click', () => updateSelectedPublicationState('live'));
  visualDraftBtn.addEventListener('click', () => updateSelectedPublicationState('draft'));
  visualHideBtn.addEventListener('click', () => updateSelectedPublicationState('hidden'));
  insertStructureBtn.addEventListener('click', () => appendArticlePreset('structure'));
  insertChecklistTemplateBtn.addEventListener('click', () => appendArticlePreset('checklist'));
  insertPollTemplateBtn.addEventListener('click', () => appendArticlePreset('poll'));

  // Creator Image Upload & Preview
  if (creatorImageUrlInput) {
    creatorImageUrlInput.addEventListener('input', () => {
      const url = creatorImageUrlInput.value.trim();
      if (creatorImagePreview) {
        if (url) {
          creatorImagePreview.src = url;
          creatorImagePreview.removeAttribute('hidden');
        } else {
          creatorImagePreview.setAttribute('hidden', 'hidden');
          creatorImagePreview.src = '';
        }
      }
    });
    bindUploadButton('creatorImageUploadBtn', 'creatorImageUploadInput', 'creatorImageUrl', () => {
      creatorImageUrlInput.dispatchEvent(new Event('input'));
    });
  }
  findMissingLangBtn.addEventListener('click', () => selectFirstIssueEntry('missingLang'));
  findNoPhotoBtn.addEventListener('click', () => selectFirstIssueEntry('noPhoto'));
  findNoPollBtn.addEventListener('click', () => selectFirstIssueEntry('noPoll'));
  findThinTextBtn.addEventListener('click', () => selectFirstIssueEntry('thinText'));
  pickImageBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    pickImageFile();
  });
  useUploadedUrlBtn.addEventListener('click', useUploadedUrlInCurrentEntry);
  useUploadedPagesUrlBtn.addEventListener('click', useUploadedPagesUrlInCurrentEntry);
  copyUploadedUrlBtn.addEventListener('click', copyUploadedUrl);
  imageFileInput.addEventListener('change', onImageFileChange);
  monitorRunBtn.addEventListener('click', () => runMonitoringChecks({ mode: 'full' }));
  /* Внешние проверки (GitHub, деплой, сайт, папка загрузок) больше не бегут при
     каждом открытии панели и не отбирают канал у загрузки документа: один раз
     за сеанс они запускаются, когда открывают «Мониторинг». */
  let monitorFullRan = false;
  document.addEventListener('click', (event) => {
    if (monitorFullRan || !event.target.closest('[data-tab="monitor"]')) return;
    monitorFullRan = true;
    queueMonitoringChecks(150, 'full');
  });

  uploadDropZone.addEventListener('click', pickImageFile);
  uploadDropZone.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }
    event.preventDefault();
    pickImageFile();
  });
  uploadDropZone.addEventListener('dragenter', onUploadDragEnter);
  uploadDropZone.addEventListener('dragover', onUploadDragEnter);
  uploadDropZone.addEventListener('dragleave', onUploadDragLeave);
  uploadDropZone.addEventListener('drop', onUploadDrop);
  // Paste a screenshot/copied image straight in (Ctrl/Cmd+V) while on the
  // Upload tab — skips the save-to-disk-then-browse round trip.
  document.addEventListener('paste', onUploadPaste);

  const inputs = [
    ownerInput,
    repoInput,
    branchInput,
    pathInput,
    uploadDirInput,
    tokenInput,
    rememberTokenInput,
    autoLoadOnStartInput,
    settingsAutosaveIntervalInput,
    settingsAutosaveHistoryLimitInput,
    settingsImageCompressionInput,
    settingsImageMaxDimensionInput,
    messageInput
  ];

  for (const input of inputs) {
    input.addEventListener('change', () => {
      saveSettings();
      syncRepoSummary();
      syncUploadHint();
      syncExternalLinks();
      queueMonitoringChecks(550, 'local');
      if (input === settingsAutosaveIntervalInput || input === settingsAutosaveHistoryLimitInput) {
        startAutosave();
        setAutosaveNote(autosaveLocalNote());
      }
    });
    input.addEventListener('input', () => {
      saveSettings();
      syncRepoSummary();
      syncUploadHint();
      syncExternalLinks();
      queueMonitoringChecks(550, 'local');
    });
  }

  let editorInputTimer = null;
  let editorStatsTimer = null;
  editor.addEventListener('input', () => {
    clearTimeout(editorInputTimer);
    editorInputTimer = setTimeout(updateEditorState, 150);
    clearTimeout(editorStatsTimer);
    editorStatsTimer = setTimeout(updateStatsFromEditor, 1200);
    scheduleDraftSave();
    scheduleVisualRefresh();
    queueMonitoringChecks(350, 'local');
  });

  helpBtn.addEventListener('click', showShortcutsPanel);

  document.addEventListener('keydown', (event) => {
    if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA' && document.activeElement?.tagName !== 'SELECT') {
      event.preventDefault();
      showShortcutsPanel();
      return;
    }

    const isMeta = event.metaKey || event.ctrlKey;
    if (!isMeta) {
      return;
    }

    const key = event.key.toLowerCase();

    if (key === 's' && !event.shiftKey) {
      event.preventDefault();
      saveToGitHub();
    }

    if (key === 'l' && event.shiftKey) {
      event.preventDefault();
      loadFromGitHub();
    }

    if (key === 'f' && event.shiftKey) {
      event.preventDefault();
      formatJson();
    }
  });

  window.addEventListener('beforeunload', (event) => {
    if (!isEditorDirty()) {
      return;
    }
    event.preventDefault();
    event.returnValue = '';
  });

  updateCreatorStudioForSection();
}

/* Выбор типа записи переехал в мастер создания: он сам знает, что делать в
   «Статьях», а что в «Обзорах». Прежние группы кнопок под редактором, которые
   приходилось прятать и показывать под текущий раздел, удалены — вместе с
   классом ошибок, когда нажатие в разделе «Обзоры» молча создавало статью. */
function updateCreatorStudioForSection() {
  const insertGroup = document.getElementById('articleInsertGroup');
  if (insertGroup) insertGroup.hidden = visualSectionSelect.value !== 'articles';
}

function scheduleVisualRefresh() {
  if (visualRefreshTimer) {
    clearTimeout(visualRefreshTimer);
  }

  visualRefreshTimer = setTimeout(() => {
    refreshVisualEditor();
  }, 180);
}

function queueMonitoringChecks(delay = 450, mode = 'local') {
  if (monitorTimer) {
    clearTimeout(monitorTimer);
  }

  monitorTimer = setTimeout(() => {
    runMonitoringChecks({ mode });
  }, delay);
}

/* Нормализация — это полный разбор и обратная сборка всего документа сайта, а
   он весит около двух мегабайт. Функция чистая (строка на входе, строка на
   выходе), но `isEditorDirty()` дёргает её из четырнадцати мест, и за одно
   сохранение она успевала отработать несколько раз подряд на одной и той же
   строке: сначала из `updateEditorState()`, потом из `saveDraft()`. Помним
   последнюю пару вход/выход — повторные вызовы становятся сравнением ссылок.

   Кэш на одну запись выбран намеренно: во время набора текста строка меняется
   каждые 450 мс, и словарь по всем виденным версиям документа просто держал бы
   в памяти мегабайты мусора ради попаданий, которых не будет. */
let _normalizeCacheIn = null;
let _normalizeCacheOut = null;
function normalizeJsonText(text) {
  const raw = String(text || '').trim();
  if (!raw) {
    return '';
  }
  if (raw === _normalizeCacheIn) return _normalizeCacheOut;

  let out;
  try {
    out = JSON.stringify(JSON.parse(raw));
  } catch {
    out = raw;
  }
  _normalizeCacheIn = raw;
  _normalizeCacheOut = out;
  return out;
}

/* Тот, кто только что собрал текст документа из объекта, знает нормализованный
   вид даром: это тот же объект без отступов. Без этой подсказки ближайший
   `isEditorDirty()` разбирал бы свежую строку заново — а разбор двух мегабайт
   втрое дороже, чем сборка компактной строки из готового объекта. */
function rememberNormalizedJson(rawText, dataObject) {
  try {
    const raw = String(rawText || '').trim();
    if (!raw) return;
    _normalizeCacheIn = raw;
    /* Без объекта считаем, что текст уже компактный, то есть сам себе
       нормализованный вид, — тогда подсказка достаётся вообще бесплатно. */
    _normalizeCacheOut = dataObject === undefined ? raw : JSON.stringify(dataObject);
  } catch {
    _normalizeCacheIn = null;
    _normalizeCacheOut = null;
  }
}

function setLastSyncedSnapshotFromText(text) {
  lastSyncedSnapshot = normalizeJsonText(text);
  updateEditorState();
}

function isEditorDirty() {
  const current = normalizeJsonText(editor.value);
  return current !== lastSyncedSnapshot;
}

/* Несохранённое видно не только строчкой в углу.

   Мария сделала карточки галереи, увидела в панели «есть локальные изменения»
   и решила, что работа сохранена: слово «сохранились» в её понимании и
   означало это. На сайт карточки не попали, потому что живой номер меняет
   только публикация.

   Поэтому при несохранённых правках сверху появляется полоса: она говорит
   прямо, что читатели этих изменений не видят, и даёт кнопку, которой их
   можно выпустить, не разыскивая её в панели. */
function publishUnpublishedChanges() {
  let hasHomepageDraft = false;
  try {
    const data = JSON.parse(editor.value || '{}');
    const releases = data?.homepage?.picsOfWeek?.releases;
    hasHomepageDraft = Array.isArray(releases) && releases.some((release) => release?.status === 'draft');
  } catch {
    // The regular save path below will surface malformed JSON to the editor.
  }

  // A homepage release needs the dedicated transition from draft to published
  // so activeReleaseId is switched. A generic JSON save would keep the draft
  // invisible to readers while making the admin look synchronized.
  if (hasHomepageDraft) {
    const homepagePublishButton = document.getElementById('homepagePublishBtn');
    if (homepagePublishButton) {
      homepagePublishButton.click();
      return;
    }
  }

  if (typeof saveToGitHub === 'function') saveToGitHub();
}

function updateEditorState() {
  editorStateEl.className = 'editor-state';
  const dirty = isEditorDirty();
  // Строка живёт в узкой колонке над кнопкой «Сохранить», поэтому она короткая,
  // а инструкция целиком осталась в подсказке: развёрнутый текст занимал три
  // строки и отжимал кнопку вниз.
  if (dirty) {
    editorStateEl.classList.add('dirty');
    editorStateEl.textContent = 'Есть несохранённые правки';
    editorStateEl.title = 'Нажмите «Сохранить», а затем «Опубликовать», чтобы правки увидели читатели.';
  } else {
    editorStateEl.textContent = 'Всё сохранено';
    editorStateEl.title = 'Локальных изменений нет: редактор и сервер совпадают.';
  }
  updateLastSyncedBadge();
}

function scheduleDraftSave() {
  if (draftSaveTimer) {
    clearTimeout(draftSaveTimer);
  }

  draftSaveTimer = setTimeout(() => {
    saveDraft();
  }, 800);
}

/* ── Хранилище черновика ─────────────────────────────────────────────────────
   Документ журнала весит около двух мегабайт, а в localStorage браузер даёт
   всего пять на весь сайт — вместе с историей автоснимков это переполнялось,
   и панель честно предупреждала, что черновик держится только до закрытия
   вкладки. Именно так работа и терялась.

   IndexedDB такого потолка не имеет (порядок — сотни мегабайт), и запись в
   него не блокирует поток. Плюс сжатие: gzip ужимает этот JSON примерно в
   восемь раз, так что и места занимает меньше, и пишется быстрее.
   Если IndexedDB или CompressionStream недоступны, всё продолжает работать
   по-старому — просто с прежними ограничениями. */
const IDB_NAME = 'epris-admin';
const IDB_STORE = 'drafts';
let idbPromise = null;

function openDraftDb() {
  if (idbPromise) return idbPromise;
  idbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(IDB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
  return idbPromise;
}

async function idbPut(key, value) {
  const db = await openDraftDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
      tx.onabort = () => resolve(false);
    } catch { resolve(false); }
  });
}

async function idbGet(key) {
  const db = await openDraftDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const request = tx.objectStore(IDB_STORE).get(key);
      request.onsuccess = () => resolve(request.result ?? null);
      request.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
}

async function idbDelete(key) {
  const db = await openDraftDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
      tx.onabort = () => resolve(false);
    } catch { resolve(false); }
  });
}

async function packText(text) {
  /* Сжатие 15 МБ занимает главный поток на четверть секунды — дороже, чем
     положить строку в IndexedDB как есть. Сжимаем только небольшие документы. */
  if (typeof CompressionStream !== 'function' || text.length > 2000000) return { text };
  try {
    const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'));
    return { gzip: await new Response(stream).arrayBuffer() };
  } catch { return { text }; }
}

async function unpackValue(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (value.text) return value.text;
  if (value.gzip && typeof DecompressionStream === 'function') {
    try {
      const stream = new Blob([value.gzip]).stream().pipeThrough(new DecompressionStream('gzip'));
      return await new Response(stream).text();
    } catch { return ''; }
  }
  return '';
}

/* Копия черновика в IndexedDB — страховка на случай, если вкладка закроется.
   Сжимать и класть 15 МБ после каждой паузы в наборе незачем: правка и так
   уходит на сервер через пару секунд. Для больших документов пишем не чаще
   раза в три секунды и сбрасываем отложенное, когда страницу закрывают. */
let _draftDebounce = null;
function saveDraft() {
  if (editor.textLength > 2000000) {
    clearTimeout(_draftDebounce);
    _draftDebounce = setTimeout(() => { _draftDebounce = null; saveDraftNow(); }, 3000);
    return;
  }
  saveDraftNow();
}
window.addEventListener('pagehide', () => {
  if (_draftDebounce) { clearTimeout(_draftDebounce); _draftDebounce = null; try { saveDraftNow(); } catch { /* страница уходит */ } }
});
function saveDraftNow() {
  if (!isEditorDirty() || !editor.value.trim()) {
    clearStoredDraft();
    return;
  }

  const text = editor.value;

  /* Три ступени, сверху вниз, и переход на следующую только когда предыдущая
     реально не сработала:
       1. IndexedDB — вмещает документ целиком, здесь он и живёт;
       2. localStorage — для старых браузеров без IndexedDB, те самые 5 МБ;
       3. sessionStorage — последняя соломинка, живёт до закрытия вкладки,
          и только в этом случае редактора стоит предупредить. */
  (async () => {
    const packed = await packText(text);
    if (await idbPut(DRAFT_KEY, packed)) {
      draftStorageWarningShown = false;
      /* Копия в localStorage больше не нужна и занимает то самое место,
         из-за нехватки которого всё и начиналось. */
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* уже нет */ }
      try { sessionStorage.removeItem(DRAFT_SESSION_KEY); } catch { /* уже нет */ }
      return;
    }

    try {
      localStorage.setItem(DRAFT_KEY, text);
      try { sessionStorage.removeItem(DRAFT_SESSION_KEY); } catch { /* storage unavailable */ }
      draftStorageWarningShown = false;
      return;
    } catch (error) {
      console.warn('[draft] localStorage is full or unavailable.', error);
    }

    try {
      sessionStorage.setItem(DRAFT_SESSION_KEY, text);
    } catch (error) {
      console.warn('[draft] sessionStorage is unavailable too.', error);
    }

    if (!draftStorageWarningShown) {
      draftStorageWarningShown = true;
      setTimeout(() => {
        setStatus('info', 'Браузер не даёт сохранить черновик надолго: он держится только в этой вкладке. Опубликуйте изменения, не закрывая страницу.');
      }, 0);
    }
  })();
}

function clearStoredDraft() {
  try { localStorage.removeItem(DRAFT_KEY); } catch { /* storage unavailable */ }
  try { sessionStorage.removeItem(DRAFT_SESSION_KEY); } catch { /* storage unavailable */ }
  idbDelete(DRAFT_KEY);
}

async function readStoredDraft() {
  /* Порядок важен: свежая запись всегда в IndexedDB, а в localStorage может
     лежать остаток от прошлых версий панели. */
  const stored = await unpackValue(await idbGet(DRAFT_KEY));
  if (stored) return stored;
  try {
    const persistentDraft = localStorage.getItem(DRAFT_KEY);
    if (persistentDraft) return persistentDraft;
  } catch { /* storage unavailable */ }
  try { return sessionStorage.getItem(DRAFT_SESSION_KEY) || ''; } catch { return ''; }
}

async function restoreDraftIfAny() {
  const draft = await readStoredDraft();
  if (!draft) {
    return;
  }

  const current = editor.value.trim();
  if (!current) {
    editor.value = draft;
    updateStatsFromEditor();
    refreshVisualEditor();
    updateEditorState();
    setStatus('info', 'Восстановлен локальный черновик JSON.');
    return;
  }

  if (normalizeJsonText(current) === normalizeJsonText(draft)) {
    return;
  }

  const shouldRestore = window.confirm('Найден локальный черновик JSON. Восстановить его?');
  if (!shouldRestore) {
    return;
  }

  editor.value = draft;
  updateStatsFromEditor();
  refreshVisualEditor();
  updateEditorState();
  setStatus('info', 'Черновик восстановлен.');
}

function applyConfig(config) {
  ownerInput.value = config.owner ?? DEFAULTS.owner;
  repoInput.value = config.repo ?? DEFAULTS.repo;
  branchInput.value = config.branch ?? DEFAULTS.branch;
  pathInput.value = config.path ?? DEFAULTS.path;
  uploadDirInput.value = normalizeUploadDir(config.uploadDir ?? DEFAULTS.uploadDir);
  messageInput.value = config.message ?? DEFAULTS.message;
  rememberTokenInput.checked = Boolean(config.rememberToken);
  autoLoadOnStartInput.checked = Boolean(config.autoLoadOnStart);
  settingsAutosaveIntervalInput.value = optionValue(settingsAutosaveIntervalInput, config.autosaveInterval, DEFAULTS.autosaveInterval);
  settingsAutosaveHistoryLimitInput.value = optionValue(settingsAutosaveHistoryLimitInput, config.autosaveHistoryLimit, DEFAULTS.autosaveHistoryLimit);
  settingsAutosaveToVpsInput.checked = Boolean(config.autosaveToVps);
  settingsImageCompressionInput.checked = config.imageCompression !== false;
  settingsImageMaxDimensionInput.value = optionValue(settingsImageMaxDimensionInput, config.imageMaxDimension, DEFAULTS.imageMaxDimension);
  tokenInput.value = config.token ?? '';
}

function optionValue(select, value, fallback) {
  const candidate = String(value ?? fallback);
  return [...select.options].some((option) => option.value === candidate) ? candidate : String(fallback);
}

function hydrateSettings() {
  const inferred = inferDefaultsFromPage();
  const baseline = {
    ...DEFAULTS,
    ...inferred,
    token: '',
    rememberToken: false,
    autoLoadOnStart: true,
    autosaveToVps: autosaveToVpsEnabled()
  };

  applyConfig(baseline);

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return;
  }

  try {
    const saved = JSON.parse(raw);
    applyConfig({
      ...baseline,
      ...saved,
      token: saved.rememberToken ? saved.token || '' : ''
    });
  } catch (error) {
    setStatus('error', `Не удалось прочитать сохраненные настройки: ${getErrorMessage(error)}`);
  }
}

function applyDefaults(showStatus) {
  const inferred = inferDefaultsFromPage();
  const current = getConfig();

  applyConfig({
    ...DEFAULTS,
    ...inferred,
    rememberToken: current.rememberToken,
    token: current.token,
    autoLoadOnStart: current.autoLoadOnStart,
    autosaveInterval: current.autosaveInterval,
    autosaveHistoryLimit: current.autosaveHistoryLimit,
    autosaveToVps: current.autosaveToVps,
    imageCompression: current.imageCompression,
    imageMaxDimension: current.imageMaxDimension
  });

  currentSha = '';
  syncRepoSummary();
  syncUploadHint();
  syncExternalLinks();
  saveSettings();

  if (showStatus) {
    setStatus('success', `Применены настройки по умолчанию: ${ownerInput.value}/${repoInput.value}`);
  }
}

function resetSavedSettings() {
  localStorage.removeItem(STORAGE_KEY);
  clearStoredDraft();
  setAutosavePublishPreference(false, { announce: false });
  currentSha = '';

  applyConfig({
    ...DEFAULTS,
    ...inferDefaultsFromPage()
  });

  editor.value = '';
  uploadedImageUrlInput.value = '';
  uploadedImagePagesUrlInput.value = '';
  setLastSyncedSnapshotFromText('');
  updateStatsFromEditor();
  refreshVisualEditor();
  syncRepoSummary();
  syncUploadHint();
  syncExternalLinks();
  saveSettings();
  setStatus('success', 'Сохраненные настройки сброшены к значениям по умолчанию.');
}

function inferDefaultsFromPage() {
  const host = window.location.hostname.toLowerCase();
  if (!host.endsWith('.github.io')) {
    return {};
  }

  const owner = host.replace(/\.github\.io$/, '');
  const repoFromPath = guessProjectRepoFromPath(window.location.pathname);

  return {
    owner,
    repo: repoFromPath || `${owner}.github.io`
  };
}

function guessProjectRepoFromPath(pathname) {
  const segments = pathname.split('/').filter(Boolean);
  if (!segments.length) {
    return '';
  }

  if (segments[0] === 'admin') {
    return '';
  }

  if (segments.includes('admin')) {
    return segments[0];
  }

  return '';
}

function saveSettings() {
  const cfg = getConfig();

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        owner: cfg.owner,
        repo: cfg.repo,
        branch: cfg.branch,
        path: cfg.path,
        uploadDir: cfg.uploadDir,
        message: cfg.message,
        autoLoadOnStart: cfg.autoLoadOnStart,
        autosaveInterval: cfg.autosaveInterval,
        autosaveHistoryLimit: cfg.autosaveHistoryLimit,
        autosaveToVps: cfg.autosaveToVps,
        imageCompression: cfg.imageCompression,
        imageMaxDimension: cfg.imageMaxDimension,
        rememberToken: cfg.rememberToken,
        token: cfg.rememberToken ? cfg.token : ''
      })
    );
  } catch (error) {
    console.warn('[settings] localStorage is full or unavailable.', error);
  }
}

function getConfig() {
  return {
    owner: ownerInput.value.trim(),
    repo: repoInput.value.trim(),
    branch: branchInput.value.trim() || 'main',
    path: pathInput.value.trim() || 'src/content/site-content.json',
    uploadDir: normalizeUploadDir(uploadDirInput.value || DEFAULTS.uploadDir),
    token: tokenInput.value.trim(),
    rememberToken: rememberTokenInput.checked,
    autoLoadOnStart: autoLoadOnStartInput.checked,
    autosaveInterval: Number(settingsAutosaveIntervalInput.value) || DEFAULTS.autosaveInterval,
    autosaveHistoryLimit: Number(settingsAutosaveHistoryLimitInput.value) || DEFAULTS.autosaveHistoryLimit,
    autosaveToVps: settingsAutosaveToVpsInput.checked,
    imageCompression: settingsImageCompressionInput.checked,
    imageMaxDimension: Number(settingsImageMaxDimensionInput.value) || 0,
    message: messageInput.value.trim() || DEFAULTS.message
  };
}

function requireRepoFields() {
  const cfg = getConfig();

  if (!cfg.owner || !cfg.repo || !cfg.path) {
    throw new Error('Сначала заполните владельца, репозиторий и путь к файлу.');
  }

  return cfg;
}

function getPagesBaseUrl(owner, repo) {
  if (!owner || !repo) return '';
  // eprisj repo → custom domain
  if (owner === 'eprisj' && repo === 'eprisj.github.io') return IS_DAILY_ADMIN ? 'https://daily.eprisjournal.com' : 'https://eprisjournal.com';
  if (repo.toLowerCase() === `${owner.toLowerCase()}.github.io`) return `https://${owner}.github.io`;
  return `https://${owner}.github.io/${repo}`;
}

function autosaveIntervalMinutes() {
  const value = Number(settingsAutosaveIntervalInput.value);
  return [2, 5, 10].includes(value) ? value : DEFAULTS.autosaveInterval;
}

function autosaveHistoryLimit() {
  const value = Number(settingsAutosaveHistoryLimitInput.value);
  return [10, 20, 30].includes(value) ? value : DEFAULTS.autosaveHistoryLimit;
}

function uploadMaxDimension() {
  const value = Number(settingsImageMaxDimensionInput.value);
  return [0, 1600, 2000, 2560].includes(value) ? value : DEFAULTS.imageMaxDimension;
}

function autosaveLocalNote() {
  const interval = autosaveIntervalMinutes();
  return autosaveToVpsEnabled()
    ? `Правки уходят на сайт каждые ${interval} мин.`
    : `Снимки в браузере каждые ${interval} мин.`;
}

function renderWorkspaceDiagnostics(checks, elapsedMs) {
  workspaceCheckResult.innerHTML = `<div class="settings-diagnostic-list">${checks.map((check) => `
    <div class="settings-diagnostic-row ${check.ok ? 'is-ok' : 'is-error'}">
      <span>${escapeHtml(check.label)}${check.detail ? ` · ${escapeHtml(check.detail)}` : ''}</span>
      <strong>${check.ok ? 'готово' : 'ошибка'}</strong>
    </div>`).join('')}</div><span class="settings-diagnostic-meta">Проверено ${new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })} · ${elapsedMs} мс</span>`;
}

async function diagnosticFetch(url, timeoutMs = 6500) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { cache: 'no-store', signal: controller.signal });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('нет ответа больше 6 сек.');
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

async function runWorkspaceDiagnostics() {
  workspaceCheckBtn.disabled = true;
  workspaceCheckResult.textContent = 'Проверяю редакционный контур…';
  const startedAt = performance.now();
  const cfg = getConfig();
  const checks = await Promise.all([
    (async () => {
      try {
        const response = await diagnosticFetch(CONTENT_API);
        const data = await response.json().catch(() => null);
        return { label: 'Контентный API', ok: response.ok && !!data && Array.isArray(data.articles), detail: response.ok ? `${Array.isArray(data?.articles) ? data.articles.length : 0} статей` : `HTTP ${response.status}` };
      } catch (error) { return { label: 'Контентный API', ok: false, detail: getErrorMessage(error) }; }
    })(),
    (async () => {
      try {
        const response = await diagnosticFetch(CONTENT_META_API);
        const data = await response.json().catch(() => null);
        return { label: 'Версия на VPS', ok: response.ok && Boolean(data?.version), detail: data?.version ? String(data.version).slice(0, 12) : `HTTP ${response.status}` };
      } catch (error) { return { label: 'Версия на VPS', ok: false, detail: getErrorMessage(error) }; }
    })(),
    (async () => {
      try {
        const response = await diagnosticFetch(`${getPagesBaseUrl(cfg.owner, cfg.repo)}/`);
        return { label: 'Публичный сайт', ok: response.ok, detail: response.ok ? 'доступен' : `HTTP ${response.status}` };
      } catch (error) { return { label: 'Публичный сайт', ok: false, detail: getErrorMessage(error) }; }
    })(),
  ]);
  renderWorkspaceDiagnostics(checks, Math.round(performance.now() - startedAt));
  workspaceCheckBtn.disabled = false;
  setStatus(checks.every((check) => check.ok) ? 'success' : 'error', checks.every((check) => check.ok) ? 'Связка редакции готова к работе.' : 'Есть проблема со связкой. Детали в настройках.');
}

function downloadLocalJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

async function exportLocalRecovery() {
  try {
    exportRecoveryBtn.disabled = true;
    const snapshots = await loadAutosaveHistory();
    const draft = await readStoredDraft();
    downloadLocalJson(`epris-local-recovery-${new Date().toISOString().slice(0, 10)}.json`, {
      exportedAt: new Date().toISOString(),
      currentEditor: editor.value.trim() || null,
      savedDraft: draft || null,
      autosaves: snapshots,
      discardedDrafts: listDraftTrash(),
    });
    setStatus('success', 'Локальная страховочная копия скачана.');
  } catch (error) {
    setStatus('error', `Не удалось собрать копию: ${getErrorMessage(error)}`);
  } finally {
    exportRecoveryBtn.disabled = false;
  }
}

async function clearLocalRecovery() {
  const confirmed = await showConfirmModal(
    'Очистить локальные копии?',
    'Будут удалены автоснимки, сохранённый черновик и корзина черновиков только на этом устройстве. Текущий текст в открытом редакторе и контент на VPS останутся без изменений.',
    'Очистить локальные копии'
  );
  if (!confirmed) return;
  try {
    clearStoredDraft();
    localStorage.removeItem(AUTOSAVE_HISTORY_KEY);
    localStorage.removeItem(DRAFT_TRASH_KEY);
    await idbDelete(AUTOSAVE_HISTORY_KEY);
    autosaveHistoryCache = [];
    refreshAutosaveHistoryButton();
    setStatus('success', 'Локальные копии очищены. Текущий редактор не изменён.');
  } catch (error) {
    setStatus('error', `Не удалось очистить копии: ${getErrorMessage(error)}`);
  }
}

function getRepoWebUrl(owner, repo) {
  if (!owner || !repo) {
    return '';
  }
  return `https://github.com/${owner}/${repo}`;
}

function syncRepoSummary() {
  const cfg = getConfig();
  const pagesUrl = getPagesBaseUrl(cfg.owner, cfg.repo);
  const adminUrl = pagesUrl ? `${pagesUrl}/admin/index.html` : '';

  repoSummaryEl.innerHTML = [
    `<strong>Репозиторий:</strong> ${escapeHtml(cfg.owner || '-')} / ${escapeHtml(cfg.repo || '-')}`,
    `<strong>Ветка:</strong> ${escapeHtml(cfg.branch || '-')}`,
    `<strong>Файл контента:</strong> ${escapeHtml(cfg.path || '-')}`,
    `<strong>Папка для фото:</strong> ${escapeHtml(cfg.uploadDir || '-')}`,
    pagesUrl
      ? `<strong>Сайт:</strong> <a href="${escapeHtml(pagesUrl)}" target="_blank" rel="noreferrer">${escapeHtml(pagesUrl)}</a>`
      : '',
    adminUrl
      ? `<strong>URL админки:</strong> <a href="${escapeHtml(adminUrl)}" target="_blank" rel="noreferrer">${escapeHtml(adminUrl)}</a>`
      : ''
  ]
    .filter(Boolean)
    .join('<br />');
}

function syncUploadHint() {
  const cfg = getConfig();
  const compression = !cfg.imageCompression
    ? 'Фото уйдёт в исходном виде.'
    : cfg.imageMaxDimension
      ? `Крупные фото оптимизируются до ${cfg.imageMaxDimension}px, только если это уменьшит файл.`
      : 'Размер изображения не уменьшается.';
  uploadHintEl.textContent = `Файл загрузится в "${cfg.uploadDir}". ${compression} Быстрый URL работает сразу, URL сайта начнёт работать после деплоя.`;
}

function syncExternalLinks() {
  const cfg = getConfig();
  const repoUrl = getRepoWebUrl(cfg.owner, cfg.repo);
  // Deploy runs via a VPS cron autopull, not GitHub Actions — link to commit
  // history instead, which is what actually reflects what will go live next.
  const actionsUrl = repoUrl ? `${repoUrl}/commits/${encodeURIComponent(cfg.branch || 'main')}` : '#';
  const pagesUrl = getPagesBaseUrl(cfg.owner, cfg.repo) || '#';

  openRepoLink.href = repoUrl || '#';
  openActionsLink.href = actionsUrl;
  openPagesLink.href = pagesUrl;

  openRepoLink.setAttribute('aria-disabled', repoUrl ? 'false' : 'true');
  openActionsLink.setAttribute('aria-disabled', repoUrl ? 'false' : 'true');
  openPagesLink.setAttribute('aria-disabled', pagesUrl !== '#' ? 'false' : 'true');
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Keep the SVG icon in action buttons while changing their busy/idle label.
// Older handlers used textContent directly, which silently removed the icon
// and made the chrome jump when an action completed.
function setButtonLabel(button, label) {
  if (!button) return;
  const labelEl = button.querySelector('.btn-label, .sidebar-btn-label');
  if (labelEl) labelEl.textContent = label;
  else button.textContent = label;
}

const ADMIN_ICON_PATHS = Object.freeze({
  edit: '<path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"></path>',
  plus: '<path d="M12 5v14M5 12h14"></path>',
  upload: '<path d="M12 16V4"></path><path d="m7 9 5-5 5 5"></path><path d="M5 20h14"></path>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.8-4L3 10"></path><path d="M3 5v5h5"></path><path d="M4 13a8 8 0 0 0 14.8 4L21 14"></path><path d="M21 19v-5h-5"></path>',
  external: '<path d="M14 5h5v5"></path><path d="M10 14 19 5"></path><path d="M19 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4"></path>',
  close: '<path d="m6 6 12 12M18 6 6 18"></path>',
});

function adminIcon(name) {
  return `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ADMIN_ICON_PATHS[name] || ADMIN_ICON_PATHS.edit}</svg>`;
}

async function copyPagesUrl() {
  try {
    const cfg = getConfig();
    const pagesUrl = getPagesBaseUrl(cfg.owner, cfg.repo);
    if (!pagesUrl) {
      throw new Error('Сначала заполните владельца и репозиторий.');
    }

    await copyToClipboard(`${pagesUrl}/admin/index.html`);
    setStatus('success', 'URL админки скопирован в буфер обмена.');
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  }
}

async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const temporary = document.createElement('textarea');
  temporary.value = text;
  temporary.style.position = 'fixed';
  temporary.style.opacity = '0';
  document.body.appendChild(temporary);
  temporary.select();
  document.execCommand('copy');
  temporary.remove();
}

function normalizeUploadDir(value) {
  const raw = String(value || '')
    .trim()
    .replaceAll('\\', '/');

  if (!raw) {
    return DEFAULTS.uploadDir;
  }

  return raw.replace(/^\/+/, '').replace(/\/+$/, '');
}

function joinUrl(base, path) {
  return `${String(base || '').replace(/\/+$/, '')}/${String(path || '').replace(/^\/+/, '')}`;
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Не удалось прочитать выбранный файл.'));
    reader.onload = () => {
      const value = String(reader.result || '');
      const commaIndex = value.indexOf(',');
      if (commaIndex === -1) {
        reject(new Error('Не удалось преобразовать файл в base64.'));
        return;
      }
      resolve(value.slice(commaIndex + 1));
    };
    reader.readAsDataURL(file);
  });
}

function pickImageFile() {
  if (pickImageBtn.disabled) {
    return;
  }
  imageFileInput.click();
}

// Instant local preview the moment a file is picked/dropped — before this,
// the only feedback during a multi-second upload was a plain "Загружаю..."
// status line with nothing to look at.
let _uploadPreviewObjectUrl = null;
function showUploadPreview(file) {
  const box = byId('uploadPreviewBox');
  const img = byId('uploadPreviewImg');
  const nameEl = byId('uploadPreviewName');
  const sizeEl = byId('uploadPreviewSize');
  if (!box || !img) return;
  if (_uploadPreviewObjectUrl) URL.revokeObjectURL(_uploadPreviewObjectUrl);
  _uploadPreviewObjectUrl = URL.createObjectURL(file);
  img.src = _uploadPreviewObjectUrl;
  nameEl.textContent = file.name;
  sizeEl.textContent = formatFileSize(file.size);
  box.hidden = false;
}
function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
function reportUploadSavings(originalSize, uploadedSize) {
  const sizeEl = byId('uploadPreviewSize');
  if (!sizeEl) return;
  if (uploadedSize < originalSize) {
    const pct = Math.round((1 - uploadedSize / originalSize) * 100);
    sizeEl.textContent = `${formatFileSize(originalSize)} → ${formatFileSize(uploadedSize)} (−${pct}%, сжато автоматически)`;
  } else {
    sizeEl.textContent = `${formatFileSize(originalSize)} · загружено без сжатия`;
  }
}

function onUploadPaste(event) {
  const uploadTab = byId('tab-upload');
  if (!uploadTab || !uploadTab.classList.contains('active')) return;
  const items = event.clipboardData?.items;
  if (!items) return;
  for (const item of items) {
    if (item.kind === 'file' && item.type.startsWith('image/')) {
      const file = item.getAsFile();
      if (!file) continue;
      event.preventDefault();
      showUploadPreview(file);
      uploadImageToGitHub(file);
      return;
    }
  }
}

function onImageFileChange(event) {
  const input = event.target;
  const file = input.files?.[0];
  if (!file) {
    return;
  }
  showUploadPreview(file);
  uploadImageToGitHub(file);
  input.value = '';
}

function onUploadDragEnter(event) {
  event.preventDefault();
  event.stopPropagation();
  uploadDropZone.classList.add('dragover');
}

function onUploadDragLeave(event) {
  event.preventDefault();
  event.stopPropagation();
  const related = event.relatedTarget;
  if (related instanceof Node && uploadDropZone.contains(related)) {
    return;
  }
  uploadDropZone.classList.remove('dragover');
}

function onUploadDrop(event) {
  event.preventDefault();
  event.stopPropagation();
  uploadDropZone.classList.remove('dragover');

  const file = event.dataTransfer?.files?.[0];
  if (!file) {
    return;
  }
  showUploadPreview(file);
  uploadImageToGitHub(file);
}

function injectUploadedUrlIntoCurrentEntry(url) {
  const target = document.getElementById('vf-imageUrl');
  if (!target) {
    return false;
  }

  target.value = url;
  target.dispatchEvent(new Event('input', { bubbles: true }));
  refreshPhotoPreviewFromInputs();
  return true;
}

function applyUrlToCurrentEntry(url, label) {
  const normalized = String(url || '').trim();
  if (!normalized) {
    throw new Error(`Сначала загрузите фото, чтобы появился ${label}.`);
  }

  const updated = injectUploadedUrlIntoCurrentEntry(normalized);
  if (!updated) {
    throw new Error('Сейчас нет поля URL изображения. Откройте запись в разделах "Статьи" или "Галерея".');
  }

  applyVisualChanges();
  setStatus('success', `${label} подставлен и применен в текущей записи. Теперь нажмите «Сохранить запись» или общий «Сохранить».`);
}

async function copyUploadedUrl() {
  try {
    const url = uploadedImageUrlInput.value.trim();
    if (!url) {
      throw new Error('Сначала загрузите фото, чтобы появился быстрый URL.');
    }
    await copyToClipboard(url);
    setStatus('success', 'Быстрый URL загруженного фото скопирован.');
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  }
}

function useUploadedUrlInCurrentEntry() {
  try {
    applyUrlToCurrentEntry(uploadedImageUrlInput.value, 'Быстрый URL');
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  }
}

function useUploadedPagesUrlInCurrentEntry() {
  try {
    applyUrlToCurrentEntry(uploadedImagePagesUrlInput.value, 'URL сайта');
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  }
}

// Images upload straight to the VPS (instant, no GitHub token needed). GitHub
// only gets a best-effort nightly copy as secondary backup — see
// epris-content-snapshot.js on the server.
const UPLOAD_API = 'https://api.eprisjournal.com/upload';

// Per-article read counters from the VPS (public GET /views). Cached for a
// minute; failures resolve to an empty map so callers never await forever.
let _viewsMap = null;
let _viewsFetchedAt = 0;
async function fetchViewsMap(force) {
  if (_viewsMap && !force && Date.now() - _viewsFetchedAt < 60000) return _viewsMap;
  try {
    const r = await fetch(VIEWS_API);
    const d = await r.json();
    _viewsMap = (d && d.ok && d.views) ? d.views : (_viewsMap || {});
  } catch { _viewsMap = _viewsMap || {}; }
  _viewsFetchedAt = Date.now();
  return _viewsMap;
}

// Web-size cap: photos straight from a camera are 4000px+ / 5-10 MB, which is
// wasted bandwidth for readers. The maximum side comes from the editor setting;
// the image is re-encoded as WebP only when this actually makes it lighter.
// GIFs pass through untouched (canvas would kill the animation), as does
// anything already small enough where re-encoding wouldn't pay off.
const IMG_COMPRESS_THRESHOLD = 400 * 1024; // below this, upload as-is
async function compressImageForUpload(file) {
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') return file;
  if (!settingsImageCompressionInput.checked) return file;
  if (file.size <= IMG_COMPRESS_THRESHOLD) return file;
  const maxDimension = uploadMaxDimension();
  if (!maxDimension) return file;
  let bitmap;
  try { bitmap = await createImageBitmap(file); }
  catch { return file; } // unreadable/exotic format — let the server take the original
  try {
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85));
    // Only swap in the re-encode when it actually saves space.
    if (!blob || blob.size >= file.size) return file;
    const base = String(file.name || 'photo').replace(/\.[a-z0-9]{2,5}$/i, '');
    return new File([blob], base + '.webp', { type: 'image/webp' });
  } finally {
    bitmap.close();
  }
}

/* Видео и GIF отправляются как есть: пережимать их в браузере нечем, этим
   занимается сервер. Отсюда и другой предел размера — исходник крупнее, но до
   читателя доезжает уже сжатый файл. */
const UPLOAD_MEDIA_API = 'https://api.eprisjournal.com/upload-media';
const MAX_MEDIA_BYTES = 300 * 1024 * 1024;

/* Файл уходит на сервер потоком, без base64.
   Прежняя схема (файл → base64-строка → JSON) на телефоне падала раньше, чем
   начиналась загрузка: ролик на сто мегабайт превращался в строку на сто
   тридцать, и вкладка Safari просто закрывалась. Здесь же появляется процент
   выполнения — на мобильном интернете это единственный признак, что панель
   не зависла. */
function uploadMediaBinary(file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', UPLOAD_MEDIA_API, true);
    xhr.setRequestHeader('X-Admin-Password', getAdminPassword());
    /* Имя файла может быть кириллическим, а в заголовке допустим только
       ASCII — иначе браузер молча отбрасывает запрос. */
    xhr.setRequestHeader('X-Filename', encodeURIComponent(String(file.name || 'video')));
    xhr.setRequestHeader('X-File-Type', String(file.type || ''));
    /* Конвертация длинного ролика идёт минутами: обрыв по умолчанию сделал бы
       вид, что загрузка не удалась, хотя сервер продолжает работу. */
    xhr.timeout = 30 * 60 * 1000;
    if (xhr.upload && typeof onProgress === 'function') {
      xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
    }
    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText || '{}'); } catch { /* не JSON */ }
      if (xhr.status === 404 || xhr.status === 405) {
        const err = new Error('no-binary-route');
        err.__fallback = true;
        reject(err);
        return;
      }
      if (xhr.status === 413) { reject(new Error('Файл слишком большой для сервера.')); return; }
      if (xhr.status < 200 || xhr.status >= 300 || !data.ok || !data.url) {
        reject(new Error(data.error || `Ошибка загрузки (${xhr.status})`));
        return;
      }
      resolve(data);
    };
    xhr.onerror = () => reject(new Error('Сеть оборвалась во время загрузки.'));
    xhr.ontimeout = () => reject(new Error('Сервер слишком долго обрабатывал файл.'));
    xhr.send(file);
  });
}

async function uploadVideoReturnResult(file, onProgress) {
  const type = String(file.type || '');
  const name = String(file.name || '');
  const isGif = type === 'image/gif' || /[.]gif$/i.test(name);
  /* Телефоны часто отдают файл без MIME-типа или с неожиданным
     (`video/quicktime` у iPhone, пустая строка у части Android-галерей),
     поэтому расширение имеет тот же вес, что и тип. */
  const looksVideo = type.startsWith('video/') || /[.](?:mp4|webm|mov|m4v|mkv|avi|3gp|ogv)$/i.test(name);
  if (!looksVideo && !isGif) {
    throw new Error('Нужен видеофайл (MP4, MOV, WebM) или GIF.');
  }
  if (file.size > MAX_MEDIA_BYTES) {
    throw new Error('Файл слишком большой. Максимум: 300 МБ.');
  }
  try {
    return await uploadMediaBinary(file, onProgress);
  } catch (err) {
    /* Старый путь остаётся запасным на случай, если панель открыта со
       старым сервером: там работает только JSON с base64. */
    if (!err || !err.__fallback) throw err;
    if (file.size > 60 * 1024 * 1024) throw new Error('Файл слишком большой для этого сервера.');
    const base64Content = await readFileAsBase64(file);
    const res = await fetch(UPLOAD_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Password': getAdminPassword() },
      body: JSON.stringify({ filename: file.name, contentType: type || 'video/mp4', data: base64Content }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok || !data.url) throw new Error(data.error || `Ошибка загрузки (${res.status})`);
    return data;
  }
}

/* Один и тот же ролик лежит на сервере в двух форматах. Панель запоминает оба:
   mp4 — основная ссылка (играет везде), webm — лёгкая добавка для браузеров,
   которые её понимают. */
function applyVideoUploadToBlock(block, result, { forceLoop } = {}) {
  block.content = result.url;
  block.videoWebm = result.webmUrl || '';
  if (result.posterUrl) block.poster = result.posterUrl;
  if (forceLoop || result.isLoopFile || result.loopSuggested) {
    if (forceLoop || result.isLoopFile) block.mediaKind = 'gif';
    block.loop = true;
    block.muted = true;
  }
  return block;
}

/* Разметка предпросмотра одна на все редакторы: и в панели видно ровно то,
   что увидит читатель, — включая выбор формата самим браузером. */
function videoPreviewHtml(url, webmUrl, poster, extraStyle) {
  const src = String(url || '');
  if (!src) return '';
  /* mp4 идёт первым, а webm — только если он явно записан в блоке. Догадка
     «рядом лежит .webm» с 21.08.2026 неверна: сервер больше не тратит на VP9
     по двадцать секунд ядра, файла попросту нет, и превью каждый раз ходило
     за 404 перед тем, как показать картинку. */
  const webm = String(webmUrl || '');
  const sources = [];
  sources.push(`<source src="${escapeHtml(src)}"${/[.]mp4(?:$|[?#])/i.test(src) ? ' type="video/mp4"' : ''}>`);
  if (webm) sources.push(`<source src="${escapeHtml(webm)}" type="video/webm">`);
  const posterAttr = poster ? ` poster="${escapeHtml(poster)}"` : '';
  return `<video muted loop playsinline autoplay preload="metadata"${posterAttr} style="${extraStyle || 'max-width:100%;max-height:180px'}">${sources.join('')}</video>`;
}

async function uploadImageToVPS(file) {
  if (!String(file.type || '').startsWith('image/')) {
    throw new Error('Можно загрузить только файл изображения (JPG, PNG, WebP и т.д.).');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Файл слишком большой. Максимум: 15 MB.');
  }
  file = await compressImageForUpload(file);
  const base64Content = await readFileAsBase64(file);
  const res = await fetch(UPLOAD_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Admin-Password': getAdminPassword() },
    body: JSON.stringify({ filename: file.name, contentType: file.type, data: base64Content })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok || !data.url) throw new Error(data.error || `Ошибка загрузки на сервер (${res.status})`);
  /* Сервер превращает GIF в WebM, и такая ссылка в поле изображения даёт
     битую картинку. Пути, которые умеют переключиться на блок «Видео», ловят
     GIF раньше; всем остальным честнее отказать с объяснением, чем подставить
     ссылку, которая не покажется. */
  if (data.kind === 'video') {
    throw new Error('Это анимация: вставьте её блоком «Видео» — там она играет по кругу и весит меньше.');
  }
  return data.url;
}

async function uploadImageToGitHub(file) {
  const originalSize = file.size;
  try {
    saveSettings();
    setBusy(true);
    uploadDropZone.classList.add('is-uploading');
    setStatus('info', `Загружаю "${file.name}"...`);

    const url = await uploadImageToVPS(file);
    uploadedImageUrlInput.value = url;
    uploadedImagePagesUrlInput.value = url;
    // HEAD the result to learn the byte size actually stored on the server
    // (compressImageForUpload may have re-encoded it smaller) and show the
    // before/after — makes the automatic compression visible instead of silent.
    fetch(url, { method: 'HEAD' }).then((r) => {
      const len = Number(r.headers.get('content-length'));
      if (len) reportUploadSavings(originalSize, len);
    }).catch(() => {});

    const hasApplied = injectUploadedUrlIntoCurrentEntry(url);
    if (hasApplied) {
      applyVisualChanges();
      setStatus('success', 'Фото загружено. URL подставлен и применен в текущей записи.');
    } else {
      setStatus('success', 'Фото загружено.');
    }
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  } finally {
    setBusy(false);
    uploadDropZone.classList.remove('is-uploading', 'dragover');
    syncUploadHint();
  }
}

// Generic image upload that resolves to the immediate URL (reused by the
// review-photo and issue-cover upload buttons). Does not touch the visual entry.
async function uploadImageReturnUrl(file) {
  return uploadImageToVPS(file);
}

// Wire a file-input + button pair to upload and drop the resulting URL into a
// target text input (and run an optional callback, e.g. to refresh a preview).
function bindUploadButton(btnId, fileInputId, targetInputId, onDone) {
  const btn = document.getElementById(btnId);
  const fileInput = document.getElementById(fileInputId);
  const target = document.getElementById(targetInputId);
  if (!btn || !fileInput || !target) return;
  btn.onclick = () => fileInput.click();
  fileInput.onchange = async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    const original = btn.textContent;
    btn.disabled = true; btn.textContent = 'Загрузка…';
    try {
      const url = await uploadImageReturnUrl(file);
      target.value = url;
      target.dispatchEvent(new Event('input'));
      if (typeof onDone === 'function') onDone(url);
      showToast('success', 'Фото загружено — URL подставлен.');
    } catch (e) {
      showToast('error', getErrorMessage(e));
    } finally {
      btn.disabled = false; btn.textContent = original; fileInput.value = '';
    }
  };
}

function encodePath(path) {
  return path
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

function decodeBase64Utf8(value) {
  const cleaned = value.replace(/\n/g, '');
  const bytes = Uint8Array.from(atob(cleaned), (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function encodeBase64Utf8(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function headers(token) {
  const base = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28'
  };

  if (!token) {
    return base;
  }

  return {
    ...base,
    Authorization: `Bearer ${token}`
  };
}

async function githubRequest(url, options = {}) {
  const response = await fetch(url, {
    cache: 'no-store',
    ...options
  });

  if (response.ok) {
    return response.json();
  }

  let message = `Ошибка GitHub API (${response.status})`;
  try {
    const body = await response.json();
    if (body.message) {
      message = body.message;
    }
  } catch {
    // ignore parse issue
  }

  throw new Error(message);
}

function setBusy(value) {
  for (const button of interactiveButtons) {
    button.disabled = value;
  }
  loadingBarEl.classList.toggle('active', value);
  if (!value && typeof updateAdminToolbarContext === 'function') {
    updateAdminToolbarContext();
  }
}

// Loads the live content from the VPS (source of truth). Name kept for the
// existing callers; persistence moved off GitHub to api.eprisjournal.com/content.
async function loadFromGitHub() {
  try {
    setBusy(true);
    setStatus('info', 'Загружаю контент с VPS...');
    saveSettings();

    const parsed = await requestLiveContent();
    validateShape(parsed);

    /* Загрузка с VPS перезаписывает всё, что не сохранено. Раньше она делала
       это молча — одно нажатие стирало несохранённые карточки. Спрашиваем, и
       спрашиваем по делу: сколько именно правок будет потеряно. */
    if (isEditorDirty()) {
      const ok = window.confirm(
        'В редакторе есть изменения, которых нет на VPS.\n\n'
        + 'Загрузка заменит их версией с сервера. Копия текущего черновика попадёт в корзину черновиков — вернуть можно кнопкой «Вернуть черновик».\n\n'
        + 'Загрузить версию VPS?',
      );
      if (!ok) { setStatus('info', 'Загрузка отменена — черновик на месте.'); return; }
    }

    currentSha = '';
    setEditorData(parsed, { markSynced: true, clearDraft: true, reason: 'кнопка «Загрузить с VPS»' });
    lastSyncedTime = new Date();
    updateLastSyncedBadge();
    /* Запоминаем, КАКУЮ версию мы держим. Раньше версия спрашивалась только в
       момент сохранения — ради проверки конфликта, — а что лежит в редакторе
       сейчас, панель не знала и знать не могла. Поэтому правки, сделанные из
       другой вкладки, из Mini App или ботом, оставались невидимыми: список
       статей продолжал показывать удалённые черновики и старые заголовки. */
    void rememberLoadedVersion();
    setStatus('success', 'Контент загружен с VPS (live)');
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  } finally {
    setBusy(false);
  }
}

let liveContentRequest = null;
/* Документ сайта по сети — около 4,6 МБ даже сжатый: на слабом интернете это
   десятки секунд, пока вся панель ждёт. Поэтому копия лежит в IndexedDB вместе
   с версией сервера. Сначала спрашиваем версию (сто байт): если она та же, что
   у копии, документ берётся с диска. Если связи нет вовсе — открывается копия.
   Версия записывается ту, что была ДО скачивания: если документ успел
   измениться, копия окажется «старее» сервера и в следующий раз скачается
   заново, а не будет выдана за свежую. */
const CONTENT_CACHE_KEY = 'content-cache-v1';
/* Версия документа, который реально лежит в редакторе (не та, что сейчас на сервере). */
let contentVersionOfLoad = '';
async function fetchWithTimeout(url, options, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try { return await fetch(url, { ...options, signal: controller.signal }); }
  finally { clearTimeout(timer); }
}
async function readContentCache() {
  try {
    const stored = await idbGet(CONTENT_CACHE_KEY);
    if (!stored || !stored.version || !stored.packed) return null;
    const text = await unpackValue(stored.packed);
    return text ? { version: stored.version, savedAt: stored.savedAt || 0, text } : null;
  } catch { return null; }
}
async function writeContentCache(version, text) {
  if (!version) return;
  try {
    let packed = { text };
    if (typeof CompressionStream === 'function') {
      try {
        const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'));
        packed = { gzip: await new Response(stream).arrayBuffer() };
      } catch { packed = { text }; }
    }
    await idbPut(CONTENT_CACHE_KEY, { version, savedAt: Date.now(), packed });
  } catch { /* кэш — только ускорение */ }
}
async function requestLiveContent() {
  if (!liveContentRequest) {
    liveContentRequest = (async () => {
      let version = '';
      try {
        const metaResponse = await fetchWithTimeout(CONTENT_META_API, { cache: 'no-store' }, 8000);
        const meta = await metaResponse.json().catch(() => null);
        version = (meta && meta.version) || '';
      } catch { /* нет связи с сервером версий */ }
      const cached = await readContentCache();
      if (cached && version && cached.version === version) {
        try { contentVersionOfLoad = version; return JSON.parse(cached.text); } catch { /* копия повреждена — качаем заново */ }
      }
      try {
        const response = await fetchWithTimeout(CONTENT_API, { cache: 'no-store' }, 180000);
        if (!response.ok) throw new Error('VPS вернул статус ' + response.status);
        const text = await response.text();
        const parsed = JSON.parse(text);
        contentVersionOfLoad = version;
        void writeContentCache(version, text);
        return parsed;
      } catch (error) {
        if (cached) {
          try {
            const parsed = JSON.parse(cached.text);
            contentVersionOfLoad = cached.version;
            showToast('warn', 'Нет связи с сервером: открыта копия от ' + new Date(cached.savedAt || Date.now()).toLocaleString('ru-RU') + '. При сохранении панель сверит версию с сервером.', 15000);
            return parsed;
          } catch { /* копия повреждена — отдаём исходную ошибку */ }
        }
        throw error;
      }
    })().finally(() => { liveContentRequest = null; });
  }
  return liveContentRequest;
}

function parseEditorJson() {
  const raw = editor.value.trim();
  if (!raw) {
    throw new Error('Редактор пуст.');
  }

  try {
    const parsed = JSON.parse(raw);
    validateShape(parsed);
    return parsed;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`Некорректный JSON: ${error.message}`);
    }
    throw error;
  }
}

function parseEditorJsonSafe() {
  try {
    const parsed = JSON.parse(editor.value || '{}');
    return parsed;
  } catch {
    return null;
  }
}

/* Разбор только для чтения. Открытие статьи разбирало документ (15 МБ) четыре
   раза подряд, по 40–60 мс каждый: панель над редактором, загрузка статьи в
   холст, список авторов. Им хватает одного разбора, пока текст не изменился.
   Возвращаемый объект общий — его НЕЛЬЗЯ менять; кто правит документ, берёт
   свою копию через parseEditorJsonSafe(). */
let _readJsonText = null;
let _readJsonData = null;
function readEditorJson() {
  const text = editor.value || '{}';
  if (_readJsonData && text === _readJsonText) return _readJsonData;
  let data = null;
  try { data = JSON.parse(text); } catch { data = null; }
  _readJsonText = text;
  _readJsonData = data;
  return data;
}
function readEditorAuthors() {
  const data = readEditorJson();
  return data && Array.isArray(data.authors) ? data.authors : [];
}

function validateShape(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Корневой элемент JSON должен быть объектом.');
  }

  const required = ['translations', 'items', 'articles', 'reviews', 'libraryItems'];
  for (const key of required) {
    if (!(key in data)) {
      throw new Error(`Отсутствует обязательный ключ: ${key}`);
    }
  }

  if (typeof data.translations !== 'object' || Array.isArray(data.translations)) {
    throw new Error('translations должен быть объектом.');
  }

  for (const key of ['items', 'articles', 'reviews', 'libraryItems']) {
    if (!Array.isArray(data[key])) {
      throw new Error(`${key} должен быть массивом.`);
    }
  }

  if (
    'localizedCollections' in data &&
    (typeof data.localizedCollections !== 'object' || Array.isArray(data.localizedCollections))
  ) {
    throw new Error('localizedCollections должен быть объектом.');
  }

  if ('visibility' in data && (!data.visibility || typeof data.visibility !== 'object' || Array.isArray(data.visibility))) {
    throw new Error('visibility должен быть объектом.');
  }
}

// Mirrors the server's validateEntity() in deploy-webhook.js for instant
// feedback before the round trip — the server is still the source of truth
// (there's no shared module system between the Node backend and this
// no-build-step admin bundle, so this is intentionally duplicated).
const ENTITY_REQUIRED_FIELDS = {
  articles:     { id: 'id', title: 'string', author: 'string', date: 'string', excerpt: 'string', category: 'string', imageSeed: 'string', tags: 'array', content: 'array' },
  reviews:      { id: 'id', title: 'string', subject: 'string', rating: 'rating', content: 'stringOrArray', author: 'string' },
  items:        { id: 'id', title: 'string', subtitle: 'string', fig: 'string', description: 'string', imageSeed: 'string' },
  libraryItems: { id: 'id', title: 'string', type: 'string', size: 'string', year: 'string' },
};
const ENTITY_OPTIONAL_FIELDS = {
  articles:     { role: 'string', subcategory: 'string', imageUrl: 'string', draft: 'boolean', publishAt: 'isoDate' },
  reviews:      { category: 'string', imageUrl: 'string', verdict: 'string', pros: 'array', cons: 'array', meta: 'string', link: 'string', date: 'string', featured: 'boolean', draft: 'boolean', publishAt: 'isoDate' },
  items:        { imageUrl: 'string', draft: 'boolean', publishAt: 'isoDate' },
  libraryItems: { url: 'string', draft: 'boolean', publishAt: 'isoDate' },
};
function validateEntityShape(section, entity) {
  if (!ENTITY_REQUIRED_FIELDS[section]) return `unknown section: ${section}`;
  if (!entity || typeof entity !== 'object' || Array.isArray(entity)) return 'entity must be an object';
  const check = (spec, required) => {
    for (const [field, kind] of Object.entries(spec)) {
      // hasOwnProperty alone isn't enough: buildEntryFromVisualForm spreads
      // `{ ...next, imageUrl: getOptionalString(...) }`, and an *unset*
      // optional string produces `undefined` — object-spread still creates
      // the key, so `hasOwnProperty` reports "present" for a field the user
      // simply left blank. That made every empty optional field (imageUrl,
      // link, verdict, meta, date...) fail its type check and silently block
      // the save with an error the calling code never surfaced anywhere
      // visible. Treat undefined/null the same as "not present" here.
      const present = Object.prototype.hasOwnProperty.call(entity, field) && entity[field] != null;
      if (!present) { if (required) return `missing field: ${field}`; continue; }
      const v = entity[field];
      if (kind === 'id' && !(Number.isInteger(v) && v > 0)) return `${field} must be a positive integer`;
      if (kind === 'string' && typeof v !== 'string') return `${field} must be a string`;
      if (kind === 'stringOrArray' && typeof v !== 'string' && !Array.isArray(v)) return `${field} must be a string or an array`;
      if (kind === 'array' && !Array.isArray(v)) return `${field} must be an array`;
      if (kind === 'boolean' && typeof v !== 'boolean') return `${field} must be a boolean`;
      if (kind === 'rating' && !(typeof v === 'number' && v >= 0 && v <= 5)) return 'rating must be a number 0-5';
      if (kind === 'isoDate' && Number.isNaN(Date.parse(v))) return `${field} must be a valid ISO date string`;
    }
    return null;
  };
  return check(ENTITY_REQUIRED_FIELDS[section], true) || check(ENTITY_OPTIONAL_FIELDS[section], false);
}

function normalizeEntityForServer(section, entity) {
  // The VPS and public reader both support structured review blocks. Preserve
  // the array exactly as the visual editor created it: flattening it here used
  // to turn image URLs and captions into visible paragraphs on the live page.
  if (section !== 'articles' && section !== 'reviews') return entity;

  // Editorial copy uses a spaced en dash. Pasted Word/Docs text often brings
  // an em dash with no surrounding spaces ("grammar—and"), which reads like
  // an accidental long gap in the journal typography. Normalise prose on save
  // while leaving URLs, slugs, media paths and machine identifiers untouched.
  const machineKeys = new Set([
    'id', 'slug', 'imageUrl', 'imageSeed', 'url', 'link', 'src', 'href',
    'authorId', 'type', 'layout', 'align', 'aspectRatio', 'publishAt',
    // Machine values, not prose: an ISO date, a card cover URL and a CSS
    // object-position keyword have no business being run through the em-dash
    // normaliser that exists for pasted editorial copy.
    'publishedAt', 'previewImageUrl', 'previewFocus',
    // Токен ссылки предпросмотра — машинное значение, не текст статьи.
    'previewToken',
  ]);
  const normalisePunctuation = (value, key = '') => {
    if (typeof value === 'string') {
      return machineKeys.has(key) ? value : value.replace(/\s*—\s*/g, ' – ');
    }
    if (Array.isArray(value)) return value.map((item) => normalisePunctuation(item, key));
    if (!value || typeof value !== 'object') return value;
    return Object.fromEntries(
      Object.entries(value).map(([childKey, childValue]) => [
        childKey,
        normalisePunctuation(childValue, childKey),
      ]),
    );
  };

  return normalisePunctuation(entity);
}

function validateJson() {
  try {
    const parsed = parseEditorJson();
    updateStats(parsed);
    setStatus('success', 'JSON корректный и имеет ожидаемую структуру.');
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  }
}

function formatJson() {
  try {
    const parsed = parseEditorJson();
    setEditorData(parsed);
    setStatus('success', 'JSON отформатирован.');
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  }
}

function updateStatsFromEditor() {
  const parsed = parseEditorJsonSafe();
  if (!parsed) {
    const bytes = new Blob([editor.value || '']).size;
    statsEl.innerHTML = [
      '<div class="stat-row"><span>JSON</span><strong>Ошибка</strong></div>',
      `<div class="stat-row"><span>Размер (байт)</span><strong>${bytes}</strong></div>`
    ].join('');
    return;
  }

  updateStats(parsed);
}

/* Панель статистики (сколько статей, обзоров, сколько весит документ) — сводка,
   на которую редактор смотрит изредка, а пересчитывалась она при каждом
   сохранении, то есть каждые 450 мс во время набора. Одна только строка
   «Размер (байт)» стоит около двадцати миллисекунд: чтобы узнать вес в байтах,
   создаётся Blob из всего документа. Показывать это на полсекунды позже никому
   не мешает, а из набора текста уходит заметная задержка. */
let _statsTimer = null;
function scheduleStatsUpdate(data) {
  clearTimeout(_statsTimer);
  _statsTimer = setTimeout(() => {
    try { updateStats(data); } catch {}
  }, 1200);
}

function updateStats(data) {
  /* Точный размер — это копирование всей строки (15 МБ). На большом документе
     считаем его, только если панель со статистикой сейчас на экране; иначе —
     длина в символах, она ничего не стоит. */
  const bytes = (editor.textLength < 2000000 || statsEl.offsetParent)
    ? new Blob([editor.value || '']).size
    : editor.textLength;
  const localized = data.localizedCollections && typeof data.localizedCollections === 'object'
    ? Object.keys(data.localizedCollections).length
    : 0;

  const rows = [
    ['Языки интерфейса', typeof data.translations === 'object' && data.translations ? Object.keys(data.translations).length : 0],
    ['Локализованные коллекции', localized],
    ['Элементы галереи', Array.isArray(data.items) ? data.items.length : 0],
    ['Статьи', Array.isArray(data.articles) ? data.articles.length : 0],
    ['Обзоры', Array.isArray(data.reviews) ? data.reviews.length : 0],
    ['Размер (байт)', bytes]
  ];

  statsEl.innerHTML = rows
    .map(([label, count]) => `<div class="stat-row"><span>${label}</span><strong>${count}</strong></div>`)
    .join('');

  // Overview strip — quick stats bar at top of content tab
  const strip = document.getElementById('overviewStrip');
  if (strip) {
    const articlesCount = Array.isArray(data.articles) ? data.articles.length : 0;
    const reviewsCount = Array.isArray(data.reviews) ? data.reviews.length : 0;
    const itemsCount = Array.isArray(data.items) ? data.items.length : 0;
    const langCount = typeof data.translations === 'object' && data.translations ? Object.keys(data.translations).length : 0;
    const kbSize = Math.round(bytes / 1024);

    const articlesWithContent = Array.isArray(data.articles)
      ? data.articles.filter(a => Array.isArray(a.content) && a.content.length > 0).length
      : 0;
    const articlesWithPhoto = Array.isArray(data.articles)
      ? data.articles.filter(a => a.imageUrl || a.imageSeed).length
      : 0;

    strip.style.display = 'grid';
    strip.innerHTML = [
      { label: 'Статьи', value: articlesCount, sub: `${articlesWithContent} с контентом` },
      { label: 'С фото', value: articlesWithPhoto, sub: `из ${articlesCount} статей` },
      { label: 'Обзоры', value: reviewsCount, sub: 'записей' },
      { label: 'Галерея', value: itemsCount, sub: 'элементов' },
      { label: 'Языки UI', value: langCount, sub: `+ EN базовый` },
      { label: 'Размер', value: `${kbSize}`, sub: 'КБ' },
    ].map(({ label, value, sub }) =>
      `<div class="overview-cell">
        <div class="overview-cell-label">${label}</div>
        <div class="overview-cell-value">${value}</div>
        <div class="overview-cell-sub">${sub}</div>
      </div>`
    ).join('');
  }
}

const MONITOR_LEVEL_ORDER = {
  info: 0,
  ok: 1,
  warn: 2,
  error: 3
};

function getHigherMonitorLevel(left, right) {
  const leftScore = MONITOR_LEVEL_ORDER[left] ?? 0;
  const rightScore = MONITOR_LEVEL_ORDER[right] ?? 0;
  return leftScore >= rightScore ? left : right;
}

function createMonitorResult(level, title, detail, items = [], linkUrl = '', linkLabel = '') {
  return {
    level,
    title,
    detail,
    items,
    linkUrl,
    linkLabel
  };
}

function monitorLabel(level) {
  if (level === 'ok') return 'OK';
  if (level === 'warn') return 'Внимание';
  if (level === 'error') return 'Ошибка';
  return 'Инфо';
}

function renderMonitoringResults(results) {
  const counts = {
    ok: 0,
    warn: 0,
    error: 0,
    info: 0
  };

  for (const result of results) {
    counts[result.level] = (counts[result.level] || 0) + 1;
  }

  monitorGridEl.innerHTML = results
    .map((result) => {
      const list = Array.isArray(result.items) && result.items.length
        ? `<ul class="monitor-card-list">${result.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
        : '';

      const link = result.linkUrl
        ? `<a class="monitor-card-link" target="_blank" rel="noreferrer" href="${escapeHtml(result.linkUrl)}">${escapeHtml(result.linkLabel || 'Открыть')}</a>`
        : '';

      return `
        <article class="monitor-card ${escapeHtml(result.level)}">
          <div class="monitor-card-head">
            <h3 class="monitor-card-title">${escapeHtml(result.title)}</h3>
            <span class="monitor-pill ${escapeHtml(result.level)}">${monitorLabel(result.level)}</span>
          </div>
          <p class="monitor-card-detail">${escapeHtml(result.detail)}</p>
          ${list}
          ${link}
        </article>
      `;
    })
    .join('');

  const summaryLevel = counts.error > 0 ? 'error' : counts.warn > 0 ? 'warn' : 'ok';
  monitorSummaryEl.className = `monitor-summary is-${summaryLevel}`;
  monitorSummaryEl.textContent = `OK: ${counts.ok} · Внимание: ${counts.warn} · Ошибки: ${counts.error} · Инфо: ${counts.info}`;
  monitorTimestampEl.textContent = `Последняя проверка: ${new Date().toLocaleString('ru-RU')}`;
}

function collectDuplicateIdIssues(entries, sectionLabel) {
  const seen = new Set();
  const duplicates = new Set();

  for (const entry of entries || []) {
    const id = Number(entry?.id);
    if (!Number.isFinite(id)) {
      continue;
    }
    if (seen.has(id)) {
      duplicates.add(id);
    } else {
      seen.add(id);
    }
  }

  if (!duplicates.size) {
    return [];
  }

  return [`${sectionLabel}: дубли ID (${Array.from(duplicates).join(', ')})`];
}

// Mirrors isPlaceholderEntity() in src/data.ts — an entry left as an unedited
// blueprint stub. Kept in sync by hand; the public site is the source of truth.
const AUDIT_PLACEHOLDER_TITLES = new Set([
  'new editorial story', 'new practical guide', 'new photo essay',
  'new review', 'new gallery item', 'new file',
  'neues galerieelement', 'nuevo elemento de la galería', 'yeni galeri öğesi',
  'nuovo elemento della galleria', 'новый элемент галереи', 'новий елемент галереї',
  'neue redaktionelle geschichte', 'nueva historia editorial', 'yeni editoryal hikaye',
  'nuova storia editoriale', 'новая редакционная история', 'нова редакційна історія',
]);
const AUDIT_PLACEHOLDER_PHRASES = [
  'replace me', 'replace with real copy before publishing',
  'замініть мене', 'замініть на справжню копію',
  'замените меня', 'замените реальной копией',
  'ersetze mich', 'reemplázame', 'beni değiştir', 'sostituiscimi',
];
function isAuditPlaceholderEntity(entry) {
  if (!entry || typeof entry !== 'object') return false;
  const title = String(entry.title || '').trim().toLowerCase();
  if (title && AUDIT_PLACEHOLDER_TITLES.has(title)) return true;
  const haystack = [entry.subtitle, entry.description, entry.excerpt]
    .filter((v) => typeof v === 'string').join(' ').toLowerCase();
  return AUDIT_PLACEHOLDER_PHRASES.some((p) => haystack.includes(p));
}

/* Блоки, чей `content` — URL или структура, а не проза: совпадение с базой у
   них не просто нормально, оно обязательно (медиа принадлежит базе). */
const AUDIT_MEDIA_BLOCK_TYPES = new Set(['image', 'gallery', 'video', 'map', 'mosaic', 'link', 'poll']);
const AUDIT_TEXTUAL_BLOCK_TYPES = new Set(['text', 'header', 'quote', 'note', 'checklist']);
/* Отличить реальный пропуск от имени собственного, которое и ДОЛЖНО остаться
   латиницей. Проверено на живом контенте: служебные слова ловят все девять
   заголовков #22 и не задевают ни одного из пятнадцати имён художников
   («Lola Mayeras», «Karolina Merska»). Без фильтра отчёт тонет в именах, а
   такой отчёт перестают читать — ровно так и выжил исходный баг. */
const AUDIT_EN_FUNCTION_WORDS = new Set([
  'the', 'of', 'a', 'an', 'in', 'on', 'with', 'to', 'for', 'from', 'that',
  'you', 'your', 'it', 'its', 'is', 'are', 'be', 'how', 'why', 'what',
  'when', 'where', 'no', 'not', 'into', 'at', 'by',
]);
function auditStripMarkup(v) { return String(v == null ? '' : v).replace(/<[^>]+>/g, '').trim(); }
function auditLooksTranslatable(text) {
  const clean = auditStripMarkup(text);
  if (clean.length > 60) return true;
  return (clean.toLowerCase().match(/[a-z']+/g) || []).some((w) => AUDIT_EN_FUNCTION_WORDS.has(w));
}
function auditLocaleUsesCyrillic(bucket, sectionKey, id) {
  const arr = Array.isArray(bucket?.[sectionKey]) ? bucket[sectionKey] : [];
  const entry = arr.find((e) => Number(e && e.id) === Number(id));
  const blocks = entry && Array.isArray(entry.content) ? entry.content : [];
  return blocks.some((b) => b && /[Ѐ-ӿ]/.test(String(b.content || '')));
}
/* Переведён ли блок другим языком ТОЙ ЖЕ письменности. Ограничение
   существенно: RU и UA транслитерируют имя («Zofia Wyganowska» → «Зофія
   Вигановська»), и без него транслитерация засчитывалась доказательством
   переводимости — четыре ложных предупреждения на живом контенте. */
function auditTranslatedElsewhere(data, sectionKey, id, index, baseText, skipLang) {
  const localized = data.localizedCollections || {};
  const targetCyrillic = auditLocaleUsesCyrillic(localized[skipLang], sectionKey, id);
  for (const [lang, bucket] of Object.entries(localized)) {
    if (lang === skipLang || !bucket || typeof bucket !== 'object') continue;
    if (auditLocaleUsesCyrillic(bucket, sectionKey, id) !== targetCyrillic) continue;
    const arr = Array.isArray(bucket[sectionKey]) ? bucket[sectionKey] : [];
    const entry = arr.find((e) => Number(e && e.id) === Number(id));
    const blocks = entry && Array.isArray(entry.content) ? entry.content : null;
    if (!blocks || !blocks[index]) continue;
    const t = auditStripMarkup(blocks[index].content);
    if (t && t !== baseText) return true;
  }
  return false;
}
function auditTranslationCompleteness(base, loc, data, sectionKey, lang) {
  const baseBlocks = Array.isArray(base?.content) ? base.content : null;
  if (!baseBlocks) return null;
  const locBlocks = Array.isArray(loc?.content) ? loc.content : [];
  let total = 0;
  let translated = 0;
  const gaps = [];
  for (let i = 0; i < baseBlocks.length; i += 1) {
    const b = baseBlocks[i];
    if (!b || typeof b !== 'object') continue;
    if (AUDIT_MEDIA_BLOCK_TYPES.has(b.type) || !AUDIT_TEXTUAL_BLOCK_TYPES.has(b.type)) continue;
    const baseText = auditStripMarkup(b.content);
    if (!baseText) continue;
    total += 1;
    const locText = auditStripMarkup(locBlocks[i] && locBlocks[i].content);
    if (locText && locText !== baseText) { translated += 1; continue; }
    if (auditLooksTranslatable(baseText)
      || auditTranslatedElsewhere(data, sectionKey, base.id, i, baseText, lang)) {
      gaps.push({ index: i, type: b.type, text: baseText });
    }
  }
  if (!total) return null;
  return { percent: Math.round((translated / total) * 100), total, translated, gaps };
}

// The single worst failure mode in this content model: getContentForLanguage()
// discards a WHOLE locale bucket (items/articles/reviews/libraryItems) back to
// English the moment *any one* entry in it is still an unfilled stub — see the
// long comment above mergeLocalizedItems in src/data.ts. One forgotten "New
// gallery item" is invisible in the editor (it just looks like a draft card
// sitting in a list) but silently un-translates every OTHER card in that
// language too. That is exactly what happened to the homepage gallery before
// this check existed: id 8 and 9 sat unfilled for months and every non-English
// reader saw an all-English homepage with no error anywhere. This check is the
// only thing that surfaces it.
function runLocalizationHealthCheck(data) {
  if (!data) {
    return createMonitorResult('warn', 'Локализация и главная', 'Проверка ограничена, пока JSON невалиден.', []);
  }

  const errors = [];
  const warnings = [];
  /* Здесь был третий флаг `strict`: items/reviews шли через
     mergeLocalizedItems, которая глушила ВЕСЬ языковой список из-за одной
     заготовки, и находка справедливо считалась ошибкой.

     Это поведение из src/data.ts убрали намеренно — см. комментарий «ЗАЩИТА ОТ
     ЧУЖОГО ПЕРЕВОДА — ПОЗАПИСНО, А НЕ ВСЕМ НАБОРОМ»: теперь отбрасывается сама
     заготовка, а переводы остальных записей применяются. Ни один раздел
     целиком больше не откатывается.

     Проверка же осталась прежней и продолжала показывать пять красных ошибок
     про механизм, которого в коде уже нет. Отчёт, пугающий сильнее, чем есть
     на деле, перестают читать — и следующая настоящая ошибка утонет вместе с
     ним. */
  const POISON_SECTIONS = [
    ['items', 'Галерея'],
    ['reviews', 'Обзоры'],
    ['articles', 'Статьи'],
    ['libraryItems', 'Библиотека'],
  ];

  const localized = data.localizedCollections && typeof data.localizedCollections === 'object'
    ? data.localizedCollections : {};

  /* СНАЧАЛА БАЗА, ПОТОМ ЛОКАЛИ.

     Проверка смотрела только в localizedCollections и поэтому описывала
     следствия. Живой случай 17.08.2026: заготовка «New gallery item» (#15)
     лежала В БАЗЕ, переводчик добросовестно перевёл её на шесть языков — и
     отчёт выдал шесть одинаковых ошибок про шесть локалей, ни одна из которых
     не была причиной. Причина одна, и чинится она одним удалением: пока
     заготовка в базе, её будут переводить снова после любого «Сохранить».

     Чего заготовка НЕ делает: читателям она не показывается. getContentForLanguage
     отбрасывает заготовки из базы (`liveBase`) ещё до слияния, а isEntityLive
     ловит их второй раз. Вред у неё ровно один и косвенный — из-за неё локальный
     список расходится с базой и содержит переведённую заготовку, а это два
     сигнала, по которым mergeLocalizedItems выбрасывает ВЕСЬ языковой список.
     Формулировать сильнее, чем есть, нельзя: «её видят читатели» отправило бы
     редакцию тушить пожар не там. */
  const baseStubHint = new Set();
  for (const [sectionKey, sectionLabel] of POISON_SECTIONS) {
    const entries = Array.isArray(data[sectionKey]) ? data[sectionKey] : [];
    const stubs = entries.filter(isAuditPlaceholderEntity);
    if (!stubs.length) continue;
    const ids = stubs.map((e) => `#${e?.id ?? '?'}`).join(', ');
    baseStubHint.add(sectionKey);
    const locales = Object.keys(localized).length;
    warnings.push(
      `ПРИЧИНА — база/${sectionLabel}: незаполненная заготовка (${ids}) лежит в основном списке. Читателям она не видна (сайт прячет заготовки), но переводится заново после каждого сохранения — ${locales} локал(и) держат её копию, и каждая тратит квоту переводчика. Удалите её (или заполните) — это чинит и все её переводы разом.`
    );
  }

  for (const [lang, bucket] of Object.entries(localized)) {
    if (!bucket || typeof bucket !== 'object') continue;
    for (const [sectionKey, sectionLabel] of POISON_SECTIONS) {
      const entries = bucket[sectionKey];
      if (!Array.isArray(entries)) continue;
      /* Опознаём и по БАЗОВОЙ записи того же id, а не только по строкам самого
         перевода. Списки фраз держатся на точном совпадении с тем, что выдал
         переводчик, а он выдаёт варианты: испанская заготовка написала
         «reemplazarme» вместо «reemplázame» и «de galería» вместо
         «de la galería» — и проскочила обе проверки, пока пять других языков
         исправно ловились. Дописывать строки бессмысленно, следующий вариант
         снова будет новым. */
      const baseEntries = Array.isArray(data[sectionKey]) ? data[sectionKey] : [];
      const stubs = entries.filter((loc) => {
        if (isAuditPlaceholderEntity(loc)) return true;
        const base = baseEntries.find((b) => Number(b && b.id) === Number(loc && loc.id));
        return Boolean(base && isAuditPlaceholderEntity(base));
      });
      if (!stubs.length) continue;
      /* Причина уже названа строкой выше — двенадцать одинаковых следствий под
         ней ничего не добавляют и топят остальной отчёт. */
      if (baseStubHint.has(sectionKey)) continue;
      const ids = stubs.map((e) => `#${e?.id ?? '?'}`).join(', ');
      warnings.push(
        `${lang}/${sectionLabel}: перевод заготовки (${ids}), которой в базе уже нет — осиротевшая копия. Читателям не видна, но остаётся в языковом наборе навсегда: удалите её из локали.`
      );
    }
  }

  // Per-entry content-shape divergence — the "recycled id" variant of the
  // same family of bug. Review #1 lived this on 2026-08-02: its base entry
  // was rewritten from a short string review into a 14-block photo essay,
  // but every locale's entry.content was still the OLD string from whatever
  // review used to sit under this id. Content itself is safe — a type/length
  // mismatch makes mergeContentBlocks fall back to base — but title/subject/
  // verdict/pros/cons overlay onto the merge regardless, so readers saw the
  // right photos and body text captioned with a completely different
  // restaurant's name and verdict. No stub phrase involved, so the
  // placeholder check above can't see it; a shape mismatch is the only cheap,
  // reliable proxy that something here is a frozen snapshot, not a
  // translation of what the base entry actually is now.
  for (const [lang, bucket] of Object.entries(localized)) {
    if (!bucket || typeof bucket !== 'object') continue;
    for (const [sectionKey] of POISON_SECTIONS) {
      const baseEntries = Array.isArray(data[sectionKey]) ? data[sectionKey] : [];
      const locEntries = Array.isArray(bucket[sectionKey]) ? bucket[sectionKey] : [];
      for (const loc of locEntries) {
        const base = baseEntries.find((b) => Number(b && b.id) === Number(loc && loc.id));
        if (!base || !('content' in base) || !('content' in loc)) continue;
        const baseIsArr = Array.isArray(base.content);
        const locIsArr = Array.isArray(loc.content);
        if (baseIsArr !== locIsArr) {
          warnings.push(
            `${lang}/${sectionKey} #${loc.id}: content другого типа (в базе ${baseIsArr ? 'массив блоков' : typeof base.content}, в ${lang} — ${locIsArr ? 'массив блоков' : typeof loc.content}) — похоже на замороженный перевод от старой версии записи. Заголовок/подзаголовок всё равно накладываются поверх, проверьте вручную.`
          );
        } else if (baseIsArr && base.content.length !== loc.content.length) {
          warnings.push(
            `${lang}/${sectionKey} #${loc.id}: content другой длины (в базе ${base.content.length} блоков, в ${lang} — ${loc.content.length}) — вероятно, устаревший перевод.`
          );
        }
      }
    }
  }

  /* ПОЛНОТА ПЕРЕВОДА.

     Обе проверки выше смотрят на КОЛИЧЕСТВО и ТИП блоков, но ни одна — на то,
     изменился ли текст. Перевод, протащивший английскую строку насквозь,
     проходил их как здоровый: статья #22 показывала девять английских
     заголовков разделов читателям всех шести языков, и ни отчёт, ни панель об
     этом не сообщали. mergeEntryTextOntoBase в src/data.ts подставляет базу
     поле за полем, поэтому непереведённый блок молча выходит на сайт.

     Зеркало проверки из /opt/epris-content/localization-audit.js — держать в
     синхроне вручную (этот бандл не может require() тот файл). */
  for (const [lang, bucket] of Object.entries(localized)) {
    if (!bucket || typeof bucket !== 'object') continue;
    for (const [sectionKey, sectionLabel] of POISON_SECTIONS) {
      const baseEntries = Array.isArray(data[sectionKey]) ? data[sectionKey] : [];
      const locEntries = Array.isArray(bucket[sectionKey]) ? bucket[sectionKey] : [];
      for (const loc of locEntries) {
        const base = baseEntries.find((b) => Number(b && b.id) === Number(loc && loc.id));
        if (!base || base.draft) continue;
        const stats = auditTranslationCompleteness(base, loc, data, sectionKey, lang);
        if (!stats || !stats.gaps.length) continue;
        const sample = stats.gaps.slice(0, 3).map((g) => JSON.stringify(g.text.slice(0, 40))).join(', ');
        warnings.push(
          `${lang}/${sectionLabel} #${loc.id}: переведено ${stats.percent}% — ${stats.gaps.length} текстовых блок(ов) читатели ${lang} видят по-английски (${sample}${stats.gaps.length > 3 ? ', …' : ''}). Допереведите или поправьте вручную.`
        );
      }
    }
  }

  const level = errors.length > 0 ? 'error' : warnings.length > 0 ? 'warn' : 'ok';
  const detail = level === 'error'
    ? 'Перевод подменяет живую запись — это ошибка, не предупреждение.'
    : level === 'warn'
      ? 'Есть неполные переводы, заготовки или расхождения по локалям.'
      : 'Локали переведены полностью, а фотоподборка отделена от статей.';

  /* Список режется до десяти строк, и раньше он резался молча: живой отчёт
     17.08.2026 показал шесть локалей и четыре расхождения — ровно десять — а
     седьмая локаль с той же заготовкой в отчёт не попала и выглядела здоровой.
     Обрезка теперь называет себя, чтобы «десять строк» не читалось как «всего
     десять проблем». */
  const all = [...errors, ...warnings];
  const shown = all.slice(0, 10);
  if (all.length > shown.length) {
    shown.push(`…и ещё ${all.length - shown.length}: показаны первые 10 из ${all.length}. Причины (строки «ПРИЧИНА —») всегда идут первыми.`);
  }
  return createMonitorResult(level, 'Локализация и главная', detail, shown);
}

function runContentQualityChecks(data) {
  if (!data) {
    return createMonitorResult('error', 'Качество контента', 'JSON некорректный. Сначала исправьте структуру.', []);
  }

  const issues = [];
  const warnings = [];

  const sections = [
    ['items', 'Галерея'],
    ['articles', 'Статьи'],
    ['reviews', 'Обзоры']
  ];

  for (const [sectionKey, sectionLabel] of sections) {
    if (!Array.isArray(data[sectionKey])) {
      issues.push(`${sectionLabel}: отсутствует массив ${sectionKey}`);
      continue;
    }
    warnings.push(...collectDuplicateIdIssues(data[sectionKey], sectionLabel));
  }

  const translations = data.translations && typeof data.translations === 'object' ? data.translations : {};
  const baseTranslation = translations[DEFAULT_LANGUAGE] && typeof translations[DEFAULT_LANGUAGE] === 'object'
    ? translations[DEFAULT_LANGUAGE]
    : {};
  const baseKeys = Object.keys(baseTranslation);

  for (const [lang, bucket] of Object.entries(translations)) {
    if (lang === DEFAULT_LANGUAGE || !bucket || typeof bucket !== 'object') {
      continue;
    }
    const missing = baseKeys.filter((key) => !String(bucket[key] ?? '').trim());
    if (missing.length) {
      warnings.push(`${lang}: не заполнено ключей интерфейса — ${missing.length}`);
    }
  }

  const localized = data.localizedCollections && typeof data.localizedCollections === 'object'
    ? data.localizedCollections
    : {};

  for (const [lang, bucket] of Object.entries(localized)) {
    if (!bucket || typeof bucket !== 'object') {
      issues.push(`${lang}: локализованная коллекция повреждена.`);
      continue;
    }

    for (const [sectionKey, sectionLabel] of sections) {
      if (!Array.isArray(bucket[sectionKey])) {
        warnings.push(`${lang}: нет массива ${sectionKey}, используется EN fallback.`);
        continue;
      }

      if (Array.isArray(data[sectionKey]) && bucket[sectionKey].length !== data[sectionKey].length) {
        warnings.push(`${lang}/${sectionLabel}: ${bucket[sectionKey].length} записей вместо ${data[sectionKey].length}`);
      }

      warnings.push(...collectDuplicateIdIssues(bucket[sectionKey], `${lang}/${sectionLabel}`));
    }
  }

  const level = issues.length > 0 ? 'error' : warnings.length > 0 ? 'warn' : 'ok';
  const detail = level === 'ok'
    ? 'Ключевые проверки структуры, ID и переводов пройдены.'
    : issues.length > 0
      ? 'Найдены критичные проблемы в структуре контента.'
      : 'Есть предупреждения по переводам или локализованным коллекциям.';

  return createMonitorResult(level, 'Качество контента', detail, [...issues, ...warnings].slice(0, 8));
}

function runMediaQualityChecks(data) {
  if (!data) {
    return createMonitorResult('warn', 'Медиа и изображения', 'Проверка медиа ограничена, пока JSON невалиден.', []);
  }

  const warnings = [];
  const errors = [];

  const checkRecords = (entries, sectionLabel) => {
    for (const entry of entries || []) {
      const imageUrl = String(entry?.imageUrl || '').trim();
      const imageSeed = String(entry?.imageSeed || '').trim();
      if (!imageUrl && !imageSeed) {
        warnings.push(`${sectionLabel} #${entry?.id ?? '?'}: нет imageUrl и imageSeed`);
      }

      if (imageUrl && !/^(https?:)?\/\//i.test(imageUrl) && !imageUrl.startsWith('/') && !imageUrl.startsWith('./') && !imageUrl.startsWith('../')) {
        errors.push(`${sectionLabel} #${entry?.id ?? '?'}: imageUrl имеет неподдерживаемый формат`);
      }
    }
  };

  checkRecords(data.items, 'Галерея');
  checkRecords(data.articles, 'Статьи');

  const level = errors.length > 0 ? 'error' : warnings.length > 0 ? 'warn' : 'ok';
  const detail = level === 'ok'
    ? 'Медиа-поля заполнены корректно.'
    : errors.length > 0
      ? 'Обнаружены ошибки формата URL изображений.'
      : 'Есть записи без imageUrl/imageSeed.';

  return createMonitorResult(level, 'Медиа и изображения', detail, [...errors, ...warnings].slice(0, 8));
}

async function runGitHubAuthCheck(cfg) {
  if (!cfg.token) {
    return createMonitorResult('warn', 'Доступ GitHub API', 'Токен не заполнен. Часть проверок и запись в репозиторий недоступны.', []);
  }

  try {
    const payload = await githubRequest('https://api.github.com/user', {
      method: 'GET',
      headers: headers(cfg.token)
    });
    return createMonitorResult('ok', 'Доступ GitHub API', `Токен валиден. Пользователь: ${payload.login || 'unknown'}.`, []);
  } catch (error) {
    return createMonitorResult('error', 'Доступ GitHub API', `Ошибка авторизации: ${getErrorMessage(error)}`, []);
  }
}

// Deploy is a VPS cron autopull (push → within ~2 min live), not GitHub
// Actions — the site hasn't used GitHub Pages since the 2026-07-01 VPS
// migration. This compares the commit actually live on the VPS against the
// branch HEAD on GitHub, via the read-only /deploy-status endpoint.
async function runDeployStatusCheck(cfg) {
  if (!cfg.owner || !cfg.repo) {
    return createMonitorResult('warn', 'Статус деплоя', 'Заполните owner/repo для проверки деплоя.', []);
  }

  let vps;
  try {
    const r = await fetch('https://api.eprisjournal.com/deploy-status', { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    vps = await r.json();
    if (!vps.ok) throw new Error(vps.error || 'VPS вернул ошибку');
  } catch (error) {
    return createMonitorResult('error', 'Статус деплоя', `VPS недоступен: ${getErrorMessage(error)}`, []);
  }

  try {
    const head = await githubRequest(
      `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/commits/${encodeURIComponent(cfg.branch)}`,
      { method: 'GET', headers: { ...headers(cfg.token), Accept: 'application/vnd.github.sha' } }
    ).catch(async () => {
      // fallback: some proxies mangle the sha media type — ask for the JSON form instead
      return githubRequest(
        `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/commits/${encodeURIComponent(cfg.branch)}?per_page=1`,
        { method: 'GET', headers: headers(cfg.token) }
      );
    });
    const headSha = typeof head === 'string' ? head.trim() : (head && head.sha) || '';
    const when = vps.lastDeployAt ? new Date(vps.lastDeployAt).toLocaleString('ru-RU') : 'неизвестно';

    if (headSha && vps.commit && headSha === vps.commit) {
      return createMonitorResult('ok', 'Статус деплоя', `VPS на актуальном коммите ${vps.commitShort} — «${vps.subject}». Последний деплой: ${when}.`, []);
    }
    if (headSha) {
      return createMonitorResult('warn', 'Статус деплоя', `VPS на ${vps.commitShort} («${vps.subject}»), на GitHub есть более новый коммит ${headSha.slice(0, 7)}. Автопул раз в 2 мин — подождите или запустите деплой вручную.`, []);
    }
    return createMonitorResult('ok', 'Статус деплоя', `VPS на коммите ${vps.commitShort} — «${vps.subject}». Последний деплой: ${when}.`, []);
  } catch (error) {
    // Can't reach GitHub to compare — still report what's actually live, which is the important part.
    const when = vps.lastDeployAt ? new Date(vps.lastDeployAt).toLocaleString('ru-RU') : 'неизвестно';
    return createMonitorResult('warn', 'Статус деплоя', `VPS на коммите ${vps.commitShort} — «${vps.subject}» (деплой: ${when}). Не удалось сверить с GitHub: ${getErrorMessage(error)}`, []);
  }
}

async function probeUrl(url) {
  try {
    const response = await fetch(url, {
      method: 'HEAD',
      cache: 'no-store'
    });

    if (response.ok) {
      return { level: 'ok', detail: `${url} доступен (HTTP ${response.status}).` };
    }

    if (response.status >= 500) {
      return { level: 'error', detail: `${url} отвечает ошибкой сервера (HTTP ${response.status}).` };
    }

    return { level: 'warn', detail: `${url} отвечает с кодом HTTP ${response.status}.` };
  } catch {
    try {
      await fetch(url, {
        method: 'GET',
        mode: 'no-cors',
        cache: 'no-store'
      });
      return { level: 'warn', detail: `${url}: браузер не дал прочитать HTTP-статус (CORS), но запрос отправлен.` };
    } catch (error) {
      return { level: 'error', detail: `${url} недоступен: ${getErrorMessage(error)}` };
    }
  }
}

async function runPagesAvailabilityCheck(cfg) {
  const pagesUrl = getPagesBaseUrl(cfg.owner, cfg.repo);
  if (!pagesUrl) {
    return createMonitorResult('warn', 'Доступность сайта', 'Не удалось вычислить URL Pages для проверки.', []);
  }

  const adminUrl = joinUrl(pagesUrl, 'admin/index.html');
  const siteProbe = await probeUrl(pagesUrl);
  const adminProbe = await probeUrl(adminUrl);
  const level = getHigherMonitorLevel(siteProbe.level, adminProbe.level);

  return createMonitorResult(
    level,
    'Доступность сайта',
    'Проверка главной страницы и админки завершена.',
    [siteProbe.detail, adminProbe.detail],
    pagesUrl,
    'Открыть сайт'
  );
}

async function runUploadDirectoryCheck(cfg) {
  if (!cfg.owner || !cfg.repo) {
    return createMonitorResult('warn', 'Папка загрузок', 'Заполните owner/repo, чтобы проверить папку загрузок.', []);
  }

  if (!cfg.uploadDir.startsWith('public/')) {
    return createMonitorResult('error', 'Папка загрузок', 'Папка для фото должна быть внутри public/.', []);
  }

  try {
    const payload = await githubRequest(
      `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${encodePath(cfg.uploadDir)}?ref=${encodeURIComponent(cfg.branch)}`,
      {
        method: 'GET',
        headers: headers(cfg.token)
      }
    );

    if (!Array.isArray(payload)) {
      return createMonitorResult('warn', 'Папка загрузок', `Путь ${cfg.uploadDir} существует, но не является папкой.`, []);
    }

    const files = payload.filter((item) => item && item.type === 'file');
    const latest = files
      .slice(0, 3)
      .map((item) => String(item.name || '').trim())
      .filter(Boolean);

    return createMonitorResult(
      'ok',
      'Папка загрузок',
      `Папка ${cfg.uploadDir} доступна. Файлов: ${files.length}.`,
      latest.length ? [`Последние файлы: ${latest.join(', ')}`] : []
    );
  } catch (error) {
    const message = getErrorMessage(error);
    if (/404/.test(message) || /Not Found/i.test(message)) {
      return createMonitorResult('warn', 'Папка загрузок', `Папка ${cfg.uploadDir} пока не создана. Она появится после первой загрузки.`, []);
    }

    return createMonitorResult('error', 'Папка загрузок', `Не удалось проверить папку: ${message}`, []);
  }
}

/* ЖИВОЙ ПУЛЬС.

   Мониторинг запускался кнопкой и показывал состояние на момент нажатия. Про
   деплой, который прошёл минуту назад, или про упавшую службу редакция узнавала
   только если догадывалась нажать «Обновить» ещё раз.

   Опрашиваются только дешёвые публичные ответы (75-185 мс, до 250 байт), и
   только пока вкладка мониторинга открыта И окно на экране: фоновая вкладка,
   тихо стучащая в API раз в двадцать секунд весь рабочий день, — это не
   мониторинг, а лишний трафик.

   Смысл не в зелёных точках, а в замеченных ИЗМЕНЕНИЯХ: пульс сам скажет
   «прошёл деплой» и «контент обновлён», не заставляя сверять хеши глазами. */
const PULSE_INTERVAL_MS = 20000;
const PULSE_SOURCES = [
  { key: 'site', label: 'Сайт', url: 'https://eprisjournal.com/' },
  { key: 'api', label: 'Контент', url: `${CONTENT_API_BASE}/meta` },
  { key: 'forms', label: 'Анкеты', url: 'https://api.eprisjournal.com/forms/health' },
  { key: 'deploy', label: 'Деплой', url: 'https://api.eprisjournal.com/deploy-status' },
];
let pulseTimer = null;
let pulseState = {};     // key -> { ok, ms, at }
let pulseSeen = {};      // что видели в прошлый раз: чтобы заметить изменение
let pulseEvents = [];    // человеческая лента: что произошло, а не что есть

/* ИСТОРИЯ, БЕЗ КОТОРОЙ ДИАГНОСТИКИ НЕТ.

   Точка «сейчас 180 мс» не отвечает на вопрос, который на самом деле задают:
   всегда так было или испортилось час назад? Каждый опрос затирал предыдущий,
   и деградацию можно было заметить, только сидя и глядя в цифру.

   Держим короткую ленту замеров и переживаем перезагрузку вкладки: инцидент
   обычно замечают ПОСЛЕ того, как он случился, и история, стёртая при F5,
   бесполезна ровно в тот момент, когда нужна. Ограничение по числу точек, а
   не по времени: так вкладка, открытая на сутки, не растит localStorage. */
const PULSE_HISTORY_KEY = 'epris_pulse_history_v1';
const PULSE_HISTORY_MAX = 90;      // при 20 с это полчаса наблюдения
const PULSE_EVENTS_MAX = 40;
let pulseHistory = {};   // key -> [{ t, ok, ms }]

function loadPulseHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(PULSE_HISTORY_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      pulseHistory = raw.history || {};
      pulseEvents = Array.isArray(raw.events) ? raw.events : [];
      pulseSeen = raw.seen || {};
    }
  } catch { /* повреждённая запись не должна мешать мониторингу */ }
}
function savePulseHistory() {
  try {
    localStorage.setItem(PULSE_HISTORY_KEY, JSON.stringify({
      history: pulseHistory, events: pulseEvents.slice(0, PULSE_EVENTS_MAX), seen: pulseSeen,
    }));
  } catch { /* переполнение хранилища не повод ронять вкладку */ }
}
function pulsePush(key, sample) {
  if (!Array.isArray(pulseHistory[key])) pulseHistory[key] = [];
  pulseHistory[key].push(sample);
  if (pulseHistory[key].length > PULSE_HISTORY_MAX) {
    pulseHistory[key] = pulseHistory[key].slice(-PULSE_HISTORY_MAX);
  }
}

function pulseNote(text, kind) {
  pulseEvents.unshift({ at: Date.now(), text, kind: kind || 'info' });
  pulseEvents = pulseEvents.slice(0, PULSE_EVENTS_MAX);
}

async function pulseProbe(source) {
  const started = Date.now();
  try {
    const res = await fetch(source.url, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    const ms = Date.now() - started;
    let body = null;
    if (source.key === 'api' || source.key === 'deploy') {
      body = await res.json().catch(() => null);
    }
    return { ok: res.ok, ms, at: Date.now(), body };
  } catch (error) {
    return { ok: false, ms: Date.now() - started, at: Date.now(), error: getErrorMessage(error) };
  }
}

async function pulseTick() {
  const results = await Promise.all(PULSE_SOURCES.map(pulseProbe));
  PULSE_SOURCES.forEach((source, i) => {
    const r = results[i];
    const was = pulseState[source.key];
    // Падение и возврат — события, а не просто цвет точки.
    if (was && was.ok !== r.ok) {
      pulseNote(`${source.label}: ${r.ok ? 'снова отвечает' : 'не отвечает'}`, r.ok ? 'up' : 'down');
    }
    pulseState[source.key] = r;
    pulsePush(source.key, { t: r.at, ok: r.ok, ms: r.ms });

    if (source.key === 'deploy' && r.body && r.body.commitShort) {
      if (pulseSeen.deploy && pulseSeen.deploy !== r.body.commitShort) {
        pulseNote(`Деплой ${r.body.commitShort} — ${String(r.body.subject || '').slice(0, 70)}`, 'deploy');
      }
      pulseSeen.deploy = r.body.commitShort;
    }
    if (source.key === 'api' && r.body && r.body.version) {
      if (pulseSeen.version && pulseSeen.version !== r.body.version) pulseNote('Контент на сервере обновлён', 'content');
      pulseSeen.version = r.body.version;
      // Тот же ответ отвечает и на вопрос «а у меня свежая копия?».
      checkContentFreshness(r.body.version);
    }
  });
  savePulseHistory();
  renderPulse();
}

/* Спарклайн задержки. Ось намеренно НЕ от нуля, а от минимума выборки: разница
   между 80 и 180 мс на шкале от нуля выглядит как ровная линия, а это ровно то
   ухудшение, которое надо увидеть. Провалы рисуются столбиком до низа —
   отсутствие ответа это не «медленно», а другое состояние, и линией его
   изображать нельзя. */
function pulseSparkline(samples) {
  if (!samples || samples.length < 2) return '';
  const W = 120, H = 26;
  const ok = samples.filter((s) => s.ok);
  const min = ok.length ? Math.min(...ok.map((s) => s.ms)) : 0;
  const max = ok.length ? Math.max(...ok.map((s) => s.ms)) : 1;
  const span = Math.max(1, max - min);
  const x = (i) => (i / (samples.length - 1)) * W;
  const y = (ms) => H - 2 - ((ms - min) / span) * (H - 5);

  let path = '';
  let started = false;
  const fails = [];
  samples.forEach((s, i) => {
    if (!s.ok) { fails.push(x(i)); started = false; return; }
    path += `${started ? 'L' : 'M'}${x(i).toFixed(1)} ${y(s.ms).toFixed(1)}`;
    started = true;
  });
  const bars = fails.map((fx) =>
    `<rect x="${(fx - 1).toFixed(1)}" y="0" width="2" height="${H}" fill="currentColor" opacity=".28"/>`).join('');
  return `<svg class="pulse-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">` +
    bars + (path ? `<path d="${path}" fill="none" stroke="currentColor" stroke-width="1.4"/>` : '') + '</svg>';
}

function renderPulse() {
  const row = byId('pulseRow');
  if (!row) return;
  row.innerHTML = PULSE_SOURCES.map((source) => {
    const r = pulseState[source.key];
    const hist = pulseHistory[source.key] || [];
    if (!r) return `<div class="pulse-cell"><span class="pulse-dot idle"></span>${escapeHtml(source.label)}</div>`;
    const cls = r.ok ? 'up' : 'down';
    const detail = r.ok ? `${r.ms} мс` : (r.error ? String(r.error).slice(0, 24) : 'нет ответа');
    // Медиана, а не среднее: один тайм-аут на девятнадцать нормальных ответов
    // сдвигает среднее так, что оно перестаёт описывать обычное поведение.
    const oks = hist.filter((s) => s.ok).map((s) => s.ms).sort((a, b) => a - b);
    const med = oks.length ? oks[Math.floor(oks.length / 2)] : null;
    const fails = hist.filter((s) => !s.ok).length;
    return `<div class="pulse-cell"><div class="pulse-cell-top">` +
      `<span class="pulse-dot ${cls}"></span>` +
      `<span class="pulse-name">${escapeHtml(source.label)}</span>` +
      `<span class="pulse-ms">${escapeHtml(detail)}</span></div>` +
      pulseSparkline(hist) +
      `<div class="pulse-cell-foot">${med != null ? `обычно ${med} мс` : '&nbsp;'}` +
      `${fails ? ` · сбоев ${fails}` : ''}</div></div>`;
  }).join('');
  renderPulseTimeline();

  const log = byId('pulseLog');
  if (log) {
    log.innerHTML = pulseEvents.slice(0, 8).map((e) => {
      const mark = { deploy: '▲', content: '◆', down: '●', up: '○' }[e.kind] || '·';
      return `<div class="pulse-event is-${escapeHtml(e.kind || 'info')}">` +
        `<span class="pulse-event-mark">${mark}</span>` +
        `<span class="pulse-event-time">${new Date(e.at).toLocaleTimeString('ru-RU')}</span>` +
        `<span>${escapeHtml(e.text)}</span></div>`;
    }).join('');
  }
  const state = byId('pulseState');
  if (state) {
    const last = Math.max(0, ...Object.values(pulseState).map((r) => r.at || 0));
    state.textContent = last ? `обновлено в ${new Date(last).toLocaleTimeString('ru-RU')}` : 'опрашиваю…';
  }
}

/* Шкала времени. Список событий отвечает «что было», но не отвечает «когда
   относительно друг друга» — а именно это и есть диагностика: деплой в 20:14 и
   падение API в 20:15 стоят рядом не случайно, и в столбце строк эта связь
   теряется. */
function renderPulseTimeline() {
  const host = byId('pulseTimeline');
  if (!host) return;
  const now = Date.now();
  /* Окно — по фактическим данным, а не фиксированный час: истории всего
     полчаса (90 замеров по 20 с), и на часовой шкале половина полосы стояла
     пустой, читаясь как сбой отрисовки, а не как «столько мы и наблюдаем». */
  let oldest = now;
  for (const key of Object.keys(pulseHistory)) {
    const first = (pulseHistory[key] || [])[0];
    if (first && first.t < oldest) oldest = first.t;
  }
  const span = Math.max(5 * 60 * 1000, now - oldest);
  const from = now - span;
  const marks = pulseEvents.filter((e) => e.at >= from);

  // Полоса доступности: сплошная там, где всё отвечало, разрывы там, где нет.
  const bands = PULSE_SOURCES.map((source) => {
    const hist = (pulseHistory[source.key] || []).filter((s) => s.t >= from);
    if (!hist.length) return '';
    const cells = hist.map((s) => {
      const left = ((s.t - from) / span) * 100;
      return `<span class="tl-tick ${s.ok ? 'ok' : 'bad'}" style="left:${left.toFixed(2)}%"></span>`;
    }).join('');
    return `<div class="tl-row"><span class="tl-label">${escapeHtml(source.label)}</span>` +
      `<div class="tl-track">${cells}</div></div>`;
  }).join('');

  const pins = marks.map((e) => {
    const left = ((e.at - from) / span) * 100;
    const mark = { deploy: '▲', content: '◆', down: '●', up: '○' }[e.kind] || '·';
    return `<span class="tl-pin is-${escapeHtml(e.kind || 'info')}" style="left:${left.toFixed(2)}%" ` +
      `title="${escapeHtml(new Date(e.at).toLocaleTimeString('ru-RU') + ' · ' + e.text)}">${mark}</span>`;
  }).join('');

  if (!bands) { host.innerHTML = ''; return; }
  const t = (ms) => new Date(now - ms).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  host.innerHTML =
    `<div class="tl-head"><span>${escapeHtml(t(span))}</span>` +
    `<span>наблюдаем ${Math.max(1, Math.round(span / 60000))} мин</span>` +
    `<span>${escapeHtml(t(0))}</span></div>` +
    `<div class="tl-pins"><div class="tl-track">${pins}</div></div>` + bands;
}

function pulseShouldRun() {
  const panel = document.getElementById('tab-monitor');
  return Boolean(panel && panel.classList.contains('active') && document.visibilityState === 'visible');
}

function syncPulse() {
  if (pulseShouldRun()) {
    if (pulseTimer) return;
    void pulseTick();
    pulseTimer = setInterval(() => {
      // Вкладку могли увести, пока таймер жил: проверяем на каждом круге, а не
      // только при переключении — иначе фоновая вкладка продолжит опрос.
      if (!pulseShouldRun()) { syncPulse(); return; }
      void pulseTick();
    }, PULSE_INTERVAL_MS);
  } else if (pulseTimer) {
    clearInterval(pulseTimer);
    pulseTimer = null;
    const state = byId('pulseState');
    if (state) state.textContent = 'на паузе';
  }
}
document.addEventListener('visibilitychange', syncPulse);
/* История поднимается сразу: инцидент разбирают после перезагрузки вкладки, и
   пустой график в этот момент — то же самое, что его отсутствие. */
loadPulseHistory();

/* МЕТРИКИ РЕДАКЦИИ.

   Мониторинг до сих пор отвечал на вопрос «жив ли сервер»: деплой, доступность
   страниц, каталог загрузок. На вопрос «что происходит с журналом» не отвечал
   никто, и ритм выпуска приходилось прикидывать по памяти.

   Считается из уже загруженного контента — ни одной сетевой заявки, поэтому
   рисуется сразу при открытии вкладки, а не по кнопке. */

/* Даты в контенте живут в двух видах: publishedAt (ISO, есть у 12 из 17) и
   человеческое date («July 18, 2026», есть у всех). Берём первое, что
   разобралось, иначе метрика молча потеряла бы треть материалов. */
function metricDate(entry) {
  const iso = String(entry && entry.publishedAt || '').trim();
  if (iso) {
    const d = new Date(iso);
    if (!Number.isNaN(d.getTime())) return d;
  }
  const human = String(entry && entry.date || '').trim();
  if (human) {
    const d = new Date(human);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return null;
}

function collectEditorialMetrics(data) {
  if (!data) return null;
  const articles = Array.isArray(data.articles) ? data.articles : [];
  const reviews = Array.isArray(data.reviews) ? data.reviews : [];
  const live = [];
  const drafts = [];
  const stuck = [];

  for (const [section, list] of [['articles', articles], ['reviews', reviews]]) {
    for (const e of list) {
      if (!e) continue;
      if (e.draft) { drafts.push({ section, entry: e }); continue; }
      const reach = describeEntryReach(data, section, e);
      if (reach && reach.blockers.length) stuck.push({ section, entry: e, reach });
      else live.push({ section, entry: e, reach });
    }
  }

  // ── Ритм: сколько выходило по месяцам, последние шесть ──
  const byMonth = new Map();
  const now = new Date();
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    byMonth.set(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, 0);
  }
  const dates = [];
  for (const { entry } of live) {
    const d = metricDate(entry);
    if (!d) continue;
    dates.push(d);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (byMonth.has(key)) byMonth.set(key, byMonth.get(key) + 1);
  }
  dates.sort((a, b) => a - b);
  const last = dates.length ? dates[dates.length - 1] : null;
  const daysSince = last ? Math.floor((now - last) / 86400000) : null;

  /* Средний зазор считается по последним публикациям, а не по всей истории:
     журнал начинался нерегулярно, и старые полугодовые паузы искажали бы
     картину текущего месяца. */
  const recent = dates.slice(-8);
  let avgGap = null;
  if (recent.length > 1) {
    let sum = 0;
    for (let i = 1; i < recent.length; i += 1) sum += (recent[i] - recent[i - 1]) / 86400000;
    avgGap = Math.round(sum / (recent.length - 1));
  }

  // ── Переводы: доля реально переведённого текста, а не ключей словаря ──
  const langs = Object.keys(data.localizedCollections || {});
  const langStats = langs.map((lang) => {
    let gaps = 0;
    let checked = 0;
    for (const { section, entry } of live) {
      const loc = ((data.localizedCollections[lang] || {})[section] || [])
        .find((x) => Number(x && x.id) === Number(entry.id));
      checked += 1;
      if (!loc) { gaps += 1; continue; }
      const st = auditTranslationCompleteness(entry, loc, data, section, lang);
      if (st && st.gaps.length) gaps += 1;
    }
    return { lang, gaps, checked };
  });

  const oldestDraft = drafts
    .map(({ entry }) => metricDate(entry))
    .filter(Boolean)
    .sort((a, b) => a - b)[0] || null;

  return {
    live, drafts, stuck, byMonth, daysSince, avgGap, langStats,
    oldestDraftDays: oldestDraft ? Math.floor((now - oldestDraft) / 86400000) : null,
  };
}

function renderEditorialMetrics() {
  const row = byId('metricsRow');
  if (!row) return;
  const data = parseEditorJsonSafe();
  const m = collectEditorialMetrics(data);
  if (!m) {
    row.innerHTML = '<p class="dash-empty-hint">Загрузите контент с VPS.</p>';
    byId('metricsCadence').innerHTML = '';
    byId('metricsDetail').innerHTML = '';
    return;
  }

  const tile = (value, label, hint) =>
    `<div class="metric-tile"><div class="metric-value">${escapeHtml(String(value))}</div>` +
    `<div class="metric-label">${escapeHtml(label)}</div>` +
    (hint ? `<div class="metric-hint">${escapeHtml(hint)}</div>` : '') + '</div>';

  row.innerHTML = [
    tile(m.live.length, 'на сайте', 'дошло до читателя'),
    tile(m.stuck.length, 'застряло', m.stuck.length ? 'опубликовано, но не видно' : 'всё чисто'),
    tile(m.drafts.length, 'в работе', m.oldestDraftDays != null ? `старейший ${m.oldestDraftDays} дн.` : ''),
    tile(m.daysSince == null ? '—' : m.daysSince, 'дней с выпуска', m.avgGap ? `обычно раз в ${m.avgGap} дн.` : ''),
  ].join('');

  // ── Ритм по месяцам ──
  const months = [...m.byMonth.entries()];
  const peak = Math.max(1, ...months.map(([, n]) => n));
  const names = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  byId('metricsCadence').innerHTML =
    '<div class="metrics-cadence-title">Ритм выпуска, последние 6 месяцев</div>' +
    '<div class="cadence-bars">' + months.map(([key, n]) => {
      const month = names[Number(key.slice(5, 7)) - 1] || key;
      return `<div class="cadence-col" title="${escapeHtml(key)}: ${n}">
        <div class="cadence-bar" style="height:${Math.round((n / peak) * 100)}%"></div>
        <div class="cadence-n">${n}</div>
        <div class="cadence-m">${escapeHtml(month)}</div>
      </div>`;
    }).join('') + '</div>';

  // ── Подробности: что застряло и где переводы ──
  const parts = [];
  if (m.stuck.length) {
    parts.push('<div class="metrics-block"><div class="metrics-block-title">Опубликовано, но читатель не видит</div>' +
      m.stuck.map(({ entry, reach }) =>
        `<div class="metrics-line"><strong>#${escapeHtml(String(entry.id))}</strong> ${escapeHtml(String(entry.title || '').slice(0, 46))}` +
        `<span class="metrics-why">${escapeHtml(reach.blockers.join('; '))}</span></div>`).join('') + '</div>');
  }
  if (m.langStats.length) {
    parts.push('<div class="metrics-block"><div class="metrics-block-title">Переводы живых материалов</div>' +
      m.langStats.map(({ lang, gaps, checked }) => {
        const done = checked - gaps;
        const pct = checked ? Math.round((done / checked) * 100) : 100;
        return `<div class="dash-lang-row"><span class="dash-lang-name">${escapeHtml(lang)}</span>` +
          `<div class="dash-lang-track"><div class="dash-lang-fill" style="width:${pct}%"></div></div>` +
          `<span class="dash-lang-pct">${done}/${checked}</span></div>`;
      }).join('') + '</div>');
  }
  byId('metricsDetail').innerHTML = parts.join('') ||
    '<p class="dash-empty-hint">Всё опубликованное дошло до читателя и переведено.</p>';
}

async function runMonitoringChecks(options = {}) {
  try { renderEditorialMetrics(); } catch (e) { console.warn('[metrics]', e.message); }
  const mode = options.mode === 'full' ? 'full' : 'local';
  const cfg = getConfig();
  const content = parseEditorJsonSafe();

  if (mode === 'full') {
    monitorRunBtn.disabled = true;
    monitorRunBtn.textContent = 'Проверка...';
  }

  try {
    const localResults = [
      runContentQualityChecks(content),
      runMediaQualityChecks(content),
      runLocalizationHealthCheck(content)
    ];

    let remoteResults = [];
    if (mode === 'full') {
      remoteResults = await Promise.all([
        runGitHubAuthCheck(cfg),
        runDeployStatusCheck(cfg),
        runPagesAvailabilityCheck(cfg),
        runUploadDirectoryCheck(cfg)
      ]);
    } else {
      remoteResults = [
        createMonitorResult(
          'info',
          'Внешние проверки',
          'Быстрая локальная проверка завершена. Для полного мониторинга нажмите «Обновить мониторинг».',
          []
        )
      ];
    }

    renderMonitoringResults([...remoteResults, ...localResults]);
  } finally {
    if (mode === 'full') {
      monitorRunBtn.disabled = false;
      monitorRunBtn.textContent = 'Обновить мониторинг';
    }
  }
}

function downloadJson() {
  try {
    const parsed = parseEditorJson();
    const blob = new Blob([JSON.stringify(parsed, null, 2) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'site-content.json';
    link.click();
    URL.revokeObjectURL(url);
    setStatus('success', 'Снимок JSON скачан.');
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  }
}

function isOriginalImageUrl(value) {
  return typeof value === 'string'
    && /(^https?:\/\/|^\/|^\.\/|^\.\.\/).+\.(png|jpe?g|webp|gif|avif)(\?|#|$)/i.test(value);
}

function collectOriginalImageUrls(value, urls) {
  if (isOriginalImageUrl(value)) {
    urls.add(value);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectOriginalImageUrls(item, urls));
    return;
  }
  if (value && typeof value === 'object') {
    Object.values(value).forEach((item) => collectOriginalImageUrls(item, urls));
  }
}

function countArticleOriginals(article) {
  if (!article || typeof article !== 'object') return 0;
  const urls = new Set();
  if (isOriginalImageUrl(article.imageUrl)) urls.add(article.imageUrl);
  collectOriginalImageUrls(article.content || [], urls);
  return urls.size;
}

function pluralImages(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return 'изображение';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'изображения';
  return 'изображений';
}

function updateAdminToolbarContext() {
  const data = readEditorJson();
  if (!data) return;

  const section = visualSectionSelect.value;
  // The primary action must name the thing the editor is creating. A generic
  // “Add” was easy to miss and, worse, made it unclear whether it added a
  // block, a translation, a photo, or an entirely new article.
  const createAction = {
    articles: { label: '+ Создать статью', title: 'Создать новый материал как черновик; переводы запускаются отдельно' },
    reviews: { label: '+ Создать обзор', title: 'Создать новый обзор как черновик; переводы запускаются отдельно' },
    items: { label: '+ Добавить фото', title: 'Создать карточку как черновик; переводы запускаются отдельно' },
    libraryItems: { label: '+ Добавить файл', title: 'Создать запись сразу; перевод запускается при сохранении' }
  }[section] || { label: '+ Создать запись', title: 'Создать новую запись как черновик' };
  if (addEntryBtn) {
    addEntryBtn.textContent = createAction.label;
    addEntryBtn.title = createAction.title;
  }
  const sourceLang = visualLangSelect.value || DEFAULT_LANGUAGE;
  const targetLangs = getTranslationLanguages(data).filter((lang) => lang !== sourceLang);
  if (languageSyncScope) {
    languageSyncScope.textContent = `${sourceLang} → ${targetLangs.length} языков · отдельно`;
    languageSyncScope.title = `Кнопка «Сохранить запись» сохраняет только ${sourceLang}. Для переводов нажмите «Синхронизировать».`;
  }

  if (saveEntryBtnText) {
    saveEntryBtnText.textContent = 'Сохранить запись';
    saveEntryBtn.title = `Сохранить только текущий язык (${sourceLang}) на VPS`;
  }

  const articles = Array.isArray(data.articles) ? data.articles : [];
  const selectedId = Number(visualEntrySelect.value);
  const selectedArticle = articles.find((article) => Number(article.id) === selectedId);
  const selectedEntries = getSectionArray(data, section, DEFAULT_LANGUAGE, false);
  const selectedEntry = selectedEntries.find((entry) => Number(entry.id) === selectedId);
  const selectedState = getPublicationState(data, section, selectedEntry);
  /* Кнопка гасла, как только состояние локально стало «live» — и повторить
     публикацию было нечем. Но «live» в панели и «читатель это видит» — разные
     вещи: запись может быть заготовкой, лежать без карточки на главной или не
     доехать до сервера. Пока под кнопками висит хоть один блокер, повтор
     должен оставаться доступным, иначе единственный выход из расхождения —
     перевести запись в черновик и обратно. */
  const selectedReach = selectedEntry ? describeEntryReach(data, section, selectedEntry) : null;
  const selectedHasBlockers = Boolean(selectedReach && selectedReach.blockers.length);
  if (visualPublishBtn) {
    visualPublishBtn.disabled = !selectedEntry || (selectedState === 'live' && !selectedHasBlockers);
  }
  if (visualDraftBtn) visualDraftBtn.disabled = !selectedEntry || selectedState === 'draft';
  if (visualHideBtn) visualHideBtn.disabled = !selectedEntry || selectedState === 'hidden';
  if (visualPublishBtn) visualPublishBtn.textContent = selectedState === 'hidden' ? 'Показать и опубликовать' : 'Опубликовать';
  renderEntryReach(selectedReach);
  const selectedCount = countArticleOriginals(selectedArticle);
  const totalCount = articles.reduce((sum, article) => sum + countArticleOriginals(article), 0);
  const canDownloadSelected = section === 'articles' && Boolean(selectedArticle) && selectedCount > 0;

  if (downloadOriginalsText) {
    downloadOriginalsText.textContent = canDownloadSelected
      ? `ZIP статьи · ${selectedCount}`
      : 'Выберите статью';
  }
  if (downloadAllOriginalsText) {
    downloadAllOriginalsText.textContent = `Все статьи · ${totalCount}`;
  }
  downloadOriginalsBtn.disabled = !canDownloadSelected;
  downloadAllOriginalsBtn.disabled = totalCount === 0;
  if (mediaExportMeta && mediaExportProgress?.hidden !== false) {
    mediaExportMeta.textContent = canDownloadSelected
      ? `#${selectedId}: ${selectedCount} ${pluralImages(selectedCount)} в исходном качестве`
      : `В архиве: ${articles.length} статей, ${totalCount} ${pluralImages(totalCount)}`;
  }
}

function setMediaExportProgress({ active, percent = null, label = '' }) {
  if (!mediaExportProgress || !mediaExportMeta) return;
  mediaExportProgress.hidden = !active;
  mediaExportProgress.classList.toggle('indeterminate', active && percent === null);
  mediaExportProgress.setAttribute('aria-hidden', active ? 'false' : 'true');
  const bar = mediaExportProgress.querySelector('span');
  if (bar) bar.style.width = percent === null ? '32%' : `${Math.max(0, Math.min(100, percent))}%`;
  if (label) mediaExportMeta.textContent = label;
}

function setLanguageSyncProgress({ active, percent = null, label = '' }) {
  if (!languageSyncProgress) return;
  languageSyncProgress.hidden = !active;
  languageSyncProgress.classList.toggle('indeterminate', active && percent === null);
  languageSyncProgress.setAttribute('aria-hidden', active ? 'false' : 'true');
  const bar = languageSyncProgress.querySelector('span');
  if (bar) bar.style.width = percent === null ? '32%' : `${Math.max(0, Math.min(100, percent))}%`;
  if (label && languageSyncScope) languageSyncScope.textContent = label;
}

async function responseBlobWithProgress(response) {
  const total = Number(response.headers.get('Content-Length')) || 0;
  if (!response.body || !total) return response.blob();

  const reader = response.body.getReader();
  const chunks = [];
  let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.byteLength;
    const percent = Math.round((received / total) * 100);
    setMediaExportProgress({ active: true, percent, label: `Скачивание ZIP: ${percent}%` });
  }
  return new Blob(chunks, { type: response.headers.get('Content-Type') || 'application/zip' });
}

function filenameFromDisposition(header, fallback) {
  const raw = String(header || '');
  const utf = raw.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf && utf[1]) {
    try { return decodeURIComponent(utf[1]); } catch {}
  }
  const plain = raw.match(/filename="([^"]+)"/i) || raw.match(/filename=([^;]+)/i);
  return plain && plain[1] ? plain[1].trim() : fallback;
}

async function downloadArticleOriginals(allArticles = false) {
  try {
    if (!allArticles && visualSectionSelect.value !== 'articles') {
      throw new Error('Оригиналы ZIP доступны для раздела «Статьи». Выберите статью в визуальном редакторе.');
    }
    const pw = getAdminPassword();
    if (!pw) throw new Error('Нет пароля редакции — войдите заново.');

    const selectedId = Number(visualEntrySelect.value);
    if (!allArticles && !selectedId) {
      throw new Error('Выберите статью для выгрузки оригиналов.');
    }

    setBusy(true);
    setStatus('info', allArticles
      ? 'Собираю ZIP со всеми оригинальными изображениями статей...'
      : `Собираю ZIP с оригиналами статьи #${selectedId}...`);
    setMediaExportProgress({
      active: true,
      percent: null,
      label: allArticles ? 'Сервер собирает общий ZIP…' : `Сервер собирает ZIP статьи #${selectedId}…`
    });

    if (IS_DAILY_ADMIN) throw new Error('Выгрузка фото архивом есть только в редакции журнала.');
    const res = await fetch('https://api.eprisjournal.com/content/article-images', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Password': pw },
      body: JSON.stringify(allArticles ? { all: true } : { id: selectedId })
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `VPS вернул статус ${res.status}`);
    }

    const blob = await responseBlobWithProgress(res);
    const count = res.headers.get('X-EPRIS-Image-Count');
    const fileName = filenameFromDisposition(
      res.headers.get('Content-Disposition'),
      allArticles ? 'epris-all-article-originals.zip' : `epris-article-${selectedId}-originals.zip`
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);

    setStatus('success', count
      ? `ZIP с оригиналами готов: ${count} ${pluralImages(Number(count))}.`
      : 'ZIP с оригиналами готов.');
    setMediaExportProgress({ active: true, percent: 100, label: `Готово: ${count || ''} ${count ? pluralImages(Number(count)) : 'файлов'} скачано` });
    showToast('success', 'Оригиналы изображений скачаны в ZIP.');
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  } finally {
    setBusy(false);
    window.setTimeout(() => {
      setMediaExportProgress({ active: false });
      updateAdminToolbarContext();
    }, 1400);
  }
}

/* Что стоит сказать редактору перед публикацией — и стоит ли вообще.
   Возвращает текст предупреждения либо null, если публиковать безопасно. */
function describePublishRisk() {
  const data = parseEditorJsonSafe();
  if (!data) return null;
  const warnings = [];
  const pics = data?.homepage?.picsOfWeek || {};
  const categories = Array.isArray(pics.categories) ? pics.categories : [];
  const picsItems = (data.items || []).filter((item) => item?.picsOfWeek);
  if (categories.length) {
    const emptySlots = categories.filter((category) => !picsItems.some((item) =>
      String(item?.homeCategory || '') === String(category.id) && String(item?.imageUrl || '').trim())).length;
    if (emptySlots) warnings.push(`пустых слотов на главной: ${emptySlots}`);
  }
  const stubs = ['articles', 'reviews', 'items'].reduce((total, section) => total
    + (data[section] || []).filter((entry) => /^(New editorial story|New review|New gallery item)$/.test(String(entry?.title || ''))).length, 0);
  if (stubs) warnings.push(`незаполненных заготовок: ${stubs}`);
  if (!warnings.length) return null;
  return `Перед публикацией стоит знать: ${warnings.join(', ')}. Читатели увидят страницу в этом виде.`;
}

// Publishes the editor content to the VPS. The public site reads it live, so
// changes appear immediately — no GitHub commit, no Actions rebuild.
async function saveToGitHub() {
  /* Диалог спрашиваем только когда есть о чём предупредить.
     Раньше подтверждение висело на каждой публикации, включая ту, где
     редактор только что нажал «Опубликовать» осознанно: лишний клик и лишнее
     окно ради текста, который он уже прочитал десятки раз. Теперь окно
     появляется, если в выпуске остались пустые слоты или есть незаполненные
     заготовки, — то есть когда публикация действительно может навредить. */
  const risky = describePublishRisk();
  if (risky) {
    const confirmed = await showConfirmModal('Опубликовать всё-таки?', risky, 'Опубликовать');
    if (!confirmed) return;
  }
  await publishContentToVps();
}

/* The publish itself, without the confirmation dialog around it.
   Split out so an action that has ALREADY asked the editor — deleting a record,
   for one — can finish the job in the same click instead of leaving the change
   staged locally and announcing success. That gap is why drafts an editor
   deleted months ago were still live. */
/* ОДНА ОТПРАВКА КОНТЕНТА НА VPS. Вынесена, чтобы публикация могла случиться
   ДО автоперевода и, при необходимости, ещё раз после него. */
async function postContentToVps(payload, pw) {
  const res = await fetch(CONTENT_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Admin-Password': pw },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new Error(data.error || ('VPS вернул статус ' + res.status));
  return data;
}

/* СНАЧАЛА СОХРАНИТЬ, ПОТОМ ПЕРЕВОДИТЬ.

   Здесь стояло наоборот: перед POST шёл ensureAllContentLanguages — полный
   обход всех статей, карточек, обзоров и библиотеки с достройкой недостающих
   языков через переводчик. Любой сбой на этом круге (исчерпанные квоты
   OpenRouter/DeepL, обрыв сети, «AI returned invalid JSON») выбрасывал
   исключение ДО единственного запроса, который что-то сохраняет. Внешне это
   выглядело так: редактор расставляет порядок статей, жмёт «Сохранить» — и на
   живом сайте не меняется ничего, потому что на сервер не ушло ничего.
   Проверено на живом контенте: в site-content.json нет даже ключа
   homepage.articleOrder, хотя порядок расставляли не раз.

   Порядок обратный: пароль, POST, и только потом достройка языков. Она может
   не получиться — тогда это предупреждение поверх уже сохранённого контента, а
   не потерянная работа. Созданные переводы уходят вторым POST, так что конечное
   состояние на сервере то же, что и раньше. */
/* silent: публикация как часть другого действия (например, скрытия записи).
   Своих сообщений она тогда не пишет — о результате скажет то действие,
   которое её вызвало, и редактор не получает два уведомления об одном. */
async function publishContentToVps({ note = 'Публикую на VPS...', silent = false } = {}) {
  let parsed = null;
  let pw = '';
  try {
    setBusy(true);
    if (!silent) setStatus('info', note);

    parsed = parseEditorJson();
    saveSettings();

    pw = getAdminPassword();
    if (!pw) throw new Error('Нет пароля редакции — войдите заново.');

    const data = await postContentToVps(parsed, pw);

    currentSha = '';
    setLastSyncedSnapshotFromText(editor.value);
    clearStoredDraft();
    lastSyncedTime = new Date();
    updateLastSyncedBadge();
    if (!silent) setStatus('success', 'Опубликовано на VPS — сайт обновлён мгновенно');
    // Server-side echo of the same "Локализация и главная" check (see
    // runLocalizationHealthCheck) — surfaced here too so a stub that just
    // went live is impossible to miss even by an editor who never opens
    // the Monitoring tab.
    if (Array.isArray(data.localizationWarnings) && data.localizationWarnings.length) {
      showToast?.('error', `После публикации: ${data.localizationWarnings.length} предупреждений по локализации. Смотрите вкладку «Мониторинг».`);
    }
  } catch (error) {
    setStatus('error', getErrorMessage(error));
    /* Возвращаем исход, а не тишину: вызывающий код (например, снятие
       «скрыто» при публикации) обязан отличить сохранённое от несохранённого,
       иначе поверх этой ошибки ляжет его собственное «успешно». */
    return false;
  } finally {
    setBusy(false);
  }

  /* Обход языков идёт ПОСЛЕ сохранения и НЕ задерживает его: на десятке статей
     с семью языками он занимает минуты, а при исчерпанных квотах ещё и падает.
     Раньше редактор ждал всё это до записи, а при сбое не получал ничего. */
  syncLanguagesAfterPublish(parsed, pw);
  return true;
}

/* Достройка недостающих переводов после уже состоявшейся публикации.
   Намеренно не await-ится: её сбой — это предупреждение, а не потеря правки,
   и панель не должна стоять занятой, пока переводчик перебирает записи. */
async function syncLanguagesAfterPublish(parsed, pw) {
  try {
    const syncSummary = await ensureAllContentLanguages(parsed, visualLangSelect.value || DEFAULT_LANGUAGE);
    const total = (syncSummary.created || 0) + (syncSummary.interfaceUpdated || 0);
    if (!total) {
      setStatus('success', 'Опубликовано на VPS — сайт обновлён мгновенно');
      return;
    }
    setEditorData(parsed);
    setStatus('info', `Достроено переводов: ${total}. Досохраняю...`);
    await postContentToVps(parsed, pw);
    setLastSyncedSnapshotFromText(editor.value);
    lastSyncedTime = new Date();
    updateLastSyncedBadge();
    /* Тексты секций считаются отдельно от записей: редактор должен видеть, что
       автоматически перевелось не только содержимое, но и подписи разделов. */
    const parts = [];
    if (syncSummary.created) parts.push(`записей: ${syncSummary.created}`);
    if (syncSummary.interfaceUpdated) parts.push(`текстов секций: ${syncSummary.interfaceUpdated}`);
    setStatus('success', `Опубликовано на VPS. Достроено переводов — ${parts.join(', ')}.`);
  } catch (error) {
    setStatus('success', 'Опубликовано на VPS. Автоперевод не отработал.');
    showToast?.('error', `Контент сохранён, но автоперевод не отработал: ${getErrorMessage(error)}. Переводы можно достроить на вкладке «Переводы».`);
  }
}

let statusCompactTimer = 0;
function setStatus(type, message, options = {}) {
  window.clearTimeout(statusCompactTimer);
  statusEl.className = 'status';

  if (type === 'error') {
    statusEl.classList.add('error');
  }

  if (type === 'success') {
    statusEl.classList.add('success');
  }

  if (type === 'info') {
    statusEl.classList.add('info');
  }

  statusEl.textContent = message;
  statusEl.title = message;
  statusEl.setAttribute('role', 'status');
  statusEl.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');

  if (type === 'success' && options.sticky !== true) {
    statusCompactTimer = window.setTimeout(() => {
      statusEl.textContent = 'Синхронизировано';
      statusEl.title = message;
    }, 7000);
  }

  if ((type === 'error' || type === 'success') && !suppressLoginToasts) {
    showToast(type, message);
  }
}

// ===== TOAST NOTIFICATIONS =====
function showToast(type, text, duration = 4000) {
  if (type !== 'error' && type !== 'warn') return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icons = { success: '\u2713', error: '\u2717', info: '\u2139' };
  toast.innerHTML = `<span class="toast-icon">${icons[type] || icons.info}</span><span class="toast-body">${escapeHtml(text)}</span><button class="toast-close" type="button">\u00D7</button><div class="toast-progress" style="animation-duration:${duration}ms"></div>`;
  toastContainerEl.appendChild(toast);
  const close = toast.querySelector('.toast-close');
  const dismiss = () => { toast.classList.add('removing'); setTimeout(() => toast.remove(), 260); };
  close.addEventListener('click', dismiss);
  setTimeout(dismiss, duration);
}

// Like showToast(), but with a clickable action button (e.g. "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C" after
// a delete). Additive \u2014 no existing showToast(type, text) call site changes.
function showToastWithAction(type, text, actionLabel, onAction, duration = 8000) {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icons = { success: '\u2713', error: '\u2717', info: '\u2139' };
  toast.innerHTML = `<span class="toast-icon">${icons[type] || icons.info}</span><span class="toast-body">${escapeHtml(text)}</span><button class="toast-action" type="button">${escapeHtml(actionLabel)}</button><button class="toast-close" type="button">\u00D7</button><div class="toast-progress" style="animation-duration:${duration}ms"></div>`;
  toastContainerEl.appendChild(toast);
  const dismiss = () => { toast.classList.add('removing'); setTimeout(() => toast.remove(), 260); };
  toast.querySelector('.toast-close').addEventListener('click', dismiss);
  toast.querySelector('.toast-action').addEventListener('click', () => { onAction(); dismiss(); });
  setTimeout(dismiss, duration);
}

// ===== LAST SYNCED BADGE =====
function updateLastSyncedBadge() {
  if (!lastSyncedTime) { lastSyncedEl.textContent = ''; return; }
  const dirty = isEditorDirty();
  const ago = formatTimeAgo(lastSyncedTime);
  lastSyncedEl.innerHTML = `<span class="last-synced-dot ${dirty ? 'dirty' : 'synced'}"></span>${ago}`;
}

function formatTimeAgo(date) {
  const s = Math.floor((Date.now() - date.getTime()) / 1000);
  if (s < 10) return '\u0442\u043e\u043b\u044c\u043a\u043e \u0447\u0442\u043e';
  if (s < 60) return `${s}\u0441 \u043d\u0430\u0437\u0430\u0434`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}\u043c \u043d\u0430\u0437\u0430\u0434`;
  const h = Math.floor(m / 60);
  return `${h}\u0447 \u043d\u0430\u0437\u0430\u0434`;
}

setInterval(updateLastSyncedBadge, 15000);

// ===== SAVE CONFIRMATION MODAL =====
function showConfirmModal(title, bodyHtml, confirmLabel = '\u0414\u0430') {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `<div class="modal-card"><h3 class="modal-title">${escapeHtml(title)}</h3><div class="modal-body">${bodyHtml}</div><div class="modal-actions"><button class="btn" type="button" data-action="cancel">\u041e\u0442\u043c\u0435\u043d\u0430</button><button class="btn btn-primary" type="button" data-action="confirm">${escapeHtml(confirmLabel)}</button></div></div>`;
    document.body.appendChild(overlay);
    const close = (result) => { overlay.classList.add('removing'); setTimeout(() => overlay.remove(), 200); resolve(result); };
    overlay.querySelector('[data-action="cancel"]').addEventListener('click', () => close(false));
    overlay.querySelector('[data-action="confirm"]').addEventListener('click', () => close(true));
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(false); });
  });
}

// ===== TEXT PROMPT MODAL =====
/* Замена window.prompt(): та же форма (заголовок + одно поле + Отмена/OK),
   но в стиле панели, а не системным диалогом с чужими шрифтом и кнопками.
   Третий параметр — пояснение НАД полем, не placeholder: тот пропадает,
   как только в поле уже есть значение (а тут обычно есть — правят
   существующую подпись, а не пишут с нуля), и длинное объяснение было бы
   не видно ровно тогда, когда нужнее всего.
   Не годится для мест, где prompt() держит фокус/выделение в contenteditable
   между показом и ответом (execCommand('createLink', …) и подобные) — эта
   модалка асинхронная и фокус в поле ввода собьёт выделение раньше, чем
   диалог закроется. Для тех мест prompt() остаётся синхронным намеренно. */
function showPromptModal(title, defaultValue = '', description = '') {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    const descHtml = description ? `<p>${escapeHtml(description)}</p>` : '';
    overlay.innerHTML = `<div class="modal-card"><h3 class="modal-title">${escapeHtml(title)}</h3><div class="modal-body">${descHtml}<input type="text" class="modal-input" value="${escapeHtml(defaultValue)}"></div><div class="modal-actions"><button class="btn" type="button" data-action="cancel">Отмена</button><button class="btn btn-primary" type="button" data-action="confirm">OK</button></div></div>`;
    document.body.appendChild(overlay);
    const input = overlay.querySelector('.modal-input');
    const close = (result) => { overlay.classList.add('removing'); setTimeout(() => overlay.remove(), 200); resolve(result); };
    overlay.querySelector('[data-action="cancel"]').addEventListener('click', () => close(null));
    overlay.querySelector('[data-action="confirm"]').addEventListener('click', () => close(input.value));
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(null); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); close(input.value); }
      if (e.key === 'Escape') { e.preventDefault(); close(null); }
    });
    // Фокус сразу и выделенное значение — как у prompt(), правку начинают с чистого листа.
    requestAnimationFrame(() => { input.focus(); input.select(); });
  });
}

// ===== KEYBOARD SHORTCUTS PANEL =====
function showShortcutsPanel() {
  const existing = document.querySelector('.shortcuts-panel');
  if (existing) { existing.classList.add('removing'); setTimeout(() => existing.remove(), 200); return; }
  const shortcuts = [
    { keys: ['Ctrl', 'S'], desc: 'Сохранить на VPS' },
    { keys: ['Ctrl', 'Shift', 'L'], desc: 'Загрузить свежий контент' },
    { keys: ['Ctrl', 'Shift', 'F'], desc: '\u0424\u043e\u0440\u043c\u0430\u0442\u0438\u0440\u043e\u0432\u0430\u0442\u044c JSON' },
    { keys: ['?'], desc: '\u041f\u043e\u043a\u0430\u0437\u0430\u0442\u044c/\u0441\u043a\u0440\u044b\u0442\u044c \u044d\u0442\u0443 \u043f\u0430\u043d\u0435\u043b\u044c' }
  ];
  const rows = shortcuts.map(s => `<div class="shortcut-row"><span class="shortcut-desc">${escapeHtml(s.desc)}</span><span class="shortcut-keys">${s.keys.map(k => `<span class="shortcut-key">${k}</span>`).join('')}</span></div>`).join('');
  const panel = document.createElement('div');
  panel.className = 'shortcuts-panel';
  panel.innerHTML = `<div class="shortcuts-card"><div class="shortcuts-title">\u0413\u043e\u0440\u044f\u0447\u0438\u0435 \u043a\u043b\u0430\u0432\u0438\u0448\u0438<button class="shortcuts-close" type="button">\u00D7</button></div><div class="shortcuts-grid">${rows}</div></div>`;
  document.body.appendChild(panel);
  const close = () => { panel.classList.add('removing'); setTimeout(() => panel.remove(), 200); };
  panel.querySelector('.shortcuts-close').addEventListener('click', close);
  panel.addEventListener('click', (e) => { if (e.target === panel) close(); });
}

function getErrorMessage(error) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return String(error);
}


/* ═══ АВТОСОХРАНЕНИЕ ═══════════════════════════════════════════════════════

   У Марии пропали карточки, потому что работа жила в одном месте — в черновике
   браузера — и одно нажатие его стёрло. Корзина черновиков закрыла тот случай,
   но остаётся весь класс потерь, где нажимать ничего не надо: закрытая вкладка,
   очищенный кэш, разряженный ноутбук, «сохраню потом».

   Автосохранение делает две разные вещи, и их важно не путать.

   ПЕРВОЕ работает всегда: раз в две минуты редактор кладёт снимок работы в
   историю браузера — десять последних версий, с отметкой времени. Это ничего
   не публикует и не может ничего испортить.

   ВТОРОЕ — отправка на VPS — выключено по умолчанию и включается галочкой.
   Причина проста: сохранение на сервер в этой админке означает публикацию,
   сайт обновляется мгновенно. Автоматически публиковать недописанное нельзя
   без ведома редактора, поэтому галочка честно называется «сразу на сайт». */
const AUTOSAVE_HISTORY_KEY = 'epris-admin-autosave-history-v1';
const AUTOSAVE_PREF_KEY = 'epris-admin-autosave-to-vps';
let autosaveTimer = 0;
let autosaveInFlight = false;
let autosaveLifecycleBound = false;

/* История снимков живёт в IndexedDB и держится в памяти для синхронного
   доступа из интерфейса. Раньше она делила пять мегабайт localStorage с самим
   черновиком: чтобы влезть, код выбрасывал снимки один за другим, и в итоге
   от «истории» оставалась одна запись. */
let autosaveHistoryCache = null;

function autosaveHistory() {
  if (autosaveHistoryCache) return autosaveHistoryCache;
  try {
    autosaveHistoryCache = JSON.parse(localStorage.getItem(AUTOSAVE_HISTORY_KEY) || '[]');
  } catch { autosaveHistoryCache = []; }
  return autosaveHistoryCache;
}

async function loadAutosaveHistory() {
  const stored = await idbGet(AUTOSAVE_HISTORY_KEY);
  const text = await unpackValue(stored);
  if (text) {
    try { autosaveHistoryCache = JSON.parse(text); } catch { /* повреждено — начнём заново */ }
  }
  return autosaveHistory();
}

function pushAutosaveSnapshot() {
  try {
    const text = editor.value.trim();
    if (!text) return null;
    const history = autosaveHistory();
    if (history[0]?.draft === text) return null;   // ничего не изменилось
    history.unshift({ at: new Date().toISOString(), draft: text });
    /* История режется по количеству И по объёму: контент весит около двух
       мегабайт, десять копий переполнили бы хранилище браузера, и тогда мы
       потеряли бы даже обычный черновик. */
    const trimmed = history.slice(0, autosaveHistoryLimit());
    autosaveHistoryCache = trimmed;
    /* Пишем целиком: в IndexedDB десять снимков помещаются свободно, поэтому
       выбрасывать половину истории ради места больше не нужно. */
    packText(JSON.stringify(trimmed))
      .then((packed) => idbPut(AUTOSAVE_HISTORY_KEY, packed))
      .then((stored) => { if (stored) { try { localStorage.removeItem(AUTOSAVE_HISTORY_KEY); } catch { /* уже нет */ } } })
      .catch(() => { /* история не критична */ });
    return trimmed[0];
  } catch { return null; }
}

function setAutosaveNote(text, kind = 'muted') {
  const el = document.getElementById('autosave-status');
  if (!el) return;
  el.textContent = text;
  el.dataset.kind = kind;
}

function autosaveToVpsEnabled() {
  return localStorage.getItem(AUTOSAVE_PREF_KEY) === '1';
}

function setAutosavePublishPreference(enabled, { announce = true } = {}) {
  try { localStorage.setItem(AUTOSAVE_PREF_KEY, enabled ? '1' : '0'); } catch { /* private storage */ }
  const sidebarToggle = document.getElementById('autosaveVpsToggle');
  if (sidebarToggle) sidebarToggle.checked = enabled;
  settingsAutosaveToVpsInput.checked = enabled;
  if (announce) setAutosaveNote(autosaveLocalNote());
}

async function runAutosave() {
  if (autosaveInFlight) return;
  if (!editor || !editor.value.trim()) return;
  if (!isEditorDirty()) return;

  const snapshot = pushAutosaveSnapshot();
  const stamp = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  if (snapshot) setAutosaveNote(`Черновик сохранён в браузере · ${stamp}`);

  if (!autosaveToVpsEnabled()) return;
  const pw = getAdminPassword();
  if (!pw) { setAutosaveNote('Нет пароля редакции', 'warn'); return; }

  let parsed;
  // Незакрытая скобка в JSON — обычное состояние на середине правки. Молча
  // пропускаем такой круг: сообщать об ошибке каждые две минуты бессмысленно.
  try { parsed = parseEditorJson(); } catch { return; }

  autosaveInFlight = true;
  try {
    await postContentToVps(parsed, pw);
    setLastSyncedSnapshotFromText(editor.value);
    lastSyncedTime = new Date();
    updateLastSyncedBadge();
    setAutosaveNote(`Сохранено на сайте · ${stamp}`, 'ok');
  } catch (error) {
    // Автосохранение не имеет права перебивать ручную работу тревогой на весь
    // экран: пишем в строку статуса и пробуем на следующем круге.
    setAutosaveNote(`Не сохранилось: ${getErrorMessage(error)}`, 'warn');
  } finally {
    autosaveInFlight = false;
  }
}

function startAutosave() {
  clearInterval(autosaveTimer);
  autosaveTimer = setInterval(runAutosave, autosaveIntervalMinutes() * 60 * 1000);
  if (autosaveLifecycleBound) return;
  autosaveLifecycleBound = true;
  /* Снимок при уходе со страницы — самый ценный из всех: именно на закрытии
     вкладки теряется работа, которую «сохраню потом». */
  window.addEventListener('beforeunload', () => { try { pushAutosaveSnapshot(); } catch {} });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { try { pushAutosaveSnapshot(); } catch {} }
  });
}

function restoreAutosaveSnapshot(index = 0) {
  const entry = autosaveHistory()[index];
  if (!entry) { showToast('error', 'Автоснимков пока нет.'); return false; }
  try {
    stashDraftBeforeReplace('возврат автоснимка');
    setEditorData(JSON.parse(entry.draft), { markSynced: false, clearDraft: false });
    showToast('success', `Восстановлен автоснимок от ${new Date(entry.at).toLocaleString('ru-RU')}.`);
    return true;
  } catch (error) {
    showToast('error', `Автоснимок повреждён: ${error.message}`);
    return false;
  }
}
window.autosaveHistory = autosaveHistory;
window.restoreAutosaveSnapshot = restoreAutosaveSnapshot;
// Наружу — чтобы автоснимок можно было снять вручную и проверить работу.
window.pushAutosaveSnapshot = pushAutosaveSnapshot;
window.runAutosave = runAutosave;

/* Список автоснимков — простым диалогом выбора: отдельный экран ради десяти
   строк со временем не окупается, а выбрать нужный момент надо. */
function openAutosaveHistory() {
  const history = autosaveHistory();
  if (!history.length) { showToast('info', 'Автоснимков пока нет — первый появится через две минуты работы.'); return; }
  const lines = history.map((entry, index) => `${index + 1}. ${new Date(entry.at).toLocaleString('ru-RU')}`).join('\n');
  const answer = window.prompt(`Автоснимки редактора:\n${lines}\n\nНомер снимка для восстановления (текущее состояние уйдёт в корзину черновиков):`, '1');
  if (!answer) return;
  const index = Number(answer) - 1;
  if (!Number.isInteger(index) || index < 0 || index >= history.length) { showToast('error', 'Нет снимка с таким номером.'); return; }
  restoreAutosaveSnapshot(index);
}

function refreshAutosaveHistoryButton() {
  const button = document.getElementById('autosaveHistoryBtn');
  if (!button) return;
  const history = autosaveHistory();
  button.hidden = !history.length;
  if (history.length) button.title = `Последний снимок: ${new Date(history[0].at).toLocaleString('ru-RU')} · всего ${history.length}`;
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('autosaveHistoryBtn')?.addEventListener('click', openAutosaveHistory);
  refreshAutosaveHistoryButton();
  const toggle = document.getElementById('autosaveVpsToggle');
  if (toggle) {
    toggle.checked = autosaveToVpsEnabled();
    toggle.addEventListener('change', () => {
      setAutosavePublishPreference(toggle.checked);
      saveSettings();
    });
  }
  setAutosavePublishPreference(autosaveToVpsEnabled(), { announce: false });
  setAutosaveNote(autosaveLocalNote());
  startAutosave();
});

/* КОРЗИНА ЧЕРНОВИКА.

   Кнопка «Загрузить свежую версию VPS» стирала локальный черновик начисто:
   редактор делал карточки галереи, видел «на VPS более свежая версия»,
   нажимал — и работа исчезала без следа и без возврата. Ровно это и
   случилось у Марии.

   Теперь перед любой заменой черновик кладётся в корзину: последние пять
   снимков с отметкой времени. Из них можно вернуть работу, пока браузер не
   очистили. Это не отменяет главного правила — сохранять на VPS, — но
   перестаёт наказывать за одно нажатие. */
const DRAFT_TRASH_KEY = 'epris-admin-draft-trash-v1';
const DRAFT_TRASH_LIMIT = 5;

function stashDraftBeforeReplace(reason) {
  try {
    const draft = localStorage.getItem(DRAFT_KEY);
    if (!draft) return;
    // Одинаковый снимок дважды подряд не нужен: чаще всего это повторное
    // нажатие той же кнопки.
    const trash = JSON.parse(localStorage.getItem(DRAFT_TRASH_KEY) || '[]');
    if (trash[0]?.draft === draft) return;
    trash.unshift({ at: new Date().toISOString(), reason: String(reason || ''), draft });
    localStorage.setItem(DRAFT_TRASH_KEY, JSON.stringify(trash.slice(0, DRAFT_TRASH_LIMIT)));
  } catch { /* приватный режим или нет места — не мешаем работе */ }
}

function listDraftTrash() {
  try { return JSON.parse(localStorage.getItem(DRAFT_TRASH_KEY) || '[]'); } catch { return []; }
}

function restoreDraftFromTrash(index = 0) {
  const entry = listDraftTrash()[index];
  if (!entry) { showToast('error', 'Резервных черновиков нет.'); return false; }
  try {
    const data = JSON.parse(entry.draft);
    // Возврат сам по себе тоже замена: текущее состояние уходит в корзину.
    setEditorData(data, { markSynced: false, clearDraft: false });
    showToast('success', `Черновик от ${new Date(entry.at).toLocaleString('ru-RU')} восстановлен. Проверьте и сохраните на VPS.`);
    return true;
  } catch (error) {
    showToast('error', `Не удалось разобрать резервный черновик: ${error.message}`);
    return false;
  }
}
window.restoreDraftFromTrash = restoreDraftFromTrash;
window.listDraftTrash = listDraftTrash;

/* Кнопка возврата видна только когда есть что возвращать, и говорит, за какое
   время черновик: «вернуть» вслепую страшнее, чем не возвращать. */
function refreshDraftTrashButton() {
  const button = document.getElementById('draftTrashBtn');
  if (!button) return;
  const trash = listDraftTrash();
  button.hidden = !trash.length;
  if (trash.length) {
    const when = new Date(trash[0].at);
    button.title = `Черновик от ${when.toLocaleString('ru-RU')} · ${trash[0].reason || 'замена черновика'}`;
  }
}
window.refreshDraftTrashButton = refreshDraftTrashButton;

document.addEventListener('DOMContentLoaded', () => {
  refreshDraftTrashButton();
  document.getElementById('draftTrashBtn')?.addEventListener('click', () => {
    const trash = listDraftTrash();
    if (!trash.length) return;
    const when = new Date(trash[0].at).toLocaleString('ru-RU');
    if (!window.confirm(`Вернуть черновик от ${when}?\n\nТекущее содержимое редактора тоже уйдёт в корзину черновиков.`)) return;
    stashDraftBeforeReplace('возврат черновика из корзины');
    restoreDraftFromTrash(0);
    refreshDraftTrashButton();
  });
});

function setEditorData(data, options = {}) {
  const { markSynced = false, clearDraft = false } = options;
  if (clearDraft) {
    stashDraftBeforeReplace(options.reason || 'замена черновика версией VPS');
    setTimeout(() => { try { refreshDraftTrashButton(); } catch {} }, 0);
  }
  editor.value = JSON.stringify(data, null, 2);
  updateStats(data);
  refreshVisualEditor();
  updateEditorState();
  setTimeout(() => { try { renderDashboard(); } catch {} }, 100);
  if (markSynced) {
    setLastSyncedSnapshotFromText(editor.value);
  }
  if (clearDraft) {
    clearStoredDraft();
  } else {
    saveDraft();
  }
  saveSettings();
  queueMonitoringChecks(120);
  // Auto-update polls when data changes (only if that tab is on screen:
  // opening it renders anyway)
  if (typeof renderPollResultsIfOpen === 'function') {
    try { renderPollResultsIfOpen(); } catch {}
  }
  try { window._renderVisibility?.(); } catch {}
  try { window._renderHomepageTab?.(); } catch {}
  // Метрики считаются из контента, поэтому пересчитываются вместе с ним, а не
  // ждут кнопки «Обновить»: иначе вкладка показывала бы позавчерашние цифры.
  try { renderEditorialMetrics(); } catch {}
  // Re-seed Issue Builder from freshly loaded content
  if (typeof renderIssuesTab === 'function' && document.getElementById('issueArticlesList')) {
    _issues = null; // force resync of issue archive from reloaded content
    /* Список выпуска — это сотня обложек статей (одна на 3,8 МБ). Строить его,
       пока вкладка закрыта, значит качать их все при каждом открытии панели;
       вкладка и так перерисовывается, когда её открывают. */
    if (document.getElementById('tab-issues')?.classList.contains('active')) {
      try { renderIssuesTab(); } catch {}
    }
  }
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function getVisualData() {
  const parsed = parseEditorJsonSafe();
  if (!parsed) {
    setVisualNotice('JSON сейчас некорректный. Исправьте его, чтобы открыть визуальный редактор.', 'error');
    visualFormEl.innerHTML = '';
    visualEntrySelect.innerHTML = '';
    renderCreatorQuality(null);
    renderContentCommand(null);
    return null;
  }

  return parsed;
}

function getLanguageOptions(data) {
  const set = new Set([DEFAULT_LANGUAGE]);
  if (IS_DAILY_ADMIN) return [DEFAULT_LANGUAGE];   // Daily is English only

  if (data.translations && typeof data.translations === 'object') {
    for (const lang of Object.keys(data.translations)) {
      set.add(lang);
    }
  }

  if (data.localizedCollections && typeof data.localizedCollections === 'object') {
    for (const lang of Object.keys(data.localizedCollections)) {
      set.add(lang);
    }
  }

  return [DEFAULT_LANGUAGE, ...Array.from(set).filter((lang) => lang !== DEFAULT_LANGUAGE)];
}

function ensureArray(root, key) {
  if (!Array.isArray(root[key])) {
    root[key] = [];
  }
  return root[key];
}

function getSectionArray(data, section, lang, createLocalized) {
  if (lang === DEFAULT_LANGUAGE) {
    return ensureArray(data, section);
  }

  if (!data.localizedCollections || typeof data.localizedCollections !== 'object' || Array.isArray(data.localizedCollections)) {
    if (!createLocalized) {
      return Array.isArray(data[section]) ? data[section] : [];
    }
    data.localizedCollections = {};
  }

  if (!data.localizedCollections[lang]) {
    if (!createLocalized) {
      return Array.isArray(data[section]) ? data[section] : [];
    }
    data.localizedCollections[lang] = {};
  }

  const bucket = data.localizedCollections[lang];

  if (!Array.isArray(bucket[section])) {
    if (!createLocalized) {
      return Array.isArray(data[section]) ? data[section] : [];
    }
    bucket[section] = deepClone(Array.isArray(data[section]) ? data[section] : []);
  }

  return bucket[section];
}

function getSectionLabel(section) {
  return SECTION_CONFIG[section]?.label || section;
}

function getEntryTitle(section, entry) {
  if (!entry || typeof entry !== 'object') {
    return 'Без названия';
  }

  const titleField = SECTION_CONFIG[section]?.titleField;
  if (titleField && entry[titleField]) {
    return entry[titleField];
  }

  return `ID ${entry.id || '-'}`;
}

// One status vocabulary for the editor, visibility registry and public site.
// A manual visibility switch is intentionally separate from `draft`: editors
// can hide a live article without losing its publication state, then restore
// it with one click. Scheduled entries stay hidden until their timestamp.
function getPublicationState(data, section, entry) {
  if (!entry || typeof entry !== 'object') return 'draft';
  if (entry.draft) return 'draft';
  const publishAt = entry.publishAt ? Date.parse(entry.publishAt) : NaN;
  if (Number.isFinite(publishAt) && publishAt > Date.now()) return 'scheduled';
  if (data?.visibility?.entities?.[section]?.[String(entry.id)] === false) return 'hidden';
  return 'live';
}

/* ПРОВЕРКА ПОСЛЕ ПУБЛИКАЦИИ: ЧИТАЕМ С СЕРВЕРА, А НЕ ВЕРИМ ОТВЕТУ.

   Панель считала действие успешным, если запрос вернул ok. Ровно этого было
   мало: PATCH записи честно сохранял draft:false и отвечал ok, а карта
   видимости оставалась прежней и держала статью скрытой — панель писала
   «опубликовано», ссылка предпросмотра показывала готовый материал, читатель
   не видел ничего. Отправлено и опубликовано — разные события, и слово
   «успешно» должно означать второе.

   Читаем языковой срез (~109 КБ вместо ~700 КБ полного документа): базовая
   запись и карта видимости есть в любом срезе, а больше для проверки ничего
   не нужно. */
async function verifyEntryIsLive(section, id) {
  try {
    const res = await fetch(`${CONTENT_API}?lang=${DEFAULT_LANGUAGE}`, { cache: 'no-store' });
    if (!res.ok) return { ok: false, reason: `сервер ответил ${res.status}` };
    const data = await res.json();
    const entry = (Array.isArray(data?.[section]) ? data[section] : [])
      .find((e) => Number(e && e.id) === Number(id));
    if (!entry) return { ok: false, reason: 'записи нет в опубликованном контенте' };
    if (entry.draft) return { ok: false, reason: 'на сервере она всё ещё черновик' };
    if (data?.visibility?.entities?.[section]?.[String(id)] === false) {
      return { ok: false, reason: 'на сервере она скрыта в карте видимости' };
    }
    if (isAuditPlaceholderEntity(entry)) {
      return { ok: false, reason: 'сайт прячет её как текст-заготовку' };
    }
    const publishAt = entry.publishAt ? Date.parse(entry.publishAt) : NaN;
    if (Number.isFinite(publishAt) && publishAt > Date.now()) {
      return { ok: false, reason: 'дата выхода ещё не наступила' };
    }
    return { ok: true };
  } catch (e) {
    /* Сеть отвалилась уже после сохранения — это не провал публикации, но и
       подтвердить её мы не можем. Так и скажем, вместо бодрого «успешно». */
    return { ok: null, reason: getErrorMessage(e) };
  }
}

/* ЧТО МЕШАЕТ ЧИТАТЕЛЮ УВИДЕТЬ ЭТУ ЗАПИСЬ.

   getPublicationState знает только три вещи: draft, отложенную дату и карту
   видимости. Сайт же прячет запись ещё двумя способами, и оба выглядят как
   «опубликовано» в панели: текст-заготовка отсекается в getContentForLanguage
   до всякой проверки черновиков, а статья без карточки в Галерее просто не
   попадает на главную, хотя по прямой ссылке открывается.

   Именно из этого разрыва вырос вопрос «опубликовал, а статьи нет»: панель
   показывала зелёное «Опубликовано», ссылка предпросмотра показывала готовый
   материал (она обходит все фильтры), а читатель не видел ничего. Плюс сюда же
   попадает полнота перевода — до сих пор её было видно только во вкладке
   мониторинга, то есть не там, где редактор работает. */
function describeEntryReach(data, section, entry) {
  if (!data || !entry) return null;
  const blockers = [];
  const notes = [];

  if (entry.draft) {
    blockers.push('черновик — читателям не видна');
  }
  const publishAt = entry.publishAt ? Date.parse(entry.publishAt) : NaN;
  if (Number.isFinite(publishAt) && publishAt > Date.now()) {
    blockers.push(`выйдет ${new Date(publishAt).toLocaleString('ru-RU', { dateStyle: 'medium', timeStyle: 'short' })}`);
  }
  if (data?.visibility?.entities?.[section]?.[String(entry.id)] === false) {
    blockers.push('скрыта в карте видимости');
  }
  if (isAuditPlaceholderEntity(entry)) {
    blockers.push('текст-заготовка — сайт прячет такие записи даже опубликованными');
  }
  /* Материал со стола «Музыка» уходит на music.eprisjournal.com и в общий
     список журнала не попадает: сайт делит статьи на музыкальные и все
     остальные (generalArticles в src/data.ts). Панель об этом молчала, и
     редактор, нажав «Опубликовать», шёл смотреть eprisjournal.com/articles,
     не находил материал и считал, что публикация не сработала. */
  if (entry.desk === 'music' && !entry.draft) {
    notes.push('раздел «Музыка»: материал на music.eprisjournal.com, в общем списке журнала его нет');
  }
  if (IS_DAILY_ADMIN && !entry.draft) {
    notes.push('Daily: материал на daily.eprisjournal.com');
  }

  if (section === 'articles' && !entry.draft && entry.desk !== 'music') {
    const items = Array.isArray(data.items) ? data.items : [];
    const linked = items.some((it) => it && Number(it.articleId) === Number(entry.id));
    const byTitle = items.some((it) => {
      const a = String(it && it.title || '').trim().toLowerCase();
      const b = String(entry.title || '').trim().toLowerCase();
      return a && b && (a === b || a.split(':')[0].trim() === b.split(':')[0].trim());
    });
    if (!linked && !byTitle) notes.push('не на главной: нет карточки в Галерее');
  }

  /* Перевод: только те языки, где реально не хватает текста. Имена собственные
     и медиа-блоки эвристика уже отсеяла, иначе строка была бы бесполезно
     длинной на каждой записи.

     У черновика переводов нет по определению — он ещё не проходил достройку
     языков. Шесть «нет» под каждым черновиком не сообщают ничего нового и
     ровно так приучают не смотреть на эту строку вообще. */
  if (!entry.draft && !TRANSLATIONS_OFF) {
    const gaps = [];
    for (const [lang, bucket] of Object.entries(data.localizedCollections || {})) {
      const loc = (bucket?.[section] || []).find((e) => Number(e && e.id) === Number(entry.id));
      if (!loc) { gaps.push(`${lang} нет`); continue; }
      const stats = auditTranslationCompleteness(entry, loc, data, section, lang);
      if (stats && stats.gaps.length) gaps.push(`${lang} ${stats.percent}%`);
    }
    if (gaps.length) notes.push(`перевод: ${gaps.join(', ')}`);
  }

  if (!blockers.length && !notes.length) return null;
  return { blockers, notes };
}

// reach уже посчитан вызывающим (им же управляется доступность «Опубликовать»),
// поэтому второй проход по всем языкам здесь не нужен.
function renderEntryReach(reach) {
  const host = byId('visualEntryReach');
  if (!host) return;
  if (!reach) { host.hidden = true; host.innerHTML = ''; return; }
  host.hidden = false;
  const chip = (text, kind) => `<span class="reach-chip is-${kind}">${escapeHtml(text)}</span>`;
  host.innerHTML = [
    ...reach.blockers.map((b) => chip(b, 'blocker')),
    ...reach.notes.map((n) => chip(n, 'note')),
  ].join('');
}

function publicationStateLabel(state) {
  return {
    live: 'Опубликовано',
    draft: 'Черновик',
    scheduled: 'Отложено',
    hidden: 'Скрыто'
  }[state] || 'Черновик';
}

function publicationStateIcon(state) {
  return { live: '●', draft: '✎', scheduled: '◷', hidden: '⊘' }[state] || '✎';
}

function publicationTimestamp(entry) {
  const values = [entry?.updatedAt, entry?.publishAt, entry?.date];
  for (const value of values) {
    const stamp = value ? Date.parse(value) : NaN;
    if (Number.isFinite(stamp)) return stamp;
  }
  return 0;
}

/* ── Состояние переводов записи ──────────────────────────────────────────
   Переводы живут отдельными копиями и не обновляются при сохранении базовой
   версии — это осознанное разделение, иначе каждое сохранение превращалось бы
   в шестиязычную сетевую задачу. Плата за него: расхождение никак не было
   видно. Статья 23 месяц стояла на шести языках заготовкой «Добавьте сюда
   строку, которую стоит запомнить», пока английская версия была полноценным
   интервью. Теперь состояние показано, а обновление — в одно нажатие. */
const ENTRY_AUTOTRANSLATE_KEY = 'epris_admin_autotranslate';

function entryAutoTranslateEnabled() {
  try { return localStorage.getItem(ENTRY_AUTOTRANSLATE_KEY) === '1'; } catch { return false; }
}

function entryTranslationStates(data, section, entryId) {
  const base = (getSectionArray(data, section, DEFAULT_LANGUAGE, false) || [])
    .find((item) => Number(item.id) === Number(entryId));
  if (!base) return [];
  const baseStamp = Date.parse(base.updatedAt || 0) || 0;
  const languages = getTranslationLanguages(data).filter((lang) => lang !== DEFAULT_LANGUAGE);
  return languages.map((lang) => {
    /* Читаем localizedCollections напрямую. getSectionArray при отсутствующем
       языке возвращает БАЗОВЫЙ массив как запасной вариант для отображения —
       из-за этого «перевода нет» определялось как «перевод свежий», а с
       флагом создания она ещё и заводила пустые коллекции в данных. */
    const bucket = data?.localizedCollections?.[lang];
    const localized = Array.isArray(bucket?.[section])
      ? bucket[section].find((item) => Number(item.id) === Number(entryId))
      : null;
    if (!localized) return { lang, state: 'missing' };
    const stamp = Date.parse(localized.updatedAt || 0) || 0;
    /* Час допуска: перевод сохраняется следом за оригиналом, и разница в
       несколько секунд не означает, что он отстал. */
    if (baseStamp && stamp && stamp + 3600000 < baseStamp) return { lang, state: 'stale' };
    return { lang, state: 'fresh' };
  });
}

function renderEntryLanguageBar(data, section, entryId) {
  const bar = document.getElementById('entryLangBar');
  const chips = document.getElementById('entryLangChips');
  const syncBtn = document.getElementById('entryLangSyncBtn');
  const auto = document.getElementById('entryLangAuto');
  if (!bar || !chips) return;
  const supported = section === 'articles' || section === 'reviews' || section === 'items';
  if (!supported || !entryId) { bar.hidden = true; return; }
  const states = entryTranslationStates(data, section, entryId);
  if (!states.length) { bar.hidden = true; return; }
  bar.hidden = false;
  if (auto) auto.checked = entryAutoTranslateEnabled();
  const titles = { fresh: 'Перевод не отстаёт от оригинала', stale: 'Оригинал изменён позже перевода', missing: 'Перевода ещё нет' };
  chips.innerHTML = states.map(({ lang, state }) =>
    `<span class="entry-lang-chip is-${state}" title="${escapeHtml(titles[state])}">${escapeHtml(lang)}</span>`).join('');
  const behind = states.filter((item) => item.state !== 'fresh');
  if (syncBtn) {
    syncBtn.hidden = behind.length === 0;
    syncBtn.textContent = behind.length
      ? `Обновить переводы (${behind.length})`
      : 'Обновить переводы';
  }
}

function renderPublicationSummary(data, section) {
  renderEntryLanguageBar(data, section, Number(visualEntrySelect?.value) || null);
  if (!visualPublicationSummary) return;
  const entries = getSectionArray(data, section, DEFAULT_LANGUAGE, false);
  const counts = entries.reduce((result, entry) => {
    const state = getPublicationState(data, section, entry);
    result[state] = (result[state] || 0) + 1;
    return result;
  }, { live: 0, draft: 0, scheduled: 0, hidden: 0 });
  visualPublicationSummary.innerHTML = `<strong>${entries.length}</strong> записей · <span>${publicationStateIcon('live')} ${counts.live} опубликовано</span> · <span>${publicationStateIcon('draft')} ${counts.draft} черновиков</span> · <span>${publicationStateIcon('scheduled')} ${counts.scheduled} отложено</span> · <span>${publicationStateIcon('hidden')} ${counts.hidden} скрыто</span>`;
}

/* ── Ссылка на черновик ──────────────────────────────────────────────────
   Материал часто нужно показать автору или редактору до публикации. Раньше
   для этого приходилось либо публиковать запись, либо пересказывать текст:
   встроенный предпросмотр работал через localStorage и открывался только в
   том браузере, где нажали кнопку. Теперь запись получает собственный токен,
   и ссылка вида /article/<slug>?preview=<token> открывает её у кого угодно —
   ровно эту запись и ровно пока токен при ней. */
function ensurePreviewToken(entry) {
  const existing = String(entry?.previewToken || '').trim();
  if (existing.length >= 12) return existing;
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function copyEntryPreviewLink() {
  try {
    const section = visualSectionSelect.value;
    if (section !== 'articles' && section !== 'reviews') {
      setStatus('info', 'Ссылка для чтения есть у статей и обзоров.');
      return;
    }
    setBusy(true);

    /* Сначала сохраняем то, что редактор видит СЕЙЧАС.
       Прежняя версия отправляла запись на сервер только когда заводила новый
       токен: у записи с уже выданной ссылкой правки оставались в браузере, и
       адресат открывал старый текст, считая, что читает свежий. А если
       сохранение падало, ссылка всё равно копировалась в буфер — редактор
       отправлял коллеге заведомо нерабочий адрес. Теперь: выгрузить холст,
       собрать запись из формы, сохранить, и только потом выдать ссылку. */
    await flushActiveEditorialCanvas();
    const data = parseEditorJson();
    const selectedId = Number(visualEntrySelect.value);
    const entries = getSectionArray(data, section, DEFAULT_LANGUAGE, false);
    const entryIndex = entries.findIndex((item) => Number(item.id) === selectedId);
    if (entryIndex === -1) { setStatus('error', 'Сначала выберите запись.'); return; }

    const current = entries[entryIndex];
    const next = usesLiveEditorialCanvas(section) ? deepClone(current) : buildEntryFromVisualForm(section, current);
    next.previewToken = ensurePreviewToken(current);
    const entityErr = validateEntityShape(section, normalizeEntityForServer(section, next));
    if (entityErr) throw new Error(entityErr);

    await saveEntityToServer(section, DEFAULT_LANGUAGE, next);
    entries[entryIndex] = next;
    pendingVisualEntryId = selectedId;
    setEditorData(data, { markSynced: true });

    /* Адрес по идентификатору, а не по заголовку.
       Слаг разбирается на сайте через карту слагов, собранную из бандла: у
       свежей или переименованной записи его там нет, и ссылка открывала
       «материал не найден» — то есть для черновиков, ради которых всё и
       делалось, не работала почти никогда. Числовой адрес разбирается всегда. */
    const path = section === 'reviews' ? 'review' : 'article';
    const link = `${IS_DAILY_ADMIN ? 'https://daily.eprisjournal.com' : 'https://eprisjournal.com'}/${path}/${next.id}/?preview=${next.previewToken}`;
    try {
      await navigator.clipboard.writeText(link);
      setStatus('success', `Сохранено и скопировано. Ссылка для чтения: ${link}`);
    } catch {
      /* Буфер недоступен (нет разрешения) — показываем ссылку, чтобы её можно
         было скопировать вручную, а не оставляем редактора ни с чем. */
      setStatus('info', `Сохранено. Ссылка для чтения: ${link}`);
    }
    showToast?.('success', 'Запись сохранена, ссылка открывает её без публикации.');
  } catch (error) {
    /* Ссылку не выдаём: она вела бы на версию, которой на сервере нет. */
    setStatus('error', `Ссылка не создана — запись не сохранилась: ${getErrorMessage(error)}`);
    showToast?.('error', 'Ссылка не создана: сначала должна сохраниться запись.');
  } finally {
    setBusy(false);
  }
}

/* Опубликованную запись в черновик одним кликом не уводим: статья пропадает
   с сайта (ссылка даёт 404), а кнопка и галочка стоят рядом с остальными.
   Для записей, которые и так скрыты, черновика или ждут даты — без вопроса. */
function confirmUnpublishLive(entry, what) {
  if (!entry || entry.draft) return true;
  if (entry.publishAt && new Date(entry.publishAt).getTime() > Date.now()) return true;
  const title = String(entry.title || ('#' + entry.id)).slice(0, 90);
  return window.confirm(`«${title}» сейчас опубликована.\n\nПеревести ${what} в черновик и скрыть с сайта?`);
}

async function updateSelectedPublicationState(nextState) {
  const data = parseEditorJsonSafe();
  if (!data) { setStatus('error', 'Сначала загрузите корректный контент.'); return; }
  const section = visualSectionSelect.value;
  const selectedId = Number(visualEntrySelect.value);
  const entries = getSectionArray(data, section, DEFAULT_LANGUAGE, false);
  const entry = entries.find((item) => Number(item.id) === selectedId);
  if (!entry) { setStatus('error', 'Выберите запись.'); return; }
  if (nextState === 'draft' && !confirmUnpublishLive(entry, 'запись')) return;

  if (!data.visibility || typeof data.visibility !== 'object' || Array.isArray(data.visibility)) data.visibility = {};
  if (!data.visibility.entities || typeof data.visibility.entities !== 'object' || Array.isArray(data.visibility.entities)) data.visibility.entities = {};
  if (!data.visibility.entities[section] || typeof data.visibility.entities[section] !== 'object' || Array.isArray(data.visibility.entities[section])) data.visibility.entities[section] = {};

  /* Видимость лежит в data.visibility, а не в самой записи, поэтому точечный
     PATCH записи её не увозит — это уже учтено в ветке «Скрыть» ниже, но не
     было учтено здесь. «Опубликовать» переставляло флаг только в локальном
     JSON и сохраняло одну запись, так что материал, когда-то снятый с сайта
     через «Скрыть», оставался на VPS с visibility=false при draft:false.
     В панели всё выглядело опубликованным, ссылка предпросмотра открывала
     готовый материал (она обходит оба фильтра), а читатель не видел ничего. */
  const wasHidden = data.visibility.entities[section][String(entry.id)] === false;
  const dated = section === 'articles' || section === 'reviews';
  const wasScheduled = isFutureRelease(entry);
  const wasUnreleased = Boolean(entry.draft) || wasScheduled;

  if (nextState === 'live') {
    delete entry.draft;
    // A past timestamp is the durable editorial confirmation that this entry
    // was deliberately published. It is also used by the public site to
    // distinguish a consciously published fresh draft from an abandoned
    // blueprint with the default title.
    entry.publishAt = new Date().toISOString();
    if (dated && wasUnreleased) stampReleaseDate(entry);
    data.visibility.entities[section][String(entry.id)] = true;
  } else if (nextState === 'draft') {
    entry.draft = true;
    delete entry.publishAt;
    if (dated && wasScheduled) stampReleaseDate(entry);
    data.visibility.entities[section][String(entry.id)] = true;
  } else if (nextState === 'hidden') {
    delete entry.draft;
    data.visibility.entities[section][String(entry.id)] = false;
  }

  try {
    setBusy(true);
    // Publication controls are destructive to visibility if they only mutate
    // the local JSON. Persist the canonical entity immediately for the two
    // states that readers can see, so «Опубликовать» cannot leave a draft on
    // the VPS (the old flow required a second, easy-to-miss save click).
    if (nextState === 'live' || nextState === 'draft') {
      await saveEntityToServer(section, DEFAULT_LANGUAGE, entry);
      /* Запись сохранена, но снятие «скрыто» живёт вне записи — без этой
         публикации документа статья остаётся невидимой на сайте. Делается
         только когда флаг реально надо сдвинуть, чтобы обычная публикация не
         тащила весь документ. */
      if (wasHidden) {
        setEditorData(data);
        if (await publishContentToVps({ silent: true }) === false) {
          setStatus('error', `«${getEntryTitle(section, entry)}» сохранена, но осталась скрытой на сайте. Повторите публикацию.`);
          return;
        }
      }
      setEditorData(data, { markSynced: true });
    } else {
      /* «Скрыть» живёт в data.visibility, а не в самой записи, поэтому
         точечным PATCH его не отправить — нужна публикация документа. Раньше
         вместо этого выводилась инструкция «нажмите Сохранить запись», и
         скрытая статья оставалась на сайте до тех пор, пока её не прочитают.
         Скрытие должно срабатывать сразу: это защитное действие. */
      setEditorData(data);
      /* Скрытие — защитное действие: молчаливый провал здесь означает, что
         запись осталась на сайте, хотя редактор уверен в обратном. Это хуже,
         чем несостоявшаяся публикация, поэтому исход проверяется так же. */
      if (await publishContentToVps({ silent: true }) === false) {
        setStatus('error', `«${getEntryTitle(section, entry)}» НЕ скрыта — она всё ещё на сайте. Повторите.`);
        return;
      }
    }
    pendingVisualEntryId = selectedId;
    refreshVisualEditor();
    /* Одна короткая строка вместо абзаца с инструкциями. */
    const title = getEntryTitle(section, entry);
    if (nextState !== 'live') {
      setStatus('success', `«${title}» — ${publicationStateLabel(nextState).toLowerCase()}`);
      return;
    }
    // Публикация — единственное действие, чей результат виден читателю прямо
    // сейчас, поэтому именно её и подтверждаем чтением с сервера.
    const check = await verifyEntryIsLive(section, entry.id);
    if (check.ok === true) {
      setStatus('success', `«${title}» — опубликовано и проверено на сервере`);
    } else if (check.ok === null) {
      setStatus('info', `«${title}» сохранена, но подтвердить публикацию не удалось: ${check.reason}. Обновите страницу и проверьте.`);
    } else {
      setStatus('error', `«${title}» НЕ опубликована: ${check.reason}.`);
    }
  } catch (error) {
    setStatus('error', `Статус не сохранён на VPS: ${getErrorMessage(error)}`);
  } finally {
    setBusy(false);
  }
}

const ARTICLE_BLUEPRINTS = {
  story: {
    title: 'New editorial story',
    category: 'Culture',
    subcategory: 'Feature',
    tags: ['story', 'culture', 'editorial'],
    excerpt: 'A focused opening paragraph for a new editorial story.',
    blocks: [
      { type: 'text', content: 'Start with the strongest scene, fact, or observation. Keep this first block tight and specific.' },
      { type: 'image', content: '', caption: 'Lead image' },
      { type: 'quote', content: 'Add a line worth remembering here.' },
      { type: 'note', content: 'Editorial note, source context, or a short aside.' },
      { type: 'checklist', caption: 'What to cover', content: { items: ['Context', 'Key detail', 'Human angle', 'What changes next'] } },
      { type: 'poll', content: { question: 'What should we explore next?', options: [{ label: 'More context', votes: 0 }, { label: 'Practical guide', votes: 0 }] } }
    ]
  },
  guide: {
    title: 'New practical guide',
    category: 'Guide',
    subcategory: 'How to',
    tags: ['guide', 'how-to', 'editorial'],
    excerpt: 'A practical guide with a clear promise and usable steps.',
    blocks: [
      { type: 'text', content: 'Define the problem and the outcome the reader will get by the end.' },
      { type: 'checklist', caption: 'Steps', content: { items: ['Prepare the basics', 'Do the main action', 'Check the result', 'Save the useful links'] } },
      { type: 'note', content: 'Add timing, limits, or caveats here.' },
      { type: 'image', content: '', caption: 'Process visual' },
      { type: 'poll', content: { question: 'Was this guide useful?', options: [{ label: 'Yes', votes: 0 }, { label: 'Needs more detail', votes: 0 }] } }
    ]
  },
  photoEssay: {
    title: 'New photo essay',
    category: 'Photo Essay',
    subcategory: 'Visual story',
    tags: ['photo', 'essay', 'visual'],
    excerpt: 'A visual story built around images, captions, and a concise narrative line.',
    blocks: [
      { type: 'text', content: 'Set the visual premise in one short paragraph.' },
      { type: 'image', content: '', caption: 'Opening frame' },
      { type: 'gallery', content: [], caption: 'Sequence' },
      { type: 'quote', content: 'A small quote or caption line that gives the sequence texture.' },
      { type: 'text', content: 'Close with what the images reveal, not just what they show.' }
    ]
  },
  review: {
    title: 'New review',
    category: 'Review',
    subcategory: 'Critique',
    tags: ['review', 'critique', 'editorial'],
    excerpt: 'A review with a clear verdict, criteria, and context.',
    blocks: [
      { type: 'text', content: 'Open with the verdict and the reason it matters.' },
      { type: 'quote', content: 'The line that captures the whole review.' },
      { type: 'checklist', caption: 'Criteria', content: { items: ['Idea', 'Execution', 'Usefulness', 'Originality'] } },
      { type: 'image', content: '', caption: 'Reference image' },
      { type: 'poll', content: { question: 'Would you read more reviews like this?', options: [{ label: 'Yes', votes: 0 }, { label: 'Not this format', votes: 0 }] } }
    ]
  }
};

const ARTICLE_BLOCK_PRESETS = {
  structure: [
    { type: 'text', content: 'Lead: one strong paragraph that explains what is new, important, or beautiful here.' },
    { type: 'quote', content: 'A quote, thesis, or memorable line.' },
    { type: 'image', content: '', caption: 'Supporting visual' },
    { type: 'note', content: 'Context, source, or editor note.' }
  ],
  checklist: [
    { type: 'checklist', caption: 'Checklist', content: { items: ['Main point', 'Useful detail', 'Source or example', 'Next step'] } }
  ],
  poll: [
    { type: 'poll', content: { question: 'What should we add next?', options: [{ label: 'More examples', votes: 0 }, { label: 'Shorter summary', votes: 0 }] } }
  ]
};

function getAdminDateLabel() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

// datetime-local wants local wall-clock "YYYY-MM-DDTHH:mm"; publishAt is
// stored as ISO/UTC. Module-level so both the classic form (Items/Reviews/
// LibraryItems) and the WYSIWYG drawers can share it.
function isoToLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

function getNextEntryId(data, section) {
  const ids = getConcreteEntryIds(data, section);
  return ids.length ? Math.max(...ids) + 1 : 1;
}

function slugifySeed(value, fallback) {
  const slug = String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

  return slug || fallback;
}

function getCreatorInputValue(input) {
  return String(input?.value || '').trim();
}

function buildArticleBlueprint(kind, nextId) {
  const blueprint = ARTICLE_BLUEPRINTS[kind] || ARTICLE_BLUEPRINTS.story;
  const title = getCreatorInputValue(creatorTitleInput) || blueprint.title;
  const category = getCreatorInputValue(creatorCategoryInput) || blueprint.category;
  const seedFallback = `${kind || 'article'}-${nextId}`;
  const imageSeed = getCreatorInputValue(creatorSeedInput) || slugifySeed(title, seedFallback);
  const imageUrl = getOptionalString(getCreatorInputValue(creatorImageUrlInput));
  const content = deepClone(blueprint.blocks).map((block, index) => {
    if (block.type === 'image' && !block.content) {
      return { ...block, content: `${imageSeed}-${index + 1}` };
    }

    if (block.type === 'gallery' && Array.isArray(block.content) && !block.content.length) {
      return {
        ...block,
        content: [`${imageSeed}-gallery-1`, `${imageSeed}-gallery-2`, `${imageSeed}-gallery-3`]
      };
    }

    return block;
  });

  const author = getCreatorInputValue(document.getElementById('creatorAuthor')) || 'EPRIS Journal';
  const excerpt = getCreatorInputValue(document.getElementById('creatorExcerpt')) || blueprint.excerpt;
  return {
    id: nextId,
    // Every newly created editorial piece begins as a draft. Visibility is a
    // deliberate later action, never a side effect of clicking “Create”.
    draft: true,
    title,
    author,
    role: 'Editorial Desk',
    date: getAdminDateLabel(),
    excerpt,
    category,
    subcategory: blueprint.subcategory,
    tags: deepClone(blueprint.tags),
    imageSeed,
    imageUrl,
    content
  };
}

const REVIEW_BLUEPRINTS = {
  place: {
    category: 'Food & Stay',
    verdict: 'Одна чёткая строка — стоит ли идти.',
    content: 'Начните с первого впечатления — атмосфера, сервис, для кого это место. Затем конкретные детали, подтверждающие вывод.',
    pros: ['Локация', 'Атмосфера', 'Соотношение цены и качества'],
    cons: ['Один честный минус'],
    meta: 'Локация · Ценовой диапазон · Посещено ММ.ГГГГ'
  },
  product: {
    category: 'Design',
    verdict: 'Одна чёткая строка — стоит ли покупать.',
    content: 'Начните с того, что этот предмет делает хорошо и где его место в категории. Затем материалы, использование и слабые стороны.',
    pros: ['Качество сборки', 'Дизайн', 'Полезность в быту'],
    cons: ['Цена', 'Один недостаток'],
    meta: 'Бренд · Цена · Где купить'
  },
  media: {
    category: 'Books & Media',
    verdict: 'Одна чёткая строка — стоит ли тратить время.',
    content: 'Начните с сути и того, почему это актуально сейчас. Затем мастерство, темп повествования и кому стоит это прочитать/посмотреть/послушать.',
    pros: ['Идеи', 'Мастерство', 'Темп'],
    cons: ['Один честный минус'],
    meta: 'Автор/создатель · Год · Формат'
  }
};

// Builds a new Review entity from a REVIEW_BLUEPRINTS template. Mirrors
// buildArticleBlueprint(), but Review has no imageSeed field (only imageUrl),
// so creatorSeedInput is intentionally unused here.
function buildReviewBlueprint(kind, nextId) {
  const blueprint = REVIEW_BLUEPRINTS[kind] || REVIEW_BLUEPRINTS.place;
  const title = getCreatorInputValue(creatorTitleInput) || 'New review';
  const category = getCreatorInputValue(creatorCategoryInput) || blueprint.category;
  const imageUrl = getOptionalString(getCreatorInputValue(creatorImageUrlInput));
  return {
    id: nextId,
    draft: true,
    title,
    subject: title,
    rating: 0,
    content: blueprint.content,
    author: 'EPRIS Journal',
    category,
    imageUrl,
    verdict: blueprint.verdict,
    pros: deepClone(blueprint.pros),
    cons: deepClone(blueprint.cons),
    meta: blueprint.meta,
    date: getAdminDateLabel()
  };
}

function renderCreatorQuality(data, section, lang, entry) {
  if (!creatorQualityEl) {
    return;
  }

  if (!data || !entry) {
    creatorQualityEl.innerHTML = '<span class="quality-chip warn">Нет записи</span>';
    return;
  }

  const chips = [];
  const addChip = (label, ok, danger = false) => {
    chips.push({
      label,
      state: ok ? 'ok' : (danger ? 'danger' : 'warn')
    });
  };

  const languages = getTranslationLanguages(data);
  const entryId = Number(entry.id);
  const concreteLangs = languages.filter((language) => hasConcreteEntryForLanguage(data, section, language, entryId));

  addChip(entry.title ? 'Заголовок' : 'Нет заголовка', Boolean(entry.title), true);
  addChip(`${concreteLangs.length}/${languages.length} языков`, languages.length > 0 && concreteLangs.length === languages.length, true);

  if (section === 'articles') {
    const blocks = Array.isArray(entry.content) ? entry.content : [];
    const hasMedia = Boolean(entry.imageUrl || entry.imageSeed) || blocks.some((block) => ['image', 'gallery'].includes(block?.type));
    const hasPoll = blocks.some((block) => {
      const options = block?.content?.options;
      return block?.type === 'poll' && block.content?.question && Array.isArray(options) && options.length >= 2;
    });
    const words = blocks.reduce((sum, block) => {
      if (['text', 'quote', 'note'].includes(block?.type) && typeof block.content === 'string') {
        return sum + countWords(block.content);
      }
      return sum;
    }, 0);

    addChip(entry.excerpt ? 'Лид' : 'Нет лида', Boolean(entry.excerpt));
    addChip(hasMedia ? 'Обложка' : 'Нет фото', hasMedia);
    addChip(`${blocks.length} блоков`, blocks.length >= 3);
    addChip(`${words} слов`, words >= 80);
    if (words > 0) addChip(`~${Math.max(1, Math.round(words / 200))} мин чтения`, true);
    addChip(Array.isArray(entry.tags) && entry.tags.length ? 'Теги' : 'Нет тегов', Array.isArray(entry.tags) && entry.tags.length);
    addChip(hasPoll ? 'Опрос' : 'Нет опроса', hasPoll);
  } else if (section === 'items') {
    addChip(entry.description ? 'Описание' : 'Нет описания', Boolean(entry.description));
    addChip(entry.imageUrl || entry.imageSeed ? 'Фото' : 'Нет фото', Boolean(entry.imageUrl || entry.imageSeed));
  } else if (section === 'reviews') {
    addChip(entry.content ? 'Текст' : 'Нет текста', Boolean(entry.content));
  } else if (section === 'libraryItems') {
    addChip(entry.type ? 'Тип' : 'Нет типа', Boolean(entry.type));
    addChip(entry.year ? 'Год' : 'Нет года', Boolean(entry.year));
  }

  creatorQualityEl.innerHTML = chips
    .map((chip) => `<span class="quality-chip ${chip.state}">${escapeHtml(chip.label)}</span>`)
    .join('');
}

function getEntryWordCount(section, entry) {
  if (!entry || typeof entry !== 'object') {
    return 0;
  }

  if (section === 'articles') {
    const blocks = Array.isArray(entry.content) ? entry.content : [];
    const blockWords = blocks.reduce((sum, block) => {
      if (['text', 'quote', 'note'].includes(block?.type) && typeof block.content === 'string') {
        return sum + countWords(block.content);
      }
      return sum;
    }, 0);
    return blockWords + countWords(entry.excerpt || '');
  }

  if (section === 'items') {
    return countWords(`${entry.subtitle || ''} ${entry.description || ''}`);
  }

  if (section === 'reviews') {
    return countWords(`${entry.subject || ''} ${entry.content || ''}`);
  }

  return countWords(`${entry.title || ''} ${entry.type || ''} ${entry.year || ''}`);
}

function entryHasMedia(section, entry) {
  if (!entry || typeof entry !== 'object') {
    return false;
  }

  if (section !== 'articles' && section !== 'items') {
    return true;
  }

  if (entry.imageUrl || entry.imageSeed) {
    return true;
  }

  const blocks = Array.isArray(entry.content) ? entry.content : [];
  return blocks.some((block) => {
    if (block?.type === 'image') {
      return Boolean(block.content);
    }
    if (block?.type === 'gallery') {
      return Array.isArray(block.content) && block.content.length > 0;
    }
    return false;
  });
}

function entryHasPoll(section, entry) {
  if (section !== 'articles') {
    return true;
  }

  const blocks = Array.isArray(entry?.content) ? entry.content : [];
  return blocks.some((block) => {
    const options = block?.content?.options;
    return block?.type === 'poll' && Boolean(block.content?.question) && Array.isArray(options) && options.length >= 2;
  });
}

function entryIsThin(section, entry) {
  if (!entry || typeof entry !== 'object') {
    return true;
  }

  if (!entry.title) {
    return true;
  }

  const words = getEntryWordCount(section, entry);
  if (section === 'articles') {
    const blocks = Array.isArray(entry.content) ? entry.content : [];
    return !entry.excerpt || blocks.length < 3 || words < 80;
  }

  if (section === 'items') {
    return !entry.description || words < 18;
  }

  if (section === 'reviews') {
    return !entry.content || words < 25;
  }

  return !entry.type || !entry.year;
}

function getAuditEntry(data, section, preferredLang, entryId) {
  try {
    return requireSourceEntry(data, section, preferredLang, entryId);
  } catch {
    for (const lang of getTranslationLanguages(data)) {
      const entry = findEntryInLanguage(data, section, lang, entryId);
      if (entry) {
        return { entry, lang };
      }
    }
  }

  return null;
}

function buildSectionAudit(data, section, preferredLang = DEFAULT_LANGUAGE) {
  const languages = getTranslationLanguages(data);
  const ids = getConcreteEntryIds(data, section).sort((a, b) => a - b);
  const audit = {
    total: ids.length,
    languages,
    completeLangEntries: 0,
    missingPairs: 0,
    missingLangItems: [],
    noPhoto: [],
    noPoll: [],
    thinText: []
  };

  for (const id of ids) {
    const missingLangs = languages.filter((lang) => !hasConcreteEntryForLanguage(data, section, lang, id));
    if (missingLangs.length) {
      audit.missingPairs += missingLangs.length;
      audit.missingLangItems.push({ id, lang: missingLangs[0], missingLangs });
    } else {
      audit.completeLangEntries += 1;
    }

    const source = getAuditEntry(data, section, preferredLang, id);
    if (!source) {
      continue;
    }

    if (!entryHasMedia(section, source.entry)) {
      audit.noPhoto.push({ id, lang: source.lang });
    }

    if (!entryHasPoll(section, source.entry)) {
      audit.noPoll.push({ id, lang: source.lang });
    }

    if (entryIsThin(section, source.entry)) {
      audit.thinText.push({ id, lang: source.lang });
    }
  }

  return audit;
}

function renderAuditMetric(label, value, state) {
  return `
    <div class="audit-metric ${state || ''}">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
    </div>
  `;
}

function setIssueButton(button, label, count) {
  button.textContent = count ? `${label} (${count})` : label;
  button.disabled = count === 0;
}

function getPreviewMeta(section, entry) {
  if (section === 'articles') {
    return [entry.category, entry.subcategory, entry.date].filter(Boolean).join(' · ');
  }
  if (section === 'items') {
    return [entry.fig, entry.subtitle].filter(Boolean).join(' · ');
  }
  if (section === 'reviews') {
    return [entry.subject, entry.category].filter(Boolean).join(' · ');
  }
  return [entry.type, entry.size, entry.year].filter(Boolean).join(' · ');
}

function truncateText(value, maxLength = 180) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength - 1).trim()}...`;
}

const EXCERPT_PREVIEW_LIMIT = 220; // matches truncateText(excerpt, 220) in renderEntryPreview
function excerptCountHtml(text) {
  const len = String(text || '').length;
  const over = len > EXCERPT_PREVIEW_LIMIT;
  return `<span class="${over ? 'is-over' : ''}">${len} / ${EXCERPT_PREVIEW_LIMIT}</span>${over ? ' — обрежется на карточках сайта' : ''}`;
}

function renderEntryPreview(data, section, lang, entry) {
  if (!entry) {
    return `
      <div class="preview-empty-state">
        <p class="panel-kicker">Предпросмотр</p>
        <h3>Запись не выбрана</h3>
      </div>
    `;
  }

  const title = getEntryTitle(section, entry);
  const imageSource = section === 'articles' || section === 'items'
    ? resolvePreviewImageSource(entry.imageUrl, entry.imageSeed)
    : '';
  const words = getEntryWordCount(section, entry);
  const languages = getTranslationLanguages(data);
  const concreteLangs = languages.filter((language) => hasConcreteEntryForLanguage(data, section, language, entry.id));
  const meta = getPreviewMeta(section, entry);
  const excerpt = section === 'articles'
    ? entry.excerpt
    : section === 'items'
      ? entry.description
      : section === 'reviews'
        ? entry.content
        : `${entry.type || ''} ${entry.size || ''} ${entry.year || ''}`;
  const blocks = Array.isArray(entry.content) ? entry.content : [];
  const tags = Array.isArray(entry.tags) ? entry.tags.slice(0, 5) : [];

  return `
    <div class="preview-head">
      <div>
        <p class="panel-kicker">Предпросмотр</p>
        <h3>${escapeHtml(title)}</h3>
      </div>
      <span class="preview-id">#${escapeHtml(entry.id)} · ${escapeHtml(lang)}</span>
    </div>
    ${imageSource
      ? `<img class="preview-image" src="${escapeHtml(imageSource)}" alt="" loading="lazy" referrerpolicy="no-referrer" />`
      : '<div class="preview-image-empty">Нет обложки</div>'
    }
    <p class="preview-meta">${escapeHtml(meta || getSectionLabel(section))}</p>
    <p class="preview-excerpt">${escapeHtml(truncateText(excerpt, 220) || 'Текст пока пустой.')}</p>
    <div class="preview-pills">
      <span>${escapeHtml(String(words))} слов</span>
      <span>${escapeHtml(String(concreteLangs.length))}/${escapeHtml(String(languages.length))} языков</span>
      ${section === 'articles' ? `<span>${escapeHtml(String(blocks.length))} блоков</span>` : ''}
    </div>
    ${tags.length
      ? `<div class="preview-tags">${tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</div>`
      : ''
    }
  `;
}

function renderContentCommand(data, section = visualSectionSelect.value, lang = visualLangSelect.value || DEFAULT_LANGUAGE, entry = null) {
  if (!contentAuditMetricsEl || !entryPreviewEl) {
    return;
  }

  if (!data) {
    contentAuditMetricsEl.innerHTML = renderAuditMetric('JSON', 'не загружен', 'warn');
    entryPreviewEl.innerHTML = renderEntryPreview({ translations: {} }, section, lang, null);
    [findMissingLangBtn, findNoPhotoBtn, findNoPollBtn, findThinTextBtn].forEach((button) => { button.disabled = true; });
    return;
  }

  const audit = buildSectionAudit(data, section, lang);
  const completeState = audit.total && audit.completeLangEntries === audit.total ? 'ok' : 'warn';
  const missingState = audit.missingPairs ? 'danger' : 'ok';
  const weakState = audit.thinText.length ? 'warn' : 'ok';
  const metrics = [
    renderAuditMetric('Записей', String(audit.total), audit.total ? 'ok' : 'warn'),
    renderAuditMetric('7 языков', `${audit.completeLangEntries}/${audit.total}`, completeState),
    renderAuditMetric('Пропусков языка', String(audit.missingPairs), missingState),
    renderAuditMetric(section === 'articles' || section === 'items' ? 'Без фото' : 'Медиа', String(audit.noPhoto.length), audit.noPhoto.length ? 'warn' : 'ok'),
    renderAuditMetric(section === 'articles' ? 'Без опроса' : 'Опросы', String(audit.noPoll.length), audit.noPoll.length ? 'warn' : 'ok'),
    renderAuditMetric('Слабый текст', String(audit.thinText.length), weakState)
  ];
  if (section === 'articles') {
    if (_viewsMap) {
      const total = Object.values(_viewsMap).reduce((s, n) => s + (Number(n) || 0), 0);
      metrics.push(renderAuditMetric('Просмотров всего', String(total), 'ok'));
    } else {
      // First render before the counters arrive — refresh this panel once loaded.
      fetchViewsMap().then(() => renderContentCommand(data, section, lang, entry));
    }
  }

  contentAuditMetricsEl.innerHTML = metrics.join('');
  setIssueButton(findMissingLangBtn, 'Нет языка', audit.missingLangItems.length);
  setIssueButton(findNoPhotoBtn, 'Нет фото', audit.noPhoto.length);
  setIssueButton(findNoPollBtn, 'Нет опроса', audit.noPoll.length);
  setIssueButton(findThinTextBtn, 'Слабый текст', audit.thinText.length);
  entryPreviewEl.innerHTML = renderEntryPreview(data, section, lang, entry);
}

function getFirstIssueTarget(audit, issueType) {
  if (issueType === 'missingLang') {
    return audit.missingLangItems[0] || null;
  }
  if (issueType === 'noPhoto') {
    return audit.noPhoto[0] || null;
  }
  if (issueType === 'noPoll') {
    return audit.noPoll[0] || null;
  }
  if (issueType === 'thinText') {
    return audit.thinText[0] || null;
  }
  return null;
}

function getIssueLabel(issueType) {
  if (issueType === 'missingLang') return 'пропуск языка';
  if (issueType === 'noPhoto') return 'нет фото';
  if (issueType === 'noPoll') return 'нет опроса';
  if (issueType === 'thinText') return 'слабый текст';
  return 'задача';
}

function selectFirstIssueEntry(issueType) {
  try {
    const data = parseEditorJson();
    const section = visualSectionSelect.value;
    const currentLang = visualLangSelect.value || DEFAULT_LANGUAGE;
    const audit = buildSectionAudit(data, section, currentLang);
    const target = getFirstIssueTarget(audit, issueType);

    if (!target) {
      setStatus('success', `В разделе «${getSectionLabel(section)}» нет проблемы: ${getIssueLabel(issueType)}.`);
      return;
    }

    visualSearchInput.value = '';
    if (target.lang) {
      visualLangSelect.value = target.lang;
    }
    pendingVisualEntryId = target.id;
    refreshVisualEditor();
    setStatus('info', `Открыта запись #${target.id}: ${getIssueLabel(issueType)}.`);
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  }
}

function buildQualityEntryFromForm(section, fallback = {}) {
  const base = { ...fallback, id: Number(visualEntrySelect.value) || fallback.id };

  if (section === 'items') {
    return {
      ...base,
      title: getFieldValue('vf-title').trim(),
      description: getFieldValue('vf-description').trim(),
      imageSeed: getFieldValue('vf-imageSeed').trim(),
      imageUrl: getFieldValue('vf-imageUrl').trim()
    };
  }

  if (section === 'reviews') {
    return {
      ...base,
      title: getFieldValue('vf-title').trim()
      // NOTE: content is managed by the WYSIWYG review canvas, not the classic form
    };
  }

  if (section === 'libraryItems') {
    return {
      ...base,
      title: getFieldValue('vf-title').trim(),
      type: getFieldValue('vf-type').trim(),
      size: getFieldValue('vf-size').trim(),
      url: getFieldValue('vf-url').trim(),
      year: getFieldValue('vf-year').trim()
    };
  }

  return {
    ...base,
    title: getFieldValue('vf-title').trim(),
    excerpt: getFieldValue('vf-excerpt').trim(),
    tags: getFieldValue('vf-tags').split(',').map((tag) => tag.trim()).filter(Boolean),
    imageSeed: getFieldValue('vf-imageSeed').trim(),
    imageUrl: getFieldValue('vf-imageUrl').trim(),
    content: collectBlockEditorContent()
  };
}

function refreshCreatorQualityFromForm(fallback = {}) {
  const data = getVisualData();
  if (!data) {
    return;
  }

  const section = visualSectionSelect.value;
  const lang = visualLangSelect.value || DEFAULT_LANGUAGE;
  const entry = buildQualityEntryFromForm(section, fallback);
  renderCreatorQuality(data, section, lang, entry);
  renderContentCommand(data, section, lang, entry);
}

function bindCreatorQualityInputs(fallback = {}) {
  visualFormEl.querySelectorAll('input, textarea, select').forEach((field) => {
    field.addEventListener('input', () => {
      refreshCreatorQualityFromForm(fallback);
      if (typeof scheduleVisualAutoSync === 'function') scheduleVisualAutoSync();
    });
    field.addEventListener('change', () => {
      refreshCreatorQualityFromForm(fallback);
      if (typeof scheduleVisualAutoSync === 'function') scheduleVisualAutoSync();
    });
  });
}

// Every new record is born in the EN collection first. EN is the canonical
// source used by the public site, the localisation audit and the translation
// pass; creating only inside the currently open language used to leave a
// record that disappeared as soon as the editor reloaded its source list.
// Translation is deliberately a separate, explicit action. Creating empty
// language copies made the interface claim that a record already existed in
// seven languages, even though only the English draft had been saved. It also
// let a stale localized list win over the new canonical record on reload.
function stageCanonicalDraft(data, section, entry) {
  const canonical = getSectionArray(data, section, DEFAULT_LANGUAGE, false);
  if (canonical.some((item) => Number(item.id) === Number(entry.id))) {
    throw new Error(`Запись #${entry.id} уже существует.`);
  }

  const draft = { ...entry, draft: true, updatedAt: new Date().toISOString() };
  canonical.push(draft);

  // A new draft must never be hidden by the previous search/status filter.
  visualSectionSelect.value = section;
  visualLangSelect.value = DEFAULT_LANGUAGE;
  if (visualSearchInput) visualSearchInput.value = '';
  if (visualStatusFilter) visualStatusFilter.value = 'all';
  if (visualSort) visualSort.value = 'updated';
  pendingVisualEntryId = Number(draft.id);
  setEditorData(data);
  return { draft, seededLangs: [] };
}

async function persistNewCanonicalDraft(section, entry) {
  // One protected, versioned entity write is enough to make creation durable.
  // It replaces the former whole-document background POST that could arrive
  // after a newer edit and make a just-created draft vanish.
  await saveEntityToServer(section, DEFAULT_LANGUAGE, entry);
}

// Articles and Daily Picks are separate editorial collections. The
// homepage strip accepts only explicitly curated image records; writing an
// article never creates a homepage photo automatically.
/* ── Мастер создания записи ──────────────────────────────────────────────
   Раньше создание жило в двух местах сразу: кнопка «+ Создать статью» в
   тулбаре заводила пустой черновик без единого поля, а свёрнутая внизу
   «Creator Studio» предлагала четыре одинаковые чёрные кнопки-типа, поле
   «imageSeed» и загрузку обложки. Результат зависел от того, какой из двух
   путей выбрал редактор. Теперь путь один и он спрашивает ровно то, с чего
   статья начинается. */
let wizardKind = 'story';

function wizardEl(id) { return document.getElementById(id); }

function openEntryWizard() {
  const modal = wizardEl('entryWizard');
  if (!modal) return;
  const section = visualSectionSelect.value;
  /* В «Обзорах» типы другие, поэтому мастер показывает их набор. Для галереи и
     библиотеки заготовок нет — там работает прежнее быстрое создание. */
  if (section !== 'articles' && section !== 'reviews') {
    addVisualEntry();
    return;
  }
  const types = wizardEl('entryWizardTypes');
  if (types) {
    const article = [['story', 'Статья', 'Текст со сценой, цитатой и врезкой'],
      ['guide', 'Гид', 'Подборка с адресами и чеклистом'],
      ['photoEssay', 'Фото-эссе', 'Галерея с подписями, минимум текста'],
      ['review', 'Рецензия', 'Оценка места, продукта или книги']];
    const review = [['place', 'Место', 'Ресторан, отель, галерея'],
      ['product', 'Продукт', 'Вещь, коллекция, релиз'],
      ['media', 'Книга или медиа', 'Издание, фильм, выставка']];
    const list = section === 'reviews' ? review : article;
    wizardKind = list[0][0];
    types.innerHTML = list.map(([kind, label, hint], index) => `
      <button class="entry-type${index === 0 ? ' is-active' : ''}" type="button" data-kind="${escapeHtml(kind)}" role="radio" aria-checked="${index === 0}">
        <strong>${escapeHtml(label)}</strong>
        <small>${escapeHtml(hint)}</small>
      </button>`).join('');
  }
  const titleEl = wizardEl('entryWizardTitle');
  if (titleEl) titleEl.textContent = section === 'reviews' ? 'Новый обзор' : 'Новая статья';

  /* Подсказки из уже существующих записей: категории и авторы редакции.
     Через parseEditorJsonSafe, а не readContent: последняя живёт в области
     видимости другого модуля и здесь недоступна — ровно так же, как esc,
     на которой мастер сначала и падал. */
  try {
    const data = parseEditorJsonSafe();
    const rows = Array.isArray(data?.[section]) ? data[section] : [];
    const fill = (listId, key) => {
      const target = wizardEl(listId);
      if (!target) return;
      const values = [...new Set(rows.map((row) => String(row?.[key] || '').trim()).filter(Boolean))].sort();
      target.innerHTML = values.map((value) => `<option value="${escapeHtml(value)}"></option>`).join('');
    };
    fill('entryWizardCategories', 'category');
    fill('entryWizardAuthors', 'author');
  } catch { /* контент ещё не загружен — подсказок просто не будет */ }

  ['creatorTitle', 'creatorCategory', 'creatorAuthor', 'creatorExcerpt', 'creatorImageUrl', 'creatorSeed']
    .forEach((id) => { const field = wizardEl(id); if (field) field.value = ''; });
  renderWizardCover('');
  const statusEl = wizardEl('entryWizardStatus');
  if (statusEl) statusEl.textContent = 'Запись создаётся черновиком: на сайте её не будет, пока не опубликуете.';
  modal.hidden = false;
  setTimeout(() => wizardEl('creatorTitle')?.focus(), 0);
}

function closeEntryWizard() {
  const modal = wizardEl('entryWizard');
  if (modal) modal.hidden = true;
}

function renderWizardCover(url) {
  const box = wizardEl('creatorImagePreviewBox');
  const img = wizardEl('creatorImagePreview');
  if (!box || !img) return;
  if (url) {
    img.src = url;
    img.hidden = false;
    box.classList.add('has-image');
  } else {
    img.removeAttribute('src');
    img.hidden = true;
    box.classList.remove('has-image');
  }
}

async function uploadWizardCover(file) {
  if (!file || !/^image\//.test(file.type)) {
    showToast?.('info', 'Нужен файл изображения: JPG, PNG или WebP.');
    return;
  }
  const statusEl = wizardEl('entryWizardStatus');
  if (statusEl) statusEl.textContent = 'Загружаю обложку…';
  try {
    const url = await uploadImageReturnUrl(file);
    const input = wizardEl('creatorImageUrl');
    if (input) input.value = url;
    renderWizardCover(url);
    if (statusEl) statusEl.textContent = 'Обложка загружена.';
  } catch (error) {
    if (statusEl) statusEl.textContent = `Обложка не загрузилась: ${getErrorMessage(error)}`;
  }
}

async function createFromWizard() {
  const section = visualSectionSelect.value;
  const title = getCreatorInputValue(wizardEl('creatorTitle'));
  const statusEl = wizardEl('entryWizardStatus');
  /* Заголовок — единственное обязательное поле: без него в списке записей
     появляется «New editorial story», и найти свой материал невозможно. */
  if (!title) {
    if (statusEl) statusEl.textContent = 'Впишите заголовок: по нему запись видна в списке.';
    wizardEl('creatorTitle')?.focus();
    return;
  }
  const button = wizardEl('entryWizardCreate');
  if (button) { button.disabled = true; button.textContent = 'Создаю…'; }
  try {
    if (section === 'reviews') await createReviewFromBlueprint(wizardKind);
    else await createArticleFromBlueprint(wizardKind);
    closeEntryWizard();
  } finally {
    if (button) { button.disabled = false; button.textContent = 'Создать черновик'; }
  }
}

function bindEntryWizard() {
  const modal = wizardEl('entryWizard');
  if (!modal) return;
  wizardEl('entryWizardClose')?.addEventListener('click', closeEntryWizard);
  wizardEl('entryWizardCreate')?.addEventListener('click', createFromWizard);
  modal.addEventListener('click', (event) => { if (event.target === modal) closeEntryWizard(); });
  wizardEl('entryWizardTypes')?.addEventListener('click', (event) => {
    const button = event.target.closest('.entry-type');
    if (!button) return;
    wizardKind = button.dataset.kind || 'story';
    modal.querySelectorAll('.entry-type').forEach((el) => {
      const active = el === button;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-checked', String(active));
    });
  });
  wizardEl('creatorImageUrl')?.addEventListener('input', (event) => renderWizardCover(event.target.value.trim()));
  wizardEl('creatorImageUploadBtn')?.addEventListener('click', () => wizardEl('creatorImageUploadInput')?.click());
  wizardEl('creatorImageUploadInput')?.addEventListener('change', (event) => {
    const file = event.target.files?.[0];
    if (file) uploadWizardCover(file);
    event.target.value = '';
  });
  const drop = wizardEl('creatorImagePreviewBox');
  if (drop) {
    ['dragenter', 'dragover'].forEach((type) => drop.addEventListener(type, (event) => {
      event.preventDefault(); drop.classList.add('is-dropping');
    }));
    ['dragleave', 'drop'].forEach((type) => drop.addEventListener(type, () => drop.classList.remove('is-dropping')));
    drop.addEventListener('drop', (event) => {
      event.preventDefault();
      const file = event.dataTransfer?.files?.[0];
      if (file) uploadWizardCover(file);
    });
    drop.addEventListener('click', () => wizardEl('creatorImageUploadInput')?.click());
  }
  document.addEventListener('paste', (event) => {
    if (modal.hidden) return;
    const item = [...(event.clipboardData?.items || [])].find((entry) => entry.type.startsWith('image/'));
    const file = item?.getAsFile();
    if (file) { event.preventDefault(); uploadWizardCover(file); }
  });
  document.addEventListener('keydown', (event) => {
    if (modal.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); closeEntryWizard(); }
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') { event.preventDefault(); createFromWizard(); }
  });
}

async function createArticleFromBlueprint(kind) {
  try {
    setBusy(true);
    const data = parseEditorJson();
    const nextId = getNextEntryId(data, 'articles');
    const { draft } = stageCanonicalDraft(data, 'articles', buildArticleBlueprint(kind, nextId));
    setStatus('info', `Создаю черновик статьи #${nextId} на VPS…`);
    await persistNewCanonicalDraft('articles', draft);
    setStatus('success', `Черновик статьи #${nextId} создан, открыт в редакторе и сохранён на VPS. Переводы появятся только после явной команды «Синхронизировать».`);
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  } finally {
    setBusy(false);
  }
}

async function createReviewFromBlueprint(kind) {
  try {
    setBusy(true);
    const data = parseEditorJson();
    const nextId = getNextEntryId(data, 'reviews');
    const { draft } = stageCanonicalDraft(data, 'reviews', buildReviewBlueprint(kind, nextId));
    setStatus('info', `Создаю черновик обзора #${nextId} на VPS…`);
    await persistNewCanonicalDraft('reviews', draft);
    setStatus('success', `Черновик обзора #${nextId} создан, открыт в редакторе и сохранён на VPS. Переводы появятся только после явной команды «Синхронизировать».`);
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  } finally {
    setBusy(false);
  }
}

function appendArticlePreset(kind) {
  try {
    if (visualSectionSelect.value !== 'articles') {
      throw new Error('Быстрые блоки доступны в разделе «Статьи».');
    }

    const editorEl = document.getElementById('vf-block-editor');
    if (!editorEl) {
      throw new Error('Сначала выберите статью.');
    }

    const preset = ARTICLE_BLOCK_PRESETS[kind];
    if (!preset) {
      throw new Error('Неизвестный шаблон блока.');
    }

    const blocks = collectBlockEditorContent();
    const seed = getFieldValue('vf-imageSeed').trim() || getCreatorInputValue(creatorSeedInput) || `article-${visualEntrySelect.value || 'new'}`;
    const nextBlocks = deepClone(preset).map((block, index) => {
      if (block.type === 'image' && !block.content) {
        return { ...block, content: `${seed}-section-${blocks.length + index + 1}` };
      }
      return block;
    });

    redrawBlockEditor([...blocks, ...nextBlocks]);bindCreatorQualityInputs(buildQualityEntryFromForm('articles'));
    const data = getVisualData();
    const previewEntry = {
      id: Number(visualEntrySelect.value),
      title: getFieldValue('vf-title').trim(),
      excerpt: getFieldValue('vf-excerpt').trim(),
      tags: getFieldValue('vf-tags').split(',').map((tag) => tag.trim()).filter(Boolean),
      imageSeed: getFieldValue('vf-imageSeed').trim(),
      imageUrl: getFieldValue('vf-imageUrl').trim(),
      content: collectBlockEditorContent()
    };
    renderCreatorQuality(data, 'articles', visualLangSelect.value || DEFAULT_LANGUAGE, previewEntry);
    renderContentCommand(data, 'articles', visualLangSelect.value || DEFAULT_LANGUAGE, previewEntry);
    setStatus('success', 'Блоки добавлены. Нажмите «Применить изменения», чтобы записать их в JSON.');
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  }
}

function renderVisualLanguageOptions(data) {
  const options = getLanguageOptions(data);
  const current = DEFAULT_LANGUAGE;   // 17.11.2026: editor is English only

  visualLangSelect.innerHTML = options
    .map((lang) => `<option value="${escapeHtml(lang)}">${escapeHtml(lang)}</option>`)
    .join('');

  if (options.includes(current)) {
    visualLangSelect.value = current;
  } else {
    visualLangSelect.value = DEFAULT_LANGUAGE;
  }
}

function refreshVisualEditor() {
  const data = getVisualData();
  if (!data) {
    return;
  }

  renderVisualLanguageOptions(data);
  const section = visualSectionSelect.value;
  const lang = visualLangSelect.value || DEFAULT_LANGUAGE;
  const entries = getSectionArray(data, section, lang, false);
  const search = visualSearchInput.value.trim().toLowerCase();
  const statusFilter = visualStatusFilter?.value || 'all';
  const sortMode = visualSort?.value || 'updated';
  renderPublicationSummary(data, section);

  // For non-EN languages, build dropdown from ALL EN entries so untranslated ones are visible
  let dropdownEntries;
  if (lang !== DEFAULT_LANGUAGE) {
    const enEntries = getSectionArray(data, section, DEFAULT_LANGUAGE, false);
    const localizedIds = new Set(entries.map(e => Number(e.id)));
    dropdownEntries = enEntries.map(enEntry => {
      const localizedEntry = entries.find(le => Number(le.id) === Number(enEntry.id));
      return {
        id: enEntry.id,
        _entry: localizedEntry || enEntry,
        _hasTranslation: localizedIds.has(Number(enEntry.id)),
        _enTitle: getEntryTitle(section, enEntry)
      };
    });
  } else {
    dropdownEntries = entries.map(entry => ({
      id: entry.id,
      _entry: entry,
      _hasTranslation: true,
      _enTitle: getEntryTitle(section, entry)
    }));
  }

  const filteredDropdown = dropdownEntries.filter((item) => {
      const publicationState = getPublicationState(data, section, item._entry);
      if (statusFilter !== 'all' && publicationState !== statusFilter) return false;
      if (!search) return true;
      const idText = String(item.id || '').toLowerCase();
      const title = getEntryTitle(section, item._entry).toLowerCase();
      const enTitle = item._enTitle.toLowerCase();
      return idText.includes(search) || title.includes(search) || enTitle.includes(search);
  });
  const visibleDropdown = filteredDropdown.slice().sort((a, b) => {
    if (sortMode === 'title') return getEntryTitle(section, a._entry).localeCompare(getEntryTitle(section, b._entry));
    if (sortMode === 'id') return Number(a.id) - Number(b.id);
    if (sortMode === 'status') {
      const order = { draft: 0, scheduled: 1, hidden: 2, live: 3 };
      return (order[getPublicationState(data, section, a._entry)] ?? 9) - (order[getPublicationState(data, section, b._entry)] ?? 9)
        || publicationTimestamp(b._entry) - publicationTimestamp(a._entry);
    }
    return publicationTimestamp(b._entry) - publicationTimestamp(a._entry)
      || Number(b.id) - Number(a.id);
  });

  const optionsHtml = visibleDropdown
    .map((item) => {
      const id = Number(item.id);
      const publicationState = getPublicationState(data, section, item._entry);
      let label = item._hasTranslation
        ? getEntryTitle(section, item._entry)
        : item._enTitle + ' (не переведено)';
      const e = item._entry || {};
      label += ` ${publicationStateIcon(publicationState)} ${publicationStateLabel(publicationState).toUpperCase()}`;
      return `<option value="${id}">#${id} - ${escapeHtml(label)}</option>`;
    })
    .join('');

  visualEntrySelect.innerHTML = optionsHtml;

  if (!dropdownEntries.length) {
    setVisualNotice(`В разделе "${getSectionLabel(section)}" пока нет записей.`, 'info');
    visualFormEl.innerHTML = '';
    renderCreatorQuality(data, section, lang, null);
    renderContentCommand(data, section, lang, null);
    return;
  }

  if (!visibleDropdown.length) {
    setVisualNotice(`По запросу "${search}" ничего не найдено.`, 'info');
    visualFormEl.innerHTML = '';
    renderCreatorQuality(data, section, lang, null);
    renderContentCommand(data, section, lang, null);
    return;
  }

  const desiredId = pendingVisualEntryId !== null ? String(pendingVisualEntryId) : visualEntrySelect.value;
  pendingVisualEntryId = null;

  if (desiredId && visibleDropdown.some((item) => String(item.id) === desiredId)) {
    visualEntrySelect.value = desiredId;
  } else {
    visualEntrySelect.value = String(visibleDropdown[0].id);
  }

  updateAdminToolbarContext();
  renderVisualForm();
  // Setting .value programmatically fires no 'change' event, so the WYSIWYG
  // and Review live-canvases (which reload only on that event) would keep
  // showing whatever entry was open before — e.g. after "create new article"
  // the canvas kept the previous article, and edits typed there landed back
  // on the OLD entry instead of the new one. Sync both canvases directly.
  if (typeof window._wysReload === 'function') window._wysReload();
  if (typeof window._revReload === 'function') window._revReload();
  // Same reasoning applies to Creator Studio's blueprint button group — a
  // programmatic section change (e.g. createReviewFromBlueprint switching
  // to 'reviews') must also refresh which button set is visible.
  updateCreatorStudioForSection();
}

function setVisualNotice(message, type) {
  visualNoticeEl.className = 'visual-notice';
  if (type === 'error') {
    visualNoticeEl.classList.add('error');
  }
  visualNoticeEl.textContent = message;
}

function setVisualNoticeHtml(html, type) {
  visualNoticeEl.className = 'visual-notice';
  if (type === 'error') visualNoticeEl.classList.add('error');
  if (type === 'success') visualNoticeEl.classList.add('success');
  visualNoticeEl.innerHTML = html;
}

function getOptionalString(value) {
  const normalized = String(value || '').trim();
  return normalized || undefined;
}

function isCustomMediaReference(value) {
  return /^(https?:)?\/\//i.test(value) || value.startsWith('/') || value.startsWith('./') || value.startsWith('../') || value.startsWith('data:') || value.startsWith('blob:');
}

function resolvePreviewImageSource(imageUrl, imageSeed) {
  const normalizedUrl = String(imageUrl || '').trim();
  if (normalizedUrl) {
    return normalizedUrl;
  }

  const normalizedSeed = String(imageSeed || '').trim();
  if (!normalizedSeed) {
    return '';
  }

  if (isCustomMediaReference(normalizedSeed)) {
    return normalizedSeed;
  }

  return `https://picsum.photos/seed/${encodeURIComponent(normalizedSeed)}/900/520`;
}

// Scans the currently loaded content (all languages) for references to a
// given image URL — used by the media picker to show "used ×N" badges and
// warn before deleting a photo that's actually in use. Computed on demand
// from editor.value rather than a server-side count, so it stays correct
// against unsaved edits (exactly the moment a delete decision is being made).
// LibraryItem has no image field, so it's intentionally excluded.
function countMediaUsage(url) {
  const norm = String(url || '').trim();
  if (!norm) return { count: 0, refs: [] };
  const data = parseEditorJsonSafe();
  if (!data) return { count: 0, refs: [] };
  const matches = (v) => typeof v === 'string' && v.trim() === norm;
  const refs = [];
  const langs = getLanguageOptions(data);
  ['articles', 'reviews', 'items'].forEach((section) => {
    langs.forEach((lang) => {
      getSectionArray(data, section, lang, false).forEach((entry) => {
        if (matches(entry.imageUrl)) refs.push({ section, id: entry.id, lang });
        if (section === 'articles' && Array.isArray(entry.content)) {
          entry.content.forEach((block) => {
            if (block.type === 'image' && matches(block.content)) refs.push({ section, id: entry.id, lang });
            if (block.type === 'gallery' && Array.isArray(block.content) && block.content.some(matches)) refs.push({ section, id: entry.id, lang });
          });
        }
      });
    });
  });
  return { count: refs.length, refs };
}

function renderPhotoPreviewMarkup(source) {
  const hasSource = Boolean(source);
  return `
    <div class="photo-preview full">
      <p class="form-hint">
        Предпросмотр. Если заполнен URL, на сайте будет использоваться он. Если URL пустой, используется imageSeed.
      </p>
      <img
        id="vf-preview-image"
        src="${hasSource ? escapeHtml(source) : ''}"
        alt="Предпросмотр изображения"
        loading="lazy"
        referrerpolicy="no-referrer"
        ${hasSource ? '' : 'hidden'}
      />
      <div id="vf-preview-empty" class="photo-preview-empty" ${hasSource ? 'hidden' : ''}>
        Добавьте URL фото или imageSeed, чтобы увидеть превью.
      </div>
    </div>
  `;
}

function refreshPhotoPreviewFromInputs() {
  const imageEl = document.getElementById('vf-preview-image');
  const emptyEl = document.getElementById('vf-preview-empty');
  if (!imageEl || !emptyEl) {
    return;
  }

  const source = resolvePreviewImageSource(getFieldValue('vf-imageUrl'), getFieldValue('vf-imageSeed'));
  if (!source) {
    imageEl.setAttribute('hidden', 'hidden');
    imageEl.setAttribute('src', '');
    emptyEl.removeAttribute('hidden');
    return;
  }

  imageEl.setAttribute('src', source);
  imageEl.removeAttribute('hidden');
  emptyEl.setAttribute('hidden', 'hidden');
}

function bindPhotoPreviewInputs() {
  const imageUrlInput = document.getElementById('vf-imageUrl');
  const imageSeedInput = document.getElementById('vf-imageSeed');
  if (!imageUrlInput || !imageSeedInput) {
    return;
  }

  imageUrlInput.addEventListener('input', refreshPhotoPreviewFromInputs);
  imageSeedInput.addEventListener('input', refreshPhotoPreviewFromInputs);
  refreshPhotoPreviewFromInputs();
  bindCoverFocusDrag();
}

// Drag the cover inside its frame to choose which part is shown. The value is
// a CSS object-position ("37% 12%"), the same field the site already reads for
// the article hero, list card and related cards.
function applyCoverFocus(value) {
  const input = document.getElementById('vf-imageFocus');
  if (input) input.value = value;
  ['vf-preview-image', 'vf-focus-card'].forEach((id) => {
    const img = document.getElementById(id);
    if (img) img.style.objectPosition = value || '';
  });
}

function parseCoverFocus(value) {
  const m = String(value || '').match(/(-?\d+(?:\.\d+)?)%\s+(-?\d+(?:\.\d+)?)%/);
  if (m) return { x: Math.min(100, Math.max(0, +m[1])), y: Math.min(100, Math.max(0, +m[2])) };
  const t = String(value || '');
  return { x: /left/.test(t) ? 0 : /right/.test(t) ? 100 : 50, y: /top/.test(t) ? 0 : /bottom/.test(t) ? 100 : 50 };
}

function bindCoverFocusDrag() {
  const frame = document.getElementById('vf-cover-frame');
  const img = document.getElementById('vf-preview-image');
  const reset = document.getElementById('vf-focus-reset');
  const pair = document.getElementById('vf-focus-pair');
  const cardImg = document.getElementById('vf-focus-card');
  if (!frame || !img) return;
  const syncCard = () => {
    if (cardImg) cardImg.src = img.getAttribute('src') || '';
    if (pair) pair.hidden = img.hasAttribute('hidden');
  };
  img.addEventListener('load', syncCard);
  document.getElementById('vf-imageUrl')?.addEventListener('input', () => setTimeout(syncCard, 0));
  syncCard();
  let drag = null;
  frame.addEventListener('pointerdown', (event) => {
    if (img.hasAttribute('hidden') || !img.naturalWidth) return;
    frame.setPointerCapture(event.pointerId);
    drag = { x: event.clientX, y: event.clientY, start: parseCoverFocus(getFieldValue('vf-imageFocus')) };
    frame.classList.add('is-dragging');
    event.preventDefault();
  });
  frame.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const box = frame.getBoundingClientRect();
    // How far the picture overflows the frame on each axis: dragging by that many pixels moves the focus 0 to 100 %.
    const scale = Math.max(box.width / img.naturalWidth, box.height / img.naturalHeight);
    const overX = img.naturalWidth * scale - box.width;
    const overY = img.naturalHeight * scale - box.height;
    const nx = overX > 0.5 ? drag.start.x - ((event.clientX - drag.x) / overX) * 100 : drag.start.x;
    const ny = overY > 0.5 ? drag.start.y - ((event.clientY - drag.y) / overY) * 100 : drag.start.y;
    const cl = (v) => Math.round(Math.min(100, Math.max(0, v)));
    applyCoverFocus(`${cl(nx)}% ${cl(ny)}%`);
  });
  const end = () => { drag = null; frame.classList.remove('is-dragging'); };
  frame.addEventListener('pointerup', end);
  frame.addEventListener('pointercancel', end);
  frame.tabIndex = 0;
  frame.setAttribute('role', 'group');
  frame.setAttribute('aria-label', 'Кадр обложки: перетащите картинку или стрелками');
  frame.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? 10 : 2;
    const d = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[event.key];
    if (!d) return;
    const cur = parseCoverFocus(getFieldValue('vf-imageFocus'));
    const cl = (v) => Math.round(Math.min(100, Math.max(0, v)));
    applyCoverFocus(`${cl(cur.x + d[0])}% ${cl(cur.y + d[1])}%`);
    event.preventDefault();
  });
  reset?.addEventListener('click', () => applyCoverFocus(''));
}

// Gallery items' extra "photos" repeater — shown in the site's read-detail
// view (GalleryItemView) alongside the cover imageUrl above. Reads current
// row values straight from the DOM before every add/remove so in-progress
// edits in other rows survive the redraw, same pattern as the block editor's
// gallery/checklist/poll repeaters.
function renderGalleryPhotosRepeaterMarkup(photos) {
  if (!photos.length) {
    return '<p class="form-hint">Доп. фото нет — в просмотре покажется только обложка.</p>';
  }
  return photos.map((photo, i) => `
    <div class="vf-photo-row" style="display:flex;gap:8px;align-items:flex-start;margin-bottom:8px;">
      <input class="vf-photo-url" placeholder="URL фото" value="${escapeHtml(photo.url || '')}" style="flex:2;min-width:0" />
      <input class="vf-photo-caption" placeholder="Подпись (необязательно)" value="${escapeHtml(photo.caption || '')}" style="flex:1;min-width:0" />
      <button type="button" class="btn btn-sm" onclick="uploadGalleryPhotoRow(${i})" title="Загрузить с ПК">📁</button>
      <button type="button" class="block-action-btn danger" onclick="removeGalleryPhotoRow(${i})" title="Удалить"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
    </div>
  `).join('');
}

function readGalleryPhotoRows() {
  return Array.from(document.querySelectorAll('#vf-photos-repeater .vf-photo-row')).map((row) => ({
    url: row.querySelector('.vf-photo-url')?.value || '',
    caption: row.querySelector('.vf-photo-caption')?.value || ''
  }));
}

function redrawGalleryPhotosRepeater(photos) {
  const container = document.getElementById('vf-photos-repeater');
  if (container) container.innerHTML = renderGalleryPhotosRepeaterMarkup(photos);
}

window.addGalleryPhotoRow = function() {
  const photos = readGalleryPhotoRows();
  photos.push({ url: '', caption: '' });
  redrawGalleryPhotosRepeater(photos);
};

window.removeGalleryPhotoRow = function(index) {
  const photos = readGalleryPhotoRows();
  photos.splice(index, 1);
  redrawGalleryPhotosRepeater(photos);
};

window.uploadGalleryPhotoRow = async function(index) {
  const fileInput = document.getElementById('vf-photo-upload-input');
  if (!fileInput) return;
  fileInput.onchange = async () => {
    const file = fileInput.files && fileInput.files[0];
    fileInput.value = '';
    if (!file) return;
    try {
      const url = await uploadImageReturnUrl(file);
      const photos = readGalleryPhotoRows();
      if (photos[index]) {
        photos[index].url = url;
        redrawGalleryPhotosRepeater(photos);
        showToast('success', 'Фото загружено — URL подставлен.');
      }
    } catch (e) {
      showToast('error', getErrorMessage(e));
    }
  };
  fileInput.click();
};

// Shared draft/publishAt fields for the classic (non-canvas) forms — Items,
// LibraryItems, and Reviews' plain-form fallback all reuse this markup.
function renderDraftFieldsMarkup(entry) {
  return `
    <div class="entry-draft-fields full">
      <label class="checkbox-label" for="vf-draft"><input id="vf-draft" type="checkbox" ${entry.draft ? 'checked' : ''} /> Черновик (скрыт с сайта)</label>
      <label>Отложенная публикация (скрыта до этого момента)<input id="vf-publishAt" type="datetime-local" value="${escapeHtml(isoToLocalInput(entry.publishAt))}" /></label>
    </div>
  `;
}

// One byline component for every classic editor.  The public page still gets
// a plain `author` string, while `authorId` keeps the durable connection to
// the registry card (photo, role and translations can evolve independently).
function getRegistryAuthors(data) {
  return (Array.isArray(data?.authors) ? data.authors : [])
    .filter((author) => author && author.id)
    .slice()
    .sort((a, b) => String(a.name || a.id).localeCompare(String(b.name || b.id), 'ru'));
}

function renderRegistryAuthorBlock(data, entry, options = {}) {
  const authors = getRegistryAuthors(data);
  const selected = authors.find((author) => author.id === entry?.authorId) || null;
  const context = options.context || 'материала';
  const optionsMarkup = ['<option value="">— Вручную, без карточки автора —</option>']
    .concat(authors.map((author) => `<option value="${escapeHtml(author.id)}" ${author.id === entry?.authorId ? 'selected' : ''}>${escapeHtml(author.name || author.id)}${author.active === false ? ' · скрыт в команде' : ''}</option>`))
    .join('');
  const portrait = selected?.photoUrl
    ? `<img src="${escapeHtml(selected.photoUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer" />`
    : `<span aria-hidden="true">${escapeHtml((selected?.name || entry?.author || '?').trim().charAt(0).toUpperCase() || '?')}</span>`;
  const selectedText = selected
    ? `${escapeHtml(selected.name || '')}${selected.role ? `<small>${escapeHtml(selected.role)}</small>` : ''}`
    : '<span class="registry-author-empty">Карточка автора пока не выбрана</span>';

  return `
    <section class="registry-author-block full" data-registry-author-block>
      <div class="registry-author-heading">
        <span>Подпись ${escapeHtml(context)}</span>
        <strong>Автор публикации</strong>
        <p>Выберите автора из реестра. Имя и роль подставятся автоматически; при сохранении останется и связь с карточкой автора.</p>
      </div>
      <div class="registry-author-grid">
        <label class="registry-author-select">
          <span>Автор из реестра</span>
          <select id="vf-authorId">${optionsMarkup}</select>
        </label>
        <div class="registry-author-summary" data-registry-author-summary>
          <div class="registry-author-avatar">${portrait}</div>
          <div>${selectedText}</div>
        </div>
        <label>
          <span>Имя в публикации</span>
          <input id="vf-author" value="${escapeHtml(entry?.author || '')}" placeholder="Имя автора" />
        </label>
        <label>
          <span>Роль / credit</span>
          <input id="vf-role" value="${escapeHtml(entry?.role || '')}" placeholder="Автор, фотограф, contributing editor…" />
        </label>
      </div>
    </section>
  `;
}

function bindRegistryAuthorBlock(data) {
  const select = document.getElementById('vf-authorId');
  if (!select) return;
  select.addEventListener('change', () => {
    const author = getRegistryAuthors(data).find((item) => item.id === select.value);
    if (!author) return; // manual byline: retain what the editor already typed
    const authorInput = document.getElementById('vf-author');
    const roleInput = document.getElementById('vf-role');
    if (authorInput) {
      authorInput.value = author.name || '';
    }
    if (roleInput) {
      roleInput.value = author.role || '';
    }
  });
  // A manually changed name is a deliberate free-form byline, not an alias
  // for the previously selected registry author.
  document.getElementById('vf-author')?.addEventListener('input', () => {
    if (select.value) select.value = '';
  });
}

function renderVisualForm() {
  const data = getVisualData();
  if (!data) {
    return;
  }

  const section = visualSectionSelect.value;
  const lang = visualLangSelect.value || DEFAULT_LANGUAGE;
  updateAdminToolbarContext();
  // The modern Editor.js editor only applies to articles; tear it down otherwise.
  if (section !== 'articles') unmountModernEditor();
  const entries = getSectionArray(data, section, lang, false);

  if (!entries.length) {
    visualFormEl.innerHTML = '';
    renderCreatorQuality(data, section, lang, null);
    renderContentCommand(data, section, lang, null);
    return;
  }

  const selectedId = Number(visualEntrySelect.value);
  let entry = entries.find((item) => Number(item.id) === selectedId);

  // If entry not found in localized collection, check if it exists in EN
  if (!entry && lang !== DEFAULT_LANGUAGE) {
    const enEntries = getSectionArray(data, section, DEFAULT_LANGUAGE, false);
    const enEntry = enEntries.find((item) => Number(item.id) === selectedId);
    if (enEntry) {
      setVisualNotice(`Запись #${selectedId} ещё не переведена на ${lang}. Нажмите «Копия из EN», чтобы создать перевод.`, 'info');
      // Show the EN content as read-only preview
      entry = enEntry;
    }
  }

  if (!entry) {
    entry = entries[0];
  }

  if (!entry) {
    visualFormEl.innerHTML = '';
    renderCreatorQuality(data, section, lang, null);
    renderContentCommand(data, section, lang, null);
    return;
  }

  setVisualNotice(`Редактируется: ${getSectionLabel(section)} / #${entry.id} / язык ${lang}`, 'info');
  renderCreatorQuality(data, section, lang, entry);
  renderContentCommand(data, section, lang, entry);

  if (section === 'items') {
    const previewSource = resolvePreviewImageSource(entry.imageUrl, entry.imageSeed);
    const isPicsOfWeekCard = entry.picsOfWeek === true;
    const homepageCategoryOptions = (window._homepageCategories ? window._homepageCategories(data) : []).map((category) => `<option value="${escapeHtml(category.id)}" ${entry.homeCategory === category.id ? 'selected' : ''}>${escapeHtml(category.label)}</option>`).join('');
    visualFormEl.innerHTML = `
      <label>Внутренний ID медиа<input id="vf-id" value="${escapeHtml(entry.id)}" disabled /></label>
      ${isPicsOfWeekCard
        ? `<label>Pics ID<input id="vf-picsId" value="${escapeHtml(picsIdFor(entry))}" disabled /></label>`
        : '<div class="form-hint">Медиа статьи: это не карточка Daily Picks и не попадает в подборку на главной.</div>'}
      <label>FIG<input id="vf-fig" value="${escapeHtml(entry.fig || '')}" /></label>
      <label class="full">Заголовок исходной записи<input id="vf-title" value="${escapeHtml(entry.title || '')}" /></label>
      <label class="full">Подзаголовок исходной записи<input id="vf-subtitle" value="${escapeHtml(entry.subtitle || '')}" /></label>
      <label class="full">Описание исходной записи<textarea id="vf-description">${escapeHtml(entry.description || '')}</textarea></label>
      ${isPicsOfWeekCard ? `
        <label>Категория Daily Picks<select id="vf-homeCategory"><option value="">Выберите категорию</option>${homepageCategoryOptions}</select></label>
        <label>Метка на изображении<input id="vf-homeLabel" value="${escapeHtml(entry.homeLabel || '')}" placeholder="Необязательная подпись" /></label>
        <div class="full homepage-work-fields">
          <div class="homepage-work-fields-head"><strong>Текст карточки на главной · Daily Picks</strong><span>Это самостоятельная работа, а не материал журнала. Пустые поля наследуют базовый текст; после правки синхронизируйте 7 языков.</span></div>
          <label>Название работы<input id="vf-homeTitle" value="${escapeHtml(entry.homeTitle || '')}" placeholder="Название работы" /></label>
          <label>Короткая строка<input id="vf-homeSubtitle" value="${escapeHtml(entry.homeSubtitle || '')}" placeholder="Автор · год · материал" /></label>
          <label class="full">Описание работы<textarea id="vf-homeDescription" placeholder="Короткое описание изображения">${escapeHtml(entry.homeDescription || '')}</textarea></label>
          <label>Автор / источник<input id="vf-homeCredit" value="${escapeHtml(entry.homeCredit || '')}" placeholder="Artist · museum / archive" /></label>
          <label>Источник изображения<input id="vf-homeSourceUrl" value="${escapeHtml(entry.homeSourceUrl || '')}" placeholder="https://…" /></label>
        </div>
      ` : ''}
      <div class="full homepage-image-editor" style="margin-bottom:4px">
        <div class="homepage-work-fields-head"><strong>${isPicsOfWeekCard ? 'Главное фото карточки' : 'Изображение записи'}</strong><span>${isPicsOfWeekCard ? 'Это изображение увидит посетитель в Daily Picks. Вставьте URL или загрузите файл — превью обновится сразу.' : 'Изображение остаётся частью этой записи и никогда не будет автоматически показано в Daily Picks.'}</span></div>
        ${renderPhotoPreviewMarkup(previewSource)}
        <label class="homepage-image-url-field">URL фото<input id="vf-imageUrl" value="${escapeHtml(entry.imageUrl || '')}" placeholder="https://… или /images/…" /></label>
        <div class="homepage-image-editor-actions"><button id="vf-img-upload-btn" class="btn btn-sm" type="button">${adminIcon('upload')}<span class="btn-label">Загрузить файл</span></button><a class="btn btn-sm" href="../" target="_blank" rel="noreferrer"><span class="btn-label">Проверить на главной</span>${adminIcon('external')}</a></div>
        <input id="vf-img-upload-input" type="file" accept="image/*" hidden />
      </div>
      <label class="full">imageSeed (если URL пустой)<input id="vf-imageSeed" value="${escapeHtml(entry.imageSeed || '')}" /></label>
      <div class="full">
        <span class="toolbar-field-label" style="display:block;margin-bottom:6px;">Доп. фото для просмотра «read» (необязательно, с подписями)</span>
        <div id="vf-photos-repeater">${renderGalleryPhotosRepeaterMarkup(entry.images || [])}</div>
        <button type="button" class="btn btn-sm" onclick="addGalleryPhotoRow()" style="margin-top:4px;">+ Добавить фото</button>
        <input id="vf-photo-upload-input" type="file" accept="image/*" hidden />
      </div>
      ${renderDraftFieldsMarkup(entry)}
      ${renderRegistryAuthorBlock(data, entry, { context: 'медиа' })}
    `;
    bindPhotoPreviewInputs();
    bindUploadButton('vf-img-upload-btn', 'vf-img-upload-input', 'vf-imageUrl', () => {
      document.getElementById('vf-imageUrl')?.dispatchEvent(new Event('input'));
    });
    bindRegistryAuthorBlock(data);
    bindCreatorQualityInputs(entry);
    return;
  }

  if (section === 'reviews') {
    const revImg = (entry.imageUrl || '').trim();
    visualFormEl.innerHTML = `
      <label>ID<input id="vf-id" value="${escapeHtml(entry.id)}" disabled /></label>
      <label>Категория<input id="vf-category" value="${escapeHtml(entry.category || '')}" placeholder="Food / Books / Stay…" /></label>
      <label class="checkbox-label" style="align-self:end" for="vf-featured"><input id="vf-featured" type="checkbox" ${entry.featured ? 'checked' : ''} /> Featured — первым в разделе</label>
      <label class="full">Заголовок<input id="vf-title" value="${escapeHtml(entry.title || '')}" /></label>
      <label class="full">Тема (что обозревается)<input id="vf-subject" value="${escapeHtml(entry.subject || '')}" /></label>
      <label class="full">Вердикт (одна строка-вывод)<input id="vf-verdict" value="${escapeHtml(entry.verdict || '')}" /></label>
      <label class="full">Плюсы (по одному на строку)<textarea id="vf-pros">${escapeHtml(Array.isArray(entry.pros) ? entry.pros.join('\n') : '')}</textarea></label>
      <label class="full">Минусы (по одному на строку)<textarea id="vf-cons">${escapeHtml(Array.isArray(entry.cons) ? entry.cons.join('\n') : '')}</textarea></label>
      <label>Мета (локация/цена/год)<input id="vf-meta" value="${escapeHtml(entry.meta || '')}" /></label>
      <label>Ссылка (необязательно)<input id="vf-link" value="${escapeHtml(entry.link || '')}" placeholder="https://…" /></label>
      <label>Дата (необязательно)<input id="vf-date" value="${escapeHtml(entry.date || '')}" /></label>
      <input type="hidden" id="vf-imageUrl" value="${escapeHtml(entry.imageUrl || '')}" />
      <div class="full" style="margin-bottom:4px">
        <div class="photo-preview" style="margin-bottom:8px">
          <img id="vf-rev-preview" src="${revImg ? escapeHtml(revImg) : ''}" alt="Превью обложки" loading="lazy" referrerpolicy="no-referrer" ${revImg ? '' : 'hidden'} />
          <div id="vf-rev-preview-empty" class="photo-preview-empty" ${revImg ? 'hidden' : ''}>Обложка не выбрана</div>
        </div>
        <button id="vf-rev-upload-btn" class="btn btn-sm" type="button">${adminIcon('upload')}<span class="btn-label">Загрузить фото обложки</span></button>
        <input id="vf-rev-upload-input" type="file" accept="image/*" hidden />
      </div>
      ${renderDraftFieldsMarkup(entry)}
      ${renderRegistryAuthorBlock(data, entry, { context: 'обзора' })}
    `;
    const refreshRevPreview = () => {
      const img = document.getElementById('vf-rev-preview');
      const empty = document.getElementById('vf-rev-preview-empty');
      const url = (document.getElementById('vf-imageUrl')?.value || '').trim();
      if (!img || !empty) return;
      if (url) { img.src = url; img.removeAttribute('hidden'); empty.setAttribute('hidden', 'hidden'); }
      else { img.setAttribute('hidden', 'hidden'); img.src = ''; empty.removeAttribute('hidden'); }
    };
    document.getElementById('vf-imageUrl')?.addEventListener('input', refreshRevPreview);
    bindUploadButton('vf-rev-upload-btn', 'vf-rev-upload-input', 'vf-imageUrl', refreshRevPreview);
    bindRegistryAuthorBlock(data);
    bindCreatorQualityInputs(entry);
    return;
  }

  if (section === 'libraryItems') {
    visualFormEl.innerHTML = `
      <label>ID<input id="vf-id" value="${escapeHtml(entry.id)}" disabled /></label>
      <label>Тип<input id="vf-type" value="${escapeHtml(entry.type || '')}" /></label>
      <label class="full">Название<input id="vf-title" value="${escapeHtml(entry.title || '')}" /></label>
      <label class="full">PDF URL<input id="vf-url" placeholder="https://..." value="${escapeHtml(entry.url || '')}" /></label>
      <label>Размер<input id="vf-size" value="${escapeHtml(entry.size || '')}" /></label>
      <label>Год<input id="vf-year" value="${escapeHtml(entry.year || '')}" /></label>
      ${renderDraftFieldsMarkup(entry)}
      ${renderRegistryAuthorBlock(data, entry, { context: 'материала библиотеки' })}
    `;
    bindRegistryAuthorBlock(data);
    bindCreatorQualityInputs(entry);
    return;
  }

  const previewSource = resolvePreviewImageSource(entry.imageUrl, entry.imageSeed);
  const hasSource = Boolean(previewSource);
  visualFormEl.innerHTML = `
    <div class="editor-canvas-layout">
      <!-- MAIN CANVAS -->
      <div class="editor-main-canvas">
        <div class="style-helper-card">
          <div class="style-helper-head">
            <strong>Как менять стиль текста</strong>
            <span>Работает сразу в блоке, без обходных приемов</span>
          </div>
          <div class="style-helper-grid">
            <span><b>Обычный текст</b> – блок Paragraph. Вставка очищается автоматически: чужой шрифт, размер и цвет из Word/Instagram не должны переноситься в статью.</span>
            <span><b>Заголовок</b> – добавьте блок Heading, а не увеличивайте Paragraph вручную. Так сайт сохранит правильный шрифт, размер и SEO-структуру. Название раздела – H2; в интервью H3 рисуется как вопрос (мелкая строка с полосой слева).</span>
            <span><b>Переводы</b> – текущий язык становится источником. «Сохранить + языки» одновременно переводит текст, сохраняет абзацы, ссылки, фото и порядок блоков во всех версиях.</span>
          </div>
        </div>
        <input id="vf-title" class="canvas-title" placeholder="Заголовок статьи..." value="${escapeHtml(entry.title || '')}" />
        <textarea id="vf-excerpt" class="canvas-excerpt" placeholder="Введите краткое описание (лид) статьи...">${escapeHtml(entry.excerpt || '')}</textarea>
        <div class="vf-quick-insert"><button type="button" id="vf-insert-photo" class="btn btn-sm">▣ Добавить фото</button></div>
        <p class="vf-header-hint" id="vf-header-hint" role="status" hidden></p>
        <div class="block-editor" id="vf-block-editor"></div>
      </div>

      <!-- META SIDEBAR -->
      <div class="editor-meta-sidebar">
        <!-- Cover Preview Box -->
        <div class="canvas-cover-preview" id="vf-cover-frame" data-focusable="1">
          <img id="vf-preview-image" src="${hasSource ? escapeHtml(previewSource) : ''}" ${!hasSource ? 'hidden' : ''} draggable="false" style="${entry.imageFocus ? `object-position:${escapeHtml(entry.imageFocus)}` : ''}" />
          <div id="vf-preview-empty" class="canvas-cover-empty" ${hasSource ? 'hidden' : ''}>
            <span style="font-size:2rem;margin-bottom:4px">🖼️</span>
            <span>Нет обложки</span>
          </div>
        </div>

        <div class="meta-field-group">
          <label>URL обложки</label>
          <div style="display:flex;gap:4px;">
            <input id="vf-imageUrl" placeholder="https://..." value="${escapeHtml(entry.imageUrl || '')}" style="flex:1" />
            <button id="vf-img-upload-btn" class="btn btn-sm" type="button" title="Загрузить с ПК" style="padding:4px 8px;font-size:.8rem;">📁</button>
            <input id="vf-img-upload-input" type="file" accept="image/*" hidden />
          </div>
        </div>

        <div class="meta-field-group">
          <label>imageSeed (если URL пуст)</label>
          <input id="vf-imageSeed" value="${escapeHtml(entry.imageSeed || '')}" placeholder="visual-seed..." />
        </div>

        <div style="display:flex;gap:12px;width:100%;">
          <div class="meta-field-group" style="width:60px;">
            <label>ID</label>
            <input id="vf-id" value="${escapeHtml(entry.id)}" disabled style="background:var(--bg);opacity:0.7;padding:8px 4px;text-align:center;" />
          </div>
          <div class="meta-field-group" style="flex:1;">
            <label>Дата</label>
            <input id="vf-date" value="${escapeHtml(entry.date || '')}" placeholder="Mar 14, 2026" />
          </div>
        </div>

        <div class="meta-field-group cover-focus-group">
          <label>Кадр обложки</label>
          <button type="button" class="btn btn-sm cover-focus-reset" id="vf-focus-reset">Центр</button>
          <input id="vf-imageFocus" type="hidden" value="${escapeHtml(entry.imageFocus || '')}" />
          <div class="cover-focus-pair" id="vf-focus-pair" ${hasSource ? '' : 'hidden'}>
            <div class="cover-focus-thumb is-card"><img id="vf-focus-card" src="${hasSource ? escapeHtml(previewSource) : ''}" alt="" draggable="false" style="${entry.imageFocus ? `object-position:${escapeHtml(entry.imageFocus)}` : ''}" /></div>
            <span>Карточка</span>
          </div>
        </div>

        <div class="meta-field-group">
          <label>Категория</label>
          <input id="vf-category" value="${escapeHtml(entry.category || '')}" placeholder="Culture, Travel..." />
        </div>

        <div class="meta-field-group">
          <label>Подкатегория</label>
          <input id="vf-subcategory" value="${escapeHtml(entry.subcategory || '')}" placeholder="Essay..." />
        </div>

        <div class="meta-field-group">
          <label>Теги (через запятую)</label>
          <input id="vf-tags" value="${escapeHtml(Array.isArray(entry.tags) ? entry.tags.join(', ') : '')}" placeholder="tag1, tag2..." />
        </div>
      </div>
    </div>
    ${renderRegistryAuthorBlock(data, entry, { context: 'статьи' })}
  `;
  bindPhotoPreviewInputs();
  bindUploadButton('vf-img-upload-btn', 'vf-img-upload-input', 'vf-imageUrl', () => {
    document.getElementById('vf-imageUrl')?.dispatchEvent(new Event('input'));
  });
  bindRegistryAuthorBlock(data);
  // Articles use the modern Editor.js block editor.
  mountModernEditor(entry.content || []);
  bindCreatorQualityInputs(entry);
}

function getFieldValue(id) {
  const element = document.getElementById(id);
  if (!element) {
    return '';
  }
  return element.value;
}

// Applies draft/publishAt from the shared classic-form fields (Items,
// LibraryItems, Reviews) onto `next` in place, using the delete-when-unset
// convention (matches the WYSIWYG drawers, keeps "live" entries field-free).
function applyDraftFieldsFromForm(next) {
  const draftEl = document.getElementById('vf-draft');
  if (draftEl?.checked) next.draft = true; else delete next.draft;
  const pv = document.getElementById('vf-publishAt')?.value;
  if (pv) next.publishAt = new Date(pv).toISOString(); else delete next.publishAt;
}

// Daily Picks keeps its own editorial fields, but an empty field should
// never leave a card without a title or description. Store the inherited value
// explicitly so new cards, translated copies and archive snapshots all keep the
// same source-of-truth even when the homepage is edited later.
function inheritHomepageFields(next) {
  if (!next || typeof next !== 'object') return next;
  if (!String(next.homeTitle || '').trim()) next.homeTitle = String(next.title || '').trim();
  if (!String(next.homeSubtitle || '').trim()) next.homeSubtitle = String(next.subtitle || '').trim();
  if (!String(next.homeDescription || '').trim()) next.homeDescription = String(next.description || '').trim();
  return next;
}

// Reads the current classic-form fields into a full replacement entity for
// `section`, based on `current` (spread first so untouched fields survive).
// Shared by applyVisualChanges() (writes into the whole-document textarea)
// and saveCurrentEntryOnly() (PATCHes just this one entity to the server).
function buildEntryFromVisualForm(section, current) {
  let next = { ...current };

  if (section === 'items') {
    const isPicsOfWeekCard = current?.picsOfWeek === true;
    const photos = readGalleryPhotoRows()
      .map((p) => ({ url: p.url.trim(), caption: p.caption.trim() }))
      .filter((p) => p.url)
      .map((p) => (p.caption ? p : { url: p.url }));
    next = {
      ...next,
      fig: getFieldValue('vf-fig').trim(),
      title: getFieldValue('vf-title').trim(),
      subtitle: getFieldValue('vf-subtitle').trim(),
      description: getFieldValue('vf-description').trim(),
      imageSeed: getFieldValue('vf-imageSeed').trim(),
      imageUrl: getOptionalString(getFieldValue('vf-imageUrl')),
      author: getOptionalString(getFieldValue('vf-author')),
      authorId: getOptionalString(getFieldValue('vf-authorId')),
      role: getOptionalString(getFieldValue('vf-role')),
      ...(isPicsOfWeekCard ? {
        homeCategory: getOptionalString(getFieldValue('vf-homeCategory')),
        homeLabel: getOptionalString(getFieldValue('vf-homeLabel')),
        homeTitle: getOptionalString(getFieldValue('vf-homeTitle')),
        homeSubtitle: getOptionalString(getFieldValue('vf-homeSubtitle')),
        homeDescription: getOptionalString(getFieldValue('vf-homeDescription')),
        homeCredit: getOptionalString(getFieldValue('vf-homeCredit')),
        homeSourceUrl: getOptionalString(getFieldValue('vf-homeSourceUrl')),
      } : {}),
      images: photos.length ? photos : undefined
    };
    applyDraftFieldsFromForm(next);
    if (isPicsOfWeekCard) inheritHomepageFields(next);
  } else if (section === 'reviews') {
    const lines = (id) => getFieldValue(id).split('\n').map((s) => s.trim()).filter(Boolean);
    // NOTE: 'content' is managed by the WYSIWYG review canvas (initReviewCanvas),
    // not by the classic form. We intentionally keep `next.content` from the spread.
    next = {
      ...next,
      title: getFieldValue('vf-title').trim(),
      subject: getFieldValue('vf-subject').trim(),
      author: getFieldValue('vf-author').trim(),
      authorId: getOptionalString(getFieldValue('vf-authorId')),
      role: getOptionalString(getFieldValue('vf-role')),
      category: getOptionalString(getFieldValue('vf-category')),
      verdict: getOptionalString(getFieldValue('vf-verdict')),
      pros: lines('vf-pros'),
      cons: lines('vf-cons'),
      meta: getOptionalString(getFieldValue('vf-meta')),
      link: getOptionalString(getFieldValue('vf-link')),
      date: getOptionalString(getFieldValue('vf-date')),
      imageUrl: getOptionalString(getFieldValue('vf-imageUrl')),
      featured: Boolean(document.getElementById('vf-featured')?.checked)
    };
    applyDraftFieldsFromForm(next);
  } else if (section === 'libraryItems') {
    next = {
      ...next,
      title: getFieldValue('vf-title').trim(),
      type: getFieldValue('vf-type').trim(),
      size: getFieldValue('vf-size').trim(),
      url: getFieldValue('vf-url').trim(),
      year: getFieldValue('vf-year').trim(),
      author: getOptionalString(getFieldValue('vf-author')),
      authorId: getOptionalString(getFieldValue('vf-authorId')),
      role: getOptionalString(getFieldValue('vf-role'))
    };
    applyDraftFieldsFromForm(next);
  } else {
    const parsedContent = collectBlockEditorContent();

    const tags = getFieldValue('vf-tags')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    next = {
      ...next,
      title: getFieldValue('vf-title').trim(),
      author: getFieldValue('vf-author').trim(),
      authorId: getOptionalString(getFieldValue('vf-authorId')),
      role: getFieldValue('vf-role').trim() || undefined,
      date: getFieldValue('vf-date').trim(),
      excerpt: getFieldValue('vf-excerpt').trim(),
      category: getFieldValue('vf-category').trim(),
      subcategory: getFieldValue('vf-subcategory').trim() || undefined,
      tags,
      imageSeed: getFieldValue('vf-imageSeed').trim(),
      imageUrl: getOptionalString(getFieldValue('vf-imageUrl')),
      imageFocus: getOptionalString(getFieldValue('vf-imageFocus')),
      content: parsedContent
    };
  }

  return next;
}

// Article and review canvases are the actual editing surfaces. The old hidden
// form remains only as a compatibility fallback for the remaining sections.
// Reading that hidden form after somebody has typed in a live canvas was the
// source of an especially damaging failure: a click on "Save" could put the
// previous values back into a new record. Flush the active canvas first and
// then save the entry which is already in the canonical editor JSON.
async function flushActiveEditorialCanvas() {
  if (window.__modernEditorActive) await flushModernEditor();
  if (typeof window._wysFlush === 'function') window._wysFlush();
  if (typeof window._revFlush === 'function') window._revFlush();
}

function usesLiveEditorialCanvas(section) {
  return (section === 'articles' && window.__wysEditorActive === true)
    || (section === 'reviews' && window.__reviewEditorActive === true);
}

async function applyVisualChanges() {
  try {
    setBusy(true);
    await flushActiveEditorialCanvas();
    const data = parseEditorJson();
    const section = visualSectionSelect.value;
    const lang = visualLangSelect.value || DEFAULT_LANGUAGE;
    const entries = getSectionArray(data, section, lang, lang !== DEFAULT_LANGUAGE);

    if (!entries.length) {
      throw new Error('Нет записей для редактирования.');
    }

    const selectedId = Number(visualEntrySelect.value);
    const entryIndex = entries.findIndex((item) => Number(item.id) === selectedId);
    if (entryIndex === -1) {
      throw new Error('Не найдена выбранная запись.');
    }

    const current = entries[entryIndex];
    const next = usesLiveEditorialCanvas(section)
      ? deepClone(current)
      : buildEntryFromVisualForm(section, current);

    entries[entryIndex] = next;
    const syncedLangs = section === 'articles' || section === 'items'
      ? await translateEntryToAllLanguages(data, section, lang, next, {
          statusPrefix: `Обновляю переводы #${selectedId}`
        })
      : await syncMissingEntryLanguages(data, section, lang, next);
    pendingVisualEntryId = selectedId;
    setEditorData(data);
    const syncNote = section === 'articles' || section === 'items'
      ? formatLanguageSyncNote(syncedLangs, 'Языки обновлены')
      : formatLanguageSyncNote(syncedLangs, 'Недостающие языки созданы');
    const statusType = getLanguageSyncFailures(syncedLangs).length ? 'info' : 'success';
    setStatus(statusType, `Запись #${selectedId} обновлена (${getSectionLabel(section)} / ${lang}).${syncNote}`);
    showLanguageSyncReport({
      selectedId,
      section,
      sourceLang: lang,
      savedToServer: false,
      syncResult: syncedLangs,
      actionLabel: 'Запись обновлена'
    });
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  } finally {
    setBusy(false);
  }
}

// ─── Per-entity save: PATCH one record instead of the whole document ─────────
// Fast path for sections with no autopublish safety net (Items, LibraryItems,
// Reviews' classic-form fallback). Fetches the current version right before
// writing so a stale save surfaces as a clear "someone else saved" message
// instead of silently losing an edit.
const CONTENT_META_API = `${CONTENT_API_BASE}/meta`;

/* ВЫ СМОТРИТЕ СТАРУЮ КОПИЮ.

   Панель держит контент в памяти вкладки и до сих пор никак не узнавала, что
   на сервере он изменился. Правки из другой вкладки, из Mini App или ботом
   оставались невидимыми: список статей продолжал показывать удалённые
   черновики и прежние заголовки, и редактор работал с копией, которой уже нет.
   Хуже: сохранение из такой копии могло вернуть удалённое обратно.

   Версия контента у сервера уже есть (её спрашивают при сохранении ради
   проверки конфликта) — надо всего лишь запомнить свою и сравнивать. */
let loadedContentVersion = null;
/* Для защиты от сохранения устаревшей копии: серверное время последней
   загрузки «с VPS» и штампы, которые сервер выдал этой вкладке за её же
   сохранения. Сервер сравнивает их с датой записи и отказывает (412), если
   запись после этого менял кто-то другой. updatedAt самой записи для этого не
   годится: админка ставит его сама при каждой правке. Черновик, поднятый из
   памяти браузера, отметку не получает: его сохранение сервер не примет, пока
   не нажато «Загрузить с VPS». */
let loadedContentModified = null;
const ownEntityStamps = new Map();

async function rememberLoadedVersion() {
  if (contentVersionOfLoad) loadedContentVersion = contentVersionOfLoad;
  try {
    const res = await fetch(CONTENT_META_API, { cache: 'no-store' });
    const meta = await res.json().catch(() => null);
    /* Версия берётся от самой загруженной копии: если открыта копия с диска, а
       на сервере уже новее, панель обязана это знать, а не принять серверную
       версию за свою. */
    if (contentVersionOfLoad) {
      loadedContentVersion = contentVersionOfLoad;
      if (meta && meta.version === contentVersionOfLoad && meta.modified) loadedContentModified = meta.modified;
    } else {
      if (meta && meta.version) loadedContentVersion = meta.version;
      if (meta && meta.modified) loadedContentModified = meta.modified;
    }
    ownEntityStamps.clear();
    hideStaleContentBanner();
  } catch { /* нет сети — просто не обновляем отметку */ }
}

function hideStaleContentBanner() {
  const el = document.getElementById('staleContentBanner');
  if (el) el.remove();
}

function showStaleContentBanner() {
  if (document.getElementById('staleContentBanner')) return;
  const el = document.createElement('div');
  el.id = 'staleContentBanner';
  el.className = 'stale-banner';
  el.innerHTML =
    '<span><strong>Контент на сервере изменился.</strong> Вы смотрите копию, ' +
    'загруженную раньше: удалённые записи могут быть ещё видны, а новые — отсутствовать.</span>' +
    '<button class="btn btn-sm btn-primary" type="button" id="staleReloadBtn">Загрузить свежий</button>';
  document.body.appendChild(el);
  const btn = document.getElementById('staleReloadBtn');
  if (btn) btn.addEventListener('click', () => { hideStaleContentBanner(); void loadFromGitHub(); });
}

/* Сравнение вызывается из пульса: он и так спрашивает /content/meta каждые
   двадцать секунд, второй таймер ради того же ответа не нужен. */
function checkContentFreshness(serverVersion) {
  if (!serverVersion || !loadedContentVersion) return;
  if (serverVersion === loadedContentVersion) { hideStaleContentBanner(); return; }
  showStaleContentBanner();
}

/* Пульс живёт только на вкладке мониторинга, а устаревшую копию обычно видят
   совсем в другом месте — в списке статей. Поэтому проверка висит ещё и на
   событиях: переключение раздела и возврат в окно. Это не опрос по таймеру:
   спрашиваем ровно тогда, когда человек снова смотрит на данные, и ответ
   весит сто двадцать байт. */
let freshnessCheckAt = 0;
async function checkContentFreshnessNow() {
  if (!loadedContentVersion) return;
  // Не чаще раза в 15 с: переключение вкладок бывает частым, а ответ один и тот же.
  if (Date.now() - freshnessCheckAt < 15000) return;
  freshnessCheckAt = Date.now();
  try {
    const res = await fetch(CONTENT_META_API, { cache: 'no-store' });
    const meta = await res.json().catch(() => null);
    if (meta && meta.version) checkContentFreshness(meta.version);
  } catch { /* сеть отвалилась — молчим, это ловит пульс */ }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') void checkContentFreshnessNow();
});
window.addEventListener('focus', () => { void checkContentFreshnessNow(); });
const CONTENT_ENTITY_API = `${CONTENT_API_BASE}/entity`;
async function saveEntityToServer(section, lang, entity, options = {}) {
  const pw = getAdminPassword();
  if (!pw) throw new Error('Нет пароля редакции — войдите заново.');
  const serverEntity = normalizeEntityForServer(section, entity);
  const retries = Number.isInteger(options.retries) ? options.retries : 2;
  const stampKey = `${lang || ''}|${section}|${serverEntity.id}`;

  // The live article/review canvas and the toolbar can both save legitimately
  // within one second. Retry a fresh version check instead of treating this
  // ordinary race as a lost record. The entity itself is immutable for the
  // duration of this call, so retrying never merges two different edits.
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const metaRes = await fetch(CONTENT_META_API, { cache: 'no-store' });
    const meta = await metaRes.json().catch(() => ({}));
    if (!metaRes.ok || !meta.version) throw new Error('Не удалось получить актуальную версию контента на VPS.');

    const res = await fetch(CONTENT_ENTITY_API, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Password': pw },
      body: JSON.stringify({
        section, id: serverEntity.id, entity: serverEntity, lang, expectedVersion: meta.version,
        baseLoadedAt: loadedContentModified || undefined,
        baseEntityStamp: ownEntityStamps.get(stampKey) || undefined,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 412 && data.code === 'stale_entity') showStaleContentBanner();
    if (res.status === 409 && attempt < retries) continue;
    if (res.status === 409) throw new Error('Контент изменился несколько раз подряд. Нажмите «Загрузить» и повторите сохранение.');
    if (!res.ok || !data.ok) throw new Error(data.error || ('VPS вернул статус ' + res.status));
    if (data.entityUpdatedAt) ownEntityStamps.set(stampKey, data.entityUpdatedAt);
    return data;
  }

  throw new Error('Не удалось сохранить запись на VPS.');
}


function getLanguageSyncFailures(syncResult) {
  return Array.isArray(syncResult?.failures) ? syncResult.failures : [];
}

function formatLanguageSyncNote(syncResult, successLabel, failLabel = 'Не обновились') {
  const updated = Array.isArray(syncResult) ? syncResult : [];
  const failures = getLanguageSyncFailures(syncResult);
  const notes = [];

  if (updated.length) {
    notes.push(`${successLabel}: ${updated.join(', ')}.`);
  }

  if (failures.length) {
    notes.push(`${failLabel}: ${failures.map((item) => `${item.lang} (${item.message})`).join('; ')}.`);
  }

  return notes.length ? ` ${notes.join(' ')}` : '';
}

function renderSyncReportMarkup({ title, sourceLang, savedToServer, updated = [], failures = [], nextStep, syncMeta = {} }) {
  const successChips = updated.length
    ? updated.map((lang) => `<span class="sync-report-chip ok">${escapeHtml(String(lang).toUpperCase())}</span>`).join('')
    : '<span class="sync-report-chip muted">нет новых переводов</span>';
  const failureChips = failures.length
    ? failures.map((item) => {
        const label = String(item?.lang || '').toUpperCase();
        const message = item?.message ? ` — ${item.message}` : '';
        return `<span class="sync-report-chip fail">${escapeHtml(`${label}${message}`)}</span>`;
      }).join('')
    : '';

  return `
    <div class="sync-report" role="status">
      <div class="sync-report-head">
        <strong>${escapeHtml(title)}</strong>
        <span>${savedToServer ? 'VPS обновлен' : 'локальный черновик'}</span>
      </div>
      <div class="sync-report-meta">
        <span class="sync-report-chip source">Источник: ${escapeHtml(String(sourceLang || DEFAULT_LANGUAGE).toUpperCase())}</span>
        ${successChips}
      </div>
      ${failureChips ? `<div class="sync-report-errors">${failureChips}</div>` : ''}
      ${syncMeta.targetCount ? `
        <div class="sync-report-explainer">
          <strong>${escapeHtml(String(updated.length))}/${escapeHtml(String(syncMeta.targetCount))} языков обновлено</strong>
          <span>Структура ${escapeHtml(String(syncMeta.blockCount || 0))} блоков, переносы, ссылки и ${escapeHtml(String(syncMeta.imageCount || 0))} изображений сохранены одинаково.</span>
        </div>
      ` : ''}
      <p>${escapeHtml(nextStep || '')}</p>
    </div>
  `;
}

function showLanguageSyncReport({ selectedId, section, sourceLang, savedToServer, syncResult, actionLabel, translationDeferred = false }) {
  const updated = Array.isArray(syncResult) ? syncResult : [];
  const failures = getLanguageSyncFailures(syncResult);
  const nextStep = translationDeferred
    ? 'Сохранение завершено: текущий язык отправлен на VPS. Переводы не запускались — при готовности отдельно нажмите «Синхронизировать».'
    : failures.length
    ? 'Часть языков не обновилась. Откройте язык из списка, проверьте текст и повторите «Синхронизировать».'
    : (savedToServer
        ? 'Готово: исходная запись и все переводы сохранены на VPS. Копировать блоки вручную больше не нужно.'
        : 'Готово локально: проверьте текст и нажмите «Сохранить запись», чтобы отправить изменения на VPS.');
  setVisualNoticeHtml(renderSyncReportMarkup({
    title: `${actionLabel} #${selectedId} · ${getSectionLabel(section)}`,
    sourceLang,
    savedToServer,
    updated,
    failures,
    nextStep,
    syncMeta: syncResult?.syncMeta || {}
  }), failures.length ? 'error' : 'success');
}

async function saveCurrentEntryOnly() {
  try {
    setBusy(true);
    await flushActiveEditorialCanvas();
    const data = parseEditorJson();
    const section = visualSectionSelect.value;
    const lang = visualLangSelect.value || DEFAULT_LANGUAGE;
    const entries = getSectionArray(data, section, lang, lang !== DEFAULT_LANGUAGE);

    if (!entries.length) throw new Error('Нет записей для редактирования.');
    const selectedId = Number(visualEntrySelect.value);
    const entryIndex = entries.findIndex((item) => Number(item.id) === selectedId);
    if (entryIndex === -1) throw new Error('Не найдена выбранная запись.');

    const current = entries[entryIndex];
    const next = usesLiveEditorialCanvas(section)
      ? deepClone(current)
      : buildEntryFromVisualForm(section, current);
    const entityErr = validateEntityShape(section, normalizeEntityForServer(section, next));
    if (entityErr) throw new Error(entityErr);

    await saveEntityToServer(section, lang, next);

    // Reflect the save locally too, so the rest of the admin (dropdown badges,
    // quality audit, draft) stays in sync without a full reload.
    entries[entryIndex] = next;
    // “Save” has exactly one responsibility: persist the record currently
    // open in the editor. Translation is a separate deliberate action. This
    // keeps a newly-created review/article fast and prevents a six-language
    // network job from looking like a broken save button.
    const syncedLangs = [];
    pendingVisualEntryId = selectedId;
    setEditorData(data, { markSynced: true });
    const willAutoTranslate = entryAutoTranslateEnabled() && lang === DEFAULT_LANGUAGE;
    const syncNote = willAutoTranslate
      ? ' Обновляю переводы…'
      : ' Переводы не запускались — для них используйте отдельную кнопку «Синхронизировать».';
    setStatus('success', `Запись #${selectedId} сохранена на VPS (${getSectionLabel(section)} / ${lang}).${syncNote}`);
    renderEntryLanguageBar(data, section, selectedId);
    if (willAutoTranslate) {
      /* Перевод запускается после того, как оригинал уже сохранён: даже если
         сеть подведёт на переводах, сама запись на сервере останется. */
      setTimeout(() => { translateSelectedEntryToAvailableLanguages().catch(() => {}); }, 60);
    }
    showLanguageSyncReport({
      selectedId,
      section,
      sourceLang: lang,
      savedToServer: true,
      syncResult: syncedLangs,
      actionLabel: 'Запись сохранена',
      translationDeferred: true
    });
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  } finally {
    setBusy(false);
  }
}

function createDefaultEntry(section, nextId) {
  if (section === 'items') {
    return {
      id: nextId,
      title: 'New gallery item',
      subtitle: 'One-line context — replace me',
      fig: `FIG. ${String(nextId).padStart(2, '0')}`,
      description: 'One or two sentences describing this piece — replace with real copy before publishing.',
      imageSeed: `new-item-${nextId}`
    };
  }

  if (section === 'reviews') {
    return buildReviewBlueprint('place', nextId);
  }

  if (section === 'libraryItems') {
    return {
      id: nextId,
      title: 'New file',
      type: 'PDF',
      size: '0 MB',
      url: '',
      year: String(new Date().getFullYear())
    };
  }

  return buildArticleBlueprint('story', nextId);
}

// Removed legacy Google Translate chunking functions (translateText, translateRichText, etc.)
async function duplicateVisualEntry() {
  try {
    setBusy(true);
    const data = parseEditorJson();
    const section = visualSectionSelect.value;
    const lang = visualLangSelect.value || DEFAULT_LANGUAGE;
    const entries = getSectionArray(data, section, lang, lang !== DEFAULT_LANGUAGE);

    if (!entries.length) {
      throw new Error('Нет записей для дублирования.');
    }

    const selectedId = Number(visualEntrySelect.value);
    const entryIndex = entries.findIndex((item) => Number(item.id) === selectedId);
    if (entryIndex === -1) {
      throw new Error('Не найдена выбранная запись.');
    }

    const nextId = getNextEntryId(data, section);
    // Duplicate from the canonical source whenever it exists. Otherwise a
    // copy made while viewing RU/UA could again live only in that locale and
    // disappear from the main selector on the next refresh.
    const canonicalSource = getSectionArray(data, section, DEFAULT_LANGUAGE, false)
      .find((item) => Number(item.id) === selectedId) || entries[entryIndex];
    const duplicate = deepClone(canonicalSource);
    duplicate.id = nextId;
    duplicate.draft = true;
    if (typeof duplicate.title === 'string') {
      duplicate.title = `${duplicate.title} (копия)`;
    }

    const { draft } = stageCanonicalDraft(data, section, duplicate);
    setStatus('info', `Создаю копию #${nextId} на VPS…`);
    await persistNewCanonicalDraft(section, draft);
    setStatus('success', `Запись #${selectedId} дублирована в черновик #${nextId} и сохранена на VPS.`);
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  } finally {
    setBusy(false);
  }
}

function copyFromEnglishEntry() {
  try {
    const section = visualSectionSelect.value;
    const lang = visualLangSelect.value || DEFAULT_LANGUAGE;

    if (lang === DEFAULT_LANGUAGE) {
      throw new Error('Для EN это действие не нужно. Выберите другой язык.');
    }

    const data = parseEditorJson();
    const sourceEntries = getSectionArray(data, section, DEFAULT_LANGUAGE, false);
    if (!sourceEntries.length) {
      throw new Error('В EN нет записей для копирования.');
    }

    const targetEntries = getSectionArray(data, section, lang, true);
    const selectedId = Number(visualEntrySelect.value) || Number(sourceEntries[0].id);
    const sourceEntry = sourceEntries.find((item) => Number(item.id) === selectedId);

    if (!sourceEntry) {
      throw new Error('Не найдена запись EN для копирования.');
    }

    const clone = deepClone(sourceEntry);
    const targetIndex = targetEntries.findIndex((item) => Number(item.id) === Number(clone.id));
    if (targetIndex >= 0) {
      targetEntries[targetIndex] = clone;
    } else {
      targetEntries.push(clone);
    }

    pendingVisualEntryId = Number(clone.id);
    setEditorData(data);
    setStatus('success', `EN запись #${clone.id} скопирована в язык ${lang}.`);
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  }
}

const TRANSLATION_TARGET_CODES = {
  EN: 'en',
  RU: 'ru',
  UA: 'uk',
  UK: 'uk',
  TR: 'tr',
  DE: 'de',
  IT: 'it',
  ES: 'es',
  FR: 'fr',
  PL: 'pl',
  PT: 'pt'
};

const translationCache = new Map();

function getTranslationTargetCode(lang) {
  return TRANSLATION_TARGET_CODES[String(lang || '').toUpperCase()] || String(lang || '').toLowerCase();
}

function isLikelyMediaOrUrl(value) {
  const text = String(value || '').trim();
  return (
    /^(https?:)?\/\//i.test(text) ||
    text.startsWith('/') ||
    text.startsWith('./') ||
    text.startsWith('../') ||
    text.startsWith('data:') ||
    /\.(avif|gif|jpe?g|png|svg|webp|mp3|mp4|wav)(\?.*)?$/i.test(text)
  );
}

function splitTextForTranslation(text, maxLength = 1700) {
  const source = String(text || '');
  if (source.length <= maxLength) {
    return [source];
  }

  const parts = source.match(/[^.!?\n]+[.!?\n]+|[^.!?\n]+$/g) || [source];
  const chunks = [];
  let current = '';

  for (const part of parts) {
    if ((current + part).length > maxLength && current) {
      chunks.push(current);
      current = '';
    }

    if (part.length > maxLength) {
      for (let i = 0; i < part.length; i += maxLength) {
        chunks.push(part.slice(i, i + maxLength));
      }
      continue;
    }

    current += part;
  }

  if (current) {
    chunks.push(current);
  }

  return chunks;
}

function readGoogleTranslatePayload(payload) {
  if (!Array.isArray(payload) || !Array.isArray(payload[0])) {
    return '';
  }

  return payload[0]
    .map((part) => (Array.isArray(part) ? part[0] : ''))
    .filter(Boolean)
    .join('');
}

async function translateText(value, targetLang, sourceLang = DEFAULT_LANGUAGE) {
  const text = String(value || '');
  if (!text.trim() || isLikelyMediaOrUrl(text)) {
    return text;
  }

  const sourceCode = getTranslationTargetCode(sourceLang);
  const targetCode = getTranslationTargetCode(targetLang);
  if (!targetCode || sourceCode === targetCode) {
    return text;
  }

  const cacheKey = `${sourceCode}:${targetCode}:${text}`;
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey);
  }

  /* ПЕРЕВОД ИДЁТ ЧЕРЕЗ НАШ СЕРВЕР, А НЕ НАПРЯМУЮ В GOOGLE.

     Браузер редакции стучался в публичный translate.googleapis.com — тот
     самый, который сейчас отвечает 429 всем подряд. Поэтому кнопки перевода
     в админке падали ровно тогда, когда переводить было нужнее всего.

     На сервере уже есть цепочка с OpenAI во главе и бесплатными ступенями
     под ней. Одно место, где решается «чем переводим», один ключ, одна
     диагностика в логах. */
  const translatedParts = [];
  for (const chunk of splitTextForTranslation(text)) {
    const response = await fetch('https://api.eprisjournal.com/translate-text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts: [chunk], target: targetCode.toUpperCase() }),
    });
    if (!response.ok) {
      throw new Error(`Сервис перевода ответил HTTP ${response.status}. Попробуйте позже.`);
    }
    const payload = await response.json().catch(() => ({}));
    const translated = Array.isArray(payload?.texts) ? payload.texts[0] : '';
    if (!payload?.ok || !translated) {
      throw new Error(`Перевод не удался: ${payload?.error || 'пустой ответ'}`);
    }
    translatedParts.push(translated);
  }

  const translated = translatedParts.join('');
  translationCache.set(cacheKey, translated);
  return translated;
}

const TRANSLATABLE_INLINE_TAGS = new Set([
  'A', 'B', 'BR', 'CODE', 'DEL', 'EM', 'I', 'MARK', 'P', 'S', 'SMALL',
  'SPAN', 'STRONG', 'SUB', 'SUP', 'U', 'UL', 'OL', 'LI',
  // Block tags the manifesto uses — kept so translating a full /manifest body
  // preserves its structure. Article blocks are single-block inline HTML and
  // never contain these, so this doesn't affect article translation.
  'H2', 'H3', 'H4', 'BLOCKQUOTE', 'HR'
]);

function sanitizeTranslatableMarkup(value) {
  const template = document.createElement('template');
  template.innerHTML = String(value || '');
  template.content.querySelectorAll('script, style, iframe, object, embed').forEach((node) => node.remove());

  const elements = Array.from(template.content.querySelectorAll('*'));
  for (const element of elements) {
    if (!TRANSLATABLE_INLINE_TAGS.has(element.tagName)) {
      element.replaceWith(...element.childNodes);
      continue;
    }

    const safeHref = element.tagName === 'A' ? element.getAttribute('href') : '';
    const safeTitle = element.tagName === 'A' ? element.getAttribute('title') : '';
    Array.from(element.attributes).forEach((attribute) => element.removeAttribute(attribute.name));
    if (element.tagName === 'A' && safeHref && /^(https?:|mailto:|tel:|\/|#)/i.test(safeHref)) {
      element.setAttribute('href', safeHref);
      element.setAttribute('rel', 'noopener noreferrer');
      if (safeTitle) element.setAttribute('title', safeTitle);
    }
  }

  return template;
}

async function translateRichText(value, targetLang, sourceLang = DEFAULT_LANGUAGE) {
  const source = String(value || '');
  if (!/<[a-z][\s\S]*>/i.test(source)) {
    return translateText(source, targetLang, sourceLang);
  }

  const template = sanitizeTranslatableMarkup(source);
  const walker = document.createTreeWalker(template.content, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  for (const node of nodes) {
    const raw = node.nodeValue || '';
    const core = raw.trim();
    if (!core) continue;
    const leading = raw.match(/^\s*/)?.[0] || '';
    const trailing = raw.match(/\s*$/)?.[0] || '';
    node.nodeValue = `${leading}${await translateText(core, targetLang, sourceLang)}${trailing}`;
  }

  return template.innerHTML;
}

function getTranslationLanguages(data) {
  const fromTranslations = data?.translations && typeof data.translations === 'object'
    ? Object.keys(data.translations)
    : [];
  const fromCollections = data?.localizedCollections && typeof data.localizedCollections === 'object'
    ? Object.keys(data.localizedCollections)
    : [];
  return Array.from(new Set([DEFAULT_LANGUAGE, ...fromTranslations, ...fromCollections]))
    .filter((lang) => getTranslationTargetCode(lang))
    .sort((a, b) => (a === DEFAULT_LANGUAGE ? -1 : b === DEFAULT_LANGUAGE ? 1 : a.localeCompare(b)));
}

async function translateStringArray(values, targetLang, sourceLang = DEFAULT_LANGUAGE) {
  if (!Array.isArray(values)) {
    return [];
  }

  const translated = [];
  for (const value of values) {
    translated.push(await translateText(value, targetLang, sourceLang));
  }
  return translated;
}

async function translateArticleBlock(block, targetLang, sourceLang = DEFAULT_LANGUAGE) {
  const next = deepClone(block || {});

  if (typeof next.caption === 'string') {
    next.caption = await translateText(next.caption, targetLang, sourceLang);
  }

  if (['text', 'quote', 'note', 'link', 'map'].includes(next.type) && typeof next.content === 'string') {
    next.content = await translateRichText(next.content, targetLang, sourceLang);
    return next;
  }

  if (next.type === 'checklist' && next.content && typeof next.content === 'object' && Array.isArray(next.content.items)) {
    next.content = {
      ...next.content,
      items: await translateStringArray(next.content.items, targetLang, sourceLang)
    };
    return next;
  }

  if (next.type === 'poll' && next.content && typeof next.content === 'object') {
    const options = Array.isArray(next.content.options) ? next.content.options : [];
    const translatedOptions = [];
    for (const option of options) {
      if (option && typeof option === 'object') {
        translatedOptions.push({
          ...option,
          label: await translateText(option.label || '', targetLang, sourceLang)
        });
      } else {
        translatedOptions.push(await translateText(option, targetLang, sourceLang));
      }
    }

    next.content = {
      ...next.content,
      question: await translateText(next.content.question || '', targetLang, sourceLang),
      options: translatedOptions
    };
  }

  return next;
}

// Catches the failure mode retries alone can't: the model returns valid JSON
// that parses fine but silently dropped a batch item or a metadata key (free
// models truncate/summarize under load far more often than they outright
// break JSON). A shorter array means lost content blocks; a missing key means
// a field silently reverts to whatever the caller had before Object.assign —
// both used to sail through the old `try { JSON.parse } catch` unnoticed.
// Returns a description string on mismatch, or null when the shape holds.
function translationShapeMismatch(original, translated) {
  if (Array.isArray(original)) {
    if (!Array.isArray(translated)) return `expected an array of ${original.length}, got ${typeof translated}`;
    if (translated.length !== original.length) return `expected ${original.length} items, got ${translated.length}`;
    return null;
  }
  if (original && typeof original === 'object') {
    if (!translated || typeof translated !== 'object' || Array.isArray(translated)) {
      return `expected an object, got ${Array.isArray(translated) ? 'array' : typeof translated}`;
    }
    // Only keys that actually had a value survive JSON.stringify into the
    // prompt — an original `undefined` field (e.g. article.role on an entry
    // that has none) never appears there, so the model can't be faulted for
    // omitting it back.
    const missing = Object.keys(original).filter((k) => original[k] !== undefined && !(k in translated));
    if (missing.length) return `missing keys: ${missing.join(', ')}`;
    return null;
  }
  return null;
}

async function aiTranslateObject(obj, targetLang, maxRetries = 3) {
  if (!obj || typeof obj !== 'object') return obj;

  const prompt = `You are a translator for EPRIS Journal — a sophisticated magazine about design, art, travel, architecture.
Translate all textual content values within this JSON structure to ${targetLang}.
Keep the JSON structure, keys, and array lengths exactly identical. Preserve all HTML tags (like <em> or <strong>) perfectly intact.
Do NOT translate URLs, IDs, image names, or keys.
NEVER translate the VALUE of a "type", "align", "id", "url", "poster" or "videoWebm" field — copy those characters exactly as given.
Return ONLY valid JSON.

JSON to translate:
${JSON.stringify(obj, null, 2)}`;

  let lastError;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await callOpenRouter(prompt);
      let parsedText = extractJSON(result);
      const parsed = JSON.parse(parsedText);
      const mismatch = translationShapeMismatch(obj, parsed);
      if (mismatch) throw new Error(`shape mismatch — ${mismatch}`);
      return parsed;
    } catch (e) {
      lastError = e;
      console.warn(`AI translation attempt ${attempt} failed:`, e.message);
      if (attempt < maxRetries) {
        await new Promise(r => setTimeout(r, 2000)); // wait 2s before retry
      }
    }
  }
  throw new Error(`AI returned invalid JSON after ${maxRetries} attempts: ` + lastError.message);
}

/* ЧТО ПЕРЕВОД ИМЕЕТ ПРАВО ПОМЕНЯТЬ В БЛОКЕ.

   Блок уезжает к модели целиком, JSON-ом, и вместе с прозой она переводила
   служебное поле type: "text" превращалось в "текст", "imagen", "Bild".
   Сайт накладывает перевод на базу поблочно и берёт локализованный блок
   только если тип совпал — то есть на каждый такой блок читатель получал
   английский текст, молча. Проверено на статье #26: 36 из 38 блоков RU.

   Поэтому результат модели не принимается как есть: из него берутся только
   текстовые поля, всё остальное — тип, выравнивание, ссылки на медиа —
   копируется из оригинала. */
const BLOCK_PROSE_TYPES_FOR_MERGE = new Set(['text', 'quote', 'note', 'link', 'map', 'heading', 'header']);

function mergeTranslatedBlock(source, translated) {
  const base = deepClone(source || {});
  if (!translated || typeof translated !== 'object') return base;

  ['caption', 'alt', 'credit'].forEach((key) => {
    if (typeof translated[key] === 'string' && translated[key].trim()) base[key] = translated[key];
  });

  if (BLOCK_PROSE_TYPES_FOR_MERGE.has(base.type)) {
    if (typeof translated.content === 'string') base.content = translated.content;
    return base;
  }

  if (base.type === 'checklist') {
    const tc = translated.content;
    if (tc && typeof tc === 'object' && Array.isArray(tc.items)) base.content = tc;
    return base;
  }

  if (base.type === 'poll') {
    const tc = translated.content;
    const bc = base.content;
    if (tc && typeof tc === 'object' && bc && typeof bc === 'object') {
      base.content = {
        ...bc,
        question: typeof tc.question === 'string' ? tc.question : bc.question,
        options: (bc.options || []).map((opt, i) => {
          const label = tc.options && tc.options[i] && tc.options[i].label;
          return typeof label === 'string' && label.trim() ? { ...opt, label } : opt;
        }),
      };
    }
    return base;
  }

  if (base.type === 'gallery' && Array.isArray(base.content) && Array.isArray(translated.content)
      && base.content.length === translated.content.length) {
    base.content = base.content.map((img, i) => {
      const caption = translated.content[i] && translated.content[i].caption;
      return (typeof caption === 'string' && caption.trim()) ? { ...img, caption } : img;
    });
  }

  return base;
}

/* Сколько текста уходит в один запрос к /translate-text. Модель ограничена по
   длине ответа, а один запрос на предложение — это сотни обращений и минуты
   ожидания; порог подобран так же, как в серверном скрипте пакетного перевода
   (scripts за пределами репозитория), который на реальной статье уложил шесть
   языков в единицы минут вместо нескольких минут НА язык. */
const ARTICLE_TRANSLATE_BATCH_CHARS = 2600;

function chunkByChars(items, getText, limit) {
  const batches = [];
  let batch = [];
  let size = 0;
  items.forEach((item) => {
    const length = getText(item).length;
    if (batch.length && size + length > limit) {
      batches.push(batch);
      batch = [];
      size = 0;
    }
    batch.push(item);
    size += length;
  });
  if (batch.length) batches.push(batch);
  return batches;
}

async function translateArticleEntry(article, targetLang, sourceLang = DEFAULT_LANGUAGE, onProgress = null) {
  const next = deepClone(article);
  const blocks = Array.isArray(article.content) ? article.content : [];

  /* Только строки. Ни разу не уходит структура — значит, ей неоткуда взяться
     повреждённой на другом конце: старая схема прогоняла блок через модель
     целиком и полагалась на mergeTranslatedBlock, чтобы вычистить последствия,
     если модель заодно "перевела" type или align. */
  const jobs = [];
  ['title', 'role', 'date', 'excerpt', 'category', 'subcategory'].forEach((key) => {
    const value = next[key];
    if (typeof value === 'string' && value.trim()) jobs.push({ apply: (v) => { next[key] = v; }, text: value });
  });
  (next.tags || []).forEach((tag, i) => {
    if (typeof tag === 'string' && tag.trim()) jobs.push({ apply: (v) => { next.tags[i] = v; }, text: tag });
  });
  next.content = blocks.map((block) => deepClone(block));
  blocks.forEach((block, i) => {
    if (BLOCK_PROSE_TYPES_FOR_MERGE.has(block.type) && typeof block.content === 'string' && block.content.trim()) {
      jobs.push({ apply: (v) => { next.content[i].content = v; }, text: block.content });
    }
    if (typeof block.caption === 'string' && block.caption.trim()) {
      jobs.push({ apply: (v) => { next.content[i].caption = v; }, text: block.caption });
    }
  });

  if (!jobs.length) return next;

  const batches = chunkByChars(jobs, (job) => job.text, ARTICLE_TRANSLATE_BATCH_CHARS);
  for (let i = 0; i < batches.length; i += 1) {
    if (onProgress) onProgress(`batch ${i + 1} of ${batches.length}`);
    const batch = batches[i];
    const translated = await translateBatchViaServer(batch.map((job) => job.text), targetLang);
    batch.forEach((job, k) => { if (translated[k]) job.apply(translated[k]); });
  }

  await retryUntranslatedBlocks(article, next, targetLang, onProgress);
  return next;
}

/* ПРОВЕРКА, ЧТО ПЕРЕВОД ДЕЙСТВИТЕЛЬНО СОСТОЯЛСЯ.

   translationShapeMismatch сверяет ФОРМУ — ключи и длины массивов, — но не то,
   изменился ли хоть один символ. Модель может вернуть безупречный по форме
   ответ, в котором часть блоков осталась на английском, и конвейер примет его
   как успех: ни ошибки, ни записи в лог.

   Именно это и произошло со статьёй #22. Перевод шёл 19.08.2026, уже после
   того как база была закончена, вернул все 49 блоков, прозу перевёл — а все
   девять заголовков разделов оставил английскими во всех шести языках. Форма
   сошлась, длины сошлись, проверки промолчали, и читатели RU/UA/DE/ES/TR/IT
   полгода видели «The promise of seeing everything» посреди своего языка.

   Поэтому после батчей идёт вторая попытка ровно по тем блокам, которые
   вернулись неизменными. Имена собственные («Lola Mayeras») законно совпадают
   с оригиналом — их отсеивает та же эвристика, что и в отчёте локализации,
   иначе повтор жёг бы квоту на том, что и не должно переводиться. */
async function retryUntranslatedBlocks(source, next, targetLang, onProgress) {
  const blocks = Array.isArray(source && source.content) ? source.content : [];
  const suspects = [];
  for (let i = 0; i < blocks.length; i += 1) {
    const b = blocks[i];
    if (!b || typeof b !== 'object' || !AUDIT_TEXTUAL_BLOCK_TYPES.has(b.type)) continue;
    const before = auditStripMarkup(b.content);
    if (!before) continue;
    const after = auditStripMarkup(next.content[i] && next.content[i].content);
    if (after && after !== before) continue;
    if (!auditLooksTranslatable(before)) continue;
    suspects.push(i);
  }
  if (!suspects.length) return;

  if (onProgress) onProgress(`повтор ${suspects.length} непереведённых блок(ов)`);
  let translated = null;
  try {
    translated = await translateBatchViaServer(suspects.map((i) => blocks[i].content), targetLang);
  } catch (e) {
    console.warn('Повтор непереведённых блоков не удался:', e.message);
    return;
  }
  if (!Array.isArray(translated)) return;
  suspects.forEach((idx, k) => {
    const candidate = translated[k];
    const after = auditStripMarkup(candidate);
    if (after && after !== auditStripMarkup(blocks[idx].content)) next.content[idx] = { ...next.content[idx], content: candidate };
  });
}

async function translateEntryForSection(section, entry, targetLang, sourceLang = DEFAULT_LANGUAGE, onProgress = null) {
  if (section === 'articles') {
    return translateArticleEntry(entry, targetLang, sourceLang, onProgress);
  }

  const next = deepClone(entry);
  if (section === 'items') {
    const obj = {
      title: entry.title,
      subtitle: entry.subtitle,
      description: entry.description,
      homeTitle: entry.homeTitle,
      homeSubtitle: entry.homeSubtitle,
      homeDescription: entry.homeDescription,
      homeCredit: entry.homeCredit,
    };
    const translated = await aiTranslateObject(obj, targetLang);
    Object.assign(next, translated || {});
    return next;
  }

  if (section === 'reviews') {
    const obj = { title: entry.title, subject: entry.subject, verdict: entry.verdict, pros: entry.pros, cons: entry.cons };
    if (onProgress) onProgress('metadata');
    const translated = await aiTranslateObject(obj, targetLang);
    Object.assign(next, translated || {});

    if (Array.isArray(entry.content)) {
      next.content = [];
      const batchSize = 4;
      const totalBatches = Math.ceil(entry.content.length / batchSize);
      for (let i = 0; i < entry.content.length; i += batchSize) {
        const batchIndex = Math.floor(i / batchSize) + 1;
        if (onProgress) onProgress(`batch ${batchIndex} of ${totalBatches}`);
        const batch = entry.content.slice(i, i + batchSize);
        const translatedBatch = await aiTranslateObject(batch, targetLang);
        if (Array.isArray(translatedBatch) && translatedBatch.length === batch.length) {
          next.content.push(...batch.map((source, k) => mergeTranslatedBlock(source, translatedBatch[k])));
        } else {
          next.content.push(...batch);
        }
      }
    } else if (typeof entry.content === 'string' && entry.content.trim()) {
      const translatedStr = await aiTranslateObject({text: entry.content}, targetLang);
      next.content = (translatedStr || {}).text || entry.content;
    }
    return next;
  }

  if (section === 'libraryItems') {
    const obj = { title: entry.title, type: entry.type };
    const translated = await aiTranslateObject(obj, targetLang);
    Object.assign(next, translated || {});
    return next;
  }

  return next;
}

function getEntriesForLanguage(data, section, lang, createLocalized = false) {
  return getSectionArray(data, section, lang, createLocalized && lang !== DEFAULT_LANGUAGE);
}

function hasConcreteEntryForLanguage(data, section, lang, entryId) {
  const entries = lang === DEFAULT_LANGUAGE
    ? data[section]
    : data.localizedCollections?.[lang]?.[section];

  return Array.isArray(entries) && entries.some((item) => Number(item.id) === Number(entryId));
}

function upsertEntryForLanguage(data, section, lang, entry) {
  const targetEntries = getEntriesForLanguage(data, section, lang, true);
  const targetIndex = targetEntries.findIndex((item) => Number(item.id) === Number(entry.id));
  if (targetIndex >= 0) {
    targetEntries[targetIndex] = entry;
  } else {
    targetEntries.push(entry);
  }
}

// New drafts need a complete seven-language shape, but they do not need a
// network translation before the editor can even open. Copying the draft into
// the locale collections keeps every language path intact and defers AI work
// until an editor actually has meaningful copy to translate.
function seedMissingEntryLanguages(data, section, sourceLang, sourceEntry) {
  const createdLangs = [];
  const targetLangs = getTranslationLanguages(data).filter((lang) => lang !== sourceLang);

  targetLangs.forEach((lang) => {
    if (hasConcreteEntryForLanguage(data, section, lang, sourceEntry.id)) return;
    upsertEntryForLanguage(data, section, lang, deepClone(sourceEntry));
    createdLangs.push(lang);
  });

  return createdLangs;
}

async function syncMissingEntryLanguages(data, section, sourceLang, sourceEntry) {
  const createdLangs = [];
  const targetLangs = getTranslationLanguages(data).filter((lang) => lang !== sourceLang);

  for (const lang of targetLangs) {
    if (hasConcreteEntryForLanguage(data, section, lang, sourceEntry.id)) {
      continue;
    }

    const translated = await translateEntryForSection(section, sourceEntry, lang, sourceLang);
    upsertEntryForLanguage(data, section, lang, translated);
    createdLangs.push(lang);
  }

  return createdLangs;
}

async function translateEntryToAllLanguages(data, section, sourceLang, sourceEntry, options = {}) {
  const targetLangs = getTranslationLanguages(data).filter((lang) => lang !== sourceLang);
  const updatedLangs = [];
  const failures = [];
  const total = targetLangs.length;

  if (options.statusPrefix && total) {
    setLanguageSyncProgress({ active: true, percent: 0, label: `0/${total}` });
  }

  for (let i = 0; i < targetLangs.length; i += 1) {
    const lang = targetLangs[i];
    const langPercent = Math.round((i / total) * 100);
    if (options.statusPrefix) {
      setStatus('info', `${options.statusPrefix}: ${i + 1}/${total} ${sourceLang} → ${lang}`);
      setLanguageSyncProgress({ active: true, percent: langPercent, label: `${lang}: ${i + 1}/${total}` });
    }
    const onProgress = options.statusPrefix ? (step) => {
      setStatus('info', `${options.statusPrefix}: ${i + 1}/${total} ${sourceLang} → ${lang} (${step})`);
      setLanguageSyncProgress({ active: true, percent: langPercent, label: `${lang}: ${step}` });
    } : null;
    try {
      const translated = await translateEntryForSection(section, sourceEntry, lang, sourceLang, onProgress);
      if (options.saveToServer) {
        await saveEntityToServer(section, lang, translated);
      }
      upsertEntryForLanguage(data, section, lang, translated);
      updatedLangs.push(lang);
    } catch (error) {
      const message = getErrorMessage(error);
      failures.push({ lang, message });
      if (options.statusPrefix) {
        setStatus('info', `${options.statusPrefix}: ${lang} не обновлен – ${message}`);
      }
    }
  }

  if (options.statusPrefix && total) {
    setLanguageSyncProgress({ active: false });
    updateAdminToolbarContext();
  }

  updatedLangs.failures = failures;
  updatedLangs.syncMeta = {
    targetCount: total,
    blockCount: Array.isArray(sourceEntry?.content) ? sourceEntry.content.length : 0,
    imageCount: countArticleOriginals(sourceEntry)
  };
  if (failures.length && typeof showToast === 'function') {
    showToast('error', `Не обновились языки: ${failures.map((item) => item.lang).join(', ')}`, 6500);
  }

  return updatedLangs;
}

function getConcreteEntryIds(data, section) {
  const ids = new Set();
  if (Array.isArray(data[section])) {
    data[section].forEach((entry) => ids.add(Number(entry.id)));
  }

  const localized = data.localizedCollections && typeof data.localizedCollections === 'object'
    ? data.localizedCollections
    : {};

  for (const collection of Object.values(localized)) {
    const entries = collection?.[section];
    if (!Array.isArray(entries)) continue;
    entries.forEach((entry) => ids.add(Number(entry.id)));
  }

  return Array.from(ids).filter(Number.isFinite);
}

/* ═══ ТЕКСТЫ СЕКЦИЙ ПЕРЕВОДЯТСЯ САМИ ══════════════════════════════════════

   Заголовки и описания разделов главной («Articles», «Reviews», пояснения под
   ними) живут не в статьях, а в словаре интерфейса. Достройка языков их не
   касалась: она обходит статьи, карточки, обзоры и библиотеку. Поэтому
   редактор менял заголовок секции по-английски, а на шести других языках
   оставался прежний текст — и не менялся никогда, потому что руками эти
   ключи никто не открывает.

   Теперь при каждой публикации словарь подтягивается сам:
   • ключа нет или он пуст — переводим;
   • английский оригинал изменился — переводим заново.
   Второе важнее первого: без отпечатка источника перевод «застывал» на первой
   версии текста, и правка заголовка тихо расходилась по языкам.

   Отпечаток простой и короткий — не для защиты, а чтобы отличить «текст тот
   же» от «текст переписали». */
function textFingerprint(value) {
  const text = String(value == null ? '' : value);
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
  }
  return `${text.length}:${hash.toString(36)}`;
}

async function translateBatchViaServer(texts, targetLang) {
  const res = await fetch('https://api.eprisjournal.com/translate-text', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texts, target: String(targetLang).toUpperCase() }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !Array.isArray(data.texts) || data.texts.length !== texts.length) {
    throw new Error(data?.error || `перевод ответил ${res.status}`);
  }
  return data.texts;
}

async function syncInterfaceTranslations(data, sourceLang = DEFAULT_LANGUAGE) {
  if (!data.translations || typeof data.translations !== 'object') return { updated: 0 };
  const source = data.translations[sourceLang];
  if (!source) return { updated: 0 };
  if (!data.translationsSource || typeof data.translationsSource !== 'object') data.translationsSource = {};

  const languages = Object.keys(data.translations).filter((lang) => lang !== sourceLang);
  let updated = 0;

  for (const lang of languages) {
    const target = data.translations[lang] || (data.translations[lang] = {});
    const stale = Object.keys(source).filter((key) => {
      const sourceText = String(source[key] || '').trim();
      if (!sourceText) return false;
      // Ссылки, адреса и одиночные символы переводить нечего и незачем.
      if (isLikelyMediaOrUrl(sourceText) || sourceText.length < 2) return false;
      const current = String(target[key] || '').trim();
      if (!current) return true;
      const seen = data.translationsSource[`${lang}:${key}`];
      return seen !== textFingerprint(sourceText);
    });
    if (!stale.length) continue;

    /* Пачками по двадцать: один запрос на ключ — это сотни обращений и
       минуты ожидания, а одна пачка на весь словарь упирается в предел длины
       ответа модели. */
    for (let i = 0; i < stale.length; i += 20) {
      const chunk = stale.slice(i, i + 20);
      const texts = chunk.map((key) => String(source[key]));
      setStatus('info', `Перевожу тексты интерфейса: ${lang} (${i + chunk.length}/${stale.length})…`);
      try {
        const translated = await translateBatchViaServer(texts, lang);
        chunk.forEach((key, index) => {
          target[key] = translated[index];
          data.translationsSource[`${lang}:${key}`] = textFingerprint(String(source[key]));
          updated += 1;
        });
      } catch (error) {
        // Сбой одной пачки не должен останавливать остальные языки: следующая
        // публикация доведёт недостающее.
        console.warn('[i18n] пачка не перевелась', lang, error.message);
      }
    }
  }

  return { updated };
}

async function ensureAllContentLanguages(data, preferredSourceLang = DEFAULT_LANGUAGE) {
  const sections = ['articles', 'items', 'reviews', 'libraryItems'];
  let created = 0;

  for (const section of sections) {
    for (const id of getConcreteEntryIds(data, section)) {
      const source = requireSourceEntry(data, section, preferredSourceLang, id);
      setStatus('info', `Проверяю языки: ${getSectionLabel(section)} #${id}...`);
      const createdLangs = await syncMissingEntryLanguages(data, section, source.lang, source.entry);
      created += createdLangs.length;
    }
  }

  // Тексты секций главной идут тем же проходом: они такая же часть номера,
  // как статья, и точно так же не должны оставаться на одном языке.
  const interface_ = await syncInterfaceTranslations(data, preferredSourceLang);

  return { created, interfaceUpdated: interface_.updated };
}

function findEntryInLanguage(data, section, lang, selectedId) {
  const sourceEntries = getEntriesForLanguage(data, section, lang, false);
  return sourceEntries.find((item) => Number(item.id) === Number(selectedId));
}

function getSourceEntriesForLanguage(data, section, preferredLang) {
  const baseEntries = getEntriesForLanguage(data, section, DEFAULT_LANGUAGE, false);
  if (preferredLang === DEFAULT_LANGUAGE) {
    return baseEntries.map((entry) => ({ entry, lang: DEFAULT_LANGUAGE }));
  }

  const preferredEntries = getEntriesForLanguage(data, section, preferredLang, false);
  const preferredById = new Map(preferredEntries.map((entry) => [Number(entry.id), entry]));
  const baseIds = new Set(baseEntries.map((entry) => Number(entry.id)));
  const merged = baseEntries.map((baseEntry) => {
    const preferredEntry = preferredById.get(Number(baseEntry.id));
    return preferredEntry
      ? { entry: preferredEntry, lang: preferredLang }
      : { entry: baseEntry, lang: DEFAULT_LANGUAGE };
  });

  for (const entry of preferredEntries) {
    if (!baseIds.has(Number(entry.id))) {
      merged.push({ entry, lang: preferredLang });
    }
  }

  return merged;
}

function requireSourceEntry(data, section, preferredSourceLang, selectedId) {
  const preferredEntry = findEntryInLanguage(data, section, preferredSourceLang, selectedId);
  if (preferredEntry) {
    return { entry: preferredEntry, lang: preferredSourceLang };
  }

  const defaultEntry = findEntryInLanguage(data, section, DEFAULT_LANGUAGE, selectedId);
  if (defaultEntry) {
    return { entry: defaultEntry, lang: DEFAULT_LANGUAGE };
  }

  for (const lang of getTranslationLanguages(data)) {
    const entry = findEntryInLanguage(data, section, lang, selectedId);
    if (entry) {
      return { entry, lang };
    }
  }

  throw new Error(`Не найдена запись #${selectedId} ни в одном языке.`);
}

const TRANSLATE_API = 'https://api.eprisjournal.com/translate';

/* Раньше перевод крутился прямо здесь: вкладка сама била /ai по каждому
   батчу и сама сохраняла результат. Статья — это шесть языков по тринадцать
   батчей, минут двадцать, и всё это время вкладку нельзя закрывать. Закрыл,
   уснул ноут, пропала сеть — обрыв на середине, причём молча: часть языков
   сохранена, часть нет.

   Теперь кнопка только ставит задачу в очередь на VPS. Дальше сервер сам:
   переживает перезапуск, умеет ждать сброса дневной квоты у провайдера и
   продолжает с того языка, на котором остановился. Вкладку можно закрывать
   сразу. */
async function enqueueTranslationJob(section, id, sourceLang, opts = {}) {
  const pw = getAdminPassword();
  if (!pw) throw new Error('Нет пароля редакции — войдите заново.');
  const res = await fetch(`${TRANSLATE_API}/enqueue`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Admin-Password': pw },
    body: JSON.stringify({ section, id, sourceLang, targets: opts.targets || null, force: !!opts.force }),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || !out.ok) throw new Error(out.error || `Очередь не приняла задачу (HTTP ${res.status}).`);
  return out.job;
}

async function fetchTranslationQueueStatus() {
  const pw = getAdminPassword();
  if (!pw) return null;
  try {
    const res = await fetch(`${TRANSLATE_API}/status`, { cache: 'no-store', headers: { 'X-Admin-Password': pw } });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

function describeQueueState(status, selectedId) {
  if (!status) return '';
  const mine = (status.jobs || []).filter((j) => Number(j.entryId) === Number(selectedId));
  const job = mine[mine.length - 1];
  if (!job) return '';
  if (job.status === 'waiting-quota') {
    const at = job.waitingUntil || status.quotaUntil;
    const when = at ? new Date(at).toLocaleString() : 'сброса квоты';
    return `В очереди: дневная квота переводчика исчерпана, продолжу автоматически после ${when}. Вкладку можно закрыть.`;
  }
  if (job.status === 'running') {
    const p = job.progress ? ` (${job.progress.lang}: ${job.progress.step})` : '';
    return `Перевод идёт на сервере${p}. Готово: ${job.done.join(', ') || '—'}. Вкладку можно закрыть.`;
  }
  if (job.status === 'queued') return 'Задача в очереди на сервере. Вкладку можно закрыть.';
  if (job.status === 'done') return `Переведено на сервере: ${job.done.join(', ') || '—'}.`;
  if (job.status === 'partial') return `Переведено: ${job.done.join(', ') || '—'}. Не удалось: ${job.failed.map((f) => f.lang).join(', ')}.`;
  if (job.status === 'error') return `Очередь остановилась: ${job.error || 'неизвестная ошибка'}.`;
  return '';
}

/* Наблюдение за очередью — вежливое: раз в 20 секунд и только пока вкладка
   открыта и видима. Работа от этого не зависит вообще, поэтому закрытая
   вкладка ничего не ломает; это просто окно, через которое видно, что там
   на сервере. */
let _translateWatchTimer = null;
function stopTranslationQueueWatch() {
  if (_translateWatchTimer) { clearInterval(_translateWatchTimer); _translateWatchTimer = null; }
}
function startTranslationQueueWatch(entryId) {
  stopTranslationQueueWatch();
  const tick = async () => {
    if (document.hidden) return;
    const status = await fetchTranslationQueueStatus();
    if (!status) return;
    const text = describeQueueState(status, entryId);
    if (!text) return;
    const job = (status.jobs || []).filter((j) => Number(j.entryId) === Number(entryId)).pop();
    setStatus(job && (job.status === 'partial' || job.status === 'error') ? 'info' : 'success', text);
    if (job && ['done', 'partial', 'error'].includes(job.status)) stopTranslationQueueWatch();
  };
  _translateWatchTimer = setInterval(tick, 20000);
  tick();
}

async function translateSelectedEntryToAvailableLanguages() {
  try {
    setBusy(true);
    await flushActiveEditorialCanvas();

    const data = parseEditorJson();
    const section = visualSectionSelect.value;
    const preferredSourceLang = visualLangSelect.value || DEFAULT_LANGUAGE;
    const selectedId = Number(visualEntrySelect.value);
    const visibleEntries = getSectionArray(data, section, preferredSourceLang, preferredSourceLang !== DEFAULT_LANGUAGE);
    const visibleIndex = visibleEntries.findIndex((item) => Number(item.id) === selectedId);
    let sourceLang = preferredSourceLang;
    let sourceEntry;

    if (visibleIndex !== -1) {
      sourceEntry = usesLiveEditorialCanvas(section)
        ? deepClone(visibleEntries[visibleIndex])
        : buildEntryFromVisualForm(section, visibleEntries[visibleIndex]);
      const entityErr = validateEntityShape(section, normalizeEntityForServer(section, sourceEntry));
      if (entityErr) throw new Error(entityErr);
      visibleEntries[visibleIndex] = sourceEntry;
    } else {
      const source = requireSourceEntry(data, section, preferredSourceLang, selectedId);
      sourceLang = source.lang;
      sourceEntry = source.entry;
    }

    const targetLangs = getTranslationLanguages(data).filter((lang) => lang !== sourceLang);
    const canSaveToServer = Boolean(getAdminPassword());
    if (!canSaveToServer) {
      throw new Error('Фоновый перевод идёт на сервере — нужен пароль редакции. Войдите заново.');
    }

    // Исходный язык уходит на VPS ПЕРЕД постановкой в очередь: сервер будет
    // переводить то, что лежит у него, а не то, что осталось в этой вкладке.
    if (visibleIndex !== -1) {
      setStatus('info', `Сохраняю исходный язык #${selectedId} (${sourceLang}) на VPS...`);
      await saveEntityToServer(section, sourceLang, sourceEntry);
      pendingVisualEntryId = selectedId;
      setEditorData(data, { markSynced: true });
    }

    const job = await enqueueTranslationJob(section, selectedId, sourceLang, { force: true });
    const status = await fetchTranslationQueueStatus();
    const note = describeQueueState(status, selectedId)
      || 'Задача принята сервером. Вкладку можно закрыть.';
    setStatus('success',
      `Запись #${selectedId}: перевод на ${targetLangs.length} язык(ов) поставлен в очередь на VPS. ${note}`);
    startTranslationQueueWatch(selectedId);
    void job;
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  } finally {
    setBusy(false);
  }
}

async function translateCurrentSectionToAvailableLanguages() {
  try {
    const data = parseEditorJson();
    const section = visualSectionSelect.value;
    const preferredSourceLang = visualLangSelect.value || DEFAULT_LANGUAGE;
    const sourceEntries = getSourceEntriesForLanguage(data, section, preferredSourceLang);
    const allLangs = getTranslationLanguages(data);

    if (!sourceEntries.length) {
      throw new Error(`В разделе «${getSectionLabel(section)}» нет записей для перевода.`);
    }

    if (allLangs.length < 2) {
      throw new Error('Недостаточно языков для перевода.');
    }

    const canSaveToServer = Boolean(getAdminPassword());
    const confirmed = await showConfirmModal(
      `Синхронизировать раздел «${escapeHtml(getSectionLabel(section))}»?`,
      `Основной источник: <strong>${escapeHtml(preferredSourceLang)}</strong>. Если в нём нет записи, будет взята EN-версия. Все записи будут обновлены на <strong>${escapeHtml(allLangs.join(', '))}</strong>${canSaveToServer ? ' и сразу сохранены на VPS' : ''}. Структура блоков, ссылки и фото не изменятся.`,
      canSaveToServer ? 'Перевести и сохранить' : 'Перевести локально'
    );
    if (!confirmed) {
      return;
    }

    setBusy(true);
    let done = 0;
    const failures = [];
    const total = sourceEntries.reduce((sum, item) => sum + allLangs.filter((lang) => lang !== item.lang).length, 0);

    for (const source of sourceEntries) {
      const entry = source.entry;
      const sourceLang = source.lang;
      const targetLangs = allLangs.filter((lang) => lang !== sourceLang);
      for (const lang of targetLangs) {
        done += 1;
        setStatus('info', `Синхронизация ${done}/${total}: ${getSectionLabel(section)} #${entry.id} ${sourceLang} → ${lang}`);
        try {
          const translated = await translateEntryForSection(section, entry, lang, sourceLang);
          if (canSaveToServer) await saveEntityToServer(section, lang, translated);
          upsertEntryForLanguage(data, section, lang, translated);
        } catch (error) {
          failures.push({ id: entry.id, lang, message: getErrorMessage(error) });
        }
      }
    }

    setEditorData(data, { markSynced: canSaveToServer && failures.length === 0 });
    const completed = total - failures.length;
    const failureText = failures.length
      ? ` Не сохранились: ${failures.map((item) => `#${item.id} ${item.lang}`).join(', ')}.`
      : '';
    setStatus(failures.length ? 'info' : 'success', `Раздел «${getSectionLabel(section)}»: ${completed}/${total} языковых версий ${canSaveToServer ? 'сохранены на VPS' : 'подготовлены локально'}.${failureText}`);
    setVisualNoticeHtml(renderSyncReportMarkup({
      title: `Раздел синхронизирован · ${getSectionLabel(section)}`,
      sourceLang: preferredSourceLang,
      savedToServer: canSaveToServer && failures.length === 0,
      updated: Array.from(new Set(allLangs.filter((lang) => lang !== preferredSourceLang))),
      failures,
      nextStep: failures.length
        ? 'Повторите «Весь раздел»: уже сохраненные языки останутся целы, а сбойные будут обновлены повторно.'
        : 'Все языковые версии уже на VPS; общее «Сохранить» нажимать не нужно.'
    }), failures.length ? 'error' : 'success');
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  } finally {
    setBusy(false);
  }
}


// ===== IMPROVED BLOCK EDITOR FOR ARTICLES =====
const BLOCK_TYPES = [
  { type: 'text', label: 'Текст', icon: '\u270E' },
  { type: 'quote', label: 'Цитата', icon: '\u201C' },
  { type: 'note', label: 'Заметка', icon: '\u2139' },
  { type: 'image', label: 'Фото', icon: '\uD83D\uDDBC' },
  { type: 'gallery', label: 'Галерея', icon: '\uD83D\uDDBC\uD83D\uDDBC' },
  { type: 'audio', label: 'Аудио', icon: '\u266B' },
  /* Гифка стоит отдельным пунктом, хотя хранится как video с петлёй:
     выбирают по назначению, а не по формату (см. тот же список в
     современном редакторе). */
  { type: 'gif', label: 'Гифка', icon: '\u25C9' },
  { type: 'video', label: 'Видео', icon: '▶' },
  { type: 'link', label: 'Ссылка', icon: '\uD83D\uDD17' },
  { type: 'checklist', label: 'Чеклист', icon: '\u2611' },
  { type: 'map', label: 'Карта', icon: '\uD83D\uDCCD' },
  { type: 'poll', label: 'Опрос', icon: '\uD83D\uDCCA' }
];

let blockCollapseStates = {};

function getBlockTypeLabel(type) {
  const found = BLOCK_TYPES.find((bt) => bt.type === type);
  return found ? found.label : type;
}

function getBlockTypeIcon(type) {
  const found = BLOCK_TYPES.find((bt) => bt.type === type);
  return found ? found.icon : '\u25A0';
}

function getBlockContentPreview(block) {
  const t = block.type || 'text';
  const c = block.content || '';
  if (t === 'text' || t === 'quote' || t === 'note') {
    const text = typeof c === 'string' ? c : '';
    return text.substring(0, 60) + (text.length > 60 ? '...' : '');
  }
  if (t === 'image') return typeof c === 'string' ? (c.substring(0, 40) || 'пусто') : 'пусто';
  if (t === 'gallery') return Array.isArray(c) ? c.length + ' фото' : '0 фото';
  if (t === 'audio') return typeof c === 'string' ? (c.substring(0, 40) || 'пусто') : 'пусто';
  if (t === 'link') return typeof c === 'string' ? (c || 'пусто') : 'пусто';
  if (t === 'checklist') return (c && c.items) ? c.items.length + ' пунктов' : '0 пунктов';
  if (t === 'map') return typeof c === 'string' ? (c || 'место') : 'место';
  if (t === 'poll') return (c && c.question) ? c.question.substring(0, 40) : 'опрос';
  return '';
}

function countWords(text) {
  if (!text || typeof text !== 'string') return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function countChars(text) {
  if (!text || typeof text !== 'string') return 0;
  return text.length;
}

function resolveBlockImageUrl(src) {
  if (!src || typeof src !== 'string') return '';
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('/') || s.startsWith('./') || s.startsWith('data:')) return s;
  return 'https://picsum.photos/seed/' + encodeURIComponent(s) + '/400/250';
}

function renderBlockBody(block, index) {
  const t = block.type || 'text';
  const c = block.content || '';

  if (t === 'text' || t === 'quote' || t === 'note') {
    const textVal = typeof c === 'string' ? c : '';
    const words = countWords(textVal);
    const chars = countChars(textVal);
    return `<textarea data-block-field="content" data-block-index="${index}" class="auto-expand" placeholder="Введите текст...">${escapeHtml(textVal)}</textarea>
    <div class="block-word-count" style="text-align:right;padding:0 4px;">${words} слов · ${chars} символов</div>`;
  }

  if (t === 'image') {
    const src = typeof c === 'string' ? c : '';
    const cap = block.caption || '';
    const alt = block.alt || '';
    const credit = block.credit || '';
    const sourceUrl = block.sourceUrl || '';
    const previewUrl = resolveBlockImageUrl(src);
    return `
      <div><span class="block-field-label">Источник (URL или seed)</span>
      <div style="display:flex;gap:8px;align-items:center;width:100%;">
        <input data-block-field="content" data-block-index="${index}" id="block-img-input-${index}" value="${escapeHtml(src)}" placeholder="URL или imageSeed" oninput="refreshBlockImagePreview(${index})" style="flex:1" />
        <button id="block-img-upload-btn-${index}" class="btn btn-sm" type="button" title="Загрузить с ПК" onclick="triggerBlockImageUpload(${index})">📁 Загрузить</button>
        <input id="block-img-file-${index}" type="file" accept="image/*" onchange="handleBlockImageUpload(${index})" hidden />
      </div></div>
      <div class="block-image-preview" id="block-img-preview-${index}">
        ${previewUrl ? '<img src="' + escapeHtml(previewUrl) + '" referrerpolicy="no-referrer" onerror="this.style.display=\'none\'" />' : '<div class="block-image-preview-empty">Нет превью</div>'}
      </div>
      <div><span class="block-field-label">Подпись</span>
      <input data-block-field="caption" value="${escapeHtml(cap)}" placeholder="Подпись к фото" /></div>
      <div class="block-media-meta-grid">
        <label><span class="block-field-label">ALT-текст</span><input data-block-field="alt" value="${escapeHtml(alt)}" placeholder="Что изображено" /></label>
        <label><span class="block-field-label">Автор / credit</span><input data-block-field="credit" value="${escapeHtml(credit)}" placeholder="Имя автора или студия" /></label>
        <label class="full"><span class="block-field-label">Источник / права</span><input data-block-field="sourceUrl" value="${escapeHtml(sourceUrl)}" placeholder="https://…" /></label>
      </div>`;
  }

  if (t === 'video') {
    const src = typeof c === 'string' ? c : '';
    const cap = block.caption || '';
    const poster = block.poster || '';
    const credit = block.credit || '';
    const sourceUrl = block.sourceUrl || '';
    /* Петля включена сама только у бывших гифок: сервер сохраняет их как
       *.loop.webm, и сайт крутит такой файл по кругу даже без флага.
       Раньше галочка стояла по умолчанию у любого видео — панель обещала
       цикл, а сайт его не делал, потому что там нужен явный флаг. Обещать
       то, чего не происходит, хуже, чем не обещать. */
    const isLoopFile = /[.]loop[.](?:webm|mp4)(?:$|[?#])/i.test(src);
    const isGif = block.mediaKind === 'gif' || isLoopFile;
    const loop = block.loop === undefined ? isLoopFile : !!block.loop;
    const muted = block.muted !== false;
    const isFile = /[.](?:mp4|webm|ogv|ogg)(?:$|[?#])/i.test(src);
    return `
      ${isGif ? '<input type="hidden" data-block-field="mediaKind" value="gif" />' : ''}
      <input type="hidden" data-block-field="videoWebm" value="${escapeHtml(block.videoWebm || '')}" />
      <div><span class="block-field-label">${isGif ? 'Гифка' : 'Видео или GIF'}</span>
      <div style="display:flex;gap:8px;align-items:center;width:100%;">
        <input data-block-field="content" data-block-index="${index}" id="block-video-input-${index}" value="${escapeHtml(src)}" placeholder="Загрузите файл или вставьте ссылку (YouTube, Vimeo, mp4)" style="flex:1" />
        <button id="block-video-upload-btn-${index}" class="btn btn-sm" type="button" title="Загрузить видео или GIF с компьютера" onclick="triggerBlockVideoUpload(${index})">Загрузить</button>
        <input id="block-video-file-${index}" type="file" accept="video/*,image/gif,.mp4,.mov,.m4v,.webm,.gif" onchange="handleBlockVideoUpload(${index})" hidden />
      </div>
      <div class="block-video-hint" id="block-video-hint-${index}">GIF и ролики сжимаются на сервере: гифка на 5 МБ обычно становится файлом около полумегабайта. Гифка сохраняется петлёй и крутится по кругу без панели управления.</div>
      </div>
      <div class="block-image-preview" id="block-video-preview-${index}">
        ${isFile
          ? videoPreviewHtml(src, block.videoWebm, block.poster)
          : (src ? '<div class="block-image-preview-empty">Внешнее видео: ' + escapeHtml(src.slice(0, 60)) + '</div>' : '<div class="block-image-preview-empty">Файл не выбран</div>')}
      </div>
      <div class="block-video-toggles">
        <label><input type="checkbox" data-block-field="loop" ${loop ? 'checked' : ''}> Петля: играет само и по кругу</label>
        <label><input type="checkbox" data-block-field="muted" ${muted ? 'checked' : ''}> Без звука</label>
      </div>
      <div><span class="block-field-label">Подпись</span>
      <input data-block-field="caption" value="${escapeHtml(cap)}" placeholder="Подпись под видео" /></div>
      <div class="block-media-meta-grid">
        <label><span class="block-field-label">Обложка (кадр)</span><input data-block-field="poster" value="${escapeHtml(poster)}" placeholder="Ставится сама при загрузке файла" /></label>
        <label><span class="block-field-label">Автор / credit</span><input data-block-field="credit" value="${escapeHtml(credit)}" placeholder="Имя автора или студия" /></label>
        <label class="full"><span class="block-field-label">Источник / права</span><input data-block-field="sourceUrl" value="${escapeHtml(sourceUrl)}" placeholder="https://…" /></label>
      </div>`;
  }

  if (t === 'gallery') {
    const items = Array.isArray(c) ? c : [];
    const cap = block.caption || '';
    const alts = Array.isArray(block.alts) ? block.alts : [];
    let html = '<span class="block-field-label">Элементы галереи (URL или seed)</span><div class="block-gallery-items" data-block-gallery="' + index + '">';
    items.forEach((item, gi) => {
      html += `<div class="block-gallery-item" style="display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:6px;align-items:center;width:100%;margin-bottom:8px;">
        <input data-gallery-item="${gi}" id="block-gallery-input-${index}-${gi}" value="${escapeHtml(item)}" placeholder="URL или seed" style="flex:1" />
        <button id="block-gallery-upload-btn-${index}-${gi}" class="btn btn-sm" type="button" title="Загрузить с ПК" onclick="triggerBlockGalleryUpload(${index}, ${gi})">📁</button>
        <input id="block-gallery-file-${index}-${gi}" type="file" accept="image/*" onchange="handleBlockGalleryUpload(${index}, ${gi})" hidden />
        <button type="button" class="block-action-btn danger" onclick="removeGalleryItem(${index}, ${gi})" title="Удалить"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
        <input data-gallery-alt="${gi}" value="${escapeHtml(alts[gi] || '')}" placeholder="ALT-текст / подпись к этому фото" style="grid-column:1 / -1" />
      </div>`;
    });
    html += '</div><button type="button" class="add-block-btn" onclick="addGalleryItem(' + index + ')">+ элемент</button>';
    // Gallery preview
    const previews = items.filter(Boolean).map(item => resolveBlockImageUrl(item)).filter(Boolean);
    if (previews.length) {
      html += '<div class="block-gallery-preview">';
      previews.forEach(url => {
        html += '<img src="' + escapeHtml(url) + '" referrerpolicy="no-referrer" onerror="this.style.display=\'none\'" />';
      });
      html += '</div>';
    }
    html += '<div><span class="block-field-label">Подпись</span><input data-block-field="caption" value="' + escapeHtml(cap) + '" placeholder="Подпись к галерее" /></div>';
    return html;
  }

  if (t === 'audio') {
    const src = typeof c === 'string' ? c : '';
    const cap = block.caption || '';
    return `
      <div><span class="block-field-label">URL аудио</span>
      <input data-block-field="content" value="${escapeHtml(src)}" placeholder="https://..." /></div>
      <div><span class="block-field-label">Подпись</span>
      <input data-block-field="caption" value="${escapeHtml(cap)}" placeholder="Описание аудио" /></div>`;
  }

  if (t === 'video') {
    const src = typeof c === 'string' ? c : '';
    const cap = block.caption || '';
    const poster = block.poster || '';
    const credit = block.credit || '';
    const sourceUrl = block.sourceUrl || '';
    return `
      <div><span class="block-field-label">Ссылка на видео</span>
      <input data-block-field="content" value="${escapeHtml(src)}" placeholder="YouTube, Vimeo или прямой .mp4/.webm URL" /></div>
      <div><span class="block-field-label">Постер (необязательно)</span>
      <input data-block-field="poster" value="${escapeHtml(poster)}" placeholder="https://…/cover.jpg" /></div>
      <div><span class="block-field-label">Подпись</span>
      <input data-block-field="caption" value="${escapeHtml(cap)}" placeholder="Описание видео" /></div>
      <div class="block-media-meta-grid">
        <label><span class="block-field-label">Автор / credit</span><input data-block-field="credit" value="${escapeHtml(credit)}" placeholder="Автор или студия" /></label>
        <label><span class="block-field-label">Источник / права</span><input data-block-field="sourceUrl" value="${escapeHtml(sourceUrl)}" placeholder="https://…" /></label>
      </div>`;
  }

  if (t === 'link') {
    const text = typeof c === 'string' ? c : '';
    const url = block.url || '';
    return `
      <div><span class="block-field-label">Текст ссылки</span>
      <input data-block-field="content" value="${escapeHtml(text)}" placeholder="Текст" /></div>
      <div><span class="block-field-label">URL</span>
      <input data-block-field="url" value="${escapeHtml(url)}" placeholder="https://..." /></div>`;
  }

  if (t === 'checklist') {
    const items = (c && c.items) ? c.items : [];
    const cap = block.caption || '';
    let html = '<span class="block-field-label">Элементы чеклиста</span><div class="block-checklist-items" data-block-checklist="' + index + '">';
    items.forEach((item, ci) => {
      html += '<div class="block-checklist-item"><input data-checklist-item="' + ci + '" value="' + escapeHtml(item) + '" placeholder="Пункт..." /><button type="button" class="block-action-btn danger" onclick="removeChecklistItem(' + index + ', ' + ci + ')" title="Удалить">\u2716</button></div>';
    });
    html += '</div><button type="button" class="add-block-btn" onclick="addChecklistItem(' + index + ')">+ пункт</button>';
    html += '<div><span class="block-field-label">Заголовок</span><input data-block-field="caption" value="' + escapeHtml(cap) + '" placeholder="Заголовок чеклиста" /></div>';
    return html;
  }

  if (t === 'map') {
    const place = typeof c === 'string' ? c : '';
    const lat = (block.coordinates && block.coordinates.lat) || '';
    const lng = (block.coordinates && block.coordinates.lng) || '';
    return `
      <div><span class="block-field-label">Место</span>
      <input data-block-field="content" value="${escapeHtml(place)}" placeholder="Название места" /></div>
      <div class="block-field-row">
        <div><span class="block-field-label">Широта (lat)</span><input data-block-field="lat" type="number" step="any" value="${escapeHtml(String(lat))}" /></div>
        <div><span class="block-field-label">Долгота (lng)</span><input data-block-field="lng" type="number" step="any" value="${escapeHtml(String(lng))}" /></div>
      </div>`;
  }

  if (t === 'poll') {
    const question = (c && c.question) ? c.question : '';
    const options = (c && c.options) ? c.options : [];
    let html = '<div><span class="block-field-label">Вопрос</span><input data-block-field="poll-question" value="' + escapeHtml(question) + '" placeholder="Вопрос опроса" /></div>';
    html += '<span class="block-field-label">Варианты</span><div class="block-poll-options" data-block-poll="' + index + '">';
    options.forEach((opt, oi) => {
      html += '<div class="block-poll-option"><input data-poll-label="' + oi + '" value="' + escapeHtml(opt.label || '') + '" placeholder="Вариант" /><input data-poll-votes="' + oi + '" type="number" min="0" value="' + (opt.votes || 0) + '" placeholder="Голоса" /><button type="button" class="block-action-btn danger" onclick="removePollOption(' + index + ', ' + oi + ')" title="Удалить">\u2716</button></div>';
    });
    html += '</div><button type="button" class="add-block-btn" onclick="addPollOption(' + index + ')">+ вариант</button>';
    return html;
  }

  // Fallback: raw JSON
  const raw = typeof c === 'object' ? JSON.stringify(c, null, 2) : String(c);
  return '<textarea data-block-field="content-raw">' + escapeHtml(raw) + '</textarea>';
}


window.mdeInstances = {};

function redrawBlockEditor(blocks) {
  // Articles use the modern Editor.js editor — re-mount it with the new blocks.
  if (window.__modernEditorActive) { mountModernEditor(blocks); return; }
  const editorEl = document.getElementById('vf-block-editor');
  if (!editorEl) return;
  // Cleanup old EasyMDE instances
  if (window.mdeInstances) {
    Object.values(window.mdeInstances).forEach(mde => {
      try { mde.toTextArea(); mde.cleanup(); } catch(e){}
    });
    window.mdeInstances = {};
  }
  editorEl.innerHTML = renderBlockEditor(blocks);
  bindBlockEditorEvents();
}

function renderBlockEditor(blocks) {
  if (!Array.isArray(blocks)) blocks = [];
  let html = '';

  // Stats bar
  let totalWords = 0;
  let totalChars = 0;
  blocks.forEach(b => {
    if ((b.type === 'text' || b.type === 'quote' || b.type === 'note') && typeof b.content === 'string') {
      totalWords += countWords(b.content);
      totalChars += countChars(b.content);
    }
  });

  if (blocks.length > 0) {
    html += '<div class="block-collapse-all-row">';
    html += '<button type="button" class="block-collapse-all-btn" onclick="collapseAllBlocks()">Свернуть все</button>';
    html += '<button type="button" class="block-collapse-all-btn" onclick="expandAllBlocks()">Развернуть все</button>';
    html += '</div>';
  }

  blocks.forEach((block, i) => {
    const t = block.type || 'text';
    const isCollapsed = blockCollapseStates[i] === true;
    const preview = getBlockContentPreview(block);

    // Insert-between button before each block
    html += '<div class="block-insert-between"><button type="button" class="block-insert-btn" onclick="showInsertMenu(' + i + ', this)" title="Вставить блок"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg></button></div>';

    html += '<div class="block-card' + (isCollapsed ? ' collapsed' : '') + '" data-block-index="' + i + '" data-block-type="' + t + '" draggable="true">';
    html += '<div class="block-card-header">';
    html += '<span class="block-drag-handle" title="Перетащить"></span>';
    /* Гифка хранится как video, но в шапке блока должна называться гифкой:
       иначе редактор ищет её глазами среди «Видео». */
    const badgeType = (t === 'video' && (block.mediaKind === 'gif' || /[.]loop[.](?:webm|mp4)(?:$|[?#])/i.test(String(block.content || '')))) ? 'gif' : t;
    html += '<span class="block-type-badge type-' + badgeType + '">' + getBlockTypeIcon(badgeType) + ' ' + escapeHtml(getBlockTypeLabel(badgeType)) + '</span>';
    html += '<span style="font-size:.6rem;color:var(--text-muted);opacity:.5;">#' + (i + 1) + '</span>';
    if (preview && isCollapsed) {
      html += '<span class="block-content-preview">' + escapeHtml(preview) + '</span>';
    }
    if ((t === 'text' || t === 'quote' || t === 'note') && typeof block.content === 'string') {
      const w = countWords(block.content);
      if (w > 0) html += '<span class="block-word-count">' + w + ' сл.</span>';
    }
    html += '<div class="block-actions">';

    // Collapse/Expand Icon
    const collapseIcon = isCollapsed
      ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>'
      : '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>';
    html += '<button type="button" class="block-action-btn collapse-btn" onclick="toggleBlockCollapse(' + i + ')" title="' + (isCollapsed ? 'Развернуть' : 'Свернуть') + '">' + collapseIcon + '</button>';

    // Duplicate Icon
    html += '<button type="button" class="block-action-btn" onclick="duplicateBlock(' + i + ')" title="Дублировать"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></button>';

    // Move Up Icon
    html += '<button type="button" class="block-action-btn" onclick="moveBlock(' + i + ', -1)" title="Вверх" ' + (i === 0 ? 'disabled' : '') + '><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg></button>';

    // Move Down Icon
    html += '<button type="button" class="block-action-btn" onclick="moveBlock(' + i + ', 1)" title="Вниз" ' + (i === blocks.length - 1 ? 'disabled' : '') + '><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button>';

    // Remove Icon
    html += '<button type="button" class="block-action-btn danger" onclick="removeBlock(' + i + ')" title="Удалить блок"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>';

    html += '</div>';
    html += '</div>';
    html += '<div class="block-card-body">' + renderBlockBody(block, i) + '</div>';
    html += '</div>';
  });

  // Add block row at end
  html += '<div class="add-block-row">';
  BLOCK_TYPES.forEach((bt) => {
    html += '<button type="button" class="add-block-btn" onclick="addBlock(\'' + bt.type + '\')">' + bt.icon + ' ' + escapeHtml(bt.label) + '</button>';
  });
  html += '</div>';

  // Stats bar
  if (blocks.length > 0) {
    html += '<div class="block-stats-bar">';
    html += '<span>\u2630 ' + blocks.length + ' блоков</span>';
    html += '<span>\u270E ' + totalWords + ' слов</span>';
    html += '<span>\u2328 ' + totalChars + ' символов</span>';
    html += '</div>';
  }

  return html;
}

function bindBlockEditorEvents() {
  const editorEl = document.getElementById('vf-block-editor');
  if (!editorEl) return;
  if (typeof window._schedulePreviewRefresh === 'function') window._schedulePreviewRefresh(80);

  // Initialize EasyMDE for text blocks
  if (typeof EasyMDE !== 'undefined') {
    editorEl.querySelectorAll('textarea[data-block-field="content"]').forEach(ta => {
      const idx = ta.getAttribute('data-block-index');
      if (!idx) return;

      const mde = new EasyMDE({
        element: ta,
        spellChecker: false,
        status: false,
        minHeight: '80px',
        placeholder: 'Напишите текст...',
        toolbar: ['bold', 'italic', 'strikethrough', 'heading', '|', 'quote', 'unordered-list', 'ordered-list', '|', 'link', 'guide'],
        uploadImage: true,
        imageUploadFunction: async function(file, onSuccess, onError) {
          try {
            showToast('info', 'Загрузка фото...');
            const url = await uploadImageReturnUrl(file);
            onSuccess(url);
            showToast('success', 'Фото добавлено в текст');
          } catch (err) {
            onError(err.message || 'Ошибка загрузки');
            showToast('error', err.message || 'Ошибка загрузки');
          }
        }
      });

      mde.codemirror.on('change', () => {
        const val = mde.value();
        if (typeof scheduleVisualAutoSync === 'function') scheduleVisualAutoSync();
        const wordCountEl = ta.parentElement.querySelector('.block-word-count');
        if (wordCountEl) {
          const words = val.trim().split(/\s+/).filter(Boolean).length;
          const chars = val.length;
          wordCountEl.textContent = `${words} слов · ${chars} символов`;
        }
        if (typeof window._schedulePreviewRefresh === 'function') window._schedulePreviewRefresh(80);
      });

      window.mdeInstances[idx] = mde;
    });
  }

  // Drag & drop
  const cards = editorEl.querySelectorAll('.block-card[draggable]');
  cards.forEach(card => {
    card.addEventListener('dragstart', handleBlockDragStart);
    card.addEventListener('dragend', handleBlockDragEnd);
    card.addEventListener('dragover', handleBlockDragOver);
    card.addEventListener('dragenter', handleBlockDragEnter);
    card.addEventListener('dragleave', handleBlockDragLeave);
    card.addEventListener('drop', handleBlockDrop);
  });

  queueMicrotask(() => {
    try {
      refreshCreatorQualityFromForm();
    } catch {}
  });
}

function autoExpandTextarea(ta) {
  ta.style.height = 'auto';
  ta.style.height = ta.scrollHeight + 'px';
}

function updateBlockWordCount(ta) {
  const countEl = ta.parentElement.querySelector('.block-word-count');
  if (countEl) {
    const words = countWords(ta.value);
    const chars = countChars(ta.value);
    countEl.textContent = words + ' слов \u00B7 ' + chars + ' символов';
  }
}

// ===== DRAG & DROP =====
let dragSrcIndex = null;

function handleBlockDragStart(e) {
  dragSrcIndex = Number(this.dataset.blockIndex);
  this.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', String(dragSrcIndex));
}

function handleBlockDragEnd(e) {
  this.classList.remove('dragging');
  document.querySelectorAll('.block-card.drag-over').forEach(el => el.classList.remove('drag-over'));
}

function handleBlockDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
}

function handleBlockDragEnter(e) {
  e.preventDefault();
  const card = e.target.closest('.block-card');
  if (card && Number(card.dataset.blockIndex) !== dragSrcIndex) {
    card.classList.add('drag-over');
  }
}

function handleBlockDragLeave(e) {
  const card = e.target.closest('.block-card');
  if (card) {
    const rect = card.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
      card.classList.remove('drag-over');
    }
  }
}

function handleBlockDrop(e) {
  e.preventDefault();
  const card = e.target.closest('.block-card');
  if (!card) return;
  const targetIndex = Number(card.dataset.blockIndex);
  if (targetIndex === dragSrcIndex || dragSrcIndex === null) return;

  const blocks = collectBlockEditorContent();
  const moved = blocks.splice(dragSrcIndex, 1)[0];
  blocks.splice(targetIndex, 0, moved);

  // Shift collapse states
  const newStates = {};
  blocks.forEach((_, i) => { newStates[i] = false; });
  blockCollapseStates = newStates;

  const editorEl = document.getElementById('vf-block-editor');
  if (editorEl) {
    redrawBlockEditor(blocks);}
  dragSrcIndex = null;
}

// ===== TEXT FORMATTING =====
window.wrapSelection = function(blockIndex, before, after) {
  const ta = document.querySelector('[data-block-field="content"][data-block-index="' + blockIndex + '"]');
  if (!ta) return;
  const start = ta.selectionStart;
  const end = ta.selectionEnd;
  const text = ta.value;
  const selected = text.substring(start, end) || 'текст';
  ta.value = text.substring(0, start) + before + selected + after + text.substring(end);
  ta.focus();
  ta.setSelectionRange(start + before.length, start + before.length + selected.length);
  autoExpandTextarea(ta);
  updateBlockWordCount(ta);
};

// ===== BLOCK COLLAPSE =====
window.toggleBlockCollapse = function(index) {
  blockCollapseStates[index] = !blockCollapseStates[index];
  const blocks = collectBlockEditorContent();
  const editorEl = document.getElementById('vf-block-editor');
  if (editorEl) {
    redrawBlockEditor(blocks);}
};

window.collapseAllBlocks = function() {
  const blocks = collectBlockEditorContent();
  blocks.forEach((_, i) => { blockCollapseStates[i] = true; });
  const editorEl = document.getElementById('vf-block-editor');
  if (editorEl) {
    redrawBlockEditor(blocks);}
};

window.expandAllBlocks = function() {
  blockCollapseStates = {};
  const blocks = collectBlockEditorContent();
  const editorEl = document.getElementById('vf-block-editor');
  if (editorEl) {
    redrawBlockEditor(blocks);}
};

// ===== IMAGE PREVIEW =====
window.refreshBlockImagePreview = function(index) {
  const input = document.querySelector('[data-block-field="content"][data-block-index="' + index + '"]');
  const preview = document.getElementById('block-img-preview-' + index);
  if (!input || !preview) return;
  const url = resolveBlockImageUrl(input.value);
  if (url) {
    preview.innerHTML = '<img src="' + escapeHtml(url) + '" referrerpolicy="no-referrer" onerror="this.style.display=\'none\'" />';
  } else {
    preview.innerHTML = '<div class="block-image-preview-empty">Нет превью</div>';
  }
};

window.refreshBlockGalleryPreview = function(index) {
  const container = document.querySelector('.block-gallery-items[data-block-gallery="' + index + '"]');
  if (!container) return;
  const inputs = Array.from(container.querySelectorAll('input[data-block-gallery-field="url"]'));
  const urls = inputs.map(i => resolveBlockImageUrl(i.value)).filter(Boolean);

  let previewDiv = container.nextElementSibling;
  while (previewDiv && previewDiv.tagName === 'BUTTON') {
    previewDiv = previewDiv.nextElementSibling;
  }

  if (!previewDiv || !previewDiv.classList.contains('block-gallery-preview')) {
    const addBtn = container.nextElementSibling;
    const newPreview = document.createElement('div');
    newPreview.className = 'block-gallery-preview';
    addBtn.parentNode.insertBefore(newPreview, addBtn.nextSibling);
    previewDiv = newPreview;
  }

  if (urls.length === 0) {
    previewDiv.innerHTML = '';
    return;
  }

  previewDiv.innerHTML = urls.map(url => `<img src="${escapeHtml(url)}" referrerpolicy="no-referrer" onerror="this.style.display='none'" />`).join('');
};

// ===== INSERT BLOCK BETWEEN =====
window.showInsertMenu = function(beforeIndex, triggerEl) {
  const existingOverlay = document.querySelector('.block-insert-overlay');
  const existingPopup = document.querySelector('.block-insert-popup');
  if (existingOverlay) existingOverlay.remove();
  if (existingPopup) existingPopup.remove();

  const overlay = document.createElement('div');
  overlay.className = 'block-insert-overlay';
  document.body.appendChild(overlay);

  const popup = document.createElement('div');
  popup.className = 'block-insert-popup';
  popup.innerHTML = BLOCK_TYPES.map(bt =>
    `<button class="block-insert-popup-btn" type="button" data-type="${bt.type}"><span class="popup-icon">${bt.icon}</span>${escapeHtml(bt.label)}</button>`
  ).join('');
  document.body.appendChild(popup);

  if (triggerEl) {
    const rect = triggerEl.getBoundingClientRect();
    popup.style.top = (rect.bottom + 4) + 'px';
    popup.style.left = Math.max(8, rect.left) + 'px';
  } else {
    popup.style.top = '50%';
    popup.style.left = '50%';
    popup.style.transform = 'translate(-50%, -50%)';
  }

  const closePopup = () => { overlay.remove(); popup.remove(); };
  overlay.addEventListener('click', closePopup);

  popup.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-type]');
    if (!btn) return;
    closePopup();
    const type = btn.dataset.type;
    const blocks = collectBlockEditorContent();
    blocks.splice(beforeIndex, 0, makeEditorBlock(type));
    const newStates = {};
    Object.keys(blockCollapseStates).forEach(k => {
      const ki = Number(k);
      if (ki >= beforeIndex) newStates[ki + 1] = blockCollapseStates[ki];
      else newStates[ki] = blockCollapseStates[ki];
    });
    blockCollapseStates = newStates;

    const editorEl = document.getElementById('vf-block-editor');
    if (editorEl) {
      redrawBlockEditor(blocks);}
  });
};

// ===== BLOCK DUPLICATION =====
window.duplicateBlock = function(index) {
  const blocks = collectBlockEditorContent();
  if (index < 0 || index >= blocks.length) return;
  const clone = JSON.parse(JSON.stringify(blocks[index]));
  blocks.splice(index + 1, 0, clone);
  const editorEl = document.getElementById('vf-block-editor');
  if (editorEl) {
    redrawBlockEditor(blocks);}
};

function getCurrentArticleBlocks() {
  const editorEl = document.getElementById('vf-block-editor');
  if (!editorEl) return [];
  return collectBlockEditorContent();
}

function collectBlockEditorContent() {
  // When the modern Editor.js editor is active, its synced cache is the source.
  if (window.__modernEditorActive) return (window.__modernBlocksCache || []);

  const editorEl = document.getElementById('vf-block-editor');
  if (!editorEl) return [];

  const blockCards = editorEl.querySelectorAll('.block-card');
  const blocks = [];

  blockCards.forEach((card) => {
    const body = card.querySelector('.block-card-body');
    if (!body) return;

    const blockType = card.dataset.blockType || detectBlockType(body);
    const block = buildBlockFromDom(blockType, body);
    if (block) blocks.push(block);
  });

  return blocks;
}

function detectBlockType(body) {
  const card = body.closest('.block-card');
  if (card && card.dataset.blockType) return card.dataset.blockType;

  if (body.querySelector('[data-block-field="poll-question"]')) return 'poll';
  if (body.querySelector('[data-block-checklist]')) return 'checklist';
  if (body.querySelector('[data-block-gallery]')) return 'gallery';
  if (body.querySelector('[data-block-field="url"]')) return 'link';
  if (body.querySelector('[data-block-field="lat"]')) return 'map';
  if (body.querySelector('[data-block-field="content-raw"]')) return 'raw';

  const contentField = body.querySelector('[data-block-field="content"]');
  const captionField = body.querySelector('[data-block-field="caption"]');

  if (contentField && contentField.tagName === 'TEXTAREA' && !captionField) {
    const badge = body.closest('.block-card').querySelector('.block-type-badge');
    const badgeText = badge ? badge.textContent.trim().toLowerCase() : '';
    if (badgeText.includes('цитата')) return 'quote';
    if (badgeText.includes('заметка')) return 'note';
    return 'text';
  }

  if (contentField && contentField.tagName === 'INPUT' && captionField) {
    const badge = body.closest('.block-card').querySelector('.block-type-badge');
    const badgeText = badge ? badge.textContent.trim().toLowerCase() : '';
    if (badgeText.includes('аудио')) return 'audio';
    return 'image';
  }

  return 'text';
}

function buildBlockFromDom(type, body) {
  if (type === 'text' || type === 'quote' || type === 'note') {
    const ta = body.querySelector('[data-block-field="content"]');
    if (ta) {
      const idx = ta.getAttribute('data-block-index');
      if (window.mdeInstances && window.mdeInstances[idx]) {
        return { type, content: window.mdeInstances[idx].value() };
      }
      return { type, content: ta.value };
    }
    return { type, content: '' };
  }

  if (type === 'image') {
    const src = body.querySelector('[data-block-field="content"]');
    const cap = body.querySelector('[data-block-field="caption"]');
    const alt = body.querySelector('[data-block-field="alt"]');
    const credit = body.querySelector('[data-block-field="credit"]');
    const sourceUrl = body.querySelector('[data-block-field="sourceUrl"]');
    const block = { type: 'image', content: src ? src.value.trim() : '' };
    if (cap && cap.value.trim()) block.caption = cap.value.trim();
    if (alt && alt.value.trim()) block.alt = alt.value.trim();
    if (credit && credit.value.trim()) block.credit = credit.value.trim();
    if (sourceUrl && sourceUrl.value.trim()) block.sourceUrl = sourceUrl.value.trim();
    return block;
  }

  if (type === 'gallery') {
    const items = [];
    const alts = [];
    body.querySelectorAll('[data-gallery-item]').forEach((inp) => {
      if (inp.value.trim()) {
        items.push(inp.value.trim());
        const alt = body.querySelector('[data-gallery-alt="' + inp.getAttribute('data-gallery-item') + '"]');
        alts.push(alt && alt.value.trim() ? alt.value.trim() : '');
      }
    });
    const cap = body.querySelector('[data-block-field="caption"]');
    const block = { type: 'gallery', content: items };
    if (cap && cap.value.trim()) block.caption = cap.value.trim();
    if (alts.some(Boolean)) block.alts = alts;
    return block;
  }

  if (type === 'audio') {
    const src = body.querySelector('[data-block-field="content"]');
    const cap = body.querySelector('[data-block-field="caption"]');
    const block = { type: 'audio', content: src ? src.value.trim() : '' };
    if (cap && cap.value.trim()) block.caption = cap.value.trim();
    return block;
  }

  if (type === 'video') {
    const src = body.querySelector('[data-block-field="content"]');
    const cap = body.querySelector('[data-block-field="caption"]');
    const poster = body.querySelector('[data-block-field="poster"]');
    const credit = body.querySelector('[data-block-field="credit"]');
    const sourceUrl = body.querySelector('[data-block-field="sourceUrl"]');
    const loopField = body.querySelector('[data-block-field="loop"]');
    const mutedField = body.querySelector('[data-block-field="muted"]');
    const kindField = body.querySelector('[data-block-field="mediaKind"]');
    const webmField = body.querySelector('[data-block-field="videoWebm"]');
    const block = { type: 'video', content: src ? src.value.trim() : '' };
    /* Второй формат живёт в скрытом поле: он не редактируется руками, но
       обязан пережить сохранение — иначе Safari снова остаётся без mp4-пары. */
    if (webmField && webmField.value.trim()) block.videoWebm = webmField.value.trim();
    /* Признак «это гифка» собирается вместе с остальным: сборка идёт из DOM,
       и поле, которого нет в разметке, тихо теряется при каждом сохранении. */
    if (kindField && kindField.value) block.mediaKind = kindField.value;
    /* Петля без «без звука» не запустится: браузеры не дают автозапуск со
       звуком. Поэтому одно включает другое, а не спорит с ним. */
    if (loopField) block.loop = !!loopField.checked;
    if (mutedField) block.muted = !!mutedField.checked || !!(loopField && loopField.checked);
    if (cap && cap.value.trim()) block.caption = cap.value.trim();
    if (poster && poster.value.trim()) block.poster = poster.value.trim();
    if (credit && credit.value.trim()) block.credit = credit.value.trim();
    if (sourceUrl && sourceUrl.value.trim()) block.sourceUrl = sourceUrl.value.trim();
    return block;
  }

  if (type === 'link') {
    const text = body.querySelector('[data-block-field="content"]');
    const url = body.querySelector('[data-block-field="url"]');
    return { type: 'link', content: text ? text.value.trim() : '', url: url ? url.value.trim() : '' };
  }

  if (type === 'checklist') {
    const items = [];
    body.querySelectorAll('[data-checklist-item]').forEach((inp) => {
      if (inp.value.trim()) items.push(inp.value.trim());
    });
    const cap = body.querySelector('[data-block-field="caption"]');
    const block = { type: 'checklist', content: { items } };
    if (cap && cap.value.trim()) block.caption = cap.value.trim();
    return block;
  }

  if (type === 'map') {
    const place = body.querySelector('[data-block-field="content"]');
    const lat = body.querySelector('[data-block-field="lat"]');
    const lng = body.querySelector('[data-block-field="lng"]');
    const block = { type: 'map', content: place ? place.value.trim() : '' };
    const latVal = lat ? parseFloat(lat.value) : NaN;
    const lngVal = lng ? parseFloat(lng.value) : NaN;
    if (!Number.isNaN(latVal) && !Number.isNaN(lngVal)) {
      block.coordinates = { lat: latVal, lng: lngVal };
    }
    return block;
  }

  if (type === 'poll') {
    const q = body.querySelector('[data-block-field="poll-question"]');
    const options = [];
    body.querySelectorAll('[data-poll-label]').forEach((inp, oi) => {
      const votesInp = body.querySelector('[data-poll-votes="' + oi + '"]');
      options.push({
        label: inp.value.trim(),
        votes: votesInp ? parseInt(votesInp.value, 10) || 0 : 0
      });
    });
    return { type: 'poll', content: { question: q ? q.value.trim() : '', options } };
  }

  // raw fallback
  const raw = body.querySelector('[data-block-field="content-raw"]');
  if (raw) {
    try {
      return { type: 'text', content: JSON.parse(raw.value) };
    } catch (e) {
      return { type: 'text', content: raw.value };
    }
  }

  return { type: 'text', content: '' };
}

// Global block manipulation functions (called from onclick)
window.moveBlock = function(index, direction) {
  const blocks = collectBlockEditorContent();
  const newIndex = index + direction;
  if (newIndex < 0 || newIndex >= blocks.length) return;
  const temp = blocks[index];
  blocks[index] = blocks[newIndex];
  blocks[newIndex] = temp;
  // Swap collapse states
  const s1 = blockCollapseStates[index];
  const s2 = blockCollapseStates[newIndex];
  blockCollapseStates[index] = s2;
  blockCollapseStates[newIndex] = s1;
  const editorEl = document.getElementById('vf-block-editor');
  if (editorEl) {
    redrawBlockEditor(blocks);}
};

window.removeBlock = async function(index) {
  if (!(await showConfirmModal(`Удалить блок #${index + 1}?`, 'Блок исчезнет из статьи после сохранения.', 'Удалить'))) return;
  const blocks = collectBlockEditorContent();
  blocks.splice(index, 1);
  // Shift collapse states
  const newStates = {};
  blocks.forEach((_, i) => { newStates[i] = blockCollapseStates[i >= index ? i + 1 : i] || false; });
  blockCollapseStates = newStates;
  const editorEl = document.getElementById('vf-block-editor');
  if (editorEl) {
    redrawBlockEditor(blocks);}
};

/* Одна фабрика на оба места вставки — палитру внизу и меню между блоками.
   Раньше заготовка блока была написана дважды, и любой новый тип пришлось бы
   заводить в двух местах (а забыть — в одном). */
function makeEditorBlock(type) {
  if (type === 'gallery') return { type, content: [] };
  if (type === 'checklist') return { type, content: { items: [''] } };
  if (type === 'poll') return { type, content: { question: '', options: [{ label: '', votes: 0 }] } };
  if (type === 'map') return { type, content: '', coordinates: { lat: 0, lng: 0 } };
  /* Гифка — это video с петлёй: отдельный тип блока пришлось бы учить и
     сайту, и переводам, и экспорту, ради разницы, которая касается только
     редактора. */
  if (type === 'gif') return { type: 'video', mediaKind: 'gif', content: '', loop: true, muted: true };
  return { type, content: '' };
}

window.addBlock = function(type) {
  const blocks = collectBlockEditorContent();
  const newBlock = makeEditorBlock(type);
  blocks.push(newBlock);
  const editorEl = document.getElementById('vf-block-editor');
  if (editorEl) {
    redrawBlockEditor(blocks);// Scroll to new block
    const lastCard = editorEl.querySelector('.block-card:last-of-type');
    if (lastCard) lastCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
};

window.addGalleryItem = function(blockIndex) {
  const blocks = collectBlockEditorContent();
  if (blocks[blockIndex] && blocks[blockIndex].type === 'gallery') {
    if (!Array.isArray(blocks[blockIndex].content)) blocks[blockIndex].content = [];
    blocks[blockIndex].content.push('');
    const editorEl = document.getElementById('vf-block-editor');
    if (editorEl) { redrawBlockEditor(blocks);}
  }
};

window.removeGalleryItem = function(blockIndex, itemIndex) {
  const blocks = collectBlockEditorContent();
  if (blocks[blockIndex] && Array.isArray(blocks[blockIndex].content)) {
    blocks[blockIndex].content.splice(itemIndex, 1);
    const editorEl = document.getElementById('vf-block-editor');
    if (editorEl) { redrawBlockEditor(blocks);}
  }
};

window.addChecklistItem = function(blockIndex) {
  const blocks = collectBlockEditorContent();
  if (blocks[blockIndex] && blocks[blockIndex].type === 'checklist') {
    if (!blocks[blockIndex].content || !blocks[blockIndex].content.items) blocks[blockIndex].content = { items: [] };
    blocks[blockIndex].content.items.push('');
    const editorEl = document.getElementById('vf-block-editor');
    if (editorEl) { redrawBlockEditor(blocks);}
  }
};

window.removeChecklistItem = function(blockIndex, itemIndex) {
  const blocks = collectBlockEditorContent();
  if (blocks[blockIndex] && blocks[blockIndex].content && blocks[blockIndex].content.items) {
    blocks[blockIndex].content.items.splice(itemIndex, 1);
    const editorEl = document.getElementById('vf-block-editor');
    if (editorEl) { redrawBlockEditor(blocks);}
  }
};

window.addPollOption = function(blockIndex) {
  const blocks = collectBlockEditorContent();
  if (blocks[blockIndex] && blocks[blockIndex].type === 'poll') {
    if (!blocks[blockIndex].content || !blocks[blockIndex].content.options) blocks[blockIndex].content = { question: '', options: [] };
    blocks[blockIndex].content.options.push({ label: '', votes: 0 });
    const editorEl = document.getElementById('vf-block-editor');
    if (editorEl) { redrawBlockEditor(blocks);}
  }
};

window.removePollOption = function(blockIndex, optionIndex) {
  const blocks = collectBlockEditorContent();
  if (blocks[blockIndex] && blocks[blockIndex].content && blocks[blockIndex].content.options) {
    blocks[blockIndex].content.options.splice(optionIndex, 1);
    const editorEl = document.getElementById('vf-block-editor');
    if (editorEl) { redrawBlockEditor(blocks);}
  }
};

async function addVisualEntry() {
  try {
    setBusy(true);
    const data = parseEditorJson();
    const section = visualSectionSelect.value;
    const nextId = getNextEntryId(data, section);
    const entry = { ...createDefaultEntry(section, nextId), draft: true };

    if (section === 'items' && pendingHomepageCategory) {
      entry.homeCategory = pendingHomepageCategory;
      pendingHomepageCategory = null;
    }
    if (section === 'items') inheritHomepageFields(entry);

    // One path for every “create” action: put a real EN draft in the canonical
    // collection, open it, then persist that very entity. The older path
    // created a local record in whichever language happened to be selected;
    // the dropdown only reads canonical EN records and immediately jumped back
    // to a previous published entry.
    const { draft } = stageCanonicalDraft(data, section, entry);
    setStatus('info', `Создаю черновик #${nextId} на VPS…`);
    await persistNewCanonicalDraft(section, draft);
    const createdMessage = section === 'articles'
      ? 'Создана статья'
      : section === 'reviews'
        ? 'Создан обзор'
        : section === 'items'
          ? 'Создана фото-карточка'
          : 'Создана запись';
    setStatus('success', `${createdMessage} #${nextId} как черновик в EN и сохранена на VPS. Для всех 7 языков используйте «Синхронизировать» после заполнения.`);
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  } finally {
    setBusy(false);
  }
}

// Array order is meaningful on the live site, not just cosmetic in this
// editor: GallerySection destructures `[featured, ...rest] = items`, so the
// first entry in 'items' is what renders as the featured card. Reviews and
// Library render in array order too. Previously the only way to change this
// was to hand-edit the raw JSON — this gives every section an in-UI reorder.
function moveVisualEntry(direction) {
  try {
    const data = parseEditorJson();
    const section = visualSectionSelect.value;
    const lang = visualLangSelect.value || DEFAULT_LANGUAGE;
    const entries = getSectionArray(data, section, lang, lang !== DEFAULT_LANGUAGE);

    if (!entries.length) {
      throw new Error('Нет записей для перемещения.');
    }

    const selectedId = Number(visualEntrySelect.value);
    const entryIndex = entries.findIndex((item) => Number(item.id) === selectedId);
    if (entryIndex === -1) {
      throw new Error('Не найдена выбранная запись.');
    }

    const targetIndex = entryIndex + direction;
    if (targetIndex < 0 || targetIndex >= entries.length) {
      return;
    }

    const [moved] = entries.splice(entryIndex, 1);
    entries.splice(targetIndex, 0, moved);

    pendingVisualEntryId = selectedId;
    setEditorData(data);
    const note = section === 'items' && targetIndex === 0
      ? ' Теперь это featured-запись Галереи.'
      : '';
    setStatus('success', `Запись #${selectedId} перемещена ${direction < 0 ? 'выше' : 'ниже'}.${note}`);
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  }
}

// Deletion is purely local until the next explicit save (deleteVisualEntry
// never calls the server), so a short-lived in-memory undo is enough — no
// need for sessionStorage durability across a reload, since every other
// unsaved edit in this admin is already lost on reload too.
const DELETION_UNDO_CAP = 5;
let _deletionUndoStack = [];

function pushDeletedEntrySnapshot(snapshot) {
  _deletionUndoStack.push(snapshot);
  if (_deletionUndoStack.length > DELETION_UNDO_CAP) _deletionUndoStack.shift();
}

function undoLastDeletion() {
  const snapshot = _deletionUndoStack.pop();
  if (!snapshot) { showToast('info', 'Нечего отменять.'); return; }
  try {
    const data = parseEditorJson();
    const entries = getSectionArray(data, snapshot.section, snapshot.lang, snapshot.lang !== DEFAULT_LANGUAGE);
    if (entries.some((e) => Number(e.id) === Number(snapshot.entry.id))) {
      throw new Error(`Запись #${snapshot.entry.id} уже существует — восстановление отменено, чтобы не создать дубликат.`);
    }
    entries.splice(Math.min(snapshot.index, entries.length), 0, snapshot.entry);
    visualSectionSelect.value = snapshot.section;
    visualLangSelect.value = snapshot.lang;
    pendingVisualEntryId = Number(snapshot.entry.id);
    setEditorData(data);
    setStatus('success', `Запись #${snapshot.entry.id} (${snapshot.title}) восстановлена. Нажмите «Сохранить», чтобы это вступило в силу на сайте.`);
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  }
}

/* Undo after a delete that already reached the server has to reach it too.
   Restoring only the local JSON would leave the editor looking at a record the
   site no longer has — the same gap as before, pointing the other way. */
async function undoLastDeletionAndPublish() {
  undoLastDeletion();
  /* Молчаливый провал здесь разводит панель с сервером в другую сторону:
     запись снова видна редактору, а на сайте её по-прежнему нет. Отмена,
     о которой нельзя сказать, состоялась она или нет, хуже отсутствия
     кнопки «Отменить». */
  if (await publishContentToVps({ note: 'Возвращаю запись на VPS...' }) === false) {
    setStatus('error', 'Запись возвращена только в панели — на сервер она не уехала. Нажмите «Опубликовать всё».');
  }
}

async function deleteVisualEntry() {
  try {
    const data = parseEditorJson();
    const section = visualSectionSelect.value;
    const lang = visualLangSelect.value || DEFAULT_LANGUAGE;
    const entries = getSectionArray(data, section, lang, lang !== DEFAULT_LANGUAGE);

    if (!entries.length) {
      throw new Error('Нет записей для удаления.');
    }

    const selectedId = Number(visualEntrySelect.value);
    const entryIndex = entries.findIndex((item) => Number(item.id) === selectedId);

    if (entryIndex === -1) {
      throw new Error('Не найдена выбранная запись.');
    }

    const entryTitle = getEntryTitle(section, entries[entryIndex]);
    const isDefaultLang = lang === DEFAULT_LANGUAGE;
    const warning = isDefaultLang
      ? `Это версия <strong>${escapeHtml(DEFAULT_LANGUAGE)}</strong> (основная). Удаление скроет запись <strong>на всех языках</strong>, включая уже существующие переводы.`
      : `Будет удалён только перевод на <strong>${escapeHtml(lang)}</strong>. Версия ${escapeHtml(DEFAULT_LANGUAGE)} и другие языки не пострадают.`;
    // Say plainly that this reaches the live site now, because it does.
    const reach = '<p>Запись будет удалена <strong>сразу на сервере</strong> — отдельное сохранение не нужно. Отменить можно кнопкой в уведомлении.</p>';
    const confirmed = await showConfirmModal(
      `Удалить запись #${selectedId}?`,
      `<p>${escapeHtml(entryTitle)}</p><p>${warning}</p>${reach}`,
      'Удалить'
    );
    if (!confirmed) {
      return;
    }

    const [deletedEntry] = entries.splice(entryIndex, 1);
    pushDeletedEntrySnapshot({ section, lang, index: entryIndex, entry: deletedEntry, title: entryTitle });

    if (entries.length) {
      pendingVisualEntryId = Number(entries[Math.max(0, entryIndex - 1)].id);
    } else {
      pendingVisualEntryId = null;
    }

    setEditorData(data);

    /* Delete now finishes on the server, in this click.
       It used to stop at the local JSON and toast "Запись удалена", so the only
       thing standing between an editor and a deleted record coming back was
       remembering to press a different button in the sidebar. Three drafts
       deleted months ago were still live because of that. The editor already
       confirmed a destructive action; publishing it is what they asked for.
       Undo republishes too, otherwise it would only undo half of what happened. */
    /* Исход публикации проверяется, иначе починка выше остаётся половинчатой:
       локальный JSON и правда больше не содержит записи, но если POST не
       дошёл, на сайте она осталась — а редактор прочитал «удалена на сервере»
       и закрыл вкладку. Это ровно тот же разрыв между «отправлено» и
       «сделано», из-за которого три черновика и жили после удаления. */
    if (await publishContentToVps({ note: `Удаляю запись #${selectedId} на VPS...` }) === false) {
      setStatus('error', `Запись #${selectedId} (${entryTitle}) НЕ удалена — она всё ещё на сервере. Повторите удаление.`);
      return;
    }
    showToastWithAction('success', `Запись #${selectedId} (${entryTitle}) удалена на сервере.`, 'Отменить', undoLastDeletionAndPublish);
  } catch (error) {
    setStatus('error', getErrorMessage(error));
  }
}

/* ── Poll Results Section ── */
const pollResultsGrid = byId('pollResultsGrid');
const pollRefreshBtn = byId('pollRefreshBtn');
const pollTimestamp = byId('pollTimestamp');

function getPollStorageKeyForArticle(articleId, blockIndex) {
  return `epris-poll-v2-article-${articleId}-block-${blockIndex}`;
}

/* ГОЛОСА СЧИТАЕТ НАШ СЕРВЕР, А НЕ ЧУЖОЙ СЧЁТЧИК.

   Панель читала результаты из counterapi.dev — публичного счётчика нажатий.
   Он закрыл первую версию своего API и теперь на любой запрос отвечает
   «410 Gone: migrate to v2», отсюда и «Онлайн-счётчик временно недоступен».

   Мигрировать туда же незачем: голоса читателей давно принимает наш
   собственный сервер (POST /poll-vote, GET /poll-results) — он же не даёт
   голосовать дважды и хранит результат рядом с контентом. Публичная страница
   журнала пользуется именно им; в панели остался забытый чужой счётчик.
   Теперь источник один. */
const POLL_RESULTS_API = 'https://api.eprisjournal.com/poll-results';

async function readPollCounters(poll) {
  const response = await fetch(`${POLL_RESULTS_API}?key=${encodeURIComponent(poll.pollKey)}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Poll counter read failed: ${response.status}`);
  const payload = await response.json().catch(() => ({}));
  if (!payload?.ok) throw new Error(payload?.error || 'сервер опросов ответил без данных');

  /* Сервер отдаёт объект вида { "0": 12, "1": 5 } — по индексу варианта.
     Отсутствующий индекс означает, что за него ещё не голосовали. */
  const counts = payload.counts && typeof payload.counts === 'object' ? payload.counts : {};
  return poll.options.map((option, index) => ({
    ...option,
    onlineVotes: Number(counts[index] ?? counts[String(index)] ?? 0) || 0,
  }));
}

function collectPollsFromContent() {
  const polls = [];
  try {
    const data = parseEditorJson();
    const localized = data.localizedCollections && typeof data.localizedCollections === 'object'
      ? data.localizedCollections
      : {};
    const languagesByArticleId = new Map();

    for (const [lang, collection] of Object.entries(localized)) {
      if (!collection || !Array.isArray(collection.articles)) continue;
      for (const article of collection.articles) {
        const id = Number(article?.id);
        if (!Number.isFinite(id)) continue;
        const list = languagesByArticleId.get(id) || [];
        list.push(lang);
        languagesByArticleId.set(id, list);
      }
    }

    for (const article of data.articles || []) {
      if (!Array.isArray(article.content)) continue;
      article.content.forEach((block, blockIndex) => {
        if (block.type !== 'poll' || !block.content) return;
          const pollData = block.content;
          const storageKey = getPollStorageKeyForArticle(article.id, blockIndex);
          let savedVotes = null;
          try {
            const saved = localStorage.getItem(storageKey);
            if (saved) savedVotes = JSON.parse(saved);
          } catch {}
          const options = pollData.options || [];
          polls.push({
            question: pollData.question || '(без вопроса)',
            options: options.map((opt, i) => ({
              label: opt.label || opt,
              baseVotes: opt.votes || 0,
              localVotes: savedVotes && typeof savedVotes.votedIndex === 'number' && savedVotes.votedIndex === i ? 1 : 0,
              onlineVotes: 0
            })),
            articleTitle: article.title || `#${article.id}`,
            articleId: article.id,
            blockIndex,
            localizedLanguages: languagesByArticleId.get(Number(article.id)) || [],
            pollKey: `article-${article.id}-block-${blockIndex}`,
            storageKey,
            lastVoteTime: savedVotes ? savedVotes.timestamp : null
          });
      });
    }
  } catch {}
  return polls;
}

async function renderPollResults() {
  if (!pollResultsGrid) return;
  const polls = collectPollsFromContent();

  if (!polls.length) {
    pollResultsGrid.innerHTML = '<p style="color:#8c8c8c;text-align:center;padding:32px 0;">Опросы не найдены. Загрузите свежий контент с VPS.</p>';
    return;
  }

  pollResultsGrid.innerHTML = '<p style="color:#8c8c8c;text-align:center;padding:32px 0;">Загружаю онлайн-голоса...</p>';

  let html = '';
  for (const poll of polls) {
    let optionsWithOnlineVotes = poll.options;
    let onlineError = '';
    try {
      optionsWithOnlineVotes = await readPollCounters(poll);
    } catch (error) {
      onlineError = getErrorMessage(error);
    }

    const jsonTotalVotes = poll.options.reduce((s, o) => s + o.baseVotes, 0);
    const onlineTotalVotes = optionsWithOnlineVotes.reduce((s, o) => s + o.onlineVotes, 0);
    const browserTotalVotes = poll.options.reduce((s, o) => s + o.localVotes, 0);
    const combinedTotalVotes = optionsWithOnlineVotes.reduce((s, o) => s + o.baseVotes + o.onlineVotes, 0);
    html += `<div class="monitor-card" style="margin-bottom:16px;">`;
    html += `<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px;">`;
    html += `<div>`;
    html += `<h3 style="font-size:14px;font-weight:600;margin:0 0 4px;">${escapeHtml(poll.question)}</h3>`;
    html += `<p style="font-size:12px;color:#8c8c8c;margin:0;">Статья: ${escapeHtml(poll.articleTitle)} · блок #${poll.blockIndex + 1}</p>`;
    if (poll.localizedLanguages.length) {
      html += `<p style="font-size:11px;color:#666666;margin:4px 0 0;">Переводы статьи: ${escapeHtml(poll.localizedLanguages.join(', '))}</p>`;
    }
    html += `</div>`;
    html += `<span style="font-size:12px;color:#666666;white-space:nowrap;margin-left:12px;">Всего: ${combinedTotalVotes}</span>`;
    html += `</div>`;
    html += `<p style="font-size:11px;color:#666666;margin:0 0 10px;">JSON: ${jsonTotalVotes} · Онлайн: ${onlineTotalVotes} · Этот браузер: ${browserTotalVotes}</p>`;
    if (onlineError) {
      html += `<p style="font-size:11px;color:#b45309;margin:0 0 10px;">Онлайн-счётчик временно недоступен: ${escapeHtml(onlineError)}</p>`;
    }

    for (const opt of optionsWithOnlineVotes) {
      const visibleVotes = opt.baseVotes + opt.onlineVotes;
      const pct = combinedTotalVotes > 0 ? Math.round((visibleVotes / combinedTotalVotes) * 100) : 0;
      html += `<div style="margin-bottom:8px;">`;
      html += `<div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:2px;">`;
      html += `<span>${escapeHtml(opt.label)}</span>`;
      html += `<span style="color:#8c8c8c;">${visibleVotes} (${pct}%) · JSON ${opt.baseVotes} · онлайн ${opt.onlineVotes}</span>`;
      html += `</div>`;
      html += `<div style="height:4px;background:var(--line);overflow:hidden;">`;
      html += `<div style="height:100%;width:${pct}%;background:var(--text);transition:width .3s;"></div>`;
      html += `</div>`;
      html += `</div>`;
    }

    if (poll.lastVoteTime) {
      const d = new Date(poll.lastVoteTime);
      html += `<p style="font-size:11px;color:#475569;margin:8px 0 0;text-align:right;">Последний голос: ${d.toLocaleString('ru-RU')}</p>`;
    }
    html += `</div>`;
  }

  pollResultsGrid.innerHTML = html;
  if (pollTimestamp) {
    pollTimestamp.textContent = `Обновлено: ${new Date().toLocaleString('ru-RU')}`;
  }
}

// escapeHtml already defined above (line 678)

if (pollRefreshBtn) {
  pollRefreshBtn.addEventListener('click', renderPollResults);
}

// Expose for cross-script access (tab switching in index.html)
window._renderPollResults = renderPollResults;

/* Опросы — это полный разбор документа сайта плюс запрос на сервер за каждым
   опросом. Пока вкладка закрыта, делать это незачем: при открытии она и так
   перерисовывается. */
function renderPollResultsIfOpen() {
  if (document.getElementById('tab-polls')?.classList.contains('active')) return renderPollResults();
}

// Auto-render polls when content is loaded
const origLoadBtn = loadBtn;
if (origLoadBtn) {
  const origClickHandlers = origLoadBtn.onclick;
  origLoadBtn.addEventListener('click', () => {
    setTimeout(renderPollResultsIfOpen, 2000);
  });
}

// Auto-render polls on initial load if data is already present
setTimeout(() => {
  try { renderPollResultsIfOpen(); } catch {}
}, 500);

// ===== AI GENERATION (via api.eprisjournal.com proxy) =====
const EPRIS_API = 'https://api.eprisjournal.com';

async function callOpenRouter(prompt) {
  const res = await fetch(`${EPRIS_API}/ai`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  if (!res.ok) throw new Error(`AI proxy ${res.status}`);
  const data = await res.json();
  if (!data.ok) throw new Error(data.error || 'AI error');
  return data.text;
}

function extractJSON(text) {
  const m = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (m) return m[1].trim();
  const arr = text.match(/\[[\s\S]*\]/);
  if (arr) {
    // If it looks like an array and there's an object match, pick whichever starts first to be safe, but usually array is what we want for batches.
    const obj = text.match(/\{[\s\S]*\}/);
    if (obj && text.indexOf(obj[0]) < text.indexOf(arr[0])) {
      return obj[0];
    }
    return arr[0];
  }
  const obj = text.match(/\{[\s\S]*\}/);
  return obj ? obj[0] : text;
}

async function aiGenerateArticle() {
  const title = (byId('creatorTitle').value || '').trim();
  const category = (byId('creatorCategory').value || 'Culture').trim();
  const seed = (byId('creatorSeed').value || '').trim();

  if (!title) { showToast('Введите заголовок для AI-генерации', 'error'); return; }

  const btn = byId('aiGenerateBtn');
  btn.disabled = true;
  btn.textContent = '⏳ Генерирую...';
  showToast('AI генерирует статью...', 'info');

  const prompt = `You are a content writer for EPRIS Journal — a sophisticated lifestyle magazine about design, art, travel, architecture.

Write a complete article in English. Return ONLY valid JSON (no markdown) with this exact structure:
{
  "title": "${title}",
  "excerpt": "2-3 sentence summary",
  "category": "${category}",
  "subcategory": "specific subcategory",
  "tags": ["tag1", "tag2", "tag3"],
  "author": "Author Name",
  "date": "${new Date().toISOString().slice(0,10)}",
  "imageSeed": "${seed || title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}",
  "content": [
    {"type": "text", "content": "Opening paragraph (3-4 sentences, elegant and atmospheric)"},
    {"type": "text", "content": "Second paragraph developing the theme"},
    {"type": "quote", "content": "An insightful quote related to the theme", "caption": "— Source"},
    {"type": "text", "content": "Third paragraph with depth and nuance"},
    {"type": "heading", "content": "A Compelling Subheading"},
    {"type": "text", "content": "Fourth paragraph"},
    {"type": "checklist", "content": {"caption": "Key Takeaways", "items": ["insight 1", "insight 2", "insight 3"]}},
    {"type": "text", "content": "Closing paragraph that resonates"}
  ]
}`;

  try {
    const raw = await callOpenRouter(prompt);
    const article = JSON.parse(extractJSON(raw));

    // Insert into editor
    let data;
    try { data = JSON.parse(editor.value); } catch { showToast('Сначала загрузите контент', 'error'); return; }

    const lang = visualLangSelect.value || DEFAULT_LANGUAGE;
    const section = 'articles';
    const allEntries = getSectionEntries(data, section, lang);
    const maxId = allEntries.reduce((m, e) => Math.max(m, Number(e.id) || 0), 0);
    article.id = maxId + 1;

    setSectionEntries(data, section, lang, [...allEntries, article]);
    editor.value = JSON.stringify(data, null, 2);
    markDirty();
    refreshVisualEditor();

    // Select the new entry
    setTimeout(() => {
      visualSectionSelect.value = 'articles';
      visualSectionSelect.dispatchEvent(new Event('change'));
      setTimeout(() => {
        const opts = Array.from(visualEntrySelect.options);
        const last = opts[opts.length - 1];
        if (last) { visualEntrySelect.value = last.value; renderVisualForm(); }
      }, 200);
    }, 100);

    showToast(`✨ Статья "${article.title}" создана!`, 'success');
  } catch (e) {
    showToast('Ошибка AI: ' + e.message, 'error');
    console.error(e);
  } finally {
    btn.disabled = false;
    btn.textContent = '✨ AI Generate';
  }
}

// Helper: get/set section entries (handles both localizedCollections and translations structure)
function getSectionEntries(data, section, lang) {
  if (data?.localizedCollections?.[lang]?.[section]) return data.localizedCollections[lang][section];
  if (data?.translations?.[lang]?.[section]) return data.translations[lang][section];
  if (data?.[section]) return data[section];
  return [];
}
function setSectionEntries(data, section, lang, entries) {
  if (data?.localizedCollections?.[lang]) { data.localizedCollections[lang][section] = entries; return; }
  if (data?.translations?.[lang]) { data.translations[lang][section] = entries; return; }
  if (Object.prototype.hasOwnProperty.call(data, section)) { data[section] = entries; }
}

// Wire up AI button (injected into Creator Studio)
document.addEventListener('DOMContentLoaded', () => {
  const aiBtn = document.getElementById('aiGenerateBtn');
  if (aiBtn) aiBtn.addEventListener('click', aiGenerateArticle);
});
// Also wire immediately if DOM already loaded
const aiBtn = document.getElementById('aiGenerateBtn');
if (aiBtn) aiBtn.addEventListener('click', aiGenerateArticle);


// ===== VPS DEPLOY =====
async function deployVPS() {
  const btn = byId('deployVpsBtn');
  btn.disabled = true;
  setButtonLabel(btn, 'Деплой…');
  showToast('Запускаю деплой VPS...', 'info');
  try {
    const res = await fetch(`${EPRIS_API}/deploy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: 'epris-deploy-2026' }),
    });
    const data = await res.json();
    if (data.ok) {
      showToast('Деплой запущен. Сборка займёт около 30 секунд.', 'success');
    } else {
      showToast('Ошибка деплоя: ' + (data.error || 'unknown'), 'error');
    }
  } catch (e) {
    showToast('Ошибка деплоя: ' + e.message, 'error');
  } finally {
    setTimeout(() => { btn.disabled = false; setButtonLabel(btn, 'Деплой VPS'); }, 5000);
  }
}

const deployBtn = document.getElementById('deployVpsBtn');
if (deployBtn) deployBtn.addEventListener('click', deployVPS);

// ═══════════════════════════════════════════════════════════
// ──  ISSUES TAB — Issue Builder  ──────────────────────────
//  Archive of issues + transparent collect → validate → publish.
// ═══════════════════════════════════════════════════════════

const DESIGNED_COVER_IDS = new Set([8, 9]); // articles that ship with cover art
let _issues = null;         // working copy of data.issues (array)
let _currentIssueIdx = 0;   // index of the issue being edited
let _issueOrder = null;     // ordered array of selected article ids
let _issueStatus = 'draft'; // workflow status of the current issue
let issueDragSrcId = null;  // article drag-and-drop source id

function issueArticlesOf(data) {
  return Array.isArray(data && data.articles) ? data.articles : [];
}

function nextIssueId(issues) {
  return issues.reduce((max, i) => Math.max(max, Number(i.id) || 0), 0) + 1;
}

function defaultIssue(id) {
  return {
    id,
    name: `Issue ${id}`,
    season: '',
    tagline: '',
    coverUrl: '',
    articleIds: [],
    status: 'draft',
    publishedAt: '',
  };
}

// Migrate legacy single data.issue -> data.issues array. Returns the array.
function ensureIssuesArray(data) {
  if (Array.isArray(data.issues) && data.issues.length) return data.issues;
  if (data.issue) {
    const migrated = [{ ...data.issue, id: data.issue.id || 1 }];
    delete data.issue;
    data.issues = migrated;
    return migrated;
  }
  data.issues = [defaultIssue(1)];
  return data.issues;
}

// Save the current form + article order into _issues[_currentIssueIdx] (in memory only).
function captureCurrentIssueFromForm() {
  if (!_issues || !_issues[_currentIssueIdx]) return;
  const cur = _issues[_currentIssueIdx];
  cur.name = (document.getElementById('issueName')?.value || '').trim() || cur.name;
  cur.season = (document.getElementById('issueSeason')?.value || '').trim();
  cur.tagline = (document.getElementById('issueTagline')?.value || '').trim();
  cur.coverUrl = (document.getElementById('issueCoverUrl')?.value || '').trim();
  cur.number = (document.getElementById('issueNumber')?.value || '').trim();
  cur.publishedAt = (document.getElementById('issuePublishedAt')?.value || '').trim();
  cur.letterHeading = (document.getElementById('issueLetterHeading')?.value || '').trim();
  cur.letterBody = (document.getElementById('issueLetterBody')?.value || '').trim();
  cur.letterSignature = (document.getElementById('issueLetterSignature')?.value || '').trim();
  cur.articleIds = (_issueOrder || []).slice();
}

// Write _issues into the editor JSON (data.issues).
function commitIssuesToEditor() {
  const data = parseEditorJsonSafe();
  if (!data) return false;
  data.issues = _issues;
  delete data.issue;
  editor.value = JSON.stringify(data, null, 2);
  updateEditorState();
  return true;
}

// Switch the builder to a different issue by index, capturing current edits first.
function switchToIssue(idx) {
  if (!_issues || !_issues[idx]) return;
  captureCurrentIssueFromForm();
  _currentIssueIdx = idx;
  seedIssueForm(_issues[idx]);
  renderIssueSwitcher();
  renderIssueList();
  renderIssueCoverPicks();
  refreshIssueValidation();
}

function seedIssueForm(issueData) {
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
  set('issueName', issueData.name);
  set('issueSeason', issueData.season);
  set('issueTagline', issueData.tagline);
  set('issueCoverUrl', issueData.coverUrl);
  set('issueNumber', issueData.number);
  set('issuePublishedAt', issueData.publishedAt);
  set('issueLetterHeading', issueData.letterHeading);
  set('issueLetterBody', issueData.letterBody);
  set('issueLetterSignature', issueData.letterSignature);
  _issueStatus = issueData.status === 'published' ? 'published' : (issueData.status === 'archived' ? 'archived' : 'draft');

  const data = parseEditorJsonSafe();
  const articles = issueArticlesOf(data);
  const existing = new Set(articles.map(a => Number(a.id)));
  const seeded = Array.isArray(issueData.articleIds) ? issueData.articleIds.map(Number).filter(id => existing.has(id)) : [];
  _issueOrder = seeded;
}

function renderIssueSwitcher() {
  const listEl = document.getElementById('issueSwitcherList');
  if (!listEl || !_issues) return;
  const statusLabel = { published: 'Опубликован', draft: 'Черновик', archived: 'Архив' };
  listEl.innerHTML = _issues.map((issue, idx) => {
    const status = issue.status === 'published' ? 'published' : (issue.status === 'archived' ? 'archived' : 'draft');
    const thumb = issue.coverUrl
      ? `<img class="issue-switcher-thumb" src="${escapeHtml(issue.coverUrl)}" alt="" loading="lazy" decoding="async" onerror="this.style.visibility='hidden'" />`
      : '<div class="issue-switcher-thumb"></div>';
    return `
      <div class="issue-switcher-card ${idx === _currentIssueIdx ? 'active' : ''}" data-idx="${idx}">
        ${thumb}
        <div class="issue-switcher-info">
          <div class="issue-switcher-title">${escapeHtml(issue.name || 'Без названия')}</div>
        <div class="issue-switcher-meta"><span class="issue-switcher-dot ${status}"></span>${escapeHtml(issue.season || '—')} · ${statusLabel[status]} · ${Array.isArray(issue.articleIds) ? issue.articleIds.length : 0} стат.</div>
        </div>
      </div>`;
  }).join('');

  listEl.querySelectorAll('.issue-switcher-card').forEach(card => {
    card.addEventListener('click', () => switchToIssue(Number(card.dataset.idx)));
  });
}

function renderIssueCoverPicks() {
  const wrap = document.getElementById('issueCoverPicks');
  if (!wrap) return;
  const data = parseEditorJsonSafe();
  const byId = new Map(issueArticlesOf(data).map(a => [Number(a.id), a]));
  const order = (_issueOrder || []);
  const candidates = order.map(id => byId.get(Number(id))).filter(a => a && a.imageUrl);

  if (!candidates.length) {
    wrap.innerHTML = '';
    return;
  }
  wrap.innerHTML = '<span style="font-family:var(--font-mono);font-size:.56rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:.06em;align-self:center;margin-right:2px">Обложка из статьи:</span>' +
    candidates.map(a => `
      <button class="issue-cover-pick" type="button" data-url="${escapeHtml(a.imageUrl)}" title="${escapeHtml(a.title)}">
        <img src="${escapeHtml(a.imageUrl)}" alt="" loading="lazy" decoding="async" />
        ${escapeHtml(a.title.length > 16 ? a.title.slice(0, 16) + '…' : a.title)}
      </button>`).join('');

  wrap.querySelectorAll('.issue-cover-pick').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById('issueCoverUrl');
      if (input) {
        input.value = btn.dataset.url;
        refreshIssueValidation();
      }
    });
  });
}

// Validate one article against the issue rules.
function validateIssueArticle(a) {
  const errors = [], warnings = [];
  if (!a.title || !String(a.title).trim()) errors.push('нет заголовка');
  if (!a.excerpt || !String(a.excerpt).trim()) warnings.push('нет описания');
  if (!a.category || !String(a.category).trim()) warnings.push('нет категории');
  if (!a.author || !String(a.author).trim()) warnings.push('нет автора');
  if (!a.date || !String(a.date).trim()) warnings.push('нет даты');
  const hasCover = DESIGNED_COVER_IDS.has(Number(a.id)) || (a.imageUrl && String(a.imageUrl).trim());
  if (!hasCover) warnings.push('нет обложки');
  const totalBlocks = Array.isArray(a.content) ? a.content.length : 0;
  if (totalBlocks < 3) warnings.push('мало контента');
  const level = errors.length ? 'danger' : (warnings.length ? 'warn' : 'ok');
  return { level, errors, warnings, totalBlocks };
}

// Validate the whole issue. Publishing is blocked only by errors (danger).
function validateIssue(data, order) {
  const articles = issueArticlesOf(data);
  const byId = new Map(articles.map(a => [Number(a.id), a]));
  const checks = []; // { level, text }

  const name = (document.getElementById('issueName')?.value || '').trim();
  const season = (document.getElementById('issueSeason')?.value || '').trim();
  const cover = (document.getElementById('issueCoverUrl')?.value || '').trim();

  checks.push(name ? { level: 'ok', text: 'Название выпуска задано' } : { level: 'danger', text: 'Не задано название выпуска' });
  checks.push(season ? { level: 'ok', text: 'Сезон задан' } : { level: 'danger', text: 'Не задан сезон' });
  checks.push(/^https?:\/\//.test(cover) ? { level: 'ok', text: 'URL обложки корректен' } : { level: 'danger', text: 'Нет/некорректный URL главной обложки' });
  checks.push(order.length ? { level: 'ok', text: `Выбрано статей: ${order.length}` } : { level: 'danger', text: 'Не выбрано ни одной статьи' });

  let articleErrors = 0, articleWarnings = 0;
  order.forEach(id => {
    const a = byId.get(Number(id));
    if (!a) { checks.push({ level: 'danger', text: `Статья ID ${id} не найдена` }); articleErrors++; return; }
    const v = validateIssueArticle(a);
    if (v.level === 'danger') { articleErrors++; checks.push({ level: 'danger', text: `«${a.title}»: ${v.errors.join(', ')}` }); }
    else if (v.level === 'warn') { articleWarnings++; checks.push({ level: 'warn', text: `«${a.title}»: ${v.warnings.join(', ')}` }); }
    else { checks.push({ level: 'ok', text: `«${a.title}» — готова` }); }
  });

  const errors = checks.filter(c => c.level === 'danger').length;
  const warnings = checks.filter(c => c.level === 'warn').length;
  return { checks, errors, warnings, canPublish: errors === 0, articleErrors, articleWarnings };
}

// The public app has one stable issue route today. Keep this in one place so
// the editor never makes the destination ambiguous when the routing changes.
function issuePublicHref() {
  return new URL('../issue', window.location.href).href;
}

function renderIssuePublicationMap(data, order, result) {
  const issue = _issues?.[_currentIssueIdx];
  if (!issue) return;
  const status = issue.status === 'published' ? 'published' : (issue.status === 'archived' ? 'archived' : 'draft');
  const isPublished = status === 'published';
  const publicHref = issuePublicHref();
  const destination = document.getElementById('issuePublicDestination');
  const note = document.getElementById('issuePublicDestinationNote');
  const openBtn = document.getElementById('issueOpenPublicBtn');
  const outputLink = document.getElementById('issueSiteOutputLink');
  if (openBtn) { openBtn.href = publicHref; openBtn.textContent = isPublished ? 'Открыть выпуск ↗' : 'Открыть текущий /issue ↗'; }
  if (outputLink) outputLink.href = publicHref;
  if (destination) {
    destination.textContent = isPublished
      ? `Опубликован на ${new URL(publicHref).pathname} · ${order.length} статей`
      : `Пока только черновик · на сайте останется текущий опубликованный выпуск`;
  }
  if (note) {
    note.textContent = isPublished
      ? 'Этот выпуск виден читателям на /issue. Отмеченные статьи также остаются в общей ленте /articles.'
      : 'Сохранение черновика не меняет сайт. После публикации именно отмеченные статьи появятся на /issue, а в /articles останутся как отдельные материалы.';
  }

  document.querySelectorAll('[data-pipeline-step]').forEach((step) => {
    const key = step.dataset.pipelineStep;
    step.classList.toggle('is-current', key === (isPublished ? 'publish' : (result.errors ? 'check' : 'draft')));
    step.classList.toggle('is-complete', key === 'draft' || (key === 'check' && !result.errors) || (key === 'publish' && isPublished));
    step.classList.toggle('has-errors', key === 'check' && result.errors > 0);
  });

  const output = document.getElementById('issueSiteOutput');
  if (!output) return;
  const articleList = order.length
    ? order.map((id, index) => {
      const article = issueArticlesOf(data).find((a) => Number(a.id) === Number(id));
      /* slugifySeed режет строку до 48 символов ради imageSeed — здесь она
         давала редактору неверный адрес, ведь на сайте у длинного заголовка
         слаг не обрезается. Числовой id — единственный адрес, который сайт
         резолвит гарантированно, независимо от длины заголовка. */
      return article ? `<li><span class="issue-output-num">${String(index + 1).padStart(2, '0')}</span><span>${escapeHtml(article.title || `Статья #${id}`)}</span><small>/article/${id}</small></li>` : '';
    }).join('')
    : '<li class="is-empty">Нет выбранных статей — выпуск не пройдёт проверку.</li>';
  output.innerHTML = `
    <div class="issue-output-state ${isPublished ? 'is-live' : 'is-draft'}">
      <span class="issue-output-dot"></span>
      <strong>${isPublished ? 'Видно читателям' : 'Не опубликовано'}</strong>
      <span>${isPublished ? 'страница выпуска активна' : 'только локальный черновик'}</span>
    </div>
    <div class="issue-output-route"><span>Страница выпуска</span><code>/issue</code><span class="issue-output-route-note">${isPublished ? 'активна' : 'после публикации'}</span></div>
    <div class="issue-output-route"><span>Общая лента материалов</span><code>/articles</code><span class="issue-output-route-note">статьи не исчезают</span></div>
    <div class="issue-output-articles"><span class="issue-map-label">В выпуск войдут в этом порядке</span><ol>${articleList}</ol></div>`;
}

// First open / content reload: seed builder state from saved issues archive.
function renderIssuesTab() {
  const data = parseEditorJsonSafe();
  const listEl = document.getElementById('issueArticlesList');
  if (!listEl || !data) return;

  if (!_issues) {
    _issues = ensureIssuesArray(data).map(i => ({ ...i, articleIds: Array.isArray(i.articleIds) ? i.articleIds.slice() : [] }));
    window._issues = _issues;
    // Default to the published issue, or the first one.
    const pubIdx = _issues.findIndex(i => i.status === 'published');
    _currentIssueIdx = pubIdx >= 0 ? pubIdx : 0;
    seedIssueForm(_issues[_currentIssueIdx]);
    // If no order was seeded (new/empty issue), default to all articles.
    if (!_issueOrder || !_issueOrder.length) {
      _issueOrder = issueArticlesOf(data).map(a => Number(a.id));
    }
  }

  renderIssueSwitcher();
  renderIssueList();
  renderIssueCoverPicks();
  refreshIssueValidation();
}

function renderIssueList() {
  const data = parseEditorJsonSafe();
  const listEl = document.getElementById('issueArticlesList');
  if (!listEl) return;
  const articles = issueArticlesOf(data);
  const countEl = document.getElementById('issueArticlesCount');

  if (!articles.length) {
    listEl.innerHTML = '<p style="color:var(--text-muted);font-size:.82rem">Загрузите контент, чтобы увидеть список статей.</p>';
    if (countEl) countEl.textContent = '';
    return;
  }

  const byId = new Map(articles.map(a => [Number(a.id), a]));
  const order = (_issueOrder || []).filter(id => byId.has(Number(id)));
  const unselected = articles.filter(a => !order.includes(Number(a.id)));
  if (countEl) countEl.textContent = `${order.length} из ${articles.length}`;

  const badge = (a) => {
    const v = validateIssueArticle(a);
    const txt = v.level === 'ok' ? 'готова' : v.level === 'warn' ? `${v.warnings.length} замеч.` : 'ошибка';
    return `<span class="issue-article-badge ${v.level}" title="${escapeHtml([...v.errors, ...v.warnings].join('; ') || 'все проверки пройдены')}">${txt}</span>`;
  };
  const thumbOf = (a) => a.imageUrl
    ? `<img class="issue-article-thumb" src="${escapeHtml(a.imageUrl)}" alt="" loading="lazy" decoding="async" />`
    : '<div class="issue-article-thumb"></div>';

  const selectedRows = order.map((id, idx) => {
    const a = byId.get(Number(id));
    return `
      <div class="issue-article-row selected" data-id="${id}" draggable="true">
        <span class="issue-drag-handle" title="Перетащить для изменения порядка">⠿</span>
        <div class="issue-article-order">
          <button class="issue-order-btn" data-act="up" data-id="${id}" type="button" ${idx === 0 ? 'disabled' : ''}>▲</button>
          <button class="issue-order-btn" data-act="down" data-id="${id}" type="button" ${idx === order.length - 1 ? 'disabled' : ''}>▼</button>
        </div>
        <span class="issue-order-num">${String(idx + 1).padStart(2, '0')}</span>
        <input type="checkbox" class="issue-art-check" data-id="${id}" checked />
        ${thumbOf(a)}
        <div class="issue-article-info">
          <div class="issue-article-title">${escapeHtml(a.title)}</div>
          <div class="issue-article-meta">${escapeHtml(a.category || '—')} · ID ${id}</div>
        </div>
        ${badge(a)}
      </div>`;
  }).join('');

  const divider = unselected.length && order.length
    ? '<div style="font-family:var(--font-mono);font-size:.56rem;text-transform:uppercase;letter-spacing:.1em;color:var(--text-muted);margin:6px 0 2px">Не в выпуске</div>'
    : '';

  const unselectedRows = unselected.map(a => `
      <div class="issue-article-row" data-id="${a.id}">
        <span class="issue-order-num" style="opacity:.3">—</span>
        <input type="checkbox" class="issue-art-check" data-id="${a.id}" />
        ${thumbOf(a)}
        <div class="issue-article-info">
          <div class="issue-article-title">${escapeHtml(a.title)}</div>
          <div class="issue-article-meta">${escapeHtml(a.category || '—')} · ID ${a.id}</div>
        </div>
        ${badge(a)}
      </div>`).join('');

  listEl.innerHTML = selectedRows + divider + unselectedRows;

  // Checkbox toggle
  listEl.querySelectorAll('.issue-art-check').forEach(cb => {
    cb.addEventListener('change', () => {
      const id = Number(cb.dataset.id);
      if (cb.checked) { if (!_issueOrder.includes(id)) _issueOrder.push(id); }
      else { _issueOrder = _issueOrder.filter(x => x !== id); }
      renderIssueList();
      renderIssueCoverPicks();
      refreshIssueValidation();
    });
  });
  // Reorder arrows
  listEl.querySelectorAll('.issue-order-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      const i = _issueOrder.indexOf(id);
      if (i < 0) return;
      const j = btn.dataset.act === 'up' ? i - 1 : i + 1;
      if (j < 0 || j >= _issueOrder.length) return;
      [_issueOrder[i], _issueOrder[j]] = [_issueOrder[j], _issueOrder[i]];
      renderIssueList();
      renderIssueCoverPicks();
      refreshIssueValidation();
    });
  });
  // Drag & drop reordering of selected articles
  listEl.querySelectorAll('.issue-article-row.selected[draggable]').forEach(row => {
    row.addEventListener('dragstart', () => {
      issueDragSrcId = Number(row.dataset.id);
      row.classList.add('dragging');
    });
    row.addEventListener('dragend', () => {
      row.classList.remove('dragging');
      listEl.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
    });
    row.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (Number(row.dataset.id) !== issueDragSrcId) row.classList.add('drag-over');
    });
    row.addEventListener('dragleave', () => row.classList.remove('drag-over'));
    row.addEventListener('drop', (e) => {
      e.preventDefault();
      row.classList.remove('drag-over');
      const targetId = Number(row.dataset.id);
      if (issueDragSrcId === null || targetId === issueDragSrcId) return;
      const from = _issueOrder.indexOf(issueDragSrcId);
      const to = _issueOrder.indexOf(targetId);
      if (from < 0 || to < 0) return;
      const [moved] = _issueOrder.splice(from, 1);
      _issueOrder.splice(to, 0, moved);
      issueDragSrcId = null;
      renderIssueList();
      renderIssueCoverPicks();
      refreshIssueValidation();
    });
  });
}

// Recompute validation, status bar, publish gate, cover preview, PDF structure.
function refreshIssueValidation() {
  const data = parseEditorJsonSafe();
  if (!data) return;
  const order = (_issueOrder || []);
  const result = validateIssue(data, order);

  // Validation chips + checks
  const sumEl = document.getElementById('issueValidationSummary');
  if (sumEl) {
    const ok = result.checks.filter(c => c.level === 'ok').length;
    sumEl.innerHTML = `
      <span class="issue-val-chip ok"><span class="n">${ok}</span> пройдено</span>
      <span class="issue-val-chip warn"><span class="n">${result.warnings}</span> предупр.</span>
      <span class="issue-val-chip danger"><span class="n">${result.errors}</span> ошибок</span>`;
  }
  const checksEl = document.getElementById('issueValidationChecks');
  if (checksEl) {
    const icon = { ok: '✓', warn: '!', danger: '✕' };
    checksEl.innerHTML = result.checks.map(c =>
      `<div class="issue-check-row ${c.level} ${c.level === 'ok' ? 'muted' : ''}">
        <span class="issue-check-icon">${icon[c.level]}</span>
        <span class="issue-check-text">${escapeHtml(c.text)}</span>
      </div>`).join('');
  }

  // Status bar
  const badgeEl = document.getElementById('issueStatusBadge');
  const titleEl = document.getElementById('issueStatusTitle');
  const subEl = document.getElementById('issueStatusSub');
  if (badgeEl) {
    badgeEl.className = `issue-status-badge ${_issueStatus}`;
    badgeEl.textContent = _issueStatus === 'published' ? 'Опубликован' : (_issueStatus === 'archived' ? 'В архиве' : 'Черновик');
  }
  if (titleEl) titleEl.textContent = (document.getElementById('issueName')?.value || 'Выпуск');
  if (subEl) {
    subEl.textContent = result.canPublish
      ? `Готов к публикации · ${order.length} статей · ${result.warnings} предупреждений`
      : `Публикация заблокирована · ${result.errors} ошибок`;
  }

  // Publish gate
  const pubBtn = document.getElementById('publishIssueBtn');
  if (pubBtn) {
    pubBtn.disabled = !result.canPublish;
    pubBtn.title = result.canPublish ? 'Опубликовать выпуск' : 'Сначала исправьте ошибки';
  }

  // Cover preview
  const cp = document.getElementById('issueCoverPreview');
  if (cp) {
    const url = (document.getElementById('issueCoverUrl')?.value || '').trim();
    cp.innerHTML = /^https?:\/\//.test(url)
      ? `<img src="${escapeHtml(url)}" alt="cover" loading="lazy" decoding="async" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'cover-empty',textContent:'Обложка не загрузилась'}))" />`
      : '<div class="cover-empty">Укажите URL обложки для предпросмотра</div>';
  }

  renderIssuePdfStructure(data, order);
  renderIssuePublicationMap(data, order, result);
}

function renderIssuePdfStructure(data, order) {
  const structEl = document.getElementById('issuePdfStructure');
  if (!structEl) return;
  const byId = new Map(issueArticlesOf(data).map(a => [Number(a.id), a]));
  const sel = order.map(id => byId.get(Number(id))).filter(Boolean);
  if (!sel.length) {
    structEl.innerHTML = '<p style="color:var(--text-muted);font-size:.82rem">Выберите статьи, чтобы увидеть структуру.</p>';
    return;
  }
  const short = (s) => (s.length > 11 ? s.slice(0, 11) + '…' : s);
  const pages = [
    { label: 'Обложка', type: 'cover' },
    { label: 'Письмо', type: 'letter' },
    { label: 'Содерж.', type: 'toc' },
    ...sel.flatMap(a => [
      { label: short(a.title), type: 'cover' },
      { label: short(a.title), type: 'article' },
    ]),
    { label: 'Колофон', type: 'colophon' },
  ];
  structEl.innerHTML = pages.map((p, i) => {
    const dark = p.type === 'cover' || p.type === 'colophon';
    return `<div class="issue-pdf-page">
        <div class="issue-pdf-rect ${dark ? 'cover-rect' : ''}"><span>${escapeHtml(p.label)}</span></div>
        <div class="issue-pdf-label">${p.type}</div>
        <div class="issue-pdf-num">${String(i + 1).padStart(2, '0')}</div>
      </div>`;
  }).join('');
}

// Write the current issue's config into _issues + editor JSON. status: 'draft' | 'published'.
function writeIssueConfig(status) {
  const data = parseEditorJsonSafe();
  if (!data || !_issues || !_issues[_currentIssueIdx]) { showToast('error', 'Загрузите JSON перед сохранением.'); return false; }
  const order = (_issueOrder || []);
  if (status === 'published') {
    const result = validateIssue(data, order);
    if (!result.canPublish) { showToast('error', `Нельзя опубликовать: ${result.errors} ошибок.`); return false; }
  }
  captureCurrentIssueFromForm();
  const cur = _issues[_currentIssueIdx];
  cur.articleIds = order;
  cur.status = status;
  // Respect a manually entered publish date; default to today only when
  // publishing without one set.
  if (!cur.publishedAt && status === 'published') {
    cur.publishedAt = new Date().toISOString().slice(0, 10);
  }

  // Only one issue can be 'published' at a time — archive the previous one.
  if (status === 'published') {
    _issues.forEach((iss, idx) => {
      if (idx !== _currentIssueIdx && iss.status === 'published') iss.status = 'archived';
    });
  }

  commitIssuesToEditor();
  _issueStatus = status;
  renderIssueSwitcher();
  refreshIssueValidation();
  return true;
}

// Buttons
function bindIssueBuilder() {
  const onClick = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };

  onClick('saveDraftBtn', () => {
    if (writeIssueConfig('draft')) showToast('success', 'Черновик сохранён в редакторе. Нажмите общий «Сохранить», чтобы он ушёл на VPS.');
  });
  onClick('publishIssueBtn', () => {
    if (writeIssueConfig('published')) showToast('success', 'Выпуск подготовлен к публикации. Нажмите общий «Сохранить», чтобы он появился на /issue.');
  });
  onClick('validateIssueBtn', () => {
    refreshIssueValidation();
    document.getElementById('issueValidationCard')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const data = parseEditorJsonSafe();
    const result = data ? validateIssue(data, _issueOrder || []) : null;
    if (result?.canPublish) showToast('success', `Проверка пройдена: выпуск готов, ${result.warnings} предупреждений.`);
    else if (result) showToast('error', `Проверка остановлена: ${result.errors} ошибок.`);
  });
  onClick('collectAllBtn', () => {
    const data = parseEditorJsonSafe();
    _issueOrder = issueArticlesOf(data).map(a => Number(a.id));
    renderIssueList(); renderIssueCoverPicks(); refreshIssueValidation();
    showToast('info', `Собраны все статьи: ${_issueOrder.length}.`);
  });
  onClick('collectValidBtn', () => {
    const data = parseEditorJsonSafe();
    _issueOrder = issueArticlesOf(data).filter(a => validateIssueArticle(a).level !== 'danger').map(a => Number(a.id));
    renderIssueList(); renderIssueCoverPicks(); refreshIssueValidation();
    showToast('info', `Собраны готовые статьи: ${_issueOrder.length}.`);
  });
  onClick('clearSelectionBtn', () => {
    _issueOrder = [];
    renderIssueList(); renderIssueCoverPicks(); refreshIssueValidation();
  });

  onClick('newIssueBtn', () => {
    if (!_issues) return;
    captureCurrentIssueFromForm();
    const issue = defaultIssue(nextIssueId(_issues));
    _issues.push(issue);
    if (!commitIssuesToEditor()) return;
    switchToIssue(_issues.length - 1);
    showToast('success', `Создан новый выпуск «${issue.name}».`);
  });

  onClick('duplicateIssueBtn', () => {
    if (!_issues || !_issues[_currentIssueIdx]) return;
    captureCurrentIssueFromForm();
    const src = _issues[_currentIssueIdx];
    const copy = { ...src, id: nextIssueId(_issues), name: `${src.name} (копия)`, status: 'draft', publishedAt: '', articleIds: (src.articleIds || []).slice() };
    _issues.splice(_currentIssueIdx + 1, 0, copy);
    if (!commitIssuesToEditor()) return;
    switchToIssue(_currentIssueIdx + 1);
    showToast('success', `Выпуск продублирован как «${copy.name}».`);
  });

  onClick('deleteIssueBtn', () => {
    if (!_issues || _issues.length <= 1) { showToast('error', 'Должен остаться хотя бы один выпуск.'); return; }
    const cur = _issues[_currentIssueIdx];
    if (!window.confirm(`Удалить выпуск «${cur.name}»? Это действие сразу применится к JSON.`)) return;
    _issues.splice(_currentIssueIdx, 1);
    if (_currentIssueIdx >= _issues.length) _currentIssueIdx = _issues.length - 1;
    if (!commitIssuesToEditor()) return;
    seedIssueForm(_issues[_currentIssueIdx]);
    renderIssueSwitcher();
    renderIssueList();
    renderIssueCoverPicks();
    refreshIssueValidation();
    showToast('success', `Выпуск «${cur.name}» удалён.`);
  });

  // Live-update validation as parameters change
  ['issueName', 'issueSeason', 'issueTagline', 'issueCoverUrl', 'issueNumber', 'issuePublishedAt'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', refreshIssueValidation);
  });

  // Cover upload → drops the URL into issueCoverUrl and refreshes the preview.
  bindUploadButton('issueCoverUploadBtn', 'issueCoverFileInput', 'issueCoverUrl', () => refreshIssueValidation());

  // Live PDF preview: stash the current (unsaved) draft and open the site issue
  // page in preview mode for the issue being edited.
  onClick('previewPdfBtn', () => {
    const data = parseEditorJsonSafe();
    if (!data || !_issues || !_issues[_currentIssueIdx]) { showToast('error', 'Загрузите JSON.'); return; }
    captureCurrentIssueFromForm();
    if (!commitIssuesToEditor()) return;
    const cur = _issues[_currentIssueIdx];
    try {
      localStorage.setItem('epris_preview', editor.value);
      localStorage.setItem('epris_preview_issue', String(cur.id));
      window.open('../issue?preview=1', '_blank');
      showToast('info', 'Открыт предпросмотр текущего черновика на странице выпуска. Он ещё не виден читателям.');
    } catch (e) {
      showToast('error', `Не удалось открыть предпросмотр: ${e.message}`);
    }
  });
}
bindIssueBuilder();

// Wire tab rendering
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.dataset.tab === 'issues') setTimeout(renderIssuesTab, 50);
    if (btn.dataset.tab === 'dashboard') setTimeout(renderDashboard, 50);
    if (btn.dataset.tab === 'manifest') setTimeout(() => window._renderManifestTab && window._renderManifestTab(), 50);
    // Анкеты живут в своей службе, поэтому список тянется при открытии вкладки,
    // а не вместе с контентом сайта.
    if (btn.dataset.tab === 'forms') setTimeout(() => window._loadFormsTab && window._loadFormsTab(), 50);
    if (btn.dataset.tab === 'authors') setTimeout(() => window._renderAuthorsTab && window._renderAuthorsTab(), 50);
    if (btn.dataset.tab === 'history') setTimeout(refreshVersionHistory, 50);
    if (btn.dataset.tab === 'order') setTimeout(() => window._renderArticleOrderTab && window._renderArticleOrderTab(), 50);
    if (btn.dataset.tab === 'crm') setTimeout(() => window._renderCrmTab && window._renderCrmTab(), 50);
    if (btn.dataset.tab === 'appaccess') setTimeout(() => window._renderAppAccessTab && window._renderAppAccessTab(), 50);
    /* Пульс включается и гаснет вместе со вкладкой — и при уходе на любую
       другую тоже, поэтому проверка стоит на каждом переключении, а не только
       на 'monitor'. */
    setTimeout(syncPulse, 60);
    // Раздел, который сейчас откроют, может рисовать уже несуществующие записи.
    void checkContentFreshnessNow();
  });
});

// ═══════════════════════════════════════════════════════════
// ──  VERSION HISTORY — browse/restore the rolling VPS backups  ─────────────
// ═══════════════════════════════════════════════════════════
const CONTENT_HISTORY_API = `${CONTENT_API_BASE}/history`;
const CONTENT_RESTORE_API = `${CONTENT_API_BASE}/restore`;
const historyRefreshBtn = byId('historyRefreshBtn');
const historyListEl = byId('historyList');
const historyTimestampEl = byId('historyTimestamp');

async function fetchVersionHistory() {
  const pw = getAdminPassword();
  if (!pw) throw new Error('Нет пароля редакции — войдите заново.');
  const res = await fetch(CONTENT_HISTORY_API, { headers: { 'X-Admin-Password': pw }, cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new Error(data.error || ('VPS вернул статус ' + res.status));
  return data.backups || [];
}

function formatHistoryTimestamp(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  if (isNaN(d)) return ts;
  return d.toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function renderHistoryList(backups) {
  if (!historyListEl) return;
  if (!backups.length) {
    historyListEl.innerHTML = '<p class="form-hint">Нет сохранённых версий.</p>';
    return;
  }
  historyListEl.innerHTML = backups.map((b, i) => {
    const c = b.counts || {};
    const countsStr = ['articles', 'reviews', 'items', 'libraryItems', 'issues']
      .map((k) => `${k}: ${c[k] ?? '—'}`).join(' · ');
    return `
      <div class="history-row" data-filename="${escapeHtml(b.filename)}">
        <div class="history-row-main">
          <strong>${i === 0 ? 'Новейшая — ' : ''}${escapeHtml(formatHistoryTimestamp(b.timestamp))}</strong>
          <span class="form-hint">${escapeHtml(countsStr)}</span>
        </div>
        <button class="btn btn-sm history-restore-btn" type="button" data-filename="${escapeHtml(b.filename)}">Восстановить</button>
      </div>`;
  }).join('');
  historyListEl.querySelectorAll('.history-restore-btn').forEach((btn, i) => {
    btn.addEventListener('click', () => restoreVersion(backups[i].filename, backups[i].timestamp));
  });
}

async function refreshVersionHistory() {
  if (!historyListEl) return;
  try {
    setBusy(true);
    historyListEl.innerHTML = '<p class="form-hint">Загружаю…</p>';
    const backups = await fetchVersionHistory();
    renderHistoryList(backups);
    if (historyTimestampEl) historyTimestampEl.textContent = `Обновлено: ${new Date().toLocaleTimeString('ru-RU')}. Версий: ${backups.length}.`;
  } catch (error) {
    historyListEl.innerHTML = '';
    if (historyTimestampEl) historyTimestampEl.textContent = 'Ошибка: ' + getErrorMessage(error);
    setStatus('error', getErrorMessage(error));
  } finally {
    setBusy(false);
  }
}

async function restoreVersion(filename, timestamp) {
  if (!filename) return;
  showConfirmModal(
    'Восстановить версию?',
    `Весь документ будет заменён на версию от <strong>${escapeHtml(formatHistoryTimestamp(timestamp))}</strong>. Текущее состояние перед этим будет сохранено как новая резервная копия (само восстановление тоже можно отменить).`,
    'Восстановить'
  ).then(async (confirmed) => {
    if (!confirmed) return;
    try {
      setBusy(true);
      const pw = getAdminPassword();
      if (!pw) throw new Error('Нет пароля редакции — войдите заново.');
      const metaRes = await fetch(CONTENT_META_API, { cache: 'no-store' });
      const meta = await metaRes.json().catch(() => ({}));
      const res = await fetch(CONTENT_RESTORE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Password': pw },
        body: JSON.stringify({ filename, expectedVersion: meta.version }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 409) throw new Error('Кто-то ещё сохранил изменения. Обновите список и повторите.');
      if (!res.ok || !data.ok) throw new Error(data.error || ('VPS вернул статус ' + res.status));
      await loadFromGitHub();
      await refreshVersionHistory();
      setStatus('success', `Восстановлено из «${formatHistoryTimestamp(timestamp)}».`);
    } catch (error) {
      setStatus('error', getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  });
}
historyRefreshBtn?.addEventListener('click', refreshVersionHistory);

// ═══════════════════════════════════════════════════════════
// ──  DASHBOARD  ───────────────────────────────────────────
// ═══════════════════════════════════════════════════════════

function renderDashboard() {
  const data = parseEditorJsonSafe();

  // ── Stats row ──
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };

  if (!data) {
    setVal('dashCountArticles', '—');
    setVal('dashCountReviews', '—');
    setVal('dashCountIssues', '—');
    setVal('dashCountLangs', '—');
    setVal('dashIssueStatus', 'Нет данных');
    return;
  }

  // articles/reviews are flat arrays (the EN/default set) — per-language
  // copies live under data.localizedCollections[lang], NOT as data.articles[lang].
  // Only `translations` is actually keyed by language at the top level.
  const enArticles = Array.isArray(data.articles) ? data.articles.length : 0;
  const enReviews  = Array.isArray(data.reviews)  ? data.reviews.length  : 0;
  const issues     = Array.isArray(data.issues) ? data.issues : [];
  const langs      = data.translations ? Object.keys(data.translations).length : 0;
  const published  = issues.find(i => i.status === 'published');

  setVal('dashCountArticles', enArticles);
  setVal('dashCountReviews',  enReviews);
  setVal('dashCountIssues',   issues.length);
  setVal('dashCountLangs',    langs);
  setVal('dashIssueStatus',   published ? `${published.name} (${published.season || 'опубликован'})` : (issues.length ? `${issues[0].name} — черновик` : 'Нет выпусков'));

  // ── Translation coverage ──
  const covEl = document.getElementById('dashTranslCoverage');
  if (covEl && data.translations) {
    const enKeys = Object.keys(data.translations['EN'] || {});
    const total  = enKeys.length;
    const langsList = Object.keys(data.translations).filter(l => l !== 'EN');
    if (!total) {
      covEl.innerHTML = '<p class="dash-empty-hint">Нет ключей перевода.</p>';
    } else {
      covEl.innerHTML = langsList.map(lang => {
        const filled = enKeys.filter(k => data.translations[lang]?.[k]).length;
        const pct    = Math.round((filled / total) * 100);
        const color  = pct === 100 ? '#0a0a0a' : pct > 70 ? '#4d4d4d' : '#8c8c8c';
        return `<div class="dash-lang-row">
          <span class="dash-lang-name">${escapeHtml(lang)}</span>
          <div class="dash-lang-track"><div class="dash-lang-fill" style="width:${pct}%;background:${color}"></div></div>
          <span class="dash-lang-pct" style="color:${color}">${pct}%</span>
        </div>`;
      }).join('');
    }
  }

  // ── Content audit ──
  const auditEl = document.getElementById('dashContentAudit');
  if (auditEl) {
    const sections = [
      { key: 'articles',     label: 'Статьи' },
      { key: 'reviews',      label: 'Обзоры' },
      { key: 'items',        label: 'Галерея' },
    ];
    auditEl.innerHTML = sections.map(sec => {
      // Flat arrays (EN/default set) — same schema as the dashboard counts above.
      const entries = Array.isArray(data[sec.key]) ? data[sec.key] : [];
      const total   = entries.length;
      if (!total) return '';
      const withPhoto = entries.filter(e => e.imageUrl || e.image || (Array.isArray(e.content) && e.content.some(b => b.type === 'image' && b.content))).length;
      const pct = Math.round((withPhoto / total) * 100);
      const badge = pct === 100 ? 'ok' : pct > 60 ? 'warn' : 'danger';
      const badgeLabel = pct === 100 ? 'Полный' : pct > 60 ? 'Частично' : 'Неполный';
      return `<div class="dash-audit-row">
        <span class="dash-audit-section">${escapeHtml(sec.label)}</span>
        <div class="dash-audit-bar-wrap"><div class="dash-audit-bar-fill" style="width:${pct}%"></div></div>
        <span class="dash-audit-num">${total} зап.</span>
        <span class="dash-audit-badge ${badge}">${badgeLabel}</span>
      </div>`;
    }).filter(Boolean).join('') || '<p class="dash-empty-hint">Нет данных по разделам.</p>';
  }

  // ── Issue timeline ──
  const timelineEl = document.getElementById('dashIssueTimeline');
  if (timelineEl) {
    if (!issues.length) {
      timelineEl.innerHTML = '<p class="dash-empty-hint">Нет выпусков.</p>';
    } else {
      timelineEl.innerHTML = issues.slice().reverse().map(iss => {
        const statusLabel = iss.status === 'published' ? 'Опубликован' : iss.status === 'archived' ? 'Архив' : 'Черновик';
        const articles = Array.isArray(iss.articleIds) ? iss.articleIds.length : 0;
        return `<div class="dash-issue-card" onclick="document.querySelector('[data-tab=issues]').click()">
          <div class="dash-issue-card-status ${iss.status}">${statusLabel}</div>
          <div class="dash-issue-card-name">${escapeHtml(iss.name || `Выпуск ${iss.id}`)}</div>
          <div class="dash-issue-card-meta">${escapeHtml(iss.season || '')} · ${articles} ст.</div>
        </div>`;
      }).join('');
    }
  }
}

// Auto-refresh dashboard when JSON changes
const _origUpdateEditorState = updateEditorState;
// (patch inline at call sites via init/loadFromGitHub hooks — renderDashboard called after load)

// ═══════════════════════════════════════════════════════════
// ──  MANIFEST TAB  ────────────────────────────────────────
//  Edits the manifesto shown at /manifest as ONE base-language document,
//  article-editor style: a WYSIWYG contenteditable + a format toolbar. The
//  other site languages are never edited by hand — "Применить + перевести"
//  auto-translates the base into every language (via the same Google-Translate
//  engine the article editor uses) and writes the whole `manifest` object into
//  the file JSON; the global Save then pushes to the VPS.
// ═══════════════════════════════════════════════════════════
(function initManifestTab() {
  const DEFAULT_LANG = 'EN';
  const el = (id) => document.getElementById(id);
  const editorEl = () => el('manifestBodyEditor');

  // Allow-list sanitizer for the manifest body: the block + inline tags the
  // public site renders (src/App.tsx RICH_ALLOWED_TAGS). contenteditable wraps
  // new lines in <div>, so those become <p>; unknown tags are unwrapped.
  const BLOCK_TAGS = new Set(['P', 'H2', 'H3', 'H4', 'UL', 'OL', 'LI', 'HR', 'BLOCKQUOTE']);
  const INLINE_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'S', 'MARK', 'CODE', 'BR', 'A', 'SPAN']);
  function sanitizeManifestHtml(html) {
    const escTxt = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    let root;
    try {
      const doc = new DOMParser().parseFromString('<div id="r">' + String(html == null ? '' : html) + '</div>', 'text/html');
      root = doc.getElementById('r');
    } catch (e) { return String(html || ''); }
    const walk = (node) => {
      let out = '';
      node.childNodes.forEach((ch) => {
        if (ch.nodeType === 3) { out += escTxt(ch.textContent || ''); return; }
        if (ch.nodeType !== 1) return;
        const tag = ch.tagName;
        if (tag === 'BR') { out += '<br>'; return; }
        if (tag === 'HR') { out += '<hr>'; return; }
        if (tag === 'DIV') { const inner = walk(ch); if (inner.trim()) out += '<p>' + inner + '</p>'; return; }
        if (BLOCK_TAGS.has(tag) || INLINE_TAGS.has(tag)) {
          const inner = walk(ch);
          if (BLOCK_TAGS.has(tag) && !inner.trim()) return; // drop empty block shells
          let attrs = '';
          if (tag === 'A') { const href = ch.getAttribute('href') || ''; if (/^(https?:|mailto:)/i.test(href)) attrs = ' href="' + href.replace(/"/g, '&quot;') + '"'; }
          const t = tag.toLowerCase();
          out += '<' + t + attrs + '>' + inner + '</' + t + '>';
          return;
        }
        out += walk(ch); // unwrap disallowed tag, keep contents
      });
      return out;
    };
    return root ? walk(root) : '';
  }

  // Load the base-language entry into the title field + WYSIWYG surface.
  function renderManifestTab() {
    const data = (typeof parseEditorJsonSafe === 'function') ? parseEditorJsonSafe() : null;
    const ed = editorEl();
    if (!data || !ed) { if (ed) ed.innerHTML = '<p></p>'; return; }
    const entry = (data.manifest && data.manifest[DEFAULT_LANG]) || {};
    if (el('manifestTitle')) el('manifestTitle').value = entry.title || '';
    ed.innerHTML = (entry.body && entry.body.trim()) ? entry.body : '<p></p>';
  }
  window._renderManifestTab = renderManifestTab;

  // New lines should be <p>, not <div>, so the saved HTML matches the site.
  try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) { /* ignore */ }

  // ── Format toolbar (block + inline formatting on the contenteditable) ──
  const bar = el('manifestFmtBar');
  if (bar) bar.addEventListener('mousedown', (e) => {
    const btn = e.target.closest('[data-mfmt]');
    if (!btn) return;
    e.preventDefault();
    const ed = editorEl();
    if (!ed) return;
    ed.focus();
    const cmd = btn.getAttribute('data-mfmt');
    if (cmd === 'p') document.execCommand('formatBlock', false, 'p');
    else if (cmd === 'h2') document.execCommand('formatBlock', false, 'h2');
    else if (cmd === 'h3') document.execCommand('formatBlock', false, 'h3');
    else if (cmd === 'h4') document.execCommand('formatBlock', false, 'h4');
    else if (cmd === 'quote') document.execCommand('formatBlock', false, 'blockquote');
    else if (cmd === 'ul') document.execCommand('insertUnorderedList', false, null);
    else if (cmd === 'hr') document.execCommand('insertHorizontalRule', false, null);
    else if (cmd === 'bold') document.execCommand('bold', false, null);
    else if (cmd === 'italic') document.execCommand('italic', false, null);
    else if (cmd === 'link') { const u = prompt('URL ссылки:', 'https://'); if (u) document.execCommand('createLink', false, u); }
  });

  // ── Apply + auto-translate to every site language ──
  const applyBtn = el('manifestApplyBtn');
  const statusEl = el('manifestStatus');
  if (applyBtn) applyBtn.addEventListener('click', async () => {
    const data = (typeof parseEditorJsonSafe === 'function') ? parseEditorJsonSafe() : null;
    if (!data) { showToast('error', 'Загрузите JSON перед сохранением.'); return; }

    const title = (el('manifestTitle') ? el('manifestTitle').value : '').trim();
    const body = sanitizeManifestHtml(editorEl() ? editorEl().innerHTML : '').trim();
    if (!body) { showToast('error', 'Текст манифеста пуст.'); return; }

    const manifest = Object.assign({}, data.manifest || {});
    manifest[DEFAULT_LANG] = { title, body };

    const targets = (typeof getTranslationLanguages === 'function' ? getTranslationLanguages(data) : [DEFAULT_LANG])
      .filter((l) => l !== DEFAULT_LANG);

    const canTranslate = (typeof translateRichText === 'function' && typeof translateText === 'function');
    const label = applyBtn.textContent;
    applyBtn.disabled = true;
    const failed = [];
    let done = 0;

    if (canTranslate) {
      for (const lang of targets) {
        if (statusEl) statusEl.textContent = `Перевод: ${lang} (${done + 1}/${targets.length})…`;
        applyBtn.textContent = `Перевожу… ${done + 1}/${targets.length}`;
        try {
          const tTitle = title ? await translateText(title, lang, DEFAULT_LANG) : '';
          const tBody = await translateRichText(body, lang, DEFAULT_LANG);
          manifest[lang] = { title: tTitle, body: tBody };
          done++;
        } catch (err) {
          failed.push(lang);
          // Keep whatever translation already existed rather than wiping it.
          if (!manifest[lang]) manifest[lang] = { title, body };
        }
      }
    }

    // Drop entirely empty entries so we never store blank shells.
    const cleaned = {};
    for (const [lang, entry] of Object.entries(manifest)) {
      const t = (entry && entry.title || '').trim();
      const b = (entry && entry.body || '').trim();
      if (t || b) cleaned[lang] = { title: t, body: b };
    }
    data.manifest = cleaned;
    editor.value = JSON.stringify(data, null, 2);
    if (typeof updateEditorState === 'function') updateEditorState();

    applyBtn.disabled = false;
    applyBtn.textContent = label;
    if (statusEl) statusEl.textContent = '';
    if (!canTranslate) {
      showToast('info', 'Сохранён только базовый язык (движок перевода недоступен). Нажмите общий «Сохранить».', 6000);
    } else if (failed.length) {
      showToast('info', `Готово. Не удалось перевести: ${failed.join(', ')} — можно повторить «Применить». Нажмите общий «Сохранить».`, 7000);
    } else {
      showToast('success', `Переведено на ${done} ${done === 1 ? 'язык' : 'языков'}. Нажмите общий «Сохранить», чтобы отправить на VPS.`);
    }
  });
})();

// ═══════════════════════════════════════════════════════════
// ──  AUTHORS TAB  ─────────────────────────────────────────
//  Manage the top-level authors[] collection (name, role, bio, photo,
//  links). Stored in the whole-file content JSON — the same store as
//  issues/studio — so the site can resolve an article's author by id or by
//  a name match automatically, for both old and new articles.
// ═══════════════════════════════════════════════════════════
(function initAuthorsTab() {
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const listEl = () => document.getElementById('authorsList');
  const cardEl = () => document.getElementById('authorEditorCard');

  function readContent() {
    const data = (typeof parseEditorJsonSafe === 'function') ? parseEditorJsonSafe() : null;
    return data;
  }
  function authorsArray(data) {
    if (!Array.isArray(data.authors)) data.authors = [];
    return data.authors;
  }
  function persist(data) {
    setEditorData(data);
  }
  function newId() {
    return 'author-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
  }

  function renderAuthorsTab() {
    const wrap = listEl();
    if (!wrap) return;
    const data = readContent();
    if (!data) { wrap.innerHTML = '<p class="form-hint">Сначала загрузите контент (вкладка «Контент» → «Загрузить»).</p>'; return; }
    const authors = authorsArray(data);
    if (!authors.length) {
      wrap.innerHTML = '<p class="author-empty">Пока никого.</p>';
      return;
    }
    const ordered = authors.slice().sort((a, b) =>
      (Number.isFinite(Number(a.teamOrder)) ? Number(a.teamOrder) : 9999) -
      (Number.isFinite(Number(b.teamOrder)) ? Number(b.teamOrder) : 9999));
    wrap.innerHTML = ordered.map((a) => {
      const off = a.active === false ? 'скрыт' : (a.showOnTeam === false ? 'не в About' : '');
      return `
      <div class="author-row${off ? ' is-off' : ''}">
        <button class="author-open" type="button" data-author-edit="${esc(a.id)}">
          ${a.photoUrl
            ? `<img src="${esc(a.photoUrl)}" alt="" class="author-ava">`
            : `<span class="author-ava author-ava-empty" aria-hidden="true">${esc((a.name || '?').charAt(0))}</span>`}
          <span class="author-name">${esc(a.name || '(без имени)')}</span>
          <span class="author-role">${esc(a.role || '')}</span>
          ${off ? `<span class="author-off">${off}</span>` : ''}
        </button>
        <button class="author-del" type="button" data-author-del="${esc(a.id)}" aria-label="Удалить ${esc(a.name || '')}" title="Удалить">×</button>
      </div>`;
    }).join('');
    wrap.querySelectorAll('[data-author-edit]').forEach((b) =>
      b.addEventListener('click', () => openEditor(authors.find((a) => String(a.id) === b.getAttribute('data-author-edit')))));
    wrap.querySelectorAll('[data-author-del]').forEach((b) =>
      b.addEventListener('click', async () => {
        const id = b.getAttribute('data-author-del');
        const idx = authors.findIndex((author) => String(author.id) === id);
        const a = authors[idx];
        if (!a) return;
        if (!(await showConfirmModal(`Удалить участника «${a.name || ''}»?`, 'Статьи не удаляются, но потеряют привязку к его карточке.', 'Удалить'))) return;
        const d = readContent(); if (!d) return;
        const liveIndex = authorsArray(d).findIndex((author) => String(author.id) === id);
        if (liveIndex >= 0) authorsArray(d).splice(liveIndex, 1);
        const roleKey = `about.team.${id}.role`;
        const bioKey = `about.team.${id}.bio`;
        if (d.translations && typeof d.translations === 'object') {
          Object.values(d.translations).forEach((bucket) => {
            if (!bucket || typeof bucket !== 'object') return;
            delete bucket[roleKey];
            delete bucket[bioKey];
          });
        }
        persist(d);
        renderAuthorsTab();
        if (typeof showToast === 'function') showToast('info', 'Участник удалён — нажмите «Опубликовать», чтобы применить.');
      }));
  }

  function openEditor(existing) {
    const card = cardEl();
    if (!card) return;
    const data = readContent();
    const nextOrder = Math.max(0, ...(data ? authorsArray(data).map((author) => Number(author.teamOrder) || 0) : [0])) + 1;
    const a = existing ? { ...existing } : {
      id: newId(), name: '', role: '', bio: '', photoUrl: '', website: '', instagram: '',
      active: true, showOnTeam: true, teamOrder: nextOrder,
    };
    const field = (label, key, ph) => `<label><span class="field-label">${label}</span><input data-af="${key}" value="${esc(a[key] || '')}" placeholder="${ph || ''}"></label>`;
    card.hidden = false;
    card.innerHTML =
      `<h3 class="authors-editor-title">${esc(existing ? (a.name || 'Участник') : 'Новый участник')}</h3>` +
      `<div class="form-grid">` +
        field('Имя', 'name', '') +
        field('Роль', 'role', '') +
        `<label class="full"><span class="field-label">Биография</span><textarea data-af="bio" rows="4">${esc(a.bio || '')}</textarea></label>` +
        `<div class="full team-photo-editor">` +
          `<div data-af-photo class="team-admin-avatar team-admin-avatar-placeholder">${a.photoUrl ? `<img src="${esc(a.photoUrl)}" alt="">` : esc((a.name || '?').charAt(0))}</div>` +
          `<button type="button" class="btn btn-sm" data-af-upload>Фото</button>` +
          `<input data-af="photoUrl" value="${esc(a.photoUrl || '')}" placeholder="URL фото" aria-label="URL фото" style="flex:1">` +
        `</div>` +
        `<label><span class="field-label">Сайт</span><input data-af="website" value="${esc(a.website || '')}" placeholder="https://"></label>` +
        `<label><span class="field-label">Instagram</span><input data-af="instagram" value="${esc(a.instagram || '')}" placeholder="@"></label>` +
        `<label><span class="field-label">Порядок</span><input type="number" min="1" step="1" data-af="teamOrder" value="${esc(a.teamOrder || nextOrder)}"></label>` +
        `<div class="full team-editor-options">` +
          `<label class="checkbox-label"><input type="checkbox" data-af-team ${a.showOnTeam !== false ? 'checked' : ''}><span>В About</span></label>` +
          `<label class="checkbox-label"><input type="checkbox" data-af-active ${a.active !== false ? 'checked' : ''}><span>Виден на сайте</span></label>` +
        `</div>` +
      `</div>` +
      `<div class="authors-editor-actions">` +
        `<button type="button" class="btn btn-primary btn-sm" data-af-save>Сохранить</button>` +
        `<button type="button" class="btn btn-sm" data-af-cancel>Отмена</button>` +
        `<span class="team-editor-progress" data-af-progress aria-live="polite"></span>` +
      `</div>`;
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    card.querySelectorAll('[data-af]').forEach((inp) => inp.addEventListener('input', () => {
      a[inp.getAttribute('data-af')] = inp.value;
      if (inp.getAttribute('data-af') === 'photoUrl') {
        const box = card.querySelector('[data-af-photo]');
        if (box) box.innerHTML = inp.value ? `<img src="${esc(inp.value)}" alt="">` : esc((a.name || '?').charAt(0));
      }
    }));
    const upBtn = card.querySelector('[data-af-upload]');
    upBtn && upBtn.addEventListener('click', () => {
      const fi = document.createElement('input');
      fi.type = 'file'; fi.accept = 'image/*';
      fi.onchange = async () => {
        const file = fi.files && fi.files[0];
        if (!file) return;
        upBtn.disabled = true; upBtn.textContent = '…';
        try {
          const url = await uploadImageReturnUrl(file);
          a.photoUrl = url;
          const urlInp = card.querySelector('[data-af="photoUrl"]');
          if (urlInp) urlInp.value = url;
          const box = card.querySelector('[data-af-photo]');
          if (box) box.innerHTML = `<img src="${esc(url)}" alt="">`;
        } catch (err) { showToast('error', 'Не удалось загрузить фото: ' + err.message); }
        finally { upBtn.disabled = false; upBtn.textContent = 'Фото'; }
      };
      fi.click();
    });
    card.querySelector('[data-af-cancel]').addEventListener('click', () => { card.hidden = true; card.innerHTML = ''; });
    card.querySelector('[data-af-save]').addEventListener('click', async () => {
      a.name = (a.name || '').trim();
      a.role = (a.role || '').trim();
      a.bio = (a.bio || '').trim();
      a.teamOrder = Math.max(1, Number.parseInt(a.teamOrder, 10) || nextOrder);
      if (!a.name) { showToast('error', 'У участника должно быть имя.'); return; }
      const activeCb = card.querySelector('[data-af-active]');
      const teamCb = card.querySelector('[data-af-team]');
      const translateCb = card.querySelector('[data-af-translate]');
      const saveButton = card.querySelector('[data-af-save]');
      const progress = card.querySelector('[data-af-progress]');
      a.active = !!(activeCb && activeCb.checked);
      a.showOnTeam = !!(teamCb && teamCb.checked);
      const data = readContent();
      if (!data) { showToast('error', 'Не удалось прочитать контент.'); return; }
      saveButton.disabled = true;
      saveButton.textContent = translateCb?.checked ? 'Перевожу…' : 'Сохраняю…';
      try {
        if (!data.translations || typeof data.translations !== 'object' || Array.isArray(data.translations)) data.translations = {};
        const roleKey = `about.team.${a.id}.role`;
        const bioKey = `about.team.${a.id}.bio`;
        if (!data.translations[DEFAULT_LANGUAGE]) data.translations[DEFAULT_LANGUAGE] = {};
        data.translations[DEFAULT_LANGUAGE][roleKey] = a.role;
        data.translations[DEFAULT_LANGUAGE][bioKey] = a.bio;
        if (translateCb?.checked) {
          const targets = getTranslationLanguages(data).filter((lang) => lang !== DEFAULT_LANGUAGE);
          let completed = 0;
          for (const lang of targets) {
            if (progress) progress.textContent = `Перевод ${completed + 1}/${targets.length}: ${lang}`;
            if (!data.translations[lang]) data.translations[lang] = {};
            data.translations[lang][roleKey] = await translateText(a.role, lang, DEFAULT_LANGUAGE);
            data.translations[lang][bioKey] = await translateText(a.bio, lang, DEFAULT_LANGUAGE);
            completed += 1;
          }
        }
      } catch (error) {
        showToast?.('error', 'Не удалось завершить переводы: ' + error.message);
        saveButton.disabled = false;
        saveButton.textContent = 'Сохранить';
        return;
      }
      const arr = authorsArray(data);
      const idx = arr.findIndex((x) => x.id === a.id);
      if (idx >= 0) arr[idx] = a; else arr.push(a);
      persist(data);
      card.hidden = true; card.innerHTML = '';
      renderAuthorsTab();
      if (typeof showToast === 'function') showToast('success', 'Сохранено. Нажмите «Опубликовать».');
    });
  }

  // Publish the whole content (authors included) straight to the VPS.
  async function applyAuthors() {
    if (!editor.value) { showToast && showToast('error', 'Сначала загрузите контент.'); return; }
    const pw = (typeof getAdminPassword === 'function') ? getAdminPassword() : '';
    if (!pw) { showToast && showToast('error', 'Нет пароля редакции — войдите заново.'); return; }
    const btn = document.getElementById('authorsApplyBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Публикую…'; }
    try {
      const res = await fetch(CONTENT_API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Admin-Password': pw }, body: editor.value });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.ok) throw new Error(d.error || ('VPS вернул ' + res.status));
      if (typeof setLastSyncedSnapshotFromText === 'function') setLastSyncedSnapshotFromText(editor.value);
      showToast && showToast('success', '✓ About и команда опубликованы — сайт обновлён.');
    } catch (err) {
      showToast && showToast('error', 'Не удалось опубликовать: ' + err.message);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Опубликовать'; }
    }
  }

  document.getElementById('authorAddBtn')?.addEventListener('click', () => openEditor(null));
  document.getElementById('authorsApplyBtn')?.addEventListener('click', applyAuthors);
  window._renderAuthorsTab = renderAuthorsTab;
})();

// ═══════════════════════════════════════════════════════════
// ──  CRM: контакты, интервью, заметки  ──────────────────────
// Тот же /crm, которым уже пользуются бот и Mini App в Telegram — один
// документ, три входа. Правка здесь появляется там сразу (и наоборот),
// потому что это не копия данных, а один и тот же файл на VPS.
// ═══════════════════════════════════════════════════════════
(function () {
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const CRM_API = 'https://api.eprisjournal.com/crm';
  const STATUS_LABEL = { planned: 'Запланировано', done: 'Проведено', transcribing: 'Расшифровка', ready: 'Готово' };
  const TYPE_LABEL = { author: 'Автор', partner: 'Партнёр', speaker: 'Спикер', other: 'Другое' };

  let crm = { contacts: [], interviews: [], notes: [] };
  let crmSub = 'interviews';
  let crmLoaded = false;

  async function fetchCrm() {
    const pw = getAdminPassword();
    if (!pw) throw new Error('Нет пароля редакции — войдите заново.');
    const res = await fetch(CRM_API, { headers: { 'X-Admin-Password': pw }, cache: 'no-store' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.error || ('VPS вернул статус ' + res.status));
    crm = { contacts: data.contacts || [], interviews: data.interviews || [], notes: data.notes || [] };
    crmLoaded = true;
  }

  async function saveCrm() {
    const pw = getAdminPassword();
    const res = await fetch(CRM_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Password': pw },
      body: JSON.stringify(crm),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.error || ('VPS вернул статус ' + res.status));
  }

  const nextId = (key) => Math.max(0, ...crm[key].map((x) => Number(x.id) || 0)) + 1;
  const contactName = (id) => { const c = crm.contacts.find((x) => String(x.id) === String(id)); return c ? c.name : '—'; };

  function listEl() { return document.getElementById('crmList'); }
  function cardEl() { return document.getElementById('crmEditorCard'); }

  async function renderCrmTab() {
    const wrap = listEl();
    if (!wrap) return;
    wrap.innerHTML = '<p class="form-hint">Загрузка…</p>';
    try {
      await fetchCrm();
    } catch (e) {
      wrap.innerHTML = `<p class="form-hint">Не удалось загрузить CRM: ${esc(e.message)}</p>`;
      return;
    }
    renderList();
  }

  function renderList() {
    const wrap = listEl();
    if (!wrap) return;
    document.getElementById('crmAddLabel').textContent =
      crmSub === 'contacts' ? 'Новый контакт' : crmSub === 'notes' ? 'Новая заметка' : 'Новое интервью';

    if (crmSub === 'contacts') {
      const list = crm.contacts.slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
      wrap.innerHTML = list.length ? list.map((c) => {
        const ivCount = crm.interviews.filter((iv) => String(iv.contactId) === String(c.id)).length;
        const meta = [TYPE_LABEL[c.type] || '', c.telegram, c.phone, c.email].filter(Boolean).join(' · ');
        return `
        <div class="card team-admin-card">
          <div class="team-admin-avatar team-admin-avatar-placeholder">${esc((c.name || '?').charAt(0))}</div>
          <div class="team-admin-copy">
            <div class="team-admin-name">${esc(c.name || '(без имени)')}</div>
            <div class="team-admin-role">${esc(meta)}${ivCount ? ` · ${ivCount} интервью` : ''}</div>
            ${c.note ? `<div class="team-admin-bio">${esc(c.note)}</div>` : ''}
            <div class="team-admin-actions">
              <button class="btn btn-sm" type="button" data-crm-edit="contact:${esc(c.id)}">${typeof adminIcon === 'function' ? adminIcon('edit') : ''}<span class="btn-label">Редактировать</span></button>
              <button class="btn btn-sm btn-danger-text" type="button" data-crm-del="contact:${esc(c.id)}">🗑 Удалить</button>
            </div>
          </div>
        </div>`;
      }).join('') : '<p class="form-hint">Пока нет контактов.</p>';
    } else if (crmSub === 'notes') {
      const list = crm.notes.slice().sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      wrap.innerHTML = list.length ? list.map((n) => `
        <div class="card team-admin-card" style="align-items:flex-start">
          <div class="team-admin-copy" style="width:100%">
            <div class="team-admin-bio" style="white-space:pre-wrap">${esc(n.text)}</div>
            <div class="team-status-badges"><span class="team-badge">${esc(String(n.createdAt || '').slice(0, 10))}</span></div>
            <div class="team-admin-actions">
              <button class="btn btn-sm" type="button" data-crm-edit="note:${esc(n.id)}">${typeof adminIcon === 'function' ? adminIcon('edit') : ''}<span class="btn-label">Редактировать</span></button>
              <button class="btn btn-sm btn-danger-text" type="button" data-crm-del="note:${esc(n.id)}">🗑 Удалить</button>
            </div>
          </div>
        </div>`).join('') : '<p class="form-hint">Пока нет заметок.</p>';
    } else {
      const list = crm.interviews.slice().sort((a, b) => String(a.scheduledAt || '').localeCompare(String(b.scheduledAt || '')));
      wrap.innerHTML = list.length ? list.map((iv) => {
        const when = iv.scheduledAt ? new Date(iv.scheduledAt).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'без даты';
        const badgeClass = iv.status === 'done' || iv.status === 'ready' ? 'team-badge is-active' : iv.status === 'transcribing' ? 'team-badge' : 'team-badge is-muted';
        return `
        <div class="card team-admin-card">
          <div class="team-admin-copy">
            <div class="team-admin-name">${esc(iv.subject || '(без темы)')}</div>
            <div class="team-status-badges"><span class="${badgeClass}">${esc(STATUS_LABEL[iv.status] || iv.status)}</span></div>
            <div class="team-admin-role">${esc(contactName(iv.contactId))} · ${esc(when)}</div>
            ${iv.meetLink ? `<div class="team-admin-bio"><a href="${esc(iv.meetLink)}" target="_blank" rel="noreferrer">🎥 Ссылка на встречу ↗</a></div>` : ''}
            ${iv.notes ? `<div class="team-admin-bio">${esc(iv.notes)}</div>` : ''}
            <div class="team-admin-actions">
              <button class="btn btn-sm" type="button" data-crm-edit="interview:${esc(iv.id)}">${typeof adminIcon === 'function' ? adminIcon('edit') : ''}<span class="btn-label">Редактировать</span></button>
              <button class="btn btn-sm btn-danger-text" type="button" data-crm-del="interview:${esc(iv.id)}">🗑 Удалить</button>
            </div>
          </div>
        </div>`;
      }).join('') : '<p class="form-hint">Пока нет интервью.</p>';
    }

    wrap.querySelectorAll('[data-crm-edit]').forEach((b) => b.addEventListener('click', () => {
      const [kind, id] = b.getAttribute('data-crm-edit').split(':');
      openCrmEditor(kind, kind === 'note' ? Number(id) : Number(id));
    }));
    wrap.querySelectorAll('[data-crm-del]').forEach((b) => b.addEventListener('click', async () => {
      const [kind, id] = b.getAttribute('data-crm-del').split(':');
      const key = kind === 'contact' ? 'contacts' : kind === 'note' ? 'notes' : 'interviews';
      const item = crm[key].find((x) => String(x.id) === id);
      if (!item) return;
      const label = kind === 'note' ? (item.text || '').slice(0, 40) : (item.name || item.subject || '');
      if (!(await showConfirmModal(`Удалить «${esc(label)}»?`, 'Действие необратимо.', 'Удалить'))) return;
      crm[key] = crm[key].filter((x) => String(x.id) !== id);
      try {
        await saveCrm();
        renderList();
        showToast('info', 'Удалено.');
      } catch (e) { showToast('error', 'Не удалось сохранить: ' + e.message); }
    }));
  }

  function openCrmEditor(kind, id) {
    const card = cardEl();
    if (!card) return;
    card.hidden = false;

    if (kind === 'contact') {
      const existing = id ? crm.contacts.find((x) => x.id === id) : null;
      const c = existing ? { ...existing } : { id: nextId('contacts'), name: '', type: 'author', telegram: '', email: '', phone: '', note: '' };
      const field = (label, key, ph) => `<label><span class="field-label">${label}</span><input data-cf="${key}" value="${esc(c[key] || '')}" placeholder="${ph || ''}"></label>`;
      card.innerHTML = `
        <h3 class="card-title">${existing ? 'Контакт' : 'Новый контакт'}</h3>
        <div class="form-grid">
          ${field('Имя', 'name')}
          <label><span class="field-label">Тип</span>
            <select data-cf="type">${Object.entries(TYPE_LABEL).map(([v, l]) => `<option value="${v}" ${c.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
          </label>
          ${field('Telegram', 'telegram', '@username')}
          ${field('Email', 'email')}
          ${field('Телефон', 'phone')}
        </div>
        <label><span class="field-label">Заметка</span><textarea data-cf="note" rows="3">${esc(c.note || '')}</textarea></label>
        <div class="studio-toolbar">
          <button class="btn btn-primary btn-sm" type="button" id="crmSaveBtn">Сохранить</button>
          <button class="btn btn-sm" type="button" id="crmCancelBtn">Отмена</button>
        </div>`;
      document.getElementById('crmSaveBtn').addEventListener('click', async () => {
        const next = { ...c };
        card.querySelectorAll('[data-cf]').forEach((el) => { next[el.dataset.cf] = el.value.trim(); });
        if (!next.name) { showToast('error', 'Имя не может быть пустым.'); return; }
        const idx = crm.contacts.findIndex((x) => x.id === next.id);
        if (idx >= 0) crm.contacts[idx] = next; else crm.contacts.push(next);
        try { await saveCrm(); card.hidden = true; renderList(); showToast('success', 'Сохранено.'); }
        catch (e) { showToast('error', 'Не удалось сохранить: ' + e.message); }
      });
    } else if (kind === 'note') {
      const existing = id ? crm.notes.find((x) => x.id === id) : null;
      const n = existing ? { ...existing } : { id: nextId('notes'), text: '', createdAt: new Date().toISOString() };
      card.innerHTML = `
        <h3 class="card-title">${existing ? 'Заметка' : 'Новая заметка'}</h3>
        <label><span class="field-label">Текст</span><textarea data-cf="text" rows="5">${esc(n.text || '')}</textarea></label>
        <div class="studio-toolbar">
          <button class="btn btn-primary btn-sm" type="button" id="crmSaveBtn">Сохранить</button>
          <button class="btn btn-sm" type="button" id="crmCancelBtn">Отмена</button>
        </div>`;
      document.getElementById('crmSaveBtn').addEventListener('click', async () => {
        const next = { ...n, text: card.querySelector('[data-cf="text"]').value.trim(), updatedAt: new Date().toISOString() };
        const idx = crm.notes.findIndex((x) => x.id === next.id);
        if (idx >= 0) crm.notes[idx] = next; else crm.notes.push(next);
        try { await saveCrm(); card.hidden = true; renderList(); showToast('success', 'Сохранено.'); }
        catch (e) { showToast('error', 'Не удалось сохранить: ' + e.message); }
      });
    } else {
      const existing = id ? crm.interviews.find((x) => x.id === id) : null;
      const iv = existing ? { ...existing } : { id: nextId('interviews'), subject: '', contactId: null, status: 'planned', scheduledAt: '', meetLink: '', notes: '', reminded: false };
      const contactOptions = ['<option value="">— без контакта —</option>']
        .concat(crm.contacts.map((c) => `<option value="${esc(c.id)}" ${String(iv.contactId) === String(c.id) ? 'selected' : ''}>${esc(c.name)}</option>`)).join('');
      card.innerHTML = `
        <h3 class="card-title">${existing ? 'Интервью' : 'Новое интервью'}</h3>
        <div class="form-grid">
          <label><span class="field-label">Тема</span><input data-cf="subject" value="${esc(iv.subject || '')}"></label>
          <label><span class="field-label">С кем</span><select data-cf="contactId">${contactOptions}</select></label>
          <label><span class="field-label">Статус</span>
            <select data-cf="status">${Object.entries(STATUS_LABEL).map(([v, l]) => `<option value="${v}" ${iv.status === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
          </label>
          <label><span class="field-label">Дата и время</span><input type="datetime-local" data-cf="scheduledAt" value="${esc((iv.scheduledAt || '').slice(0, 16))}"></label>
          <label><span class="field-label">Ссылка на встречу</span><input data-cf="meetLink" value="${esc(iv.meetLink || '')}" placeholder="https://meet.google.com/…"></label>
        </div>
        <label><span class="field-label">Заметка</span><textarea data-cf="notes" rows="3">${esc(iv.notes || '')}</textarea></label>
        <div class="studio-toolbar">
          <button class="btn btn-primary btn-sm" type="button" id="crmSaveBtn">Сохранить</button>
          <button class="btn btn-sm" type="button" id="crmCancelBtn">Отмена</button>
        </div>`;
      document.getElementById('crmSaveBtn').addEventListener('click', async () => {
        const next = { ...iv };
        card.querySelectorAll('[data-cf]').forEach((el) => { next[el.dataset.cf] = el.value.trim(); });
        if (!next.subject) { showToast('error', 'Тема не может быть пустой.'); return; }
        next.contactId = next.contactId ? Number(next.contactId) : null;
        // Время могли перенести — напоминания должны сработать заново, не
        // молчать до следующего раза, потому что уже отметились как reminded.
        next.reminded = false;
        next.overdueNotified = false;
        const idx = crm.interviews.findIndex((x) => x.id === next.id);
        if (idx >= 0) crm.interviews[idx] = next; else crm.interviews.push(next);
        try { await saveCrm(); card.hidden = true; renderList(); showToast('success', 'Сохранено.'); }
        catch (e) { showToast('error', 'Не удалось сохранить: ' + e.message); }
      });
    }

    document.getElementById('crmCancelBtn').addEventListener('click', () => { card.hidden = true; });
  }

  document.querySelectorAll('.crm-subtab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.crm-subtab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      crmSub = btn.dataset.crmsub;
      cardEl().hidden = true;
      if (crmLoaded) renderList(); else renderCrmTab();
    });
  });
  document.getElementById('crmAddBtn')?.addEventListener('click', () => {
    openCrmEditor(crmSub === 'contacts' ? 'contact' : crmSub === 'notes' ? 'note' : 'interview', null);
  });

  window._renderCrmTab = renderCrmTab;
})();

// ═══════════════════════════════════════════════════════════
// ──  ДОСТУП К ПРИЛОЖЕНИЮ: кто входит в редактор EPRIS  ───────
// Входят через Sign in with Apple. Здесь главный администратор принимает
// заявки, приглашает по email и выбирает роль. Список живёт на VPS
// (/notebook/admin), тот же, что видит приложение: правка здесь действует
// в приложении сразу, открытые сессии человека при смене роли обрываются.
// ═══════════════════════════════════════════════════════════
(function () {
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const API = 'https://api.eprisjournal.com/notebook/admin';
  const ROLE_LABEL = { editor: 'Редактор', admin: 'Главный редактор' };
  const PROVIDER_LABEL = { apple: 'Apple', google: 'Google' };
  const ERRORS = {
    invalid_email: 'Это не похоже на email.',
    invalid_role: 'Неизвестная роль.',
    already_active: 'Этот человек уже в редакции.',
    account_disabled: 'Доступ этого человека отключён: включите его в списке ниже.',
    too_many_invites: 'Слишком много открытых приглашений. Отзовите ненужные.',
    account_not_found: 'Эта запись уже удалена. Обновите список.',
    invite_not_found: 'Это приглашение уже отозвано или истекло. Обновите список.',
    too_many_attempts: 'Слишком много неверных попыток. Подождите 15 минут.',
    unauthorized: 'Сервер не принял пароль администратора. Войдите заново как администратор.',
  };

  let state = { editors: [], invites: [], providers: {} };
  let bound = false;
  let loadSeq = 0;

  const when = (iso) => {
    const d = iso ? new Date(iso) : null;
    return d && !Number.isNaN(d.getTime())
      ? d.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
      : '';
  };

  async function api(method, path, body) {
    const pw = getAdminPassword();
    if (!pw) throw new Error('Нет пароля редакции: войдите заново и оставьте галочку «Запомнить».');
    const res = await fetch(API + path, {
      method,
      headers: { 'X-Admin-Password': pw, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(ERRORS[data.error] || data.error || ('Сервер вернул статус ' + res.status));
    return data;
  }

  function renderBadge() {
    const badge = document.getElementById('appAccessPendingBadge');
    if (!badge) return;
    const n = state.editors.filter((a) => a.status === 'pending').length;
    badge.hidden = n === 0;
    badge.textContent = n > 99 ? '99+' : String(n);
    badge.title = n ? `Заявок на доступ: ${n}` : '';
  }

  function providers(a) {
    return (a.providers && a.providers.length ? a.providers : [a.provider || 'apple'])
      .map((p) => PROVIDER_LABEL[p] || p).join(' · ');
  }

  function avatar(a) {
    return `<div class="team-admin-avatar team-admin-avatar-placeholder">${esc((a.displayName || a.email || '?').trim().charAt(0).toUpperCase())}</div>`;
  }

  function person(a, actions, extra) {
    const mail = a.email ? esc(a.email) : 'email скрыт';
    const line = [mail, providers(a), extra].filter(Boolean).join(' · ');
    return `
      <div class="card team-admin-card access-card" data-id="${esc(a.id)}">
        ${avatar(a)}
        <div class="team-admin-copy">
          <div class="team-admin-name">${esc(a.displayName || '(без имени)')}</div>
          <div class="team-admin-role">${line}</div>
          <div class="team-admin-actions">${actions}</div>
        </div>
      </div>`;
  }

  function roleSelect(a) {
    return `<select class="access-role" data-access="role" aria-label="Роль">
      ${Object.entries(ROLE_LABEL).map(([v, l]) => `<option value="${v}" ${a.role === v ? 'selected' : ''}>${l}</option>`).join('')}
    </select>`;
  }

  function render() {
    const wrap = document.getElementById('accessList');
    if (!wrap) return;
    const by = (status) => state.editors.filter((a) => a.status === status);
    const pending = by('pending');
    const active = by('active');
    const disabled = by('disabled');
    const section = (title, count, body, empty) => `
      <h3 class="access-h">${title}${count ? ` <span class="access-count">${count}</span>` : ''}</h3>
      ${body || `<p class="form-hint">${empty}</p>`}`;

    const pendingHtml = pending.map((a) => person(a, `
      <button class="btn btn-primary btn-sm" type="button" data-access="approve" data-role="editor">Принять редактором</button>
      <button class="btn btn-sm" type="button" data-access="approve" data-role="admin">Принять главным редактором</button>
      <button class="btn btn-sm btn-danger-text" type="button" data-access="reject">Отклонить</button>`,
    [a.createdAt ? 'заявка от ' + when(a.createdAt) : '', a.pushReady ? 'придёт уведомление' : 'без уведомления: ответ увидит при открытии приложения'].filter(Boolean).join(' · '))).join('');

    const activeHtml = active.map((a) => person(a, `
      ${roleSelect(a)}
      <button class="btn btn-sm" type="button" data-access="disable">Отключить</button>`,
    a.lastLoginAt ? 'вход ' + when(a.lastLoginAt) : 'ещё не входил')).join('');

    const disabledHtml = disabled.map((a) => person(a, `
      <button class="btn btn-sm" type="button" data-access="enable">Включить</button>
      <button class="btn btn-sm btn-danger-text" type="button" data-access="delete">Удалить</button>`,
    a.lastLoginAt ? 'вход ' + when(a.lastLoginAt) : '')).join('');

    const invitesHtml = state.invites.map((i) => `
      <div class="card team-admin-card access-card" data-invite="${esc(i.id)}">
        <div class="team-admin-avatar team-admin-avatar-placeholder">@</div>
        <div class="team-admin-copy">
          <div class="team-admin-name">${esc(i.email)}</div>
          <div class="team-admin-role">${ROLE_LABEL[i.role] || esc(i.role)} · приглашён ${esc(when(i.createdAt))}</div>
          <div class="team-admin-actions">
            <button class="btn btn-sm btn-danger-text" type="button" data-access="revoke">Отозвать</button>
          </div>
        </div>
      </div>`).join('');

    wrap.innerHTML =
      section('Заявки', pending.length, pendingHtml, 'Новых заявок нет. Человек появится здесь, когда запросит доступ к редакции в приложении.') +
      section('В редакции', active.length, activeHtml, 'Пока никого. Пригласите первого человека выше.') +
      section('Приглашения', state.invites.length, invitesHtml, 'Открытых приглашений нет.') +
      (disabled.length ? section('Отключены', disabled.length, disabledHtml, '') : '');

    const note = document.getElementById('accessNote');
    if (note) {
      note.textContent = 'Если человек скрыл email в Apple («Скрыть email»), приглашение его не узнает: он придёт заявкой, и её нужно принять вручную.';
    }
    renderBadge();
  }

  async function load({ quiet } = {}) {
    const wrap = document.getElementById('accessList');
    const seq = ++loadSeq;
    if (wrap && !quiet && !state.editors.length) wrap.innerHTML = '<p class="form-hint">Загрузка…</p>';
    try {
      const data = await api('GET', '/editors');
      if (seq !== loadSeq) return; // a newer load has already answered
      state = { editors: data.editors || [], invites: data.invites || [], providers: data.providers || {} };
      render();
    } catch (e) {
      if (quiet) return;
      if (wrap) wrap.innerHTML = `<p class="form-hint">Не удалось загрузить список: ${esc(e.message)}</p>`;
    }
  }

  async function act(card, work, doneText) {
    card.classList.add('is-busy');
    try {
      await work();
      if (doneText) showToast('success', doneText);
    } catch (e) {
      showToast('error', e.message);
    }
    await load({ quiet: true });
    render();
  }

  function onClick(event) {
    const btn = event.target.closest('[data-access]');
    if (!btn) return;
    const card = btn.closest('[data-id], [data-invite]');
    if (!card) return;
    const id = card.dataset.id;
    const account = state.editors.find((a) => a.id === id);
    const name = account ? (account.displayName || account.email || '') : '';
    const kind = btn.dataset.access;

    if (kind === 'approve') {
      const role = btn.dataset.role;
      act(card, () => api('PATCH', '/editors/' + encodeURIComponent(id), { status: 'active', role }),
        `${name}: принят, роль: ${ROLE_LABEL[role].toLowerCase()}. ` + (account && account.pushReady
          ? 'Телефон получит уведомление, редакция откроется сама.'
          : 'Уведомление отправить нельзя (оно выключено на телефоне): человек увидит доступ, когда откроет приложение.'));
    } else if (kind === 'reject') {
      showConfirmModal(`Отклонить заявку «${name}»?`, 'Человек увидит в приложении, что доступ отключён. Позже его можно включить.', 'Отклонить').then((ok) => {
        if (ok) act(card, () => api('PATCH', '/editors/' + encodeURIComponent(id), { status: 'disabled' }), 'Заявка отклонена.');
      });
    } else if (kind === 'disable') {
      showConfirmModal(`Отключить доступ «${name}»?`, 'Открытые сессии человека закроются сразу. Статьи и черновики остаются на месте.', 'Отключить').then((ok) => {
        if (ok) act(card, () => api('PATCH', '/editors/' + encodeURIComponent(id), { status: 'disabled' }), 'Доступ отключён.');
      });
    } else if (kind === 'enable') {
      act(card, () => api('PATCH', '/editors/' + encodeURIComponent(id), { status: 'active' }), 'Доступ включён.');
    } else if (kind === 'delete') {
      showConfirmModal(`Удалить «${name}»?`, 'Запись исчезнет из списка. Если человек войдёт снова, он станет новой заявкой.', 'Удалить').then((ok) => {
        if (ok) act(card, () => api('DELETE', '/editors/' + encodeURIComponent(id)), 'Запись удалена.');
      });
    } else if (kind === 'revoke') {
      act(card, () => api('DELETE', '/invites/' + encodeURIComponent(card.dataset.invite)), 'Приглашение отозвано.');
    }
  }

  function onChange(event) {
    const sel = event.target.closest('select[data-access="role"]');
    if (!sel) return;
    const card = sel.closest('[data-id]');
    const account = card && state.editors.find((a) => a.id === card.dataset.id);
    if (!account || sel.value === account.role) return;
    const name = account.displayName || account.email || '';
    const apply = () => act(card, () => api('PATCH', '/editors/' + encodeURIComponent(account.id), { role: sel.value }),
      `${name}: теперь ${ROLE_LABEL[sel.value].toLowerCase()}. Сессия в приложении закроется, нужен новый вход.`);
    if (sel.value === 'admin') {
      showConfirmModal(`Сделать «${name}» главным редактором?`, 'Главный редактор публикует и снимает материалы с публикации.', 'Сделать').then((ok) => {
        if (ok) apply(); else sel.value = account.role;
      });
    } else apply();
  }

  async function onInvite(event) {
    event.preventDefault();
    const email = document.getElementById('accessInviteEmail');
    const role = document.getElementById('accessInviteRole');
    const btn = document.getElementById('accessInviteBtn');
    btn.disabled = true;
    try {
      const data = await api('POST', '/invites', { email: email.value.trim(), role: role.value });
      email.value = '';
      showToast('success', data.activated
        ? `${data.activated.displayName}: заявка принята, роль: ${ROLE_LABEL[data.activated.role].toLowerCase()}.`
        : 'Приглашение создано. Пусть войдёт в приложении через Apple с этим email.');
      await load({ quiet: true });
      render();
    } catch (e) {
      showToast('error', e.message);
    } finally {
      btn.disabled = false;
    }
  }

  function bind() {
    if (bound) return;
    const list = document.getElementById('accessList');
    if (!list) return;
    bound = true;
    list.addEventListener('click', onClick);
    list.addEventListener('change', onChange);
    document.getElementById('accessInviteForm')?.addEventListener('submit', onInvite);
    document.getElementById('accessRefreshBtn')?.addEventListener('click', () => load());
  }

  // ── Authorizations: every sign-in through the apps, and the readers behind the passports ──
  let auth = { events: [], readers: [], totals: null, view: 'log' };
  const OUTCOME = {
    new: ['Новый вход', 'ok'], returning: ['Вход', ''], pending: ['Ждёт одобрения', 'wait'], disabled: ['Доступ отключён', 'bad'],
  };

  function renderAuth() {
    const sum = document.getElementById('authSummary');
    const body = document.getElementById('authBody');
    if (!sum || !body) return;
    const t = auth.totals;
    const pending = state.editors.filter((a) => a.status === 'pending').length;
    const active = state.editors.filter((a) => a.status === 'active').length;
    const pill = (n, label) => `<div class="auth-pill"><b>${n}</b><span>${label}</span></div>`;
    sum.innerHTML = [
      pill(active, 'редакторов'), pill(pending, 'ждут одобрения'),
      t ? pill(t.readers, 'читателей') : '', t ? pill(t.withPassport, 'с паспортом') : '', t ? pill(t.active7d, 'за неделю') : '',
    ].join('');
    document.querySelectorAll('[data-auth-view]').forEach((b) => b.classList.toggle('is-active', b.dataset.authView === auth.view));
    if (auth.view === 'readers') {
      body.innerHTML = auth.readers.length ? `<div class="auth-table">${auth.readers.map((r) => `
        <div class="auth-row">
          <div class="auth-who"><b>${esc(r.name || '(без имени)')}</b><span>${esc(r.email || 'email скрыт')}</span></div>
          <div class="auth-meta">${esc(r.level)}${r.percent ? ' −' + r.percent + '%' : ''} · штампов ${r.stamps} · прочитано ${r.read}${r.hasPassport ? ' · паспорт' : ''}</div>
          <div class="auth-when">${esc(when(r.lastSeenAt))}</div>
        </div>`).join('')}</div>` : '<p class="form-hint">Читателей пока нет.</p>';
      return;
    }
    body.innerHTML = auth.events.length ? `<div class="auth-table">${auth.events.map((e) => {
      const [label, tone] = OUTCOME[e.outcome] || [e.outcome, ''];
      return `
        <div class="auth-row">
          <div class="auth-who"><b>${esc(e.name || '(без имени)')}</b><span>${esc(e.email || 'email скрыт')}</span></div>
          <div class="auth-meta"><span class="auth-tag ${tone}">${esc(label)}</span> ${e.kind === 'editor' ? 'кабинет редактора' : 'паспорт читателя'} · iPhone · ${esc(PROVIDER_LABEL[e.provider] || e.provider)}</div>
          <div class="auth-when">${esc(when(e.at))}</div>
        </div>`;
    }).join('')}</div>` : '<p class="form-hint">Входов пока не было.</p>';
  }

  async function loadAuth() {
    try {
      const [log, rd] = await Promise.all([api('GET', '/auth-log'), api('GET', '/readers')]);
      auth = { ...auth, events: log.events || [], readers: rd.readers || [], totals: rd.totals || null };
    } catch (e) {
      const body = document.getElementById('authBody');
      if (body) body.innerHTML = `<p class="form-hint">Не удалось загрузить: ${esc(e.message)}</p>`;
      return;
    }
    renderAuth();
  }

  document.addEventListener('click', (event) => {
    const v = event.target.closest('[data-auth-view]');
    if (v) { auth.view = v.dataset.authView; renderAuth(); }
    if (event.target.closest('#authRefreshBtn')) loadAuth();
  });

  function renderAccessTab() { bind(); loadAuth(); return load(); }
  window._renderAppAccessTab = renderAccessTab;

  // The sidebar badge counts waiting requests, so a chief editor sees them
  // without opening the tab: once after sign-in, then whenever the page
  // comes back to the foreground.
  const refreshBadge = () => {
    if (getSessionRole() === 'admin' && getAdminPassword()) { bind(); load({ quiet: true }); }
  };
  setTimeout(refreshBadge, 4000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshBadge(); });
})();


// ═══════════════════════════════════════════════════════════
// ── AUTOSAVE DRAFT + UNSAVED-CHANGES GUARD ────────────────
// ═══════════════════════════════════════════════════════════

(function initAutosave() {
  const DRAFT_KEY = 'epris_admin_draft';
  const DRAFT_TS_KEY = 'epris_admin_draft_ts';
  const indicator = document.getElementById('autosaveIndicator');

  function setIndicator(state) {
    if (!indicator) return;
    indicator.dataset.state = state;
    indicator.title = {
      saving: 'Сохранение черновика…',
      saved: 'Черновик сохранён в браузер',
      error: 'Ошибка автосохранения',
      restore: 'Восстановлен черновик из браузера',
      clean: '',
    }[state] || '';
  }

  // Restore draft on load (before autoLoad overrides it)
  const savedDraft = localStorage.getItem(DRAFT_KEY);
  const savedTs = localStorage.getItem(DRAFT_TS_KEY);
  if (savedDraft && savedTs && editor) {
    const age = Date.now() - Number(savedTs);
    // Only restore if draft is newer than 7 days and editor is empty
    if (age < 7 * 24 * 3600 * 1000 && !editor.value.trim()) {
      const tsLabel = new Date(Number(savedTs)).toLocaleString('ru', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      const banner = document.createElement('div');
      banner.className = 'autosave-restore-banner';
      banner.innerHTML = `<span>📋 Найден несохранённый черновик от ${tsLabel}.</span>
        <button id="restoreDraftBtn" class="btn btn-sm" type="button">Восстановить</button>
        <button id="discardDraftBtn" class="btn btn-sm" type="button">Отклонить</button>`;
      // .sub-header doesn't exist in the current layout (leftover from an
      // older structure) — this silently no-op'd forever, so the draft
      // recovery prompt never actually appeared. .topbar is the real header.
      document.querySelector('.topbar')?.after(banner);
      document.getElementById('restoreDraftBtn')?.addEventListener('click', () => {
        if (editor) editor.value = savedDraft;
        updateEditorState();
        setIndicator('restore');
        setTimeout(() => setIndicator('saved'), 2000);
        banner.remove();
        showToast('success', 'Черновик восстановлен.');
      });
      document.getElementById('discardDraftBtn')?.addEventListener('click', () => {
        localStorage.removeItem(DRAFT_KEY);
        localStorage.removeItem(DRAFT_TS_KEY);
        banner.remove();
      });
    }
  }

  // Debounced autosave on editor input
  let autosaveTimer = null;
  let lastSaved = null;
  if (editor) {
    editor.addEventListener('input', () => {
      setIndicator('saving');
      clearTimeout(autosaveTimer);
      autosaveTimer = setTimeout(() => {
        try {
          const val = editor.value;
          if (!val.trim()) return;
          localStorage.setItem(DRAFT_KEY, val);
          localStorage.setItem(DRAFT_TS_KEY, String(Date.now()));
          lastSaved = Date.now();
          setIndicator('saved');
          setTimeout(() => { if (Date.now() - lastSaved > 4000) setIndicator('clean'); }, 4000);
        } catch {
          setIndicator('error');
        }
      }, 2000);
    });
  }

  // Clear draft after successful GitHub save
  const origSaveBtn = document.getElementById('saveBtn');
  if (origSaveBtn) {
    const origClick = origSaveBtn.onclick;
    origSaveBtn.addEventListener('click', () => {
      // clear draft after a moment (save is async — clear on next tick)
      setTimeout(() => {
        localStorage.removeItem(DRAFT_KEY);
        localStorage.removeItem(DRAFT_TS_KEY);
        setIndicator('clean');
      }, 3000);
    }, true);
  }

  // Unsaved-changes guard
  let _isDirty = false;
  if (editor) {
    editor.addEventListener('input', () => { _isDirty = true; });
  }
  // Reset dirty after successful save (hook into showToast success pattern)
  const _origUpdateEditorState = window.updateEditorState;
  window.addEventListener('epris:saved', () => { _isDirty = false; });

  window.addEventListener('beforeunload', (e) => {
    if (_isDirty) {
      e.preventDefault();
      e.returnValue = 'Есть несохранённые изменения. Покинуть страницу?';
      return e.returnValue;
    }
  });
})();


// ═══════════════════════════════════════════════════════════
// ── LIVE ARTICLE PREVIEW (split-pane, streaming refresh) ──
// ═══════════════════════════════════════════════════════════

(function initLivePreview() {
  const toggleBtn = document.getElementById('togglePreviewBtn');
  const split     = document.getElementById('editorSplit');
  const pane      = document.getElementById('previewPane');
  const closeBtn  = document.getElementById('closePreviewBtn');
  const deviceBtn = document.getElementById('previewDeviceToggle');
  const languageSelect = document.getElementById('previewLanguageSelect');
  const viewportSelect = document.getElementById('previewViewportSelect');
  const wrap      = document.getElementById('previewDeviceWrap');
  const previewEl = document.getElementById('articleLivePreview');
  const liveDot   = document.getElementById('previewLiveDot');

  if (!toggleBtn || !split || !pane || !previewEl) return;

  let _previewOpen = false;
  let _viewportMode = viewportSelect?.value || 'desktop';
  let _previewLanguage = languageSelect?.value || 'current';
  let _refreshTimer = null;
  let _lastHash = '';

  // ── toggle open/close ──────────────────────────────────
  function openPreview() {
    _previewOpen = true;
    pane.removeAttribute('hidden');
    split.classList.add('preview-open');
    toggleBtn.classList.add('active');
    schedulePreviewRefresh(0);
  }
  function closePreview() {
    _previewOpen = false;
    pane.setAttribute('hidden', '');
    split.classList.remove('preview-open');
    toggleBtn.classList.remove('active');
  }
  toggleBtn.addEventListener('click', () => _previewOpen ? closePreview() : openPreview());
  closeBtn.addEventListener('click', closePreview);
  document.addEventListener('keydown', (e) => { if (e.altKey && e.key === 'p') { e.preventDefault(); _previewOpen ? closePreview() : openPreview(); } });

  // ── device + language controls ─────────────────────────
  function applyViewport(mode) {
    _viewportMode = ['desktop', 'tablet', 'mobile'].includes(mode) ? mode : 'desktop';
    wrap.classList.toggle('tablet', _viewportMode === 'tablet');
    wrap.classList.toggle('mobile', _viewportMode === 'mobile');
    if (viewportSelect) viewportSelect.value = _viewportMode;
    if (deviceBtn) {
      deviceBtn.textContent = _viewportMode === 'mobile' ? '🖥️' : (_viewportMode === 'tablet' ? '▣' : '📱');
      deviceBtn.title = _viewportMode === 'mobile' ? 'Переключить на десктоп' : 'Переключить на мобильный';
    }
  }
  deviceBtn?.addEventListener('click', () => {
    const next = { desktop: 'mobile', mobile: 'tablet', tablet: 'desktop' }[_viewportMode] || 'desktop';
    applyViewport(next);
  });
  viewportSelect?.addEventListener('change', () => { applyViewport(viewportSelect.value); schedulePreviewRefresh(0); });
  languageSelect?.addEventListener('change', () => { _previewLanguage = languageSelect.value || 'current'; _lastHash = ''; schedulePreviewRefresh(0); });
  applyViewport(_viewportMode);

  // ── schedule debounced refresh ─────────────────────────
  function schedulePreviewRefresh(delay = 220) {
    if (!_previewOpen) return;
    if (liveDot) liveDot.classList.add('refreshing');
    clearTimeout(_refreshTimer);
    _refreshTimer = setTimeout(doRefresh, delay);
  }
  window._schedulePreviewRefresh = schedulePreviewRefresh;

  // ── collect article from form ──────────────────────────
  function snapshotArticle() {
    const v = (id) => (document.getElementById(id)?.value || '').trim();
    const tags = v('vf-tags').split(',').map(t => t.trim()).filter(Boolean);
    const blocks = captureBlocksFromEditor();
    return {
      id: Number(v('vf-id')) || 0,
      title: v('vf-title'),
      author: v('vf-author'),
      role: v('vf-role'),
      date: v('vf-date'),
      category: v('vf-category'),
      subcategory: v('vf-subcategory'),
      excerpt: v('vf-excerpt'),
      tags,
      imageUrl: v('vf-imageUrl'),
      imageSeed: v('vf-imageSeed'),
      content: blocks,
    };
  }

  function articleFromData(data, section, lang, id) {
    if (!data || section !== 'articles') return null;
    const entries = getSectionArray(data, section, lang, false);
    const entry = entries.find(item => Number(item.id) === Number(id));
    if (!entry) return null;
    return {
      id: Number(entry.id) || 0,
      title: entry.title || '',
      author: entry.author || '',
      role: entry.role || '',
      date: entry.date || '',
      category: entry.category || '',
      subcategory: entry.subcategory || '',
      excerpt: entry.excerpt || '',
      tags: Array.isArray(entry.tags) ? entry.tags : [],
      imageUrl: entry.imageUrl || '',
      imageSeed: entry.imageSeed || '',
      content: Array.isArray(entry.content) ? entry.content : []
    };
  }

  function previewLanguageOptions() {
    const data = parseEditorJsonSafe();
    const langs = data ? getLanguageOptions(data) : [DEFAULT_LANGUAGE];
    if (!languageSelect) return langs;
    const current = languageSelect.value || _previewLanguage || 'current';
    languageSelect.innerHTML = `<option value="current">Текущий (${escapeHtml(document.getElementById('visualLang')?.value || DEFAULT_LANGUAGE)})</option><option value="all">Все языки</option>${langs.map(lang => `<option value="${escapeHtml(lang)}">${escapeHtml(lang)}</option>`).join('')}`;
    languageSelect.value = ['current', 'all', ...langs].includes(current) ? current : 'current';
    _previewLanguage = languageSelect.value;
    return langs;
  }

  function captureBlocksFromEditor() {
    try {
      // collectBlockEditorContent is defined in the main app.js scope
      return typeof collectBlockEditorContent === 'function'
        ? collectBlockEditorContent()
        : [];
    } catch { return []; }
  }

  // ── main render ────────────────────────────────────────
  function doRefresh() {
    if (!_previewOpen || !previewEl) return;

    const section = document.getElementById('visualSection')?.value;
    if (section && section !== 'articles') {
      previewEl.innerHTML = renderNonArticlePreview(section);
      if (liveDot) liveDot.classList.remove('refreshing');
      return;
    }

    const langs = previewLanguageOptions();
    const data = parseEditorJsonSafe();
    const selectedId = Number(document.getElementById('visualEntry')?.value || 0);
    const selectedLang = document.getElementById('visualLang')?.value || DEFAULT_LANGUAGE;
    const article = _previewLanguage === 'current'
      ? snapshotArticle()
      : articleFromData(data, section, _previewLanguage, selectedId);
    const previewArticles = _previewLanguage === 'all'
      ? langs.map(lang => lang === selectedLang ? snapshotArticle() : articleFromData(data, section, lang, selectedId)).filter(Boolean)
      : [article].filter(Boolean);
    const hash = JSON.stringify({ previewArticles, _viewportMode, _previewLanguage });
    // Always render on first open or when content changed
    if (hash === _lastHash) { if (liveDot) liveDot.classList.remove('refreshing'); return; }
    _lastHash = hash;

    // Fade out → update → fade in (no RAF to avoid context issues)
    previewEl.style.opacity = '0.35';
    previewEl.style.transition = 'opacity .1s ease';
    const html = previewArticles.length > 1
      ? `<div class="preview-all-grid">${previewArticles.map((item, index) => `<section class="preview-language-card"><header><strong>${escapeHtml(langs[index] || DEFAULT_LANGUAGE)}</strong><span class="entry-history-badge">${escapeHtml(publicationStateLabel(getPublicationState(data, section, item)))}</span></header>${renderArticleHTML(item)}</section>`).join('')}</div>`
      : renderArticleHTML(article);
    setTimeout(() => {
      previewEl.innerHTML = html;
      previewEl.style.opacity = '1';
      if (liveDot) liveDot.classList.remove('refreshing');
    }, 80);
  }

  // Reset hash when entry changes so preview always refreshes
  function resetPreviewHash() { _lastHash = ''; }
  window._resetPreviewHash = resetPreviewHash;
  ['visualSection', 'visualEntry', 'visualLang'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', resetPreviewHash);
  });

  // ── article HTML renderer ──────────────────────────────
  function renderArticleHTML(a) {
    if (!a.title && !a.imageUrl && (!a.content || !a.content.length)) {
      return `<div class="alp-empty"><div class="alp-empty-icon">✦</div><div class="alp-empty-text">Выберите статью для предпросмотра</div></div>`;
    }

    let html = '<article>';

    // Hero image
    const heroSrc = resolveImgSrc(a.imageUrl, a.imageSeed, 800, 600);
    html += '<div class="alp-hero">';
    if (heroSrc) {
      html += `<img src="${escapeHtml(heroSrc)}" alt="" referrerpolicy="no-referrer" loading="eager" />`;
    } else {
      html += `<div class="alp-hero-placeholder">Нет обложки</div>`;
    }
    html += '</div>';

    // Meta
    const parts = [];
    if (a.date)   parts.push(`<span>${escapeHtml(a.date)}</span>`);
    if (a.author) parts.push(`<span>${escapeHtml(a.author)}</span>`);
    if (a.role)   parts.push(`<span class="alp-meta-role">${escapeHtml(a.role)}</span>`);
    if (parts.length) {
      html += `<div class="alp-meta">${parts.join('<span class="alp-meta-dot"></span>')}</div>`;
    }

    // Title
    if (a.title) {
      html += `<h1 class="alp-title">${escapeHtml(a.title)}</h1>`;
    }

    // Tags
    if (a.tags && a.tags.length) {
      html += `<div class="alp-tags">${a.tags.map(t => `<span class="alp-tag">${escapeHtml(t)}</span>`).join('')}</div>`;
    }

    // Content blocks
    html += '<div class="alp-body">';
    if (a.content && a.content.length) {
      a.content.forEach((block, idx) => {
        // Skip first block if it duplicates the hero
        if (idx === 0 && block.type === 'image' && typeof block.content === 'string' && a.imageUrl && block.content.trim() === a.imageUrl.trim()) return;
        html += renderBlockHTML(block);
      });
    } else {
      html += `<p class="alp-p" style="opacity:.4;font-style:italic">Добавьте блоки контента…</p>`;
    }
    html += '</div>';

    html += '</article>';
    return html;
  }

  function renderBlockHTML(block) {
    const t = block.type || 'text';
    const c = block.content || '';

    if (t === 'text') {
      if (typeof c !== 'string' || !c.trim()) return '';
      return `<p class="alp-p">${inlineMarkdown(escapeHtml(c))}</p>`;
    }
    if (t === 'quote') {
      if (typeof c !== 'string' || !c.trim()) return '';
      return `<blockquote class="alp-quote">${escapeHtml(c)}</blockquote>`;
    }
    if (t === 'note') {
      if (typeof c !== 'string' || !c.trim()) return '';
      return `<div class="alp-note">${escapeHtml(c)}</div>`;
    }
    if (t === 'image') {
      if (typeof c !== 'string' || !c.trim()) return '';
      const src = resolveImgSrc(c, '', 800, 500);
      if (!src) return '';
      return `<figure class="alp-figure"><img src="${escapeHtml(src)}" alt="${escapeHtml(block.caption || '')}" loading="lazy" referrerpolicy="no-referrer" />${block.caption ? `<figcaption class="alp-figcaption">${escapeHtml(block.caption)}</figcaption>` : ''}</figure>`;
    }
    if (t === 'gallery') {
      const items = Array.isArray(c) ? c.filter(Boolean) : [];
      if (!items.length) return '';
      const imgs = items.map(item => {
        const src = resolveImgSrc(item, '', 400, 400);
        return src ? `<img src="${escapeHtml(src)}" alt="" loading="lazy" referrerpolicy="no-referrer" />` : '';
      }).filter(Boolean).join('');
      return imgs ? `<div class="alp-gallery">${imgs}</div>` : '';
    }
    if (t === 'checklist') {
      const items = (c && c.items) ? c.items : [];
      if (!items.length) return '';
      const rows = items.map(item => `<div class="alp-checklist-item"><div class="alp-check-icon"></div><span>${escapeHtml(item)}</span></div>`).join('');
      return `<div class="alp-checklist">${block.caption ? `<div class="alp-checklist-title">${escapeHtml(block.caption)}</div>` : ''}${rows}</div>`;
    }
    if (t === 'link') {
      if (!block.url && !c) return '';
      return `<a href="${escapeHtml(block.url || '#')}" class="alp-link" target="_blank" rel="noopener">↗ ${escapeHtml(typeof c === 'string' ? c : block.url || '')}</a>`;
    }
    if (t === 'audio') {
      if (typeof c !== 'string' || !c.trim()) return '';
      return `<div class="alp-audio"><span class="alp-audio-icon">♪</span><span class="alp-audio-caption">${escapeHtml(block.caption || c)}</span></div>`;
    }
    if (t === 'video') {
      if (typeof c !== 'string' || !c.trim()) return '';
      const ytMatch = c.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
      if (ytMatch) return `<div class="alp-video-wrap"><iframe src="https://www.youtube.com/embed/${ytMatch[1]}" allowfullscreen></iframe></div>`;
      /* Загруженный файл в предпросмотре играет, а не изображается строкой со
         значком: иначе проверить материал перед публикацией нечем. */
      if (/[.](?:mp4|webm|ogv|ogg)(?:$|[?#])/i.test(c)) {
        return `<div class="alp-video-wrap">${videoPreviewHtml(c, block.videoWebm, block.poster, 'width:100%;display:block')}</div>`;
      }
      return `<div class="alp-audio"><span class="alp-audio-icon">▶</span><span class="alp-audio-caption">${escapeHtml(block.caption || c)}</span></div>`;
    }
    if (t === 'poll') {
      const q = (c && c.question) ? c.question : '';
      const opts = (c && c.options) ? c.options : [];
      if (!q && !opts.length) return '';
      return `<div class="alp-poll"><div class="alp-poll-question">${escapeHtml(q)}</div>${opts.map(o => `<div class="alp-poll-option"><div class="alp-poll-dot"></div><span>${escapeHtml(o.label || '')}</span></div>`).join('')}</div>`;
    }
    if (t === 'map') {
      const place = typeof c === 'string' ? c : '';
      return `<div class="alp-map">📍 ${escapeHtml(place || 'Карта')}</div>`;
    }
    return '';
  }

  // Minimal inline markdown: **bold**, *italic*, ~~strike~~, [text](url)
  function inlineMarkdown(html) {
    return html
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/~~(.+?)~~/g, '<s>$1</s>')
      .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }

  function resolveImgSrc(url, seed, w, h) {
    if (url && url.trim()) return url.trim();
    if (seed && seed.trim()) {
      // Check if it's already a URL
      if (seed.startsWith('http')) return seed.trim();
      return `https://source.unsplash.com/${w}x${h}/?${encodeURIComponent(seed)}`;
    }
    return '';
  }

  function previewEntryFromForm(data, section, lang, selectedId) {
    if (!data) return null;
    const entries = getSectionArray(data, section, lang, false);
    const stored = entries.find((item) => Number(item.id) === Number(selectedId));
    if (!stored) return null;
    const value = (id, fallback = '') => {
      const element = document.getElementById(id);
      return element ? String(element.value || '').trim() : fallback;
    };
    const entry = { ...stored };
    if (section === 'items') {
      Object.assign(entry, {
        title: value('vf-title', stored.title || ''),
        subtitle: value('vf-subtitle', stored.subtitle || ''),
        description: value('vf-description', stored.description || ''),
        homeTitle: value('vf-homeTitle', stored.homeTitle || ''),
        homeSubtitle: value('vf-homeSubtitle', stored.homeSubtitle || ''),
        homeDescription: value('vf-homeDescription', stored.homeDescription || ''),
        homeCategory: value('vf-homeCategory', stored.homeCategory || ''),
        homeCredit: value('vf-homeCredit', stored.homeCredit || ''),
        imageUrl: value('vf-imageUrl', stored.imageUrl || ''),
        imageSeed: value('vf-imageSeed', stored.imageSeed || ''),
      });
      return entry;
    }
    if (section === 'reviews') {
      Object.assign(entry, {
        title: value('vf-title', stored.title || ''),
        subject: value('vf-subject', stored.subject || ''),
        verdict: value('vf-verdict', stored.verdict || ''),
        meta: value('vf-meta', stored.meta || ''),
        author: value('vf-author', stored.author || ''),
        date: value('vf-date', stored.date || ''),
        category: value('vf-category', stored.category || ''),
        imageUrl: value('vf-imageUrl', stored.imageUrl || ''),
        pros: value('vf-pros', Array.isArray(stored.pros) ? stored.pros.join('\n') : '').split('\n').map((item) => item.trim()).filter(Boolean),
        cons: value('vf-cons', Array.isArray(stored.cons) ? stored.cons.join('\n') : '').split('\n').map((item) => item.trim()).filter(Boolean),
      });
      return entry;
    }
    if (section === 'libraryItems') {
      Object.assign(entry, {
        title: value('vf-title', stored.title || ''),
        type: value('vf-type', stored.type || ''),
        url: value('vf-url', stored.url || ''),
        size: value('vf-size', stored.size || ''),
        year: value('vf-year', stored.year || ''),
      });
    }
    return entry;
  }

  function previewEntryFromData(data, section, lang, selectedId) {
    if (!data) return null;
    const entries = getSectionArray(data, section, lang, false);
    return entries.find((item) => Number(item.id) === Number(selectedId)) || null;
  }

  function renderCollectionHero(source, label) {
    return `<div class="alp-hero">${source
      ? `<img src="${escapeHtml(source)}" alt="${escapeHtml(label || '')}" loading="eager" referrerpolicy="no-referrer" />`
      : '<div class="alp-hero-placeholder">Нет обложки</div>'}</div>`;
  }

  function renderNonArticlePreview(section) {
    const labels = { reviews: 'Обзоры', items: 'Галерея', libraryItems: 'Библиотека' };
    const data = parseEditorJsonSafe();
    const lang = document.getElementById('visualLang')?.value || DEFAULT_LANGUAGE;
    const selectedId = Number(document.getElementById('visualEntry')?.value || 0);
    const entry = previewEntryFromForm(data, section, lang, selectedId) || previewEntryFromData(data, section, lang, selectedId);
    if (!entry) {
      return `<div class="alp-empty"><div class="alp-empty-icon">✦</div><div class="alp-empty-text">Выберите запись для предпросмотра</div><div class="alp-empty-hint">Сначала выберите ${escapeHtml(labels[section] || 'запись')} и нажмите «Применить».</div></div>`;
    }

    if (section === 'items') {
      const image = resolveImgSrc(entry.imageUrl, entry.imageSeed, 900, 1100);
      const title = entry.homeTitle || entry.title || 'Без названия';
      const description = entry.homeDescription || entry.description || entry.homeSubtitle || entry.subtitle || '';
      return `<article class="alp-collection alp-gallery-preview">${renderCollectionHero(image, title)}
        <div class="alp-meta"><span>${escapeHtml(entry.homeCategory || entry.subtitle || 'Gallery')}</span><span class="alp-meta-dot"></span><span>FIG. ${escapeHtml(entry.fig || entry.id)}</span></div>
        <h1 class="alp-title">${escapeHtml(title)}</h1>
        ${entry.homeSubtitle || entry.subtitle ? `<p class="alp-subtitle">${escapeHtml(entry.homeSubtitle || entry.subtitle)}</p>` : ''}
        ${description ? `<p class="alp-p alp-description">${escapeHtml(description)}</p>` : '<p class="alp-p alp-muted">Добавьте краткое описание работы…</p>'}
        ${entry.homeCredit ? `<p class="alp-credit">${escapeHtml(entry.homeCredit)}</p>` : ''}
      </article>`;
    }

    if (section === 'reviews') {
      const image = resolveImgSrc(entry.imageUrl, '', 900, 620);
      const blocks = Array.isArray(entry.content)
        ? entry.content.map((block) => renderBlockHTML(block)).join('')
        : (entry.content ? `<p class="alp-p">${escapeHtml(entry.content)}</p>` : '<p class="alp-p alp-muted">Добавьте текст обзора…</p>');
      const pros = Array.isArray(entry.pros) ? entry.pros : [];
      const cons = Array.isArray(entry.cons) ? entry.cons : [];
      return `<article class="alp-collection alp-review-preview">${renderCollectionHero(image, entry.title)}
        <div class="alp-meta"><span>${escapeHtml(entry.category || 'Review')}</span>${entry.rating ? `<span class="alp-meta-dot"></span><span>★ ${escapeHtml(entry.rating)}</span>` : ''}${entry.date ? `<span class="alp-meta-dot"></span><span>${escapeHtml(entry.date)}</span>` : ''}</div>
        <h1 class="alp-title">${escapeHtml(entry.title || 'Без названия')}</h1>
        ${entry.subject ? `<p class="alp-subtitle">${escapeHtml(entry.subject)}</p>` : ''}
        ${entry.verdict ? `<blockquote class="alp-review-verdict">${escapeHtml(entry.verdict)}</blockquote>` : ''}
        <div class="alp-body">${blocks}</div>
        ${(pros.length || cons.length) ? `<div class="alp-proscons">${pros.length ? `<section><strong>Плюсы</strong>${pros.map((item) => `<span>+ ${escapeHtml(item)}</span>`).join('')}</section>` : ''}${cons.length ? `<section><strong>Минусы</strong>${cons.map((item) => `<span>− ${escapeHtml(item)}</span>`).join('')}</section>` : ''}</div>` : ''}
      </article>`;
    }

    const title = entry.title || 'Без названия';
    return `<article class="alp-collection alp-library-preview">
      <div class="alp-library-icon">PDF</div>
      <div class="alp-meta"><span>${escapeHtml(entry.type || 'Файл')}</span>${entry.year ? `<span class="alp-meta-dot"></span><span>${escapeHtml(entry.year)}</span>` : ''}${entry.size ? `<span class="alp-meta-dot"></span><span>${escapeHtml(entry.size)}</span>` : ''}</div>
      <h1 class="alp-title">${escapeHtml(title)}</h1>
      <p class="alp-p alp-description">Проверьте название, тип, размер и ссылку на файл перед публикацией.</p>
      ${entry.url ? `<a class="alp-link" href="${escapeHtml(entry.url)}" target="_blank" rel="noopener">↗ Открыть файл</a>` : '<p class="alp-muted">URL файла пока не заполнен.</p>'}
    </article>`;
  }

  // ── hook into DOM changes ──────────────────────────────
  // Observe visualForm for input events (covers all fields + block editor)
  const formObserver = new MutationObserver(() => {
    schedulePreviewRefresh(100);
    bindPreviewInputs();
  });
  const formEl = document.getElementById('visualForm');
  if (formEl) formObserver.observe(formEl, { childList: true, subtree: false });

  function bindPreviewInputs() {
    const formEl = document.getElementById('visualForm');
    if (!formEl) return;
    formEl.querySelectorAll('input, textarea, select').forEach(el => {
      if (!el._previewBound) {
        el._previewBound = true;
        el.addEventListener('input', () => schedulePreviewRefresh());
        el.addEventListener('change', () => schedulePreviewRefresh());
      }
    });
    // Also observe block editor for new blocks being added
    const blockEl = document.getElementById('vf-block-editor');
    if (blockEl && !blockEl._previewObserver) {
      const obs = new MutationObserver(() => schedulePreviewRefresh(80));
      obs.observe(blockEl, { childList: true, subtree: true });
      blockEl._previewObserver = obs;
    }
  }

  // Re-bind after renderVisualForm runs (it replaces innerHTML)
  const origRenderVisualForm = window.renderVisualForm;
  if (typeof renderVisualForm === 'function') {
    // Patch via prototype isn't possible for module functions, use MutationObserver approach above
  }
  // Also trigger on section/entry/lang change
  ['visualSection', 'visualEntry', 'visualLang'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', () => schedulePreviewRefresh(150));
  });

  // Patch applyEntryBtn to also refresh after apply
  const applyBtn = document.getElementById('applyEntryBtn');
  if (applyBtn) {
    applyBtn.addEventListener('click', () => schedulePreviewRefresh(300), true);
  }

  // ── keyboard shortcut Alt+P ────────────────────────────
  // (handled above in the toggle listener)

})();




// ===== GLOBAL TEXTAREA AUTO-EXPAND =====
document.addEventListener('input', (e) => {
  if (e.target.tagName === 'TEXTAREA' && e.target.id !== 'editor') {
    autoExpandTextarea(e.target);
  }
});
const globalTextareaObserver = new MutationObserver((mutations) => {
  let hasAdded = false;
  for (const m of mutations) {
    if (m.addedNodes.length) { hasAdded = true; break; }
  }
  if (hasAdded) {
    document.querySelectorAll('textarea:not(#editor)').forEach(ta => {
      if (!ta.dataset.expandedOnce) {
        autoExpandTextarea(ta);
        ta.dataset.expandedOnce = 'true';
      }
    });
  }
});
globalTextareaObserver.observe(document.body, { childList: true, subtree: true });

// ===== GLOBAL AUDIO PLAYER & WYSIWYG =====
(function initMaximumUpgrades() {
  const player = document.getElementById('globalAudioPlayer');
  const audio = document.getElementById('globalAudioEl');
  const cover = document.getElementById('playerCoverImg');
  const fallback = document.getElementById('playerFallbackIcon');
  const titleEl = document.getElementById('playerTitle');
  const subtitleEl = document.getElementById('playerSubtitle');
  const playBtn = document.getElementById('playerPlayBtn');
  const closeBtn = document.getElementById('playerCloseBtn');
  const progressWrap = document.getElementById('playerProgressWrap');
  const progress = document.getElementById('playerProgress');
  const timeEl = document.getElementById('playerTime');

  if (!player || !audio) return;

  function formatTime(s) {
    if (isNaN(s)) return '0:00';
    const min = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return min + ':' + (sec < 10 ? '0' : '') + sec;
  }

  window._globalPlay = function(title, subtitle, coverUrl, audioUrl) {
    player.classList.add('active');
    titleEl.textContent = title || 'Без назви';
    subtitleEl.textContent = subtitle || '';
    if (coverUrl) {
      cover.src = coverUrl;
      cover.style.display = 'block';
      fallback.style.display = 'none';
    } else {
      cover.style.display = 'none';
      fallback.style.display = 'block';
    }
    audio.src = audioUrl;
    audio.play().catch(e => console.error('Audio play error:', e));
  };

  playBtn.addEventListener('click', () => {
    if (audio.paused) audio.play();
    else audio.pause();
  });

  closeBtn.addEventListener('click', () => {
    audio.pause();
    player.classList.remove('active');
  });

  audio.addEventListener('play', () => playBtn.textContent = '⏸');
  audio.addEventListener('pause', () => playBtn.textContent = '▶');
  audio.addEventListener('timeupdate', () => {
    const p = (audio.currentTime / audio.duration) * 100 || 0;
    progress.style.width = p + '%';
    timeEl.textContent = formatTime(audio.currentTime) + ' / ' + formatTime(audio.duration);
  });
  progressWrap.addEventListener('click', (e) => {
    const rect = progressWrap.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    audio.currentTime = pos * audio.duration;
  });

  // WYSIWYG
  const toolbar = document.getElementById('wysiwygToolbar');
  if (toolbar) {
    let currentTa = null;
    document.addEventListener('selectionchange', () => {
      const active = document.activeElement;
      if (active && active.tagName === 'TEXTAREA' && active.closest('.block-card-body')) {
        const text = active.value.substring(active.selectionStart, active.selectionEnd);
        if (text.trim().length > 0) {
          const rect = active.getBoundingClientRect();
          // rough estimation of cursor position
          toolbar.style.display = 'flex';
          toolbar.style.top = (rect.top - 10) + 'px';
          toolbar.style.left = (rect.left + rect.width/2) + 'px';
          currentTa = active;
        } else {
          toolbar.style.display = 'none';
        }
      } else {
        toolbar.style.display = 'none';
      }
    });

    toolbar.addEventListener('mousedown', (e) => {
      e.preventDefault(); // keep focus
      const btn = e.target.closest('button');
      if (!btn || !currentTa) return;
      const cmd = btn.dataset.cmd;
      const start = currentTa.selectionStart;
      const end = currentTa.selectionEnd;
      const text = currentTa.value.substring(start, end);
      let newText = text;

      if (cmd === 'bold') newText = `**${text}**`;
      else if (cmd === 'italic') newText = `*${text}*`;
      else if (cmd === 'link') {
        const url = prompt('URL:');
        if (url) newText = `[${text}](${url})`;
      } else if (cmd === 'h2') newText = `\n## ${text}\n`;
      else if (cmd === 'h3') newText = `\n### ${text}\n`;

      currentTa.setRangeText(newText, start, end, 'select');
      currentTa.dispatchEvent(new Event('input', { bubbles: true }));
      toolbar.style.display = 'none';
    });
  }

  // THEME TOGGLE
  const themeBtn = document.getElementById('themeToggleBtn');
  if (themeBtn) {
    const themeLabel = themeBtn.querySelector('.sidebar-btn-label');
    const themeIcon = themeBtn.querySelector('.sidebar-theme-icon');
    const setThemeButton = (isDark) => {
      if (themeLabel) themeLabel.textContent = isDark ? 'Светлая тема' : 'Темная тема';
      if (themeIcon) themeIcon.innerHTML = isDark
        ? '<path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.64 5.64l1.42 1.42M16.94 16.94l1.42 1.42M5.64 18.36l1.42-1.42M16.94 7.06l1.42-1.42"></path><circle cx="12" cy="12" r="3.5"></circle>'
        : '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5Z"></path>';
    };
    const isDark = localStorage.getItem('epris_theme') === 'dark';
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
      setThemeButton(true);
    } else {
      setThemeButton(false);
    }
    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      if (current === 'dark') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('epris_theme', 'light');
        setThemeButton(false);
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('epris_theme', 'dark');
        setThemeButton(true);
      }
    });
  }

  // CMD+K SEARCH
  const cmdkModal = document.getElementById('cmdkModal');
  const cmdkInput = document.getElementById('cmdkInput');
  const cmdkResults = document.getElementById('cmdkResults');
  if (cmdkModal && cmdkInput && cmdkResults) {
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        cmdkModal.style.display = 'flex';
        cmdkInput.value = '';
        cmdkResults.innerHTML = '<div class="cmdk-empty">Введіть текст для пошуку</div>';
        setTimeout(() => cmdkInput.focus(), 50);
      }
      if (e.key === 'Escape' && cmdkModal.style.display === 'flex') {
        cmdkModal.style.display = 'none';
      }
    });

    cmdkModal.addEventListener('click', (e) => {
      if (e.target === cmdkModal) cmdkModal.style.display = 'none';
    });

    cmdkInput.addEventListener('input', () => {
      const q = cmdkInput.value.toLowerCase().trim();
      if (!q) {
        cmdkResults.innerHTML = '<div class="cmdk-empty">Введіть текст для пошуку</div>';
        return;
      }

      let resHtml = '';
      let siteData = {};
      try { siteData = JSON.parse(document.getElementById('editor').value || '{}'); } catch(e) {}

      // Search Articles
      if (Array.isArray(siteData.articles)) {
        siteData.articles.forEach(a => {
          if ((a.title || '').toLowerCase().includes(q) || (a.id || '').toLowerCase().includes(q)) {
            resHtml += `<div class="cmdk-item" onclick="document.getElementById('cmdkModal').style.display='none'; window.location.hash='visual'; setTimeout(()=>{ document.getElementById('visualSection').value='articles'; document.getElementById('visualSection').dispatchEvent(new Event('change')); setTimeout(()=>{ document.getElementById('visualEntry').value='${escapeHtml(a.id)}'; document.getElementById('visualEntry').dispatchEvent(new Event('change')); }, 50); }, 50);">
              <div class="cmdk-item-title">${escapeHtml(a.title || a.id)}</div>
              <div class="cmdk-item-type">Стаття</div>
            </div>`;
          }
        });
      }

      // Search Issues (magazines)
      if (typeof window._issues !== 'undefined') {
        window._issues.forEach(iss => {
          if ((iss.title || '').toLowerCase().includes(q)) {
            resHtml += `<div class="cmdk-item" onclick="window.location.hash='issues'; window._issueEdit(${iss.id}); document.getElementById('cmdkModal').style.display='none';">
              <div class="cmdk-item-title">${escapeHtml(iss.title)}</div>
              <div class="cmdk-item-type">Випуск (Журнал)</div>
            </div>`;
          }
        });
      }

      // Search Podcasts
      if (typeof window._podcasts !== 'undefined') {
        window._podcasts.forEach(p => {
          if ((p.title || '').toLowerCase().includes(q)) {
            resHtml += `<div class="cmdk-item" onclick="window.location.hash='podcasts'; window._podcastEdit(${p.id}); document.getElementById('cmdkModal').style.display='none';">
              <div class="cmdk-item-title">${escapeHtml(p.title)}</div>
              <div class="cmdk-item-type">Подкаст</div>
            </div>`;
          }
        });
      }

      if (!resHtml) {
        resHtml = '<div class="cmdk-empty">Нічого не знайдено</div>';
      }
      cmdkResults.innerHTML = resHtml;
    });
  }

  // DRAG & DROP IMAGE UPLOAD FOR TEXTAREAS
  document.addEventListener('dragover', (e) => {
    if (e.target.tagName === 'TEXTAREA') {
      e.preventDefault();
      e.target.style.border = '2px dashed var(--accent)';
    }
  });
  document.addEventListener('dragleave', (e) => {
    if (e.target.tagName === 'TEXTAREA') {
      e.target.style.border = '';
    }
  });
  document.addEventListener('drop', async (e) => {
    if (e.target.tagName === 'TEXTAREA') {
      e.preventDefault();
      e.target.style.border = '';
      const file = e.dataTransfer.files[0];
      if (!file || !String(file.type || '').startsWith('image/')) return;

      const ta = e.target;
      const start = ta.selectionStart;
      const placeholder = `![Завантаження ${file.name}...]()`;
      ta.setRangeText(placeholder, start, start, 'end');
      ta.dispatchEvent(new Event('input', { bubbles: true }));

      try {
        const finalUrl = await uploadImageToVPS(file);

        const currentVal = ta.value;
        ta.value = currentVal.replace(placeholder, `![](${finalUrl})`);
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      } catch (err) {
        console.error('DND Upload error:', err);
        const currentVal = ta.value;
        ta.value = currentVal.replace(placeholder, `*[Помилка завантаження: ${err.message}]*`);
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
  });

})();

// ===== GLOBAL BLOCK IMAGE/GALLERY UPLOAD HELPERS =====
window.triggerBlockImageUpload = function(index) {
  document.getElementById(`block-img-file-${index}`)?.click();
};

window.triggerBlockVideoUpload = function(index) {
  document.getElementById(`block-video-file-${index}`)?.click();
};

/* Загрузка видео и GIF.
   Файл уходит на сервер как есть, конвертацию делает ffmpeg там: браузер
   пережимать видео не умеет, а гифка на несколько мегабайт в материале — это
   секунды ожидания у читателя. Сервер возвращает готовый файл, кадр-обложку
   и подсказку, годится ли это в петлю. */
window.handleBlockVideoUpload = async function(index) {
  const fileInput = document.getElementById(`block-video-file-${index}`);
  const textInput = document.getElementById(`block-video-input-${index}`);
  const hint = document.getElementById(`block-video-hint-${index}`);
  if (!fileInput || !fileInput.files || !fileInput.files[0] || !textInput) return;
  const file = fileInput.files[0];
  const btn = document.getElementById(`block-video-upload-btn-${index}`);
  const originalText = btn ? btn.innerHTML : '';
  try {
    if (btn) { btn.innerHTML = 'Обрабатываю…'; btn.disabled = true; }
    if (hint) hint.textContent = `Загружаю «${file.name}» (${(file.size / 1024 / 1024).toFixed(1)} МБ). Сжатие идёт на сервере.`;
    const result = await uploadVideoReturnResult(file, (ratio) => {
      if (!hint) return;
      const percent = Math.round(ratio * 100);
      hint.textContent = percent < 100
        ? `Отправляю файл: ${percent}%`
        : 'Файл на сервере, идёт сжатие. Это может занять пару минут.';
    });
    textInput.value = result.url;
    textInput.dispatchEvent(new Event('input', { bubbles: true }));
    textInput.dispatchEvent(new Event('change', { bubbles: true }));

    const body = textInput.closest('.block-card-body');
    const webmField = body && body.querySelector('[data-block-field="videoWebm"]');
    if (webmField) {
      webmField.value = result.webmUrl || '';
      webmField.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const posterField = body && body.querySelector('[data-block-field="poster"]');
    if (posterField && result.posterUrl) {
      posterField.value = result.posterUrl;
      posterField.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const loopField = body && body.querySelector('[data-block-field="loop"]');
    const mutedField = body && body.querySelector('[data-block-field="muted"]');
    if (loopField && result.loopSuggested) { loopField.checked = true; loopField.dispatchEvent(new Event('change', { bubbles: true })); }
    if (mutedField && result.loopSuggested) { mutedField.checked = true; mutedField.dispatchEvent(new Event('change', { bubbles: true })); }

    const preview = document.getElementById(`block-video-preview-${index}`);
    if (preview) preview.innerHTML = videoPreviewHtml(result.url, result.webmUrl, result.posterUrl);
    if (hint) {
      const before = (result.originalBytes / 1024 / 1024).toFixed(1);
      const after = (result.bytes / 1024 / 1024).toFixed(2);
      hint.textContent = `Готово: ${before} МБ → ${after} МБ${result.width ? `, ${result.width}×${result.height}` : ''}. Обложка добавлена.`;
    }
    showToast('success', 'Видео загружено и сжато');
  } catch (err) {
    if (hint) hint.textContent = `Не загрузилось: ${err.message || err}`;
    showToast('error', err.message || 'Ошибка загрузки видео');
  } finally {
    if (btn) { btn.innerHTML = originalText; btn.disabled = false; }
    fileInput.value = '';
  }
};

window.handleBlockImageUpload = async function(index) {
  const fileInput = document.getElementById(`block-img-file-${index}`);
  const textInput = document.getElementById(`block-img-input-${index}`);
  if (!fileInput || !fileInput.files || !fileInput.files[0] || !textInput) return;
  const file = fileInput.files[0];
  const btn = document.getElementById(`block-img-upload-btn-${index}`);
  const originalText = btn.innerHTML;

  /* GIF в блоке «Фото» — самый частый способ вставить гифку, и до сих пор он
     молча ломался: сервер превращает GIF в WebM (так он весит в разы меньше
     при том же виде), возвращал ссылку на .webm, а она попадала в <img> —
     читатель видел битую картинку.

     Поэтому блок здесь же превращается в «Видео» с включённой петлёй: это то
     же самое, чем гифка и является, только легче. Подпись сохраняется. */
  const looksLikeGif = String(file.type || '') === 'image/gif' || /[.]gif$/i.test(file.name || '');
  if (looksLikeGif) {
    try {
      btn.innerHTML = '⏳';
      btn.disabled = true;
      const result = await uploadVideoReturnResult(file);
      const blocks = collectBlockEditorContent();
      const previous = blocks[index] || {};
      blocks[index] = {
        type: 'video',
        mediaKind: 'gif',
        content: result.url,
        videoWebm: result.webmUrl || '',
        caption: previous.caption || '',
        poster: result.posterUrl || '',
        loop: true,
        muted: true,
      };
      redrawBlockEditor(blocks);
      const before = (result.originalBytes / 1024 / 1024).toFixed(1);
      const after = (result.bytes / 1024 / 1024).toFixed(2);
      showToast('success', `Гифка добавлена как петля: ${before} МБ → ${after} МБ`);
    } catch (err) {
      showToast('error', err.message || 'Не удалось загрузить гифку');
    } finally {
      btn.innerHTML = originalText;
      btn.disabled = false;
      fileInput.value = '';
    }
    return;
  }

  try {
    btn.innerHTML = '⏳';
    btn.disabled = true;
    const url = await uploadImageReturnUrl(file);
    textInput.value = url;
    textInput.dispatchEvent(new Event('input', { bubbles: true }));
    textInput.dispatchEvent(new Event('change', { bubbles: true }));
    if (typeof refreshBlockImagePreview === 'function') {
      refreshBlockImagePreview(index);
    }
    showToast('success', 'Фото загружено');
  } catch (err) {
    showToast('error', err.message || 'Ошибка загрузки');
  } finally {
    btn.innerHTML = originalText;
    btn.disabled = false;
  }
};

window.triggerBlockGalleryUpload = function(index, gi) {
  document.getElementById(`block-gallery-file-${index}-${gi}`)?.click();
};

window.handleBlockGalleryUpload = async function(index, gi) {
  const fileInput = document.getElementById(`block-gallery-file-${index}-${gi}`);
  const textInput = document.getElementById(`block-gallery-input-${index}-${gi}`);
  if (!fileInput || !fileInput.files || !fileInput.files[0] || !textInput) return;
  const file = fileInput.files[0];
  const btn = document.getElementById(`block-gallery-upload-btn-${index}-${gi}`);
  const originalText = btn.innerHTML;
  try {
    btn.innerHTML = '⏳';
    btn.disabled = true;
    const url = await uploadImageReturnUrl(file);
    textInput.value = url;
    textInput.dispatchEvent(new Event('input', { bubbles: true }));
    textInput.dispatchEvent(new Event('change', { bubbles: true }));
    // Refresh only the gallery preview DOM
    if (typeof refreshBlockGalleryPreview === 'function') {
      refreshBlockGalleryPreview(index);
    }
  } catch (err) {
    showToast('error', err.message || 'Ошибка загрузки');
  } finally {
    btn.innerHTML = originalText;
    btn.disabled = false;
  }
};
// ===== AUTOSAVE & HOTKEYS =====
let visualAutoSyncTimer = null;
window.scheduleVisualAutoSync = function() {
  if (visualAutoSyncTimer) clearTimeout(visualAutoSyncTimer);
  visualAutoSyncTimer = setTimeout(() => {
    autoSyncVisualToEditor();
  }, 1000); // Save 1 second after typing stops
};

async function autoSyncVisualToEditor() {
  try {
    const activeSection = visualSectionSelect.value;
    // The live canvases already own their model. Reading the hidden legacy
    // fields here rewrote a current article/review with stale form values.
    if (usesLiveEditorialCanvas(activeSection)) {
      await flushActiveEditorialCanvas();
      return;
    }
    const data = parseEditorJsonSafe();
    if (!data) return;
    const section = activeSection;
    const lang = visualLangSelect.value || 'ru';
    const entries = getSectionArray(data, section, lang, false);
    if (!entries || !entries.length) return;

    const selectedId = Number(visualEntrySelect.value);
    const entryIndex = entries.findIndex((item) => Number(item.id) === selectedId);
    if (entryIndex === -1) return;

    let next = { ...entries[entryIndex] };

    if (section === 'items') {
        next = {
          ...next,
          fig: getFieldValue('vf-fig').trim(),
          title: getFieldValue('vf-title').trim(),
          subtitle: getFieldValue('vf-subtitle').trim(),
          description: getFieldValue('vf-description').trim(),
          imageSeed: getFieldValue('vf-imageSeed').trim(),
          imageUrl: getFieldValue('vf-imageUrl').trim() || undefined
        };
    } else if (section === 'reviews') {
        next = {
          ...next,
          title: getFieldValue('vf-title').trim(),
          subject: getFieldValue('vf-subject').trim()
          // NOTE: content is managed by the WYSIWYG review canvas, not the classic form
        };
    } else if (section === 'libraryItems') {
        next = {
          ...next,
          title: getFieldValue('vf-title').trim(),
          type: getFieldValue('vf-type').trim(),
          size: getFieldValue('vf-size').trim(),
          url: getFieldValue('vf-url').trim(),
          year: getFieldValue('vf-year').trim()
        };
    } else {
        next = {
          ...next,
          title: getFieldValue('vf-title').trim(),
          excerpt: getFieldValue('vf-excerpt').trim(),
          tags: getFieldValue('vf-tags').split(',').map((tag) => tag.trim()).filter(Boolean),
          imageSeed: getFieldValue('vf-imageSeed').trim(),
          imageUrl: getFieldValue('vf-imageUrl').trim() || undefined,
          content: collectBlockEditorContent()
        };
    }

    entries[entryIndex] = next;
    // Update the textarea silently
    editor.value = JSON.stringify(data, null, 2);
    updateEditorState();

    // Save to localStorage
    if (editor.value.trim()) {
      localStorage.setItem('epris-site-draft', editor.value);
      const autosaveStatus = document.getElementById('autosave-status');
      if (autosaveStatus) {
        const time = new Date().toLocaleTimeString('ru-RU', {hour: '2-digit', minute:'2-digit', second:'2-digit'});
        autosaveStatus.innerText = `Сохранено в ${time}`;
      }
    }
  } catch(e) {}
}

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    const btn = document.getElementById('saveBtn');
    if (btn && !btn.disabled) {
      btn.click();
    }
  }
});

// ════════════════════════════════════════════════════════════════════════════
// MODERN ARTICLE EDITOR — Editor.js integration
// Native tools for text/header/quote/image/checklist/list; a passthrough tool
// (eprisBlock) preserves + edits the EPRIS-specific blocks (note/gallery/map/
// poll/link/audio/video). Output stays in the exact ContentBlock[] shape the
// public site renders, so nothing on the site changes.
// ════════════════════════════════════════════════════════════════════════════
let __modernEditor = null;
window.__modernEditorActive = false;
window.__modernBlocksCache = [];

function __escCE(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function __stripHtml(html) {
  const d = document.createElement('div');
  d.innerHTML = String(html == null ? '' : html);
  return (d.textContent || '').replace(/ /g, ' ').trim();
}
function __hasTool(g) { return typeof window[g] !== 'undefined'; }

function __normalizePastedText(text) {
  return String(text == null ? '' : text)
    .replace(/\r\n?/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function __bindPlainPasteGuard(holder) {
  if (!holder || holder.dataset.pasteGuard === '1') return;
  holder.dataset.pasteGuard = '1';
  holder.addEventListener('paste', (event) => {
    const target = event.target;
    if (!target || target.closest('input, textarea, .ebt, .ce-toolbar, .ce-settings')) return;
    const editable = target.closest('[contenteditable="true"]');
    if (!editable) return;

    const clipboard = event.clipboardData || window.clipboardData;
    const plain = __normalizePastedText(clipboard ? clipboard.getData('text/plain') : '');
    if (!plain) return;

    event.preventDefault();
    document.execCommand('insertText', false, plain);
    if (typeof showToast === 'function') {
      showToast('info', 'Вставка очищена: чужие шрифты и стили не перенесены.', 2600);
    }
  }, true);
}

// Allow-list sanitizer for rich inline text saved from the editor (keeps
// bold/italic/links/marker/underline; drops everything else). Mirrors the
// public site's sanitizer so what you see is what renders.
const __RICH_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'S', 'MARK', 'CODE', 'BR', 'A', 'SPAN']);
function __sanitizeInline(html) {
  const input = String(html == null ? '' : html);
  try {
    const doc = new DOMParser().parseFromString('<div id="r">' + input + '</div>', 'text/html');
    const root = doc.getElementById('r');
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const walk = (node) => {
      let out = '';
      node.childNodes.forEach((ch) => {
        if (ch.nodeType === 3) out += esc(ch.textContent || '');
        else if (ch.nodeType === 1) {
          const el = ch, tag = el.tagName;
          if (tag === 'BR') { out += '<br>'; return; }
          if (__RICH_TAGS.has(tag)) {
            let attrs = '';
            if (tag === 'A') { const href = el.getAttribute('href') || ''; if (/^(https?:|mailto:)/i.test(href)) attrs = ' href="' + href.replace(/"/g, '&quot;') + '"'; }
            const t = tag.toLowerCase();
            out += '<' + t + attrs + '>' + walk(el) + '</' + t + '>';
          } else { out += walk(el); }
        }
      });
      return out;
    };
    return root ? walk(root) : '';
  } catch (e) { return input; }
}
// Prepare stored content for a contenteditable: keep inline markup as HTML,
// otherwise escape plain text.
function __toCE(content) {
  const s = String(content == null ? '' : content);
  if (/<\/?(b|strong|i|em|u|s|mark|code|br|a|span)\b/i.test(s)) return s;
  return __escCE(s);
}

// ContentBlock[] → Editor.js blocks
function __blocksToEditor(blocks) {
  const out = [];
  (Array.isArray(blocks) ? blocks : []).forEach((b) => {
    if (!b || !b.type) return;
    const t = b.type;
    if (t === 'text') out.push({ type: 'paragraph', data: { text: __toCE(b.content) } });
    else if (t === 'header' && __hasTool('Header')) out.push({ type: 'header', data: { text: __toCE(b.content), level: Number(b.level) || 2 } });
    else if (t === 'quote' && __hasTool('Quote')) out.push({ type: 'quote', data: { text: __toCE(b.content), caption: __escCE(b.caption || '') } });
    else if (t === 'image' && __hasTool('ImageTool')) out.push({ type: 'image', data: { file: { url: String(b.content || '') }, caption: __escCE(b.caption || ''), withBorder: false, stretched: !!b.stretched, withBackground: false }, tunes: { imgAlignTune: { align: b.align || (b.stretched ? 'full' : 'center'), width: b.width || 100 } } });
    else if (t === 'checklist' && __hasTool('Checklist')) out.push({ type: 'checklist', data: { items: (b.content && Array.isArray(b.content.items) ? b.content.items : []).map((x) => ({ text: __escCE(x), checked: false })) } });
    else out.push({ type: 'eprisBlock', data: { block: b } }); // preserve everything else
  });
  return out.length ? out : [{ type: 'paragraph', data: { text: '' } }];
}

// Editor.js blocks → ContentBlock[]
function __editorToBlocks(data) {
  const res = [];
  const blocks = (data && Array.isArray(data.blocks)) ? data.blocks : [];
  blocks.forEach((blk) => {
    const t = blk.type, d = blk.data || {};
    if (t === 'paragraph') res.push({ type: 'text', content: __sanitizeInline(d.text) });
    else if (t === 'header') res.push({ type: 'header', content: __sanitizeInline(d.text), level: Number(d.level) || 2 });
    else if (t === 'quote') { const o = { type: 'quote', content: __sanitizeInline(d.text) }; const cap = __stripHtml(d.caption); if (cap) o.caption = cap; res.push(o); }
    else if (t === 'image') {
      const url = (d.file && d.file.url) || d.url || '';
      const o = { type: 'image', content: String(url) };
      const cap = __stripHtml(d.caption); if (cap) o.caption = cap;
      const tune = blk.tunes && blk.tunes.imgAlignTune;
      const align = tune && tune.align ? tune.align : (d.stretched ? 'full' : 'center');
      if (align === 'full') o.stretched = true; else o.align = align;
      if (tune && tune.width && tune.width !== 100 && align !== 'full') o.width = tune.width;
      res.push(o);
    }
    else if (t === 'checklist') res.push({ type: 'checklist', content: { items: (Array.isArray(d.items) ? d.items : []).map((i) => __stripHtml(i && i.text)).filter(Boolean) } });
    else if (t === 'list') { const items = Array.isArray(d.items) ? d.items : []; const lines = items.map((it, i) => { const txt = __stripHtml(typeof it === 'string' ? it : (it.content || it.text || '')); return (d.style === 'ordered' ? (i + 1) + '. ' : '• ') + txt; }); res.push({ type: 'text', content: lines.join('\n') }); }
    else if (t === 'delimiter') { /* no site equivalent — skip */ }
    else if (t === 'eprisBlock') { if (d.block && d.block.type) res.push(d.block); }
  });
  return res;
}

// Passthrough/editor tool for EPRIS-specific block types.
const EPRIS_SPECIAL_TYPES = ['note', 'gallery', 'map', 'poll', 'link', 'audio', 'video'];
class EprisBlockTool {
  static get toolbox() {
    return { title: 'EPRIS блок', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>' };
  }
  static get enableLineBreaks() { return true; }
  constructor({ data }) {
    this.block = (data && data.block && data.block.type) ? JSON.parse(JSON.stringify(data.block)) : { type: 'note', content: '' };
    this.wrap = null;
    this.fields = {};
  }
  _label(t) {
    return ({ note: 'Заметка', gallery: 'Галерея', map: 'Карта', poll: 'Опрос', link: 'Ссылка', audio: 'Аудио', video: 'Видео' })[t] || t;
  }
  render() {
    this.wrap = document.createElement('div');
    this.wrap.className = 'ebt';
    this._build();
    return this.wrap;
  }
  _mkRow(labelText, el) {
    const row = document.createElement('label');
    row.className = 'ebt-row';
    const lab = document.createElement('span');
    lab.className = 'ebt-lab';
    lab.textContent = labelText;
    row.appendChild(lab);
    row.appendChild(el);
    return row;
  }
  _input(val) { const i = document.createElement('input'); i.className = 'ebt-input'; i.value = val == null ? '' : val; return i; }
  _textarea(val) { const t = document.createElement('textarea'); t.className = 'ebt-textarea'; t.value = val == null ? '' : val; return t; }
  _build() {
    const b = this.block;
    this.wrap.innerHTML = '';
    this.fields = {};
    const head = document.createElement('div');
    head.className = 'ebt-head';
    const badge = document.createElement('span');
    badge.className = 'ebt-badge';
    badge.textContent = this._label(b.type);
    const sel = document.createElement('select');
    sel.className = 'ebt-type';
    const types = EPRIS_SPECIAL_TYPES.slice();
    if (!types.includes(b.type)) types.push(b.type);
    types.forEach((tp) => { const o = document.createElement('option'); o.value = tp; o.textContent = this._label(tp); if ((b.type || 'note') === tp) o.selected = true; sel.appendChild(o); });
    sel.onchange = () => { this.block = this._collect(); this.block.type = sel.value; this._build(); };
    head.appendChild(badge);
    head.appendChild(sel);
    this.wrap.appendChild(head);

    const body = document.createElement('div');
    body.className = 'ebt-body';
    this.wrap.appendChild(body);
    const t = b.type;

    if (t === 'note') {
      this.fields.content = this._textarea(b.content || '');
      body.appendChild(this._mkRow('Текст заметки', this.fields.content));
    } else if (t === 'link') {
      this.fields.content = this._input(b.content || '');
      this.fields.url = this._input(b.url || '');
      body.appendChild(this._mkRow('Текст', this.fields.content));
      body.appendChild(this._mkRow('URL', this.fields.url));
    } else if (t === 'gallery') {
      this.fields.content = this._textarea((Array.isArray(b.content) ? b.content : []).join('\n'));
      this.fields.caption = this._input(b.caption || '');
      body.appendChild(this._mkRow('URL изображений (по одному на строку)', this.fields.content));
      body.appendChild(this._mkRow('Подпись', this.fields.caption));
    } else if (t === 'map') {
      this.fields.content = this._input(b.content || '');
      this.fields.lat = this._input(b.coordinates ? b.coordinates.lat : '');
      this.fields.lng = this._input(b.coordinates ? b.coordinates.lng : '');
      body.appendChild(this._mkRow('Место', this.fields.content));
      body.appendChild(this._mkRow('Широта (lat)', this.fields.lat));
      body.appendChild(this._mkRow('Долгота (lng)', this.fields.lng));
    } else if (t === 'audio' || t === 'video') {
      this.fields.content = this._input(b.content || '');
      this.fields.caption = this._input(b.caption || '');
      body.appendChild(this._mkRow(t === 'video' ? 'URL видео (YouTube, Vimeo или загруженный файл)' : 'URL', this.fields.content));
      if (t === 'video') {
        /* Загрузка файла прямо из блока: раньше здесь принималась только
           ссылка, и добавить гифку или ролик с телефона было нечем. */
        this._videoWebm = b.videoWebm || '';
        this._videoLoop = b.loop;
        this._videoMuted = b.muted;
        this._videoKind = b.mediaKind || '';
        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'ebt-add';
        upBtn.textContent = '⇪ Загрузить видео или GIF';
        const preview = document.createElement('div');
        preview.className = 'ebt-video-preview';
        const paintPreview = () => {
          const value = this.fields.content ? this.fields.content.value.trim() : '';
          preview.innerHTML = /[.](?:mp4|webm|ogv|ogg)(?:$|[?#])/i.test(value)
            ? videoPreviewHtml(value, this._videoWebm, b.poster, 'max-width:100%;max-height:160px;display:block')
            : '';
        };
        paintPreview();
        upBtn.onclick = () => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = 'video/*,image/gif,.mp4,.mov,.m4v,.webm,.gif';
          input.hidden = true;
          document.body.appendChild(input);
          input.onchange = async () => {
            const file = (input.files || [])[0];
            input.remove();
            if (!file) return;
            const label = upBtn.textContent;
            upBtn.disabled = true;
            try {
              const result = await uploadVideoReturnResult(file, (ratio) => {
                const percent = Math.round(ratio * 100);
                upBtn.textContent = percent < 100 ? `Отправка ${percent}%` : 'Сжатие на сервере…';
              });
              const patch = applyVideoUploadToBlock({}, result);
              if (this.fields.content) this.fields.content.value = patch.content;
              if (this.fields.poster && patch.poster) this.fields.poster.value = patch.poster;
              this._videoWebm = patch.videoWebm || '';
              this._videoLoop = patch.loop;
              this._videoMuted = patch.muted;
              this._videoKind = patch.mediaKind || this._videoKind;
              paintPreview();
              showToast('success', 'Файл загружен и сжат');
            } catch (err) {
              showToast('error', err.message || 'Не удалось загрузить файл');
            } finally {
              upBtn.disabled = false;
              upBtn.textContent = label;
            }
          };
          input.click();
        };
        body.appendChild(upBtn);
        body.appendChild(preview);
        this.fields.poster = this._input(b.poster || '');
        this.fields.credit = this._input(b.credit || '');
        this.fields.sourceUrl = this._input(b.sourceUrl || '');
        body.appendChild(this._mkRow('Постер (необязательно)', this.fields.poster));
      }
      body.appendChild(this._mkRow('Подпись', this.fields.caption));
      if (t === 'video') {
        body.appendChild(this._mkRow('Автор / credit', this.fields.credit));
        body.appendChild(this._mkRow('Источник / права', this.fields.sourceUrl));
      }
    } else if (t === 'poll') {
      const q = b.content && b.content.question ? b.content.question : '';
      this.fields.question = this._input(q);
      body.appendChild(this._mkRow('Вопрос', this.fields.question));
      this.fields.options = [];
      const opts = (b.content && Array.isArray(b.content.options)) ? b.content.options : [];
      const optsWrap = document.createElement('div');
      optsWrap.className = 'ebt-opts';
      const renderOpt = (opt) => {
        const r = document.createElement('div'); r.className = 'ebt-opt';
        const lab = this._input(opt.label || ''); lab.placeholder = 'Вариант';
        const votes = this._input(opt.votes == null ? 0 : opt.votes); votes.type = 'number'; votes.className = 'ebt-input ebt-votes'; votes.style.maxWidth = '70px';
        const del = document.createElement('button'); del.type = 'button'; del.className = 'ebt-del'; del.textContent = '✕';
        const ref = { label: lab, votes };
        del.onclick = () => { const i = this.fields.options.indexOf(ref); if (i > -1) this.fields.options.splice(i, 1); r.remove(); };
        r.appendChild(lab); r.appendChild(votes); r.appendChild(del);
        this.fields.options.push(ref);
        optsWrap.appendChild(r);
      };
      (opts.length ? opts : [{ label: '', votes: 0 }]).forEach(renderOpt);
      body.appendChild(this._mkRow('Варианты', optsWrap));
      const add = document.createElement('button'); add.type = 'button'; add.className = 'ebt-add'; add.textContent = '+ Вариант';
      add.onclick = () => renderOpt({ label: '', votes: 0 });
      body.appendChild(add);
    } else {
      // Unknown type — raw JSON fallback so nothing is ever lost.
      this.fields.raw = this._textarea(JSON.stringify(b, null, 2));
      body.appendChild(this._mkRow('Raw JSON', this.fields.raw));
    }
  }
  _collect() {
    const f = this.fields;
    const t = (this.wrap && this.wrap.querySelector('.ebt-type')) ? this.wrap.querySelector('.ebt-type').value : this.block.type;
    if (t === 'note') return { type: 'note', content: f.content ? f.content.value : '' };
    if (t === 'link') return { type: 'link', content: f.content ? f.content.value.trim() : '', url: f.url ? f.url.value.trim() : '' };
    if (t === 'gallery') { const o = { type: 'gallery', content: (f.content ? f.content.value : '').split('\n').map((s) => s.trim()).filter(Boolean) }; if (f.caption && f.caption.value.trim()) o.caption = f.caption.value.trim(); return o; }
    if (t === 'map') return { type: 'map', content: f.content ? f.content.value.trim() : '', coordinates: { lat: parseFloat(f.lat ? f.lat.value : '') || 0, lng: parseFloat(f.lng ? f.lng.value : '') || 0 } };
    if (t === 'audio' || t === 'video') {
      const o = { type: t, content: f.content ? f.content.value.trim() : '' };
      if (f.caption && f.caption.value.trim()) o.caption = f.caption.value.trim();
      if (t === 'video') {
        /* Второй формат и признаки петли не редактируются руками, но обязаны
           дожить до сохранения — иначе загруженный файл теряет половину себя. */
        if (this._videoWebm) o.videoWebm = this._videoWebm;
        if (this._videoKind) o.mediaKind = this._videoKind;
        if (this._videoLoop != null) o.loop = !!this._videoLoop;
        if (this._videoMuted != null) o.muted = !!this._videoMuted;
        if (f.poster && f.poster.value.trim()) o.poster = f.poster.value.trim();
        if (f.credit && f.credit.value.trim()) o.credit = f.credit.value.trim();
        if (f.sourceUrl && f.sourceUrl.value.trim()) o.sourceUrl = f.sourceUrl.value.trim();
      }
      return o;
    }
    if (t === 'poll') return { type: 'poll', content: { question: f.question ? f.question.value.trim() : '', options: (f.options || []).map((r) => ({ label: r.label.value.trim(), votes: parseInt(r.votes.value, 10) || 0 })).filter((o) => o.label) } };
    if (f.raw) { try { return JSON.parse(f.raw.value); } catch (e) { return this.block; } }
    return this.block;
  }
  save() { return { block: this._collect() }; }
}

// Block Tune: alignment (left/center/right/full) + width slider for image blocks.
class ImgAlignTune {
  static get isTune() { return true; }
  constructor({ data }) {
    this.data = Object.assign({ align: 'center', width: 100 }, data || {});
    this._wrap = null;
  }
  render() {
    const opts = [['left', '⟸', 'Слева'], ['center', '▣', 'По центру'], ['right', '⟹', 'Справа'], ['full', '⛶', 'На всю ширину']];
    const wrap = document.createElement('div');
    wrap.className = 'ebt-imgtune';
    const row = document.createElement('div');
    row.className = 'ebt-imgtune-row';
    opts.forEach(([val, icon, title]) => {
      const b = document.createElement('div');
      b.className = 'ebt-imgtune-btn' + (this.data.align === val ? ' active' : '');
      b.title = title;
      b.textContent = icon;
      b.addEventListener('click', () => {
        this.data.align = val;
        row.querySelectorAll('.ebt-imgtune-btn').forEach((el, i) => el.classList.toggle('active', opts[i][0] === val));
      });
      row.appendChild(b);
    });
    const label = document.createElement('div');
    label.className = 'ebt-imgtune-label';
    label.textContent = 'Ширина: ' + this.data.width + '%';
    const slider = document.createElement('input');
    slider.type = 'range'; slider.min = '20'; slider.max = '100'; slider.step = '5';
    slider.className = 'ebt-imgtune-width';
    slider.value = String(this.data.width);
    slider.addEventListener('input', () => { this.data.width = Number(slider.value); label.textContent = 'Ширина: ' + this.data.width + '%'; });
    wrap.appendChild(row);
    wrap.appendChild(label);
    wrap.appendChild(slider);
    this._wrap = wrap;
    return wrap;
  }
  save() { return this.data; }
}

/* В интервью сайт рисует заголовок уровня 3 как вопрос (мелкий, с полосой слева).
   Если такой «вопрос» не кончается знаком вопроса, скорее всего это название
   раздела, и его место – H2. Подсказка, не запрет. */
function __updateInterviewHeaderHint() {
  const el = document.getElementById('vf-header-hint');
  if (!el) return;
  const kind = `${document.getElementById('vf-category')?.value || ''} ${document.getElementById('vf-subcategory')?.value || ''}`;
  const blocks = Array.isArray(window.__modernBlocksCache) ? window.__modernBlocksCache : [];
  const odd = /interview|интервью/i.test(kind)
    ? blocks.filter((b) => b && b.type === 'header' && Number(b.level) === 3 && !/[?？]\s*(<[^>]*>\s*)*$/.test(String(b.content || '').trim()))
    : [];
  if (!odd.length) { el.hidden = true; el.textContent = ''; return; }
  const names = odd.slice(0, 3).map((b) => '«' + String(b.content).replace(/<[^>]*>/g, '').trim().slice(0, 40) + '»').join(', ');
  el.textContent = `В интервью заголовок H3 рисуется как вопрос (мелкая строка с полосой, как цитата). Заголовков H3 без вопросительного знака: ${odd.length} (${names}${odd.length > 3 ? '…' : ''}). Названия разделов ставьте как H2.`;
  el.hidden = false;
}

function __buildEditorTools() {
  const t = {};
  if (__hasTool('Header')) t.header = { class: window.Header, inlineToolbar: true, config: { levels: [2, 3], defaultLevel: 2, placeholder: 'Заголовок' } };
  t.imgAlignTune = { class: ImgAlignTune };
  /* Фото стоит сразу после заголовка: на телефоне список блоков — нижняя
     шторка в пять-шесть строк, и пункт, добавленный в конец, остаётся под
     краем экрана (и под клавиатурой). */
  if (__hasTool('ImageTool')) t.image = {
    class: window.ImageTool,
    tunes: ['imgAlignTune'],
    config: {
      uploader: {
        uploadByFile: async (file) => { try { const url = await uploadImageReturnUrl(file); return { success: 1, file: { url } }; } catch (e) { showToast('error', 'Ошибка загрузки изображения: ' + e.message); return { success: 0 }; } },
        uploadByUrl: async (url) => ({ success: 1, file: { url } })
      }
    }
  };
  if (__hasTool('List')) t.list = { class: window.List, inlineToolbar: true };
  if (__hasTool('Quote')) t.quote = { class: window.Quote, inlineToolbar: true, config: { quotePlaceholder: 'Цитата', captionPlaceholder: 'Автор' } };
  if (__hasTool('Checklist')) t.checklist = { class: window.Checklist, inlineToolbar: true };
  if (__hasTool('Delimiter')) t.delimiter = { class: window.Delimiter };
  if (__hasTool('Marker')) t.marker = { class: window.Marker };
  if (__hasTool('Underline')) t.underline = { class: window.Underline };
  t.eprisBlock = { class: EprisBlockTool };
  return t;
}

function mountModernEditor(blocks) {
  const holder = document.getElementById('vf-block-editor');
  if (!holder) return;
  __bindPlainPasteGuard(holder);
  // Graceful fallback to the classic block editor if Editor.js didn't load.
  clearTimeout(mountModernEditor.__timer);
  if (typeof window.EditorJS === 'undefined' && window.__editorLibsPending) {
    // Библиотеки ещё в пути (слабая сеть) – ждём, а не уходим на простой редактор.
    holder.innerHTML = '<p class="muted" style="padding:12px 0">Загружаю редактор…</p>';
    const waited = (mountModernEditor.__waited = (mountModernEditor.__waited || 0) + 1);
    if (waited < 60) { mountModernEditor.__timer = setTimeout(() => mountModernEditor(blocks), 500); return; }
  }
  mountModernEditor.__waited = 0;
  if (typeof window.EditorJS === 'undefined') {
    window.__modernEditorActive = false;
    const quick = document.getElementById('vf-insert-photo');
    if (quick) quick.hidden = true;
    holder.innerHTML = renderBlockEditor(blocks);
    bindBlockEditorEvents();
    return;
  }
  unmountModernEditor();
  holder.innerHTML = '';
  window.__modernBlocksCache = Array.isArray(blocks) ? blocks : [];
  try {
    __modernEditor = new window.EditorJS({
      holder,
      autofocus: false,
      minHeight: 120,
      placeholder: 'Начните писать или нажмите Tab для блоков…',
      /* Уровни заголовка названы по тому, как их рисует сайт. В интервью H3 –
         это ВОПРОС (мелкая строка с золотой полосой, как у цитаты), а название
         раздела – H2. Из-за «Heading 3» названия разделов в трёх интервью
         выглядели как цитаты. */
      i18n: { messages: { tools: { header: {
        'Heading 2': 'H2 · заголовок раздела',
        'Heading 3': 'H3 · подзаголовок (в интервью – вопрос)'
      } } } },
      tools: __buildEditorTools(),
      data: { blocks: __blocksToEditor(blocks) },
      onReady: () => {
        window.__modernEditorActive = true;
        ['vf-category', 'vf-subcategory'].forEach((id) => {
          const input = document.getElementById(id);
          if (input && !input.dataset.hhBound) { input.dataset.hhBound = '1'; input.addEventListener('input', __updateInterviewHeaderHint); }
        });
        __updateInterviewHeaderHint();
      },
      onChange: async () => {
        try { const d = await __modernEditor.save(); window.__modernBlocksCache = __editorToBlocks(d); } catch (e) { /* ignore */ }
        __updateInterviewHeaderHint();
        if (typeof window._schedulePreviewRefresh === 'function') window._schedulePreviewRefresh(150);
      }
    });
    window.__modernEditorActive = true;
    /* Кнопка «Добавить фото» над редактором: на телефоне это единственный
       надёжный путь, шторка «+» уезжает под клавиатуру. */
    const photoBtn = document.getElementById('vf-insert-photo');
    if (photoBtn) {
      photoBtn.hidden = !__hasTool('ImageTool');
      photoBtn.onclick = async () => {
        const ed = __modernEditor;
        if (!ed) return;
        try {
          await ed.isReady;
          const count = ed.blocks.getBlocksCount();
          const idx = ed.blocks.getCurrentBlockIndex();
          const cur = idx >= 0 ? ed.blocks.getBlockByIndex(idx) : null;
          const replace = !!(cur && cur.name === 'paragraph' && cur.isEmpty);
          const at = idx >= 0 ? (replace ? idx : idx + 1) : count;
          ed.blocks.insert('image', {}, {}, at, true, replace);
        } catch (e) {
          showToast('error', 'Не удалось добавить блок фото: ' + getErrorMessage(e));
        }
      };
    }
  } catch (e) {
    console.error('Editor.js mount failed, falling back:', e);
    window.__modernEditorActive = false;
    const quick = document.getElementById('vf-insert-photo');
    if (quick) quick.hidden = true;
    holder.innerHTML = renderBlockEditor(blocks);
    bindBlockEditorEvents();
  }
}

function unmountModernEditor() {
  if (__modernEditor) {
    try { if (typeof __modernEditor.destroy === 'function') __modernEditor.destroy(); } catch (e) { /* ignore */ }
    __modernEditor = null;
  }
  window.__modernEditorActive = false;
}

async function flushModernEditor() {
  if (!__modernEditor) return window.__modernBlocksCache || [];
  try { const d = await __modernEditor.save(); window.__modernBlocksCache = __editorToBlocks(d); } catch (e) { /* ignore */ }
  return window.__modernBlocksCache;
}



// ═══════════════════════════════════════════════════════════════════════════
// ── EPRIS STUDIO — full WYSIWYG live editor (edit everything inline) ──
// Renders the article exactly like the magazine and makes every element
// editable in place. Writes straight into the site-content JSON (debounced),
// no "Применить" needed. Save button pushes to GitHub as usual.
// ═══════════════════════════════════════════════════════════════════════════
(function initWysiwygEditor() {
  const shell     = document.getElementById('wysShell');
  const canvas    = document.getElementById('wysCanvas');
  const toggleBtn = document.getElementById('wysToggleBtn');
  const openPageBtn = document.getElementById('wysOpenPageBtn');
  const deviceBtn = document.getElementById('wysDeviceBtn');
  const metaBtn   = document.getElementById('wysMetaBtn');
  const drawer    = document.getElementById('wysMetaDrawer');
  const drawerClose = document.getElementById('wysMetaClose');
  const drawerBody  = document.getElementById('wysMetaBody');
  const saveState = document.getElementById('wysSaveState');
  if (!shell || !canvas || !toggleBtn) return;
  window.__wysEditorActive = false;

  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const sanitizeInline = (h) => (typeof __sanitizeInline === 'function' ? __sanitizeInline(h) : esc(h));
  const clone = (o) => JSON.parse(JSON.stringify(o));

  const BLOCK_TYPES = [
    { t: 'text',      label: 'Текст',    icon: '¶' },
    { t: 'header',    label: 'Заголовок',icon: 'H' },
    { t: 'quote',     label: 'Цитата',   icon: '❝' },
    { t: 'note',      label: 'Заметка',  icon: '✎' },
    { t: 'image',     label: 'Фото',     icon: '▣' },
    { t: 'gallery',   label: 'Галерея',  icon: '⊞' },
    /* Гифка отделена от видео намеренно. Технически это тот же блок: гифка
       превращается в WebM и хранится как video с петлёй. Но выбирают их по
       назначению, а не по формату — гифка идёт по кругу, молчит и не просит
       нажать «play», — и человек, ищущий «куда вставить гифку», не обязан
       догадываться, что она прячется под «Видео». Именно на этом всё и
       ломалось: гифку несли в блок «Фото». */
    { t: 'gif',       label: 'Гифка',    icon: '◉' },
    { t: 'video',     label: 'Видео',    icon: '▶' },
    { t: 'checklist', label: 'Чеклист',  icon: '☑' },
    { t: 'link',      label: 'Ссылка',   icon: '↗' },
    { t: 'audio',     label: 'Аудио',    icon: '♪' },
    { t: 'poll',      label: 'Опрос',    icon: '▤' },
    { t: 'map',       label: 'Карта',    icon: '⚑' },
  ];

  // One canonical editing surface: an article is edited in its own reading
  // layout. There is no competing "classic" mode for articles anymore.
  let _enabled = true;
  let _model   = null;
  let _ctx     = { section: 'articles', lang: DEFAULT_LANGUAGE, id: 0 };
  let _commitTimer = null;
  let _publishTimer = null;
  let _reloadTimer = null;
  let _galSelected = new Set(); // "${blockIndex}:${galleryItemIndex}" keys, for bulk-delete
  let _suspendReload = false;

  // ── undo/redo history — a stack of full _model snapshots ──────────────────
  const HISTORY_CAP = 60;
  let _history = [];
  let _historyIdx = -1;
  let _restoringHistory = false;
  const undoBtn = document.getElementById('wysUndoBtn');
  const redoBtn = document.getElementById('wysRedoBtn');

  function resetHistory(model) {
    _history = [clone(model)];
    _historyIdx = 0;
    updateHistoryButtons();
  }
  function pushHistory() {
    if (_restoringHistory || !_model) return;
    // A new edit after undoing invalidates whatever redo branch existed.
    _history = _history.slice(0, _historyIdx + 1);
    _history.push(clone(_model));
    if (_history.length > HISTORY_CAP) _history.shift();
    _historyIdx = _history.length - 1;
    updateHistoryButtons();
  }
  function updateHistoryButtons() {
    if (undoBtn) undoBtn.disabled = _historyIdx <= 0;
    if (redoBtn) redoBtn.disabled = _historyIdx >= _history.length - 1;
  }
  function undo() {
    if (_historyIdx <= 0) return;
    _historyIdx -= 1;
    restoreHistoryStep();
  }
  function redo() {
    if (_historyIdx >= _history.length - 1) return;
    _historyIdx += 1;
    restoreHistoryStep();
  }
  function restoreHistoryStep() {
    _restoringHistory = true;
    _model = clone(_history[_historyIdx]);
    render();
    flushLocal();
    armPublish(900); // undo/redo is a deliberate act — publish it a bit sooner than idle typing
    setSave('saved');
    updateHistoryButtons();
    _restoringHistory = false;
  }
  document.addEventListener('keydown', (e) => {
    if (!shell.classList.contains('on')) return;
    if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z') return;
    // Don't hijack undo inside an ordinary input/textarea outside the canvas.
    if (!canvas.contains(document.activeElement) && document.activeElement !== document.body) return;
    e.preventDefault();
    if (e.shiftKey) redo(); else undo();
  });
  undoBtn?.addEventListener('click', undo);
  redoBtn?.addEventListener('click', redo);

  const CLASSIC = ['editorSplit', 'commandCenter', 'editorialQueueCard', 'entryHistoryCard', 'stats'];
  const classicEls = () => CLASSIC.map((id) => document.getElementById(id)).filter(Boolean);
  const contentTab = document.getElementById('tab-content');

  function showWys() {
    shell.classList.add('on');
    window.__wysEditorActive = true;
    contentTab?.classList.add('is-live-editor');
    classicEls().forEach((el) => (el.style.display = 'none'));
    toggleBtn.classList.add('active');
  }
  function showClassic() {
    shell.classList.remove('on');
    window.__wysEditorActive = false;
    contentTab?.classList.remove('is-live-editor');
    classicEls().forEach((el) => (el.style.display = ''));
    toggleBtn.classList.remove('active');
  }

  function imgUrl(src, w = 900, h = 600) {
    if (!src) return '';
    const s = String(src).trim();
    if (!s) return '';
    if (typeof resolveBlockImageUrl === 'function') { const r = resolveBlockImageUrl(s); if (r) return r; }
    if (s.startsWith('http')) return s;
    return `https://source.unsplash.com/${w}x${h}/?${encodeURIComponent(s)}`;
  }

  // ── load current selection into the model ─────────────────────────────────
  function reload() {
    if (_suspendReload) return;
    const section = visualSectionSelect.value;
    const lang    = visualLangSelect.value || DEFAULT_LANGUAGE;
    // Reviews get their own live canvas (initReviewCanvas, below) — just hide
    // ours and leave classic alone; only items/libraryItems (no custom canvas
    // yet) should fall back to the classic form.
    if (!_enabled || section !== 'articles') {
      if (section === 'reviews') { shell.classList.remove('on'); window.__wysEditorActive = false; return; }
      showClassic();
      return;
    }
    const data = readEditorJson();
    if (!data) { showClassic(); return; }
    const arr = getSectionArray(data, section, lang, false);
    const id  = Number(visualEntrySelect.value);
    let entry = arr.find((e) => Number(e.id) === id);
    if (!entry && lang !== DEFAULT_LANGUAGE) {
      const en = getSectionArray(data, section, DEFAULT_LANGUAGE, false);
      entry = en.find((e) => Number(e.id) === id);
    }
    showWys();
    if (!entry) {
      window.__wysEditorActive = false;
      canvas.innerHTML = '<div class="wys-empty"><div class="wys-empty-icon">✦</div><p>Выберите статью в списке сверху или создайте новую.</p></div>';
      return;
    }
    _ctx = { section, lang, id };
    _model = clone(entry);
    if (!Array.isArray(_model.content)) _model.content = [];
    render();
    resetHistory(_model);
    updateDraftBadge();
  }
  function scheduleReload() { clearTimeout(_reloadTimer); _reloadTimer = setTimeout(reload, 140); }

  // ── commit model → JSON (debounced, no heavy refresh) ─────────────────────
  // Two tiers: a fast local commit into the editor textarea (so nothing is
  // ever lost even on refresh), then — once typing pauses — a silent publish
  // straight to the VPS content API. No "Сохранить" click needed.
  function scheduleCommit() {
    setSave('editing');
    clearTimeout(_commitTimer); _commitTimer = setTimeout(commit, 450);
  }
  // Every commit — whether from debounced typing or an instant structural
  // click (add/delete/reorder block, tag, etc.) — arms the same publish
  // debounce, so nothing needs to remember to call it separately. `commit()`
  // only flushes to the local textarea; `armPublish()` is a distinct step so
  // publishSilently() can re-flush without re-arming itself into a loop.
  function commit() {
    if (!flushLocal()) return;
    _errorRetries = 0;
    armPublish(2600);
    setSave('saved');
    pushHistory();
  }
  /* Разбор всего документа сайта (около двух мегабайт) на каждое сохранение —
     самая дорогая операция в наборе текста, а сохранение происходит каждые
     450 мс. Между двумя сохранениями документ меняем только мы сами, поэтому
     разобранный объект переживает до следующего раза.

     Сверка идёт по самой строке `editor.value`, а не по флагу: если документ
     подменили мимо нас (загрузка с сервера, откат версии, правка JSON руками в
     той же textarea), строка не совпадёт с запомненной и разбор повторится.
     Объект наружу не отдаётся — только читается в `updateStats` — поэтому
     чужие мутации ему не грозят. */
  let _flushDocText = null;
  let _flushDocData = null;
  let _lastFlushedModel = null;
  /* Документ сайта весит 15 МБ, из них около 13 — переводы, которые между
     правками не меняются. Собирать их заново на каждую паузу в наборе стоило
     четверть секунды. Строка каждого верхнего ключа запоминается вместе с
     объектом, из которого она собрана: тот же объект — та же строка. Заново
     собирается только ключ, который правит эта запись (`dirtyKey`). Результат
     байт в байт равен JSON.stringify(data). */
  const _serCache = new Map();
  function stringifyDoc(data, dirtyKey) {
    const parts = [];
    for (const key of Object.keys(data)) {
      const value = data[key];
      if (value === undefined || typeof value === 'function' || typeof value === 'symbol') continue;
      let str;
      const hit = _serCache.get(key);
      if (hit && hit.obj === value && key !== dirtyKey) {
        str = hit.str;
      } else {
        str = JSON.stringify(value);
        _serCache.set(key, { obj: value, str });
      }
      parts.push(JSON.stringify(key) + ':' + str);
    }
    return '{' + parts.join(',') + '}';
  }
  /* Возврат отступов после паузы в наборе. Пишем только если textarea всё ещё
     содержит ровно ту строку, которую оставили мы: иначе за это время документ
     подменили (загрузка с сервера, откат версии, ручная правка), и наш красивый
     вид затёр бы чужой свежий. */
  let _prettyTimer = null;
  function schedulePrettyReflow(data) {
    clearTimeout(_prettyTimer);
    /* Красивый вид нужен только тому, кто откроет сырой JSON. На документе в
       несколько мегабайт две лишние сборки стоят больше, чем это даёт. */
    if (_flushDocText && _flushDocText.length > 2000000) return;
    _prettyTimer = setTimeout(() => {
      if (editor.value !== _flushDocText) return;
      try {
        const pretty = JSON.stringify(data, null, 2);
        editor.value = pretty;
        _flushDocText = pretty;
        _flushDocData = data;
        rememberNormalizedJson(pretty, data);
      } catch { /* документ остаётся компактным — он полностью рабочий */ }
    }, 700);
  }
  function flushLocal() {
    if (!_model) return false;
    /* Ничего не менялось с прошлого раза (автопубликация зовёт это ещё раз
       после коммита): запись та же, текст в textarea тот же. */
    const modelKey = JSON.stringify(_model) + '|' + _ctx.section + '|' + _ctx.lang + '|' + _ctx.id;
    if (_flushDocText !== null && modelKey === _lastFlushedModel && editor.value === _flushDocText) return true;
    let data;
    if (_flushDocData && editor.value === _flushDocText) {
      data = _flushDocData;
    } else {
      data = parseEditorJsonSafe();
      if (!data) return false;
    }
    const arr = getSectionArray(data, _ctx.section, _ctx.lang, _ctx.lang !== DEFAULT_LANGUAGE);
    const idx = arr.findIndex((e) => Number(e.id) === _ctx.id);
    const clean = clone(_model);
    if (idx >= 0) arr[idx] = clean; else arr.push(clean);
    _suspendReload = true;
    /* Во время набора документ собирается без отступов. Отступы нужны ровно
       одному читателю — человеку, который откроет сырую textarea, — а стоят
       они полтора раза дороже компактной сборки (30 мс против 20 на двух
       мегабайтах) и раздувают строку на 17%, которая тут же уходит в черновик.
       Поэтому красивый вид возвращается, когда набор прекратился: для всего
       остального кода это тот же самый JSON. Заодно компактная строка сама себе
       нормализованный вид, и ближайший `isEditorDirty()` не считает ничего. */
    const flushed = stringifyDoc(data, _ctx.lang !== DEFAULT_LANGUAGE ? 'localizedCollections' : _ctx.section);
    _lastFlushedModel = modelKey;
    _flushDocText = flushed;
    _flushDocData = data;
    editor.value = flushed;
    rememberNormalizedJson(flushed);
    schedulePrettyReflow(data);
    scheduleStatsUpdate(data);
    try { updateEditorState(); } catch {}
    try { saveDraft(); } catch {}
    setTimeout(() => { _suspendReload = false; }, 60);
    return true;
  }
  function armPublish(delay) { clearTimeout(_publishTimer); _publishTimer = setTimeout(publishSilently, delay); }

  let _publishing = false;
  let _publishQueued = false;
  let _errorRetries = 0;
  async function publishSilently(snapshot = null, context = null) {
    if (!snapshot) {
      if (!_model) return;
      clearTimeout(_commitTimer);
      flushLocal(); // make sure the latest keystrokes are in the local recovery draft
      snapshot = clone(_model);
      context = { ..._ctx };
    }
    if (_publishing) { _publishQueued = { snapshot, context }; return; }
    const pw = (typeof getAdminPassword === 'function') ? getAdminPassword() : '';
    if (!pw) { setSave('nopw'); return; } // no password on file — stays local-only, no spam
    _publishing = true;
    setSave('publishing');
    try {
      // Never POST the full editor JSON from the live canvas. An old delayed
      // POST could overwrite a just-created draft with a previous document.
      await saveEntityToServer(context.section, context.lang, snapshot);
      lastSyncedTime = new Date();
      try { updateLastSyncedBadge(); } catch {}
      setSave('published');
      _errorRetries = 0;
    } catch (e) {
      _errorRetries += 1;
      if (_errorRetries <= 5) { setSave('error'); armPublish(4000); }
      else { setSave('error-final'); } // stop hammering the VPS; next edit resets the counter
    } finally {
      _publishing = false;
      if (_publishQueued) {
        const queued = _publishQueued;
        _publishQueued = false;
        publishSilently(queued.snapshot, queued.context);
      }
    }
  }
  // Flush on tab close / hide so a fast edit-then-leave is never lost.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && _model) publishSilently(); });

  function setSave(s) {
    if (!saveState) return;
    const labels = {
      editing: t('autosave.editing'),
      saved: t('autosave.saved'),
      publishing: t('autosave.publishing'),
      published: t('autosave.published'),
      error: t('autosave.error'),
      'error-final': t('autosave.errorFinal'),
      nopw: t('autosave.nopw'),
    };
    saveState.textContent = labels[s] || labels.saved;
    saveState.className = 'wys-save-state ' + s;
  }

  // ── render the editable canvas ────────────────────────────────────────────
  function render() {
    if (!_model) return;
    const a = _model;
    const hero = imgUrl(a.imageUrl || a.imageSeed, 1200, 700);
    let h = '<article class="wys-article">';

    // Hero
    h += '<div class="wys-hero" data-wys-act="hero">';
    h += hero
      ? `<img src="${esc(hero)}" referrerpolicy="no-referrer" alt="">`
      : '<div class="wys-hero-empty">Нажмите, чтобы добавить обложку</div>';
    h += '<span class="wys-hero-edit">✎ Обложка</span></div>';

    // Meta line
    h += '<div class="wys-meta">';
    h += `<span class="wys-ce wys-meta-item" contenteditable="true" data-wys="date"    data-empty="Дата">${esc(a.date || '')}</span>`;
    h += '<span class="wys-meta-dot"></span>';
    h += `<span class="wys-ce wys-meta-item" contenteditable="true" data-wys="author"  data-empty="Автор">${esc(a.author || '')}</span>`;
    h += '<span class="wys-meta-dot"></span>';
    h += `<span class="wys-ce wys-meta-item wys-meta-role" contenteditable="true" data-wys="role" data-empty="Роль">${esc(a.role || '')}</span>`;
    h += '</div>';

    // Category (kicker)
    h += `<div class="wys-kicker wys-ce" contenteditable="true" data-wys="category" data-empty="Категория">${esc(a.category || '')}</div>`;

    // Title
    h += `<h1 class="wys-title wys-ce" contenteditable="true" data-wys="title" data-empty="Заголовок статьи…">${esc(a.title || '')}</h1>`;

    // Excerpt — carded previews truncate at 220 chars (see truncateText call
    // in the preview renderer), so the editor needs to see that limit live
    // instead of finding out only after the text gets cut off on the site.
    h += `<p class="wys-excerpt wys-ce" contenteditable="true" data-wys="excerpt" data-empty="Краткое описание — первый абзац-крючок…">${esc(a.excerpt || '')}</p>`;
    h += `<div class="wys-excerpt-count" data-wys-excerpt-count>${excerptCountHtml(a.excerpt || '')}</div>`;

    // Tags
    h += '<div class="wys-tags" data-wys-tags>';
    (a.tags || []).forEach((tag, i) => {
      h += `<span class="wys-tag">${esc(tag)}<button class="wys-tag-x" data-wys-act="tag-del" data-i="${i}" title="Убрать">×</button></span>`;
    });
    h += '<button class="wys-tag-add" data-wys-act="tag-add">+ тег</button></div>';

    // Body blocks
    h += '<div class="wys-body">';
    h += insertBtn(0);
    (a.content || []).forEach((block, i) => {
      h += renderBlock(block, i);
      h += insertBtn(i + 1);
    });
    if (!(a.content || []).length) {
      h += '<div class="wys-body-hint">Пусто. Нажмите «+» выше, чтобы добавить блок.</div>';
    }
    h += '</div>';

    // The registry selector deliberately lives at the end of the editorial
    // flow: choosing a byline is the final publication step, not hidden
    // metadata in a side drawer.
    h += renderArticleAuthorFooter();

    h += '</article>';
    canvas.innerHTML = h;
    applyEmptyStates();
    bindArticleAuthorFooter();
  }

  function renderArticleAuthorFooter() {
    const arr = readEditorAuthors();
    const selected = _model.authorId ? arr.find((author) => author.id === _model.authorId) : null;
    const options = ['<option value="">— Вручную, без карточки автора —</option>']
      .concat(arr.map((author) => `<option value="${esc(author.id)}"${author.id === _model.authorId ? ' selected' : ''}>${esc(author.name || author.id)}${author.active === false ? ' · скрыт в команде' : ''}</option>`))
      .join('');
    const avatar = selected?.photoUrl
      ? `<img src="${esc(selected.photoUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
      : `<span aria-hidden="true">${esc((selected?.name || _model.author || '?').trim().charAt(0).toUpperCase() || '?')}</span>`;
    return `<section class="registry-author-block wys-author-footer" data-wys-author-footer>
      <div class="registry-author-heading">
        <span>Перед публикацией</span>
        <strong>Автор публикации</strong>
        <p>Выберите автора из реестра. Имя и роль попадут в байлайн, а связь с карточкой сохранится для переводов и будущих обновлений.</p>
      </div>
      <div class="registry-author-grid">
        <label class="registry-author-select"><span>Автор из реестра</span><select data-wys-author-footer-select>${options}</select></label>
        <div class="registry-author-summary">
          <div class="registry-author-avatar">${avatar}</div>
          <div>${selected ? `${esc(selected.name || '')}${selected.role ? `<small>${esc(selected.role)}</small>` : ''}` : '<span class="registry-author-empty">Карточка автора пока не выбрана</span>'}</div>
        </div>
        <label><span>Имя в публикации</span><input data-wys-author-footer-name value="${esc(_model.author || '')}" placeholder="Имя автора"></label>
        <label><span>Роль / credit</span><input data-wys-author-footer-role value="${esc(_model.role || '')}" placeholder="Автор, фотограф, contributing editor…"></label>
      </div>
      ${renderCoAuthorField(arr)}
    </section>`;
  }

  /* Соавторы из реестра (coAuthorIds): на сайте каждый получает свою карточку
     под статьёй с подписью «Co-written with», а имя встаёт в байлайн
     «A & B». Автор подписи и герой материала (contributorId) сюда не входят. */
  function coAuthorIdsOfModel() {
    return Array.isArray(_model.coAuthorIds) ? _model.coAuthorIds.filter(Boolean) : [];
  }
  function renderCoAuthorField(arr) {
    const ids = coAuthorIdsOfModel();
    const byIdMap = new Map(arr.map((author) => [author.id, author]));
    const chips = ids.map((id) => {
      const name = byIdMap.get(id)?.name || id;
      return `<button type="button" class="registry-coauthor-chip" data-wys-coauthor-remove="${esc(id)}" aria-label="Убрать соавтора ${esc(name)}">${esc(name)} <span aria-hidden="true">×</span></button>`;
    }).join('');
    const options = arr
      .filter((author) => author.id !== _model.authorId && author.id !== _model.contributorId && !ids.includes(author.id) && author.active !== false)
      .map((author) => `<option value="${esc(author.id)}">${esc(author.name || author.id)}</option>`)
      .join('');
    return `<div class="registry-coauthors">
        <span class="registry-coauthors-label">Соавторы</span>
        ${chips}
        ${options ? `<label class="registry-coauthor-add"><span class="sr-only">Добавить соавтора</span><select data-wys-coauthor-add><option value="">+ Соавтор</option>${options}</select></label>` : ''}
        ${_model.contributorId ? `<label class="registry-lead-toggle"><input type="checkbox" data-wys-contributor-first${_model.contributorFirst ? ' checked' : ''}> Герой первым: ${esc(byIdMap.get(_model.contributorId)?.name || 'герой')}, соавторы, автор</label>` : ''}
      </div>`;
  }
  function bylineMentions(byline, name) {
    const hay = String(byline || '').toLocaleLowerCase();
    const needle = String(name || '').trim().toLocaleLowerCase();
    return Boolean(needle) && hay.includes(needle);
  }
  function addCoAuthorToModel(author) {
    if (!author) return;
    const ids = coAuthorIdsOfModel();
    if (ids.includes(author.id)) return;
    _model.coAuthorIds = [...ids, author.id];
    if (author.name && !bylineMentions(_model.author, author.name)) {
      _model.author = _model.author ? `${_model.author} & ${author.name}` : author.name;
    }
    scheduleCommit();
  }
  function removeCoAuthorFromModel(id, arr) {
    const ids = coAuthorIdsOfModel().filter((other) => other !== id);
    if (ids.length) _model.coAuthorIds = ids; else delete _model.coAuthorIds;
    const name = arr.find((author) => author.id === id)?.name;
    if (name && _model.author) {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      _model.author = _model.author.replace(new RegExp(`\\s*(?:&|,|and)\\s*${escaped}`, 'i'), '').trim() || _model.author;
    }
    scheduleCommit();
  }

  function bindArticleAuthorFooter() {
    const footer = canvas.querySelector('[data-wys-author-footer]');
    if (!footer || !_model) return;
    const select = footer.querySelector('[data-wys-author-footer-select]');
    select?.addEventListener('change', () => {
      const arr = readEditorAuthors();
      applyAuthorToModel(arr.find((author) => author.id === select.value) || null);
      render();
    });
    const name = footer.querySelector('[data-wys-author-footer-name]');
    name?.addEventListener('input', () => {
      _model.author = name.value;
      delete _model.authorId;
      scheduleCommit();
    });
    const role = footer.querySelector('[data-wys-author-footer-role]');
    role?.addEventListener('input', () => {
      _model.role = role.value;
      scheduleCommit();
    });
    const addCo = footer.querySelector('[data-wys-coauthor-add]');
    addCo?.addEventListener('change', () => {
      const arr = readEditorAuthors();
      addCoAuthorToModel(arr.find((author) => author.id === addCo.value) || null);
      render();
    });
    const leadToggle = footer.querySelector('[data-wys-contributor-first]');
    leadToggle?.addEventListener('change', () => {
      if (leadToggle.checked) _model.contributorFirst = true; else delete _model.contributorFirst;
      scheduleCommit();
    });
    footer.querySelectorAll('[data-wys-coauthor-remove]').forEach((chip) => {
      chip.addEventListener('click', () => {
        removeCoAuthorFromModel(chip.dataset.wysCoauthorRemove, readEditorAuthors());
        render();
      });
    });
  }

  function insertBtn(pos) {
    return `<div class="wys-insert"><button class="wys-insert-btn" data-wys-act="insert" data-pos="${pos}" title="Вставить блок">+</button></div>`;
  }

  const ICON_UP     = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>';
  const ICON_DOWN   = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
  const ICON_TOP    = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m18 11-6-6-6 6"/><path d="m18 17-6-6-6 6"/></svg>';
  const ICON_BOTTOM = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m6 13 6 6 6-6"/><path d="m6 7 6 6 6-6"/></svg>';
  const ICON_REPEAT = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>';
  const ICON_TRASH  = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
  const ICON_GRIP   = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>';

  function blockControls(i) {
    const last = Math.max(0, (_model?.content?.length || 1) - 1);
    return `<div class="wys-bc">
      <button class="wys-bc-btn" data-wys-act="top" data-i="${i}" title="В начало" aria-label="Переместить блок в начало" ${i === 0 ? 'disabled' : ''}>${ICON_TOP}</button>
      <button class="wys-bc-btn" data-wys-act="up" data-i="${i}" title="Выше (Alt + ↑)" aria-label="Переместить блок выше" ${i === 0 ? 'disabled' : ''}>${ICON_UP}</button>
      <button class="wys-bc-btn" data-wys-act="down" data-i="${i}" title="Ниже (Alt + ↓)" aria-label="Переместить блок ниже" ${i === last ? 'disabled' : ''}>${ICON_DOWN}</button>
      <button class="wys-bc-btn" data-wys-act="bottom" data-i="${i}" title="В конец" aria-label="Переместить блок в конец" ${i === last ? 'disabled' : ''}>${ICON_BOTTOM}</button>
      <button class="wys-bc-btn" data-wys-act="type" data-i="${i}" title="Сменить тип блока">${ICON_REPEAT}</button>
      <button class="wys-bc-btn danger" data-wys-act="del" data-i="${i}" title="Удалить блок">${ICON_TRASH}</button>
    </div>
    <span class="wys-bc-drag" draggable="true" data-drag-i="${i}" title="Перетащить, чтобы переставить">${ICON_GRIP}</span>`;
  }

  function renderBlock(block, i) {
    const t = block.type || 'text';
    const c = block.content;
    let inner = '';

    if (t === 'text') {
      inner = `<div class="wys-rt wys-p" contenteditable="true" data-wys="block" data-i="${i}" data-empty="Текст абзаца…">${sanitizeInline(typeof c === 'string' ? c : '')}</div>`;
    } else if (t === 'header') {
      inner = `<div class="wys-rt wys-h2" contenteditable="true" data-wys="block" data-i="${i}" data-empty="Подзаголовок…">${sanitizeInline(typeof c === 'string' ? c : '')}</div>`;
    } else if (t === 'quote') {
      inner = `<blockquote class="wys-rt wys-quote" contenteditable="true" data-wys="block" data-i="${i}" data-empty="Цитата…">${sanitizeInline(typeof c === 'string' ? c : '')}</blockquote>`;
    } else if (t === 'note') {
      inner = `<div class="wys-rt wys-note" contenteditable="true" data-wys="block" data-i="${i}" data-empty="Заметка на полях…">${sanitizeInline(typeof c === 'string' ? c : '')}</div>`;
    } else if (t === 'image') {
      const src = imgUrl(typeof c === 'string' ? c : '', 900, 600);
      const align = block.align || (block.stretched ? 'full' : 'center');
      const width = block.width && block.width > 0 && block.width <= 100 ? block.width : 100;
      const ALIGN_OPTS = [
        { v: 'left',   label: 'Слева',        ic: '⟸' },
        { v: 'center', label: 'По центру',    ic: '≡' },
        { v: 'right',  label: 'Справа',       ic: '⟹' },
        { v: 'full',   label: 'На всю ширину',ic: '⬌' },
      ];
      inner = `<div class="wys-fig-toolbar">
        ${ALIGN_OPTS.map((o) => `<button type="button" class="wys-fig-align-btn${align === o.v ? ' active' : ''}" data-wys-act="img-align" data-i="${i}" data-align="${o.v}" title="${o.label}">${o.ic}</button>`).join('')}
        ${align !== 'full' ? `<span class="wys-fig-width-wrap"><input type="range" min="30" max="100" step="5" value="${width}" class="wys-fig-width" data-wys="img-width" data-i="${i}"><span class="wys-fig-width-val">${width}%</span></span>` : ''}
      </div>
      <figure class="wys-fig wys-fig-align-${align}"${align !== 'full' && width !== 100 ? ` style="width:${width}%"` : ''}>
        <div class="wys-fig-img" data-wys-act="img" data-i="${i}">${src ? `<img src="${esc(src)}" referrerpolicy="no-referrer" alt="${esc(block.alt || block.caption || '')}">` : '<div class="wys-fig-empty">Нажмите, чтобы добавить фото</div>'}<span class="wys-fig-edit">✎</span></div>
        <figcaption class="wys-ce wys-figcap" contenteditable="true" data-wys="caption" data-i="${i}" data-empty="Подпись к фото">${esc(block.caption || '')}</figcaption>
        <details class="wys-media-details">
          <summary>Доступность и права</summary>
          <div class="wys-media-details-grid">
            <label><span>ALT-текст</span><input class="wys-inline-input" data-wys="alt" data-i="${i}" value="${esc(block.alt || '')}" placeholder="Что изображено — для поиска и скринридеров"></label>
            <label><span>Автор / credit</span><input class="wys-inline-input" data-wys="credit" data-i="${i}" value="${esc(block.credit || '')}" placeholder="Фото: Имя / студия / архив"></label>
            <label class="wys-media-details-wide"><span>Источник / права</span><input class="wys-inline-input" data-wys="source-url" data-i="${i}" value="${esc(block.sourceUrl || '')}" placeholder="https://…"></label>
          </div>
        </details>
      </figure>`;
    } else if (t === 'gallery') {
      const items = Array.isArray(c) ? c : [];
      const selCount = items.reduce((n, _, gi) => n + (_galSelected.has(`${i}:${gi}`) ? 1 : 0), 0);
      inner = '<div class="wys-gal">';
      const alts = Array.isArray(block.alts) ? block.alts : [];
      items.forEach((it, gi) => {
        const s = imgUrl(it, 400, 400);
        const key = `${i}:${gi}`;
        const hasAlt = !!(alts[gi] && alts[gi].trim());
        inner += `<div class="wys-gal-item${_galSelected.has(key) ? ' is-picked' : ''}" draggable="true" data-gal-i="${i}" data-gal-gi="${gi}">${s ? `<img src="${esc(s)}" referrerpolicy="no-referrer" alt="">` : ''}
          <label class="wys-gal-pick" title="Выбрать"><input type="checkbox" data-wys-act="gal-select-toggle" data-i="${i}" data-gi="${gi}" ${_galSelected.has(key) ? 'checked' : ''}></label>
          <button class="wys-gal-x" data-wys-act="gal-del" data-i="${i}" data-gi="${gi}" title="Удалить">×</button>
          <button class="wys-gal-alt${hasAlt ? ' has-alt' : ''}" data-wys-act="gal-alt" data-i="${i}" data-gi="${gi}" title="${hasAlt ? esc(alts[gi]) : 'Подпись к этому фото — показывается на сайте под снимком, в лайтбоксе, и как alt-текст (SEO/для незрячих)'}">ℹ</button>
          ${gi > 0 ? `<button class="wys-gal-move wys-gal-move-l" data-wys-act="gal-move" data-i="${i}" data-gi="${gi}" data-dir="-1" title="Переместить влево">‹</button>` : ''}
          ${gi < items.length - 1 ? `<button class="wys-gal-move wys-gal-move-r" data-wys-act="gal-move" data-i="${i}" data-gi="${gi}" data-dir="1" title="Переместить вправо">›</button>` : ''}
        </div>`;
      });
      inner += `<button class="wys-gal-add" data-wys-act="gal-add" data-i="${i}">+ из медиатеки</button>`;
      inner += `<button class="wys-gal-add" data-wys-act="gal-add-multi" data-i="${i}">⇪ Загрузить с ПК (сразу несколько)</button></div>`;
      if (selCount > 0) inner += `<button class="wys-gal-bulk-del" data-wys-act="gal-del-selected" data-i="${i}">🗑 Удалить выбранные (${selCount})</button>`;
      inner += `<input class="wys-inline-input" data-wys="caption" data-i="${i}" value="${esc(block.caption || '')}" placeholder="Подпись к галерее">`;
      if (items.length) {
        inner += `<div class="wys-gallery-captions"><div class="wys-gallery-captions-title">Подписи к отдельным фотографиям</div>${items.map((_, gi) => `<label><span>${gi + 1}</span><input class="wys-inline-input" data-wys="gallery-alt" data-i="${i}" data-gi="${gi}" value="${esc(alts[gi] || '')}" placeholder="ALT и подпись под фото"></label>`).join('')}</div>`;
      }
    } else if (t === 'checklist') {
      const items = (c && Array.isArray(c.items)) ? c.items : [];
      inner = `<input class="wys-inline-input wys-check-title" data-wys="caption" data-i="${i}" value="${esc(block.caption || '')}" placeholder="Заголовок чеклиста">`;
      inner += '<div class="wys-check">';
      items.forEach((it, ci) => { inner += `<div class="wys-check-row"><span class="wys-check-box"></span><input class="wys-inline-input" data-wys="check-item" data-i="${i}" data-ci="${ci}" value="${esc(it)}" placeholder="Пункт…"><button class="wys-mini-x" data-wys-act="check-del" data-i="${i}" data-ci="${ci}">×</button></div>`; });
      inner += `<button class="wys-gal-add" data-wys-act="check-add" data-i="${i}">+ пункт</button></div>`;
    } else if (t === 'link') {
      inner = `<div class="wys-linkblock"><input class="wys-inline-input" data-wys="content-str" data-i="${i}" value="${esc(typeof c === 'string' ? c : '')}" placeholder="Текст ссылки"><input class="wys-inline-input" data-wys="url" data-i="${i}" value="${esc(block.url || '')}" placeholder="https://…"></div>`;
    } else if (t === 'audio') {
      inner = `<div class="wys-audio"><span class="wys-audio-ic">♪</span><div class="wys-audio-fields"><input class="wys-inline-input" data-wys="content-str" data-i="${i}" value="${esc(typeof c === 'string' ? c : '')}" placeholder="URL аудио"><input class="wys-inline-input" data-wys="caption" data-i="${i}" value="${esc(block.caption || '')}" placeholder="Подпись"></div></div>`;
    } else if (t === 'video') {
      const url = typeof c === 'string' ? c : '';
      const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
      const vimeoMatch = url.match(/vimeo\.com\/(?:.*\/)?(\d+)(?:$|[?#/])/i);
      const directMatch = /\.(?:mp4|webm|ogv|ogg)(?:$|[?#])/i.test(url);
      const thumb = ytMatch ? `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg` : (block.poster || '');
      const provider = ytMatch ? 'YouTube' : vimeoMatch ? 'Vimeo' : directMatch ? 'MP4/WebM' : '';
      /* Гифка — тот же блок, но другой разговор с редактором: у неё нет
         звука и постера «для превью», зато есть загрузка с компьютера и
         обещание, что она пойдёт по кругу. */
      const isGif = block.mediaKind === 'gif' || /[.]loop[.](?:webm|mp4)(?:$|[?#])/i.test(url);
      inner = `<div class="wys-video${isGif ? ' is-gif' : ''}">
        <div class="wys-video-thumb">${
          directMatch
            /* Раньше в редакторе играла только гифка, а обычный ролик
               показывался картинкой-заглушкой: редактор не видел, что именно
               он вставил, и узнавал о неудаче уже с сайта. */
            ? videoPreviewHtml(url, block.videoWebm, isGif ? '' : block.poster, 'width:100%;height:100%;object-fit:cover')
            : thumb ? `<img src="${esc(thumb)}" referrerpolicy="no-referrer" alt="">` : `<div class="wys-video-ph">${isGif ? '◉' : (provider || '▶')}</div>`
        }</div>
        <div class="wys-video-fields">
          <div class="wys-video-actions">
            <button type="button" class="wys-video-upload" data-wys-act="video-upload" data-i="${i}" data-gif="${isGif ? '1' : ''}">⇪ ${isGif ? 'Загрузить гифку' : 'Загрузить файл'}</button>
            ${url ? `<span class="wys-video-state is-ready">${isGif ? 'Гифка на месте' : (provider || 'Файл на месте')}</span>` : '<span class="wys-video-state">Файл ещё не выбран</span>'}
            ${isGif ? '<span class="wys-video-note">По кругу, без звука и без кнопок</span>' : ''}
          </div>
          <input class="wys-inline-input wys-video-caption" data-wys="caption" data-i="${i}" value="${esc(block.caption || '')}" placeholder="Подпись${isGif ? ' к гифке' : ' к видео'} — показывается на сайте">
          ${url && !provider && !isGif ? '<p class="wys-video-warn">Поддерживаются YouTube, Vimeo и прямые MP4/WebM. Неизвестная ссылка останется кликабельной.</p>' : ''}
          <!-- Ссылка и постер проставляются сами при загрузке с компьютера, поэтому
               лежат в свёрнутом блоке: раньше пять одинаковых пустых полей подряд
               были первым, что видел редактор, и понять по ним было нечего. -->
          <details class="wys-media-details"${url ? '' : ' open'}>
            <summary>${isGif ? 'Ссылка, первый кадр и права' : 'Ссылка, постер и права'}</summary>
            <div class="wys-media-details-grid">
              <label class="wys-media-details-wide"><span>${isGif ? 'Ссылка на гифку' : 'Ссылка на видео'}</span><input class="wys-inline-input" data-wys="content-str" data-i="${i}" value="${esc(url)}" placeholder="${isGif ? 'Заполнится при загрузке с компьютера' : 'YouTube, Vimeo или прямой .mp4 URL'}"></label>
              <label class="wys-media-details-wide"><span>${isGif ? 'Первый кадр' : 'Постер'}</span><input class="wys-inline-input" data-wys="poster" data-i="${i}" value="${esc(block.poster || '')}" placeholder="${isGif ? 'Ставится сам при загрузке' : 'Показывается до запуска — необязательно'}"></label>
              <label><span>Автор / credit</span><input class="wys-inline-input" data-wys="credit" data-i="${i}" value="${esc(block.credit || '')}" placeholder="Имя / студия / архив"></label>
              <label><span>Источник / права</span><input class="wys-inline-input" data-wys="source-url" data-i="${i}" value="${esc(block.sourceUrl || '')}" placeholder="https://…"></label>
            </div>
          </details>
        </div>
      </div>`;
    } else if (t === 'poll') {
      const q = (c && c.question) ? c.question : '';
      const opts = (c && Array.isArray(c.options)) ? c.options : [];
      inner = `<div class="wys-poll"><input class="wys-inline-input wys-poll-q" data-wys="poll-q" data-i="${i}" value="${esc(q)}" placeholder="Вопрос опроса">`;
      opts.forEach((o, oi) => { inner += `<div class="wys-poll-row"><span class="wys-poll-dot"></span><input class="wys-inline-input" data-wys="poll-opt" data-i="${i}" data-oi="${oi}" value="${esc(o.label || '')}" placeholder="Вариант"><button class="wys-mini-x" data-wys-act="poll-del" data-i="${i}" data-oi="${oi}">×</button></div>`; });
      inner += `<button class="wys-gal-add" data-wys-act="poll-add" data-i="${i}">+ вариант</button></div>`;
    } else if (t === 'map') {
      inner = `<div class="wys-mapblock"><span class="wys-map-pin">⚑</span><input class="wys-inline-input" data-wys="content-str" data-i="${i}" value="${esc(typeof c === 'string' ? c : '')}" placeholder="Название места"></div>`;
    } else {
      inner = `<div class="wys-unknown">Блок «${esc(t)}»</div>`;
    }

    return `<div class="wys-block" data-type="${esc(t)}" data-i="${i}">${blockControls(i)}<div class="wys-block-inner">${inner}</div></div>`;
  }

  function applyEmptyStates() {
    canvas.querySelectorAll('[data-empty]').forEach((el) => {
      const upd = () => el.classList.toggle('is-empty', !el.textContent.trim());
      upd();
      el._wysEmpty || (el.addEventListener('input', upd), (el._wysEmpty = true));
    });
  }

  // ── edits: text (input, no re-render) ─────────────────────────────────────
  canvas.addEventListener('input', (e) => {
    const el = e.target.closest('[data-wys]');
    if (!el || !_model) return;
    const field = el.getAttribute('data-wys');
    const i = Number(el.getAttribute('data-i'));
    const val = el.classList.contains('wys-rt') ? sanitizeInline(el.innerHTML) : (el.tagName === 'INPUT' ? el.value : el.textContent);

    if (field === 'title') _model.title = val;
    else if (field === 'excerpt') {
      _model.excerpt = val;
      const counter = canvas.querySelector('[data-wys-excerpt-count]');
      if (counter) counter.innerHTML = excerptCountHtml(val);
    }
    else if (field === 'category') _model.category = val;
    else if (field === 'date') _model.date = val;
    else if (field === 'author') { _model.author = val; delete _model.authorId; }
    else if (field === 'role') _model.role = val;
    else if (field === 'block') { if (_model.content[i]) _model.content[i].content = val; }
    else if (field === 'caption') { if (_model.content[i]) _model.content[i].caption = val; }
    else if (field === 'alt') { if (_model.content[i]) _model.content[i].alt = val; }
    else if (field === 'credit') { if (_model.content[i]) _model.content[i].credit = val; }
    else if (field === 'source-url') { if (_model.content[i]) _model.content[i].sourceUrl = val; }
    else if (field === 'poster') { if (_model.content[i]) _model.content[i].poster = val; }
    else if (field === 'gallery-alt') {
      const gi = Number(el.getAttribute('data-gi'));
      const b = _model.content[i];
      if (b && Number.isInteger(gi) && gi >= 0) { if (!Array.isArray(b.alts)) b.alts = []; b.alts[gi] = val; }
    }
    else if (field === 'content-str') { if (_model.content[i]) _model.content[i].content = val; }
    else if (field === 'url') { if (_model.content[i]) _model.content[i].url = val; }
    else if (field === 'check-item') { const ci = Number(el.getAttribute('data-ci')); const b = _model.content[i]; if (b && b.content && b.content.items) b.content.items[ci] = val; }
    else if (field === 'poll-q') { const b = _model.content[i]; if (b) { b.content = b.content || {}; b.content.question = val; } }
    else if (field === 'poll-opt') { const oi = Number(el.getAttribute('data-oi')); const b = _model.content[i]; if (b && b.content && b.content.options && b.content.options[oi]) b.content.options[oi].label = val; }
    else if (field === 'img-width') {
      const b = _model.content[i]; if (!b) return;
      b.width = Number(val);
      // Live-update the figure width + readout without a full re-render —
      // dragging a range input while it re-renders on every tick is jittery.
      const fig = el.closest('.wys-block')?.querySelector('.wys-fig');
      if (fig) fig.style.width = b.width + '%';
      const readout = el.parentElement?.querySelector('.wys-fig-width-val');
      if (readout) readout.textContent = b.width + '%';
    }
    scheduleCommit();
  });

  /* ── Enter starts a new paragraph ──────────────────────────────────────────

     Every paragraph is already its own block in the model, but nothing was
     listening for Enter, so the browser did what contentEditable does and put a
     <div> INSIDE the block. __sanitizeInline keeps <br> and unwraps <div>/<p>,
     which means the two halves came back glued together with nothing between
     them. Writing a second paragraph was not possible without reaching for the
     + button — the single biggest thing standing between this editor and being
     pleasant to write in.

     The split is done on the MODEL, not the DOM: take the HTML on either side
     of the caret and open a new block with the tail. Ranges do that work, so
     inline formatting survives on both sides of the cut, and a non-empty
     selection is dropped by construction — the head ends where the selection
     starts and the tail begins where it ends. */
  const TEXTISH = new Set(['text', 'header', 'quote', 'note']);

  function fragToHtml(frag) {
    const d = document.createElement('div');
    d.appendChild(frag);
    /* A cut at the very edge of a formatted run takes the tag but none of its
       text — pasting at the start of a bold word left <strong></strong> sitting
       in front of it. Invisible, but it is saved with the article and builds up
       over an editing session. Emptiness is measured exactly, not trimmed: a
       bolded space is still a space, and removing it would eat the word gap. */
    d.querySelectorAll('b,strong,i,em,u,s,mark,code,a,span').forEach((n) => {
      if (n.textContent === '' && !n.querySelector('br')) n.remove();
    });
    return sanitizeInline(d.innerHTML);
  }

  // The caret, but only when it really is inside this block.
  function caretIn(el) {
    const s = window.getSelection();
    if (!s || !s.rangeCount) return null;
    const r = s.getRangeAt(0);
    if (!el.contains(r.startContainer) || !el.contains(r.endContainer)) return null;
    return r;
  }

  function splitRanges(el, r) {
    const head = document.createRange();
    head.selectNodeContents(el);
    head.setEnd(r.startContainer, r.startOffset);
    const tail = document.createRange();
    tail.selectNodeContents(el);
    tail.setStart(r.endContainer, r.endOffset);
    return [head, tail];
  }

  /* Put the caret `offset` characters into block i, counting rendered text
     rather than HTML — otherwise a bold word or an &amp; earlier in the
     paragraph shifts the landing point. render() has just replaced the DOM, so
     this waits a tick for the new nodes. */
  function focusBlockAt(i, offset) {
    setTimeout(() => {
      const el = canvas.querySelector('.wys-block[data-i="' + i + '"] .wys-rt');
      if (!el) return;
      el.focus();
      const range = document.createRange();
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node, seen = 0, hit = null, into = 0;
      while ((node = walker.nextNode())) {
        const len = node.textContent.length;
        if (seen + len >= offset) { hit = node; into = offset - seen; break; }
        seen += len;
      }
      if (hit) range.setStart(hit, Math.max(0, Math.min(into, hit.textContent.length)));
      else { range.selectNodeContents(el); }
      range.collapse(true);
      const s = window.getSelection();
      s.removeAllRanges();
      s.addRange(range);
    }, 30);
  }

  canvas.addEventListener('keydown', (e) => {
    if (!_model) return;
    const host = e.target.closest('.wys-block[data-i]');
    if (host && e.altKey && ['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const from = Number(host.getAttribute('data-i'));
      const to = e.key === 'Home' ? 0
        : e.key === 'End' ? _model.content.length - 1
          : e.key === 'ArrowUp' ? from - 1 : from + 1;
      moveArticleBlock(from, to);
      return;
    }
    const el = e.target.closest('.wys-rt[data-wys="block"]');
    if (!el) return;
    const i = Number(el.getAttribute('data-i'));
    const block = _model.content[i];
    if (!block || !TEXTISH.has(block.type)) return;

    // Shift+Enter stays a soft line break — <br> is the one thing the
    // sanitiser already keeps, and inside a pull-quote it is what you want.
    if (e.key === 'Enter' && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const r = caretIn(el);
      if (!r) return;
      e.preventDefault();

      /* Enter on an empty quote or note leaves it, the way pressing Enter on an
         empty list item ends the list. Without this the only way out of a
         pull-quote is the block-type menu. */
      if (block.type !== 'text' && !el.textContent.trim()) {
        block.type = 'text';
        block.content = '';
        render(); commit(); focusBlockAt(i, 0);
        return;
      }

      const parts = splitRanges(el, r);
      block.content = fragToHtml(parts[0].cloneContents());
      /* A heading is a one-line thing and what follows it is body text. A quote
         or a marginal note usually runs on, so those continue as themselves. */
      const nb = newBlock(block.type === 'header' ? 'text' : block.type);
      nb.content = fragToHtml(parts[1].cloneContents());
      _model.content.splice(i + 1, 0, nb);
      render(); commit(); focusBlockAt(i + 1, 0);
      return;
    }

    /* Backspace at the very start joins this block onto the one above, which is
       how you undo an Enter. Without it the split is one-way and the only way
       to remove a stray empty paragraph is the block's delete button. */
    if (e.key === 'Backspace') {
      const r = caretIn(el);
      if (!r || !r.collapsed) return;
      const before = document.createRange();
      before.selectNodeContents(el);
      before.setEnd(r.startContainer, r.startOffset);
      if (before.toString().length) return;         // not at the start of the block
      const prev = _model.content[i - 1];
      if (!prev || !TEXTISH.has(prev.type)) return; // never swallow an image or a gallery
      e.preventDefault();
      const prevEl = canvas.querySelector('.wys-block[data-i="' + (i - 1) + '"] .wys-rt');
      const joinAt = prevEl ? prevEl.textContent.length : 0;
      prev.content = String(prev.content || '') + String(block.content || '');
      _model.content.splice(i, 1);
      render(); commit(); focusBlockAt(i - 1, joinAt);
      return;
    }
  });

  /* ── a pasted draft keeps its paragraphs ───────────────────────────────────

     The canvas had no paste handling at all (__bindPlainPasteGuard is bound to
     the classic block editor, not to this one), so a draft pasted from a
     document arrived as one block for the same reason Enter did nothing.

     Blank lines separate paragraphs where there are any. Where there are none
     but there are single newlines, those are the separators — that is what
     copying out of a plain-text editor gives you, and treating them as soft
     wraps would collapse the whole draft into one paragraph, which is the bug
     this is here to fix. */
  /* Управление блоком на телефоне. Панель (переставить, сменить тип, удалить)
     рассчитана на курсор: она проявляется по наведению, а сенсорный экран
     наводить не умеет. Оставался `:focus-within` — но чтобы получить фокус,
     нужно попасть в текст, а это открывает клавиатуру на пол-экрана, хотя
     человек всего лишь хотел передвинуть абзац.

     Теперь панель открывает касание в любое место блока — по краю, по
     картинке, по отступу. Показываем ровно у одного блока: панель висит НАД
     блоком и, будучи видимой у всех сразу, закрывает последнюю строку
     предыдущего — материал становится нечитаемым (проверено на телефоне).

     `pointerdown` — потому что он приходит раньше фокуса и клавиатуры, и
     одинаково от пальца, пера и мыши. Класс живёт до следующего касания или
     до перерисовки холста; после структурной операции панель закрыть уместно. */
  canvas.addEventListener('pointerdown', (e) => {
    const blk = e.target.closest('.wys-block');
    const prev = canvas.querySelector('.wys-block.is-touch-active');
    if (prev && prev !== blk) prev.classList.remove('is-touch-active');
    if (blk) blk.classList.add('is-touch-active');
  }, { passive: true });

  canvas.addEventListener('paste', (e) => {
    if (!_model) return;
    const el = e.target.closest('.wys-rt[data-wys="block"]');
    if (!el) return;
    const i = Number(el.getAttribute('data-i'));
    const block = _model.content[i];
    if (!block || !TEXTISH.has(block.type)) return;

    const cb = e.clipboardData || window.clipboardData;
    const raw = cb ? cb.getData('text/plain') : '';
    const text = typeof __normalizePastedText === 'function'
      ? __normalizePastedText(raw)
      : String(raw == null ? '' : raw).trim();
    if (!text) return;

    const r = caretIn(el);
    if (!r) return;
    e.preventDefault();

    const blankSeparated = /\n\s*\n/.test(text);
    const paras = (blankSeparated ? text.split(/\n{2,}/) : text.split(/\n/))
      .map((x) => x.replace(/\s*\n\s*/g, ' ').trim())
      .filter(Boolean);
    if (!paras.length) return;

    // One paragraph is an ordinary insert: execCommand keeps the browser's own
    // undo stack intact, which a model rewrite would throw away.
    if (paras.length === 1) {
      document.execCommand('insertText', false, paras[0]);
      return;
    }

    const parts = splitRanges(el, r);
    const headHtml = fragToHtml(parts[0].cloneContents());
    const tailHtml = fragToHtml(parts[1].cloneContents());

    block.content = headHtml + esc(paras[0]);
    const rest = paras.slice(1);
    const made = rest.map((text2, k) => {
      const nb = newBlock(block.type === 'header' ? 'text' : block.type);
      nb.content = esc(text2) + (k === rest.length - 1 ? tailHtml : '');
      return nb;
    });
    _model.content.splice.apply(_model.content, [i + 1, 0].concat(made));
    render(); commit();
    focusBlockAt(i + made.length, rest[rest.length - 1].length);
  });

  // ── clicks: structural actions ────────────────────────────────────────────
  canvas.addEventListener('click', async (e) => {
    const act = e.target.closest('[data-wys-act]');
    if (!act || !_model) return;
    const a = act.getAttribute('data-wys-act');
    const i = Number(act.getAttribute('data-i'));

    if (a === 'hero') return openImagePicker((url) => { _model.imageUrl = url; _model.imageSeed = ''; render(); commit(); });
    if (a === 'img')  return openImagePicker((url) => { if (_model.content[i]) _model.content[i].content = url; render(); commit(); });
    if (a === 'img-align') {
      const b = _model.content[i]; if (!b) return;
      const align = act.getAttribute('data-align');
      if (align === 'full') { b.align = undefined; b.stretched = true; b.width = undefined; }
      else { b.stretched = false; b.align = align === 'center' ? undefined : align; }
      render(); commit();
      return;
    }
    if (a === 'insert') { const pos = Number(act.getAttribute('data-pos')); return openTypeMenu(act, (type) => { _model.content.splice(pos, 0, newBlock(type)); render(); commit(); focusBlock(pos); }); }
    if (a === 'type') return openTypeMenu(act, (type) => { changeBlockType(i, type); render(); commit(); });
    if (a === 'top') { moveArticleBlock(i, 0); return; }
    if (a === 'up') { moveArticleBlock(i, i - 1); return; }
    if (a === 'down') { moveArticleBlock(i, i + 1); return; }
    if (a === 'bottom') { moveArticleBlock(i, _model.content.length - 1); return; }
    if (a === 'del')  { _model.content.splice(i, 1); _galSelected.clear(); render(); commit(); return; }
    if (a === 'tag-add') { const t = await showPromptModal('Новый тег'); if (t && t.trim()) { _model.tags = _model.tags || []; _model.tags.push(t.trim()); render(); commit(); } return; }
    if (a === 'tag-del') { _model.tags.splice(i, 1); render(); commit(); return; }
    if (a === 'gal-add') { const b = _model.content[i]; if (b) { if (!Array.isArray(b.content)) b.content = []; openImagePicker((urls) => { b.content.push(...(Array.isArray(urls) ? urls : [urls])); render(); commit(); }, { multi: true }); } return; }
    /* Загрузка видео и гифки прямо из редактора статьи. До сих пор здесь были
       только поля для ссылки: файл с компьютера вставить было нечем, и это
       вторая половина истории «гифки не вставляются» — первая была в блоке
       «Фото», куда их несли за неимением другого места. */
    if (a === 'video-upload') {
      const block = _model.content[i];
      if (!block) return;
      const wantsGif = act.getAttribute('data-gif') === '1';
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = wantsGif ? 'image/gif,video/*' : 'video/*,image/gif';
      input.hidden = true;
      document.body.appendChild(input);
      input.onchange = async () => {
        const file = (input.files || [])[0];
        input.remove();
        if (!file) return;
        const label = act.textContent;
        act.disabled = true;
        act.textContent = 'Загрузка…';
        try {
          const result = await uploadVideoReturnResult(file, (ratio) => {
            const percent = Math.round(ratio * 100);
            act.textContent = percent < 100 ? `Отправка ${percent}%` : 'Сжатие на сервере…';
          });
          /* Гифка остаётся гифкой и в модели, и в имени файла: сайту хватит
             любого из двух признаков, чтобы пустить её по кругу. */
          applyVideoUploadToBlock(block, result, { forceLoop: wantsGif });
          const before = (result.originalBytes / 1024 / 1024).toFixed(1);
          const after = (result.bytes / 1024 / 1024).toFixed(2);
          showToast('success', `Загружено и сжато: ${before} МБ → ${after} МБ`);
          render(); commit();
        } catch (err) {
          showToast('error', err.message || 'Не удалось загрузить файл');
          act.disabled = false;
          act.textContent = label;
        }
      };
      input.click();
      return;
    }
    if (a === 'gal-add-multi') { const b = _model.content[i]; if (b) { if (!Array.isArray(b.content)) b.content = []; openMultiImageUpload((urls) => { b.content.push(...urls); render(); commit(); }, act); } return; }
    if (a === 'gal-del') {
      const gi = Number(act.getAttribute('data-gi'));
      const b = _model.content[i];
      if (b && Array.isArray(b.content)) {
        const removedAlt = Array.isArray(b.alts) ? b.alts[gi] : undefined;
        const [removed] = galSplice(b, gi, 1);
        render(); commit();
        showToastWithAction('info', 'Фото удалено из галереи', 'Отменить', () => {
          const bb = _model.content[i];
          if (bb && Array.isArray(bb.content)) {
            galSplice(bb, gi, 0, removed);
            if (removedAlt !== undefined) { bb.alts = bb.alts || []; bb.alts[gi] = removedAlt; }
            render(); commit();
          }
        });
      }
      return;
    }
    if (a === 'gal-alt') {
      const gi = Number(act.getAttribute('data-gi'));
      const b = _model.content[i];
      if (!b) return;
      if (!Array.isArray(b.alts)) b.alts = [];
      const v = await showPromptModal('Подпись к этому фото', b.alts[gi] || '', 'Покажется на сайте под снимком и в лайтбоксе, а также как alt-текст для поисковиков и незрячих.');
      if (v === null) return; // cancelled
      b.alts[gi] = v.trim();
      render(); commit();
      return;
    }
    if (a === 'gal-select-toggle') {
      const gi = Number(act.getAttribute('data-gi'));
      const key = `${i}:${gi}`;
      if (_galSelected.has(key)) _galSelected.delete(key); else _galSelected.add(key);
      render();
      return;
    }
    if (a === 'gal-del-selected') {
      const b = _model.content[i];
      if (b && Array.isArray(b.content)) {
        const gisToRemove = Array.from(_galSelected)
          .filter((k) => k.startsWith(`${i}:`))
          .map((k) => Number(k.split(':')[1]))
          .sort((x, y) => y - x); // descending, so earlier splices don't shift later indices
        const removed = gisToRemove.map((gi) => ({ gi, url: b.content[gi], alt: Array.isArray(b.alts) ? b.alts[gi] : undefined }));
        gisToRemove.forEach((gi) => galSplice(b, gi, 1));
        Array.from(_galSelected).filter((k) => k.startsWith(`${i}:`)).forEach((k) => _galSelected.delete(k));
        render(); commit();
        showToastWithAction('info', `Удалено фото: ${removed.length}`, 'Отменить', () => {
          const bb = _model.content[i];
          if (bb && Array.isArray(bb.content)) {
            removed.slice().reverse().forEach(({ gi, url, alt }) => { // ascending re-insert
              galSplice(bb, gi, 0, url);
              if (alt !== undefined) { bb.alts = bb.alts || []; bb.alts[gi] = alt; }
            });
            render(); commit();
          }
        });
      }
      return;
    }
    if (a === 'gal-move') {
      const gi = Number(act.getAttribute('data-gi'));
      const dir = Number(act.getAttribute('data-dir'));
      const b = _model.content[i];
      if (b && Array.isArray(b.content)) {
        const target = gi + dir;
        if (target >= 0 && target < b.content.length) {
          galSwap(b, gi, target);
          render(); commit();
        }
      }
      return;
    }
    if (a === 'check-add') { const b = _model.content[i]; if (b) { b.content = b.content || { items: [] }; if (!Array.isArray(b.content.items)) b.content.items = []; b.content.items.push(''); render(); commit(); } return; }
    if (a === 'check-del') { const ci = Number(act.getAttribute('data-ci')); const b = _model.content[i]; if (b && b.content && b.content.items) { b.content.items.splice(ci, 1); render(); commit(); } return; }
    if (a === 'poll-add') { const b = _model.content[i]; if (b) { b.content = b.content || { question: '', options: [] }; if (!Array.isArray(b.content.options)) b.content.options = []; b.content.options.push({ label: '', votes: 0 }); render(); commit(); } return; }
    if (a === 'poll-del') { const oi = Number(act.getAttribute('data-oi')); const b = _model.content[i]; if (b && b.content && b.content.options) { b.content.options.splice(oi, 1); render(); commit(); } return; }
  });

  function swap(a, b) { const arr = _model.content; const t = arr[a]; arr[a] = arr[b]; arr[b] = t; }
  function moveArticleBlock(from, to) {
    const blocks = _model?.content || [];
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0 || from >= blocks.length || to >= blocks.length || from === to) return false;
    const [moved] = blocks.splice(from, 1);
    blocks.splice(to, 0, moved);
    _galSelected.clear();
    render();
    commit();
    const block = canvas.querySelector(`.wys-block[data-i="${to}"]`);
    block?.classList.add('is-just-moved');
    window.setTimeout(() => block?.classList.remove('is-just-moved'), 520);
    focusBlock(to);
    return true;
  }

  // Gallery photos and their optional per-photo alt text (block.alts) are two
  // parallel arrays that must stay index-aligned — any splice/swap on one
  // has to happen identically on the other, or alt text silently attaches
  // to the wrong photo after a delete/reorder.
  function galSplice(b, start, deleteCount, ...items) {
    const removedContent = b.content.splice(start, deleteCount, ...items);
    if (Array.isArray(b.alts)) b.alts.splice(start, deleteCount, ...items.map(() => undefined));
    return removedContent;
  }
  function galSwap(b, a, c) {
    const arr = b.content; const t = arr[a]; arr[a] = arr[c]; arr[c] = t;
    if (Array.isArray(b.alts)) { const at = b.alts[a]; b.alts[a] = b.alts[c]; b.alts[c] = at; }
  }
  function galMove(b, from, to) {
    const [movedUrl] = b.content.splice(from, 1);
    b.content.splice(to, 0, movedUrl);
    if (Array.isArray(b.alts)) { const [movedAlt] = b.alts.splice(from, 1); b.alts.splice(to, 0, movedAlt); }
  }
  function focusBlock(i) { setTimeout(() => { const el = canvas.querySelector(`.wys-block[data-i="${i}"] [contenteditable], .wys-block[data-i="${i}"] input`); if (el) el.focus(); }, 40); }

  // ── drag-and-drop block reorder ───────────────────────────────────────────
  let _dragFrom = null;
  canvas.addEventListener('dragstart', (e) => {
    if (e.target.closest('.wys-gal-item')) return; // handled separately below
    const handle = e.target.closest('.wys-bc-drag');
    if (!handle) { e.preventDefault(); return; }
    _dragFrom = Number(handle.getAttribute('data-drag-i'));
    const block = handle.closest('.wys-block');
    if (block) { block.classList.add('dragging'); e.dataTransfer.setDragImage(block, 20, 20); }
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(_dragFrom));
  });
  canvas.addEventListener('dragover', (e) => {
    if (_dragFrom == null) return;
    const over = e.target.closest('.wys-block');
    if (!over) return;
    e.preventDefault();
    const r = over.getBoundingClientRect();
    const before = (e.clientY - r.top) < r.height / 2;
    canvas.querySelectorAll('.wys-block.drop-before, .wys-block.drop-after').forEach((el) => el.classList.remove('drop-before', 'drop-after'));
    over.classList.add(before ? 'drop-before' : 'drop-after');
  });
  canvas.addEventListener('drop', (e) => {
    if (_dragFrom == null || !_model) return;
    const over = e.target.closest('.wys-block');
    if (!over) { _dragFrom = null; return; }
    e.preventDefault();
    const toRaw = Number(over.getAttribute('data-i'));
    const before = over.classList.contains('drop-before');
    canvas.querySelectorAll('.wys-block.drop-before, .wys-block.drop-after, .wys-block.dragging').forEach((el) => el.classList.remove('drop-before', 'drop-after', 'dragging'));
    const arr = _model.content;
    const [moved] = arr.splice(_dragFrom, 1);
    let to = toRaw > _dragFrom ? toRaw - 1 : toRaw; // account for removal shift
    if (!before) to += 1;
    arr.splice(Math.max(0, Math.min(arr.length, to)), 0, moved);
    _dragFrom = null;
    _galSelected.clear();
    render();
    commit();
  });

  // ── drag files from the OS straight onto a gallery block ──────────────────
  // Separate from the block-reorder drag above: that one only ever fires for
  // internal drags started on .wys-bc-drag (_dragFrom stays null otherwise),
  // so this can't misfire on a normal block-reorder drag.
  canvas.addEventListener('dragover', (e) => {
    if (_dragFrom != null || !e.dataTransfer?.types.includes('Files')) return;
    const gal = e.target.closest('.wys-gal');
    if (!gal) return;
    e.preventDefault();
    gal.classList.add('wys-gal-dragover');
  });
  canvas.addEventListener('dragleave', (e) => {
    const gal = e.target.closest('.wys-gal');
    if (gal && !gal.contains(e.relatedTarget)) gal.classList.remove('wys-gal-dragover');
  });
  canvas.addEventListener('drop', (e) => {
    if (_dragFrom != null || !e.dataTransfer?.files?.length) return;
    const gal = e.target.closest('.wys-gal');
    if (!gal) return;
    e.preventDefault();
    gal.classList.remove('wys-gal-dragover');
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    const block = gal.closest('.wys-block');
    const i = block ? Number(block.getAttribute('data-i')) : NaN;
    const b = _model?.content?.[i];
    if (!b) return;
    if (!Array.isArray(b.content)) b.content = [];
    (async () => {
      for (const f of files) {
        try { b.content.push(await uploadImageReturnUrl(f)); render(); }
        catch (err) { showToast('error', `Не удалось загрузить "${f.name}": ${err.message}`); }
      }
      commit();
    })();
  });
  canvas.addEventListener('dragend', () => {
    _dragFrom = null;
    canvas.querySelectorAll('.wys-block.drop-before, .wys-block.drop-after, .wys-block.dragging').forEach((el) => el.classList.remove('drop-before', 'drop-after', 'dragging'));
  });

  // ── drag-and-drop reorder WITHIN a gallery (drag a tile onto another) ─────
  let _galDragFrom = null; // { i: block index, gi: gallery item index }
  canvas.addEventListener('dragstart', (e) => {
    const tile = e.target.closest('.wys-gal-item');
    if (!tile) return;
    _galDragFrom = { i: Number(tile.getAttribute('data-gal-i')), gi: Number(tile.getAttribute('data-gal-gi')) };
    tile.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', ''); // Firefox requires data to be set for drag to start
  });
  canvas.addEventListener('dragover', (e) => {
    if (!_galDragFrom) return;
    const tile = e.target.closest('.wys-gal-item');
    if (!tile || Number(tile.getAttribute('data-gal-i')) !== _galDragFrom.i) return;
    e.preventDefault();
    canvas.querySelectorAll('.wys-gal-item.drop-target').forEach((el) => el.classList.remove('drop-target'));
    tile.classList.add('drop-target');
  });
  canvas.addEventListener('drop', (e) => {
    if (!_galDragFrom) return;
    const tile = e.target.closest('.wys-gal-item');
    canvas.querySelectorAll('.wys-gal-item.drop-target, .wys-gal-item.dragging').forEach((el) => el.classList.remove('drop-target', 'dragging'));
    if (!tile || Number(tile.getAttribute('data-gal-i')) !== _galDragFrom.i) { _galDragFrom = null; return; }
    e.preventDefault();
    const targetGi = Number(tile.getAttribute('data-gal-gi'));
    const b = _model?.content?.[_galDragFrom.i];
    if (b && Array.isArray(b.content) && targetGi !== _galDragFrom.gi) {
      galMove(b, _galDragFrom.gi, targetGi);
      render(); commit();
    }
    _galDragFrom = null;
  });
  canvas.addEventListener('dragend', () => {
    _galDragFrom = null;
    canvas.querySelectorAll('.wys-gal-item.drop-target, .wys-gal-item.dragging').forEach((el) => el.classList.remove('drop-target', 'dragging'));
  });

  // ── touch drag-to-reorder (native HTML5 DnD above is mouse-only — touch
  // screens never fire dragstart, so this is a separate Pointer Events path
  // gated to pointerType==='touch' only; mouse/pen keep using the DnD code
  // untouched). A short hold-before-move threshold keeps a normal finger
  // scroll from being hijacked as a drag.
  let _touchDrag = null; // { i, gi, tile, startX, startY, holdTimer, active }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    const tile = e.target.closest('.wys-gal-item');
    if (!tile) return;
    const state = {
      i: Number(tile.getAttribute('data-gal-i')), gi: Number(tile.getAttribute('data-gal-gi')),
      tile, startX: e.clientX, startY: e.clientY, pointerId: e.pointerId, active: false, holdTimer: null,
    };
    state.holdTimer = setTimeout(() => {
      state.active = true;
      tile.classList.add('dragging');
      tile.style.touchAction = 'none';
      try { tile.setPointerCapture(e.pointerId); } catch {}
    }, 180);
    _touchDrag = state;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!_touchDrag || e.pointerId !== _touchDrag.pointerId) return;
    const dx = e.clientX - _touchDrag.startX, dy = e.clientY - _touchDrag.startY;
    if (!_touchDrag.active) {
      if (Math.hypot(dx, dy) > 10) { clearTimeout(_touchDrag.holdTimer); _touchDrag = null; } // treat as a scroll
      return;
    }
    e.preventDefault();
    _touchDrag.tile.style.transform = `translate(${dx}px, ${dy}px)`;
    _touchDrag.tile.style.zIndex = '10';
    canvas.querySelectorAll('.wys-gal-item.drop-target').forEach((el) => el.classList.remove('drop-target'));
    const under = document.elementFromPoint(e.clientX, e.clientY)?.closest('.wys-gal-item');
    if (under && under !== _touchDrag.tile && Number(under.getAttribute('data-gal-i')) === _touchDrag.i) {
      under.classList.add('drop-target');
    }
  });
  function endTouchDrag(e) {
    if (!_touchDrag) return;
    clearTimeout(_touchDrag.holdTimer);
    const { tile, i, gi, active } = _touchDrag;
    tile.classList.remove('dragging');
    tile.style.transform = ''; tile.style.zIndex = ''; tile.style.touchAction = '';
    if (active) {
      const under = document.elementFromPoint(e.clientX, e.clientY)?.closest('.wys-gal-item');
      canvas.querySelectorAll('.wys-gal-item.drop-target').forEach((el) => el.classList.remove('drop-target'));
      if (under && Number(under.getAttribute('data-gal-i')) === i) {
        const targetGi = Number(under.getAttribute('data-gal-gi'));
        const b = _model?.content?.[i];
        if (b && Array.isArray(b.content) && targetGi !== gi) {
          galMove(b, gi, targetGi);
          render(); commit();
        }
      }
    }
    _touchDrag = null;
  }
  canvas.addEventListener('pointerup', endTouchDrag);
  canvas.addEventListener('pointercancel', endTouchDrag);

  function newBlock(type) {
    if (type === 'image') return { type: 'image', content: '', caption: '' };
    if (type === 'gallery') return { type: 'gallery', content: [], caption: '' };
    if (type === 'checklist') return { type: 'checklist', content: { items: [''] }, caption: '' };
    if (type === 'poll') return { type: 'poll', content: { question: '', options: [{ label: '', votes: 0 }, { label: '', votes: 0 }] } };
    if (type === 'link') return { type: 'link', content: '', url: '' };
    if (type === 'audio') return { type: 'audio', content: '', caption: '' };
    if (type === 'video') return { type: 'video', content: '', caption: '' };
    /* Хранится как video: сайту, переводам и экспорту не нужен ещё один тип
       блока, а mediaKind говорит редактору, какой вид показать. */
    if (type === 'gif') return { type: 'video', mediaKind: 'gif', content: '', caption: '', loop: true, muted: true };
    if (type === 'map') return { type: 'map', content: '' };
    if (type === 'header') return { type: 'header', content: '' };
    if (type === 'quote') return { type: 'quote', content: '' };
    if (type === 'note') return { type: 'note', content: '' };
    return { type: 'text', content: '' };
  }
  function changeBlockType(i, type) {
    const b = _model.content[i]; if (!b) return;
    const text = typeof b.content === 'string' ? b.content : (b.content && b.content.question) || '';
    const nb = newBlock(type);
    if (['text', 'header', 'quote', 'note'].includes(type)) nb.content = text;
    _model.content[i] = nb;
  }

  // ── image picker popover ──────────────────────────────────────────────────
  // Media library — cached list of previously uploaded images, so picking a
  // photo you already used doesn't mean re-uploading or hunting for its URL.
  let _mediaCache = null; // null = not fetched yet this session
  async function fetchMediaLibrary(force) {
    if (_mediaCache && !force) return _mediaCache;
    try {
      const pw = (typeof getAdminPassword === 'function') ? getAdminPassword() : '';
      const r = await fetch('https://api.eprisjournal.com/uploads-list', { headers: { 'X-Admin-Password': pw } });
      const d = await r.json();
      _mediaCache = (d.ok && Array.isArray(d.items)) ? d.items : [];
    } catch { _mediaCache = _mediaCache || []; }
    return _mediaCache;
  }

  // Uploads several files one after another (reusing the same compress+upload
  // path as single-image upload) and hands the caller the full URL list once
  // done, instead of forcing "+ фото" clicked N times for N photos.
  function openMultiImageUpload(onDone, triggerBtn) {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*'; input.multiple = true; input.hidden = true;
    document.body.appendChild(input);
    input.onchange = async () => {
      const files = Array.from(input.files || []);
      input.remove();
      if (!files.length) return;
      const label = triggerBtn ? triggerBtn.textContent : '';
      const urls = [];
      for (let idx = 0; idx < files.length; idx++) {
        if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = `Загрузка ${idx + 1}/${files.length}…`; }
        try { urls.push(await uploadImageReturnUrl(files[idx])); }
        catch (err) { showToast('error', `Не удалось загрузить "${files[idx].name}": ${err.message}`); }
      }
      if (triggerBtn) { triggerBtn.disabled = false; triggerBtn.textContent = label; }
      if (urls.length) onDone(urls);
    };
    input.click();
  }

  // multi:true switches the library grid from pick-and-close to a toggleable
  // multi-select with a "Готово (N)" confirm — used when adding to a gallery,
  // so picking 5 already-uploaded photos doesn't mean reopening this 5 times.
  function openImagePicker(onPick, opts) {
    const multi = !!(opts && opts.multi);
    const selected = new Set();
    closePopovers();
    const pop = document.createElement('div');
    pop.className = 'wys-pop wys-pop-img';
    pop.innerHTML = `<div class="wys-pop-head">${multi ? 'Добавить фото в галерею' : 'Изображение'}</div>
      <input class="wys-pop-input" placeholder="URL или imageSeed…" />
      <div class="wys-pop-actions">
        <button class="btn btn-sm" data-up>📁 Загрузить с ПК</button>
        <button class="btn btn-primary btn-sm" data-ok>${multi ? 'Добавить URL' : 'Применить'}</button>
        ${multi ? '<button class="btn btn-primary btn-sm" data-done disabled>Готово (0)</button>' : ''}
      </div>
      <input type="file" accept="image/*" hidden />
      <div class="wys-media-lib">
        <div class="wys-media-lib-head">
          <span>Медиатека${multi ? ' — клик отмечает, повторный клик снимает' : ''}</span>
          <label class="wys-media-filter"><input type="checkbox" data-unused-only> Только неиспользуемые</label>
          <button type="button" class="wys-media-refresh" data-refresh title="Обновить">↻</button>
        </div>
        <div class="wys-media-grid" data-grid><div class="wys-media-loading">Загружаю…</div></div>
      </div>`;
    document.body.appendChild(pop);
    positionCenter(pop);
    const inp = pop.querySelector('.wys-pop-input');
    const file = pop.querySelector('input[type=file]');
    const grid = pop.querySelector('[data-grid]');
    const unusedOnlyInp = pop.querySelector('[data-unused-only]');
    const doneBtn = pop.querySelector('[data-done]');
    const updateDoneBtn = () => { if (doneBtn) { doneBtn.textContent = `Готово (${selected.size})`; doneBtn.disabled = !selected.size; } };
    if (doneBtn) doneBtn.onclick = () => { closePopovers(); onPick(Array.from(selected)); };
    /* На телефоне автофокус сразу поднимает клавиатуру и закрывает кнопки окна. */
    if (!window.matchMedia('(hover: none)').matches) inp.focus();
    pop.querySelector('[data-ok]').onclick = () => {
      const v = inp.value.trim(); if (!v) return;
      if (multi) { selected.add(v); inp.value = ''; updateDoneBtn(); }
      else { closePopovers(); onPick(v); }
    };
    inp.onkeydown = (e) => { if (e.key === 'Enter') pop.querySelector('[data-ok]').click(); };
    pop.querySelector('[data-up]').onclick = () => file.click();
    file.onchange = async () => {
      const f = file.files && file.files[0]; if (!f) return;
      const btn = pop.querySelector('[data-up]'); btn.disabled = true; btn.textContent = 'Загрузка…';
      try {
        const url = await uploadImageReturnUrl(f);
        // Show the freshly uploaded file at the front of the library immediately.
        if (Array.isArray(_mediaCache)) _mediaCache.unshift({ name: f.name, url, mtime: Date.now(), size: f.size });
        if (multi) { selected.add(url); updateDoneBtn(); renderGrid(); }
        else { closePopovers(); onPick(url); }
      } catch (err) { showToast('error', 'Ошибка загрузки: ' + err.message); }
      finally { btn.disabled = false; btn.textContent = '📁 Загрузить с ПК'; }
    };

    async function renderGrid(force) {
      grid.innerHTML = '<div class="wys-media-loading">Загружаю…</div>';
      let items = await fetchMediaLibrary(force);
      const usageByUrl = new Map(items.map((it) => [it.url, countMediaUsage(it.url)]));
      if (unusedOnlyInp && unusedOnlyInp.checked) {
        items = items.filter((it) => (usageByUrl.get(it.url) || { count: 0 }).count === 0);
      }
      if (!items.length) {
        grid.innerHTML = _mediaCache && _mediaCache.length
          ? '<div class="wys-media-empty">Все фото используются — нет неиспользуемых.</div>'
          : '<div class="wys-media-empty">Пока нет загруженных фото — загрузите первое выше.</div>';
        return;
      }
      grid.innerHTML = items.map((it) => {
        const usage = usageByUrl.get(it.url) || { count: 0, refs: [] };
        const badgeText = usage.count ? `×${usage.count}` : 'не используется';
        const badgeTitle = usage.count
          ? usage.refs.map((r) => `${r.section}#${r.id} (${r.lang})`).join(', ')
          : 'Не используется в статьях, обзорах или галерее (Выпуски и Студия не проверяются)';
        const isSel = multi && selected.has(it.url);
        // /upload-delete is admin-only server-side (deploy-webhook.js resolveRole
        // check) — an editor pressing this would just get a 401, so the button
        // isn't offered. Checked per-cell at render time, not once at login,
        // because this grid re-renders on every media-picker open.
        const canDelete = getSessionRole() !== 'editor';
        const delBtn = canDelete
          ? `<button type="button" class="wys-media-del" data-name="${esc(it.name)}" data-url="${esc(it.url)}" title="Удалить с сервера">×</button>`
          : '';
        return `<div class="wys-media-cell"><button type="button" class="wys-media-item${isSel ? ' is-selected' : ''}" data-url="${esc(it.url)}" title="${esc(it.name)}"><img src="${esc(it.thumbUrl || it.url)}" loading="lazy" referrerpolicy="no-referrer" alt=""><span class="wys-media-usage${usage.count ? '' : ' zero'}" title="${esc(badgeTitle)}">${badgeText}</span>${isSel ? '<span class="wys-media-check">✓</span>' : ''}</button>${delBtn}</div>`;
      }).join('');
      grid.querySelectorAll('.wys-media-item').forEach((btn) => {
        btn.onclick = () => {
          const u = btn.getAttribute('data-url');
          if (multi) {
            if (selected.has(u)) selected.delete(u); else selected.add(u);
            btn.classList.toggle('is-selected');
            let check = btn.querySelector('.wys-media-check');
            if (selected.has(u) && !check) { check = document.createElement('span'); check.className = 'wys-media-check'; check.textContent = '✓'; btn.appendChild(check); }
            else if (!selected.has(u) && check) check.remove();
            updateDoneBtn();
          } else { closePopovers(); onPick(u); }
        };
      });
      grid.querySelectorAll('.wys-media-del').forEach((btn) => {
        btn.onclick = async (ev) => {
          ev.stopPropagation();
          const name = btn.getAttribute('data-name');
          const url = btn.getAttribute('data-url');
          const usage = usageByUrl.get(url) || { count: 0, refs: [] };
          const warning = usage.count
            ? `Используется (мест: ${usage.count}): ${escapeHtml(usage.refs.map((r) => `${r.section}#${r.id}`).join(', '))}.<br>Удаление приведёт к разбитым изображениям в этих записях.`
            : 'Фото не используется в статьях, обзорах или галерее.';
          if (!(await showConfirmModal(`Удалить «${escapeHtml(name)}» с сервера?`, warning, 'Удалить'))) return;
          btn.disabled = true;
          try {
            const pw = (typeof getAdminPassword === 'function') ? getAdminPassword() : '';
            const r = await fetch('https://api.eprisjournal.com/upload-delete', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-Admin-Password': pw },
              body: JSON.stringify({ name })
            });
            const d = await r.json().catch(() => ({}));
            if (!r.ok || !d.ok) throw new Error(d.error || `HTTP ${r.status}`);
            if (Array.isArray(_mediaCache)) _mediaCache = _mediaCache.filter((it) => it.name !== name);
            btn.closest('.wys-media-cell').remove();
            if (!grid.querySelector('.wys-media-cell')) grid.innerHTML = '<div class="wys-media-empty">Пока нет загруженных фото — загрузите первое выше.</div>';
          } catch (err) { btn.disabled = false; showToast('error', 'Не удалось удалить: ' + err.message); }
        };
      });
    }
    renderGrid(false);
    pop.querySelector('[data-refresh]').onclick = () => renderGrid(true);
    unusedOnlyInp && unusedOnlyInp.addEventListener('change', () => renderGrid(false));

    setTimeout(() => document.addEventListener('mousedown', outside), 0);
    function outside(ev) { if (!pop.contains(ev.target)) { closePopovers(); } }
    pop._outside = outside;
  }

  // ── block type menu ───────────────────────────────────────────────────────
  function openTypeMenu(anchor, onPick) {
    closePopovers();
    const pop = document.createElement('div');
    pop.className = 'wys-pop wys-pop-types';
    pop.innerHTML = BLOCK_TYPES.map((b) => `<button class="wys-type-item" data-t="${b.t}"><span class="wys-type-ic">${b.icon}</span>${b.label}</button>`).join('');
    document.body.appendChild(pop);
    const r = anchor.getBoundingClientRect();
    pop.style.top = (window.scrollY + r.bottom + 6) + 'px';
    pop.style.left = Math.min(window.scrollX + r.left, window.innerWidth - 240) + 'px';
    pop.querySelectorAll('.wys-type-item').forEach((btn) => { btn.onclick = () => { const t = btn.getAttribute('data-t'); closePopovers(); onPick(t); }; });
    setTimeout(() => document.addEventListener('mousedown', outside), 0);
    function outside(ev) { if (!pop.contains(ev.target) && ev.target !== anchor) closePopovers(); }
    pop._outside = outside;
  }

  function positionCenter(pop) {
    const w = pop.offsetWidth || 340;
    pop.style.top = (window.scrollY + Math.max(60, window.innerHeight * 0.08)) + 'px';
    pop.style.left = Math.max(10, window.innerWidth / 2 - w / 2) + 'px';
  }
  function closePopovers() { document.querySelectorAll('.wys-pop').forEach((p) => { if (p._outside) document.removeEventListener('mousedown', p._outside); p.remove(); }); }

  // ── inline selection toolbar (bold/italic/underline/strike/mark/code/link) ─
  const sel = document.createElement('div');
  sel.className = 'wys-seltool';
  sel.innerHTML = `
    <button data-cmd="bold" title="Жирный (Ctrl+B)"><b>B</b></button>
    <button data-cmd="italic" title="Курсив (Ctrl+I)"><i>I</i></button>
    <button data-cmd="underline" title="Подчёркнутый (Ctrl+U)"><u>U</u></button>
    <button data-cmd="strikeThrough" title="Зачёркнутый"><s>S</s></button>
    <span class="wys-seltool-sep"></span>
    <button data-cmd="mark" title="Выделение"><mark>M</mark></button>
    <button data-cmd="code" title="Код"><code>&lt;/&gt;</code></button>
    <span class="wys-seltool-sep"></span>
    <button data-cmd="link" title="Ссылка">🔗</button>`;
  document.body.appendChild(sel);

  // execCommand has no native 'mark'/'code' — wrap or unwrap the selection
  // in that tag ourselves. Toggling off works if the whole selection sits
  // inside a matching tag already.
  function toggleWrapTag(tagName) {
    const s2 = window.getSelection();
    if (!s2 || !s2.rangeCount || s2.isCollapsed) return;
    const range = s2.getRangeAt(0);
    let container = range.commonAncestorContainer;
    if (container.nodeType === 3) container = container.parentElement;
    const existing = container && container.closest && container.closest(tagName);
    if (existing) {
      const parent = existing.parentNode;
      while (existing.firstChild) parent.insertBefore(existing.firstChild, existing);
      parent.removeChild(existing);
      return;
    }
    const el = document.createElement(tagName);
    try {
      range.surroundContents(el);
    } catch {
      const frag = range.extractContents();
      el.appendChild(frag);
      range.insertNode(el);
    }
    const newRange = document.createRange();
    newRange.selectNodeContents(el);
    s2.removeAllRanges();
    s2.addRange(newRange);
  }

  sel.querySelectorAll('button').forEach((b) => {
    b.addEventListener('mousedown', (e) => {
      e.preventDefault();
      const cmd = b.getAttribute('data-cmd');
      if (cmd === 'link') { const url = prompt('URL ссылки:', 'https://'); if (url) document.execCommand('createLink', false, url); }
      else if (cmd === 'mark' || cmd === 'code') { toggleWrapTag(cmd); }
      else document.execCommand(cmd, false, null);
      const rt = document.activeElement && document.activeElement.closest('.wys-rt');
      if (rt) { const i = Number(rt.getAttribute('data-i')); if (_model && _model.content[i]) { _model.content[i].content = sanitizeInline(rt.innerHTML); scheduleCommit(); } }
    });
  });
  function updateSelTool() {
    const s = window.getSelection();
    if (!s || s.isCollapsed || !s.rangeCount) { sel.classList.remove('on'); return; }
    const node = s.anchorNode;
    const host = node && (node.nodeType === 1 ? node : node.parentElement);
    if (!host || !host.closest('.wys-rt')) { sel.classList.remove('on'); return; }
    const r = s.getRangeAt(0).getBoundingClientRect();
    if (!r.width) { sel.classList.remove('on'); return; }
    sel.classList.add('on');
    /* Панель не должна уезжать за край экрана: на телефоне выделение часто у
       левого края, а над первой строкой под шапкой места нет — тогда ниже. */
    const w = sel.offsetWidth || 270;
    const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), Math.max(8, window.innerWidth - w - 8));
    const above = r.top - 44;
    const top = above >= 8 ? above : r.bottom + 8;
    sel.style.top = (window.scrollY + top) + 'px';
    sel.style.left = (window.scrollX + left) + 'px';
  }
  document.addEventListener('selectionchange', () => { if (shell.classList.contains('on')) updateSelTool(); });
  document.addEventListener('mouseup', () => setTimeout(updateSelTool, 0));

  // ── metadata drawer ───────────────────────────────────────────────────────
  function renderDrawer() {
    if (!_model) return;
    const row = (label, field, val, ph) => `<label class="wys-meta-field"><span>${label}</span><input data-mfield="${field}" value="${esc(val || '')}" placeholder="${ph || ''}"></label>`;
    drawerBody.innerHTML =
      row('Категория', 'category', _model.category, 'Culture') +
      row('Подкатегория', 'subcategory', _model.subcategory, 'Feature') +
      `<div class="wys-meta-field" data-author-picker></div>` +
      row('Дата', 'date', _model.date, '2026') +
      row('imageSeed', 'imageSeed', _model.imageSeed, 'если URL пустой') +
      row('URL обложки', 'imageUrl', _model.imageUrl, 'https://…') +
      `<label class="wys-meta-field"><span>Теги (через запятую)</span><input data-mfield="tags" value="${esc((_model.tags || []).join(', '))}"></label>` +
      `<label class="wys-meta-check"><input type="checkbox" data-mdraft ${_model.draft ? 'checked' : ''}><span>Черновик — скрыт с сайта</span></label>` +
      /* Материал музыкального раздела — то же самое, что статья, тем же
         редактором: отличается только полкой, на которой лежит. Флаг уводит
         его из /articles в /music, адрес самого материала не меняется. */
      `<label class="wys-meta-check"><input type="checkbox" data-mdesk ${_model.desk === 'music' ? 'checked' : ''}><span>Раздел «Музыка» — материал уходит на /music</span></label>` +
      `<label class="wys-meta-field"><span>Отложенная публикация (скрыта до этого момента)</span><input type="datetime-local" data-mpublishat value="${esc(isoToLocalInput(_model.publishAt))}"></label>` +
      releaseSlotMarkup() +
      `<div class="wys-meta-field"><span>Просмотры</span><div class="wys-meta-views" data-views>…</div></div>`;
    const viewsEl = drawerBody.querySelector('[data-views]');
    if (viewsEl) fetchViewsMap().then((v) => { viewsEl.textContent = String(v[_model && _model.id] || 0); });
    drawerBody.querySelectorAll('input[data-mfield]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const f = inp.getAttribute('data-mfield');
        if (f === 'tags') _model.tags = inp.value.split(',').map((t) => t.trim()).filter(Boolean);
        else _model[f] = inp.value;
        scheduleCommit();
        if (['category', 'imageUrl', 'imageSeed', 'author', 'role', 'date', 'tags'].includes(f)) { clearTimeout(_reloadTimer); _reloadTimer = setTimeout(render, 400); }
      });
    });
    const draftInp = drawerBody.querySelector('[data-mdraft]');
    draftInp && draftInp.addEventListener('change', () => {
      if (draftInp.checked && !confirmUnpublishLive(_model, 'запись')) { draftInp.checked = false; return; }
      if (draftInp.checked) _model.draft = true; else delete _model.draft;
      if (!draftInp.checked) { stampReleaseDate(_model); showStampedDate(); }
      updateDraftBadge();
      scheduleCommit();
    });
    const deskInp = drawerBody.querySelector('[data-mdesk]');
    deskInp && deskInp.addEventListener('change', () => {
      if (deskInp.checked) _model.desk = 'music'; else delete _model.desk;
      scheduleCommit();
    });
    const pubInp = drawerBody.querySelector('[data-mpublishat]');
    pubInp && pubInp.addEventListener('change', () => {
      const v = pubInp.value; // local "YYYY-MM-DDTHH:mm" or ''
      const wasScheduled = isFutureRelease(_model);
      if (v) _model.publishAt = new Date(v).toISOString(); else delete _model.publishAt;
      if (v || wasScheduled || _model.draft) { stampReleaseDate(_model); showStampedDate(); }
      updateDraftBadge();
      scheduleCommit();
    });
    renderAuthorPicker();
    bindReleaseSlot(drawerBody, 'articles', _model, () => {
      scheduleCommit();
      renderDrawer();
      updateDraftBadge();
      clearTimeout(_reloadTimer); _reloadTimer = setTimeout(render, 400);
    });
  }

  function showStampedDate() {
    const field = drawerBody.querySelector('[data-mfield="date"]');
    if (!field || !_model) return;
    field.value = _model.date || '';
    clearTimeout(_reloadTimer); _reloadTimer = setTimeout(render, 400);
  }

  // ── author picker + inline author-card editor ─────────────────────────────
  // Authors live as a top-level `authors[]` array in the whole-file JSON (the
  // same store as issues/studio), NOT the per-entity /content/entity endpoint,
  // so we read/write them straight through the editor textarea.
  function authorsFromContent() {
    const cdata = parseEditorJsonSafe();
    const arr = cdata && Array.isArray(cdata.authors) ? cdata.authors : [];
    return { cdata, arr };
  }
  function persistAuthors(cdata) {
    editor.value = JSON.stringify(cdata, null, 2);
    updateEditorState();
  }
  function newAuthorId() {
    return 'author-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
  }
  // Denormalise the picked author into the plain author/role strings so old
  // renderers and search keep working even without resolving the card.
  function applyAuthorToModel(author) {
    if (author) {
      _model.authorId = author.id;
      _model.author = author.name || '';
      if (author.role) _model.role = author.role; else delete _model.role;
      // A co-author who becomes the byline author is no longer a co-author;
      // the rest stay in the byline after the new name.
      const coIds = (Array.isArray(_model.coAuthorIds) ? _model.coAuthorIds : []).filter((id) => id && id !== author.id);
      if (coIds.length) {
        _model.coAuthorIds = coIds;
        const names = readEditorAuthors().filter((a) => coIds.includes(a.id)).map((a) => a.name).filter(Boolean);
        if (names.length) _model.author = [author.name || '', ...names].filter(Boolean).join(' & ');
      } else delete _model.coAuthorIds;
    } else {
      delete _model.authorId;
    }
    scheduleCommit();
  }
  function renderAuthorPicker() {
    const host = drawerBody.querySelector('[data-author-picker]');
    if (!host) return;
    const { cdata, arr } = authorsFromContent();
    const selected = _model.authorId ? arr.find((a) => a.id === _model.authorId) : null;
    const manual = !_model.authorId;
    const opts = ['<option value="">— Вручную (без карточки автора) —</option>']
      .concat(arr.map((a) => `<option value="${esc(a.id)}"${a.id === _model.authorId ? ' selected' : ''}>${esc(a.name || '(без имени)')}${a.active === false ? ' — скрыт' : ''}</option>`))
      .join('');
    let html =
      `<span>Автор</span>` +
      `<select data-author-select style="width:100%">${opts}</select>`;
    if (manual) {
      html +=
        `<div style="margin-top:8px;display:grid;gap:6px">` +
        `<input data-author-manual-name value="${esc(_model.author || '')}" placeholder="Имя автора (текстом)">` +
        `<input data-author-manual-role value="${esc(_model.role || '')}" placeholder="Роль автора">` +
        `<button type="button" class="btn btn-sm" data-author-new>＋ Создать карточку автора</button>` +
        `</div>`;
    } else if (selected) {
      html +=
        `<div style="margin-top:8px;display:flex;align-items:center;gap:10px;padding:8px;border:1px solid rgba(0,0,0,0.12);border-radius:0">` +
        (selected.photoUrl
          ? `<img src="${esc(selected.photoUrl)}" alt="" style="width:40px;height:40px;object-fit:cover;flex:0 0 auto">`
          : `<div style="width:40px;height:40px;background:#d6d6d6;display:flex;align-items:center;justify-content:center;flex:0 0 auto">${esc((selected.name || '?').charAt(0))}</div>`) +
        `<div style="flex:1;min-width:0"><div style="font-weight:600">${esc(selected.name || '')}</div><div style="opacity:.6;font-size:12px">${esc(selected.role || '')}</div></div>` +
        `<button type="button" class="btn btn-sm" data-author-edit>✎</button>` +
        `<button type="button" class="btn btn-sm" data-author-new>＋</button>` +
        `</div>`;
    }
    host.innerHTML = html;

    const sel = host.querySelector('[data-author-select]');
    sel && sel.addEventListener('change', () => {
      const id = sel.value;
      if (!id) { applyAuthorToModel(null); }
      else { const a = arr.find((x) => x.id === id); applyAuthorToModel(a || null); }
      renderDrawer();
      clearTimeout(_reloadTimer); _reloadTimer = setTimeout(render, 400);
    });
    const mName = host.querySelector('[data-author-manual-name]');
    mName && mName.addEventListener('input', () => { _model.author = mName.value; scheduleCommit(); clearTimeout(_reloadTimer); _reloadTimer = setTimeout(render, 400); });
    const mRole = host.querySelector('[data-author-manual-role]');
    mRole && mRole.addEventListener('input', () => { _model.role = mRole.value; scheduleCommit(); });
    const editBtn = host.querySelector('[data-author-edit]');
    editBtn && editBtn.addEventListener('click', () => openAuthorEditor(selected));
    const newBtn = host.querySelector('[data-author-new]');
    newBtn && newBtn.addEventListener('click', () => openAuthorEditor(null));
  }
  // Modal-less inline editor for a single author card. `existing` = edit, null = create.
  function openAuthorEditor(existing) {
    const host = drawerBody.querySelector('[data-author-picker]');
    if (!host) return;
    const a = existing ? { ...existing } : { id: newAuthorId(), name: '', role: '', bio: '', photoUrl: '', website: '', instagram: '', active: true };
    const field = (label, key, ph) => `<label class="wys-meta-field"><span>${label}</span><input data-af="${key}" value="${esc(a[key] || '')}" placeholder="${ph || ''}"></label>`;
    host.innerHTML =
      `<div style="display:grid;gap:6px;padding:8px;border:1px solid rgba(0,0,0,0.12);border-radius:0">` +
      `<div style="font-weight:600">${existing ? 'Редактирование автора' : 'Новый автор'}</div>` +
      field('Имя', 'name', 'Имя автора') +
      field('Роль', 'role', 'Автор') +
      `<label class="wys-meta-field"><span>Био</span><textarea data-af="bio" rows="3" placeholder="Короткая биография">${esc(a.bio || '')}</textarea></label>` +
      `<div class="wys-meta-field"><span>Фото</span>` +
        `<div style="display:flex;align-items:center;gap:8px">` +
        `<div data-af-photo style="width:44px;height:44px;background:#d6d6d6;object-fit:cover;overflow:hidden;flex:0 0 auto">${a.photoUrl ? `<img src="${esc(a.photoUrl)}" style="width:100%;height:100%;object-fit:cover">` : ''}</div>` +
        `<button type="button" class="btn btn-sm" data-af-upload>Загрузить фото</button>` +
        `</div>` +
        `<input data-af="photoUrl" value="${esc(a.photoUrl || '')}" placeholder="URL фото" style="margin-top:6px">` +
      `</div>` +
      field('Website', 'website', 'https://…') +
      field('Instagram', 'instagram', '@handle') +
      `<label class="wys-meta-check"><input type="checkbox" data-af-active ${a.active !== false ? 'checked' : ''}><span>Активен (показывать)</span></label>` +
      `<div style="display:flex;gap:8px;margin-top:4px">` +
        `<button type="button" class="btn btn-primary btn-sm" data-af-save>Сохранить автора</button>` +
        `<button type="button" class="btn btn-sm" data-af-cancel>Отмена</button>` +
      `</div>` +
      `</div>`;

    host.querySelectorAll('[data-af]').forEach((inp) => {
      inp.addEventListener('input', () => {
        a[inp.getAttribute('data-af')] = inp.value;
        if (inp.getAttribute('data-af') === 'photoUrl') {
          const box = host.querySelector('[data-af-photo]');
          if (box) box.innerHTML = inp.value ? `<img src="${esc(inp.value)}" style="width:100%;height:100%;object-fit:cover">` : '';
        }
      });
    });
    const upBtn = host.querySelector('[data-af-upload]');
    upBtn && upBtn.addEventListener('click', () => {
      const fi = document.createElement('input');
      fi.type = 'file'; fi.accept = 'image/*';
      fi.onchange = async () => {
        const file = fi.files && fi.files[0];
        if (!file) return;
        upBtn.disabled = true; upBtn.textContent = 'Загрузка…';
        try {
          const url = await uploadImageReturnUrl(file);
          a.photoUrl = url;
          const urlInp = host.querySelector('[data-af="photoUrl"]');
          if (urlInp) urlInp.value = url;
          const box = host.querySelector('[data-af-photo]');
          if (box) box.innerHTML = `<img src="${esc(url)}" style="width:100%;height:100%;object-fit:cover">`;
        } catch (err) { showToast('error', 'Не удалось загрузить фото: ' + err.message); }
        finally { upBtn.disabled = false; upBtn.textContent = 'Загрузить фото'; }
      };
      fi.click();
    });
    host.querySelector('[data-af-cancel]').addEventListener('click', renderAuthorPicker);
    host.querySelector('[data-af-save]').addEventListener('click', () => {
      a.name = (a.name || '').trim();
      if (!a.name) { showToast('error', 'У автора должно быть имя.'); return; }
      const activeCb = host.querySelector('[data-af-active]');
      a.active = !!(activeCb && activeCb.checked);
      const { cdata } = authorsFromContent();
      if (!cdata) { showToast('error', 'Не удалось прочитать контент из редактора.'); return; }
      if (!Array.isArray(cdata.authors)) cdata.authors = [];
      const idx = cdata.authors.findIndex((x) => x.id === a.id);
      if (idx >= 0) cdata.authors[idx] = a; else cdata.authors.push(a);
      persistAuthors(cdata);
      applyAuthorToModel(a);
      renderDrawer();
      clearTimeout(_reloadTimer); _reloadTimer = setTimeout(render, 400);
    });
  }
  // datetime-local wants local wall-clock "YYYY-MM-DDTHH:mm"; we store ISO/UTC.
  function isoToLocalInput(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d)) return '';
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  }
  // Persistent chip in the toolbar so an editor always sees when the open
  // article is hidden from readers (draft or waiting for its publish moment).
  function updateDraftBadge() {
    let badge = document.getElementById('wysDraftBadge');
    const scheduled = _model && _model.publishAt && Date.parse(_model.publishAt) > Date.now();
    const on = _model && (_model.draft || scheduled);
    if (!on) { badge && badge.remove(); return; }
    if (!badge) {
      badge = document.createElement('span');
      badge.id = 'wysDraftBadge';
      badge.className = 'wys-draft-badge';
      const pill = document.getElementById('wysSaveState');
      if (pill && pill.parentNode) pill.parentNode.insertBefore(badge, pill);
      else return;
    }
    badge.textContent = _model.draft ? 'ЧЕРНОВИК' : ('ПУБЛИКАЦИЯ ' + new Date(_model.publishAt).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }));
    badge.title = _model.draft ? 'Статья скрыта с сайта' : 'Статья появится на сайте в указанное время';
  }
  metaBtn && (metaBtn.onclick = () => { renderDrawer(); drawer.hidden = false; });
  drawerClose && (drawerClose.onclick = () => { drawer.hidden = true; });

  // ── device toggle ─────────────────────────────────────────────────────────
  let _mobile = false;
  deviceBtn && (deviceBtn.onclick = () => { _mobile = !_mobile; canvas.classList.toggle('mobile', _mobile); deviceBtn.textContent = _mobile ? '🖥️' : '📱'; });

  // The top button opens the real public page. It never switches to a second
  // editor: the canvas above is the only place to write an article.
  /* ССЫЛКА СТРОИЛАСЬ НЕ ТОЙ ФУНКЦИЕЙ.
     slugifySeed сделана для imageSeed и обрезает результат до 48 символов —
     разумно для имени файла, разрушительно для URL. Сайт ищет статью по
     полному слагу (generateSlug в App.tsx, без обрезки) и по числовому id;
     обрезанного варианта в его SLUG_MAP нет и быть не может. На заголовке
     длиннее ~40 знаков после чистки кнопка открывала «материал не найден» —
     воспроизведено на статье #26, слаг обрезался на «-t» посреди «they-share».
     Числовой id сайт резолвит напрямую, минуя слаг: это надёжный путь,
     который не зависит от повторения чужого алгоритма нарезки текста. */
  openPageBtn?.addEventListener('click', () => {
    if (!_model) return;
    window.open(`/article/${_ctx.id}/`, '_blank', 'noopener,noreferrer');
  });

  // ── react to selection changes from the classic toolbar ───────────────────
  ['visualSection', 'visualEntry', 'visualLang'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', scheduleReload);
  });
  // initial + when content tab shown
  document.querySelector('[data-tab="content"]')?.addEventListener('click', () => setTimeout(reload, 200));
  setTimeout(reload, 900);
  // The global toolbar needs this exact canvas flush before it touches the
  // canonical JSON. Returning false when the canvas is inactive prevents a
  // review or classic entry from being overwritten by an unrelated model.
  window._wysFlush = () => {
    if (!shell.classList.contains('on') || visualSectionSelect.value !== 'articles' || _ctx.section !== 'articles') return false;
    clearTimeout(_commitTimer);
    return flushLocal();
  };
  window._wysReload = reload;
  // Shared with initReviewCanvas below — same media library, same picker UX.
  window._wysOpenImagePicker = openImagePicker;
})();


// ═══════════════════════════════════════════════════════════════════════════
// ── REVIEW CANVAS — same live-editing pattern as EPRIS Studio, for Reviews ──
// Reviews have a fixed field schema (no block array), and — unlike article
// blocks — title/subject/verdict/content render on the site as PLAIN TEXT
// (`{review.content}`, not dangerouslySetInnerHTML), so this canvas edits
// via .textContent, never innerHTML/rich-text.
// ═══════════════════════════════════════════════════════════════════════════
(function initReviewCanvas() {
  const shell     = document.getElementById('revWysShell');
  const canvas    = document.getElementById('revCanvas');
  const saveState = document.getElementById('revSaveState');
  const undoBtn   = document.getElementById('revUndoBtn');
  const redoBtn   = document.getElementById('revRedoBtn');
  const structureBtn = document.getElementById('revStructureBtn');
  const previewBtn = document.getElementById('revPreviewBtn');
  const copyUrlBtn = document.getElementById('revCopyUrlBtn');
  const metaBtn   = document.getElementById('revMetaBtn');
  const drawer    = document.getElementById('revMetaDrawer');
  const drawerClose = document.getElementById('revMetaClose');
  const drawerBody  = document.getElementById('revMetaBody');
  if (!shell || !canvas) return;
  window.__reviewEditorActive = false;

  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const clone = (o) => JSON.parse(JSON.stringify(o));

  let _model = null;
  let _id = 0;
  let _lang = DEFAULT_LANGUAGE;
  let _commitTimer = null, _publishTimer = null, _reloadTimer = null, _suspendReload = false;
  let _publishing = false, _publishQueued = false, _errorRetries = 0;
  let _history = [], _historyIdx = -1, _restoringHistory = false;

  function imgUrl(src) {
    if (!src) return '';
    const s = String(src).trim();
    if (!s) return '';
    if (typeof resolveBlockImageUrl === 'function') { const r = resolveBlockImageUrl(s); if (r) return r; }
    return s.startsWith('http') ? s : '';
  }
  function newReviewBlock(type) {
    if (type === 'header') return { type, content: 'Новый заголовок', level: 2 };
    if (type === 'quote') return { type, content: 'Цитата или важное наблюдение.' };
    if (type === 'image') return { type, content: '', caption: '' };
    if (type === 'gallery') return { type, content: [], caption: '' };
    if (type === 'video') return { type, content: '', caption: '' };
    if (type === 'link') return { type, content: 'Название ссылки', url: '' };
    if (type === 'checklist') return { type, content: { items: ['Новый пункт'] } };
    return { type: 'text', content: 'Новый абзац.' };
  }
  function ensureReviewBlocks() {
    if (!_model) return [];
    if (Array.isArray(_model.content)) return _model.content;
    const text = String(_model.content || '').trim();
    _model.content = text ? text.split(/\n{2,}/).map((paragraph) => ({ type: 'text', content: paragraph.trim() })).filter((b) => b.content) : [];
    return _model.content;
  }
  function renderReviewBlock(block, index) {
    const type = block.type || 'text';
    const label = ({ text: 'Текст', header: 'Заголовок', quote: 'Цитата', image: 'Фото', gallery: 'Галерея', video: 'Видео', link: 'Ссылка', checklist: 'Чек‑лист' })[type] || type;
    const total = ensureReviewBlocks().length;
    const controls = `<div class="wys-review-block-controls">
      <button type="button" class="wys-review-block-grip" draggable="true" data-review-drag="${index}" aria-label="Перетащить блок ${index + 1}" title="Перетащить блок">⠿</button>
      <span class="wys-review-block-number">${String(index + 1).padStart(2, '0')}</span>
      <span class="wys-review-block-name">${label}</span>
      <span class="wys-review-block-spacer"></span>
      <span class="wys-review-block-move-group" aria-label="Порядок блока">
        <button type="button" class="wys-review-block-move" data-wys-act="block-top" data-bi="${index}" aria-label="Переместить в начало" title="В начало" ${index === 0 ? 'disabled' : ''}>⇡</button>
        <button type="button" class="wys-review-block-move" data-wys-act="block-up" data-bi="${index}" aria-label="Переместить выше" title="Выше (Alt + ↑)" ${index === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="wys-review-block-move" data-wys-act="block-down" data-bi="${index}" aria-label="Переместить ниже" title="Ниже (Alt + ↓)" ${index === total - 1 ? 'disabled' : ''}>↓</button>
        <button type="button" class="wys-review-block-move" data-wys-act="block-bottom" data-bi="${index}" aria-label="Переместить в конец" title="В конец" ${index === total - 1 ? 'disabled' : ''}>⇣</button>
      </span>
      <button type="button" class="wys-review-block-delete" data-wys-act="block-del" data-bi="${index}" aria-label="Удалить блок" title="Удалить блок">×</button>
    </div>`;
    if (type === 'image') return `<section class="wys-review-block" data-review-block="${index}">${controls}<div style="display:flex;gap:6px;align-items:center;margin-bottom:4px"><input data-wys="block-media" data-bi="${index}" value="${esc(block.content || '')}" placeholder="URL фото" style="flex:1"><button type="button" class="btn btn-sm" data-wys-act="block-img-upload" data-bi="${index}" style="white-space:nowrap">${adminIcon('upload')}<span class="btn-label">Загрузить</span></button></div><input data-wys="block-caption" data-bi="${index}" value="${esc(block.caption || '')}" placeholder="Подпись (необязательно)"></section>`;
    /* Видео и гифка в обзоре: до сих пор здесь было только поле «URL
       YouTube/Vimeo» — файл с телефона или компьютера вставить было нечем, и
       редакция несла ролики в блок фото, где они не показывались вовсе. */
    if (type === 'video') {
      const vurl = String(block.content || '');
      const isFile = /[.](?:mp4|webm|ogv|ogg)(?:$|[?#])/i.test(vurl);
      const preview = isFile
        ? `<div class="wys-review-video-preview">${videoPreviewHtml(vurl, block.videoWebm, block.poster, 'max-width:100%;max-height:170px;display:block')}</div>`
        : '';
      return `<section class="wys-review-block" data-review-block="${index}">${controls}
        <div style="display:flex;gap:6px;align-items:center;margin-bottom:4px">
          <input data-wys="block-media" data-bi="${index}" value="${esc(vurl)}" placeholder="URL YouTube/Vimeo или загруженный файл" style="flex:1">
          <button type="button" class="btn btn-sm" data-wys-act="block-video-upload" data-bi="${index}" style="white-space:nowrap">${adminIcon('upload')}<span class="btn-label">Видео или GIF</span></button>
        </div>
        ${preview}
        <input data-wys="block-caption" data-bi="${index}" value="${esc(block.caption || '')}" placeholder="Подпись (необязательно)" style="margin-top:7px"></section>`;
    }
    if (type === 'gallery') return `<section class="wys-review-block" data-review-block="${index}">${controls}<textarea data-wys="block-gallery" data-bi="${index}" placeholder="По одному URL фото на строку">${esc(Array.isArray(block.content) ? block.content.join('\n') : '')}</textarea><input data-wys="block-caption" data-bi="${index}" value="${esc(block.caption || '')}" placeholder="Общая подпись (необязательно)" style="margin-top:7px"></section>`;
    if (type === 'link') return `<section class="wys-review-block" data-review-block="${index}">${controls}<input data-wys="block-content" data-bi="${index}" value="${esc(block.content || '')}" placeholder="Текст ссылки"><input data-wys="block-url" data-bi="${index}" value="${esc(block.url || '')}" placeholder="https://…" style="margin-top:7px"></section>`;
    if (type === 'checklist') return `<section class="wys-review-block" data-review-block="${index}">${controls}<textarea data-wys="block-checklist" data-bi="${index}" placeholder="Один пункт на строку">${esc(block.content?.items?.join('\n') || '')}</textarea></section>`;
    return `<section class="wys-review-block" data-review-block="${index}">${controls}<div class="wys-ce" contenteditable="true" data-wys="block-content" data-bi="${index}" data-empty="Введите текст…">${esc(block.content || '')}</div></section>`;
  }

  // ── load / show-hide ────────────────────────────────────────────────────
  function reload() {
    if (_suspendReload) return;
    const section = visualSectionSelect.value;
    if (section !== 'reviews') { shell.classList.remove('on'); window.__reviewEditorActive = false; return; }
    const data = readEditorJson();
    if (!data) { shell.classList.remove('on'); window.__reviewEditorActive = false; return; }
    const lang = visualLangSelect.value || DEFAULT_LANGUAGE;
    const arr = getSectionArray(data, section, lang, false);
    const id = Number(visualEntrySelect.value);
    const entry = arr.find((e) => Number(e.id) === id);
    shell.classList.add('on');
    contentTab?.classList.add('is-live-editor');
    if (!classicEls().every((el) => el.style.display === 'none')) classicEls().forEach((el) => (el.style.display = 'none'));
    if (!entry) {
      window.__reviewEditorActive = false;
      canvas.innerHTML = '<div class="wys-empty"><div class="wys-empty-icon">✦</div><p>Выберите обзор в списке сверху или создайте новый.</p></div>';
      return;
    }
    _id = id;
    _lang = lang;
    _model = clone(entry);
    window.__reviewEditorActive = true;
    render();
    resetHistory(_model);
    updateDraftBadge();
  }
  function scheduleReload() { clearTimeout(_reloadTimer); _reloadTimer = setTimeout(reload, 140); }
  const CLASSIC = ['editorSplit', 'commandCenter', 'stats'];
  const classicEls = () => CLASSIC.map((id) => document.getElementById(id)).filter(Boolean);
  const contentTab = document.getElementById('tab-content');

  // ── metadata drawer (draft / scheduled publish) ────────────────────────────
  // Reviews only need draft+publishAt+desk here — category/author/etc are
  // already inline-editable directly on the canvas, unlike articles.
  function showStampedDate() {
    // у обзора дата не вынесена в шторку: она сохранится вместе с записью
  }

  function renderReviewDrawer() {
    if (!_model) return;
    drawerBody.innerHTML =
      `<label class="wys-meta-check"><input type="checkbox" data-mdraft ${_model.draft ? 'checked' : ''}><span>Черновик — скрыт с сайта</span></label>` +
      /* Тот же флаг, что у статьи (app.js:20528) — тот же смысл: обзор не
         меняет адрес и редактор, просто уходит с /reviews на /music. */
      `<label class="wys-meta-check"><input type="checkbox" data-mdesk ${_model.desk === 'music' ? 'checked' : ''}><span>Раздел «Музыка» — обзор уходит на /music</span></label>` +
      `<label class="wys-meta-field"><span>Отложенная публикация (скрыта до этого момента)</span><input type="datetime-local" data-mpublishat value="${esc(isoToLocalInput(_model.publishAt))}"></label>` +
      releaseSlotMarkup();
    const draftInp = drawerBody.querySelector('[data-mdraft]');
    draftInp && draftInp.addEventListener('change', () => {
      if (draftInp.checked && !confirmUnpublishLive(_model, 'запись')) { draftInp.checked = false; return; }
      if (draftInp.checked) _model.draft = true; else delete _model.draft;
      if (!draftInp.checked) { stampReleaseDate(_model); showStampedDate(); }
      updateDraftBadge();
      scheduleCommit();
    });
    const deskInp = drawerBody.querySelector('[data-mdesk]');
    deskInp && deskInp.addEventListener('change', () => {
      if (deskInp.checked) _model.desk = 'music'; else delete _model.desk;
      scheduleCommit();
    });
    const pubInp = drawerBody.querySelector('[data-mpublishat]');
    pubInp && pubInp.addEventListener('change', () => {
      const v = pubInp.value;
      const wasScheduled = isFutureRelease(_model);
      if (v) _model.publishAt = new Date(v).toISOString(); else delete _model.publishAt;
      if (v || wasScheduled || _model.draft) { stampReleaseDate(_model); showStampedDate(); }
      updateDraftBadge();
      scheduleCommit();
    });
    bindReleaseSlot(drawerBody, 'reviews', _model, () => {
      scheduleCommit();
      renderReviewDrawer();
      updateDraftBadge();
    });
  }
  function updateDraftBadge() {
    let badge = document.getElementById('revDraftBadge');
    const scheduled = _model && _model.publishAt && Date.parse(_model.publishAt) > Date.now();
    const on = _model && (_model.draft || scheduled);
    if (!on) { badge && badge.remove(); return; }
    if (!badge) {
      badge = document.createElement('span');
      badge.id = 'revDraftBadge';
      badge.className = 'wys-draft-badge';
      if (saveState && saveState.parentNode) saveState.parentNode.insertBefore(badge, saveState);
      else return;
    }
    badge.textContent = _model.draft ? 'ЧЕРНОВИК' : ('ПУБЛИКАЦИЯ ' + new Date(_model.publishAt).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }));
    badge.title = _model.draft ? 'Обзор скрыт с сайта' : 'Обзор появится на сайте в указанное время';
  }
  metaBtn && (metaBtn.onclick = () => { renderReviewDrawer(); drawer.hidden = false; });
  drawerClose && (drawerClose.onclick = () => { drawer.hidden = true; });

  // ── history ──────────────────────────────────────────────────────────────
  const HISTORY_CAP = 60;
  function resetHistory(model) { _history = [clone(model)]; _historyIdx = 0; updateHistoryButtons(); }
  function pushHistory() {
    if (_restoringHistory || !_model) return;
    _history = _history.slice(0, _historyIdx + 1);
    _history.push(clone(_model));
    if (_history.length > HISTORY_CAP) _history.shift();
    _historyIdx = _history.length - 1;
    updateHistoryButtons();
  }
  function updateHistoryButtons() {
    if (undoBtn) undoBtn.disabled = _historyIdx <= 0;
    if (redoBtn) redoBtn.disabled = _historyIdx >= _history.length - 1;
  }
  function undo() { if (_historyIdx <= 0) return; _historyIdx -= 1; restoreHistoryStep(); }
  function redo() { if (_historyIdx >= _history.length - 1) return; _historyIdx += 1; restoreHistoryStep(); }
  function restoreHistoryStep() {
    _restoringHistory = true;
    _model = clone(_history[_historyIdx]);
    render(); flushLocal(); armPublish(900); setSave('saved'); updateHistoryButtons();
    _restoringHistory = false;
  }
  document.addEventListener('keydown', (e) => {
    if (!shell.classList.contains('on')) return;
    if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z') return;
    if (!canvas.contains(document.activeElement) && document.activeElement !== document.body) return;
    e.preventDefault();
    if (e.shiftKey) redo(); else undo();
  });
  undoBtn?.addEventListener('click', undo);
  redoBtn?.addEventListener('click', redo);
  structureBtn?.addEventListener('click', () => {
    if (!_model) return;
    const blocks = ensureReviewBlocks();
    blocks.push(
      { type: 'header', content: 'FIRST IMPRESSION', level: 2 }, { type: 'text', content: 'What stays with you after the first encounter?' },
      { type: 'header', content: 'DETAILS THAT MATTER', level: 2 }, { type: 'text', content: 'Describe the material, rhythm, service or object in concrete terms.' },
      { type: 'header', content: 'IN CONTEXT', level: 2 }, { type: 'text', content: 'Place the subject in its cultural or local context.' },
      { type: 'header', content: 'WHO IT IS FOR', level: 2 }, { type: 'text', content: 'A concise editorial recommendation.' },
    );
    render(); commit();
    const body = canvas.querySelector('[data-wys="content-plain"]');
    body?.focus();
  });
  previewBtn?.addEventListener('click', () => {
    if (!_model) return;
    window.open(`/review/${_id}`, '_blank', 'noopener,noreferrer');
  });
  copyUrlBtn?.addEventListener('click', async () => {
    if (!_model) return;
    const url = `${window.location.origin}/review/${_id}`;
    try { await navigator.clipboard.writeText(url); if (typeof showToast === 'function') showToast('Ссылка на обзор скопирована', 'success'); }
    catch { window.prompt('Скопируйте ссылку:', url); }
  });

  // ── commit / publish (same pattern as the article canvas) ─────────────────
  function scheduleCommit() { setSave('editing'); clearTimeout(_commitTimer); _commitTimer = setTimeout(commit, 450); }
  function commit() { if (!flushLocal()) return; _errorRetries = 0; armPublish(2600); setSave('saved'); pushHistory(); }
  function flushLocal() {
    if (!_model) return false;
    const data = parseEditorJsonSafe();
    if (!data) return false;
    const arr = getSectionArray(data, 'reviews', _lang, _lang !== DEFAULT_LANGUAGE);
    const idx = arr.findIndex((e) => Number(e.id) === _id);
    const clean = clone(_model);
    if (idx >= 0) arr[idx] = clean; else arr.push(clean);
    _suspendReload = true;
    editor.value = JSON.stringify(data, null, 2);
    try { updateStats(data); } catch {}
    try { updateEditorState(); } catch {}
    try { saveDraft(); } catch {}
    setTimeout(() => { _suspendReload = false; }, 60);
    return true;
  }
  function armPublish(delay) { clearTimeout(_publishTimer); _publishTimer = setTimeout(publishSilently, delay); }
  async function publishSilently(snapshot = null, context = null) {
    if (!snapshot) {
      if (!_model) return;
      clearTimeout(_commitTimer);
      flushLocal();
      snapshot = clone(_model);
      context = { section: 'reviews', lang: _lang, id: _id };
    }
    if (_publishing) { _publishQueued = { snapshot, context }; return; }
    const pw = (typeof getAdminPassword === 'function') ? getAdminPassword() : '';
    if (!pw) { setSave('nopw'); return; }
    _publishing = true;
    setSave('publishing');
    try {
      await saveEntityToServer(context.section, context.lang, snapshot);
      lastSyncedTime = new Date();
      try { updateLastSyncedBadge(); } catch {}
      setSave('published'); _errorRetries = 0;
    } catch (e) {
      _errorRetries += 1;
      if (_errorRetries <= 5) { setSave('error'); armPublish(4000); }
      else { setSave('error-final'); }
    } finally {
      _publishing = false;
      if (_publishQueued) {
        const queued = _publishQueued;
        _publishQueued = false;
        publishSilently(queued.snapshot, queued.context);
      }
    }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && _model) publishSilently(); });
  function setSave(s) {
    if (!saveState) return;
    const labels = { editing: t('autosave.editing'), saved: t('autosave.saved'), publishing: t('autosave.publishing'), published: t('autosave.published'), error: t('autosave.error'), 'error-final': t('autosave.errorFinal'), nopw: t('autosave.nopw') };
    saveState.textContent = labels[s] || labels.saved;
    saveState.className = 'wys-save-state ' + s;
  }

  // ── render ───────────────────────────────────────────────────────────────
  function render() {
    if (!_model) return;
    const r = _model;
    const img = imgUrl(r.imageUrl);
    let h = '<article class="wys-article wys-review">';

    h += `<div class="wys-hero wys-review-hero" data-wys-act="hero">`;
    h += img ? `<img src="${esc(img)}" referrerpolicy="no-referrer" alt="">` : '<div class="wys-hero-empty">Нажмите, чтобы добавить обложку</div>';
    h += '<span class="wys-hero-edit">✎ Обложка</span></div>';

    h += '<div class="wys-review-top">';
    h += `<span class="wys-ce wys-kicker" contenteditable="true" data-wys="category" data-empty="Категория">${esc(r.category || '')}</span>`;
    h += '<label class="wys-review-featured"><input type="checkbox" data-wys-act="featured"' + (r.featured ? ' checked' : '') + '> Featured — идёт первым в разделе и помечен в надзаголовке</label>';
    h += '</div>';

    h += `<h1 class="wys-title wys-ce" contenteditable="true" data-wys="title-plain" data-empty="Заголовок обзора…">${esc(r.title || '')}</h1>`;
    h += `<p class="wys-excerpt wys-ce" contenteditable="true" data-wys="subject-plain" data-empty="Что рецензируем — название заведения/продукта/книги…">${esc(r.subject || '')}</p>`;
    h += `<blockquote class="wys-review-verdict wys-ce" contenteditable="true" data-wys="verdict-plain" data-empty="Вердикт одной фразой (необязательно)…">${esc(r.verdict || '')}</blockquote>`;
    const blocks = Array.isArray(r.content) ? r.content : null;
    h += blocks
      ? `<div class="wys-review-blocks">${blocks.map((block, index) => renderReviewBlock(block, index)).join('')}</div>`
      : `<div class="wys-p wys-ce" contenteditable="true" data-wys="content-plain" data-empty="Текст обзора…" style="margin:16px 0">${esc(r.content || '').replace(/\n/g, '<br>')}</div>`;

    h += '<div class="wys-review-proscons">';
    h += renderChipList('pros', r.pros || [], 'Плюсы', '+');
    h += renderChipList('cons', r.cons || [], 'Минусы', '−');
    h += '</div>';

    h += '<div class="wys-review-meta-row">';
    h += `<span class="wys-ce wys-meta-item" contenteditable="true" data-wys="meta-plain" data-empty="Мета (напр. цена, сайт)">${esc(r.meta || '')}</span>`;
    h += '<span class="wys-meta-dot"></span>';
    h += `<span class="wys-ce wys-meta-item" contenteditable="true" data-wys="author-plain" data-empty="Автор">${esc(r.author || '')}</span>`;
    h += '<span class="wys-meta-dot"></span>';
    h += `<span class="wys-ce wys-meta-item" contenteditable="true" data-wys="date-plain" data-empty="Дата">${esc(r.date || '')}</span>`;
    h += '</div>';

    h += renderReviewAuthorFooter();

    h += '</article>';
    canvas.innerHTML = h;
    applyEmptyStates();
    bindReviewAuthorFooter();
  }

  function reviewAuthorsFromContent() {
    const data = parseEditorJsonSafe();
    return Array.isArray(data?.authors)
      ? data.authors.filter((author) => author && author.id).slice().sort((a, b) => String(a.name || a.id).localeCompare(String(b.name || b.id), 'ru'))
      : [];
  }

  function renderReviewAuthorFooter() {
    const authors = reviewAuthorsFromContent();
    const selected = _model.authorId ? authors.find((author) => author.id === _model.authorId) : null;
    const options = ['<option value="">— Вручную, без карточки автора —</option>']
      .concat(authors.map((author) => `<option value="${esc(author.id)}"${author.id === _model.authorId ? ' selected' : ''}>${esc(author.name || author.id)}${author.active === false ? ' · скрыт в команде' : ''}</option>`))
      .join('');
    const avatar = selected?.photoUrl
      ? `<img src="${esc(selected.photoUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
      : `<span aria-hidden="true">${esc((selected?.name || _model.author || '?').trim().charAt(0).toUpperCase() || '?')}</span>`;
    return `<section class="registry-author-block wys-author-footer" data-review-author-footer>
      <div class="registry-author-heading">
        <span>Перед публикацией</span>
        <strong>Автор обзора</strong>
        <p>Выберите автора из реестра. Подпись будет показана у обзора, а связь с карточкой сохранится для перевода и последующих правок.</p>
      </div>
      <div class="registry-author-grid">
        <label class="registry-author-select"><span>Автор из реестра</span><select data-review-author-footer-select>${options}</select></label>
        <div class="registry-author-summary">
          <div class="registry-author-avatar">${avatar}</div>
          <div>${selected ? `${esc(selected.name || '')}${selected.role ? `<small>${esc(selected.role)}</small>` : ''}` : '<span class="registry-author-empty">Карточка автора пока не выбрана</span>'}</div>
        </div>
        <label><span>Имя в публикации</span><input data-review-author-footer-name value="${esc(_model.author || '')}" placeholder="Имя автора"></label>
        <label><span>Роль / credit</span><input data-review-author-footer-role value="${esc(_model.role || '')}" placeholder="Автор, критик, фотограф…"></label>
      </div>
    </section>`;
  }

  function bindReviewAuthorFooter() {
    const footer = canvas.querySelector('[data-review-author-footer]');
    if (!footer || !_model) return;
    const select = footer.querySelector('[data-review-author-footer-select]');
    select?.addEventListener('change', () => {
      const author = reviewAuthorsFromContent().find((item) => item.id === select.value);
      if (author) {
        _model.authorId = author.id;
        _model.author = author.name || '';
        if (author.role) _model.role = author.role; else delete _model.role;
      } else {
        delete _model.authorId;
      }
      render();
      scheduleCommit();
    });
    const name = footer.querySelector('[data-review-author-footer-name]');
    name?.addEventListener('input', () => {
      _model.author = name.value;
      delete _model.authorId;
      scheduleCommit();
    });
    const role = footer.querySelector('[data-review-author-footer-role]');
    role?.addEventListener('input', () => {
      _model.role = role.value;
      scheduleCommit();
    });
  }

  function renderChipList(field, items, label, sign) {
    let h = `<div class="wys-review-proscol wys-review-${field}"><p class="wys-review-proscol-label">${label}</p>`;
    items.forEach((it, ci) => {
      h += `<div class="wys-review-chip"><span class="wys-review-chip-sign">${sign}</span><input class="wys-inline-input" data-wys="${field}-item" data-ci="${ci}" value="${esc(it)}" placeholder="…"><button type="button" class="wys-mini-x" data-wys-act="${field}-del" data-ci="${ci}">×</button></div>`;
    });
    h += `<button type="button" class="wys-gal-add" data-wys-act="${field}-add">+ пункт</button></div>`;
    return h;
  }

  function applyEmptyStates() {
    canvas.querySelectorAll('[data-empty]').forEach((el) => {
      const upd = () => el.classList.toggle('is-empty', !el.textContent.trim());
      upd();
      el._revEmpty || (el.addEventListener('input', upd), (el._revEmpty = true));
    });
  }

  // ── edits ────────────────────────────────────────────────────────────────
  /* A review body is a single plain-text field, but it is a paragraph or three
     of prose, so it has to be able to hold a line break. textContent cannot:
     it glues <div>a</div><div>b</div> into "ab", which is exactly what pressing
     Enter here produced — two paragraphs run together with not even a space
     between them. Walk the node tree instead and turn <br>, and the edge of
     every block the browser invented, into a real newline.

     Only the body reads this way. A title or a date is one line by definition
     and should keep collapsing anything pasted into it. */
  function plainWithBreaks(el) {
    let out = '';
    const walk = (node) => {
      node.childNodes.forEach((ch) => {
        if (ch.nodeType === 3) { out += ch.textContent; return; }
        if (ch.nodeType !== 1) return;
        if (ch.tagName === 'BR') { out += '\n'; return; }
        const isBlock = /^(DIV|P|LI|BLOCKQUOTE)$/.test(ch.tagName);
        if (isBlock && out && !/\n$/.test(out)) out += '\n';
        walk(ch);
        if (isBlock && out && !/\n$/.test(out)) out += '\n';
      });
    };
    walk(el);
    return out.replace(/\n{3,}/g, '\n\n').replace(/[ \t]+\n/g, '\n').replace(/\s+$/, '');
  }

  canvas.addEventListener('input', (e) => {
    const el = e.target.closest('[data-wys]');
    if (!el || !_model) return;
    const field = el.getAttribute('data-wys');
    const val = el.tagName === 'INPUT'
      ? el.value
      : (field === 'content-plain' ? plainWithBreaks(el) : el.textContent);

    if (field === 'title-plain') _model.title = val;
    else if (field === 'subject-plain') _model.subject = val;
    else if (field === 'verdict-plain') _model.verdict = val;
    else if (field === 'content-plain') _model.content = val;
    else if (field === 'category') _model.category = val;
    else if (field === 'meta-plain') _model.meta = val;
    else if (field === 'author-plain') { _model.author = val; delete _model.authorId; }
    else if (field === 'date-plain') _model.date = val;
    else if (field === 'block-content') { const block = ensureReviewBlocks()[Number(el.getAttribute('data-bi'))]; if (block) block.content = val; }
    else if (field === 'block-media') { const block = ensureReviewBlocks()[Number(el.getAttribute('data-bi'))]; if (block) block.content = val; }
    else if (field === 'block-caption') { const block = ensureReviewBlocks()[Number(el.getAttribute('data-bi'))]; if (block) block.caption = val; }
    else if (field === 'block-url') { const block = ensureReviewBlocks()[Number(el.getAttribute('data-bi'))]; if (block) block.url = val; }
    else if (field === 'block-gallery') { const block = ensureReviewBlocks()[Number(el.getAttribute('data-bi'))]; if (block) block.content = val.split('\n').map((url) => url.trim()).filter(Boolean); }
    else if (field === 'block-checklist') { const block = ensureReviewBlocks()[Number(el.getAttribute('data-bi'))]; if (block) block.content = { items: val.split('\n').map((item) => item.trim()).filter(Boolean) }; }
    else if (field === 'pros-item') { const ci = Number(el.getAttribute('data-ci')); if (_model.pros) _model.pros[ci] = val; }
    else if (field === 'cons-item') { const ci = Number(el.getAttribute('data-ci')); if (_model.cons) _model.cons[ci] = val; }
    scheduleCommit();
  });

  canvas.addEventListener('change', (e) => {
    const el = e.target.closest('[data-wys-act="featured"]');
    if (!el || !_model) return;
    _model.featured = el.checked;
    commit();
  });

  canvas.addEventListener('click', (e) => {
    const act = e.target.closest('[data-wys-act]');
    if (!act || !_model) return;
    const a = act.getAttribute('data-wys-act');

    if (a === 'hero') return window._wysOpenImagePicker?.((url) => { _model.imageUrl = url; render(); commit(); });
    if (a === 'block-img-upload') {
      const bi = Number(act.getAttribute('data-bi'));
      return window._wysOpenImagePicker?.((url) => {
        const blocks = ensureReviewBlocks();
        if (blocks[bi]) { blocks[bi].content = url; render(); commit(); }
      });
    }
    if (a === 'block-video-upload') {
      const bi = Number(act.getAttribute('data-bi'));
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'video/*,image/gif,.mp4,.mov,.m4v,.webm,.gif';
      input.hidden = true;
      document.body.appendChild(input);
      input.onchange = async () => {
        const file = (input.files || [])[0];
        input.remove();
        if (!file) return;
        const label = act.innerHTML;
        act.disabled = true;
        try {
          const result = await uploadVideoReturnResult(file, (ratio) => {
            const percent = Math.round(ratio * 100);
            act.textContent = percent < 100 ? `Отправка ${percent}%` : 'Сжатие…';
          });
          const blocks = ensureReviewBlocks();
          if (blocks[bi]) {
            applyVideoUploadToBlock(blocks[bi], result);
            render(); commit();
          }
          const before = (result.originalBytes / 1024 / 1024).toFixed(1);
          const after = (result.bytes / 1024 / 1024).toFixed(2);
          showToast('success', `Загружено и сжато: ${before} МБ → ${after} МБ`);
        } catch (err) {
          showToast('error', err.message || 'Не удалось загрузить файл');
          act.disabled = false;
          act.innerHTML = label;
        }
      };
      input.click();
      return;
    }
    if (a === 'pros-add') { _model.pros = _model.pros || []; _model.pros.push(''); render(); commit(); return; }
    if (a === 'cons-add') { _model.cons = _model.cons || []; _model.cons.push(''); render(); commit(); return; }
    if (a === 'pros-del') { const ci = Number(act.getAttribute('data-ci')); _model.pros?.splice(ci, 1); render(); commit(); return; }
    if (a === 'cons-del') { const ci = Number(act.getAttribute('data-ci')); _model.cons?.splice(ci, 1); render(); commit(); return; }
    if (['block-top', 'block-up', 'block-down', 'block-bottom'].includes(a)) {
      const blocks = ensureReviewBlocks();
      const from = Number(act.getAttribute('data-bi'));
      const to = a === 'block-top' ? 0
        : a === 'block-bottom' ? blocks.length - 1
          : a === 'block-up' ? from - 1 : from + 1;
      moveReviewBlock(from, to);
      return;
    }
    if (a === 'block-del') { ensureReviewBlocks().splice(Number(act.getAttribute('data-bi')), 1); render(); commit(); return; }
  });

  // Precise block reordering. Dragging starts only from the large grip, so text
  // selection and editing inside a block never accidentally move the block.
  let _dragBlockFrom = null;
  let _dragBlockAfter = false;
  function moveReviewBlock(from, to) {
    const blocks = ensureReviewBlocks();
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || from >= blocks.length || to < 0 || to >= blocks.length || from === to) return false;
    const [moved] = blocks.splice(from, 1);
    blocks.splice(to, 0, moved);
    render();
    commit();
    const grip = canvas.querySelector(`[data-review-drag="${to}"]`);
    const block = grip?.closest('[data-review-block]');
    block?.classList.add('is-just-moved');
    window.setTimeout(() => block?.classList.remove('is-just-moved'), 520);
    grip?.focus();
    return true;
  }
  function clearReviewDragState() {
    _dragBlockFrom = null;
    _dragBlockAfter = false;
    canvas.querySelectorAll('.wys-review-block.is-dragging, .wys-review-block.drop-before, .wys-review-block.drop-after')
      .forEach((el) => el.classList.remove('is-dragging', 'drop-before', 'drop-after'));
  }
  canvas.addEventListener('dragstart', (e) => {
    const grip = e.target.closest('[data-review-drag]');
    if (!grip || !_model) return;
    _dragBlockFrom = Number(grip.getAttribute('data-review-drag'));
    const block = grip.closest('[data-review-block]');
    block?.classList.add('is-dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(_dragBlockFrom));
    if (block) e.dataTransfer.setDragImage(block, Math.min(36, block.clientWidth / 2), 24);
  });
  canvas.addEventListener('dragover', (e) => {
    if (_dragBlockFrom == null) return;
    const target = e.target.closest('[data-review-block]');
    if (!target || Number(target.getAttribute('data-review-block')) === _dragBlockFrom) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const rect = target.getBoundingClientRect();
    _dragBlockAfter = e.clientY > rect.top + rect.height / 2;
    canvas.querySelectorAll('.wys-review-block.drop-before, .wys-review-block.drop-after')
      .forEach((el) => el.classList.remove('drop-before', 'drop-after'));
    target.classList.add(_dragBlockAfter ? 'drop-after' : 'drop-before');
  });
  canvas.addEventListener('drop', (e) => {
    if (_dragBlockFrom == null || !_model) return;
    const target = e.target.closest('[data-review-block]');
    if (!target) { clearReviewDragState(); return; }
    e.preventDefault();
    const from = _dragBlockFrom;
    const blocks = ensureReviewBlocks();
    const targetIndex = Number(target.getAttribute('data-review-block'));
    let insertAt = targetIndex + (_dragBlockAfter ? 1 : 0);
    if (from < insertAt) insertAt -= 1;
    insertAt = Math.max(0, Math.min(blocks.length - 1, insertAt));
    clearReviewDragState();
    moveReviewBlock(from, insertAt);
  });
  canvas.addEventListener('dragend', clearReviewDragState);
  canvas.addEventListener('keydown', (e) => {
    const grip = e.target.closest('[data-review-drag]');
    if (!grip || !e.altKey || !['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const blocks = ensureReviewBlocks();
    const from = Number(grip.getAttribute('data-review-drag'));
    const to = e.key === 'Home' ? 0
      : e.key === 'End' ? blocks.length - 1
        : e.key === 'ArrowUp' ? from - 1 : from + 1;
    moveReviewBlock(from, to);
  });

  shell.querySelectorAll('[data-rev-add]').forEach((btn) => btn.addEventListener('click', () => {
    if (!_model) return;
    const blocks = ensureReviewBlocks();
    blocks.push(newReviewBlock(btn.getAttribute('data-rev-add')));
    render(); commit();
    const last = canvas.querySelector('.wys-review-block:last-child [data-wys]');
    last?.focus();
  }));

  ['visualSection', 'visualEntry', 'visualLang'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', scheduleReload);
  });
  document.querySelector('[data-tab="content"]')?.addEventListener('click', () => setTimeout(reload, 200));
  setTimeout(reload, 900);
  /* Paste into the review body as plain text, keeping its line breaks. The
     canvas has no paste guard of its own (the shared one is bound to the
     classic block editor), so a paragraph copied out of a document arrived
     with its source markup attached — fonts, colours and all — which the
     reader above would then flatten anyway, minus the breaks. */
  canvas.addEventListener('paste', (e) => {
    if (!_model) return;
    const el = e.target.closest('[data-wys="content-plain"]');
    if (!el) return;
    const cb = e.clipboardData || window.clipboardData;
    const raw = cb ? cb.getData('text/plain') : '';
    const text = typeof __normalizePastedText === 'function'
      ? __normalizePastedText(raw)
      : String(raw == null ? '' : raw).trim();
    if (!text) return;
    e.preventDefault();
    document.execCommand('insertHTML', false, esc(text).replace(/\n/g, '<br>'));
  });

  window._revFlush = () => {
    if (!shell.classList.contains('on') || visualSectionSelect.value !== 'reviews') return false;
    clearTimeout(_commitTimer);
    return flushLocal();
  };
  window._revReload = reload;
})();

// ═══════════════════════════════════════════════════════════
// ──  PASSPORTS MANAGEMENT  ───────────────────────────────────
// ═══════════════════════════════════════════════════════════
(function() {
  const PASSPORT_LIST_API = 'https://api.eprisjournal.com/passport-list';
  const PASSPORT_ANNUL_API = 'https://api.eprisjournal.com/passport-annul';
  const PASSPORT_DEDUP_API = 'https://api.eprisjournal.com/passport-deduplicate';
  const PASSPORT_CACHE_KEY = 'epris_passports_cache_v2';
  const CACHE_MAX_AGE = 24 * 60 * 60 * 1000;
  const REQUEST_TIMEOUT = 12000;

  const tbody = document.getElementById('passportsTableBody');
  const btnRefresh = document.getElementById('btnRefreshPassports');
  const btnDedup = document.getElementById('btnDedupPassports');
  const btnRetry = document.getElementById('btnRetryPassports');
  const btnExportCsv = document.getElementById('btnExportPassportsCsv');
  const countEl = document.getElementById('passportsCount');
  const totalMetaEl = document.getElementById('passportsTotalMeta');
  const photoMetaEl = document.getElementById('passportsPhotoMeta');
  const attentionMetaEl = document.getElementById('passportsAttentionMeta');
  const duplicateMetaEl = document.getElementById('passportsDuplicateMeta');
  const stampMetaEl = document.getElementById('passportsStampMeta');
  const searchInput = document.getElementById('passportSearchInput');
  const filterSelect = document.getElementById('passportFilterSelect');
  const sortSelect = document.getElementById('passportSortSelect');
  const pagerEl = document.getElementById('passportPager');
  const pagerInfoEl = document.getElementById('passportPagerInfo');
  const pageSizeSelect = document.getElementById('passportPageSize');
  const prevPageBtn = document.getElementById('passportPrevPage');
  const nextPageBtn = document.getElementById('passportNextPage');
  const selectAllInput = document.getElementById('passportSelectAll');
  const bulkBar = document.getElementById('passportBulkBar');
  const selectedCountEl = document.getElementById('passportSelectedCount');
  const btnCopySelected = document.getElementById('btnCopySelectedPassports');
  const btnOpenSelected = document.getElementById('btnOpenSelectedPassport');
  const btnClearSelection = document.getElementById('btnClearPassportSelection');
  const previewEl = document.getElementById('passportPreview');
  const syncStatusEl = document.getElementById('passportSyncStatus');
  const syncTitleEl = document.getElementById('passportSyncTitle');
  const syncDetailEl = document.getElementById('passportSyncDetail');
  const syncTimeEl = document.getElementById('passportLastUpdated');

  let allPassports = [];
  let filteredPassports = [];
  let visiblePassports = [];
  let duplicateCodes = new Set();
  let selectedCodes = new Set();
  let currentPreviewCode = '';
  let currentPage = 1;
  let activeController = null;
  let loadSequence = 0;
  let lastLoadedAt = 0;

  if (!tbody) return;

  function passportFields(passport) {
    const fields = passport && typeof passport.fields === 'object' && passport.fields ? passport.fields : {};
    return {
      givenNames: String(fields.givenNames || ''),
      surname: String(fields.surname || ''),
      country: String(fields.country || ''),
      membershipType: String(fields.membershipType || ''),
      city: String(fields.city || ''),
      professionalLevel: String(fields.professionalLevel || ''),
      website: String(fields.website || ''),
      dateOfIssue: String(fields.dateOfIssue || fields.issueDate || fields.issuedAt || ''),
      dateOfExpiry: String(fields.dateOfExpiry || fields.expiryDate || fields.expiresAt || fields.validUntil || '')
    };
  }

  function passportStamps(passport) {
    if (!Array.isArray(passport?.stamps)) return [];
    const pages = new Set(['02', '03', '04', '05', '06', '07']);
    return passport.stamps.filter((stamp) => stamp && typeof stamp === 'object' && pages.has(String(stamp.page || '')) && String(stamp.title || '').trim());
  }

  // An empty photo resolves to the site root and showed a broken «Фото» box.
function passportPhotoUrl(passport) {
  const url = safeHttpUrl(passport?.photoUrl);
  try { return url && new URL(url).pathname.length > 1 ? url : ''; } catch { return ''; }
}
function safeHttpUrl(value) {
    try {
      const url = new URL(String(value || ''), window.location.origin);
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
    } catch {
      return '';
    }
  }

  function formatPassportDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'Дата не указана' : date.toLocaleString('ru-RU', { dateStyle: 'medium', timeStyle: 'short' });
  }

  function passportCode(passport) {
    return String(passport?.code || '').trim();
  }

  function passportFullName(passport) {
    const fields = passportFields(passport);
    return `${fields.givenNames} ${fields.surname}`.trim() || 'Имя не указано';
  }

  function passportPublicUrl(code) {
    return `https://eprisjournal.com/passport/${encodeURIComponent(code)}`;
  }

  function csvCell(value) {
    return `"${String(value ?? '').replace(/"/g, '""')}"`;
  }

  function parseMaybeDate(value) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function getExpiryState(passport) {
    const fields = passportFields(passport);
    const expiry = parseMaybeDate(fields.dateOfExpiry || passport?.dateOfExpiry || passport?.expiresAt || passport?.validUntil);
    if (!expiry) return { state: 'none', label: 'Срок не указан', date: null };
    const now = Date.now();
    const days = Math.ceil((expiry.getTime() - now) / 86400000);
    if (days < 0) return { state: 'expired', label: 'Срок истёк', date: expiry, days };
    if (days <= 30) return { state: 'expiring', label: `Истекает через ${days} дн.`, date: expiry, days };
    return { state: 'valid', label: 'Срок в норме', date: expiry, days };
  }

  function refreshPassportDiagnostics() {
    const counts = new Map();
    allPassports.forEach((passport) => {
      const code = passportCode(passport);
      if (code) counts.set(code, (counts.get(code) || 0) + 1);
    });
    duplicateCodes = new Set([...counts].filter(([, count]) => count > 1).map(([code]) => code));
  }

  function getPassportQuality(passport) {
    const fields = passportFields(passport);
    const code = passportCode(passport);
    const missing = [];
    if (!code) missing.push('код');
    if (!fields.givenNames || !fields.surname) missing.push('имя');
    if (!fields.country) missing.push('страна');
    if (!fields.membershipType) missing.push('тип');
    if (!safeHttpUrl(passport?.photoUrl)) missing.push('фото');
    const expiry = getExpiryState(passport);
    if (duplicateCodes.has(code)) missing.push('дубль');
    if (expiry.state === 'expired') missing.push('срок истёк');
    return {
      complete: missing.length === 0,
      missing,
      expiry,
      duplicate: duplicateCodes.has(code),
      label: missing.length ? `Проверить: ${missing.join(', ')}` : 'Запись полная'
    };
  }

  function setSyncState(state, title, detail, options = {}) {
    if (syncStatusEl) syncStatusEl.dataset.state = state;
    if (syncTitleEl) syncTitleEl.textContent = title;
    if (syncDetailEl) {
      syncDetailEl.textContent = detail;
      syncDetailEl.title = detail;
    }
    if (btnRetry) btnRetry.hidden = !options.retry;
    if (syncTimeEl && options.time) {
      const date = new Date(options.time);
      if (!Number.isNaN(date.getTime())) {
        syncTimeEl.dateTime = date.toISOString();
        syncTimeEl.textContent = `${options.cached ? 'Копия от' : 'Обновлено'} ${date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`;
      }
    }
  }

  function setRefreshBusy(isBusy) {
    if (!btnRefresh) return;
    btnRefresh.disabled = isBusy;
    btnRefresh.classList.toggle('is-loading', isBusy);
    const label = btnRefresh.querySelector('span');
    if (label) label.textContent = isBusy ? 'Обновляем' : 'Обновить';
  }

  function renderSkeleton() {
    tbody.innerHTML = Array.from({ length: 3 }, () => `
      <tr aria-hidden="true">
        <td><span class="pp-skeleton" style="width:16px"></span></td>
        <td><span class="pp-skeleton" style="width:84px"></span></td>
        <td><span class="pp-skeleton" style="width:170px"></span></td>
        <td><span class="pp-skeleton" style="width:40px;height:40px"></span></td>
        <td><span class="pp-skeleton" style="width:120px"></span></td>
        <td><span class="pp-skeleton" style="width:170px;margin-left:auto"></span></td>
      </tr>`).join('');
  }

  function renderTableMessage(title, detail, retry = false) {
    tbody.innerHTML = `<tr><td colspan="6" class="pp-table-message"><strong>${escapeHtml(title)}</strong>${detail ? `<span>${escapeHtml(detail)}</span>` : ''}${retry ? '<br><button class="btn btn-sm" type="button" data-passport-retry>Повторить запрос</button>' : ''}</td></tr>`;
    tbody.querySelector('[data-passport-retry]')?.addEventListener('click', () => loadPassports({ force: true }));
  }

  function writeCache(passports) {
    try {
      localStorage.setItem(PASSPORT_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), passports }));
    } catch {}
  }

  function readCache() {
    try {
      const cached = JSON.parse(localStorage.getItem(PASSPORT_CACHE_KEY) || 'null');
      if (!cached || !Array.isArray(cached.passports) || !Number.isFinite(cached.savedAt)) return null;
      if (Date.now() - cached.savedAt > CACHE_MAX_AGE) return null;
      return cached;
    } catch {
      return null;
    }
  }

  async function fetchPassportJson(url, options = {}, timeoutMs = REQUEST_TIMEOUT, controller = new AbortController()) {
    let timedOut = false;
    const timer = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || `VPS вернул статус ${response.status}`);
      return data;
    } catch (error) {
      if (timedOut) throw new Error(`VPS не ответил за ${Math.round(timeoutMs / 1000)} секунд`);
      if (error?.name === 'AbortError') throw error;
      if (!navigator.onLine) throw new Error('Нет подключения к интернету');
      throw error;
    } finally {
      window.clearTimeout(timer);
    }
  }

  function updateSelectionUi() {
    const visibleCodes = visiblePassports.map(passportCode).filter(Boolean);
    selectedCodes = new Set([...selectedCodes].filter((code) => visibleCodes.includes(code) || allPassports.some((passport) => passportCode(passport) === code)));
    const visibleSelectedCount = visibleCodes.filter((code) => selectedCodes.has(code)).length;
    if (selectAllInput) {
      selectAllInput.checked = visibleCodes.length > 0 && visibleSelectedCount === visibleCodes.length;
      selectAllInput.indeterminate = visibleSelectedCount > 0 && visibleSelectedCount < visibleCodes.length;
    }
    if (selectedCountEl) selectedCountEl.textContent = selectedCodes.size;
    if (bulkBar) bulkBar.hidden = selectedCodes.size === 0;
    tbody.querySelectorAll('[data-passport-select]').forEach((input) => {
      input.checked = selectedCodes.has(input.value);
      input.closest('tr')?.classList.toggle('is-selected', input.checked);
    });
  }

  function resetPassportPaging() {
    currentPage = 1;
  }

  function updatePager(total) {
    const pageSize = Math.max(1, Number(pageSizeSelect?.value || 25));
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    currentPage = Math.min(Math.max(1, currentPage), totalPages);
    const start = total ? (currentPage - 1) * pageSize + 1 : 0;
    const end = total ? Math.min(total, currentPage * pageSize) : 0;
    if (pagerEl) pagerEl.hidden = total <= pageSize;
    if (pagerInfoEl) pagerInfoEl.textContent = `${start}-${end} из ${total}`;
    if (prevPageBtn) prevPageBtn.disabled = currentPage <= 1;
    if (nextPageBtn) nextPageBtn.disabled = currentPage >= totalPages;
    return { pageSize, startIndex: (currentPage - 1) * pageSize };
  }

  function renderPassportPreview(passport) {
    if (!previewEl) return;
    if (!passport) {
      previewEl.innerHTML = `
        <div class="pp-preview-empty">
          <span class="pp-preview-icon">◇</span>
          <strong>Выберите паспорт</strong>
          <span>Здесь появятся ссылка, фото и быстрые действия по записи.</span>
        </div>`;
      return;
    }
    const fields = passportFields(passport);
    const code = passportCode(passport) || 'Без кода';
    const photoUrl = passportPhotoUrl(passport);
    const fullName = passportFullName(passport);
    const publicUrl = passportPublicUrl(code);
    const quality = getPassportQuality(passport);
    const stamps = passportStamps(passport);
    const initials = fullName.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'EP';
    previewEl.innerHTML = `
      <div class="pp-preview-card">
        <div class="pp-preview-cover">
          ${photoUrl ? `<img class="pp-preview-photo" src="${escapeHtml(photoUrl)}" loading="lazy" alt="Фото ${escapeHtml(fullName)}" />` : `<span class="pp-preview-monogram">${escapeHtml(initials)}</span>`}
        </div>
        <div class="pp-preview-body">
          <span class="pp-preview-code">${escapeHtml(code)}</span>
          <h3 class="pp-preview-name">${escapeHtml(fullName)}</h3>
          <p class="pp-preview-meta">${escapeHtml([fields.country, fields.city, fields.membershipType].filter(Boolean).join(' · ') || 'Данные участника не заполнены')}</p>
          <ul class="pp-preview-list">
            <li><b>Статус:</b> ${escapeHtml(quality.label)}</li>
            <li><b>Создан:</b> ${escapeHtml(formatPassportDate(passport?.createdAt))}</li>
            <li><b>Срок:</b> ${escapeHtml(quality.expiry.label)}</li>
            <li><b>Штампы:</b> ${stamps.length} из 6 страниц</li>
            <li><b>Ссылка:</b> /passport/${escapeHtml(code)}</li>
          </ul>
          <div class="pp-stamp-strip" aria-label="Редакционные отметки">
            ${['02', '03', '04', '05', '06', '07'].map((page) => {
              const stamp = stamps.find((item) => String(item.page) === page);
              return `<span class="pp-stamp-slot${stamp ? ' is-filled' : ''}" title="${stamp ? escapeHtml(String(stamp.title || '')) : `Страница ${page} свободна`}"><b>${page}</b>${stamp ? '<i>●</i>' : '<i>○</i>'}</span>`;
            }).join('')}
          </div>
          <div class="pp-preview-actions">
            <a href="${escapeHtml(publicUrl)}" target="_blank" rel="noreferrer" class="btn btn-sm">Открыть</a>
            <a href="${escapeHtml(publicUrl)}?edit=1" target="_blank" rel="noreferrer" class="btn btn-sm">Редактировать</a>
            <a href="${escapeHtml(publicUrl)}?edit=1&stamp=1" target="_blank" rel="noreferrer" class="btn btn-sm btn-primary">Штампы / печать</a>
            <button class="btn btn-sm" type="button" data-preview-copy="${escapeHtml(code)}">Скопировать</button>
            <button class="btn btn-sm btn-danger" type="button" data-preview-annul="${escapeHtml(code)}">Аннулировать</button>
          </div>
        </div>
      </div>`;
    previewEl.querySelector('[data-preview-copy]')?.addEventListener('click', async () => {
      await copyToClipboard(publicUrl);
      showToast('success', 'Ссылка на паспорт скопирована');
    });
    previewEl.querySelector('[data-preview-annul]')?.addEventListener('click', () => {
      tbody.querySelector(`.btn-annul[data-code="${CSS.escape(code)}"]`)?.click();
    });
  }

  function exportVisiblePassportsCsv() {
    const rows = filteredPassports.length ? filteredPassports : allPassports;
    if (!rows.length) {
      showToast('info', 'Нет паспортов для экспорта');
      return;
    }
    const header = ['code', 'name', 'country', 'city', 'membership_type', 'professional_level', 'created_at', 'expiry', 'has_photo', 'stamp_count', 'public_url', 'photo_url', 'quality'];
    const body = rows.map((passport) => {
      const fields = passportFields(passport);
      const code = passportCode(passport);
      const quality = getPassportQuality(passport);
      return [
        code,
        passportFullName(passport),
        fields.country,
        fields.city,
        fields.membershipType,
        fields.professionalLevel,
        passport?.createdAt || '',
        fields.dateOfExpiry || '',
        safeHttpUrl(passport?.photoUrl) ? 'yes' : 'no',
        passportStamps(passport).length,
        passportPublicUrl(code),
        safeHttpUrl(passport?.photoUrl),
        quality.label
      ].map(csvCell).join(',');
    });
    const csv = [header.join(','), ...body].join('\n');
    const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `epris-passports-${stamp}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('success', `CSV экспортирован: ${rows.length} записей`);
  }

  function renderPassports() {
    refreshPassportDiagnostics();
    let filtered = allPassports;
    if (searchInput && searchInput.value.trim()) {
      const q = searchInput.value.trim().toLocaleLowerCase('ru');
      filtered = allPassports.filter((passport) => {
        const fields = passportFields(passport);
        return [passport?.code, fields.givenNames, fields.surname, fields.country, fields.city, fields.membershipType, fields.professionalLevel]
          .some((value) => String(value || '').toLocaleLowerCase('ru').includes(q));
      });
    }
    const filterMode = filterSelect?.value || 'all';
    if (filterMode !== 'all') {
      filtered = filtered.filter((passport) => {
        const quality = getPassportQuality(passport);
        const hasPhoto = Boolean(safeHttpUrl(passport?.photoUrl));
        if (filterMode === 'photo') return hasPhoto;
        if (filterMode === 'missing-photo') return !hasPhoto;
        if (filterMode === 'complete') return quality.complete;
        if (filterMode === 'attention') return !quality.complete;
        if (filterMode === 'duplicates') return quality.duplicate;
        if (filterMode === 'expiring') return quality.expiry.state === 'expiring' || quality.expiry.state === 'expired';
        if (filterMode === 'stamped') return passportStamps(passport).length > 0;
        if (filterMode === 'unstamped') return passportStamps(passport).length === 0;
        return true;
      });
    }
    const sortMode = sortSelect?.value || 'newest';
    filtered = [...filtered].sort((a, b) => {
      if (sortMode === 'oldest') return (new Date(a?.createdAt).getTime() || 0) - (new Date(b?.createdAt).getTime() || 0);
      if (sortMode === 'name') return passportFullName(a).localeCompare(passportFullName(b), 'ru');
      if (sortMode === 'country') return passportFields(a).country.localeCompare(passportFields(b).country, 'ru') || passportFullName(a).localeCompare(passportFullName(b), 'ru');
      return (new Date(b?.createdAt).getTime() || 0) - (new Date(a?.createdAt).getTime() || 0);
    });
    filteredPassports = filtered;
    const page = updatePager(filtered.length);
    visiblePassports = filtered.slice(page.startIndex, page.startIndex + page.pageSize);

    if (countEl) countEl.textContent = filtered.length;
    if (totalMetaEl) totalMetaEl.textContent = `${allPassports.length} всего`;
    if (photoMetaEl) photoMetaEl.textContent = `${allPassports.filter((passport) => safeHttpUrl(passport?.photoUrl)).length} с фото`;
    if (attentionMetaEl) attentionMetaEl.textContent = `${allPassports.filter((passport) => !getPassportQuality(passport).complete).length} проверить`;
    if (duplicateMetaEl) duplicateMetaEl.textContent = `${duplicateCodes.size} дублей`;
    if (stampMetaEl) stampMetaEl.textContent = `${allPassports.reduce((sum, passport) => sum + passportStamps(passport).length, 0)} отметок`;

    if (filtered.length === 0) {
      const hasQuery = Boolean(searchInput?.value.trim());
      renderTableMessage(hasQuery ? 'Совпадений нет' : 'Паспортов пока нет', hasQuery ? 'Попробуйте изменить запрос.' : 'После публикации первая запись появится здесь.');
      renderPassportPreview(null);
      updateSelectionUi();
      return;
    }

    if (!currentPreviewCode || !filtered.some((passport) => passportCode(passport) === currentPreviewCode)) {
      currentPreviewCode = passportCode(visiblePassports[0] || filtered[0]);
    }

    tbody.innerHTML = visiblePassports.map((passport) => {
      const fields = passportFields(passport);
      const code = passportCode(passport) || 'Без кода';
      const photoUrl = passportPhotoUrl(passport);
      const publicUrl = passportPublicUrl(code);
      const fullName = passportFullName(passport);
      const meta = [fields.country, fields.city, fields.membershipType].filter(Boolean).join(' · ') || 'Данные участника не заполнены';
      const quality = getPassportQuality(passport);
      const stampCount = passportStamps(passport).length;
      const expiryBadge = quality.expiry.state === 'expired'
        ? '<span class="pp-status danger">срок истёк</span>'
        : quality.expiry.state === 'expiring'
          ? '<span class="pp-status info">истекает</span>'
          : '';
      const duplicateBadge = quality.duplicate ? '<span class="pp-status danger">дубль</span>' : '';
      return `
      <tr data-passport-row="${escapeHtml(code)}" class="${code === currentPreviewCode ? 'is-current' : ''}">
        <td class="pp-check-cell"><input class="pp-check" type="checkbox" value="${escapeHtml(code)}" data-passport-select aria-label="Выбрать паспорт ${escapeHtml(code)}" /></td>
        <td><code>${escapeHtml(code)}</code></td>
        <td>
          <div class="pp-person-name">${escapeHtml(fullName)}</div>
          <div class="pp-person-meta">${escapeHtml(meta)}</div>
          <span class="pp-status ${quality.complete ? 'ok' : 'warn'}">${escapeHtml(quality.complete ? 'готов' : 'проверить')}</span>
          ${expiryBadge}${duplicateBadge}
          ${stampCount ? `<span class="pp-status stamped">${stampCount} шт.</span>` : ''}
        </td>
        <td>
          ${photoUrl ? `<a class="pp-photo-link" href="${escapeHtml(photoUrl)}" target="_blank" rel="noreferrer" title="Открыть оригинал фото"><img class="pp-photo" src="${escapeHtml(photoUrl)}" width="40" height="40" loading="lazy" alt="Фото ${escapeHtml(fullName)}" /></a>` : '<span class="text-muted">Нет фото</span>'}
        </td>
        <td><div class="text-sm">${escapeHtml(formatPassportDate(passport?.createdAt))}</div></td>
        <td class="text-right">
          <div class="pp-row-actions">
            <button class="btn btn-sm btn-copy-passport" type="button" data-url="${escapeHtml(publicUrl)}">Ссылка</button>
            <a href="${escapeHtml(publicUrl)}?edit=1" target="_blank" rel="noreferrer" class="btn btn-sm">Редактировать</a>
            <a href="${escapeHtml(publicUrl)}?edit=1&stamp=1" target="_blank" rel="noreferrer" class="btn btn-sm">Штампы</a>
            <button class="btn btn-sm btn-danger btn-annul" type="button" data-code="${escapeHtml(code)}">Аннулировать</button>
            <a href="${escapeHtml(publicUrl)}" target="_blank" rel="noreferrer" class="btn btn-sm">Смотреть ↗</a>
          </div>
        </td>
      </tr>
    `;
    }).join('');

    tbody.querySelectorAll('[data-passport-row]').forEach((row) => {
      row.addEventListener('click', (event) => {
        if (event.target.closest('a, button, input')) return;
        currentPreviewCode = row.dataset.passportRow || '';
        renderPassports();
      });
    });

    tbody.querySelectorAll('[data-passport-select]').forEach((input) => {
      input.addEventListener('change', () => {
        if (input.checked) selectedCodes.add(input.value);
        else selectedCodes.delete(input.value);
        updateSelectionUi();
      });
    });

    tbody.querySelectorAll('.btn-copy-passport').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await copyToClipboard(btn.dataset.url || '');
        showToast('success', 'Публичная ссылка скопирована');
      });
    });

    tbody.querySelectorAll('.btn-annul').forEach(btn => {
      btn.onclick = async () => {
        const code = btn.dataset.code || '';
        const confirmed = await showConfirmModal('Аннулировать паспорт', `<p>Паспорт <strong>${escapeHtml(code)}</strong> будет удалён из реестра и перестанет открываться по публичной ссылке.</p><p class="text-danger">Это действие нельзя отменить.</p>`, 'Аннулировать');
        if (!confirmed) return;
        const pw = getAdminPassword();
        if (!pw) {
          setSyncState('error', 'Сессия истекла', 'Войдите в админку заново и повторите действие.', { retry: false });
          showToast('error', 'Сессия истекла. Войдите заново.');
          return;
        }
        btn.disabled = true;
        setSyncState('loading', `Аннулируем ${code}`, 'Сохраняем изменение на VPS…');
        try {
          await fetchPassportJson(PASSPORT_ANNUL_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Admin-Password': pw },
            body: JSON.stringify({ code })
          }, 15000);
          selectedCodes.delete(code);
          if (currentPreviewCode === code) currentPreviewCode = '';
          showToast('success', `Паспорт ${code} аннулирован`);
          await loadPassports({ force: true });
        } catch (error) {
          if (error?.name !== 'AbortError') {
            setSyncState('error', 'Не удалось аннулировать паспорт', getErrorMessage(error), { retry: true });
            showToast('error', getErrorMessage(error));
          }
          btn.disabled = false;
        }
      };
    });
    renderPassportPreview(filtered.find((passport) => passportCode(passport) === currentPreviewCode) || visiblePassports[0] || filtered[0]);
    updateSelectionUi();
  }

  async function loadPassports(options = {}) {
    if (!options.force && allPassports.length && Date.now() - lastLoadedAt < 30000) {
      renderPassports();
      return;
    }
    const pw = getAdminPassword();
    if (!pw) {
      setSyncState('error', 'Сессия истекла', 'Пароль редакции недоступен. Выйдите и войдите в админку заново.');
      renderTableMessage('Нужно войти заново', 'Сессия редакции завершилась, поэтому VPS не принимает запросы.');
      return;
    }

    if (activeController) activeController.abort();
    activeController = new AbortController();
    const requestId = ++loadSequence;
    setRefreshBusy(true);
    setSyncState('loading', 'Синхронизируем с VPS', 'Получаем свежий реестр. Обычно это занимает меньше нескольких секунд.');
    renderSkeleton();
    try {
      const data = await fetchPassportJson(PASSPORT_LIST_API, { headers: { 'X-Admin-Password': pw } }, REQUEST_TIMEOUT, activeController);
      if (requestId !== loadSequence) return;
      allPassports = data.passports || [];
      allPassports.sort((a, b) => (new Date(b?.createdAt).getTime() || 0) - (new Date(a?.createdAt).getTime() || 0));
      lastLoadedAt = Date.now();
      writeCache(allPassports);
      renderPassports();
      setSyncState('success', 'Реестр актуален', `Получено записей: ${allPassports.length}. Источник — VPS.`, { time: lastLoadedAt });
    } catch (error) {
      if (requestId !== loadSequence || error?.name === 'AbortError') return;
      const cached = readCache();
      if (cached) {
        allPassports = cached.passports;
        lastLoadedAt = cached.savedAt;
        renderPassports();
        setSyncState('warning', 'Показана сохранённая копия', `${getErrorMessage(error)}. Данные можно просматривать, но для изменений нужен VPS.`, { time: cached.savedAt, cached: true, retry: true });
      } else {
        allPassports = [];
        renderTableMessage('Не удалось получить реестр', getErrorMessage(error), true);
        setSyncState('error', 'Синхронизация не выполнена', `${getErrorMessage(error)}. Проверьте соединение и повторите запрос.`, { retry: true });
      }
    } finally {
      if (requestId === loadSequence) {
        activeController = null;
        setRefreshBusy(false);
      }
    }
  }

  if (btnRefresh) btnRefresh.onclick = () => loadPassports({ force: true });
  if (btnRetry) btnRetry.onclick = () => loadPassports({ force: true });
  if (btnExportCsv) btnExportCsv.addEventListener('click', exportVisiblePassportsCsv);
  if (searchInput) searchInput.addEventListener('input', () => { resetPassportPaging(); renderPassports(); });
  if (filterSelect) filterSelect.addEventListener('change', () => { resetPassportPaging(); renderPassports(); });
  if (sortSelect) sortSelect.addEventListener('change', () => { resetPassportPaging(); renderPassports(); });
  if (pageSizeSelect) pageSizeSelect.addEventListener('change', () => { resetPassportPaging(); renderPassports(); });
  if (prevPageBtn) prevPageBtn.addEventListener('click', () => { currentPage = Math.max(1, currentPage - 1); renderPassports(); });
  if (nextPageBtn) nextPageBtn.addEventListener('click', () => { currentPage += 1; renderPassports(); });
  if (selectAllInput) {
    selectAllInput.addEventListener('change', () => {
      visiblePassports.map(passportCode).filter(Boolean).forEach((code) => {
        if (selectAllInput.checked) selectedCodes.add(code);
        else selectedCodes.delete(code);
      });
      updateSelectionUi();
    });
  }
  if (btnClearSelection) {
    btnClearSelection.addEventListener('click', () => {
      selectedCodes.clear();
      updateSelectionUi();
    });
  }
  if (btnCopySelected) {
    btnCopySelected.addEventListener('click', async () => {
      const links = [...selectedCodes].map(passportPublicUrl).join('\n');
      if (!links) return;
      await copyToClipboard(links);
      showToast('success', `Скопировано ссылок: ${selectedCodes.size}`);
    });
  }
  if (btnOpenSelected) {
    btnOpenSelected.addEventListener('click', () => {
      const first = [...selectedCodes][0];
      if (!first) return;
      window.open(passportPublicUrl(first), '_blank', 'noopener,noreferrer');
    });
  }

  if (btnDedup) btnDedup.onclick = async () => {
    const pw = getAdminPassword();
    if (!pw) {
      setSyncState('error', 'Сессия истекла', 'Войдите в админку заново, чтобы менять реестр.');
      return;
    }
    const confirmed = await showConfirmModal('Убрать дубликаты', '<p>Система сравнит коды паспортов и оставит только самую свежую запись для каждого кода.</p><p>Уникальные паспорта не изменятся.</p>', 'Проверить реестр');
    if (!confirmed) return;

    btnDedup.disabled = true;
    setSyncState('loading', 'Проверяем реестр', 'Ищем повторяющиеся коды на VPS…');
    try {
      const data = await fetchPassportJson(PASSPORT_DEDUP_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Password': pw },
        body: JSON.stringify({})
      }, 15000);
      const removed = Number(data.removedCount || 0);
      showToast('success', removed ? `Удалено дубликатов: ${removed}` : 'Дубликатов не найдено');
      await loadPassports({ force: true });
    } catch (error) {
      setSyncState('error', 'Проверка не завершена', getErrorMessage(error), { retry: true });
      showToast('error', getErrorMessage(error));
    } finally {
      btnDedup.disabled = false;
    }
  };

  document.querySelectorAll('.tab-btn[data-tab="passports"]').forEach(btn => {
    btn.addEventListener('click', () => setTimeout(() => loadPassports(), 50));
  });

  window.addEventListener('online', () => {
    if (document.getElementById('tab-passports')?.classList.contains('active')) loadPassports({ force: true });
  });

  window.addEventListener('offline', () => {
    if (document.getElementById('tab-passports')?.classList.contains('active')) {
      setSyncState('warning', 'Нет подключения к интернету', 'Текущий список останется доступен. Обновление продолжится после восстановления сети.', { time: lastLoadedAt || undefined, cached: true, retry: true });
    }
  });

})();

// ═══════════════════════════════════════════════════════════════════════════
// ──  ОБЗОРЫ: надстройка над визуальным редактором  ─────────────────────────
//
//  Канвас обзора (initReviewCanvas выше) правит поля. Здесь то, что нельзя
//  выразить одним полем и что раньше приходилось держать в голове:
//
//   • featured эксклюзивен. Сайт берёт ПЕРВЫЙ обзор с featured, поэтому два
//     флага молча означают «показывается старый». Ставим флаг — снимаем у
//     остальных, и говорим, у кого сняли. С 17.08.2026 отдельного баннера у
//     главного обзора нет: раздел набирается как «Статьи», и флаг означает
//     «первым в полосе, с пометкой Featured в надзаголовке карточки».
//   • rating есть в схеме, но ни одна форма его не показывала: у новых
//     обзоров поле просто отсутствовало. Теперь оно на виду — вместе с
//     честной пометкой, что на сайте оно не выводится.
//   • переводы: видно, на каких языках обзор уже существует.
//   • проверки перед публикацией — длина вердикта, объём текста, обложка,
//     подпись; ровно те, что делают карточку на сайте пустой или кривой.
//
//  Дублирование и удаление сюда не дублируются: они уже есть в тулбаре
//  «Публикаций» и там корректно разводят базовую запись и переводы.
// ═══════════════════════════════════════════════════════════════════════════
(function initReviewTools() {
  const shell = document.getElementById('revWysShell');
  const sectionSelect = document.getElementById('visualSection');
  const entrySelect = document.getElementById('visualEntry');
  const langSelect = document.getElementById('visualLang');
  if (!shell || !sectionSelect || !entrySelect) return;

  const VERDICT_MAX = 120;   // на сайте вердикт — одна строка курсивом
  const CONTENT_MIN = 25;    // ниже этого запись считается «тонкой» в аудите

  const panel = document.createElement('div');
  panel.id = 'revTools';
  panel.className = 'rev-tools';
  panel.hidden = true;
  shell.appendChild(panel);

  const currentId = () => Number(entrySelect.value);
  const baseLang = (typeof DEFAULT_LANGUAGE === 'string' ? DEFAULT_LANGUAGE : 'EN');
  const activeLang = () => (langSelect?.value || baseLang);

  function readData() {
    try { return JSON.parse(document.getElementById('editor').value || '{}'); } catch { return null; }
  }

  function writeData(data, message) {
    const editorEl = document.getElementById('editor');
    editorEl.value = JSON.stringify(data, null, 2);
    try { updateStats(data); } catch {}
    try { updateEditorState(); } catch {}
    try { saveDraft(); } catch {}
    if (message) showToast('success', message);
    try { window._revReload && window._revReload(); } catch {}
    render();
  }

  const baseReviews = (data) => (Array.isArray(data?.reviews) ? data.reviews : []);

  function currentReview(data) {
    return baseReviews(data).find((r) => Number(r.id) === currentId()) || null;
  }

  function translatedLangs(data, id) {
    const buckets = data?.localizedCollections;
    if (!buckets || typeof buckets !== 'object') return [];
    return Object.keys(buckets).filter((lang) => {
      const arr = buckets[lang]?.reviews;
      return Array.isArray(arr) && arr.some((r) => Number(r.id) === Number(id));
    });
  }

  // Сайт показывает первый featured, остальные молча становятся обычными
  // карточками — поэтому флаг снимается у всех прочих, а не просто ставится.
  function makeFeaturedExclusive() {
    const data = readData();
    if (!data) return;
    const id = currentId();
    const others = baseReviews(data).filter((r) => Number(r.id) !== id && r.featured);
    if (!others.length) { render(); return; }
    others.forEach((r) => { delete r.featured; });
    const names = others.map((r) => `«${r.title || 'без названия'}»`).join(', ');
    writeData(data, `Главным стал текущий обзор. Флаг снят у: ${names}`);
  }

  function setRating(value) {
    const data = readData();
    if (!data) return;
    const review = currentReview(data);
    if (!review) return;
    review.rating = value;
    writeData(data);
  }

  // Проверки — только те, что видно на сайте: пустая карточка, оборванный
  // вердикт, отсутствующая подпись. Ничего про «стиль» и вкусовщину.
  function checks(review, data) {
    const out = [];
    const words = String(review.content || '').trim().split(/\s+/).filter(Boolean).length;
    const verdictLen = String(review.verdict || '').trim().length;

    if (!String(review.title || '').trim()) out.push(['bad', 'Нет заголовка — карточка выйдет безымянной']);
    if (!String(review.subject || '').trim()) out.push(['warn', 'Нет темы: под заголовком будет пусто']);
    if (!words) out.push(['bad', 'Нет текста обзора']);
    else if (words < CONTENT_MIN) out.push(['warn', `Текст короткий — ${words} ${plural(words, 'слово', 'слова', 'слов')}, аудит считает такую запись тонкой`]);
    if (verdictLen > VERDICT_MAX) out.push(['warn', `Вердикт ${verdictLen} знаков: на сайте это одна строка курсивом, лучше до ${VERDICT_MAX}`]);
    if (!String(review.author || '').trim()) out.push(['warn', 'Нет автора — подпись под карточкой будет обрезана']);
    if (!String(review.imageUrl || '').trim()) out.push(['warn', 'Без обложки карточка теряет верхний блок 16:9']);
    if (!String(review.category || '').trim()) out.push(['warn', 'Без категории обзор не попадёт в фильтры раздела']);

    const featured = baseReviews(data).filter((r) => r.featured);
    if (!featured.length) out.push(['warn', 'Ни один обзор не помечен главным — верхний блок раздела будет пуст']);
    else if (featured.length > 1) out.push(['bad', `Главных обзоров ${featured.length}: сайт покажет «${featured[0].title || 'первый'}», остальные станут обычными`]);

    return out;
  }

  function plural(n, one, few, many) {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  function render() {
    const onReviews = sectionSelect.value === 'reviews';
    panel.hidden = !onReviews;
    if (!onReviews) return;

    const data = readData();
    const review = data ? currentReview(data) : null;
    if (!review) {
      panel.innerHTML = '<p class="rev-tools-empty">Выберите обзор в списке сверху.</p>';
      return;
    }

    const langs = translatedLangs(data, review.id);
    const problems = checks(review, data);
    const onBase = activeLang() === baseLang;
    const rating = Number.isFinite(Number(review.rating)) ? Number(review.rating) : 0;

    panel.innerHTML = `
      <div class="rev-tools-row">
        <div class="rev-tools-block">
          <span class="rev-tools-label">Главный обзор</span>
          ${review.featured
            ? '<span class="rev-badge rev-badge-on">Показывается вверху раздела</span>'
            : '<span class="rev-badge">Обычная карточка</span>'}
          ${review.featured ? '<button class="btn btn-sm" type="button" data-rev="exclusive">Сделать единственным главным</button>' : ''}
        </div>

        <div class="rev-tools-block">
          <span class="rev-tools-label">Оценка</span>
          <input class="rev-rating" type="number" min="0" max="5" step="0.5" value="${rating}" data-rev="rating" ${onBase ? '' : 'disabled'}>
          <span class="rev-tools-hint">хранится в данных, на сайте не выводится</span>
        </div>

        <div class="rev-tools-block">
          <span class="rev-tools-label">Переводы</span>
          ${langs.length
            ? langs.map((l) => `<span class="rev-badge">${l}</span>`).join('')
            : '<span class="rev-tools-hint">только базовый язык</span>'}
        </div>

      </div>

      ${onBase ? '' : '<p class="rev-tools-hint rev-tools-note">Открыт перевод: оценка и флаг главного живут в базовой записи — переключитесь на базовый язык, чтобы их менять.</p>'}

      ${problems.length ? `
        <ul class="rev-checks">
          ${problems.map(([kind, text]) => `<li class="rev-check rev-check-${kind}"><span aria-hidden="true">${kind === 'bad' ? '✕' : '!'}</span>${text}</li>`).join('')}
        </ul>` : '<p class="rev-checks-ok">Проверки пройдены: карточка соберётся полностью.</p>'}
    `;
  }

  panel.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rev]');
    if (!btn) return;
    if (btn.dataset.rev === 'exclusive') makeFeaturedExclusive();
  });

  panel.addEventListener('change', (e) => {
    const input = e.target.closest('[data-rev="rating"]');
    if (!input) return;
    const value = Math.max(0, Math.min(5, Number(input.value) || 0));
    setRating(value);
  });

  // Канвас правит те же поля, поэтому проверки пересчитываем по факту
  // изменений в общем JSON, а не по своему таймеру.
  const editorEl = document.getElementById('editor');
  let renderTimer = null;
  const scheduleRender = () => { clearTimeout(renderTimer); renderTimer = setTimeout(render, 200); };
  editorEl?.addEventListener('input', scheduleRender);
  sectionSelect.addEventListener('change', scheduleRender);
  entrySelect.addEventListener('change', scheduleRender);
  langSelect?.addEventListener('change', scheduleRender);

  // Свой пункт «Обзоры» в сайдбаре: открывает «Публикации» уже с выбранным
  // разделом, чтобы не искать его в селекторе.
  // Панель переключается общим обработчиком в index.html: он ищет
  // #tab-<data-tab>, а у ярлыка своей панели нет. Поэтому раскрываем
  // «Публикации» сами, в конце очереди — чтобы общий обработчик уже
  // отработал и не снял активность обратно.
  document.querySelector('.tab-btn[data-tab="reviews-shortcut"]')?.addEventListener('click', () => {
    setTimeout(() => {
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      document.getElementById('tab-content')?.classList.add('active');
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelector('.tab-btn[data-tab="reviews-shortcut"]')?.classList.add('active');
      const title = document.getElementById('pageTitle');
      if (title) title.textContent = 'Обзоры';
      sectionSelect.value = 'reviews';
      sectionSelect.dispatchEvent(new Event('change'));
      scheduleRender();
    }, 0);
  });

  // Пункт «Daily» в сайдбаре: в редакции журнала открывает редакцию Daily
  // (daily.eprisjournal.com/admin — тот же редактор, свои данные), в редакции
  // Daily ведёт обратно в журнал. Две вкладки, два адреса — не перепутать.
  document.querySelector('.tab-btn[data-tab="daily-shortcut"]')?.addEventListener('click', (event) => {
    event.stopImmediatePropagation();
    const local = !/eprisjournal\.com$/.test(location.hostname);
    const target = IS_DAILY_ADMIN
      ? (local ? `${location.pathname}?daily=0` : 'https://eprisjournal.com/admin/')
      : (local ? `${location.pathname}?daily=1` : 'https://daily.eprisjournal.com/admin/');
    location.href = target;
  }, true);
  if (IS_DAILY_ADMIN) {
    const label = document.querySelector('.tab-btn[data-tab="daily-shortcut"] .sb-label');
    if (label) { label.removeAttribute('data-i18n'); label.textContent = 'EPRIS Journal'; }
  }

  render();
})();

// ═══════════════════════════════════════════════════════════
// EDITORIAL WORKBENCH — queue + local entry versions
// ═══════════════════════════════════════════════════════════
(function initEditorialWorkbench() {
  const queueList = document.getElementById('editorialQueueList');
  const queueSummary = document.getElementById('editorialQueueSummary');
  const queueRefresh = document.getElementById('editorialQueueRefreshBtn');
  const historyList = document.getElementById('entryHistoryList');
  const historyClear = document.getElementById('entryHistoryClearBtn');
  if (!queueList || !queueSummary || !historyList) return;

  const HISTORY_KEY = 'epris-admin-entry-history-v1';
  const MAX_VERSIONS = 30;
  let lastWorkbenchHash = '';

  function readHistory() {
    try {
      const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) || '{}');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch { return {}; }
  }
  function writeHistory(value) {
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(value)); } catch { /* private mode/quota */ }
  }
  function selectedContext(data = parseEditorJsonSafe()) {
    if (!data) return null;
    const section = visualSectionSelect.value;
    const lang = visualLangSelect.value || DEFAULT_LANGUAGE;
    const id = Number(visualEntrySelect.value);
    if (!section || !id) return null;
    const entries = getSectionArray(data, section, lang, false);
    const entry = entries.find(item => Number(item.id) === id);
    if (!entry) return null;
    return { data, section, lang, id, entry };
  }
  function contextKey(ctx) { return ctx ? `${ctx.section}:${ctx.lang}:${ctx.id}` : ''; }
  function recordVersion(reason = 'Сохранение', data = parseEditorJsonSafe()) {
    const ctx = selectedContext(data);
    if (!ctx) return;
    const store = readHistory();
    const key = contextKey(ctx);
    const snapshot = JSON.stringify(ctx.entry);
    const existing = Array.isArray(store[key]) ? store[key] : [];
    if (existing[0] && JSON.stringify(existing[0].entry) === snapshot) {
      existing[0].reason = reason;
      existing[0].savedAt = new Date().toISOString();
    } else {
      existing.unshift({ savedAt: new Date().toISOString(), reason, entry: deepClone(ctx.entry) });
    }
    store[key] = existing.slice(0, MAX_VERSIONS);
    writeHistory(store);
    renderEntryHistory();
  }
  function formatLocalDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }
  function diffSummary(current, previous) {
    const keys = new Set([...Object.keys(current || {}), ...Object.keys(previous || {})]);
    const changed = [...keys].filter(key => JSON.stringify(current?.[key]) !== JSON.stringify(previous?.[key]));
    return changed.length ? changed.slice(0, 5).join(', ') + (changed.length > 5 ? ` +${changed.length - 5}` : '') : 'без изменений';
  }
  function renderEntryHistory() {
    const ctx = selectedContext();
    if (!ctx) {
      historyList.innerHTML = '<p class="entry-history-empty">Выберите запись, чтобы увидеть её локальные версии.</p>';
      return;
    }
    const versions = readHistory()[contextKey(ctx)] || [];
    if (!versions.length) {
      historyList.innerHTML = `<p class="entry-history-empty">Для «${escapeHtml(getEntryTitle(ctx.section, ctx.entry))}» версий пока нет. Они появятся после первого сохранения.</p>`;
      return;
    }
    historyList.innerHTML = versions.map((version, index) => `
      <div class="entry-history-row">
        <div class="entry-history-main">
          <div class="entry-history-title"><span class="entry-history-badge">${index === 0 ? 'Последняя' : `v${versions.length - index}`}</span> ${escapeHtml(formatLocalDate(version.savedAt))}</div>
          <div class="entry-history-meta">${escapeHtml(version.reason || 'Сохранение')} · ${escapeHtml(diffSummary(ctx.entry, version.entry))}</div>
        </div>
        <div class="entry-history-actions">
          <button class="btn btn-sm" type="button" data-entry-history-diff="${index}">Сравнить</button>
          <button class="btn btn-sm" type="button" data-entry-history-restore="${index}">Откатить</button>
        </div>
      </div>`).join('');
  }
  function renderEditorialQueue() {
    const data = parseEditorJsonSafe();
    if (!data) { queueList.innerHTML = '<p class="entry-history-empty">Загрузите контент.</p>'; queueSummary.innerHTML = ''; return; }
    const source = Object.keys(SECTION_CONFIG).flatMap(section => getSectionArray(data, section, DEFAULT_LANGUAGE, false).map(entry => ({ section, entry })));
    const counts = { draft: 0, scheduled: 0, hidden: 0, live: 0 };
    const rows = source.map(item => ({ ...item, state: getPublicationState(data, item.section, item.entry) })).map(item => { counts[item.state] = (counts[item.state] || 0) + 1; return item; });
    const stateOrder = { draft: 0, scheduled: 1, hidden: 2, live: 3 };
    rows.sort((a, b) => stateOrder[a.state] - stateOrder[b.state] || publicationTimestamp(b.entry) - publicationTimestamp(a.entry) || Number(b.entry.id) - Number(a.entry.id));
    queueSummary.innerHTML = ['draft', 'scheduled', 'hidden', 'live'].map(state => `<span class="editorial-queue-chip ${state}">${publicationStateIcon(state)} ${counts[state] || 0} ${publicationStateLabel(state).toLowerCase()}</span>`).join('');
    const visible = rows.slice(0, 12);
    queueList.innerHTML = visible.length ? visible.map(item => `
      <button class="editorial-queue-row" type="button" data-queue-section="${escapeHtml(item.section)}" data-queue-id="${escapeHtml(String(item.entry.id))}">
        <span class="editorial-queue-state ${item.state}" aria-hidden="true"></span>
        <span class="editorial-queue-main"><span class="editorial-queue-title">${escapeHtml(getEntryTitle(item.section, item.entry))}</span><span class="editorial-queue-meta">${escapeHtml(getSectionLabel(item.section))} · #${escapeHtml(String(item.entry.id))} · ${escapeHtml(publicationStateLabel(item.state))}</span></span>
        <span class="editorial-queue-open" aria-hidden="true">↗</span>
      </button>`).join('') : '<p class="entry-history-empty">Очередь пуста.</p>';
  }
  function openQueueEntry(section, id) {
    visualSectionSelect.value = section;
    visualLangSelect.value = DEFAULT_LANGUAGE;
    visualStatusFilter.value = 'all';
    pendingVisualEntryId = Number(id);
    refreshVisualEditor();
    document.getElementById('editorSplit')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  queueRefresh.addEventListener('click', () => { renderEditorialQueue(); renderEntryHistory(); showToast('info', 'Очередь обновлена.'); });
  historyClear.addEventListener('click', async () => {
    const ctx = selectedContext();
    if (!ctx) return;
    const ok = await showConfirmModal('Очистить локальные версии?', `Удалить историю только для «${escapeHtml(getEntryTitle(ctx.section, ctx.entry))}»? Данные на VPS не изменятся.`, 'Очистить');
    if (!ok) return;
    const store = readHistory(); delete store[contextKey(ctx)]; writeHistory(store); renderEntryHistory();
  });
  document.addEventListener('click', async (event) => {
    const queueRow = event.target.closest('[data-queue-section][data-queue-id]');
    if (queueRow) { openQueueEntry(queueRow.dataset.queueSection, queueRow.dataset.queueId); return; }
    const diffBtn = event.target.closest('[data-entry-history-diff]');
    const restoreBtn = event.target.closest('[data-entry-history-restore]');
    if (!diffBtn && !restoreBtn) return;
    const ctx = selectedContext();
    if (!ctx) return;
    const versions = readHistory()[contextKey(ctx)] || [];
    const index = Number((diffBtn || restoreBtn).dataset.entryHistoryDiff ?? (diffBtn || restoreBtn).dataset.entryHistoryRestore);
    const version = versions[index];
    if (!version) return;
    if (diffBtn) {
      showToast('info', `Изменённые поля: ${diffSummary(ctx.entry, version.entry)}.`, 7000);
      return;
    }
    const ok = await showConfirmModal('Откатить локально?', `Заменить форму версией от <strong>${escapeHtml(formatLocalDate(version.savedAt))}</strong>? Перед откатом текущая версия будет сохранена здесь. На VPS изменения попадут только после «Сохранить запись».`, 'Откатить');
    if (!ok) return;
    recordVersion('Перед откатом', ctx.data);
    const entries = getSectionArray(ctx.data, ctx.section, ctx.lang, ctx.lang !== DEFAULT_LANGUAGE);
    const indexCurrent = entries.findIndex(item => Number(item.id) === ctx.id);
    if (indexCurrent < 0) return;
    entries[indexCurrent] = deepClone(version.entry);
    pendingVisualEntryId = ctx.id;
    setEditorData(ctx.data);
    renderEntryHistory();
    setStatus('info', 'Версия восстановлена локально. Проверьте форму и нажмите «Сохранить запись».', { sticky: true });
  });

  // Capture the pre-save state before any existing save handler mutates it.
  [saveEntryBtn, applyEntryBtn, visualPublishBtn, visualDraftBtn, visualHideBtn].forEach((button) => {
    button?.addEventListener('click', () => recordVersion(button === applyEntryBtn ? 'Перед применением' : 'Перед сохранением'), true);
  });
  saveBtn?.addEventListener('click', () => recordVersion('Перед общим сохранением'), true);
  [visualSectionSelect, visualLangSelect, visualEntrySelect].forEach(el => el?.addEventListener('change', () => { setTimeout(() => { if (!queueList.offsetParent && !historyList.offsetParent) return; renderEntryHistory(); renderEditorialQueue(); }, 0); }));
  setInterval(() => {
    if (document.hidden || (!queueList.offsetParent && !historyList.offsetParent)) return;
    const hash = editor.value ? `${visualSectionSelect.value}:${visualLangSelect.value}:${visualEntrySelect.value}:${editor.value.length}:${queueList.childElementCount}` : 'empty';
    if (hash !== lastWorkbenchHash) { lastWorkbenchHash = hash; renderEditorialQueue(); renderEntryHistory(); }
  }, 1200);
  renderEditorialQueue();
  renderEntryHistory();
})();

// ═══════════════════════════════════════════════════════════
// ──  ПОРЯДОК СТАТЕЙ — chronology, pins and a manual sequence  ──────────────
// ═══════════════════════════════════════════════════════════
/* One screen that answers "in what order do the articles appear, and what does
   each one look like as a card". Before this the answer lived in code: the feed
   sorted by Date.parse(article.date) and nothing an editor could touch changed
   it. The `order` field in the JSON looked like the control and was read by
   nobody.

   Settings are written to homepage.articleOrder and consumed by orderArticles()
   in src/data.ts — the site's single ordering function — so what is arranged
   here is exactly what a reader gets, on the homepage and in /articles alike.

   Like the issue builder and the author cards, this edits the whole-file JSON
   through the shared editor textarea rather than the per-entity endpoint: the
   order is a property of the collection, not of one article, and a per-entity
   PATCH would have nowhere to put it. */
(() => {
  const root = byId('tab-order');
  if (!root) return;

  const listEl = byId('orderList');
  const modeEl = byId('orderMode');
  const unplacedEl = byId('orderUnplaced');
  const unplacedField = byId('orderUnplacedField');
  const searchEl = byId('orderSearch');
  const categoryEl = byId('orderCategory');
  const statusEl = byId('orderStatus');
  const countEl = byId('orderCount');
  const homeEl = byId('orderPreviewHome');
  const allEl = byId('orderPreviewAll');
  const homeLimitEl = byId('orderPreviewLimit');

  /** Working copy of homepage.articleOrder; written back on "Записать в JSON". */
  let settings = { mode: 'chronological', pinned: [], manualOrder: [], unplaced: 'top' };
  let articles = [];
  let dragId = null;
  /** Ids whose card settings are open. Kept out of the data: it is UI state. */
  const expanded = new Set();
  /** Ids ticked for a bulk action. Also UI state, cleared on reload. */
  const selected = new Set();
  /** Ids the editor deleted on this screen, applied to the JSON on write. */
  const removed = new Set();

  const num = (v) => Number(v);
  /* Named function, not an arrow in a const: scripts/check-order-parity.mjs
     lifts this and resolveArticleOrder out of this file by name so it can run
     the admin's real ordering against the site's, and a declaration is what it
     can find. Mirrors articleTimestamp() in src/data.ts. */
  function stampOf(a) {
    for (const value of [a.publishedAt, a.date, a.updatedAt]) {
      const t = value ? Date.parse(value) : NaN;
      if (Number.isFinite(t)) return t;
    }
    return 0;
  }

  /* The same resolution as orderArticles() in src/data.ts. Duplicated here on
     purpose and kept deliberately small: the admin is a static page that cannot
     import the site's TypeScript, and a screen that shows a different order
     from the one it is arranging would be worse than no screen.

     Pure and exposed as window._resolveArticleOrder so the two implementations
     can be run against each other on the same data instead of being trusted to
     stay in step. scripts/check-order-parity.mjs does exactly that. */
  function resolveArticleOrder(articles, settings) {
    const byId = new Map(articles.map((a) => [num(a.id), a]));
    const taken = new Set();
    const out = [];
    const take = (id) => {
      const key = num(id);
      if (taken.has(key) || !byId.has(key)) return;
      taken.add(key);
      out.push(byId.get(key));
    };
    (settings.pinned || []).forEach(take);
    const chronological = articles.slice().sort((a, b) => stampOf(b) - stampOf(a) || num(b.id) - num(a.id));
    if (settings.mode === 'manual') {
      const placed = (settings.manualOrder || []).filter((id) => byId.has(num(id)));
      const unplaced = chronological.filter((a) => !placed.includes(num(a.id)));
      if (settings.unplaced === 'bottom') {
        placed.forEach(take);
        unplaced.forEach((a) => take(a.id));
      } else {
        unplaced.forEach((a) => take(a.id));
        placed.forEach(take);
      }
    } else {
      chronological.forEach((a) => take(a.id));
    }
    return out;
  }
  window._resolveArticleOrder = resolveArticleOrder;
  const resolveOrder = () => resolveArticleOrder(articles, settings);

  function statusOf(a) {
    if (a.draft) return { key: 'draft', label: 'черновик' };
    if (a.publishAt && Date.parse(a.publishAt) > Date.now()) return { key: 'scheduled', label: 'по расписанию' };
    if (!a.publishedAt && !Number.isFinite(Date.parse(a.date || ''))) return { key: 'nodate', label: 'нет даты' };
    return { key: 'live', label: 'опубликована' };
  }

  function matchesFilters(a) {
    const q = (searchEl.value || '').trim().toLowerCase();
    if (q && ![a.title, a.author, a.excerpt].some((f) => String(f || '').toLowerCase().includes(q))) return false;
    if (categoryEl.value && String(a.category || '') !== categoryEl.value) return false;
    if (statusEl.value && statusOf(a).key !== statusEl.value) return false;
    return true;
  }

  function isoOf(a) {
    if (a.publishedAt) return String(a.publishedAt).slice(0, 10);
    const t = Date.parse(a.date || '');
    return Number.isFinite(t) ? new Date(t).toISOString().slice(0, 10) : '';
  }

  function render() {
    const ordered = resolveOrder();
    const pinned = new Set((settings.pinned || []).map(num));
    const visible = ordered.filter(matchesFilters);
    const manual = settings.mode === 'manual';
    // style.display, not the hidden attribute: .order-field sets display:flex,
    // which wins over [hidden] and left the control on screen in chronological
    // mode, where it does nothing.
    unplacedField.style.display = manual ? '' : 'none';

    countEl.textContent = visible.length === ordered.length
      ? `${ordered.length} статей`
      : `${visible.length} из ${ordered.length}`;

    listEl.innerHTML = visible.map((a, idx) => {
      const st = statusOf(a);
      const id = num(a.id);
      const position = ordered.indexOf(a) + 1;
      return `
        <div class="order-row${pinned.has(id) ? ' pinned' : ''}${expanded.has(id) ? ' expanded' : ''}" data-id="${id}" draggable="${manual ? 'true' : 'false'}">
          <input type="checkbox" class="order-check" data-id="${id}" ${selected.has(id) ? 'checked' : ''} title="Выбрать для массового действия" />
          <span class="order-handle" title="${manual ? 'Перетащить' : 'Перетаскивание работает в ручном режиме'}">⠿</span>
          <span class="order-num">${String(position).padStart(2, '0')}</span>
          <div class="order-move">
            <button class="order-move-btn" data-act="up" data-id="${id}" type="button" ${idx === 0 ? 'disabled' : ''}>▲</button>
            <button class="order-move-btn" data-act="down" data-id="${id}" type="button" ${idx === visible.length - 1 ? 'disabled' : ''}>▼</button>
          </div>
          <button class="order-pin" data-act="pin" data-id="${id}" type="button" title="${pinned.has(id) ? 'Открепить' : 'Закрепить вверху'}">${pinned.has(id) ? '📌' : '📍'}</button>
          ${a.imageUrl ? `<img class="order-thumb" src="${escapeHtml(a.imageUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer" />` : '<div class="order-thumb"></div>'}
          <div class="order-info">
            <div class="order-title">${escapeHtml(a.title || 'Без заголовка')}</div>
            <div class="order-meta">${escapeHtml(a.category || '—')}${a.subcategory ? ' / ' + escapeHtml(a.subcategory) : ''} · ID ${id} · ${escapeHtml(a.author || 'без автора')}</div>
          </div>
          <input class="order-date" type="date" value="${escapeHtml(isoOf(a))}" data-id="${id}" title="publishedAt — по нему строится хронология" />
          <span class="order-status order-status--${st.key}">${st.label}</span>
          <button class="order-expand" data-act="expand" data-id="${id}" type="button" title="Настройки карточки">${expanded.has(id) ? '▴' : '▾'}</button>
        </div>
        ${expanded.has(id) ? cardSettings(a) : ''}`;
    }).join('') || '<div class="order-empty">Ничего не найдено по текущим фильтрам.</div>';

    renderPreview(ordered);
  }

  /* Card settings for one article. Every field is an override with the real
     one shown as the placeholder, so an empty box means "use the article's own"
     rather than "blank on the card" — the fallback is in the renderer, and the
     placeholder is how an editor sees that without reading code. */
  function cardSettings(a) {
    const id = num(a.id);
    const focus = String(a.previewFocus || '');
    const focusOptions = ['', 'center top', 'center center', 'center bottom', 'left center', 'right center'];
    const focusLabels = { '': 'по умолчанию (центр)', 'center top': 'верх', 'center center': 'центр', 'center bottom': 'низ', 'left center': 'слева', 'right center': 'справа' };
    return `
      <div class="order-card-settings" data-for="${id}">
        <label class="order-cs-field order-cs-wide">
          <span>Заголовок на карточке</span>
          <input type="text" data-cs="previewTitle" data-id="${id}" value="${escapeHtml(a.previewTitle || '')}" placeholder="${escapeHtml(a.title || '')}" />
        </label>
        <label class="order-cs-field order-cs-wide">
          <span>Описание на карточке</span>
          <textarea data-cs="previewExcerpt" data-id="${id}" rows="2" placeholder="${escapeHtml(String(a.excerpt || '').slice(0, 120))}">${escapeHtml(a.previewExcerpt || '')}</textarea>
        </label>
        <label class="order-cs-field order-cs-wide">
          <span>Обложка карточки (URL)</span>
          <input type="url" data-cs="previewImageUrl" data-id="${id}" value="${escapeHtml(a.previewImageUrl || '')}" placeholder="${escapeHtml(a.imageUrl || 'как у статьи')}" />
        </label>
        <label class="order-cs-field">
          <span>Кадрирование</span>
          <select data-cs="previewFocus" data-id="${id}">
            ${focusOptions.map((o) => `<option value="${escapeHtml(o)}"${o === focus ? ' selected' : ''}>${escapeHtml(focusLabels[o] || o)}</option>`).join('')}
          </select>
        </label>
        <label class="order-cs-check">
          <input type="checkbox" data-cs="previewHideExcerpt" data-id="${id}"${a.previewHideExcerpt ? ' checked' : ''} />
          <span>Без описания</span>
        </label>
        <label class="order-cs-check">
          <input type="checkbox" data-cs="previewHideAuthor" data-id="${id}"${a.previewHideAuthor ? ' checked' : ''} />
          <span>Без автора</span>
        </label>
        <label class="order-cs-check">
          <input type="checkbox" data-cs="hideOnHome" data-id="${id}"${a.hideOnHome ? ' checked' : ''} />
          <span>Не показывать на главной</span>
        </label>
        <label class="order-cs-check">
          <input type="checkbox" data-cs="hideInList" data-id="${id}"${a.hideInList ? ' checked' : ''} />
          <span>Не показывать в разделе «Статьи»</span>
        </label>
        <div class="order-cs-note">Пустое поле = берётся из самой статьи. Заголовок и описание переводятся, обложка и кадрирование общие для всех языков.</div>
        <div class="order-cs-danger">
          <button class="btn btn-sm order-cs-delete" data-act="delete" data-id="${id}" type="button">Удалить статью</button>
          <span>Из основного списка и из всех переводов. Применится при сохранении.</span>
        </div>
      </div>`;
  }

  function renderPreview(ordered) {
    const limitRaw = Number((parseEditorJsonSafe()?.homepage?.articles || {}).limit);
    const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? limitRaw : 0;
    homeLimitEl.textContent = limit ? `· первые ${limit}` : '· все';
    const card = (a, i) => `
      <div class="order-card">
        <span class="order-card-num">${i + 1}</span>
        ${a.imageUrl ? `<img src="${escapeHtml(a.imageUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer" />` : '<div class="order-card-empty"></div>'}
        <div class="order-card-cat">${escapeHtml(a.category || '')}</div>
        <div class="order-card-title">${escapeHtml(a.title || '')}</div>
      </div>`;
    const live = ordered.filter((a) => statusOf(a).key === 'live');
    // Same two filters the site applies (homepageArticleFeed / the grid), so
    // hiding a piece from one surface is visible here rather than only after
    // a deploy.
    const home = live.filter((a) => !a.hideOnHome);
    const list = live.filter((a) => !a.hideInList);
    homeEl.innerHTML = (limit ? home.slice(0, limit) : home).map(card).join('') || '<p class="order-empty">Нет статей для главной.</p>';
    allEl.innerHTML = list.map(card).join('') || '<p class="order-empty">Нет статей для раздела.</p>';
    applyPreviewSurface();
  }

  /* Which surface the preview column is showing. Both lists are rendered and one
     is hidden, rather than re-rendering on every switch: the lists are fifteen
     rows of text and the switch should feel like looking, not loading. */
  let previewSurface = 'home';
  function applyPreviewSurface() {
    homeEl.hidden = previewSurface !== 'home';
    allEl.hidden = previewSurface !== 'all';
    root.querySelectorAll('.order-preview-tab').forEach((tab) => {
      tab.setAttribute('aria-selected', String(tab.dataset.surface === previewSurface));
    });
  }
  root.querySelectorAll('.order-preview-tab').forEach((tab) => {
    tab.addEventListener('click', () => { previewSurface = tab.dataset.surface; applyPreviewSurface(); });
  });

  /* Reordering only ever rewrites manualOrder, and switches the mode to manual
     if it was not already: dragging a row in chronological mode used to be the
     obvious thing to try, and silently doing nothing is the worst answer. */
  function moveTo(id, targetId) {
    const ordered = resolveOrder().map((a) => num(a.id));
    const from = ordered.indexOf(num(id));
    const to = ordered.indexOf(num(targetId));
    if (from < 0 || to < 0 || from === to) return;
    ordered.splice(to, 0, ordered.splice(from, 1)[0]);
    settings.mode = 'manual';
    settings.manualOrder = ordered;
    modeEl.value = 'manual';
    render();
  }

  function nudge(id, delta) {
    const ordered = resolveOrder().map((a) => num(a.id));
    const from = ordered.indexOf(num(id));
    const to = from + delta;
    if (from < 0 || to < 0 || to >= ordered.length) return;
    ordered.splice(to, 0, ordered.splice(from, 1)[0]);
    settings.mode = 'manual';
    settings.manualOrder = ordered;
    modeEl.value = 'manual';
    render();
  }

  function togglePin(id) {
    const key = num(id);
    const pinned = (settings.pinned || []).map(num);
    settings.pinned = pinned.includes(key) ? pinned.filter((p) => p !== key) : [...pinned, key];
    render();
  }

  /** Load the current content JSON into the screen. */
  function load() {
    const data = parseEditorJsonSafe();
    if (!data) {
      listEl.innerHTML = '<div class="order-empty">Загрузите JSON (кнопка «Загрузить»), чтобы увидеть статьи.</div>';
      return;
    }
    articles = Array.isArray(data.articles) ? data.articles.slice() : [];
    const saved = (data.homepage && data.homepage.articleOrder) || {};
    settings = {
      mode: saved.mode === 'manual' ? 'manual' : 'chronological',
      pinned: Array.isArray(saved.pinned) ? saved.pinned.map(num) : [],
      manualOrder: Array.isArray(saved.manualOrder) ? saved.manualOrder.map(num) : [],
      unplaced: saved.unplaced === 'bottom' ? 'bottom' : 'top',
    };
    modeEl.value = settings.mode;
    unplacedEl.value = settings.unplaced;
    const cats = [...new Set(articles.map((a) => String(a.category || '')).filter(Boolean))].sort();
    categoryEl.innerHTML = '<option value="">Все рубрики</option>' + cats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    render();
  }

  /* Write the arrangement back into the shared editor JSON. Dates written here
     go straight onto the article as publishedAt, which is what the site sorts
     by; `date` is left exactly as the editor typed it, because that string is
     the line a reader sees and is nobody else's to rewrite. */
  function apply() {
    const data = parseEditorJsonSafe();
    if (!data) { showToast('error', 'JSON не разобран — загрузите контент.'); return false; }
    data.homepage = data.homepage || {};
    data.homepage.articleOrder = {
      mode: settings.mode,
      pinned: (settings.pinned || []).map(num),
      manualOrder: settings.mode === 'manual' ? (settings.manualOrder || []).map(num) : [],
      unplaced: settings.unplaced,
    };
    const CARD_FIELDS = ['previewTitle', 'previewExcerpt', 'previewImageUrl', 'previewFocus', 'previewHideExcerpt', 'previewHideAuthor', 'hideOnHome', 'hideInList'];
    const edited = new Map(articles.map((a) => [num(a.id), a]));
    (data.articles || []).forEach((a) => {
      const mine = edited.get(num(a.id));
      if (!mine) return;
      if (mine.publishedAt) a.publishedAt = mine.publishedAt; else delete a.publishedAt;
      // Deleting a cleared override matters: leaving the old value behind would
      // make an emptied box do nothing, which is the opposite of what it says.
      CARD_FIELDS.forEach((key) => {
        if (mine[key] === undefined) delete a[key]; else a[key] = mine[key];
      });
    });
    /* Removals are applied by rebuilding the list, not by patching entries:
       an article the editor deleted here must leave data.articles entirely, and
       a per-entry loop can only ever change what is still there. */
    if (removed.size) {
      data.articles = (data.articles || []).filter((a) => !removed.has(num(a.id)));
      const order = data.homepage.articleOrder;
      order.pinned = (order.pinned || []).filter((id) => !removed.has(num(id)));
      order.manualOrder = (order.manualOrder || []).filter((id) => !removed.has(num(id)));
      /* Translations keep their own copy of every article. Left behind, the
         next reader in that language gets a deleted draft merged onto a live
         id — the recycled-id incident this content has already had once. */
      const buckets = data.localizedCollections || {};
      Object.keys(buckets).forEach((lang) => {
        const bucket = buckets[lang];
        if (bucket && Array.isArray(bucket.articles)) {
          bucket.articles = bucket.articles.filter((a) => !removed.has(num(a.id)));
        }
      });
    }
    editor.value = JSON.stringify(data, null, 2);
    updateEditorState();
    return true;
  }

  /* Two buttons, because they are two different promises.
     "Записать в JSON" stages the change locally, which is what the rest of this
     admin does. "Сохранить" does that AND publishes, because an editor who has
     just rearranged the front page should not have to know that a second button
     somewhere else is what makes it real — and because a delete that is only
     staged looks exactly like a delete that happened, right up until the next
     reload brings the draft back. */
  function applyAndTell() {
    if (apply()) showToast('success', 'Порядок записан в JSON. Нажмите «Сохранить», чтобы отправить на VPS.');
  }

  async function saveToVps() {
    if (!apply()) return;
    const globalSave = byId('saveBtn');
    if (!globalSave) { showToast('error', 'Не найдена кнопка публикации — сохраните вручную.'); return; }
    globalSave.click();
  }

  listEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.dataset.act === 'pin') togglePin(id);
    if (btn.dataset.act === 'up') nudge(id, -1);
    if (btn.dataset.act === 'down') nudge(id, 1);
    if (btn.dataset.act === 'delete') {
      const key = num(id);
      const article = articles.find((a) => num(a.id) === key);
      const title = (article && (article.title || '')) || `#${key}`;
      /* Confirm, because this is the one action on the screen that destroys
         content rather than rearranging it. The wording says what will actually
         happen and when — a "Запись удалена" toast for something that only left
         the local JSON is how three drafts came back from the dead. */
      if (!window.confirm(`Удалить статью «${String(title).slice(0, 60)}»?\n\nОна исчезнет из основного списка и из всех переводов. Удаление уйдёт на сервер, когда вы нажмёте «Сохранить».`)) return;
      removed.add(key);
      articles = articles.filter((a) => num(a.id) !== key);
      settings.pinned = (settings.pinned || []).filter((p) => num(p) !== key);
      settings.manualOrder = (settings.manualOrder || []).filter((p) => num(p) !== key);
      expanded.delete(key);
      selected.delete(key);
      render();
      showToast('success', 'Статья убрана из списка. Нажмите «Сохранить», чтобы удалить её на сервере.');
      return;
    }
    if (btn.dataset.act === 'expand') {
      const key = num(id);
      if (expanded.has(key)) expanded.delete(key); else expanded.add(key);
      render();
    }
  });

  /* Card fields are written straight onto the working article. An emptied box
     DELETES the key rather than storing "": an empty string is a value, and it
     would override the article's own title with nothing. */
  listEl.addEventListener('input', (e) => {
    const field = e.target.closest('[data-cs]');
    if (!field) return;
    const article = articles.find((a) => num(a.id) === num(field.dataset.id));
    if (!article) return;
    const key = field.dataset.cs;
    if (field.type === 'checkbox') {
      if (field.checked) article[key] = true; else delete article[key];
      return;
    }
    const value = String(field.value || '').trim();
    if (value) article[key] = value; else delete article[key];
    // No re-render on every keystroke: it would take the focus out of the box.
    if (key === 'previewTitle') {
      const row = listEl.querySelector(`.order-row[data-id="${num(article.id)}"] .order-title`);
      if (row) row.textContent = value || article.title || 'Без заголовка';
    }
  });

  listEl.addEventListener('change', (e) => {
    const input = e.target.closest('.order-date');
    if (!input) return;
    const article = articles.find((a) => num(a.id) === num(input.dataset.id));
    if (!article) return;
    // An emptied field clears publishedAt rather than storing "", so the
    // article falls back to its display date instead of parsing an empty string.
    if (input.value) article.publishedAt = input.value; else delete article.publishedAt;
    render();
  });

  listEl.addEventListener('dragstart', (e) => {
    const row = e.target.closest('.order-row');
    if (!row) return;
    dragId = row.dataset.id;
    row.classList.add('dragging');
  });
  listEl.addEventListener('dragend', (e) => {
    e.target.closest('.order-row')?.classList.remove('dragging');
    dragId = null;
  });
  listEl.addEventListener('dragover', (e) => { if (dragId) e.preventDefault(); });
  listEl.addEventListener('drop', (e) => {
    const row = e.target.closest('.order-row');
    if (!row || !dragId) return;
    e.preventDefault();
    moveTo(dragId, row.dataset.id);
  });

  modeEl.addEventListener('change', () => {
    settings.mode = modeEl.value === 'manual' ? 'manual' : 'chronological';
    // Entering manual mode with an empty sequence would look like "the order
    // reset": seed it from what is on screen, which is what the editor sees.
    if (settings.mode === 'manual' && !(settings.manualOrder || []).length) {
      settings.manualOrder = resolveOrder().map((a) => num(a.id));
    }
    render();
  });
  unplacedEl.addEventListener('change', () => { settings.unplaced = unplacedEl.value; render(); });
  [searchEl, categoryEl, statusEl].forEach((el) => el.addEventListener('input', render));
  byId('orderSortByDateBtn').addEventListener('click', () => {
    settings.mode = 'chronological';
    settings.manualOrder = [];
    modeEl.value = 'chronological';
    render();
    showToast('success', 'Порядок сброшен к хронологии. Закрепления сохранены.');
  });
  byId('orderApplyBtn').addEventListener('click', applyAndTell);
  byId('orderSaveBtn')?.addEventListener('click', saveToVps);

  /* ── Bulk actions ────────────────────────────────────────────────────────
     Everything here is something an editor would otherwise do row by row on a
     journal that only grows. They all work on the CURRENT selection, and the
     two that move things switch to manual mode for the same reason a single
     drag does: a move that silently does nothing is worse than no move. */
  const bulkBar = byId('orderBulk');
  const bulkCount = byId('orderBulkCount');
  const selectAllEl = byId('orderSelectAll');

  function syncBulkBar() {
    bulkBar.hidden = selected.size === 0;
    bulkCount.textContent = `выбрано: ${selected.size}`;
  }

  function selectedInOrder() {
    return resolveOrder().map((a) => num(a.id)).filter((id) => selected.has(id));
  }

  function bulkMove(edge) {
    const ordered = resolveOrder().map((a) => num(a.id));
    const picked = selectedInOrder();
    if (!picked.length) return;
    const rest = ordered.filter((id) => !selected.has(id));
    settings.mode = 'manual';
    settings.manualOrder = edge === 'top' ? [...picked, ...rest] : [...rest, ...picked];
    modeEl.value = 'manual';
    render();
  }

  listEl.addEventListener('change', (e) => {
    const box = e.target.closest('.order-check');
    if (!box) return;
    const id = num(box.dataset.id);
    if (box.checked) selected.add(id); else selected.delete(id);
    syncBulkBar();
  });

  selectAllEl.addEventListener('change', () => {
    const visible = resolveOrder().filter(matchesFilters).map((a) => num(a.id));
    if (selectAllEl.checked) visible.forEach((id) => selected.add(id));
    else visible.forEach((id) => selected.delete(id));
    render();
    syncBulkBar();
  });

  bulkBar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-bulk]');
    if (!btn || !selected.size) return;
    const act = btn.dataset.bulk;
    const picked = selectedInOrder();
    if (act === 'pin') {
      const pinned = (settings.pinned || []).map(num);
      settings.pinned = [...pinned, ...picked.filter((id) => !pinned.includes(id))];
    }
    if (act === 'unpin') settings.pinned = (settings.pinned || []).map(num).filter((id) => !selected.has(id));
    if (act === 'top' || act === 'bottom') bulkMove(act);
    if (act === 'hideHome' || act === 'showHome') {
      articles.forEach((a) => {
        if (!selected.has(num(a.id))) return;
        if (act === 'hideHome') a.hideOnHome = true; else delete a.hideOnHome;
      });
    }
    render();
  });

  /* ── One-click sequences ─────────────────────────────────────────────────
     "By date" returns to chronology and drops the manual list, because that is
     what going back to chronology means. The other three PRODUCE a manual
     sequence: they are one-off arrangements, not rules the site should keep
     applying as new articles arrive. */
  byId('orderSortByDateBtn').addEventListener('click', () => {
    const key = byId('orderSortKey').value;
    if (key === 'date') {
      settings.mode = 'chronological';
      settings.manualOrder = [];
      modeEl.value = 'chronological';
      render();
      showToast('success', 'Порядок сброшен к хронологии. Закрепления сохранены.');
      return;
    }
    const current = resolveOrder();
    let sorted;
    if (key === 'updated') sorted = current.slice().sort((a, b) => (Date.parse(b.updatedAt || '') || 0) - (Date.parse(a.updatedAt || '') || 0));
    else if (key === 'title') sorted = current.slice().sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), 'ru'));
    else sorted = current.slice().reverse();
    settings.mode = 'manual';
    settings.manualOrder = sorted.map((a) => num(a.id));
    modeEl.value = 'manual';
    render();
    showToast('success', 'Готово. Порядок стал ручным — его можно править дальше.');
  });

  /* ── Homepage feed controls ──────────────────────────────────────────────
     They already existed in the homepage tab, but they decide what this screen
     is previewing, so they belong next to the preview. Written to the same
     homepage.articles / homepage.layout.articles keys the homepage tab uses. */
  const homeLimit = byId('orderHomeLimit');
  const homeColumns = byId('orderHomeColumns');
  const homeDesc = byId('orderHomeShowDescription');
  const homeRead = byId('orderHomeShowReadAll');

  function loadHomeControls() {
    const data = parseEditorJsonSafe() || {};
    const hp = data.homepage || {};
    const limit = Number((hp.articles || {}).limit);
    homeLimit.value = Number.isFinite(limit) && limit > 0 ? String(limit) : '';
    const layout = (hp.layout || {}).articles || {};
    homeColumns.value = layout.columns ? String(layout.columns) : '';
    homeDesc.checked = layout.showDescription !== false;
    homeRead.checked = layout.showReadAll !== false;
  }

  function applyHomeControls() {
    const data = parseEditorJsonSafe();
    if (!data) { showToast('error', 'JSON не разобран — загрузите контент.'); return; }
    data.homepage = data.homepage || {};
    data.homepage.articles = data.homepage.articles || {};
    const limit = Number(homeLimit.value);
    if (Number.isFinite(limit) && limit > 0) data.homepage.articles.limit = Math.round(limit);
    else delete data.homepage.articles.limit;
    data.homepage.layout = data.homepage.layout || {};
    const layout = data.homepage.layout.articles = data.homepage.layout.articles || {};
    if (homeColumns.value) layout.columns = Number(homeColumns.value); else delete layout.columns;
    layout.showDescription = homeDesc.checked;
    layout.showReadAll = homeRead.checked;
    editor.value = JSON.stringify(data, null, 2);
    updateEditorState();
    render();
  }

  [homeLimit, homeColumns, homeDesc, homeRead].forEach((el) => el.addEventListener('change', applyHomeControls));

  window._renderArticleOrderTab = () => { load(); loadHomeControls(); syncBulkBar(); };
})();

/* ═══ АНКЕТЫ АВТОРОВ ═══════════════════════════════════════════════════════

   Конструктор вопросов, ссылка автору и его ответы — в одном месте, рядом с
   материалом, к которому анкета относится. Раньше редакция для этого уходила
   в Google Forms: вопросы там, ответы там, а имя и почта автора — на чужом
   сервере под чужой политикой хранения.

   Служба анкет живёт отдельным процессом (api.eprisjournal.com/forms) и не
   зависит от выката сайта: приём ответа не должен падать оттого, что кто-то
   правит статью.                                                            */
const FORMS_API = 'https://api.eprisjournal.com/forms';
const FORM_FIELD_TYPES = [
  ['short-text', 'Короткий ответ'],
  ['long-text', 'Развёрнутый ответ'],
  ['email', 'Почта'],
  ['url', 'Ссылка'],
  ['number', 'Число'],
  ['date', 'Дата'],
  ['single-choice', 'Один из списка'],
  ['multi-choice', 'Несколько из списка'],
  ['files', 'Файлы (фото, макеты, любые)'],
  ['image', 'Картинка (иллюстрация, без ответа)'],
  ['consent', 'Согласие (галочка)'],
  ['section', 'Раздел (без ответа)'],
];

let formsCache = [];
const FORMS_ARCHIVE_KEY = 'epris_forms_archive_manual';
const FORMS_ARCHIVE_SILENT_DAYS = 60;
let formsArchiveView = null;
/* Состояние загрузки списка анкет. Без него пустой formsCache означал сразу
   две разные вещи — «ещё не спросили сервер» и «анкет действительно нет», —
   и экран успевал сказать «пока ни одной анкеты» до того, как ответ приходил.
   Редакция читала это как потерю данных. */
let formsLoadState = 'idle';
// Какие вопросы раскрыты, и есть ли несохранённые правки: и то, и другое
// переживает перерисовку списка, поэтому лежит рядом с черновиком.
const formsOpenFields = new Set();
let formsDirty = false;
let formsDraft = null;      // анкета, открытая в редакторе
let formsResponses = null;  // ответы открытой анкеты, если их запросили

async function formsFetch(path, options = {}) {
  const response = await fetch(`${FORMS_API}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', 'X-Admin-Password': getAdminPassword(), ...(options.headers || {}) },
  });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!response.ok) throw new Error(data?.error || `HTTP ${response.status}`);
  return data;
}

/* Короткий адрес для писем и мессенджеров: та же страница, что и /form/. */
function formShortUrl(form) {
  return `https://eprisjournal.com/f/${form.slug}`;
}

function formPublicUrl(form, token) {
  const base = `https://eprisjournal.com/form/${form.slug}`;
  // Персональная ссылка теперь читается: /f/<анкета>/<имя>, без параметров и
  // случайных знаков. Старый вид со знаком вопроса сервер по-прежнему принимает.
  return token ? `https://eprisjournal.com/f/${form.slug}/${token}` : base;
}

/* СКОЛЬКО ОТВЕТОВ ПРИШЛО, ПОКА НАС НЕ БЫЛО.
 *
 * Раньше узнать о новом ответе можно было единственным способом: открыть
 * «Анкеты», зайти в анкету, нажать «ответы». Если анкет несколько, обойти надо
 * все, и человек по ту сторону всё это время ждёт.
 *
 * Панель запоминает, сколько ответов было у каждой анкеты в последний раз,
 * когда их читали. Разница и есть «новые». Хранится у пользователя, потому что
 * прочитал их конкретный редактор, а не редакция вообще.                     */
const FORMS_SEEN_KEY = 'epris_forms_seen_counts';

function formsSeenCounts() {
  try { return JSON.parse(localStorage.getItem(FORMS_SEEN_KEY) || '{}') || {}; }
  catch { return {}; }
}

function markFormResponsesSeen(formId, count) {
  const seen = formsSeenCounts();
  seen[formId] = Number(count) || 0;
  try { localStorage.setItem(FORMS_SEEN_KEY, JSON.stringify(seen)); } catch {}
  renderFormsUnreadBadge();
}

function formsUnreadCount() {
  const seen = formsSeenCounts();
  return formsCache.reduce((total, form) => {
    const now = Number(form.responses) || 0;
    // Анкета, которой ещё не открывали: все ответы в ней новые.
    const before = Object.prototype.hasOwnProperty.call(seen, form.id) ? Number(seen[form.id]) || 0 : 0;
    return total + Math.max(0, now - before);
  }, 0);
}

function renderFormsUnreadBadge() {
  const badge = document.getElementById('formsUnreadBadge');
  if (!badge) return;
  const count = formsUnreadCount();
  badge.hidden = count === 0;
  badge.textContent = count > 99 ? '99+' : String(count);
  badge.title = count ? `Новых ответов: ${count}` : '';
}

async function loadForms(selectId) {
  const list = document.getElementById('formsList');
  if (!list) return;
  formsLoadState = 'loading';
  renderFormsList();
  renderFormEditor();
  try {
    const data = await formsFetch('/list');
    formsCache = Array.isArray(data?.forms) ? data.forms : [];
    formsLoadState = 'ready';
  } catch (error) {
    formsLoadState = 'error';
    list.innerHTML = `<p class="muted">Не удалось загрузить: ${escapeHtml(error.message)}</p>`;
    renderFormEditor();
    return;
  }
  renderFormsList();
  renderFormsUnreadBadge();
  if (selectId) openFormEditor(selectId);
  // Без выбранной анкеты правая колонка рисуется своим пустым состоянием, а не
  // остаётся заглушкой из разметки страницы.
  else if (!formsDraft) renderFormEditor();
}

function renderFormsList() {
  const list = document.getElementById('formsList');
  if (!list) return;
  if (formsLoadState === 'loading' || formsLoadState === 'idle') {
    /* Заготовки строк, а не слово «загрузка»: место под список занято сразу,
       и он не прыгает, когда ответ приходит. */
    list.innerHTML = '<div class="forms-list-skeleton" aria-hidden="true">'
      + '<span></span><span></span><span></span>'
      + '</div><p class="muted forms-list-loading" role="status">Читаем список анкет…</p>';
    return;
  }
  if (!formsCache.length) {
    list.innerHTML = '<p class="muted">Пока ни одной анкеты. Нажмите «Новая анкета».</p>';
    return;
  }
  const statusLabel = { draft: 'черновик', open: 'открыта', closed: 'закрыта' };
  const seen = formsSeenCounts();
  const unreadOf = (form) => {
    const before = Object.prototype.hasOwnProperty.call(seen, form.id) ? Number(seen[form.id]) || 0 : 0;
    return Math.max(0, (Number(form.responses) || 0) - before);
  };
  const archIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="5"/><path d="M5 9v11h14V9"/><path d="M10 13h4"/></svg>';
  const backIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>';
  const row = (form) => {
    const unread = unreadOf(form);
    const inArchive = isFormArchived(form);
    const showStatus = form.status !== 'open';
    return `
    <div class="forms-row">
    <button type="button" class="forms-list-item${formsDraft && formsDraft.id === form.id ? ' is-active' : ''}${unread ? ' has-unread' : ''}" data-form-open="${escapeHtml(form.id)}">
      <span class="forms-list-top">
        <strong>${escapeHtml(form.title)}</strong>
        ${form.responses ? `<em title="${unread ? `Новых ответов: ${unread}` : 'Ответов'}">${unread || form.responses}</em>` : ''}
      </span>
      ${showStatus || form.access === 'invite' ? `<span class="forms-list-meta">
        ${showStatus ? `<i class="forms-dot forms-dot--${escapeHtml(form.status)}"></i>${escapeHtml(statusLabel[form.status] || form.status)}` : ''}
        ${form.access === 'invite' ? `${showStatus ? ' · ' : ''}${form.invites} приглашений` : ''}
      </span>` : ''}
    </button>
    <button type="button" class="forms-row-archive" data-form-archive-toggle="${escapeHtml(form.id)}" title="${inArchive ? 'Вернуть из архива' : 'В архив'}" aria-label="${inArchive ? 'Вернуть из архива' : 'В архив'}: ${escapeHtml(form.title)}">${inArchive ? backIcon : archIcon}</button>
    </div>`;
  };
  const archiveGroups = (forms) => {
    const answered = forms.filter((form) => (Number(form.responses) || 0) > 0);
    const silent = forms.filter((form) => !(Number(form.responses) || 0));
    return (answered.length ? `<p class="forms-group-head">Ответили <span>${answered.length}</span></p>${answered.map(row).join('')}` : '')
      + (silent.length ? `<p class="forms-group-head">Без ответа <span>${silent.length}</span></p>${silent.map(row).join('')}` : '');
  };
  const archived = formsCache.filter(isFormArchived);
  const active = formsCache.filter((form) => !isFormArchived(form));
  // An archived form that is open in the editor keeps the archive view open.
  if (formsDraft && formsDraft.id && archived.some((form) => form.id === formsDraft.id) && formsArchiveView === null) formsArchiveView = true;
  if (formsArchiveView) {
    list.innerHTML = `
      <button type="button" class="forms-archive-back" data-forms-archive="close">
        <span aria-hidden="true">←</span><span>Архив</span><small>${archived.length}</small>
      </button>
      ${archived.length ? archiveGroups(archived) : '<p class="muted forms-archive-empty">В архиве пусто.</p>'}`;
    return;
  }
  const archiveUnread = archived.reduce((total, form) => total + unreadOf(form), 0);
  const archiveRow = archived.length ? `
    <button type="button" class="forms-archive-row" data-forms-archive="open" aria-label="Архив: ${archived.length} анкет">
      <span class="forms-archive-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="5"/><path d="M5 9v11h14V9"/><path d="M10 13h4"/></svg></span>
      <span class="forms-archive-text">
        <strong>Архив</strong>
        <span>${escapeHtml(archived.slice(0, 4).map((form) => String(form.title || '').split(/\s[–-]\s/)[0]).join(', '))}${archived.length > 4 ? '…' : ''}</span>
      </span>
      <em${archiveUnread ? ' class="is-unread"' : ''} title="${archiveUnread ? `Новых ответов: ${archiveUnread}` : 'Анкет в архиве'}">${archiveUnread || archived.length}</em>
    </button>` : '';
  list.innerHTML = archiveRow + (active.length ? active.map(row).join('') : '<p class="muted forms-archive-empty">Все анкеты в архиве.</p>');
}

/* Архив анкет, как в Telegram: свёрнутая строка сверху списка.
   Сам уходит туда опрос, на который уже ответили, закрытый и тот, что молчит
   больше двух месяцев. Вручную можно убрать в архив или вернуть:
   выбор помнится в этом браузере и сильнее правила. */
function formsArchiveManual() {
  try { return JSON.parse(localStorage.getItem(FORMS_ARCHIVE_KEY) || '{}') || {}; }
  catch { return {}; }
}
function isFormArchivedByRule(form) {
  if (!form) return false;
  if ((Number(form.responses) || 0) > 0) return true;
  if (form.status === 'closed') return true;
  const since = Date.parse(form.updatedAt || form.createdAt || '');
  return Number.isFinite(since) && Date.now() - since > FORMS_ARCHIVE_SILENT_DAYS * 86400000;
}
function isFormArchived(form) {
  if (!form) return false;
  const manual = formsArchiveManual()[form.id];
  if (manual === 'in') return true;
  if (manual === 'out') return false;
  return isFormArchivedByRule(form);
}
function setFormArchived(formId, archived, { keepView = false } = {}) {
  const manual = formsArchiveManual();
  const form = formsCache.find((item) => item.id === formId);
  if (form && isFormArchivedByRule(form) === archived) delete manual[formId];
  else manual[formId] = archived ? 'in' : 'out';
  try { localStorage.setItem(FORMS_ARCHIVE_KEY, JSON.stringify(manual)); } catch {}
  if (!keepView) formsArchiveView = archived ? formsArchiveView : false;
  renderFormsList();
  renderFormEditor();
}

/* Шаблоны — не украшение, а способ не начинать с пустого экрана. Это четыре
   анкеты, которые редакция и так составляет руками каждый раз. */
const FORM_TEMPLATES = {
  author: {
    title: 'Author questionnaire',
    description: 'A few questions before we publish your piece.',
    thankYou: 'Thank you — the editors will be in touch.',
    fields: [
      { type: 'section', label: 'About you' },
      { type: 'short-text', label: 'Full name', required: true, placeholder: 'Maria Ivanova' },
      { type: 'email', label: 'Email', required: true, placeholder: 'you@example.com' },
      { type: 'section', label: 'About the piece' },
      { type: 'long-text', label: 'What is the story about?', hint: 'Two or three sentences are enough.', required: true },
      { type: 'files', label: 'Your work', hint: 'Any format.' },
      { type: 'consent', label: 'Publication consent', placeholder: 'Yes, EPRIS may publish this material.', required: true },
    ],
  },
  interview: {
    title: 'Interview questions',
    description: 'Answer in your own words — we edit for length, not for voice.',
    thankYou: 'Thank you. We will send the edited text before publication.',
    fields: [
      { type: 'short-text', label: 'Name and what you do', required: true },
      { type: 'long-text', label: 'How did this project start?', required: true },
      { type: 'long-text', label: 'What went wrong along the way?' },
      { type: 'long-text', label: 'What are you working on next?' },
      { type: 'files', label: 'Photographs we may use', hint: 'Please send the highest resolution you have.' },
    ],
  },
  pitch: {
    title: 'Pitch a story',
    description: 'Tell us what you want to write and why it belongs in EPRIS.',
    thankYou: 'Thank you — we read every pitch.',
    fields: [
      { type: 'short-text', label: 'Your name', required: true },
      { type: 'email', label: 'Email', required: true },
      { type: 'long-text', label: 'The story in one paragraph', required: true },
      { type: 'single-choice', label: 'Section', options: ['Architecture', 'Design', 'Photography', 'Fashion'], required: true },
      { type: 'url', label: 'A link to your previous work' },
    ],
  },
  portfolio: {
    title: 'Portfolio submission',
    description: 'Send your work — we look at everything.',
    thankYou: 'Thank you. We will write if we want to publish.',
    fields: [
      { type: 'short-text', label: 'Name', required: true },
      { type: 'email', label: 'Email', required: true },
      { type: 'files', label: 'Your work', hint: 'Any format, up to 512 MB per file.', required: true },
      { type: 'long-text', label: 'A few words about the series' },
    ],
  },
};

/* Что не так с анкетой ДО того, как её открыли автору.

   Ошибки — то, из-за чего анкета не работает: некому отвечать (нет вопросов),
   вопрос без текста, список без вариантов. Замечания — то, из-за чего она
   работает плохо. */
function auditForm(form) {
  const errors = [];
  const warnings = [];
  const asked = form.fields.filter((field) => field.type !== 'section');
  if (!asked.length) errors.push('В анкете нет ни одного вопроса.');
  form.fields.forEach((field, index) => {
    const number = String(index + 1).padStart(2, '0');
    if (!String(field.label || '').trim()) errors.push(`Вопрос ${number}: пустой текст вопроса.`);
    if ((field.type === 'single-choice' || field.type === 'multi-choice') && !(field.options || []).filter(Boolean).length) {
      errors.push(`Вопрос ${number}: список без вариантов ответа.`);
    }
  });
  if (!asked.some((field) => field.required)) warnings.push('Ни один вопрос не обязателен — анкету можно прислать пустой.');
  if (!asked.some((field) => field.type === 'email')) warnings.push('Нет поля с почтой — ответить автору будет некуда.');
  if (!String(form.thankYou || '').trim()) warnings.push('Не задан текст после отправки — автор увидит только «спасибо».');
  if (form.status === 'open' && form.access === 'invite' && !(formsCache.find((item) => item.id === form.id)?.invites)) {
    warnings.push('Анкета по приглашению, но ни одной персональной ссылки ещё не создано.');
  }
  return { errors, warnings };
}

function blankForm(templateKey) {
  const template = FORM_TEMPLATES[templateKey];
  const base = {
    id: '', slug: '', title: 'Анкета автора', description: '', thankYou: 'Спасибо — ответы у редакции.',
    language: 'EN', status: 'draft', access: 'link',
    fields: [
      { id: '', type: 'short-text', label: 'Имя и фамилия', required: true, options: [] },
      { id: '', type: 'email', label: 'Почта', required: true, options: [] },
    ],
  };
  if (!template) return base;
  return {
    ...base,
    title: template.title,
    description: template.description,
    thankYou: template.thankYou,
    fields: template.fields.map((field) => ({ id: '', options: [], ...field })),
  };
}

async function openFormEditor(id, templateKey) {
  if (id) {
    try {
      const data = await formsFetch(`/${encodeURIComponent(id)}/responses`);
      formsDraft = JSON.parse(JSON.stringify(data.form));
      formsResponses = Array.isArray(data.responses) ? data.responses : [];
      // Анкету открыли вместе с ответами — значит их прочитали.
      markFormResponsesSeen(id, formsResponses.length);
    } catch (error) {
      showToast('error', `Не удалось открыть анкету: ${error.message}`);
      return;
    }
  } else {
    formsDraft = blankForm(templateKey);
    formsResponses = [];
    formsOpenFields.clear();
    formsDirty = true;
  }
  renderFormsList();
  renderFormEditor();
}

function renderFormEditor() {
  const host = document.getElementById('formsEditor');
  if (!host) return;
  if (!formsDraft && (formsLoadState === 'loading' || formsLoadState === 'idle')) {
    /* Пока список не пришёл, предлагать «начните с шаблона» нельзя: анкеты
       могут уже быть, и приглашение создать новую читается как «всё пропало». */
    host.innerHTML = '<div class="forms-empty forms-empty--loading"><p class="muted" role="status">Загружаем анкеты…</p></div>';
    return;
  }
  if (!formsDraft) {
    /* Пустой экран должен предлагать действие, а не сообщать о пустоте.
       Растянутая рамка со словами «выберите слева» занимала половину окна и
       ничего не давала нажать. */
    host.innerHTML = `<div class="forms-empty">
      <p class="forms-empty-kicker">Анкеты</p>
      <h3>Соберите анкету за пару минут</h3>
      <p class="muted">Вопросы, ссылка автору и ответы — здесь же. Начните с шаблона или с чистого листа.</p>
      <div class="forms-empty-actions">
        <button class="btn btn-primary" type="button" data-template="author">Анкета автора</button>
        <button class="btn" type="button" data-template="interview">Интервью</button>
        <button class="btn" type="button" data-template="pitch">Заявка на материал</button>
        <button class="btn" type="button" data-template="portfolio">Портфолио</button>
        <button class="btn" type="button" data-template="blank">С нуля</button>
      </div>
    </div>`;
    // Шаблоны на пустом экране работают теми же кнопками, что и в шапке.
    host.querySelectorAll('[data-template]').forEach((button) => {
      button.addEventListener('click', () => openFormEditor('', button.dataset.template === 'blank' ? '' : button.dataset.template));
    });
    return;
  }
  const form = formsDraft;
  const saved = Boolean(form.id);
  host.innerHTML = `
    <div class="forms-editor-head">
      <label class="field"><span>Название</span><input id="formTitle" type="text" value="${escapeHtml(form.title)}"></label>
      <div class="forms-editor-row">
        <label class="field"><span>Статус</span><select id="formStatus">
          <option value="draft"${form.status === 'draft' ? ' selected' : ''}>Черновик</option>
          <option value="open"${form.status === 'open' ? ' selected' : ''}>Открыта</option>
          <option value="closed"${form.status === 'closed' ? ' selected' : ''}>Закрыта</option>
        </select></label>
        <label class="field"><span>Доступ</span><select id="formAccess">
          <option value="link"${form.access === 'link' ? ' selected' : ''}>По ссылке</option>
          <option value="invite"${form.access === 'invite' ? ' selected' : ''}>По приглашению</option>
        </select></label>
        <label class="field"><span>Язык</span><select id="formLanguage">
          ${['EN', 'RU', 'UA'].map((lang) => `<option value="${lang}"${form.language === lang ? ' selected' : ''}>${lang}</option>`).join('')}
        </select></label>
      </div>
      <label class="field"><span>Адрес ссылки</span><input id="formSlug" type="text" value="${escapeHtml(form.slug || '')}" placeholder="author-questionnaire"><small class="muted">eprisjournal.com/form/<b>${escapeHtml(form.slug || '…')}</b> — латиницей; из русского заголовка адрес переводится сам.</small></label>
      <label class="field"><span>Вступление</span><textarea id="formDescription" rows="2">${escapeHtml(form.description || '')}</textarea></label>
      <label class="field"><span>Текст после отправки</span><textarea id="formThankYou" rows="2">${escapeHtml(form.thankYou || '')}</textarea></label>
      <div class="forms-editor-row">
        <label class="field"><span>Закрыть после даты</span>
          <input id="formClosesAt" type="date" value="${escapeHtml((form.closesAt || '').slice(0, 10))}"><small class="muted">Пусто — без срока.</small></label>
        <label class="field"><span>Закрыть после N ответов</span>
          <input id="formMaxResponses" type="number" min="0" value="${Number(form.maxResponses) || ''}" placeholder="без предела"></label>
      </div>
    </div>

    <div class="forms-fields" id="formFields">
      ${form.fields.map((field, index) => renderFormFieldRow(field, index)).join('') || '<p class="muted">Добавьте первый вопрос.</p>'}
    </div>
    ${(() => {
      const audit = auditForm(form);
      if (!audit.errors.length && !audit.warnings.length) return '';
      return `<div class="forms-audit${audit.errors.length ? ' is-error' : ''}">
        ${audit.errors.map((line) => `<p><b>Мешает публикации:</b> ${escapeHtml(line)}</p>`).join('')}
        ${audit.warnings.map((line) => `<p>${escapeHtml(line)}</p>`).join('')}
      </div>`;
    })()}
    <!-- Раньше кнопка была одна: «+ Вопрос» добавляла короткий текст, и тип
         приходилось менять в раскрытой карточке. Пять частых видов ставятся
         одним нажатием, остальные — через «ещё». -->
    <div class="forms-quick-add">
      <span>Добавить:</span>
      <button class="btn btn-sm" type="button" data-add-field="short-text">Текст</button>
      <button class="btn btn-sm" type="button" data-add-field="long-text">Развёрнутый</button>
      <button class="btn btn-sm" type="button" data-add-field="single-choice">Список</button>
      <button class="btn btn-sm" type="button" data-add-field="files">Файлы</button>
      <button class="btn btn-sm" type="button" data-add-field="image">Картинку</button>
      <button class="btn btn-sm" type="button" data-add-field="section">Раздел</button>
      <button class="btn btn-sm" type="button" id="formPasteFields">Вставить списком</button>
    </div>
    <div class="forms-paste" id="formPasteBox" hidden>
      <p class="muted">Вставьте вопросы как есть: по одному в строке. Нумерация и тире убираются сами; строка без вопросительного знака, оканчивающаяся двоеточием, становится разделом.</p>
      <textarea id="formPasteInput" rows="6" placeholder="1. Как начался проект?&#10;2. Что пошло не так?&#10;&#10;О себе:&#10;Имя и род занятий"></textarea>
      <div class="forms-paste-actions">
        <label class="field"><span>Тип ответа для всех</span>
          <select id="formPasteType">
            <option value="long-text">Развёрнутый ответ</option>
            <option value="short-text">Короткий ответ</option>
          </select></label>
        <label class="forms-field-required"><input type="checkbox" id="formPasteRequired"> сделать обязательными</label>
        <button class="btn btn-primary btn-sm" type="button" id="formPasteApply">Добавить вопросы</button>
        <span class="muted" id="formPasteCount"></span>
      </div>
    </div>
    <div class="forms-editor-actions">
      <button class="btn" type="button" id="formAddField">+ Ещё вопрос</button>
      <button class="btn btn-primary" type="button" id="formSave">Сохранить</button>
      ${saved ? `<button class="btn" type="button" data-form-archive-toggle="${escapeHtml(form.id)}">${isFormArchived(formsCache.find((item) => item.id === form.id) || form) ? 'Вернуть из архива' : 'В архив'}</button>` : ''}
      ${saved ? '<button class="btn" type="button" id="formDuplicate">Дублировать анкету</button>' : ''}
      ${saved && form.status === 'open' ? '<button class="btn" type="button" id="formPreviewToggle">Предпросмотр</button>' : ''}
      ${saved ? `<a class="btn" href="${escapeHtml(formPublicUrl(form))}" target="_blank" rel="noopener">Открыть анкету</a>` : ''}
      ${saved && form.status !== 'open' ? '<span class="muted">Анкета не открыта — по ссылке её пока не заполнить.</span>' : ''}
    </div>

    ${saved && form.status === 'open' ? '<div class="forms-preview" id="formPreview" hidden><iframe title="Предпросмотр анкеты" loading="lazy"></iframe></div>' : ''}
    ${saved ? `
    <div class="forms-share">
      <p class="panel-kicker">ССЫЛКА ДЛЯ АВТОРА</p>
      ${form.access === 'invite'
        ? `<p class="muted">Анкета по приглашению: у каждого автора своя ссылка, и ответ подписан его именем.</p>
           <div class="forms-invite-new"><input id="formInviteLabel" type="text" placeholder="Имя автора"><button class="btn" type="button" id="formInviteAdd">Создать ссылку</button></div>
           <div id="formInvites"></div>`
        : `<div class="forms-link-row">
             <code class="forms-link">${escapeHtml(formPublicUrl(form))}</code>
             <button class="btn btn-sm" type="button" data-copy-link="${escapeHtml(formPublicUrl(form))}">Копировать</button>
           </div>
           <p class="muted">Короткий вариант той же ссылки: <code>${escapeHtml(formShortUrl(form))}</code>
             <button class="btn btn-sm" type="button" data-copy-link="${escapeHtml(formShortUrl(form))}">Копировать</button></p>`}
    </div>

    <div class="forms-responses">
      <div class="panel-head">
        <div>
          <p class="panel-kicker">ОТВЕТЫ · ${formsResponses.length}</p>
          ${(() => {
            if (!formsResponses.length) return '';
            const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
            const week = formsResponses.filter((item) => Date.parse(item.submittedAt) > weekAgo).length;
            const last = formsResponses[formsResponses.length - 1];
            const withFiles = formsResponses.filter((item) => Object.values(item.answers || {})
              .some((value) => Array.isArray(value) && value.some((entry) => entry && entry.fileId))).length;
            return `<p class="muted">за неделю ${week} · с файлами ${withFiles} · последний ${escapeHtml(new Date(last.submittedAt).toLocaleString('ru-RU'))}</p>`;
          })()}
        </div>
        <div class="panel-actions">
          <button class="btn" type="button" id="formExportDoc">В Word</button>
          <button class="btn" type="button" id="formExportPdf">В PDF</button>
          <button class="btn" type="button" id="formExportCsv">CSV</button>
          <button class="btn" type="button" id="formExportZip">Фото архивом</button>
        </div>
      </div>
      ${renderFormResponses(form, formsResponses)}
    </div>` : ''}
  `;
  bindFormEditor();
  if (saved && form.access === 'invite') renderFormInvites();
  hydrateFormResponsePhotos();
}

/* Строка вопроса.

   Раньше все вопросы стояли развёрнутыми, и анкета из десяти пунктов не
   помещалась на экран: чтобы поменять местами первый и последний, редактор
   листал страницу. Теперь по умолчанию — компактная строка (номер, текст,
   тип), а поля правки раскрываются по клику. Порядок меняется перетаскиванием
   за ручку, стрелки остались для клавиатуры и точных перестановок. */
/* Пустое поле числа означает «без ограничения», а не ноль. */
function numberOrNull(raw, fallback) {
  if (raw === undefined) return fallback ?? null;
  const text = String(raw).trim();
  if (!text) return null;
  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : null;
}

/* Условие показа вопроса: «спрашивать, только если в вопросе N выбрано X».
   Источником может быть только вопрос со списком или согласие — по свободному
   тексту условие пришлось бы сверять по точному совпадению строки, а это
   ловушка: любой пробел ломает анкету молча. */
function renderShowIfControls(field, index) {
  if (field.type === 'section') return '';
  const sources = (formsDraft?.fields || [])
    .map((candidate, candidateIndex) => ({ candidate, candidateIndex }))
    .filter(({ candidate, candidateIndex }) => candidateIndex !== index
      && ['single-choice', 'multi-choice', 'consent'].includes(candidate.type)
      && candidate.id);
  if (!sources.length) return '';
  const current = field.showIf || {};
  const selected = sources.find(({ candidate }) => candidate.id === current.fieldId)?.candidate;
  const values = selected
    ? (selected.type === 'consent' ? ['true'] : (selected.options || []))
    : [];
  return `<div class="forms-field-row">
    <label class="field"><span>Показывать, если в вопросе</span>
      <select data-showif-field="${index}">
        <option value="">всегда показывать</option>
        ${sources.map(({ candidate, candidateIndex }) => `<option value="${escapeHtml(candidate.id)}"${current.fieldId === candidate.id ? ' selected' : ''}>${String(candidateIndex + 1).padStart(2, '0')} · ${escapeHtml(candidate.label || 'без названия')}</option>`).join('')}
      </select></label>
    <label class="field"><span>выбрано</span>
      <select data-showif-value="${index}" ${values.length ? '' : 'disabled'}>
        ${values.map((option) => `<option value="${escapeHtml(option)}"${current.value === option ? ' selected' : ''}>${escapeHtml(option === 'true' ? 'отмечено' : option)}</option>`).join('') || '<option value="">—</option>'}
      </select></label>
  </div>`;
}

function renderFormFieldRow(field, index) {
  const isChoice = field.type === 'single-choice' || field.type === 'multi-choice';
  const typeLabel = (FORM_FIELD_TYPES.find(([value]) => value === field.type) || [, field.type])[1];
  const open = formsOpenFields.has(index);
  return `
    <div class="forms-field${open ? ' is-open' : ''}" data-field-index="${index}" draggable="true">
      <div class="forms-field-bar" data-field-toggle="${index}">
        <span class="forms-field-grip" title="Перетащите, чтобы переставить">⋮⋮</span>
        <span class="forms-field-index">${String(index + 1).padStart(2, '0')}</span>
        <span class="forms-field-name">${escapeHtml(field.label || 'Без названия')}${field.required ? '<i>обязательный</i>' : ''}</span>
        <span class="forms-field-kind">${escapeHtml(typeLabel)}</span>
        <span class="forms-field-tools">
          <button class="btn btn-sm" type="button" data-field-up="${index}" ${index === 0 ? 'disabled' : ''} title="Выше">↑</button>
          <button class="btn btn-sm" type="button" data-field-down="${index}" title="Ниже">↓</button>
          <button class="btn btn-sm" type="button" data-field-copy="${index}" title="Дублировать">⧉</button>
          <button class="btn btn-sm btn-danger" type="button" data-field-remove="${index}" title="Удалить">×</button>
        </span>
      </div>
      <div class="forms-field-body">
        <label class="field"><span>Текст вопроса</span>
          <input type="text" data-field-label="${index}" value="${escapeHtml(field.label || '')}" placeholder="Например: О чём материал?"></label>
        <div class="forms-field-row">
          <label class="field"><span>Тип ответа</span>
            <select data-field-type="${index}">
              ${FORM_FIELD_TYPES.map(([value, label]) => `<option value="${value}"${field.type === value ? ' selected' : ''}>${label}</option>`).join('')}
            </select></label>
          ${['section', 'image'].includes(field.type) ? '' : `<label class="forms-field-required"><input type="checkbox" data-field-required="${index}"${field.required ? ' checked' : ''}> обязательный</label>`}
        </div>
        <label class="field"><span>Пояснение под вопросом</span>
          <input type="text" data-field-hint="${index}" value="${escapeHtml(field.hint || '')}" placeholder="Необязательно"></label>
        ${isChoice ? `<div class="field"><span>Варианты ответа</span>
          <div class="forms-options">
            ${(field.options || []).map((option, optionIndex) => `
              <div class="forms-option">
                <input type="text" data-option-input="${index}:${optionIndex}" value="${escapeHtml(option)}" placeholder="Вариант ${optionIndex + 1}">
                <button class="btn btn-sm" type="button" data-option-up="${index}:${optionIndex}" ${optionIndex === 0 ? 'disabled' : ''} title="Выше">↑</button>
                <button class="btn btn-sm" type="button" data-option-down="${index}:${optionIndex}" ${optionIndex === (field.options.length - 1) ? 'disabled' : ''} title="Ниже">↓</button>
                <button class="btn btn-sm btn-danger" type="button" data-option-remove="${index}:${optionIndex}" title="Удалить">×</button>
              </div>`).join('')}
            <button class="btn btn-sm" type="button" data-option-add="${index}">+ вариант</button>
          </div>
          ${(field.options || []).length ? '' : '<small class="muted">Пока ни одного варианта — вопрос со списком без них не покажется автору.</small>'}
        </div>` : ''}
        ${['short-text', 'long-text', 'email', 'url', 'number'].includes(field.type) ? `<label class="field"><span>Подсказка в поле</span>
          <input type="text" data-field-placeholder="${index}" value="${escapeHtml(field.placeholder || '')}" placeholder="Например: Мария Иванова"><small class="muted">Серый текст внутри поля — пример ответа, а не пояснение.</small></label>` : ''}
        ${['short-text', 'long-text'].includes(field.type) ? `<div class="forms-field-row">
          <label class="field"><span>Не короче, знаков</span><input type="number" min="0" data-field-minlength="${index}" value="${field.minLength ?? ''}" placeholder="без предела"></label>
          <label class="field"><span>Не длиннее, знаков</span><input type="number" min="1" data-field-maxlength="${index}" value="${field.maxLength ?? ''}" placeholder="без предела"></label>
        </div>` : ''}
        ${field.type === 'number' ? `<div class="forms-field-row">
          <label class="field"><span>Не меньше</span><input type="number" data-field-min="${index}" value="${field.min ?? ''}" placeholder="без предела"></label>
          <label class="field"><span>Не больше</span><input type="number" data-field-max="${index}" value="${field.max ?? ''}" placeholder="без предела"></label>
        </div>` : ''}
        ${field.type === 'files' ? `<div class="forms-field-row">
          <label class="field"><span>Файлов не больше</span><input type="number" min="1" max="30" data-field-maxfiles="${index}" value="${field.maxFiles ?? ''}" placeholder="до 30"></label>
          <label class="field"><span>Какие форматы</span><input type="text" data-field-accept="${index}" value="${escapeHtml(field.accept || '')}" placeholder="image/*,.pdf — пусто: любые"></label>
        </div>` : ''}
        ${field.type === 'image' ? `<div class="field"><span>Картинка</span>
          <div class="forms-image-row">
            <input type="text" data-field-image="${index}" value="${escapeHtml(field.imageUrl || '')}" placeholder="https://… или загрузите файл">
            <button class="btn btn-sm" type="button" data-field-image-upload="${index}">Загрузить</button>
          </div>
          ${field.imageUrl ? `<img class="forms-image-preview" src="${escapeHtml(field.imageUrl)}" alt="">` : '<small class="muted">Без картинки блок не покажется автору.</small>'}
        </div>` : ''}
        ${renderShowIfControls(field, index)}
        ${field.type === 'consent' ? `<label class="field"><span>Текст согласия</span>
          <input type="text" data-field-placeholder="${index}" value="${escapeHtml(field.placeholder || '')}" placeholder="Да, EPRIS может опубликовать этот материал."></label>` : ''}
      </div>
    </div>`;
}

/* ЭКРАН ОТВЕТОВ — ЭТО ЧЕРНОВИК МАТЕРИАЛА, А НЕ ВЫГРУЗКА ФОРМЫ.
 *
 * Раньше ответ рисовался как <dl>: вопрос и ответ прижаты друг к другу, абзацы
 * склеены в одну простыню, разделы анкеты выброшены, а присланные фотографии
 * показаны строкой имён файлов. Прочитать интервью в таком виде нельзя, и
 * редактор шёл выгружать Word ради того, чтобы просто посмотреть.
 *
 * Теперь это читаемый разворот: разделы анкеты остаются заголовками, вопрос
 * стоит над ответом и набран иначе, абзацы сохраняются, а изображения
 * подгружаются миниатюрами и открываются во весь экран.
 */
function formResponseFiles(response) {
  return Object.values(response.answers || {})
    .filter(Array.isArray)
    .flat()
    .filter((entry) => entry && entry.fileId);
}

function renderFormResponseAnswer(field, value) {
  if (field.type === 'files') {
    const files = Array.isArray(value) ? value : [];
    if (!files.length) return '<p class="forms-a is-empty">файлов нет</p>';
    const images = files.filter((file) => String(file.type || '').startsWith('image/'));
    const others = files.filter((file) => !String(file.type || '').startsWith('image/'));
    const gallery = images.length ? `<div class="forms-photos">${images.map((file) => `
      <figure class="forms-photo" data-file-preview="${escapeHtml(file.fileId)}" data-file-name="${escapeHtml(file.name)}" title="${escapeHtml(file.name)}">
        <span class="forms-photo-frame"><span class="forms-photo-wait">◻︎</span></span>
        <figcaption>${escapeHtml(file.name)} · ${formatFileSize(file.size)}</figcaption>
      </figure>`).join('')}</div>` : '';
    const rest = others.length ? `<div class="forms-files">${others.map((file) => `
      <button type="button" class="forms-file" data-file-download="${escapeHtml(file.fileId)}" data-file-name="${escapeHtml(file.name)}">
        ${escapeHtml(file.name)} <span>${formatFileSize(file.size)}</span>
      </button>`).join('')}</div>` : '';
    return gallery + rest;
  }

  if (Array.isArray(value)) {
    return value.length
      ? `<div class="forms-a"><p>${escapeHtml(value.join(', '))}</p></div>`
      : '<p class="forms-a is-empty">без ответа</p>';
  }
  if (value === true) return '<div class="forms-a"><p>да</p></div>';
  if (value === false) return '<div class="forms-a"><p>нет</p></div>';

  const text = String(value ?? '').trim();
  if (!text) return '<p class="forms-a is-empty">без ответа</p>';
  /* Абзацы автора — часть ответа: он разделил мысли пустой строкой, и в
     редакции это разделение должно дожить до вёрстки. */
  const paragraphs = text.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
  return `<div class="forms-a">${paragraphs.map((part) => `<p>${escapeHtml(part).replace(/\n/g, '<br>')}</p>`).join('')}</div>`;
}

function renderFormResponses(form, responses) {
  if (!responses.length) return '<p class="muted">Ответов пока нет.</p>';
  const fields = Array.isArray(form.fields) ? form.fields : [];
  const questions = fields.filter((field) => field.type !== 'section');

  return `<div class="forms-responses-list">${responses.slice().reverse().map((response, indexFromEnd) => {
    const number = responses.length - indexFromEnd;
    const answered = questions.filter((field) => {
      const value = response.answers?.[field.id];
      if (Array.isArray(value)) return value.length > 0;
      return value !== undefined && value !== null && String(value).trim() !== '';
    }).length;
    const photos = formResponseFiles(response).filter((file) => String(file.type || '').startsWith('image/')).length;
    const when = new Date(response.submittedAt);
    const meta = [
      when.toLocaleString('ru-RU', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
      `${answered} из ${questions.length} вопросов`,
      photos ? `${photos} фото` : '',
    ].filter(Boolean).join(' · ');

    return `
    <article class="forms-response">
      <header class="forms-response-head">
        <div>
          <p class="forms-response-name">${escapeHtml(response.inviteLabel || `Ответ ${number}`)}</p>
          <p class="forms-response-when">${escapeHtml(meta)}</p>
        </div>
        <div class="forms-response-tools">
          ${(() => {
            const linked = findArticleForFormResponse(response.id);
            return linked
              ? `<button class="btn btn-sm" type="button" data-response-open-article="${escapeHtml(String(linked.id))}" title="Открыть черновик статьи из этого ответа">Статья #${escapeHtml(String(linked.id))}</button>`
              : `<button class="btn btn-sm btn-primary" type="button" data-response-article="${escapeHtml(response.id)}" title="Собрать черновик статьи из этого ответа и перенести фото">✦ В статью</button>`;
          })()}
          <button class="btn btn-sm" type="button" data-response-doc="${escapeHtml(response.id)}" title="Скачать этот ответ в Word">Word</button>
          <button class="btn btn-sm" type="button" data-response-zip="${escapeHtml(response.id)}" title="Скачать файлы этого ответа архивом">Файлы</button>
          <button class="btn btn-sm btn-danger" type="button" data-response-delete="${escapeHtml(response.id)}">Удалить</button>
        </div>
      </header>
      <div class="forms-response-body">
        ${fields.map((field) => {
          if (field.type === 'section') {
            return `<p class="forms-answer-section">${escapeHtml(field.label || '')}</p>`;
          }
          const value = response.answers?.[field.id];
          const empty = Array.isArray(value) ? !value.length : (value === undefined || value === null || String(value).trim() === '');
          if (empty && field.type !== 'files') return '';
          return `<div class="forms-qa">
            <p class="forms-q">${escapeHtml(field.label || field.id)}</p>
            ${renderFormResponseAnswer(field, value)}
          </div>`;
        }).join('')}
      </div>
    </article>`;
  }).join('')}</div>`;
}

/* Файл отдаётся только по паролю, поэтому <img src> для него не работает:
   браузер не пошлёт заголовок. Тянем тело сами и показываем как blob. Один
   кэш на сессию, чтобы перерисовка панели не качала те же снимки заново. */
const formPhotoCache = new Map();

async function hydrateFormResponsePhotos() {
  if (!formsDraft || !formsDraft.id) return;
  const nodes = Array.from(document.querySelectorAll('.forms-photo[data-file-preview]'))
    .filter((node) => !node.dataset.loaded);
  for (const node of nodes) {
    const fileId = node.dataset.filePreview;
    node.dataset.loaded = '1';
    try {
      let url = formPhotoCache.get(fileId);
      if (!url) {
        const res = await fetch(`${FORMS_API}/${encodeURIComponent(formsDraft.id)}/files/${encodeURIComponent(fileId)}`, {
          headers: { 'X-Admin-Password': getAdminPassword() },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        url = URL.createObjectURL(await res.blob());
        formPhotoCache.set(fileId, url);
      }
      const frame = node.querySelector('.forms-photo-frame');
      if (frame) frame.innerHTML = `<img src="${url}" alt="${escapeHtml(node.dataset.fileName || '')}" loading="lazy">`;
      node.onclick = () => openFormPhotoLightbox(url, node.dataset.fileName || 'photo', fileId);
    } catch (error) {
      const frame = node.querySelector('.forms-photo-frame');
      if (frame) frame.innerHTML = '<span class="forms-photo-wait">не открылось</span>';
    }
  }
}

function openFormPhotoLightbox(url, name, fileId) {
  const existing = document.querySelector('.forms-lightbox');
  if (existing) existing.remove();
  const box = document.createElement('div');
  box.className = 'forms-lightbox';
  box.innerHTML = `
    <img src="${url}" alt="${escapeHtml(name)}">
    <div class="forms-lightbox-bar">
      <span>${escapeHtml(name)}</span>
      <button class="btn btn-sm" type="button" data-file-download="${escapeHtml(fileId)}" data-file-name="${escapeHtml(name)}">Скачать</button>
      <button class="btn btn-sm" type="button" data-lightbox-close>Закрыть</button>
    </div>`;
  box.addEventListener('click', (event) => {
    if (event.target === box || event.target.closest('[data-lightbox-close]')) box.remove();
  });
  document.addEventListener('keydown', function onEsc(event) {
    if (event.key === 'Escape') { box.remove(); document.removeEventListener('keydown', onEsc); }
  });
  document.body.appendChild(box);
}

/* ВЫГРУЗКА ОТВЕТОВ В DOC И PDF.
 *
 * CSV годится для таблицы и не годится для чтения: интервью на семь развёрнутых
 * ответов в ячейках Excel читать невозможно, а редактору нужно отдать текст
 * корректору, автору на вычитку и в вёрстку.
 *
 * DOC собирается как HTML с вордовским типом: Word и Pages открывают такой
 * файл как обычный документ, стили сохраняются, и для этого не нужна библиотека
 * на полтора мегабайта в панели, которая грузится на каждом заходе.
 *
 * PDF делает сам браузер: печать отдельного окна в «Сохранить как PDF» даёт
 * тот же результат, что генератор, и всегда совпадает с тем, что редактор
 * видит на экране.
 */
function formResponseDocumentHtml(form, responses) {
  const columns = form.fields.filter((field) => !['section', 'image'].includes(field.type));
  const answerHtml = (field, response) => {
    const value = response.answers?.[field.id];
    if (field.type === 'files') {
      const files = Array.isArray(value) ? value : [];
      return files.length ? files.map((file) => escapeHtml(file.name)).join('<br>') : '<i>нет файлов</i>';
    }
    if (Array.isArray(value)) return escapeHtml(value.join(', '));
    if (value === true) return 'да';
    if (value === false) return 'нет';
    return escapeHtml(String(value ?? '')).replace(/\n/g, '<br>');
  };

  const blocks = responses.map((response, index) => `
    <h2>${escapeHtml(response.inviteLabel || `Ответ ${index + 1}`)}</h2>
    <p class="meta">${escapeHtml(new Date(response.submittedAt).toLocaleString('ru-RU'))}</p>
    ${columns.map((field) => `
      <h3>${escapeHtml(field.label)}</h3>
      <p>${answerHtml(field, response) || '<i>без ответа</i>'}</p>`).join('')}
  `).join('<hr>');

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHtml(form.title)}</title>
    <style>
      body { font: 12pt/1.6 Georgia, 'Times New Roman', serif; color: #111; margin: 2.5cm; }
      h1 { font-size: 20pt; margin: 0 0 4pt; }
      h2 { font-size: 14pt; margin: 24pt 0 2pt; }
      h3 { font-size: 11pt; margin: 16pt 0 2pt; color: #444; font-weight: 700; }
      p { margin: 0 0 8pt; }
      .meta { color: #777; font-size: 9pt; }
      .lead { color: #555; font-size: 10pt; margin-bottom: 18pt; }
      hr { border: 0; border-top: 1px solid #ccc; margin: 28pt 0; }
    </style></head><body>
    <h1>${escapeHtml(form.title)}</h1>
    <p class="lead">EPRIS Journal · ${escapeHtml(new Date().toLocaleDateString('ru-RU'))} · ответов: ${responses.length}</p>
    ${blocks}
  </body></html>`;
}

function downloadFormResponsesDoc(form, responses) {
  const html = formResponseDocumentHtml(form, responses);
  // BOM нужен Word: без него кириллица в .doc открывается крякозябрами.
  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${form.slug}-answers.doc`;
  document.body.appendChild(link); link.click(); link.remove();
  URL.revokeObjectURL(url);
}

function printFormResponsesPdf(form, responses) {
  const html = formResponseDocumentHtml(form, responses);
  const frame = document.createElement('iframe');
  // Печать во встроенном окне, а не в новой вкладке: блокировщики всплывающих
  // окон закрывают вкладку раньше, чем браузер успевает открыть печать.
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  doc.open(); doc.write(html); doc.close();
  frame.onload = () => {
    frame.contentWindow.focus();
    frame.contentWindow.print();
    setTimeout(() => frame.remove(), 60000);
  };
}

async function renderFormInvites() {
  const host = document.getElementById('formInvites');
  if (!host || !formsDraft?.id) return;
  try {
    const data = await formsFetch(`/${encodeURIComponent(formsDraft.id)}/invites`);
    const invites = Array.isArray(data?.invites) ? data.invites : [];
    host.innerHTML = invites.length ? invites.map((invite) => `
      <div class="forms-invite${invite.revoked ? ' is-revoked' : ''}">
        <strong>${escapeHtml(invite.label)}</strong>
        <code class="forms-link">${escapeHtml(formPublicUrl(formsDraft, invite.token))}</code>
        <button class="btn btn-sm" type="button" data-copy-link="${escapeHtml(formPublicUrl(formsDraft, invite.token))}">Копировать</button>
        <span class="muted">${invite.usedAt ? `ответил ${escapeHtml(new Date(invite.usedAt).toLocaleDateString('ru-RU'))}` : 'ещё не отвечал'}</span>
        ${invite.revoked ? '<span class="muted">отозвано</span>' : `<button class="btn btn-sm" type="button" data-invite-revoke="${escapeHtml(invite.token)}">Отозвать</button>`}
      </div>`).join('') : '<p class="muted">Ссылок пока нет.</p>';
  } catch (error) {
    host.innerHTML = `<p class="muted">${escapeHtml(error.message)}</p>`;
  }
}

/* Индикатор несохранённого. Анкету правят долго, вкладку закрывают быстро. */
function updateFormsDirtyState() {
  const button = document.getElementById('formSave');
  if (button) {
    button.classList.toggle('is-dirty', formsDirty);
    button.textContent = formsDirty ? 'Сохранить изменения' : 'Сохранено';
  }
}

window.addEventListener('beforeunload', (event) => {
  if (!formsDirty) return;
  event.preventDefault();
  event.returnValue = '';
});

function collectFormDraft() {
  const value = (id) => document.getElementById(id)?.value || '';
  formsDraft.title = value('formTitle');
  formsDraft.slug = value('formSlug');
  formsDraft.status = value('formStatus');
  formsDraft.access = value('formAccess');
  formsDraft.language = value('formLanguage');
  formsDraft.description = value('formDescription');
  formsDraft.thankYou = value('formThankYou');
  formsDraft.closesAt = value('formClosesAt');
  formsDraft.maxResponses = Number(value('formMaxResponses')) || 0;
  formsDraft.fields = formsDraft.fields.map((field, index) => ({
    ...field,
    /* `??`, а не `||`: пустая строка — законное значение. С `||` стёртый текст
       вопроса возвращался обратно при первой же перерисовке, и редактор не мог
       ни очистить поле, ни увидеть предупреждение о пустом вопросе. */
    label: document.querySelector(`[data-field-label="${index}"]`)?.value ?? field.label,
    type: document.querySelector(`[data-field-type="${index}"]`)?.value ?? field.type,
    hint: document.querySelector(`[data-field-hint="${index}"]`)?.value ?? field.hint ?? '',
    required: Boolean(document.querySelector(`[data-field-required="${index}"]`)?.checked),
    placeholder: document.querySelector(`[data-field-placeholder="${index}"]`)?.value ?? field.placeholder ?? '',
    minLength: numberOrNull(document.querySelector(`[data-field-minlength="${index}"]`)?.value, field.minLength),
    maxLength: numberOrNull(document.querySelector(`[data-field-maxlength="${index}"]`)?.value, field.maxLength),
    min: numberOrNull(document.querySelector(`[data-field-min="${index}"]`)?.value, field.min),
    max: numberOrNull(document.querySelector(`[data-field-max="${index}"]`)?.value, field.max),
    maxFiles: numberOrNull(document.querySelector(`[data-field-maxfiles="${index}"]`)?.value, field.maxFiles),
    accept: document.querySelector(`[data-field-accept="${index}"]`)?.value ?? field.accept ?? '',
    imageUrl: document.querySelector(`[data-field-image="${index}"]`)?.value ?? field.imageUrl ?? '',
    showIf: (() => {
      const source = document.querySelector(`[data-showif-field="${index}"]`)?.value;
      const option = document.querySelector(`[data-showif-value="${index}"]`)?.value;
      if (source === undefined) return field.showIf || null;
      return source ? { fieldId: source, value: option || '' } : null;
    })(),
    options: (() => {
      const inputs = [...document.querySelectorAll(`[data-option-input^="${index}:"]`)];
      if (!inputs.length) return field.options || [];
      return inputs.map((input) => input.value.trim()).filter(Boolean);
    })(),
  }));
  return formsDraft;
}

function bindFormEditor() {
  const host = document.getElementById('formsEditor');
  if (!host) return;
  updateFormsDirtyState();

  /* ВСТАВИТЬ СПИСКОМ.
   *
   * Вопросы для интервью приходят готовым списком: в письме, в заметке, в
   * сообщении. Раньше их переносили по одному — нажать «ещё вопрос», выбрать
   * тип, вставить строку, и так пятнадцать раз. Здесь список вставляется
   * целиком, а разбор берёт на себя то, что человек всё равно делал руками:
   * снимает нумерацию и маркеры, отличает заголовок раздела от вопроса. */
  const pasteBox = host.querySelector('#formPasteBox');
  const pasteInput = host.querySelector('#formPasteInput');
  const pasteCount = host.querySelector('#formPasteCount');

  function parsePastedFields(text, type, required) {
    return String(text || '')
      .split(/\r?\n/)
      .map((line) => line.trim())
      // Нумерация («1.», «1)», «01 »), маркеры списка и лишние кавычки.
      .map((line) => line.replace(/^[-–—•*]\s+/, '').replace(/^\d{1,2}[.)]\s*/, '').trim())
      .filter(Boolean)
      .map((line) => {
        /* Раздел, а не вопрос: строка кончается двоеточием и не спрашивает.
           Правило намеренно тупое и предсказуемое: «О себе:» станет разделом,
           «Что пошло не так?» — вопросом. Спорные строки («Как вас
           представить:») уйдут в разделы, и это чинится одним щелчком по типу,
           в отличие от догадок, которые каждый раз срабатывают по-разному. */
        const isSection = line.endsWith(':') && !line.includes('?');
        return {
          id: '',
          type: isSection ? 'section' : type,
          label: isSection ? line.replace(/:$/, '') : line,
          required: isSection ? false : required,
          options: [],
        };
      });
  }

  function updatePasteCount() {
    if (!pasteCount || !pasteInput) return;
    const parsed = parsePastedFields(pasteInput.value, 'long-text', false);
    const questions = parsed.filter((field) => field.type !== 'section').length;
    const sections = parsed.length - questions;
    pasteCount.textContent = parsed.length
      ? `Получится вопросов: ${questions}${sections ? `, разделов: ${sections}` : ''}`
      : '';
  }

  host.querySelector('#formPasteFields')?.addEventListener('click', () => {
    if (!pasteBox) return;
    pasteBox.hidden = !pasteBox.hidden;
    if (!pasteBox.hidden) pasteInput?.focus();
  });
  pasteInput?.addEventListener('input', updatePasteCount);

  host.querySelector('#formPasteApply')?.addEventListener('click', () => {
    const type = host.querySelector('#formPasteType')?.value || 'long-text';
    const required = Boolean(host.querySelector('#formPasteRequired')?.checked);
    const parsed = parsePastedFields(pasteInput?.value, type, required);
    if (!parsed.length) { showToast('error', 'Нечего добавлять: список пуст.'); return; }
    collectFormDraft();
    const from = formsDraft.fields.length;
    formsDraft.fields.push(...parsed);
    formsDirty = true;
    /* Раскрывать пятнадцать вопросов сразу незачем — список станет полотном.
       Свёрнутые строки показывают текст вопроса, и этого хватает, чтобы
       проверить, что всё встало правильно. */
    formsOpenFields.clear();
    renderFormEditor();
    showToast('success', `Добавлено вопросов: ${parsed.filter((f) => f.type !== 'section').length}`);
    document.querySelector(`[data-field-index="${from}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });

  host.querySelector('#formAddField')?.addEventListener('click', () => {
    collectFormDraft();
    formsDraft.fields.push({ id: '', type: 'short-text', label: '', required: false, options: [] });
    formsDirty = true;
    // Новый вопрос сразу раскрыт: его добавили, чтобы заполнить.
    formsOpenFields.add(formsDraft.fields.length - 1);
    renderFormEditor();
  });

  host.querySelector('#formSave')?.addEventListener('click', async () => {
    const draft = collectFormDraft();
    try {
      const data = await formsFetch('/save', { method: 'POST', body: JSON.stringify(draft) });
      formsDirty = false;
      showToast('success', 'Анкета сохранена');
      await loadForms(data.form.id);
    } catch (error) {
      showToast('error', `Не сохранилось: ${error.message}`);
    }
  });

  host.querySelector('#formPreviewToggle')?.addEventListener('click', () => {
    /* Предпросмотр — настоящая страница анкеты в рамке, а не её имитация.
       Имитация неизбежно разъезжается с оригиналом, и редактор проверяет не
       то, что увидит автор. */
    const box = document.getElementById('formPreview');
    if (!box) return;
    const frame = box.querySelector('iframe');
    if (box.hidden) {
      frame.src = `${formPublicUrl(formsDraft)}?preview=${Date.now()}`;
      box.hidden = false;
    } else {
      box.hidden = true;
      frame.src = 'about:blank';
    }
  });

  host.querySelector('#formDuplicate')?.addEventListener('click', async () => {
    const draft = collectFormDraft();
    // Копия анкеты — всегда черновик с новым адресом: иначе публикация копии
    // увела бы на неё автора, которому уже разослали оригинал.
    const copy = { ...draft, id: '', slug: '', title: `${draft.title} (копия)`, status: 'draft' };
    try {
      const data = await formsFetch('/save', { method: 'POST', body: JSON.stringify(copy) });
      formsDirty = false;
      showToast('success', 'Копия создана как черновик');
      await loadForms(data.form.id);
    } catch (error) {
      showToast('error', `Не скопировалось: ${error.message}`);
    }
  });

  host.querySelector('#formExportDoc')?.addEventListener('click', () => {
    if (!formsResponses.length) { showToast('info', 'Ответов пока нет.'); return; }
    downloadFormResponsesDoc(formsDraft, formsResponses);
  });

  host.querySelector('#formExportPdf')?.addEventListener('click', () => {
    if (!formsResponses.length) { showToast('info', 'Ответов пока нет.'); return; }
    printFormResponsesPdf(formsDraft, formsResponses);
  });

  host.querySelector('#formExportZip')?.addEventListener('click', async () => {
    /* Архив тянем как файл, а не ссылкой: он за паролем, и обычная ссылка не
       отправит заголовок. Большие архивы качаются потоково самим браузером,
       поэтому просто ведём человека на адрес с временным токеном? Нет —
       проще и честнее скачать через fetch и отдать blob, как делают остальные
       выгрузки этой панели. */
    const button = host.querySelector('#formExportZip');
    const original = button.textContent;
    button.disabled = true; button.textContent = 'Собираю…';
    try {
      const res = await fetch(`${FORMS_API}/${encodeURIComponent(formsDraft.id)}/files.zip`, {
        headers: { 'X-Admin-Password': getAdminPassword() },
      });
      if (res.status === 404) { showToast('info', 'К этой анкете ещё не приложили ни одного файла.'); return; }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = `${formsDraft.slug}-files.zip`;
      document.body.appendChild(link); link.click(); link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      showToast('error', `Архив не собрался: ${error.message}`);
    } finally {
      button.disabled = false; button.textContent = original;
    }
  });

  host.querySelector('#formExportCsv')?.addEventListener('click', async () => {
    try {
      const response = await fetch(`${FORMS_API}/${encodeURIComponent(formsDraft.id)}/responses?format=csv`, {
        headers: { 'X-Admin-Password': getAdminPassword() },
      });
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = `${formsDraft.slug}-responses.csv`;
      document.body.appendChild(link); link.click(); link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      showToast('error', `Не выгрузилось: ${error.message}`);
    }
  });

  host.querySelector('#formInviteAdd')?.addEventListener('click', async () => {
    const label = document.getElementById('formInviteLabel')?.value.trim();
    if (!label) { showToast('error', 'Укажите имя автора'); return; }
    try {
      await formsFetch(`/${encodeURIComponent(formsDraft.id)}/invites`, { method: 'POST', body: JSON.stringify({ label }) });
      document.getElementById('formInviteLabel').value = '';
      renderFormInvites();
    } catch (error) {
      showToast('error', `Не создалось: ${error.message}`);
    }
  });

  // Любая правка в полях помечает черновик несохранённым — по этой отметке
  // подсвечивается кнопка и срабатывает предупреждение при уходе со страницы.
  host.querySelectorAll('input, select, textarea').forEach((control) => {
    control.addEventListener('input', () => { formsDirty = true; updateFormsDirtyState(); });
  });

  /* Перетаскивание вопросов. Меняет порядок в черновике, а не в разметке:
     после переноса список перерисовывается из данных, поэтому номера, кнопки
     «выше/ниже» и раскрытые карточки остаются согласованными. */
  let dragFrom = null;
  host.querySelectorAll('.forms-field').forEach((row) => {
    row.addEventListener('dragstart', (event) => {
      dragFrom = Number(row.dataset.fieldIndex);
      row.classList.add('is-dragging');
      event.dataTransfer.effectAllowed = 'move';
    });
    row.addEventListener('dragend', () => { row.classList.remove('is-dragging'); dragFrom = null; });
    row.addEventListener('dragover', (event) => { event.preventDefault(); row.classList.add('is-drop-target'); });
    row.addEventListener('dragleave', () => row.classList.remove('is-drop-target'));
    row.addEventListener('drop', (event) => {
      event.preventDefault();
      row.classList.remove('is-drop-target');
      const to = Number(row.dataset.fieldIndex);
      if (dragFrom === null || dragFrom === to) return;
      collectFormDraft();
      const [moved] = formsDraft.fields.splice(dragFrom, 1);
      formsDraft.fields.splice(to, 0, moved);
      formsDirty = true;
      formsOpenFields.clear();
      renderFormEditor();
    });
  });

  /* Слушатель кликов вешается ОДИН раз на всю жизнь панели.
     Раньше он навешивался при каждой перерисовке на тот же самый элемент, и
     после трёх перерисовок одно нажатие «дублировать» создавало три копии
     вопроса. Разметка внутри меняется, сам контейнер — нет, поэтому хватает
     одной делегированной подписки. */
  if (host.dataset.bound === '1') return;
  host.dataset.bound = '1';
  host.addEventListener('click', async (event) => {
    const toggle = event.target.closest('[data-field-toggle]');
    if (toggle && !event.target.closest('button')) {
      const index = Number(toggle.dataset.fieldToggle);
      if (formsOpenFields.has(index)) formsOpenFields.delete(index);
      else formsOpenFields.add(index);
      collectFormDraft();
      renderFormEditor();
      return;
    }
    /* Варианты ответа правятся по одному: добавить, переставить, удалить.
       Строка «через запятую» ломалась на первом же варианте с запятой внутри
       («Фото, включая плёнку») и не давала менять порядок. */
    const quickAdd = event.target.closest('[data-add-field]');
    if (quickAdd) {
      collectFormDraft();
      const type = quickAdd.dataset.addField;
      const preset = {
        'short-text': { label: '' },
        'long-text': { label: '' },
        'single-choice': { label: '', options: ['Вариант 1', 'Вариант 2'] },
        files: { label: 'Файлы' },
        image: { label: '' },
        section: { label: 'Новый раздел' },
      }[type] || { label: '' };
      formsDraft.fields.push({ id: '', type, required: false, options: [], ...preset });
      formsDirty = true;
      formsOpenFields.add(formsDraft.fields.length - 1);
      renderFormEditor();
      return;
    }

    const imageButton = event.target.closest('[data-field-image-upload]');
    if (imageButton) {
      /* Картинку грузим тем же путём, что и остальные изображения журнала:
         одно хранилище, один способ сжатия, один адрес в контенте. */
      const index = Number(imageButton.dataset.fieldImageUpload);
      const picker = document.createElement('input');
      picker.type = 'file';
      picker.accept = 'image/*';
      picker.addEventListener('change', async () => {
        const file = picker.files?.[0];
        if (!file) return;
        imageButton.disabled = true;
        const previous = imageButton.textContent;
        imageButton.textContent = 'Загружаю…';
        try {
          const url = await uploadImageToVPS(file);
          collectFormDraft();
          formsDraft.fields[index].imageUrl = url;
          formsDirty = true;
          renderFormEditor();
          showToast('success', 'Картинка загружена');
        } catch (error) {
          showToast('error', `Не загрузилось: ${error.message}`);
          imageButton.disabled = false;
          imageButton.textContent = previous;
        }
      });
      picker.click();
      return;
    }

    const optionButton = event.target.closest('[data-option-add],[data-option-remove],[data-option-up],[data-option-down]');
    if (optionButton) {
      collectFormDraft();
      const add = optionButton.dataset.optionAdd;
      if (add !== undefined) {
        const field = formsDraft.fields[Number(add)];
        field.options = [...(field.options || []), ''];
      } else {
        const raw = optionButton.dataset.optionRemove ?? optionButton.dataset.optionUp ?? optionButton.dataset.optionDown;
        const [fieldIndex, optionIndex] = raw.split(':').map(Number);
        const field = formsDraft.fields[fieldIndex];
        const options = [...(field.options || [])];
        if (optionButton.dataset.optionRemove !== undefined) options.splice(optionIndex, 1);
        else {
          const next = optionButton.dataset.optionUp !== undefined ? optionIndex - 1 : optionIndex + 1;
          if (next >= 0 && next < options.length) [options[optionIndex], options[next]] = [options[next], options[optionIndex]];
        }
        field.options = options;
      }
      formsDirty = true;
      renderFormEditor();
      return;
    }

    const copyButton = event.target.closest('[data-field-copy]');
    if (copyButton) {
      collectFormDraft();
      const index = Number(copyButton.dataset.fieldCopy);
      const source = formsDraft.fields[index];
      // Копия без id: сервер выдаст свой, иначе два вопроса делили бы один
      // ключ и ответы на второй затирали бы первый.
      formsDraft.fields.splice(index + 1, 0, { ...source, id: '', label: `${source.label} (копия)` });
      formsDirty = true;
      renderFormEditor();
      return;
    }
    const linkButton = event.target.closest('[data-copy-link]');
    if (linkButton) {
      try {
        await navigator.clipboard.writeText(linkButton.dataset.copyLink);
        showToast('success', 'Ссылка скопирована');
      } catch { showToast('error', 'Не удалось скопировать — выделите ссылку вручную'); }
      return;
    }
    const oneDoc = event.target.closest('[data-response-doc]');
    if (oneDoc) {
      const response = formsResponses.find((item) => item.id === oneDoc.dataset.responseDoc);
      if (response) downloadFormResponsesDoc(formsDraft, [response]);
      return;
    }
    const oneZip = event.target.closest('[data-response-zip]');
    if (oneZip) {
      try {
        const res = await fetch(`${FORMS_API}/${encodeURIComponent(formsDraft.id)}/files.zip?response=${encodeURIComponent(oneZip.dataset.responseZip)}`,
          { headers: { 'X-Admin-Password': getAdminPassword() } });
        if (res.status === 404) { showToast('info', 'В этом ответе нет файлов.'); return; }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url; link.download = `${formsDraft.slug}-${oneZip.dataset.responseZip}-files.zip`;
        document.body.appendChild(link); link.click(); link.remove();
        URL.revokeObjectURL(url);
      } catch (error) {
        showToast('error', `Архив не собрался: ${error.message}`);
      }
      return;
    }
    const fileButton = event.target.closest('[data-file-download]');
    if (fileButton) {
      /* Файл лежит за паролем, поэтому обычная ссылка не годится: браузер не
         пошлёт заголовок. Тянем через fetch и отдаём как загрузку. */
      try {
        const response = await fetch(`${FORMS_API}/${encodeURIComponent(formsDraft.id)}/files/${encodeURIComponent(fileButton.dataset.fileDownload)}`, {
          headers: { 'X-Admin-Password': getAdminPassword() },
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url; link.download = fileButton.dataset.fileName || 'file';
        document.body.appendChild(link); link.click(); link.remove();
        URL.revokeObjectURL(url);
      } catch (error) {
        showToast('error', `Файл не скачался: ${error.message}`);
      }
      return;
    }
    const articleButton = event.target.closest('[data-response-article]');
    if (articleButton) { openFormArticleWizard(articleButton.dataset.responseArticle); return; }
    const linkedArticleButton = event.target.closest('[data-response-open-article]');
    if (linkedArticleButton) { openArticleInContentEditor(Number(linkedArticleButton.dataset.responseOpenArticle)); return; }
    const target = event.target.closest('[data-field-remove],[data-field-up],[data-field-down],[data-response-delete],[data-invite-revoke]');
    if (!target) return;
    if (target.dataset.fieldRemove !== undefined) {
      collectFormDraft();
      formsDraft.fields.splice(Number(target.dataset.fieldRemove), 1);
      renderFormEditor();
      return;
    }
    if (target.dataset.fieldUp !== undefined || target.dataset.fieldDown !== undefined) {
      collectFormDraft();
      const index = Number(target.dataset.fieldUp ?? target.dataset.fieldDown);
      const next = target.dataset.fieldUp !== undefined ? index - 1 : index + 1;
      if (next < 0 || next >= formsDraft.fields.length) return;
      const fields = formsDraft.fields;
      [fields[index], fields[next]] = [fields[next], fields[index]];
      renderFormEditor();
      return;
    }
    if (target.dataset.responseDelete) {
      if (!(await showConfirmModal('Удалить этот ответ?', 'Восстановить будет нечем.', 'Удалить'))) return;
      await formsFetch(`/${encodeURIComponent(formsDraft.id)}/responses/${encodeURIComponent(target.dataset.responseDelete)}`, { method: 'DELETE' });
      openFormEditor(formsDraft.id);
      return;
    }
    if (target.dataset.inviteRevoke) {
      await formsFetch(`/${encodeURIComponent(formsDraft.id)}/invites/${encodeURIComponent(target.dataset.inviteRevoke)}`, { method: 'DELETE' });
      renderFormInvites();
    }
  });

  // Смена типа вопроса меняет набор полей строки (варианты появляются только
  // у списков), поэтому строка перерисовывается сразу, а не после сохранения.
  host.querySelectorAll('[data-field-type], [data-showif-field]').forEach((select) => {
    // Тип вопроса меняет набор настроек, источник условия — список значений.
    // И то, и другое видно только после перерисовки строки.
    select.addEventListener('change', () => { formsDirty = true; collectFormDraft(); renderFormEditor(); });
  });
}

/* ── АНКЕТА → ЧЕРНОВИК СТАТЬИ ─────────────────────────────────────────────
   «Волшебная кнопка» у каждого ответа: собирает из заполненной анкеты черновик
   интервью в формате журнала и переносит фото.

   Что делает сборка, и почему так:
   • один text-блок на вопрос + ответ, абзацы <p>, вопрос целиком жирный вместе
     с инициалами, в ответе жирные только инициалы гостя: так оформлены все
     интервью EPRIS, и отдельный блок на абзац даёт на сайте «лесенку» из 32 px;
   • разделы анкеты становятся подзаголовками «Part 01…», только если разделов
     с вопросами два и больше;
   • фото из поля «файлы», стоящего сразу после вопроса, встают после этого
     ответа (так их прикрепил автор); общие фото распределяются по тексту
     равномерно, а если их больше, чем ответов, собираются в галереи по три;
   • подписи к фото ищутся в поле «Подписи» по имени файла;
   • перед загрузкой фото уменьшаются до 2400 px по длинной стороне и
     пересобираются в WebP, поэтому ограничение сервера в 15 MB не мешает;
     TIFF и HEIC браузер не читает: такие файлы пропускаются и называются;
   • запись получает sourceFormResponseId, и второй клик открывает уже
     созданный черновик, а не делает копию. */
const FORM_ARTICLE_MAX_SIDE = 2400;

// ─── Дата статьи и выпуск в 09:00 по Киеву ──────────────────────────────────
// Дата в шапке материала — это день, когда его увидит читатель. Раньше она
// оставалась той, что поставили при создании черновика, и снятая с очереди
// статья продолжала показывать «Dec 8».
function kyivZone() {
  try { new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Kyiv' }); return 'Europe/Kyiv'; } catch { return 'Europe/Kiev'; }
}

function kyivParts(value) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: kyivZone(), hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).formatToParts(new Date(value));
  return Object.fromEntries(parts.map((part) => [part.type, part.value]));
}

function kyivDayKey(value) {
  const p = kyivParts(value);
  return `${p.year}-${p.month}-${p.day}`;
}

function kyivDateLabel(value) {
  return new Date(value).toLocaleDateString('en-US', { timeZone: kyivZone(), month: 'short', day: 'numeric', year: 'numeric' });
}

// Стенное время Киева → ISO/UTC, с учётом летнего времени.
function kyivToIso(day, time = '09:00') {
  const [y, m, d] = String(day).split('-').map(Number);
  const [hh, mm] = String(time).split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const p = kyivParts(guess);
  const shown = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  return new Date(guess - (shown - guess)).toISOString();
}

function isFutureRelease(entry) {
  const at = entry?.publishAt ? Date.parse(entry.publishAt) : NaN;
  return Number.isFinite(at) && at > Date.now();
}

// Дата выхода: день отложенной публикации, иначе сегодня.
function stampReleaseDate(entry) {
  if (!entry) return;
  entry.date = kyivDateLabel(isFutureRelease(entry) ? entry.publishAt : Date.now());
}

function releasesOnDay(data, day, excludeSection, excludeId) {
  const found = [];
  for (const section of ['articles', 'reviews']) {
    for (const entry of Array.isArray(data?.[section]) ? data[section] : []) {
      if (!entry || entry.draft || !entry.publishAt) continue;
      if (section === excludeSection && Number(entry.id) === Number(excludeId)) continue;
      if (kyivDayKey(entry.publishAt) !== day) continue;
      const p = kyivParts(entry.publishAt);
      found.push({ section, id: entry.id, title: entry.title || '', time: `${p.hour}:${p.minute}` });
    }
  }
  return found;
}

function nextFreeReleaseDay(data, excludeSection, excludeId) {
  for (let shift = 1; shift <= 120; shift += 1) {
    const day = kyivDayKey(Date.now() + shift * 86400000);
    if (!releasesOnDay(data, day, excludeSection, excludeId).length) return day;
  }
  return kyivDayKey(Date.now() + 86400000);
}

function releaseSlotMarkup() {
  return `<div class="wys-meta-field release-slot" data-release-slot>
    <span>Выпуск в 09:00 по Киеву</span>
    <div class="release-slot-row"><input type="date" data-slot-day><button type="button" class="btn btn-sm" data-slot-set>Поставить</button></div>
    <p class="release-slot-note" data-slot-note></p>
  </div>`;
}

function bindReleaseSlot(root, section, model, onSet) {
  const box = root.querySelector('[data-release-slot]');
  if (!box || !model) return;
  const input = box.querySelector('[data-slot-day]');
  const note = box.querySelector('[data-slot-note]');
  const data = parseEditorJsonSafe() || {};
  input.min = kyivDayKey(Date.now() + 86400000);
  input.value = isFutureRelease(model) ? kyivDayKey(model.publishAt) : nextFreeReleaseDay(data, section, model.id);
  const describe = () => {
    if (!input.value) { note.textContent = ''; return []; }
    const busy = releasesOnDay(parseEditorJsonSafe() || data, input.value, section, model.id);
    note.textContent = busy.length
      ? `В этот день уже выходит: ${busy.map((item) => `${item.time} #${item.id} «${item.title.slice(0, 60)}»`).join('; ')}`
      : 'День свободен';
    note.classList.toggle('is-busy', busy.length > 0);
    return busy;
  };
  describe();
  input.addEventListener('change', describe);
  box.querySelector('[data-slot-set]').addEventListener('click', () => {
    if (!input.value) return;
    const iso = kyivToIso(input.value);
    if (Date.parse(iso) <= Date.now()) { showToast('info', 'Это время уже прошло: выберите другой день.'); return; }
    const busy = describe();
    const when = new Date(iso).toLocaleDateString('ru-RU', { timeZone: kyivZone(), day: 'numeric', month: 'long' });
    const question = `«${String(model.title || `#${model.id}`).slice(0, 90)}» выйдет сама ${when} в 09:00 по Киеву.`
      + (busy.length ? `\n\nВ этот день уже выходит ещё ${busy.length}.` : '') + '\n\nПоставить?';
    if (!window.confirm(question)) return;
    delete model.draft;
    model.publishAt = iso;
    stampReleaseDate(model);
    onSet();
  });
}

// ─── Подготовка интервью: карточка гостя и проверка перед отправкой ──────────
function formParseLinks(text) {
  const source = String(text || '');
  const result = { instagram: '', website: '' };
  const url = source.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
  const labelled = source.match(/(?:instagram|insta|ig)\s*[:\-]?\s*@?([A-Za-z0-9._]{2,30})(?![A-Za-z0-9._\/])/i);
  const at = source.match(/(?:^|[\s,;(])@([A-Za-z0-9._]{2,30})/);
  const handle = (url && url[1]) || (at && at[1]) || (labelled && !/^(com|https?|www)$/i.test(labelled[1]) && labelled[1]) || '';
  if (handle) result.instagram = `@${handle.replace(/\.+$/, '')}`;
  const rest = source.replace(/https?:\/\/(www\.)?instagram\.com\/\S*/gi, ' ').replace(/(www\.)?instagram\.com\/\S*/gi, ' ').replace(/\S+@\S+\.\S+/g, ' ');
  const sites = rest.match(/(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|art|studio|gallery|de|fr|it|es|ua|se|fi|uk|nl|be|ch|at|pl|pt|ro|ru|info|me|io|co|design|photography|photo|site|online)\b(?:\/[^\s,;]*)?/gi) || [];
  const site = sites.find((item) => !/instagram|facebook/i.test(item) && !(handle && item.toLowerCase() === handle.toLowerCase()));
  if (site) result.website = /^https?:/i.test(site) ? site : `https://${site}`;
  return result;
}

function formGuessPortraitId(files) {
  const hit = (files || []).find((file) => /portrait|portret|портрет|selfie|self[-_ ]?portrait|headshot|retrato|ritratto/i.test(file.name || ''));
  return hit ? hit.fileId : '';
}

function formGuessGuestRole(placeText) {
  const place = String(placeText || '').split(/[\/\n;]/)[0].trim().replace(/[.,]+$/, '');
  return place && place.length <= 60 ? `Artist, ${place}` : 'Artist';
}

function formPrepWarnings({ files, uploaded, failed, skippedQuestions, portraitUrl, links, wantsCard }) {
  const warnings = [];
  if (failed.length) warnings.push(`Не перенеслись фото: ${failed.join('; ')}`);
  const noCaption = files.filter((file) => uploaded.has(file.fileId) && !uploaded.get(file.fileId).caption).map((file) => file.name || file.fileId);
  if (noCaption.length) warnings.push(`Без подписи (${noCaption.length}): ${noCaption.join(', ')}`);
  const small = files.filter((file) => {
    const item = uploaded.get(file.fileId);
    return item && Math.max(item.width || 0, item.height || 0) < 1600;
  }).map((file) => file.name || file.fileId);
  if (small.length) warnings.push(`Мелкие, для печати не хватит (${small.length}): ${small.join(', ')}`);
  if (!uploaded.size) warnings.push('В статье нет ни одного фото.');
  if (skippedQuestions.length) warnings.push(`Без ответа (${skippedQuestions.length}): ${skippedQuestions.join('; ')}`);
  if (wantsCard && !portraitUrl) warnings.push('У карточки гостя нет портрета.');
  if (!links.instagram && !links.website) warnings.push('Гость не дал ссылок.');
  return warnings;
}

// Карточка автора живёт в общем документе: берём свежую копию с сервера,
// добавляем только её и публикуем с проверкой версии, чтобы не увезти чужие
// или несохранённые правки из этой вкладки.
async function addAuthorCardOnServer(card) {
  const password = getAdminPassword();
  if (!password) throw new Error('Нет пароля редакции — войдите заново.');
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const metaRes = await fetch(CONTENT_META_API, { cache: 'no-store' });
    const meta = await metaRes.json().catch(() => ({}));
    if (!metaRes.ok || !meta.version) throw new Error('Не удалось получить версию контента.');
    const res = await fetch(`${CONTENT_API}?cb=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Не удалось прочитать контент: ${res.status}`);
    const content = await res.json();
    if (!Array.isArray(content.authors)) throw new Error('В контенте нет списка авторов.');
    const same = content.authors.find((item) => String(item.name || '').toLocaleLowerCase() === card.name.toLocaleLowerCase());
    if (same) return same;
    const full = { ...card, teamOrder: Math.max(0, ...content.authors.map((item) => Number(item.teamOrder) || 0)) + 1 };
    applyAuthorCard(content, full);
    const save = await fetch(CONTENT_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Password': password },
      body: JSON.stringify({ content, expectedVersion: meta.version }),
    });
    const answer = await save.json().catch(() => ({}));
    if (save.status === 409 && answer.currentVersion) continue;
    if (!save.ok || !answer.ok) throw new Error(answer.error || `Сервер вернул ${save.status}`);
    return full;
  }
  throw new Error('Контент менялся во время сохранения. Повторите.');
}

function applyAuthorCard(content, card) {
  if (!Array.isArray(content.authors)) content.authors = [];
  if (!content.authors.some((item) => item.id === card.id)) content.authors.push(card);
  if (!content.translations || typeof content.translations !== 'object') content.translations = {};
  if (!content.translations[DEFAULT_LANGUAGE]) content.translations[DEFAULT_LANGUAGE] = {};
  content.translations[DEFAULT_LANGUAGE][`about.team.${card.id}.role`] = card.role || '';
  content.translations[DEFAULT_LANGUAGE][`about.team.${card.id}.bio`] = card.bio || '';
}

function formArticleRoles(form) {
  const fields = Array.isArray(form?.fields) ? form.fields : [];
  const text = (field) => `${field.id} ${field.label || ''}`;
  // По тексту узнаём только короткие служебные поля: длинный вопрос со словами
  // «про себе» или «Instagram» остаётся вопросом.
  const pick = (id, test) => fields.find((field) => field.id === id)
    || fields.find((field) => String(field.label || '').length <= 90 && test(field)) || null;
  const name = pick('name', (f) => f.type === 'short-text' && /\bname\b|имя|ім.я|\bnom\b|\bnome\b|nombre/i.test(text(f)));
  const bio = pick('bio', (f) => f.type === 'long-text' && /about you|о себе|про себе|biograph|\bbio\b|à propos de vous|su di te|sobre ti/i.test(text(f)));
  const links = pick('links', (f) => ['short-text', 'url'].includes(f.type) && /link|website|instagram|ссылк|посилан|site web|enlace/i.test(text(f)));
  const captions = pick('captions', (f) => f.type === 'long-text' && /caption|подпис|légende|didascal|pie de foto/i.test(text(f)));
  const place = pick('place', (f) => f.type === 'short-text' && /where you live|город|місто|\bville\b|\bcittà\b|ciudad/i.test(text(f)));
  const skip = new Set([name, bio, links, captions, place].filter(Boolean).map((field) => field.id));
  const questions = fields.filter((field) => field.type === 'long-text' && !skip.has(field.id));
  return { fields, name, bio, links, captions, place, questions };
}

function formAnswerText(value) {
  if (Array.isArray(value)) return value.filter((item) => typeof item === 'string').join(', ');
  if (value === true || value === false || value == null) return '';
  return String(value).trim();
}

function formAnswerParagraphs(value) {
  return formAnswerText(value).replace(/\r/g, '').split(/\n+/).map((part) => part.trim()).filter(Boolean);
}

function formPersonInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter((part) => /^\p{L}/u.test(part));
  if (!parts.length) return '';
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return `${first}${last}`.toLocaleUpperCase();
}

function formGuessGuestName(form, response, roles) {
  const fromField = roles.name ? formAnswerText(response?.answers?.[roles.name.id]) : '';
  if (fromField) return fromField;
  if (response?.inviteLabel) return String(response.inviteLabel).trim();
  const title = String(form?.title || '');
  const match = title.match(/(?:interview with|intervista (?:a|con)|entretien avec|entrevista (?:a|con)|interview mit|интервью с|інтерв.ю з)\s+(.+)$/i);
  if (match) return match[1].trim();
  return String(form?.slug || '').replace(/^(interview|intervista|entretien|entrevista)-/, '').split('-').filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
}

/* Подпись к фото из поля «Подписи». Два случая:
   • в строке стоит имя файла («IMG_2041 – Title, 2025»): имя, номер строки и
     разделители убираются;
   • файл назван по работе («Una caja de milagros_03.jpg»), а строка начинается
     с её названия: строка берётся целиком, название — часть подписи. */
function formCaptionForFile(file, captionsText) {
  const base = String(file?.name || '').replace(/\.[a-z0-9]{2,5}$/i, '').trim();
  if (base.length < 3 || !captionsText) return '';
  const lines = String(captionsText).split(/\n+/).map((part) => part.trim()).filter(Boolean);
  const low = base.toLocaleLowerCase();
  const series = low.replace(/[\s_\-.]*\d+$/, '').replace(/[_]+/g, ' ').trim();
  const line = lines.find((part) => part.toLocaleLowerCase().includes(low));
  if (!line) {
    if (series.length < 4) return '';
    const bySeries = lines.find((part) => part.toLocaleLowerCase().startsWith(series))
      || lines.find((part) => part.toLocaleLowerCase().includes(series));
    return bySeries ? bySeries.replace(/[\s.;,]+$/, '') : '';
  }
  const at = line.toLocaleLowerCase().indexOf(low);
  const before = line.slice(0, at);
  const after = line.slice(at + base.length).replace(/^\.(jpe?g|png|tiff?|webp|heic)\b/i, '');
  const keepBefore = /^\s*(\d{1,3}[.)]?)?\s*$/.test(before) ? '' : before;
  return `${keepBefore}${after}`.replace(/^[\s\-–—:·,;]+/, '').replace(/[\s\-–—:·,;]+$/, '').trim();
}

/* Где в ответе лежат фото: поле «файлы» сразу после вопроса — фото этого
   вопроса, остальные — общий набор. Только изображения: PDF и прочее статья
   показать не может. */
function formArticlePhotoPlan(form, response) {
  const fields = Array.isArray(form?.fields) ? form.fields : [];
  const roles = formArticleRoles(form);
  const questionIds = new Set(roles.questions.map((field) => field.id));
  const attached = new Map();
  const pool = [];
  let lastQuestion = null;
  for (const field of fields) {
    if (field.type === 'section') { lastQuestion = null; continue; }
    if (questionIds.has(field.id)) { lastQuestion = field.id; continue; }
    if (field.type !== 'files') { if (field.type !== 'image') lastQuestion = null; continue; }
    const images = (Array.isArray(response?.answers?.[field.id]) ? response.answers[field.id] : [])
      .filter((file) => file && file.fileId && /^image\//.test(String(file.type || 'image/')));
    if (!images.length) continue;
    if (lastQuestion) attached.set(lastQuestion, (attached.get(lastQuestion) || []).concat(images));
    else pool.push(...images);
  }
  const all = [...Array.from(attached.values()).flat(), ...pool];
  return { attached, pool, all };
}

function formImageBlock(photo) {
  const ratio = photo.height && photo.width ? photo.height / photo.width : 1;
  const width = ratio > 1.15 ? 66 : (ratio > 0.87 ? 82 : 100);
  return { type: 'image', content: photo.url, caption: photo.caption || '', alt: '', align: 'center', width };
}

function formPhotoBlocks(photos) {
  const blocks = [];
  for (let start = 0; start < photos.length; start += 3) {
    const group = photos.slice(start, start + 3);
    if (group.length === 1) blocks.push(formImageBlock(group[0]));
    else blocks.push({ type: 'gallery', content: group.map((photo) => photo.url), stretched: true, alts: group.map((photo) => photo.caption || '') });
  }
  return blocks;
}

/* Чистая сборка содержания: без сети, чтобы её можно было проверить на
   настоящих ответах. uploaded: fileId → { url, width, height, caption }. */
function buildFormArticleContent(form, response, options, uploaded) {
  const roles = formArticleRoles(form);
  const answers = response?.answers || {};
  const guest = options.guestName;
  const interviewer = options.interviewerName;
  const I = options.interviewerInitials || formPersonInitials(interviewer) || 'Q';
  const G = options.guestInitials || formPersonInitials(guest) || 'A';
  const chosen = new Set(options.questionIds);
  const plan = formArticlePhotoPlan(form, response);
  const photoOf = (file) => (uploaded.get(file.fileId) && file.fileId !== options.coverFileId ? uploaded.get(file.fileId) : null);
  const blocks = [];

  if (options.includeBio && roles.bio) {
    formAnswerParagraphs(answers[roles.bio.id]).forEach((part) => blocks.push({ type: 'text', content: escapeHtml(part) }));
  }

  // Разделы, в которых остались выбранные вопросы.
  const sections = [];
  let current = { label: '', items: [] };
  for (const field of roles.fields) {
    if (field.type === 'section') { sections.push(current); current = { label: field.label || '', items: [] }; continue; }
    if (chosen.has(field.id) && formAnswerParagraphs(answers[field.id]).length) current.items.push(field);
  }
  sections.push(current);
  const filled = sections.filter((section) => section.items.length);
  const withParts = filled.length > 1;

  const qaBlocks = [];
  let qaCount = 0;
  filled.forEach((section, index) => {
    if (withParts) {
      const label = String(section.label || '').replace(/^\s*(\d+|[IVXLC]+)[.)]\s*/, '').trim() || `Part ${index + 1}`;
      qaBlocks.push({ kind: 'header', block: { type: 'header', content: `<span class="kicker">Part ${String(index + 1).padStart(2, '0')}</span>${escapeHtml(label)}`, level: 2 } });
    }
    section.items.forEach((field) => {
      const first = qaCount === 0;
      const qPrefix = first ? `${escapeHtml(interviewer)} [${escapeHtml(I)}]` : escapeHtml(I);
      const aPrefix = first ? `${escapeHtml(guest)} [${escapeHtml(G)}]` : escapeHtml(G);
      const paragraphs = formAnswerParagraphs(answers[field.id]);
      const html = [`<p><b>${qPrefix}: ${escapeHtml(field.label || '')}</b></p>`]
        .concat(paragraphs.map((part, i) => `<p>${i === 0 ? `<b>${aPrefix}:</b> ` : ''}${escapeHtml(part)}</p>`))
        .join('\n');
      qaBlocks.push({ kind: 'qa', id: field.id, block: { type: 'text', content: html } });
      qaCount += 1;
    });
  });

  // Общие фото: по слоту после ответа; лишние собираются в галереи.
  const qaIndexes = qaBlocks.map((item, index) => (item.kind === 'qa' ? index : -1)).filter((index) => index >= 0);
  const poolPhotos = plan.pool.map(photoOf).filter(Boolean);
  const slots = new Map();
  if (qaIndexes.length && poolPhotos.length) {
    const groups = [];
    const perSlot = Math.max(1, Math.ceil(poolPhotos.length / qaIndexes.length));
    for (let start = 0; start < poolPhotos.length; start += perSlot) groups.push(poolPhotos.slice(start, start + perSlot));
    groups.forEach((group, k) => {
      const slot = qaIndexes[Math.min(qaIndexes.length - 1, Math.max(0, Math.round((k + 1) * qaIndexes.length / (groups.length + 1)) - 1))];
      slots.set(slot, (slots.get(slot) || []).concat(group));
    });
  }

  qaBlocks.forEach((item, index) => {
    blocks.push(item.block);
    if (item.kind !== 'qa') return;
    const own = (plan.attached.get(item.id) || []).map(photoOf).filter(Boolean);
    blocks.push(...formPhotoBlocks(own), ...formPhotoBlocks(slots.get(index) || []));
  });
  if (!qaIndexes.length && poolPhotos.length) blocks.push(...formPhotoBlocks(poolPhotos));

  if (options.includeLinks && roles.links) {
    const raw = formAnswerText(answers[roles.links.id]);
    const found = [];
    (raw.match(/https?:\/\/[^\s,;]+/gi) || []).forEach((url) => found.push(url.replace(/[).]+$/, '')));
    const rest = raw.replace(/https?:\/\/[^\s,;]+/gi, ' ');
    const instaHits = rest.match(/(?:instagram(?:\.com)?\s*[:/]?\s*@?|@)[a-z0-9._]{2,30}/gi) || [];
    instaHits.forEach((hit) => {
      const handle = hit.replace(/^instagram(?:\.com)?\s*[:/]?\s*/i, '').replace(/^@/, '').replace(/\.+$/, '');
      if (handle) found.push(`https://www.instagram.com/${handle}/`);
    });
    const restNoInsta = instaHits.reduce((acc, hit) => acc.replace(hit, ' '), rest);
    (restNoInsta.match(/\b(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?:\/[^\s,;]*)?/gi) || [])
      .filter((host) => !/instagram/i.test(host) && !/@/.test(host))
      .forEach((host) => found.push(`https://${host.replace(/^https?:\/\//, '')}`));
    const unique = Array.from(new Set(found));
    unique.forEach((url) => {
      const insta = url.match(/instagram\.com\/([^/?#]+)/i);
      blocks.push(insta
        ? { type: 'link', content: guest, url, src: options.coverUrl || '', credit: 'Instagram', caption: `@${insta[1]}` }
        : { type: 'link', content: guest, url, src: options.coverUrl || '', credit: 'Website', caption: url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') });
    });
  }

  if (options.includeNote) {
    const when = response?.submittedAt ? new Date(response.submittedAt) : new Date();
    const month = when.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    blocks.push({ type: 'note', content: `Interview by ${interviewer}. ${guest} answered in writing in ${month}. All works © ${guest}, images courtesy of the artist.` });
  }
  return blocks;
}

/* Фото с сервера анкет → File в WebP не больше 2400 px. */
async function formFileToWebp(formId, file, baseName) {
  const res = await fetch(`${FORMS_API}/${encodeURIComponent(formId)}/files/${encodeURIComponent(file.fileId)}`, {
    headers: { 'X-Admin-Password': getAdminPassword() },
  });
  if (!res.ok) throw new Error(`сервер анкет ответил ${res.status}`);
  const blob = await res.blob();
  let bitmap;
  try { bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' }); }
  catch { throw new Error('браузер не читает этот формат (TIFF или HEIC?)'); }
  try {
    const scale = Math.min(1, FORM_ARTICLE_MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height);
    const out = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.88));
    if (!out) throw new Error('не удалось пересобрать изображение');
    return { file: new File([out], `${baseName}.webp`, { type: 'image/webp' }), width, height };
  } finally {
    bitmap.close();
  }
}

function findArticleForFormResponse(responseId) {
  const data = parseEditorJsonSafe();
  const articles = data ? getSectionArray(data, 'articles', DEFAULT_LANGUAGE, false) : [];
  return articles.find((entry) => entry && entry.sourceFormResponseId === responseId) || null;
}

function openArticleInContentEditor(articleId) {
  if (!articleId) return;
  document.querySelector('[data-tab="content"]')?.click();
  window.setTimeout(() => {
    visualSectionSelect.value = 'articles';
    visualLangSelect.value = DEFAULT_LANGUAGE;
    if (visualSearchInput) visualSearchInput.value = '';
    if (visualStatusFilter) visualStatusFilter.value = 'all';
    pendingVisualEntryId = Number(articleId);
    refreshVisualEditor();
    visualEntrySelect?.dispatchEvent(new Event('change', { bubbles: true }));
  }, 320);
}

async function formThumbUrl(formId, fileId) {
  let url = formPhotoCache.get(fileId);
  if (url) return url;
  const res = await fetch(`${FORMS_API}/${encodeURIComponent(formId)}/files/${encodeURIComponent(fileId)}`, {
    headers: { 'X-Admin-Password': getAdminPassword() },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  url = URL.createObjectURL(await res.blob());
  formPhotoCache.set(fileId, url);
  return url;
}

function openFormArticleWizard(responseId) {
  const form = formsDraft;
  const response = (formsResponses || []).find((item) => String(item.id) === String(responseId));
  if (!form || !response) { showToast('error', 'Ответ не найден. Обновите анкету.'); return; }
  const existing = findArticleForFormResponse(response.id);
  if (existing) { openArticleInContentEditor(existing.id); showToast('info', `Из этого ответа уже сделан черновик #${existing.id}: открываю его.`); return; }
  const data = parseEditorJsonSafe();
  if (!data || !Array.isArray(data.articles)) { showToast('error', 'Контент журнала ещё не загружен: откройте вкладку «Контент» и вернитесь.'); return; }

  const roles = formArticleRoles(form);
  const answers = response.answers || {};
  const guest = formGuessGuestName(form, response, roles);
  const authors = getRegistryAuthors(data);
  const defaultAuthor = authors.find((author) => /viacheslav|munister/i.test(author.name || '')) || authors[0] || null;
  const guestCard = authors.find((author) => guest && String(author.name || '').toLocaleLowerCase() === guest.toLocaleLowerCase()) || null;
  const plan = formArticlePhotoPlan(form, response);
  const captionsText = roles.captions ? formAnswerText(answers[roles.captions.id]) : '';
  const answered = roles.questions.filter((field) => formAnswerParagraphs(answers[field.id]).length);
  const hasLinks = Boolean(roles.links && formAnswerText(answers[roles.links.id]));
  const hasBio = Boolean(roles.bio && formAnswerText(answers[roles.bio.id]));
  const bioText = hasBio ? formAnswerText(answers[roles.bio.id]) : '';
  const links = formParseLinks(roles.links ? formAnswerText(answers[roles.links.id]) : '');
  const portraitGuess = formGuessPortraitId(plan.all);
  const roleGuess = formGuessGuestRole(roles.place ? formAnswerText(answers[roles.place.id]) : '');
  const skippedQuestions = roles.questions.filter((field) => !formAnswerParagraphs(answers[field.id]).length).map((field) => String(field.label || field.id).slice(0, 70));
  const authorOptions = (selectedId) => authors.map((author) => `<option value="${escapeHtml(author.id)}" ${author.id === selectedId ? 'selected' : ''}>${escapeHtml(author.name || author.id)}${author.role ? ` · ${escapeHtml(author.role)}` : ''}</option>`).join('');

  document.querySelector('.form-article-wizard')?.remove();
  const modal = document.createElement('section');
  modal.className = 'entry-wizard form-article-wizard';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.innerHTML = `
    <div class="entry-wizard-dialog">
      <div class="entry-wizard-head">
        <div>
          <span class="homepage-admin-kicker">Анкета → черновик статьи</span>
          <h3>${escapeHtml(guest || 'Интервью')}</h3>
        </div>
        <button class="homepage-card-editor-close" type="button" data-faw-close aria-label="Закрыть">×</button>
      </div>
      <div class="faw-grid">
        <label class="faw-wide">Заголовок<input id="fawTitle" type="text" value="${escapeHtml(guest ? `${guest}: ` : '')}" placeholder="Имя: строка из ответов, которая держит текст"></label>
        <label class="faw-wide">Лид, одно-два предложения<textarea id="fawExcerpt" rows="2" placeholder="О чём это интервью и почему его стоит прочитать"></textarea></label>
        <label>Гость<input id="fawGuest" type="text" value="${escapeHtml(guest)}"></label>
        <label>Карточка гостя на сайте<select id="fawContributor">${guestCard ? '' : '<option value="__new" selected>✦ создать из анкеты</option>'}<option value="">без карточки</option>${authorOptions(guestCard?.id || '')}</select></label>
        <label>Автор интервью<select id="fawAuthor">${authorOptions(defaultAuthor?.id || '')}</select></label>
        <div class="faw-pair">
          <label>Инициалы автора<input id="fawI" type="text" maxlength="4" value="${escapeHtml(formPersonInitials(defaultAuthor?.name || ''))}"></label>
          <label>Инициалы гостя<input id="fawG" type="text" maxlength="4" value="${escapeHtml(formPersonInitials(guest))}"></label>
        </div>
      </div>

      <div class="faw-card" id="fawCard" ${guestCard ? 'hidden' : ''}>
        <div class="faw-head"><p class="panel-kicker">НОВАЯ КАРТОЧКА ГОСТЯ</p></div>
        <div class="faw-grid">
          <label>Подпись под именем<input id="fawRole" type="text" value="${escapeHtml(roleGuess)}"></label>
          <label>Instagram<input id="fawInsta" type="text" value="${escapeHtml(links.instagram)}"></label>
          <label class="faw-wide">Сайт<input id="fawSite" type="text" value="${escapeHtml(links.website)}"></label>
          <label class="faw-wide">О госте (в анкете от первого лица, перепишите от третьего)<textarea id="fawCardBio" rows="4">${escapeHtml(bioText)}</textarea></label>
        </div>
        <label class="faw-opt"><input type="checkbox" id="fawTeam"> Показать на /about сразу (иначе карточка скрыта, пока вы не включите)</label>
        <p class="muted faw-hint">Портрет для карточки отметьте кружком «портрет» под нужным фото.</p>
      </div>

      <div class="faw-head"><p class="panel-kicker">ВОПРОСЫ · ${answered.length}</p><button class="btn btn-sm" type="button" data-faw-toggle="q">все / ни одного</button></div>
      <div class="faw-qs">${answered.map((field, index) => `
        <label class="faw-q"><input type="checkbox" data-faw-q="${escapeHtml(field.id)}" checked>
          <span><b>${index + 1}. ${escapeHtml(field.label || field.id)}</b><small>${escapeHtml(formAnswerText(answers[field.id]).slice(0, 140))}${formAnswerText(answers[field.id]).length > 140 ? '…' : ''}</small></span>
        </label>`).join('') || '<p class="muted">В ответе нет развёрнутых ответов.</p>'}</div>

      <div class="faw-head"><p class="panel-kicker">ФОТО · ${plan.all.length}</p>${plan.all.length ? '<button class="btn btn-sm" type="button" data-faw-toggle="p">все / ни одного</button>' : ''}</div>
      ${plan.all.length ? `<p class="muted faw-hint">Галочка: фото идёт в статью. Кружок: обложка (в тексте она не повторяется). Фото, прикреплённые к вопросу, встанут после этого ответа.</p>` : '<p class="muted">Фото в ответе нет.</p>'}
      <div class="faw-photos">${plan.all.map((file, index) => {
        const caption = formCaptionForFile(file, captionsText);
        return `
        <figure class="faw-photo">
          <span class="faw-thumb" data-faw-thumb="${escapeHtml(file.fileId)}"><span class="forms-photo-wait">◻︎</span></span>
          <label><input type="checkbox" data-faw-photo="${escapeHtml(file.fileId)}" checked> в статью</label>
          <label><input type="radio" name="fawCover" value="${escapeHtml(file.fileId)}" ${index === 0 ? 'checked' : ''}> обложка</label>
          <label class="faw-portrait" ${guestCard ? 'hidden' : ''}><input type="radio" name="fawPortrait" value="${escapeHtml(file.fileId)}" ${file.fileId === portraitGuess ? 'checked' : ''}> портрет</label>
          <figcaption title="${escapeHtml(file.name || '')}">${escapeHtml(caption || file.name || '')}</figcaption>
        </figure>`;
      }).join('')}</div>

      <div class="faw-head"><p class="panel-kicker">ЕЩЁ</p></div>
      <label class="faw-opt"><input type="checkbox" id="fawBio" ${hasBio ? 'checked' : 'disabled'}> «О себе» вступлением${hasBio ? ' (потом переписать от третьего лица)' : ': в ответе нет'}</label>
      <label class="faw-opt"><input type="checkbox" id="fawLinks" ${hasLinks ? 'checked' : 'disabled'}> Ссылки гостя карточками в конце${hasLinks ? '' : ': в ответе нет'}</label>
      <label class="faw-opt"><input type="checkbox" id="fawNote" checked> Примечание редакции в конце</label>

      <div class="faw-actions">
        <span id="fawStatus" class="muted" aria-live="polite"></span>
        <button class="btn" type="button" data-faw-close>Отмена</button>
        <button class="btn btn-primary" type="button" id="fawGo">✦ Создать черновик</button>
      </div>
    </div>`;
  document.body.appendChild(modal);

  const $ = (selector) => modal.querySelector(selector);
  let busy = false;
  const close = () => { if (!busy) modal.remove(); };
  modal.addEventListener('click', (event) => {
    if (event.target === modal || event.target.closest('[data-faw-close]')) { close(); return; }
    const toggle = event.target.closest('[data-faw-toggle]');
    if (toggle) {
      const boxes = Array.from(modal.querySelectorAll(toggle.dataset.fawToggle === 'q' ? '[data-faw-q]' : '[data-faw-photo]'));
      const next = !boxes.every((box) => box.checked);
      boxes.forEach((box) => { box.checked = next; });
    }
  });
  modal.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); });
  $('#fawAuthor')?.addEventListener('change', () => {
    const author = authors.find((item) => item.id === $('#fawAuthor').value);
    $('#fawI').value = formPersonInitials(author?.name || '');
  });
  $('#fawGuest')?.addEventListener('input', () => { $('#fawG').value = formPersonInitials($('#fawGuest').value); });
  $('#fawContributor')?.addEventListener('change', () => {
    const create = $('#fawContributor').value === '__new';
    $('#fawCard').hidden = !create;
    modal.querySelectorAll('.faw-portrait').forEach((node) => { node.hidden = !create; });
  });
  $('#fawTitle')?.focus();

  (async () => {
    for (const node of modal.querySelectorAll('[data-faw-thumb]')) {
      try {
        const url = await formThumbUrl(form.id, node.dataset.fawThumb);
        node.innerHTML = `<img src="${url}" alt="" loading="lazy">`;
      } catch { node.innerHTML = '<span class="forms-photo-wait">не открылось</span>'; }
    }
  })();

  $('#fawGo').addEventListener('click', async () => {
    if (busy) return;
    const title = $('#fawTitle').value.trim();
    const guestName = $('#fawGuest').value.trim();
    if (!title || /:\s*$/.test(title)) { showToast('info', 'Допишите заголовок.'); $('#fawTitle').focus(); return; }
    if (!guestName) { showToast('info', 'Укажите имя гостя.'); $('#fawGuest').focus(); return; }
    const questionIds = Array.from(modal.querySelectorAll('[data-faw-q]:checked')).map((box) => box.dataset.fawQ);
    if (!questionIds.length) { showToast('info', 'Отметьте хотя бы один вопрос.'); return; }
    const author = authors.find((item) => item.id === $('#fawAuthor').value) || null;
    let contributor = authors.find((item) => item.id === $('#fawContributor').value) || null;
    const wantsCard = $('#fawContributor').value === '__new';
    const portraitId = wantsCard ? (modal.querySelector('input[name="fawPortrait"]:checked')?.value || '') : '';
    const coverFileId = modal.querySelector('input[name="fawCover"]:checked')?.value || '';
    const wanted = new Set(Array.from(modal.querySelectorAll('[data-faw-photo]:checked')).map((box) => box.dataset.fawPhoto));
    if (coverFileId) wanted.add(coverFileId);
    const files = plan.all.filter((file) => wanted.has(file.fileId));
    const status = $('#fawStatus');
    const go = $('#fawGo');
    busy = true; go.disabled = true;
    const slug = slugifySeed(guestName, 'interview');
    const uploaded = new Map();
    const failed = [];
    try {
      for (let index = 0; index < files.length; index += 1) {
        const file = files[index];
        status.textContent = `Переношу фото ${index + 1} из ${files.length}…`;
        try {
          const ready = await formFileToWebp(form.id, file, `${slug}-${String(index + 1).padStart(2, '0')}`);
          const url = await uploadImageToVPS(ready.file);
          uploaded.set(file.fileId, { url, width: ready.width, height: ready.height, caption: formCaptionForFile(file, captionsText) });
        } catch (error) {
          failed.push(`${file.name || file.fileId}: ${getErrorMessage(error)}`);
        }
      }
      let portraitUrl = uploaded.get(portraitId)?.url || '';
      let cardProblem = '';
      let newCard = null;
      if (wantsCard) {
        status.textContent = 'Готовлю карточку гостя…';
        try {
          const portraitFile = plan.all.find((file) => file.fileId === portraitId);
          if (portraitFile && !portraitUrl) {
            const ready = await formFileToWebp(form.id, portraitFile, `${slug}-portrait`);
            portraitUrl = await uploadImageToVPS(ready.file);
          }
          const toUrl = (value) => (value && !/^https?:/i.test(value) ? `https://${value}` : value);
          newCard = await addAuthorCardOnServer({
            id: `author-${slugifySeed(guestName, `guest-${Date.now()}`)}`,
            name: guestName,
            role: $('#fawRole').value.trim(),
            bio: $('#fawCardBio').value.trim(),
            photoUrl: portraitUrl,
            website: toUrl($('#fawSite').value.trim()),
            instagram: $('#fawInsta').value.trim(),
            active: true, showOnTeam: $('#fawTeam').checked, collaborator: true,
          });
          contributor = newCard;
        } catch (error) {
          cardProblem = `Карточка гостя не создана: ${getErrorMessage(error)}`;
        }
      }
      status.textContent = 'Собираю черновик…';
      const fresh = parseEditorJson();
      if (newCard) applyAuthorCard(fresh, newCard);
      if (findArticleForFormResponse(response.id)) throw new Error('Черновик из этого ответа уже появился. Обновите страницу.');
      const id = getNextEntryId(fresh, 'articles');
      const coverUrl = uploaded.get(coverFileId)?.url || '';
      const interviewerName = author?.name || 'EPRIS Journal';
      const content = buildFormArticleContent(form, response, {
        guestName, interviewerName,
        interviewerInitials: $('#fawI').value.trim(), guestInitials: $('#fawG').value.trim(),
        questionIds, coverFileId, coverUrl,
        includeBio: $('#fawBio').checked, includeLinks: $('#fawLinks').checked, includeNote: $('#fawNote').checked,
      }, uploaded);
      const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const entry = {
        id, draft: true, title,
        author: interviewerName, ...(author?.id ? { authorId: author.id } : {}),
        ...(contributor?.id ? { contributorId: contributor.id } : {}),
        role: author?.role || 'Author', date: getAdminDateLabel(),
        excerpt: $('#fawExcerpt').value.trim(),
        category: 'Interview', subcategory: 'Feature', tags: ['interview', guestName],
        imageSeed: coverUrl ? '' : `interview-${id}`, ...(coverUrl ? { imageUrl: coverUrl } : {}),
        previewToken: `${slug}-${stamp}`,
        sourceFormId: form.id, sourceFormResponseId: response.id,
        content,
      };
      const { draft } = stageCanonicalDraft(fresh, 'articles', entry);
      await persistNewCanonicalDraft('articles', draft);
      busy = false;
      if (formsDraft?.id === form.id) renderFormEditor();
      const warnings = formPrepWarnings({
        files, uploaded, failed, skippedQuestions, portraitUrl: contributor?.photoUrl || portraitUrl, wantsCard,
        links: { instagram: contributor?.instagram || links.instagram, website: contributor?.website || links.website },
      });
      if (cardProblem) warnings.unshift(cardProblem);
      const preview = `https://eprisjournal.com/article/${id}/?preview=${entry.previewToken}`;
      showFormPrepResult(modal, { id, preview, blocks: content.length, photos: uploaded.size, card: newCard, existingCard: !wantsCard && contributor, warnings });
    } catch (error) {
      busy = false; go.disabled = false;
      status.textContent = '';
      showToast('error', `Черновик не создан: ${getErrorMessage(error)}`);
    }
  });
}

function showFormPrepResult(modal, result) {
  const dialog = modal.querySelector('.entry-wizard-dialog');
  const cardLine = result.card
    ? `Карточка гостя «${result.card.name}» создана${result.card.showOnTeam ? ' и видна на /about' : ', на /about пока скрыта'}`
    : result.existingCard ? `Связана карточка «${result.existingCard.name}»` : 'Без карточки гостя';
  dialog.innerHTML = `
    <div class="entry-wizard-head">
      <div><span class="homepage-admin-kicker">Готово</span><h3>Черновик #${Number(result.id)}</h3></div>
      <button class="homepage-card-editor-close" type="button" data-faw-close aria-label="Закрыть">×</button>
    </div>
    <ul class="faw-done">
      <li>Черновик: ${Number(result.blocks)} блоков, фото ${Number(result.photos)}</li>
      <li>${escapeHtml(cardLine)}</li>
      <li>Ссылка для предпросмотра готова. Картинка для мессенджеров появится в течение получаса</li>
    </ul>
    <input class="faw-link" type="text" readonly value="${escapeHtml(result.preview)}">
    <div class="faw-head"><p class="panel-kicker">ПРОВЕРИТЬ · ${result.warnings.length}</p></div>
    ${result.warnings.length ? `<ul class="faw-warn">${result.warnings.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>` : '<p class="muted">Замечаний нет.</p>'}
    <div class="faw-actions">
      <button class="btn" type="button" data-faw-copy>Копировать ссылку</button>
      <button class="btn btn-primary" type="button" data-faw-open>Открыть черновик</button>
    </div>`;
  dialog.querySelector('[data-faw-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(result.preview); showToast('success', 'Ссылка скопирована.'); }
    catch { dialog.querySelector('.faw-link').select(); }
  });
  dialog.querySelector('[data-faw-open]').addEventListener('click', () => { modal.remove(); openArticleInContentEditor(result.id); });
}

window._loadFormsTab = () => loadForms(formsDraft?.id);

/* Счётчик должен работать до того, как в «Анкеты» зашли: смысл его в том,
   чтобы туда зайти. Список запрашивается один раз при входе в панель, тихо —
   ошибка здесь ничего не значит, счётчик просто не появится. */
window._refreshFormsBadge = async () => {
  if (!getAdminPassword()) return;
  try {
    const data = await formsFetch('/list');
    formsCache = Array.isArray(data?.forms) ? data.forms : formsCache;
    renderFormsUnreadBadge();
  } catch {}
};
setTimeout(() => window._refreshFormsBadge(), 1200);

document.getElementById('formsNewBtn')?.addEventListener('click', () => {
  const list = document.getElementById('formsTemplates');
  if (list) list.hidden = !list.hidden;
});
document.getElementById('formsTemplates')?.addEventListener('click', (event) => {
  const button = event.target.closest('[data-template]');
  if (!button) return;
  document.getElementById('formsTemplates').hidden = true;
  openFormEditor('', button.dataset.template === 'blank' ? '' : button.dataset.template);
});
document.getElementById('formsReloadBtn')?.addEventListener('click', () => loadForms(formsDraft?.id));
document.getElementById('formsEditor')?.addEventListener('click', (event) => {
  const toggle = event.target.closest('[data-form-archive-toggle]');
  if (!toggle) return;
  const id = toggle.dataset.formArchiveToggle;
  const form = formsCache.find((item) => item.id === id);
  setFormArchived(id, !isFormArchived(form));
});
document.getElementById('formsList')?.addEventListener('click', (event) => {
  const rowToggle = event.target.closest('[data-form-archive-toggle]');
  if (rowToggle) {
    const id = rowToggle.dataset.formArchiveToggle;
    const form = formsCache.find((item) => item.id === id);
    const toArchive = !isFormArchived(form);
    setFormArchived(id, toArchive, { keepView: true });
    showToastWithAction?.('info', toArchive ? 'Анкета в архиве' : 'Анкета вернулась в список', 'Отменить', () => setFormArchived(id, !toArchive, { keepView: true }), 5000);
    return;
  }
  const archiveButton = event.target.closest('[data-forms-archive]');
  if (archiveButton) {
    formsArchiveView = archiveButton.dataset.formsArchive === 'open';
    renderFormsList();
    document.getElementById('formsList')?.querySelector(formsArchiveView ? '.forms-archive-back' : '.forms-archive-row')?.focus();
    return;
  }
  const button = event.target.closest('[data-form-open]');
  if (button) openFormEditor(button.dataset.formOpen);
});

/* ── Аналитика: посещаемость ──────────────────────────────────────────
   Данные берутся у собственного счётчика на сервере (служба hitcounter),
   а не у Google: его отчёты живут в чужом интерфейсе, а здесь нужно
   видеть цифры не выходя из панели. Авторизация тем же паролем, что и
   остальные запросы к API, поэтому в этот файл не зашит никакой токен.
   Графики рисуются вручную (SVG и сетка div'ов): панель отдаётся
   статикой, тянуть ради неё графическую библиотеку незачем. */
const ANALYTICS_API = 'https://api.eprisjournal.com/analytics/stats';
let anDays = 90;
/* all — eprisjournal.com и daily.eprisjournal.com вместе, main / daily — одно издание. */
let anSite = IS_DAILY_ADMIN ? 'daily' : 'all';
/* human — читатели (по умолчанию), bot — роботы, all — все записи. */
let anWho = 'all';

const anNum = (n) => (n || 0).toLocaleString('ru-RU');
/* Секунды читаются плохо: 515 с это «8 мин 35 с». */
const anMin = (sec) => {
  const s = Math.max(0, Math.round(sec));
  if (s < 60) return s + ' с';
  const m = Math.floor(s / 60);
  return m + ' мин' + (s % 60 ? ' ' + (s % 60) + ' с' : '');
};
const anEsc = (s) => String(s).replace(/[<>&"]/g, (c) =>
  ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));

/* Насколько изменилось против такого же прошлого периода: само число
   без сравнения не говорит, растём мы или падаем. */
function anDelta(now, prev) {
  if (!prev) return now ? { text: 'первые данные', kind: '' } : { text: '', kind: '' };
  const pct = Math.round((now - prev) / prev * 100);
  if (pct === 0) return { text: 'без изменений', kind: '' };
  return { text: (pct > 0 ? '▲ +' : '▼ ') + pct + '%', kind: pct > 0 ? 'up' : 'down' };
}

/* Микрографик в карточке: показывает форму периода, без осей и подписей. */
function anSpark(values) {
  if (!values.length) return '';
  const w = 100, h = 26, max = Math.max(1, ...values);
  const step = values.length > 1 ? w / (values.length - 1) : w;
  const pts = values.map((v, i) => `${(i * step).toFixed(1)},${(h - v / max * (h - 3)).toFixed(1)}`);
  return `<svg class="an-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
    <polyline points="${pts.join(' ')}" fill="none" stroke="currentColor" stroke-width="1.5"
      stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}

function anCard(label, value, sub, delta, spark) {
  const d = delta && delta.text
    ? `<span class="an-card-delta is-${delta.kind}">${delta.text}</span>` : '';
  return `<div class="an-card">
    <div class="an-card-top"><span class="an-card-label">${label}</span>${d}</div>
    <div class="an-card-value">${value}</div>
    <div class="an-card-sub">${sub || ''}</div>
    ${spark || ''}
  </div>`;
}

/* ── Графики посещаемости ───────────────────────────────────────────────
   Рисуются руками (SVG), панель статичная. Правила: одна ось, тонкие линии,
   легенда при двух сериях, подсказка с перекрестием на линиях и на каждом
   столбце, цвета серий из CSS-переменных (--an-s1 / --an-s2, своя пара для
   тёмной темы), текст всегда цветом текста, не цветом серии. */

/* Дни периода подряд, включая пустые: сервер отдаёт только дни с данными,
   а пропуск на графике выглядел бы как линия через ноль без отметки. */
function anFillDays(rows, days, endOffsetDays = 0) {
  const byDate = new Map((rows || []).map(r => [r.date, r]));
  const out = [];
  const end = new Date(Date.now() - endOffsetDays * 86400000);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end.getTime() - i * 86400000).toISOString().slice(0, 10);
    const r = byDate.get(d) || {};
    out.push({ ...r, date: d, hits: r.hits || 0, unique: r.unique || 0 });
  }
  return out;
}

/* Ось с круглыми делениями: шаг 1/2/2.5/5 × 10ⁿ, верх кратен шагу. */
function anScale(max, steps = 4) {
  const raw = Math.max(1, max) / steps;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map(m => m * p).find(v => v >= raw);
  const s = step < 1 ? 1 : step;
  const top = Math.ceil(Math.max(1, max) / s) * s;
  const ticks = [];
  for (let v = 0; v <= top + 1e-9; v += s) ticks.push(Math.round(v));
  return { top, ticks };
}
/* Подписи дат: через равный шаг, последняя — только если не налезает. */
function anDateTicks(n) {
  const every = Math.max(1, Math.ceil(n / 8));
  const set = new Set();
  for (let i = 0; i < n; i += every) set.add(i);
  if ((n - 1) % every >= every / 2 || n - 1 === 0) set.add(n - 1);
  return set;
}

const anDateLabel = (iso) => new Date(iso + 'T12:00:00Z')
  .toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', weekday: 'short' });

/* Одна подсказка на график: значение крупно, подпись серии мельче,
   ключ серии — короткий штрих её цвета. Текст только через textContent. */
function anTip(host) {
  let tip = host.querySelector(':scope > .an-tip');
  if (!tip) { tip = document.createElement('div'); tip.className = 'an-tip'; tip.hidden = true; host.appendChild(tip); }
  return {
    show(x, y, title, rows) {
      tip.replaceChildren();
      const h = document.createElement('div'); h.className = 'an-tip-title'; h.textContent = title; tip.appendChild(h);
      for (const r of rows) {
        const row = document.createElement('div'); row.className = 'an-tip-row';
        const key = document.createElement('i'); key.className = 'an-tip-key' + (r.dashed ? ' is-dashed' : '');
        key.style.setProperty('--k', r.color);
        const v = document.createElement('b'); v.textContent = r.value;
        const l = document.createElement('span'); l.textContent = r.label;
        row.append(key, v, l); tip.appendChild(row);
      }
      tip.hidden = false;
      const hw = host.clientWidth, tw = tip.offsetWidth;
      tip.style.left = Math.max(4, Math.min(hw - tw - 4, x + 14)) + 'px';
      tip.style.top = Math.max(4, y - 10) + 'px';
    },
    hide() { tip.hidden = true; },
  };
}

/* Динамика: просмотры и посетители за период, пунктиром — просмотры за
   прошлый период той же длины, день в день. Перекрестие находит день по X. */
function anArea(host, rows, prevRows) {
  if (!rows.some(r => r.hits)) { host.innerHTML = '<p class="an-empty">Пока нет данных.</p>'; return; }
  const W = 1000, H = 280, padL = 44, padR = 14, padT = 16, padB = 30;
  const prev = prevRows && prevRows.length === rows.length ? prevRows : null;
  /* Линия — среднее за несколько дней (иначе график рвётся на выходных), точные
     числа за день остаются в подсказке. */
  const win = rows.length >= 21 ? 7 : 3;
  const smooth = (list) => list.map((r, i) => {
    const part = list.slice(Math.max(0, i - win + 1), i + 1);
    return { hits: part.reduce((n, q) => n + q.hits, 0) / part.length, unique: part.reduce((n, q) => n + q.unique, 0) / part.length };
  });
  const sm = smooth(rows);
  const smPrev = prev ? smooth(prev) : null;
  const scale = anScale(Math.max(4, ...sm.map(r => r.hits), ...(smPrev ? smPrev.map(r => r.hits) : [])));
  const nice = scale.top;
  const x = (i) => padL + (rows.length === 1 ? (W - padL - padR) / 2 : i * (W - padL - padR) / (rows.length - 1));
  const y = (v) => H - padB - (v / nice) * (H - padT - padB);
  const pts = (list, key) => list.map((r, i) => `${x(i).toFixed(1)},${y(r[key]).toFixed(1)}`).join(' ');
  const ticks = scale.ticks.map(v => {
    return `<line class="an-grid-line" x1="${padL}" x2="${W - padR}" y1="${y(v)}" y2="${y(v)}"/>
      <text class="an-axis" x="${padL - 8}" y="${y(v) + 4}" text-anchor="end">${anNum(v)}</text>`;
  }).join('');
  const dateTicks = anDateTicks(rows.length);
  const labels = rows.map((r, i) => dateTicks.has(i)
    ? `<text class="an-axis" x="${x(i)}" y="${H - 8}" text-anchor="middle">${r.date.slice(8)}.${r.date.slice(5, 7)}</text>` : '').join('');
  const area = `${x(0)},${H - padB} ${pts(sm, 'hits')} ${x(rows.length - 1)},${H - padB}`;
  host.innerHTML = `<div class="an-legend-row">
      <span><i class="an-key" style="--k:var(--an-s1)"></i>просмотры</span>
      <span><i class="an-key" style="--k:var(--an-s2)"></i>посетители</span>
      <span class="an-key-note">среднее за ${win} дн.</span>
      ${prev ? '<span><i class="an-key is-dashed" style="--k:var(--an-s1)"></i>просмотры, прошлый период</span>' : ''}
    </div>
    <svg viewBox="0 0 ${W} ${H}" class="an-area-svg" preserveAspectRatio="none" role="img"
      aria-label="Просмотры и посетители по дням">
      ${ticks}
      <polygon points="${area}" class="an-fill-s1"/>
      ${prev ? `<polyline points="${pts(smPrev, 'hits')}" class="an-line an-line--prev"/>` : ''}
      <polyline points="${pts(sm, 'hits')}" class="an-line an-line--s1"/>
      <polyline points="${pts(sm, 'unique')}" class="an-line an-line--s2"/>
      ${labels}
      <line class="an-cross" x1="0" x2="0" y1="${padT}" y2="${H - padB}" visibility="hidden"/>
      <circle class="an-cross-dot an-cross-dot--s1" r="5" visibility="hidden"/>
      <circle class="an-cross-dot an-cross-dot--s2" r="5" visibility="hidden"/>
      <rect class="an-hitbox" x="${padL}" y="0" width="${W - padL - padR}" height="${H}" fill="transparent" tabindex="0"/>
    </svg>`;
  const svg = host.querySelector('svg');
  const cross = svg.querySelector('.an-cross');
  const d1 = svg.querySelector('.an-cross-dot--s1'), d2 = svg.querySelector('.an-cross-dot--s2');
  const tip = anTip(host);
  let current = -1;
  const show = (i) => {
    current = i;
    const r = rows[i];
    cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible');
    d1.setAttribute('cx', x(i)); d1.setAttribute('cy', y(sm[i].hits)); d1.setAttribute('visibility', 'visible');
    d2.setAttribute('cx', x(i)); d2.setAttribute('cy', y(sm[i].unique)); d2.setAttribute('visibility', 'visible');
    const box = svg.getBoundingClientRect(), hb = host.getBoundingClientRect();
    const items = [
      { color: 'var(--an-s1)', value: anNum(r.hits), label: 'просмотров' },
      { color: 'var(--an-s2)', value: anNum(r.unique), label: 'посетителей' },
    ];
    if (prev) items.push({ color: 'var(--an-s1)', dashed: true, value: anNum(prev[i].hits), label: 'просмотров ' + anDateLabel(prev[i].date) });
    tip.show(box.left - hb.left + x(i) / W * box.width, box.top - hb.top + y(Math.max(sm[i].hits, sm[i].unique)) / H * box.height,
      anDateLabel(r.date), items);
  };
  const hide = () => { current = -1; tip.hide(); [cross, d1, d2].forEach(el => el.setAttribute('visibility', 'hidden')); };
  const hit = svg.querySelector('.an-hitbox');
  hit.addEventListener('pointermove', (e) => {
    const box = svg.getBoundingClientRect();
    const vx = (e.clientX - box.left) / box.width * W;
    const i = Math.max(0, Math.min(rows.length - 1, Math.round((vx - padL) / ((W - padL - padR) / Math.max(1, rows.length - 1)))));
    if (i !== current) show(i);
  });
  hit.addEventListener('pointerleave', hide);
  hit.addEventListener('focus', () => show(rows.length - 1));
  hit.addEventListener('blur', hide);
  hit.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(Math.max(0, (current < 0 ? rows.length : current) - 1)); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(Math.min(rows.length - 1, current + 1)); }
  });
}

/* Журнал и Daily по дням: сложенные столбцы, у каждого свой ховер. */
function anSitesChart(host, rows, opts = {}) {
  const single = opts.single || null;   // { label, aria }: одна серия без легенды
  if (!rows.some(r => r.main || r.daily)) { host.innerHTML = '<p class="an-empty">Пока нет данных.</p>'; return; }
  const W = 1000, H = 220, padL = 44, padR = 10, padT = 12, padB = 28, gap = 2;
  const scale = anScale(Math.max(4, ...rows.map(r => r.main + r.daily)), 2);
  const nice = scale.top;
  const slot = (W - padL - padR) / rows.length;
  const bw = Math.max(2, Math.min(28, slot - 4));
  const y = (v) => H - padB - (v / nice) * (H - padT - padB);
  const ticks = scale.ticks.map(v => {
    return `<line class="an-grid-line" x1="${padL}" x2="${W - padR}" y1="${y(v)}" y2="${y(v)}"/>
      <text class="an-axis" x="${padL - 8}" y="${y(v) + 4}" text-anchor="end">${anNum(v)}</text>`;
  }).join('');
  const dateTicks = anDateTicks(rows.length);
  const bars = rows.map((r, i) => {
    const cx = padL + slot * i + slot / 2, x0 = cx - bw / 2;
    const yMain = y(r.main), yTop = y(r.main + r.daily);
    const hMain = H - padB - yMain, hDaily = yMain - yTop;
    const label = dateTicks.has(i)
      ? `<text class="an-axis" x="${cx}" y="${H - 8}" text-anchor="middle">${r.date.slice(8)}.${r.date.slice(5, 7)}</text>` : '';
    return `<g class="an-col" data-i="${i}" tabindex="0">
      <rect x="${padL + slot * i}" y="${padT}" width="${slot}" height="${H - padT - padB}" fill="transparent"/>
      ${hMain > 0 ? `<rect class="an-bar-s1" x="${x0}" y="${yMain}" width="${bw}" height="${hMain}" rx="${Math.min(2, bw / 2)}"/>` : ''}
      ${hDaily > gap ? `<rect class="an-bar-s2" x="${x0}" y="${yTop}" width="${bw}" height="${hDaily - gap}" rx="${Math.min(2, bw / 2)}"/>` : ''}
      ${label}</g>`;
  }).join('');
  host.innerHTML = `${single ? '' : `<div class="an-legend-row">
      <span><i class="an-key is-box" style="--k:var(--an-s1)"></i>журнал</span>
      <span><i class="an-key is-box" style="--k:var(--an-s2)"></i>Daily</span>
    </div>`}
    <svg viewBox="0 0 ${W} ${H}" class="an-cols-svg" preserveAspectRatio="none" role="img"
      aria-label="${single ? anEsc(single.aria) : 'Просмотры журнала и Daily по дням'}">${ticks}${bars}</svg>`;
  const svg = host.querySelector('svg');
  const tip = anTip(host);
  svg.querySelectorAll('.an-col').forEach((g) => {
    const show = () => {
      const r = rows[Number(g.dataset.i)];
      svg.querySelectorAll('.an-col.is-hover').forEach(el => el.classList.remove('is-hover'));
      g.classList.add('is-hover');
      const box = svg.getBoundingClientRect(), hb = host.getBoundingClientRect();
      const cx = padL + slot * Number(g.dataset.i) + slot / 2;
      tip.show(box.left - hb.left + cx / W * box.width, box.top - hb.top + y(r.main + r.daily) / H * box.height, anDateLabel(r.date),
        single ? [{ color: 'var(--an-s1)', value: anNum(r.main), label: single.label }] : [
          { color: 'var(--an-s1)', value: anNum(r.main), label: 'журнал' },
          { color: 'var(--an-s2)', value: anNum(r.daily), label: 'Daily' },
        ]);
    };
    const hide = () => { g.classList.remove('is-hover'); tip.hide(); };
    g.addEventListener('pointerenter', show); g.addEventListener('focus', show);
    g.addEventListener('pointerleave', hide); g.addEventListener('blur', hide);
  });
}

/* Каналы: откуда начинаются визиты. Одна серия — без легенды. */
const AN_CHANNELS = {
  search: 'Поиск', social: 'Соцсети', ai: 'AI-ассистенты', referral: 'Ссылки с сайтов',
  direct: 'Прямые заходы', epris: 'Переходы журнал ↔ Daily и музей',
};
function anChannels(host, rows) {
  const total = rows.reduce((a, r) => a + r.sessions, 0);
  if (!total) { host.innerHTML = '<p class="an-empty">Пока нет данных.</p>'; return; }
  host.innerHTML = rows.map(r => {
    const pct = Math.round(r.sessions / total * 100);
    return `<div class="an-dev" title="${anEsc(AN_CHANNELS[r.channel] || r.channel)}: ${r.sessions}">
      <div class="an-dev-top"><span>${anEsc(AN_CHANNELS[r.channel] || r.channel)}</span><b>${pct}%</b></div>
      <div class="an-dev-track"><i class="is-s1" style="width:${pct}%"></i></div>
      <span class="an-dev-sub">${anNum(r.sessions)} визитов</span>
    </div>`;
  }).join('');
}

/* Что читают: таблица, а не полоски — у материала пять чисел, и сравнивать
   их нужно по столбцам. Сортировка по клику на заголовок. */
function anPagesTable(host, rows, titleOf) {
  if (!rows.length) { host.innerHTML = '<p class="an-empty">Пока нет просмотров.</p>'; return; }
  let sortKey = 'hits';
  const cols = [
    ['name', 'Страница'], ['hits', 'Просмотры'], ['unique', 'Посетители'], ['avg_sec', 'Время'], ['avg_depth', 'Глубина'],
  ];
  const render = () => {
    const list = rows.slice().sort((a, b) => sortKey === 'name'
      ? String(titleOf(a)).localeCompare(String(titleOf(b))) : (b[sortKey] || 0) - (a[sortKey] || 0));
    const table = document.createElement('table'); table.className = 'an-table';
    const thead = table.createTHead().insertRow();
    for (const [key, label] of cols) {
      const th = document.createElement('th'); th.scope = 'col';
      const btn = document.createElement('button'); btn.type = 'button'; btn.textContent = label + (key === sortKey ? ' ↓' : '');
      btn.addEventListener('click', () => { sortKey = key; render(); });
      th.appendChild(btn); if (key !== 'name') th.className = 'is-num'; thead.appendChild(th);
    }
    const body = table.createTBody();
    for (const r of list) {
      const tr = body.insertRow();
      const name = tr.insertCell();
      if (r.host === 'daily.eprisjournal.com') { const tag = document.createElement('span'); tag.className = 'an-tag'; tag.textContent = 'Daily'; name.appendChild(tag); }
      const t = document.createElement('span'); t.className = 'an-table-title'; t.textContent = titleOf(r); name.appendChild(t);
      const p = document.createElement('span'); p.className = 'an-table-path'; p.textContent = r.path; name.appendChild(p);
      for (const [key, fmt] of [['hits', anNum], ['unique', anNum], ['avg_sec', (v) => v ? anMin(v) : '–'], ['avg_depth', (v) => v ? v + '%' : '–']]) {
        const td = tr.insertCell(); td.className = 'is-num'; td.textContent = fmt(r[key] || 0);
      }
    }
    host.replaceChildren(table);
  };
  render();
}

/* Тепловая карта: день недели против часа. Показывает ритм чтения,
   которого не видно ни в дневном, ни в часовом графике по отдельности. */
function anHeat(host, grid) {
  const flat = grid.flat();
  const max = Math.max(1, ...flat);
  if (!flat.some(Boolean)) { host.innerHTML = '<p class="an-empty">Пока нет данных.</p>'; return; }
  const wd = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  const order = [1, 2, 3, 4, 5, 6, 0];            // неделя с понедельника
  let html = '<div class="an-heat-grid">';
  order.forEach((d) => {
    html += `<span class="an-heat-day">${wd[d]}</span>`;
    for (let h = 0; h < 24; h++) {
      const v = grid[d][h];
      const lvl = v === 0 ? 0 : Math.min(4, Math.ceil(v / max * 4));
      html += `<i class="an-heat-cell is-l${lvl}" title="${wd[d]}, ${String(h).padStart(2, '0')}:00 — ${v}"></i>`;
    }
  });
  html += '</div><div class="an-heat-axis"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div>';
  host.innerHTML = html;
}

function anBars(host, rows) {
  if (!rows.length) { host.innerHTML = '<p class="an-empty">Пока нет данных.</p>'; return; }
  const max = Math.max(1, ...rows.map(r => r.hits));
  host.innerHTML = rows.map(r => `<div class="an-bar" title="${r.label}: ${r.hits}">
      <div class="an-bar-stack">
        <i class="an-bar-hits" style="height:${Math.round(r.hits / max * 100)}%"></i>
        <i class="an-bar-uniq" style="height:${Math.round((r.unique || 0) / max * 100)}%"></i>
      </div><span class="an-bar-label">${r.short}</span>
    </div>`).join('');
}

function anList(host, rows, emptyText) {
  if (!rows.length) { host.innerHTML = `<p class="an-empty">${emptyText}</p>`; return; }
  const max = Math.max(1, ...rows.map(r => r.hits));
  host.innerHTML = rows.map(r => `<div class="an-row">
      <div class="an-row-main">
        <span class="an-row-name" title="${anEsc(r.name)}">${anEsc(r.name)}</span>
        <span class="an-row-num">${anNum(r.hits)}${r.unique != null ? ' <b>/ ' + anNum(r.unique) + '</b>' : ''}</span>
      </div>
      <div class="an-row-track"><i style="width:${Math.round(r.hits / max * 100)}%"></i></div>
    </div>`).join('');
}

function anDevices(host, rows) {
  const total = rows.reduce((a, r) => a + r.hits, 0);
  if (!total) { host.innerHTML = '<p class="an-empty">Пока нет данных.</p>'; return; }
  const names = { mobile: 'Телефон', desktop: 'Компьютер', tablet: 'Планшет' };
  host.innerHTML = rows.map((r, i) => {
    const pct = Math.round(r.hits / total * 100);
    return `<div class="an-dev">
      <div class="an-dev-top">
        <span>${names[r.device] || r.device}</span>
        <b>${pct}%</b>
      </div>
      <div class="an-dev-track"><i class="is-d${i}" style="width:${pct}%"></i></div>
      <span class="an-dev-sub">${anNum(r.hits)} просмотров, ${anNum(r.unique)} посетителей</span>
    </div>`;
  }).join('');
}

/* Роботы: кто ходит, какого рода, когда был последний раз, что обходит. */
const AN_BOT_CATS = { search: 'Поисковики', ai: 'AI-роботы', social: 'Превью соцсетей и мессенджеров', seo: 'SEO-сервисы', tools: 'Скрипты и мониторинг', other: 'Прочие' };
function anBots(data) {
  const b = data.bots || { agents: [], by_day: [], paths: [], total: 0 };
  const catsHost = byId('anBotCats'), tableHost = byId('anBotAgents'), pathsHost = byId('anBotPaths'), dayHost = byId('anBotDays');
  if (!catsHost) return;
  const byCat = {};
  for (const a of b.agents) byCat[a.category] = (byCat[a.category] || 0) + a.hits;
  const total = Object.values(byCat).reduce((x, y) => x + y, 0);
  catsHost.innerHTML = total ? Object.entries(byCat).sort((x, y) => y[1] - x[1]).map(([c, n]) => {
    const pct = Math.round(n / total * 100);
    return `<div class="an-dev"><div class="an-dev-top"><span>${anEsc(AN_BOT_CATS[c] || c)}</span><b>${pct}%</b></div>
      <div class="an-dev-track"><i class="is-s1" style="width:${pct}%"></i></div><span class="an-dev-sub">${anNum(n)} запросов</span></div>`;
  }).join('') : '<p class="an-empty">Роботов пока не видно — лог роботов собирается каждые 5 минут.</p>';
  if (tableHost) {
    if (!b.agents.length) { tableHost.innerHTML = ''; }
    else {
      const table = document.createElement('table'); table.className = 'an-table';
      const head = table.createTHead().insertRow();
      [['Робот', ''], ['Род', ''], ['Запросы', 'is-num'], ['Страниц', 'is-num'], ['Последний раз', 'is-num']].forEach(([t, c]) => {
        const th = document.createElement('th'); th.scope = 'col'; th.className = c; th.style.padding = '6px 8px'; th.textContent = t; head.appendChild(th);
      });
      const body = table.createTBody();
      for (const a of b.agents) {
        const tr = body.insertRow();
        tr.insertCell().textContent = a.agent;
        tr.insertCell().textContent = AN_BOT_CATS[a.category] || a.category;
        const c1 = tr.insertCell(); c1.className = 'is-num'; c1.textContent = anNum(a.hits);
        const c2 = tr.insertCell(); c2.className = 'is-num'; c2.textContent = anNum(a.pages);
        const c3 = tr.insertCell(); c3.className = 'is-num';
        c3.textContent = a.last ? new Date(a.last * 1000).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '–';
      }
      tableHost.replaceChildren(table);
    }
  }
  if (pathsHost) anList(pathsHost, (b.paths || []).map(p => ({ name: (p.host === 'daily.eprisjournal.com' ? 'Daily · ' : '') + p.path, hits: p.hits })), 'Пока нет данных.');
  if (dayHost) {
    const rows = anFillDays(b.by_day || [], data.span_days || anDays).map(r => ({ date: r.date, main: r.hits || 0, daily: 0 }));
    anBotDays(dayHost, rows);
  }
}
/* Роботы по дням: одна серия, столбцы с подсказкой. */
function anBotDays(host, rows) {
  if (!rows.some(r => r.main)) { host.innerHTML = '<p class="an-empty">Пока нет данных.</p>'; return; }
  anSitesChart(host, rows, { single: { label: 'запросов роботов', aria: 'Запросы роботов по дням' } });
}

async function loadAnalytics() {
  const cards = byId('anCards');
  if (!cards) return;
  // The switch shows which slice is open (Daily's room opens on Daily).
  document.querySelectorAll('#anSite [data-site]').forEach((b) => b.classList.toggle('is-on', b.dataset.site === anSite));
  document.querySelectorAll('#anWho [data-who]').forEach((b) => b.classList.toggle('is-on', b.dataset.who === anWho));
  cards.innerHTML = '<p class="an-empty">Загружаем…</p>';
  let data;
  try {
    const res = await fetch(`${ANALYTICS_API}?days=${anDays}&site=${anSite}&who=${anWho}`, {
      headers: { 'X-Admin-Password': getAdminPassword() },
      cache: 'no-store',
    });
    if (res.status === 401) throw new Error('Счётчик не принял пароль администратора.');
    if (!res.ok) throw new Error('Счётчик ответил ошибкой ' + res.status + '.');
    data = await res.json();
  } catch (err) {
    cards.innerHTML = `<p class="an-empty">Не удалось получить статистику. ${anEsc(err.message || '')}</p>`;
    return;
  }

  /* Общая картина по изданиям: всегда оба сайта, какой бы срез ни был выбран. */
  const sitesEl = byId('anSites');
  if (sitesEl) {
    const sites = data.by_site || [];
    const total = sites.reduce((n, r) => n + (r.hits || 0), 0) || 1;
    const names = { main: 'EPRIS Journal · eprisjournal.com', daily: 'Daily · daily.eprisjournal.com' };
    sitesEl.innerHTML = sites.map((r) => `<div class="an-site">
      <div class="an-site-name">${anEsc(names[r.site] || r.host)}</div>
      <div class="an-site-value">${anNum(r.hits)}</div>
      <div class="an-site-sub">${anNum(r.unique)} посетителей за ${data.span_days} дн. · сегодня ${anNum(r.today_hits)}</div>
      <div class="an-site-bar"><span style="width:${Math.round((r.hits || 0) / total * 100)}%"></span></div>
    </div>`).join('');
  }

  const s = data.summary;
  const days = data.by_day_30d || [];
  const sparkHits = days.map(d => d.hits);
  const sparkUniq = days.map(d => d.unique);

  cards.innerHTML = [
    anCard('Сегодня', anNum(s.today.hits), anNum(s.today.unique) + ' посетителей',
           anDelta(s.today.hits, s.prev_day.hits), anSpark(sparkHits.slice(-14))),
    anCard('За 7 дней', anNum(s.d7.hits), anNum(s.d7.unique) + ' посетителей',
           anDelta(s.d7.hits, s.prev_7d.hits), anSpark(sparkUniq.slice(-14))),
    anCard('Визитов', anNum(data.sessions),
           data.pages_per_session + ' страниц за визит'),
    anCard('Дочитывают', (100 - (data.bounce_pct || 0)) + '%',
           'смотрят больше одной страницы'),
    anCard('Время чтения', data.engagement && data.engagement.reads ? anMin(data.engagement.avg_sec) : '–',
           'вкладка на экране, в среднем за страницу',
           data.engagement && data.engagement.reads ? anDelta(data.engagement.avg_sec, data.engagement.prev_avg_sec) : null),
    anCard('Глубина', data.engagement && data.engagement.reads ? data.engagement.avg_depth + '%' : '–',
           data.engagement && data.engagement.reads ? `до конца: ${data.engagement.finished_pct}% прочтений` : 'соберётся после первых визитов'),
    anCard('Средний визит', anMin(data.avg_session_sec || 0), 'от первой до последней страницы'),
    anCard('Новых за неделю', anNum(data.new_visitors_7d), 'впервые на сайте'),
    anCard('Всего за всё время', anNum(s.all.hits), anNum(s.all.unique) + ' посетителей'),
    anCard('Роботы', anNum(data.bots ? data.bots.total : 0), `за ${data.span_days} дн., сегодня ${anNum(data.bots ? data.bots.today : 0)}`),
    anCard('Предпросмотры', anNum(data.previews || 0), 'редакция по ссылке предпросмотра'),
  ].join('');

  const since = byId('anSince');
  if (since && s.since) {
    const d = new Date(s.since * 1000);
    const peak = data.peak_day
      ? ` Самый людный день: ${new Date(data.peak_day.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}, ${anNum(data.peak_day.hits)} просмотров.`
      : '';
    /* toLocaleDateString с year:'numeric' в русской локали уже добавляет
       «г.», и своя точка после него давала «2026 г..». */
    since.textContent = 'Записи с ' +
      d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) + peak;
  }
  const upd = byId('anUpdated');
  if (upd) upd.textContent = 'обновлено ' +
    new Date(data.generated_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  const note = byId('anPathsNote');
  if (note) note.textContent = 'за ' + data.span_days + ' дней';

  let filled = anFillDays(days, data.span_days || anDays);
  let filledPrev = anFillDays(data.prev_by_day || [], data.span_days || anDays, data.span_days || anDays);
  /* Дни до начала подсчёта заливаются нулями, и линия падает «обрывом» у левого
     края. Начало без данных на графике не показываем (не меньше двух недель). */
  let lead = 0;
  while (lead < filled.length - 14 && !filled[lead].hits) lead++;
  if (lead) { filled = filled.slice(lead); filledPrev = filledPrev.slice(lead); }
  anArea(byId('anArea'), filled, (data.prev_by_day || []).length && filledPrev.some(r => r.hits) ? filledPrev : null);
  const sitesBox = byId('anSitesBox');
  if (sitesBox) {
    sitesBox.hidden = anSite !== 'all';
    if (anSite === 'all') anSitesChart(byId('anSitesChart'), anFillDays(data.by_site_day || [], data.span_days || anDays)
      .map(r => ({ date: r.date, main: r.main || 0, daily: r.daily || 0 })));
  }
  anChannels(byId('anChannels'), data.channels || []);
  anBots(data);
  anHeat(byId('anHeat'), data.heatmap || []);
  anDevices(byId('anDevices'), data.devices || []);

  const byHour = {};
  (data.by_hour_24h || []).forEach(r => { byHour[r.hour] = r; });
  const hours = [];
  for (let i = 0; i < 24; i++) {
    const k = String(i).padStart(2, '0');
    const r = byHour[k] || { hits: 0, unique: 0 };
    hours.push({ hits: r.hits, unique: r.unique, label: k + ':00', short: k });
  }
  anBars(byId('anChartHours'), hours);

  anList(byId('anRefs'), (data.referrers_30d || []).map(r => ({ name: r.source, hits: r.hits })),
         'Пока никто не приходил по ссылкам.');
  anList(byId('anEntries'), (data.entry_pages || []).map(r => ({ name: r.path, hits: r.hits })),
         'Пока нет данных.');
  /* Код языка сам по себе нечитаем: показываем название. */
  const langNames = { en: 'Английский', uk: 'Украинский', ru: 'Русский', de: 'Немецкий',
    fr: 'Французский', es: 'Испанский', it: 'Итальянский', pl: 'Польский',
    nl: 'Нидерландский', pt: 'Португальский', ja: 'Японский', zh: 'Китайский' };
  anList(byId('anLangs'), (data.languages || []).map(r => {
    const base = String(r.lang).split('-')[0];
    return { name: (langNames[base] || r.lang) + ' (' + r.lang + ')', hits: r.hits };
  }), 'Соберётся за пару дней: сигнал появился только сейчас.');
  const titleByPath = {};
  (data.page_titles || []).forEach(t => { titleByPath[(t.host || '') + t.path] = t.title; });
  const clean = (t) => String(t || '').replace(/\s+[—|–]\s+(EPRIS Journal|Daily)$/, '').replace(/\s+\|\s+(EPRIS Journal|Daily).*$/, '');
  anPagesTable(byId('anPaths'), data.top_paths_30d || [], (r) => clean(titleByPath[(r.host || '') + r.path]) || r.path);
}

document.addEventListener('click', (e) => {
  if (e.target.closest('#anRefresh')) loadAnalytics();
  if (e.target.closest('[data-tab="analytics"]')) setTimeout(loadAnalytics, 50);
  const whoBtn = e.target.closest('#anWho [data-who]');
  if (whoBtn) { anWho = whoBtn.dataset.who || 'human'; loadAnalytics(); }
  const siteBtn = e.target.closest('#anSite [data-site]');
  if (siteBtn) {
    anSite = siteBtn.dataset.site || 'all';
    document.querySelectorAll('#anSite [data-site]').forEach(b =>
      b.classList.toggle('is-on', b === siteBtn));
    loadAnalytics();
  }
  const range = e.target.closest('#anRange [data-days]');
  if (range) {
    anDays = parseInt(range.dataset.days, 10) || 30;
    document.querySelectorAll('#anRange [data-days]').forEach(b =>
      b.classList.toggle('is-on', b === range));
    loadAnalytics();
  }
});
