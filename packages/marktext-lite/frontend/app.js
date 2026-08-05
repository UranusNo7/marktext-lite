import {
  CodeBlockLanguageSelector,
  EmojiSelector,
  FootnoteTool,
  ImageEditTool,
  ImagePathPicker,
  ImageResizeBar,
  ImageToolBar,
  InlineFormatToolbar,
  LinkTools,
  MarkdownToHtml,
  Muya,
  ParagraphFrontButton,
  ParagraphFrontMenu,
  ParagraphQuickInsertMenu,
  PreviewToolBar,
  TableChessboard,
  TableColumnToolbar,
  TableDragBar,
  TableRowColumMenu,
  generateGithubSlug,
  zhCN
} from '@muyajs/core'
import academicExportTheme from '../../desktop/src/renderer/src/assets/themes/export/academic.theme.css?inline'
import liberExportTheme from '../../desktop/src/renderer/src/assets/themes/export/liber.theme.css?inline'
import CodeMirror from 'codemirror/lib/codemirror'
import 'codemirror/addon/edit/closebrackets'
import 'codemirror/addon/edit/continuelist'
import 'codemirror/addon/selection/active-line'
import 'codemirror/lib/codemirror.css'
import 'codemirror/mode/gfm/gfm'
import 'codemirror/mode/markdown/markdown'
import 'codemirror/theme/monokai.css'
import 'codemirror/theme/railscasts.css'
import './style.css'

const tauri = window.__TAURI__
const invoke = (command, args = {}) => {
  if (!tauri?.core?.invoke) {
    throw new Error('MarkText Lite must run inside Tauri.')
  }
  return tauri.core.invoke(command, args)
}

const DARK_THEME_IDS = new Set([
  'dark',
  'material-dark',
  'one-dark',
  'ayu-dark',
  'ayu-mirage',
  'catppuccin-mocha',
  'cyberdream',
  'dracula',
  'everforest-dark',
  'gruvbox-dark',
  'horizon-dark',
  'kanagawa',
  'monokai-pro',
  'nightfox',
  'nord',
  'oxocarbon-dark',
  'palenight',
  'rose-pine',
  'rose-pine-moon',
  'solarized-dark',
  'synthwave-84',
  'tokyo-night',
  'tokyo-night-storm'
])

const LIGHT_THEME_IDS = new Set([
  'light',
  'graphite',
  'ulysses',
  'ayu-light',
  'catppuccin-latte',
  'everforest-light',
  'gruvbox-light',
  'rose-pine-dawn',
  'solarized-light',
  'tokyo-night-light'
])

const THEME_IDS = new Set([...LIGHT_THEME_IDS, ...DARK_THEME_IDS])

const DEFAULT_KEYBINDINGS = Object.freeze({
  new: 'Ctrl+T',
  'new-window': 'Ctrl+N',
  open: 'Ctrl+O',
  'open-folder': 'Ctrl+Shift+O',
  'quick-open': 'Ctrl+Alt+P',
  save: 'Ctrl+S',
  'save-as': 'Ctrl+Shift+S',
  'export-pdf': 'Ctrl+Alt+E',
  print: 'Ctrl+P',
  settings: 'Ctrl+,',
  'close-tab': 'Ctrl+W',
  'close-window': 'Ctrl+Shift+W',
  quit: 'Ctrl+Q',
  undo: 'Ctrl+Z',
  redo: 'Ctrl+Shift+Z',
  find: 'Ctrl+F',
  'find-next': 'F3',
  'find-previous': 'Shift+F3',
  replace: 'Ctrl+R',
  'folder-search': 'Ctrl+Shift+F',
  'command-palette': 'Ctrl+Shift+P',
  'mode-edit': 'Ctrl+E',
  typewriter: 'Ctrl+Shift+G',
  focus: 'Ctrl+Shift+J',
  'toggle-sidebar': 'Ctrl+J',
  'toggle-toc': 'Ctrl+K',
  'toggle-tabbar': 'Ctrl+Shift+B',
  fullscreen: 'F11',
  minimize: 'Ctrl+M',
  strong: 'Ctrl+B',
  em: 'Ctrl+I',
  u: 'Ctrl+U',
  'cycle-tab-forward': 'Ctrl+Tab',
  'cycle-tab-backward': 'Ctrl+Shift+Tab',
  'tab-left': 'Ctrl+PageUp',
  'tab-right': 'Ctrl+PageDown',
  duplicate: 'Ctrl+Alt+D',
  'insert-before': 'Ctrl+Shift+N',
  'insert-after': '',
  'delete-paragraph': 'Ctrl+Shift+D',
  paragraph: 'Ctrl+Shift+0',
  'heading-1': '',
  'heading-2': '',
  'heading-3': '',
  'heading-4': '',
  'heading-5': '',
  'heading-6': '',
  'upgrade-heading': 'Ctrl+Plus',
  'degrade-heading': 'Ctrl+-',
  table: 'Ctrl+Shift+T',
  'code-fence': 'Ctrl+Shift+K',
  blockquote: 'Ctrl+Shift+Q',
  'math-block': 'Ctrl+Alt+N',
  'html-block': 'Ctrl+Alt+H',
  'ordered-list': 'Ctrl+G',
  'bullet-list': 'Ctrl+H',
  'task-list': 'Ctrl+Alt+X',
  'loose-list-item': 'Ctrl+Alt+L',
  'horizontal-rule': 'Ctrl+Shift+U',
  'front-matter': 'Ctrl+Alt+Y',
  sup: '',
  sub: '',
  mark: 'Ctrl+Shift+H',
  'inline-code': 'Ctrl+`',
  'inline-math': 'Ctrl+Shift+M',
  del: 'Ctrl+D',
  link: 'Ctrl+L',
  image: 'Ctrl+Shift+I',
  clear: 'Ctrl+Shift+R'
})

const SPELLCHECK_LANGUAGES = Object.freeze([
  ['en-US', 'English (United States)'],
  ['en-GB', 'English (United Kingdom)'],
  ['zh-CN', '简体中文'],
  ['zh-TW', '繁体中文'],
  ['ja-JP', '日本語'],
  ['ko-KR', '한국어'],
  ['de-DE', 'Deutsch'],
  ['fr-FR', 'Français'],
  ['es-ES', 'Español']
])

const defaultExportSettings = Object.freeze({
  htmlTitle: '',
  pageSize: 'A4',
  pageSizeWidth: 210,
  pageSizeHeight: 297,
  isLandscape: false,
  pageMarginTop: 20,
  pageMarginRight: 15,
  pageMarginBottom: 20,
  pageMarginLeft: 15,
  fontSettingsOverwrite: false,
  fontFamily: 'Microsoft YaHei',
  fontSize: 14,
  lineHeight: 1.5,
  autoNumberingHeadings: false,
  showFrontMatter: false,
  theme: 'default',
  headerType: 0,
  headerTextLeft: '',
  headerTextCenter: '',
  headerTextRight: '',
  footerType: 0,
  footerTextLeft: '',
  footerTextCenter: '',
  footerTextRight: '',
  headerFooterCustomize: false,
  headerFooterStyled: true,
  headerFooterFontSize: 12,
  tocTitle: '',
  tocIncludeTopHeading: true
})

const EXPORT_PAGE_SIZES = Object.freeze({
  A3: [297, 420],
  A4: [210, 297],
  A5: [148, 210],
  Legal: [216, 356],
  Letter: [216, 279],
  Tabloid: [279, 432]
})

const defaultSettings = {
  theme: 'dark',
  follow_system_theme: false,
  light_mode_theme: 'light',
  dark_mode_theme: 'dark',
  custom_css: '',
  preview_mode: 'preview',
  end_of_line: 'default',
  default_encoding: 'utf8',
  auto_guess_encoding: true,
  auto_normalize_line_endings: false,
  prefer_heading_style: 'atx',
  sidebar_visible: true,
  tab_bar_visible: true,
  word_wrap: true,
  font_size: 15,
  editor_font_family: 'Microsoft YaHei',
  line_height: 1.6,
  code_font_size: 14,
  code_font_family: 'DejaVu Sans Mono',
  code_block_line_numbers: false,
  trim_unnecessary_code_block_empty_lines: true,
  wrap_code_blocks: false,
  tab_size: 4,
  auto_pair_bracket: true,
  auto_pair_markdown_syntax: true,
  auto_pair_quote: true,
  hide_quick_insert_hint: false,
  hide_link_popup: false,
  auto_check: false,
  prefer_loose_list_item: true,
  bullet_list_marker: '-',
  order_list_delimiter: '.',
  list_indentation: 1,
  frontmatter_type: '-',
  super_sub_script: false,
  footnote: false,
  html_enabled: true,
  gitlab_compatibility: false,
  sequence_theme: 'hand',
  plantuml_server: 'https://www.plantuml.com/plantuml',
  text_direction: 'ltr',
  zoom: 1,
  file_sort_by: 'created',
  file_sort_order: 'asc',
  hide_scrollbar: false,
  word_wrap_in_toc: false,
  tree_path_exclude_patterns: [],
  opened_files_in_sidebar: true,
  watcher_use_polling: false,
  editor_line_width: '',
  auto_save: false,
  auto_save_delay: 5000,
  search_exclusions: '',
  search_max_file_size: '',
  search_include_hidden: false,
  search_no_ignore: false,
  search_follow_symlinks: true,
  image_insert_action: 'folder',
  image_uploader: 'picgo',
  image_cli_script: '',
  image_folder_path: '',
  image_prefer_relative: false,
  image_relative_directory: 'assets',
  recent_documents: [],
  recent_folders: [],
  restore_session: true,
  spellcheck_enabled: true,
  spellcheck_hide_marks: false,
  spellcheck_language: 'en-US',
  spellcheck_dictionary: [],
  keybindings: { ...DEFAULT_KEYBINDINGS },
  open_files_new_window: false,
  open_folders_new_window: false,
  startup_action: 'restore',
  startup_folder: ''
}

const state = {
  settings: { ...defaultSettings },
  tabs: [],
  activeId: null,
  nextId: 1,
  folder: null,
  projectTree: null,
  expandedFolders: new Set(),
  treeSelection: null,
  clipboard: null,
  treeRefreshTimer: null,
  treeRefreshBusy: false,
  treeRefreshQueued: false,
  sidebarTab: 'files',
  folderSearch: {
    query: '',
    isCaseSensitive: false,
    isWholeWord: false,
    isRegexp: false,
    exclusions: '',
    results: [],
    error: '',
    running: false,
    requestId: 0,
    timer: null,
    settingsTimer: null
  },
  selection: {
    is_disabled: false,
    is_multiline: false,
    is_loose_list_item: false,
    is_table: false,
    is_code_fences: false,
    is_code_content: false,
    has_front_matter: false,
    affiliation: {},
    formats: []
  },
  toc: [],
  muya: null,
  codeMirror: null,
  sourceSyncing: false,
  initializing: false,
  loading: false,
  sourceChanged: false,
  sourceSyncTimer: null,
  monitorTimer: null,
  monitorBusy: false,
  autoSaveTimers: new Map(),
  view: {
    typewriter: false,
    focus: false
  },
  menuOpen: false,
  tabContextTabId: null,
  sessionReady: false,
  sessionSaveTimer: null,
  droppedPaths: new Set(),
  dragDepth: 0,
  commandPalette: {
    open: false,
    query: '',
    selected: 0
  },
  quickOpen: {
    open: false,
    query: '',
    selected: 0,
    results: []
  },
  search: {
    open: false,
    type: 'search',
    query: '',
    replace: '',
    isCaseSensitive: false,
    isWholeWord: false,
    isRegexp: false,
    error: '',
    result: { index: -1, count: 0 }
  },
  exportSettings: { ...defaultExportSettings },
  exportSettingsLoaded: false,
  exportType: null,
  exportBusy: false,
  themeMediaQuery: null
}

const elements = {
  editor: document.querySelector('#editor'),
  muyaMount: document.querySelector('#muya-mount'),
  tabs: document.querySelector('#tabs'),
  appMenu: document.querySelector('#app-menu'),
  menuButton: document.querySelector('[data-menu-toggle]'),
  toolbarTitle: document.querySelector('#toolbar-document-title'),
  recentMenuSection: document.querySelector('#recent-menu-section'),
  recentMenuItems: document.querySelector('#recent-menu-items'),
  sidebarTabs: document.querySelectorAll('[data-sidebar-tab]'),
  sidebarFiles: document.querySelector('#sidebar-files'),
  sidebarSearch: document.querySelector('#sidebar-search'),
  sidebarToc: document.querySelector('#sidebar-toc'),
  folderName: document.querySelector('#folder-name'),
  folderNameLabel: document.querySelector('#folder-name-label'),
  fileList: document.querySelector('#file-list'),
  openedFilesSection: document.querySelector('#opened-files-section'),
  openedFilesToggle: document.querySelector('#opened-files-toggle'),
  openedFilesList: document.querySelector('#opened-files-list'),
  openedFilesSaveAll: document.querySelector('#opened-files-save-all'),
  openedFilesCloseAll: document.querySelector('#opened-files-close-all'),
  sidebarContextMenu: document.querySelector('#sidebar-context-menu'),
  tabContextMenu: document.querySelector('#tab-context-menu'),
  editorContextMenu: document.querySelector('#editor-context-menu'),
  folderSearchInput: document.querySelector('#folder-search-input'),
  folderSearchExclusions: document.querySelector('#folder-search-exclusions'),
  folderSearchSummary: document.querySelector('#folder-search-summary'),
  folderSearchError: document.querySelector('#folder-search-error'),
  folderSearchResults: document.querySelector('#folder-search-results'),
  tocList: document.querySelector('#toc-list'),
  statusPath: document.querySelector('#status-path'),
  statusState: document.querySelector('#status-state'),
  statusCount: document.querySelector('#status-count'),
  searchPanel: document.querySelector('#search-panel'),
  searchInput: document.querySelector('#search-input'),
  replaceInput: document.querySelector('#replace-input'),
  searchResult: document.querySelector('#search-result'),
  searchError: document.querySelector('#search-error'),
  statusFormat: document.querySelector('#status-format'),
  settingsDialog: document.querySelector('#settings-dialog'),
  exportDialog: document.querySelector('#export-dialog'),
  exportForm: document.querySelector('#export-form'),
  exportTypeLabel: document.querySelector('#export-type-label'),
  settingsTheme: document.querySelector('#setting-theme'),
  settingsFollowSystemTheme: document.querySelector('#setting-follow-system-theme'),
  settingsLightModeTheme: document.querySelector('#setting-light-mode-theme'),
  settingsDarkModeTheme: document.querySelector('#setting-dark-mode-theme'),
  settingsCustomCss: document.querySelector('#setting-custom-css'),
  settingsMode: document.querySelector('#setting-mode'),
  settingsTextDirection: document.querySelector('#setting-text-direction'),
  settingsEndOfLine: document.querySelector('#setting-end-of-line'),
  settingsDefaultEncoding: document.querySelector('#setting-default-encoding'),
  settingsAutoGuessEncoding: document.querySelector('#setting-auto-guess-encoding'),
  settingsAutoNormalizeLineEndings: document.querySelector('#setting-auto-normalize-line-endings'),
  settingsPreferHeadingStyle: document.querySelector('#setting-prefer-heading-style'),
  settingsFontSize: document.querySelector('#setting-font-size'),
  settingsFontFamily: document.querySelector('#setting-font-family'),
  settingsLineHeight: document.querySelector('#setting-line-height'),
  settingsCodeFontSize: document.querySelector('#setting-code-font-size'),
  settingsCodeFontFamily: document.querySelector('#setting-code-font-family'),
  settingsCodeBlockLineNumbers: document.querySelector('#setting-code-block-line-numbers'),
  settingsTrimCodeBlockEmptyLines: document.querySelector('#setting-trim-code-block-empty-lines'),
  settingsWrapCodeBlocks: document.querySelector('#setting-wrap-code-blocks'),
  settingsTabSize: document.querySelector('#setting-tab-size'),
  settingsAutoPairBracket: document.querySelector('#setting-auto-pair-bracket'),
  settingsAutoPairMarkdown: document.querySelector('#setting-auto-pair-markdown'),
  settingsAutoPairQuote: document.querySelector('#setting-auto-pair-quote'),
  settingsHideQuickInsertHint: document.querySelector('#setting-hide-quick-insert-hint'),
  settingsHideLinkPopup: document.querySelector('#setting-hide-link-popup'),
  settingsAutoCheck: document.querySelector('#setting-auto-check'),
  settingsPreferLooseList: document.querySelector('#setting-prefer-loose-list'),
  settingsBulletMarker: document.querySelector('#setting-bullet-marker'),
  settingsOrderDelimiter: document.querySelector('#setting-order-delimiter'),
  settingsListIndentation: document.querySelector('#setting-list-indentation'),
  settingsFrontmatterType: document.querySelector('#setting-frontmatter-type'),
  settingsSuperSubScript: document.querySelector('#setting-super-sub-script'),
  settingsFootnote: document.querySelector('#setting-footnote'),
  settingsHtmlEnabled: document.querySelector('#setting-html-enabled'),
  settingsGitlabCompatibility: document.querySelector('#setting-gitlab-compatibility'),
  settingsSequenceTheme: document.querySelector('#setting-sequence-theme'),
  settingsPlantumlServer: document.querySelector('#setting-plantuml-server'),
  settingsZoom: document.querySelector('#setting-zoom'),
  settingsFileSortBy: document.querySelector('#setting-file-sort-by'),
  settingsFileSortOrder: document.querySelector('#setting-file-sort-order'),
  settingsHideScrollbar: document.querySelector('#setting-hide-scrollbar'),
  settingsWordWrapToc: document.querySelector('#setting-word-wrap-toc'),
  settingsTreeExcludePatterns: document.querySelector('#setting-tree-exclude-patterns'),
  settingsOpenedFilesInSidebar: document.querySelector('#setting-opened-files-in-sidebar'),
  settingsWatcherUsePolling: document.querySelector('#setting-watcher-use-polling'),
  settingsEditorLineWidth: document.querySelector('#setting-editor-line-width'),
  settingsWordWrap: document.querySelector('#setting-word-wrap'),
  settingsSidebar: document.querySelector('#setting-sidebar'),
  settingsTabbar: document.querySelector('#setting-tabbar'),
  settingsOpenFilesNewWindow: document.querySelector('#setting-open-files-new-window'),
  settingsOpenFoldersNewWindow: document.querySelector('#setting-open-folders-new-window'),
  settingsAutoSave: document.querySelector('#setting-auto-save'),
  settingsAutoSaveDelay: document.querySelector('#setting-auto-save-delay'),
  settingsSearchMaxFileSize: document.querySelector('#setting-search-max-file-size'),
  settingsSearchIncludeHidden: document.querySelector('#setting-search-include-hidden'),
  settingsSearchNoIgnore: document.querySelector('#setting-search-no-ignore'),
  settingsSearchFollowSymlinks: document.querySelector('#setting-search-follow-symlinks'),
  settingsRestoreSession: document.querySelector('#setting-restore-session'),
  settingsStartupAction: document.querySelector('#setting-startup-action'),
  settingsStartupFolder: document.querySelector('#setting-startup-folder'),
  settingsStartupFolderPick: document.querySelector('#setting-startup-folder-pick'),
  settingsSpellcheck: document.querySelector('#setting-spellcheck'),
  settingsSpellcheckHideMarks: document.querySelector('#setting-spellcheck-hide-marks'),
  settingsSpellcheckLanguage: document.querySelector('#setting-spellcheck-language'),
  settingsSpellcheckWord: document.querySelector('#setting-spellcheck-word'),
  settingsSpellcheckWordAdd: document.querySelector('#setting-spellcheck-word-add'),
  settingsSpellcheckDictionary: document.querySelector('#setting-spellcheck-dictionary'),
  settingsImageAction: document.querySelector('#setting-image-action'),
  settingsImageUploadOptions: document.querySelector('#setting-image-upload-options'),
  settingsImageUploader: document.querySelector('#setting-image-uploader'),
  settingsImageCliScript: document.querySelector('#setting-image-cli-script'),
  settingsImageFolder: document.querySelector('#setting-image-folder'),
  settingsImageFolderPick: document.querySelector('#setting-image-folder-pick'),
  settingsImagePreferRelative: document.querySelector('#setting-image-prefer-relative'),
  settingsImageRelativeDirectory: document.querySelector('#setting-image-relative-directory'),
  settingsEncoding: document.querySelector('#setting-encoding'),
  settingsLineEnding: document.querySelector('#setting-line-ending'),
  settingsTrailingNewline: document.querySelector('#setting-trailing-newline'),
  zoomValue: document.querySelector('#zoom-value'),
  aboutDialog: document.querySelector('#about-dialog'),
  commandDialog: document.querySelector('#command-dialog'),
  commandForm: document.querySelector('#command-form'),
  commandInput: document.querySelector('#command-input'),
  commandList: document.querySelector('#command-list'),
  quickOpenDialog: document.querySelector('#quick-open-dialog'),
  quickOpenForm: document.querySelector('#quick-open-form'),
  quickOpenInput: document.querySelector('#quick-open-input'),
  quickOpenList: document.querySelector('#quick-open-list'),
  shortcutList: document.querySelector('#shortcut-list'),
  shortcutsReset: document.querySelector('#settings-shortcuts-reset')
}

function activeTab() {
  return state.tabs.find((tab) => tab.id === state.activeId) ?? null
}

function fileName(path) {
  return path?.split(/[\\/]/).pop() || '未命名.md'
}

function documentStem(tab = activeTab()) {
  return fileName(tab?.path).replace(/\.[^.]+$/, '') || '未命名'
}

function normalizeFsPath(path) {
  return String(path || '')
    .replace(/\//g, '\\')
    .replace(/\\+$/, '')
    .toLocaleLowerCase()
}

function sameFsPath(left, right) {
  return Boolean(left && right && normalizeFsPath(left) === normalizeFsPath(right))
}

function isFsPathWithin(path, parent) {
  const normalizedPath = normalizeFsPath(path)
  const normalizedParent = normalizeFsPath(parent)
  return Boolean(
    normalizedPath &&
      normalizedParent &&
      (normalizedPath === normalizedParent || normalizedPath.startsWith(`${normalizedParent}\\`))
  )
}

function replaceFsPathPrefix(path, source, destination) {
  if (sameFsPath(path, source)) return destination
  if (!isFsPathWithin(path, source)) return path
  return `${destination}${String(path).slice(String(source).length)}`
}

function parentPath(path) {
  const normalized = String(path || '').replace(/\//g, '\\').replace(/\\+$/, '')
  const separator = normalized.lastIndexOf('\\')
  if (separator < 0) return ''
  if (separator === 2 && normalized[1] === ':') return normalized.slice(0, 3)
  return normalized.slice(0, separator)
}

function hasMarkdownExtension(path) {
  const extension = String(path || '').split('.').pop()?.toLocaleLowerCase()
  return ['md', 'markdown', 'mdown', 'mkdn', 'mkd', 'mdwn', 'mdtxt', 'mdtext', 'txt'].includes(
    extension
  )
}

function normalizeTrailingNewlineOption(value) {
  const option = Number(value)
  return option === 0 || option === 1 || option === 2 ? option : 2
}

function adjustTrailingNewlines(markdown, option) {
  if (!markdown) return ''
  if (option === 0) return markdown.replace(/[\r\n]+$/, '')
  if (option === 1) {
    const trimmed = markdown.replace(/[\r\n]+$/, '')
    return trimmed ? `${trimmed}\n` : ''
  }
  return markdown
}

function defaultDocumentLineEnding() {
  if (state.settings.end_of_line === 'lf') return 'lf'
  if (state.settings.end_of_line === 'crlf') return 'crlf'
  return 'crlf'
}

function documentReadOptions() {
  return {
    preferredLineEnding: defaultDocumentLineEnding(),
    autoGuessEncoding: state.settings.auto_guess_encoding !== false,
    autoNormalizeLineEndings: Boolean(state.settings.auto_normalize_line_endings)
  }
}

function createTab(content = '', path = null) {
  const tab = {
    id: `tab-${state.nextId++}`,
    content,
    path,
    dirty: false,
    history: null,
    encoding: state.settings.default_encoding || 'utf8',
    bom: false,
    line_ending: defaultDocumentLineEnding(),
    adjust_line_ending_on_save: defaultDocumentLineEnding() === 'crlf',
    trim_trailing_newline: 2,
    fingerprint: null,
    external_change: false,
    external_fingerprint: null
  }
  state.tabs.push(tab)
  return tab
}

function createDocumentTab(document) {
  const tab = createTab(document.content, document.path)
  tab.encoding = document.encoding || 'utf8'
  tab.bom = Boolean(document.bom)
  tab.line_ending = document.line_ending || 'lf'
  tab.adjust_line_ending_on_save = document.adjust_line_ending_on_save !== false
  tab.fingerprint = document.fingerprint || null
  return tab
}

function ensureTab() {
  if (!state.tabs.length) {
    const tab = createTab()
    state.activeId = tab.id
  }
}

function recentPathLabel(path, kind) {
  if (kind === 'file') return fileName(path)
  return String(path || '').replace(/[\\/]+$/, '').split(/[\\/]/).pop() || path
}

function renderRecentMenu() {
  if (!elements.recentMenuSection || !elements.recentMenuItems) return

  const documents = Array.isArray(state.settings.recent_documents)
    ? state.settings.recent_documents
    : []
  const folders = Array.isArray(state.settings.recent_folders)
    ? state.settings.recent_folders
    : []
  const entries = [
    ...documents.map((path) => ({ path, kind: 'file' })),
    ...folders.map((path) => ({ path, kind: 'folder' }))
  ]
  elements.recentMenuSection.hidden = entries.length === 0
  elements.recentMenuItems.replaceChildren()

  for (const entry of entries.slice(0, 12)) {
    const button = document.createElement('button')
    button.type = 'button'
    button.dataset.recentPath = entry.path
    button.dataset.recentKind = entry.kind
    button.title = entry.path

    const label = document.createElement('span')
    label.textContent = recentPathLabel(entry.path, entry.kind)
    const kind = document.createElement('kbd')
    kind.textContent = entry.kind === 'file' ? '文档' : '文件夹'
    button.append(label, kind)
    elements.recentMenuItems.append(button)
  }

  const clear = document.createElement('button')
  clear.type = 'button'
  clear.dataset.recentAction = 'clear'
  clear.innerHTML = '<span>清空最近记录</span>'
  elements.recentMenuItems.append(clear)
}

function rememberRecentPath(key, path) {
  if (!path || !['recent_documents', 'recent_folders'].includes(key)) return
  const current = Array.isArray(state.settings[key]) ? state.settings[key] : []
  state.settings[key] = [path, ...current.filter((item) => !sameFsPath(item, path))].slice(0, 12)
  renderRecentMenu()
  void persistSettings()
}

function clearRecentPaths() {
  state.settings.recent_documents = []
  state.settings.recent_folders = []
  renderRecentMenu()
  void persistSettings()
}

function setNotice(message) {
  elements.statusState.textContent = message
  window.clearTimeout(setNotice.timer)
  setNotice.timer = window.setTimeout(() => updateStatus(), 3500)
}

function loadExportSettings() {
  try {
    const raw = window.localStorage.getItem('marktext-lite-export-settings')
    const saved = raw ? JSON.parse(raw) : {}
    return saved && typeof saved === 'object'
      ? { ...defaultExportSettings, ...saved }
      : { ...defaultExportSettings }
  } catch {
    return { ...defaultExportSettings }
  }
}

function saveExportSettings(settings) {
  try {
    window.localStorage.setItem('marktext-lite-export-settings', JSON.stringify(settings))
  } catch {
    // Export settings are best-effort and must not interrupt the export itself.
  }
}

function setMenuOpen(open) {
  state.menuOpen = Boolean(open)
  document.body.dataset.menu = state.menuOpen ? 'open' : 'closed'
  if (elements.appMenu) elements.appMenu.hidden = !state.menuOpen
  elements.menuButton?.setAttribute('aria-expanded', String(state.menuOpen))
  elements.menuButton?.classList.toggle('is-active', state.menuOpen)
}

function toggleMenu() {
  const isOpen = elements.appMenu ? !elements.appMenu.hidden : state.menuOpen
  setMenuOpen(!isOpen)
}

function shortcutFor(id) {
  const configured = state.settings.keybindings?.[id]
  return typeof configured === 'string' ? configured : DEFAULT_KEYBINDINGS[id] || ''
}

function shortcutDefinitions() {
  return [
    { id: 'new', label: '新建标签', run: newTab },
    { id: 'new-window', label: '新建窗口', run: () => openNewWindow() },
    { id: 'open', label: '打开文档', run: openFromDialog },
    { id: 'open-folder', label: '打开文件夹', run: openFolder },
    { id: 'quick-open', label: '快速打开文件', run: openQuickOpen },
    { id: 'save', label: '保存文档', run: saveActive },
    { id: 'save-as', label: '另存为', run: () => saveActive(true) },
    { id: 'move-file', label: '移动当前文档', run: moveActiveFile },
    { id: 'rename-file', label: '重命名当前文档', run: renameActiveFile },
    { id: 'export-pdf', label: '导出 PDF', run: exportPdf },
    { id: 'print', label: '打印', run: printDocument },
    { id: 'settings', label: '打开设置', run: openSettings },
    { id: 'close-tab', label: '关闭当前标签', run: () => closeTab(state.activeId) },
    { id: 'close-window', label: '关闭窗口', run: quitApplication },
    { id: 'quit', label: '退出', run: quitApplication },
    { id: 'undo', label: '撤销', run: undo },
    { id: 'redo', label: '重做', run: redo },
    { id: 'duplicate', label: '复制当前段落', run: () => runEditorAction('duplicate') },
    { id: 'insert-before', label: '在前面插入段落', run: () => runEditorAction('insert-before') },
    { id: 'insert-after', label: '在后面插入段落', run: () => runEditorAction('insert-after') },
    { id: 'delete-paragraph', label: '删除当前段落', run: () => runEditorAction('delete-paragraph') },
    { id: 'find', label: '搜索', run: () => openSearch('search') },
    { id: 'find-next', label: '下一个搜索结果', run: () => moveSearch('next') },
    { id: 'find-previous', label: '上一个搜索结果', run: () => moveSearch('previous') },
    { id: 'replace', label: '搜索并替换', run: () => openSearch('replace') },
    { id: 'folder-search', label: '在文件夹中搜索', run: openFolderSearch },
    { id: 'command-palette', label: '命令面板', run: openCommandPalette },
    { id: 'mode-edit', label: '切换代码模式', run: () => setMode(state.settings.preview_mode === 'edit' ? 'preview' : 'edit') },
    { id: 'typewriter', label: '切换打字机模式', run: () => toggleViewMode('typewriter') },
    { id: 'focus', label: '切换专注模式', run: () => toggleViewMode('focus') },
    { id: 'toggle-sidebar', label: '切换文件栏', run: toggleSidebar },
    { id: 'toggle-toc', label: '显示目录', run: showToc },
    { id: 'toggle-tabbar', label: '切换标签栏', run: toggleTabbar },
    { id: 'fullscreen', label: '切换全屏', run: () => invoke('toggle_fullscreen_window') },
    { id: 'minimize', label: '最小化窗口', run: () => invoke('minimize_window') },
    { id: 'strong', label: '粗体', run: () => applyFormat('strong') },
    { id: 'em', label: '斜体', run: () => applyFormat('em') },
    { id: 'u', label: '下划线', run: () => applyFormat('u') },
    { id: 'sup', label: '上标', run: () => applyFormat('sup') },
    { id: 'sub', label: '下标', run: () => applyFormat('sub') },
    { id: 'mark', label: '高亮', run: () => applyFormat('mark') },
    { id: 'inline-code', label: '行内代码', run: () => applyFormat('inline_code') },
    { id: 'inline-math', label: '行内公式', run: () => applyFormat('inline_math') },
    { id: 'del', label: '删除线', run: () => applyFormat('del') },
    { id: 'link', label: '链接', run: () => applyFormat('link') },
    { id: 'image', label: '图片', run: () => applyFormat('image') },
    { id: 'clear', label: '清除格式', run: () => applyFormat('clear') },
    { id: 'paragraph', label: '普通段落', run: () => runEditorAction('paragraph') },
    { id: 'heading-1', label: '标题 1', run: () => runEditorAction('heading-1') },
    { id: 'heading-2', label: '标题 2', run: () => runEditorAction('heading-2') },
    { id: 'heading-3', label: '标题 3', run: () => runEditorAction('heading-3') },
    { id: 'heading-4', label: '标题 4', run: () => runEditorAction('heading-4') },
    { id: 'heading-5', label: '标题 5', run: () => runEditorAction('heading-5') },
    { id: 'heading-6', label: '标题 6', run: () => runEditorAction('heading-6') },
    { id: 'upgrade-heading', label: '提升标题级别', run: () => runEditorAction('upgrade-heading') },
    { id: 'degrade-heading', label: '降低标题级别', run: () => runEditorAction('degrade-heading') },
    { id: 'table', label: '表格', run: () => runEditorAction('table') },
    { id: 'code-fence', label: '代码块', run: () => runEditorAction('code-fence') },
    { id: 'blockquote', label: '引用', run: () => runEditorAction('blockquote') },
    { id: 'math-block', label: '数学公式', run: () => runEditorAction('math-block') },
    { id: 'html-block', label: 'HTML 块', run: () => runEditorAction('html-block') },
    { id: 'ordered-list', label: '有序列表', run: () => runEditorAction('ordered-list') },
    { id: 'bullet-list', label: '无序列表', run: () => runEditorAction('bullet-list') },
    { id: 'task-list', label: '任务列表', run: () => runEditorAction('task-list') },
    { id: 'loose-list-item', label: '切换松散列表项', run: () => runEditorAction('loose-list-item') },
    { id: 'horizontal-rule', label: '分隔线', run: () => runEditorAction('horizontal-rule') },
    { id: 'front-matter', label: '顶部信息块', run: () => runEditorAction('front-matter') },
    { id: 'text-direction-ltr', label: '文本从左到右', run: () => setTextDirection('ltr') },
    { id: 'text-direction-rtl', label: '文本从右到左', run: () => setTextDirection('rtl') },
    { id: 'cycle-tab-forward', label: '下一个标签', run: () => cycleTab(1) },
    { id: 'cycle-tab-backward', label: '上一个标签', run: () => cycleTab(-1) },
    { id: 'tab-left', label: '切换到左侧标签', run: () => cycleTab(-1) },
    { id: 'tab-right', label: '切换到右侧标签', run: () => cycleTab(1) }
  ]
}

function shortcutParts(value) {
  return String(value || '')
    .split('+')
    .map((part) => part.trim().toLocaleLowerCase())
    .filter(Boolean)
}

function eventKeyName(event) {
  if (event.code === 'NumpadAdd') return 'plus'
  if (event.code === 'NumpadSubtract') return '-'
  if (event.code === 'Backquote') return '`'
  if (event.key === ' ') return 'space'
  if (event.key === '+') return 'plus'
  if (event.key === '=' && event.shiftKey) return 'plus'
  if (event.key.length === 1) return event.key.toLocaleLowerCase()
  return event.key.toLocaleLowerCase()
}

function eventMatchesShortcut(event, shortcut) {
  const parts = shortcutParts(shortcut)
  if (!parts.length) return false
  const expectedKey = parts.find((part) => !['ctrl', 'control', 'shift', 'alt', 'option', 'meta', 'cmd'].includes(part))
  if (!expectedKey) return false
  const wantsCtrl = parts.includes('ctrl') || parts.includes('control') || parts.includes('cmd')
  const wantsShift = parts.includes('shift')
  const wantsAlt = parts.includes('alt') || parts.includes('option')
  const wantsMeta = parts.includes('meta')
  if (Boolean(event.ctrlKey) !== wantsCtrl) return false
  if (Boolean(event.shiftKey) !== wantsShift) return false
  if (Boolean(event.altKey) !== wantsAlt) return false
  if (Boolean(event.metaKey) !== wantsMeta) return false

  const aliases = {
    esc: 'escape',
    return: 'enter',
    left: 'arrowleft',
    right: 'arrowright',
    up: 'arrowup',
    down: 'arrowdown',
    plus: 'plus'
  }
  const actualKey = eventKeyName(event)
  return (aliases[expectedKey] || expectedKey) === actualKey
}

function eventToShortcut(event) {
  if (['Control', 'Shift', 'Alt', 'Meta'].includes(event.key)) return ''
  let key = eventKeyName(event)
  const keyLabels = {
    escape: 'Escape',
    enter: 'Enter',
    tab: 'Tab',
    backspace: 'Backspace',
    delete: 'Delete',
    arrowleft: 'Left',
    arrowright: 'Right',
    arrowup: 'Up',
    arrowdown: 'Down',
    pageup: 'PageUp',
    pagedown: 'PageDown',
    plus: 'Plus',
    '`': '`',
    ' ': 'Space'
  }
  key = keyLabels[key] || (key.length === 1 ? key.toLocaleUpperCase() : key)
  const modifiers = []
  if (event.ctrlKey) modifiers.push('Ctrl')
  if (event.metaKey) modifiers.push('Meta')
  if (event.altKey) modifiers.push('Alt')
  if (event.shiftKey && key.length > 1) modifiers.push('Shift')
  return [...modifiers, key].join('+')
}

function commandDefinitions() {
  return [
    { id: 'new', label: '新建标签', shortcut: shortcutFor('new'), run: newTab },
    { id: 'new-window', label: '新建窗口', shortcut: shortcutFor('new-window'), run: () => openNewWindow() },
    { id: 'open', label: '打开文档', shortcut: shortcutFor('open'), run: openFromDialog },
    { id: 'open-folder', label: '打开文件夹', shortcut: shortcutFor('open-folder'), run: openFolder },
    { id: 'quick-open', label: '快速打开文件', shortcut: shortcutFor('quick-open'), run: openQuickOpen },
    { id: 'import', label: '导入文件', run: importFile },
    { id: 'save', label: '保存文档', shortcut: shortcutFor('save'), run: saveActive },
    { id: 'save-as', label: '另存为', shortcut: shortcutFor('save-as'), run: () => saveActive(true) },
    { id: 'move-file', label: '移动当前文档', run: moveActiveFile },
    { id: 'rename-file', label: '重命名当前文档', run: renameActiveFile },
    { id: 'export-html', label: '导出 HTML', run: exportHtml },
    { id: 'export-pdf', label: '导出 PDF', shortcut: shortcutFor('export-pdf'), run: exportPdf },
    { id: 'print', label: '打印', shortcut: shortcutFor('print'), run: printDocument },
    { id: 'toggle-auto-save', label: '切换自动保存', run: toggleAutoSave },
    { id: 'undo', label: '撤销', shortcut: shortcutFor('undo'), run: undo },
    { id: 'redo', label: '重做', shortcut: shortcutFor('redo'), run: redo },
    { id: 'duplicate', label: '复制当前段落', shortcut: shortcutFor('duplicate'), run: () => runEditorAction('duplicate') },
    { id: 'insert-before', label: '在前面插入段落', shortcut: shortcutFor('insert-before'), run: () => runEditorAction('insert-before') },
    { id: 'insert-after', label: '在后面插入段落', shortcut: shortcutFor('insert-after'), run: () => runEditorAction('insert-after') },
    { id: 'delete-paragraph', label: '删除当前段落', shortcut: shortcutFor('delete-paragraph'), run: () => runEditorAction('delete-paragraph') },
    { id: 'paragraph', label: '普通段落', shortcut: shortcutFor('paragraph'), run: () => runEditorAction('paragraph') },
    { id: 'heading-1', label: '标题 1', shortcut: shortcutFor('heading-1'), run: () => runEditorAction('heading-1') },
    { id: 'heading-2', label: '标题 2', shortcut: shortcutFor('heading-2'), run: () => runEditorAction('heading-2') },
    { id: 'heading-3', label: '标题 3', shortcut: shortcutFor('heading-3'), run: () => runEditorAction('heading-3') },
    { id: 'heading-4', label: '标题 4', shortcut: shortcutFor('heading-4'), run: () => runEditorAction('heading-4') },
    { id: 'heading-5', label: '标题 5', shortcut: shortcutFor('heading-5'), run: () => runEditorAction('heading-5') },
    { id: 'heading-6', label: '标题 6', shortcut: shortcutFor('heading-6'), run: () => runEditorAction('heading-6') },
    { id: 'upgrade-heading', label: '提升标题级别', shortcut: shortcutFor('upgrade-heading'), run: () => runEditorAction('upgrade-heading') },
    { id: 'degrade-heading', label: '降低标题级别', shortcut: shortcutFor('degrade-heading'), run: () => runEditorAction('degrade-heading') },
    { id: 'table', label: '表格', shortcut: shortcutFor('table'), run: () => runEditorAction('table') },
    { id: 'code-fence', label: '代码块', shortcut: shortcutFor('code-fence'), run: () => runEditorAction('code-fence') },
    { id: 'blockquote', label: '引用', shortcut: shortcutFor('blockquote'), run: () => runEditorAction('blockquote') },
    { id: 'math-block', label: '数学公式', shortcut: shortcutFor('math-block'), run: () => runEditorAction('math-block') },
    { id: 'html-block', label: 'HTML 块', shortcut: shortcutFor('html-block'), run: () => runEditorAction('html-block') },
    { id: 'ordered-list', label: '有序列表', shortcut: shortcutFor('ordered-list'), run: () => runEditorAction('ordered-list') },
    { id: 'bullet-list', label: '无序列表', shortcut: shortcutFor('bullet-list'), run: () => runEditorAction('bullet-list') },
    { id: 'task-list', label: '任务列表', shortcut: shortcutFor('task-list'), run: () => runEditorAction('task-list') },
    { id: 'loose-list-item', label: '切换松散列表项', shortcut: shortcutFor('loose-list-item'), run: () => runEditorAction('loose-list-item') },
    { id: 'horizontal-rule', label: '分隔线', shortcut: shortcutFor('horizontal-rule'), run: () => runEditorAction('horizontal-rule') },
    { id: 'front-matter', label: '顶部信息块', shortcut: shortcutFor('front-matter'), run: () => runEditorAction('front-matter') },
    { id: 'strong', label: '粗体', shortcut: shortcutFor('strong'), run: () => applyFormat('strong') },
    { id: 'em', label: '斜体', shortcut: shortcutFor('em'), run: () => applyFormat('em') },
    { id: 'u', label: '下划线', shortcut: shortcutFor('u'), run: () => applyFormat('u') },
    { id: 'sup', label: '上标', shortcut: shortcutFor('sup'), run: () => applyFormat('sup') },
    { id: 'sub', label: '下标', shortcut: shortcutFor('sub'), run: () => applyFormat('sub') },
    { id: 'mark', label: '高亮', shortcut: shortcutFor('mark'), run: () => applyFormat('mark') },
    { id: 'inline-code', label: '行内代码', shortcut: shortcutFor('inline-code'), run: () => applyFormat('inline_code') },
    { id: 'inline-math', label: '行内公式', shortcut: shortcutFor('inline-math'), run: () => applyFormat('inline_math') },
    { id: 'del', label: '删除线', shortcut: shortcutFor('del'), run: () => applyFormat('del') },
    { id: 'link', label: '链接', shortcut: shortcutFor('link'), run: () => applyFormat('link') },
    { id: 'image', label: '图片', shortcut: shortcutFor('image'), run: () => applyFormat('image') },
    { id: 'clear', label: '清除格式', shortcut: shortcutFor('clear'), run: () => applyFormat('clear') },
    { id: 'find', label: '搜索', shortcut: shortcutFor('find'), run: () => openSearch('search') },
    { id: 'replace', label: '替换', shortcut: shortcutFor('replace'), run: () => openSearch('replace') },
    { id: 'folder-search', label: '在文件夹中搜索', shortcut: shortcutFor('folder-search'), run: openFolderSearch },
    { id: 'toggle-sidebar', label: '切换文件栏', shortcut: shortcutFor('toggle-sidebar'), run: toggleSidebar },
    { id: 'toggle-toc', label: '显示目录', shortcut: shortcutFor('toggle-toc'), run: showToc },
    { id: 'toggle-tabbar', label: '切换标签栏', shortcut: shortcutFor('toggle-tabbar'), run: toggleTabbar },
    { id: 'text-direction-ltr', label: '文本从左到右', run: () => setTextDirection('ltr') },
    { id: 'text-direction-rtl', label: '文本从右到左', run: () => setTextDirection('rtl') },
    { id: 'mode-preview', label: '切换到预览模式', run: () => setMode('preview') },
    { id: 'mode-split', label: '切换到分栏模式', run: () => setMode('split') },
    { id: 'mode-edit', label: '切换到代码模式', shortcut: shortcutFor('mode-edit'), run: () => setMode('edit') },
    { id: 'typewriter', label: '切换打字机模式', shortcut: shortcutFor('typewriter'), run: () => toggleViewMode('typewriter') },
    { id: 'focus', label: '切换专注模式', shortcut: shortcutFor('focus'), run: () => toggleViewMode('focus') },
    { id: 'zoom-in', label: '放大界面', run: () => setZoom(state.settings.zoom + 0.125) },
    { id: 'zoom-out', label: '缩小界面', run: () => setZoom(state.settings.zoom - 0.125) },
    { id: 'zoom-reset', label: '恢复界面缩放', run: () => setZoom(1) },
    { id: 'minimize', label: '最小化窗口', shortcut: shortcutFor('minimize'), run: () => invoke('minimize_window') },
    { id: 'maximize', label: '切换窗口最大化', run: () => invoke('toggle_maximize_window') },
    { id: 'always-on-top', label: '切换窗口置顶', run: () => invoke('toggle_always_on_top') },
    { id: 'fullscreen', label: '切换全屏', shortcut: shortcutFor('fullscreen'), run: () => invoke('toggle_fullscreen_window') },
    { id: 'reload-external', label: '重新加载外部修改', run: reloadExternalActive },
    { id: 'cycle-encoding', label: '切换当前文档编码', run: cycleFileEncoding },
    { id: 'toggle-line-ending', label: '切换当前文档换行符', run: toggleLineEnding },
    { id: 'trailing-newline-trim', label: '保存时删除尾部换行', run: () => changeTrailingNewline(0) },
    { id: 'trailing-newline-single', label: '保存时保留一个尾部换行', run: () => changeTrailingNewline(1) },
    { id: 'trailing-newline-preserve', label: '保存时保留全部尾部换行', run: () => changeTrailingNewline(2) },
    { id: 'reload-images', label: '重新加载图片', run: reloadImages },
    { id: 'settings', label: '打开设置', shortcut: shortcutFor('settings'), run: openSettings },
    { id: 'close-tab', label: '关闭当前标签', shortcut: shortcutFor('close-tab'), run: () => closeTab(state.activeId) },
    { id: 'quit', label: '退出', shortcut: shortcutFor('quit'), run: quitApplication }
  ]
}


function availableCommands() {
  const query = state.commandPalette.query.trim().toLocaleLowerCase()
  return commandDefinitions().filter((command) => {
    return !query || command.label.toLocaleLowerCase().includes(query)
  })
}

function renderCommandPalette() {
  if (!elements.commandList) return
  const commands = availableCommands()
  state.commandPalette.selected = Math.min(
    Math.max(0, state.commandPalette.selected),
    Math.max(0, commands.length - 1)
  )
  elements.commandList.replaceChildren()
  if (!commands.length) {
    const empty = document.createElement('div')
    empty.className = 'command-empty'
    empty.textContent = '没有匹配的命令'
    elements.commandList.append(empty)
    return
  }

  commands.forEach((command, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = `command-item${index === state.commandPalette.selected ? ' is-active' : ''}`
    button.setAttribute('role', 'option')
    button.setAttribute('aria-selected', String(index === state.commandPalette.selected))
    const label = document.createElement('span')
    label.textContent = command.label
    const shortcut = document.createElement('kbd')
    shortcut.textContent = command.shortcut || ''
    button.append(label, shortcut)
    button.addEventListener('click', () => void executeCommand(command))
    elements.commandList.append(button)
  })
}

function openCommandPalette() {
  state.commandPalette.open = true
  state.commandPalette.query = ''
  state.commandPalette.selected = 0
  if (!elements.commandDialog.open) elements.commandDialog.showModal()
  elements.commandInput.value = ''
  renderCommandPalette()
  window.requestAnimationFrame(() => elements.commandInput.focus())
}

function closeCommandPalette() {
  state.commandPalette.open = false
  if (elements.commandDialog.open) elements.commandDialog.close()
}

async function executeCommand(command) {
  closeCommandPalette()
  await command.run()
}

function handleCommandKeydown(event) {
  const commands = availableCommands()
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (commands.length) {
      const delta = event.key === 'ArrowDown' ? 1 : -1
      state.commandPalette.selected =
        (state.commandPalette.selected + delta + commands.length) % commands.length
      renderCommandPalette()
    }
    return
  }
  if (event.key === 'Enter') {
    event.preventDefault()
    const command = commands[state.commandPalette.selected]
    if (command) void executeCommand(command)
  }
}

function collectProjectFiles(tree, files = []) {
  if (!tree) return files
  for (const file of tree.files ?? []) files.push(file.path)
  for (const folder of tree.folders ?? []) collectProjectFiles(folder, files)
  return files
}

function quickOpenLabel(path) {
  if (state.folder && isFsPathWithin(path, state.folder)) {
    return path.slice(normalizeFsPath(state.folder).length).replace(/^[/\\]+/, '')
  }
  return path
}

function quickOpenMatches(path, query) {
  if (!query) return true
  const value = quickOpenLabel(path).toLocaleLowerCase()
  const needle = query.toLocaleLowerCase()
  if (value.includes(needle)) return true
  let index = 0
  for (const character of value) {
    if (character === needle[index]) index += 1
    if (index === needle.length) return true
  }
  return false
}

function renderQuickOpen() {
  if (!elements.quickOpenList) return
  const query = state.quickOpen.query.trim()
  const paths = new Set([
    ...state.tabs.map((tab) => tab.path).filter(Boolean),
    ...collectProjectFiles(state.projectTree)
  ])
  const results = [...paths]
    .filter((path) => quickOpenMatches(path, query))
    .sort((left, right) => {
      const leftLabel = quickOpenLabel(left).toLocaleLowerCase()
      const rightLabel = quickOpenLabel(right).toLocaleLowerCase()
      const leftRank = query && leftLabel.startsWith(query.toLocaleLowerCase()) ? 0 : 1
      const rightRank = query && rightLabel.startsWith(query.toLocaleLowerCase()) ? 0 : 1
      return leftRank - rightRank || leftLabel.localeCompare(rightLabel)
    })
    .slice(0, 80)
    .map((path) => ({ path, label: quickOpenLabel(path) }))
  state.quickOpen.results = results
  state.quickOpen.selected = Math.min(
    Math.max(0, state.quickOpen.selected),
    Math.max(0, results.length - 1)
  )
  elements.quickOpenList.replaceChildren()
  if (!results.length) {
    const empty = document.createElement('div')
    empty.className = 'command-empty'
    empty.textContent = '没有匹配的文件'
    elements.quickOpenList.append(empty)
    return
  }
  results.forEach((result, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = `command-item${index === state.quickOpen.selected ? ' is-active' : ''}`
    button.setAttribute('role', 'option')
    button.setAttribute('aria-selected', String(index === state.quickOpen.selected))
    const label = document.createElement('span')
    label.textContent = result.label
    const pathLabel = document.createElement('small')
    pathLabel.textContent = result.path
    button.append(label, pathLabel)
    button.addEventListener('click', () => void openQuickOpenResult(index))
    elements.quickOpenList.append(button)
  })
}

async function openQuickOpenResult(index = state.quickOpen.selected) {
  const result = state.quickOpen.results[index]
  closeQuickOpen()
  if (result) await openPath(result.path)
}

function openQuickOpen() {
  closeCommandPalette()
  state.quickOpen.open = true
  state.quickOpen.query = ''
  state.quickOpen.selected = 0
  renderQuickOpen()
  if (!elements.quickOpenDialog.open) elements.quickOpenDialog.showModal()
  elements.quickOpenInput.value = ''
  window.requestAnimationFrame(() => elements.quickOpenInput.focus())
}

function closeQuickOpen() {
  state.quickOpen.open = false
  if (elements.quickOpenDialog.open) elements.quickOpenDialog.close()
}

function handleQuickOpenKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault()
    closeQuickOpen()
    return
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (state.quickOpen.results.length) {
      const delta = event.key === 'ArrowDown' ? 1 : -1
      state.quickOpen.selected =
        (state.quickOpen.selected + delta + state.quickOpen.results.length) % state.quickOpen.results.length
      renderQuickOpen()
    }
    return
  }
  if (event.key === 'Enter') {
    event.preventDefault()
    void openQuickOpenResult()
  }
}

function updateStatus() {
  const tab = activeTab()
  const content = tab?.content || ''
  elements.statusPath.textContent = tab?.path || '未命名文档'
  elements.statusState.textContent = tab?.external_change ? '文件已在外部修改' : tab?.dirty ? '未保存' : '已保存'
  elements.statusCount.textContent = `${content.length} 字 · ${content.trim() ? content.trim().split(/\s+/).length : 0} 词`
  if (elements.statusFormat) {
    elements.statusFormat.textContent = `${encodingLabel(tab?.encoding, tab?.bom)} · ${String(tab?.line_ending || 'lf').toUpperCase()}`
  }
}

const encodingLabels = {
  utf8: 'UTF-8',
  'utf8-bom': 'UTF-8 BOM',
  utf16le: 'UTF-16 LE',
  utf16be: 'UTF-16 BE',
  gb18030: 'GB18030',
  shift_jis: 'Shift JIS',
  'windows-1252': 'Windows-1252'
}

function encodingLabel(encoding = 'utf8', bom = false) {
  if (encoding === 'utf8' && bom) return encodingLabels['utf8-bom']
  return encodingLabels[encoding] || encoding.toUpperCase()
}

function searchOptions() {
  return {
    isCaseSensitive: state.search.isCaseSensitive,
    isWholeWord: state.search.isWholeWord,
    isRegexp: state.search.isRegexp
  }
}

function searchSnapshot(result) {
  return {
    index: result?.index ?? -1,
    count: result?.matches?.length ?? 0
  }
}

function renderSearch() {
  document.body.dataset.search = state.search.open ? 'open' : 'closed'
  document.body.dataset.searchType = state.search.type
  if (elements.searchInput.value !== state.search.query) {
    elements.searchInput.value = state.search.query
  }
  if (elements.replaceInput.value !== state.search.replace) {
    elements.replaceInput.value = state.search.replace
  }
  const { index, count } = state.search.result
  elements.searchResult.textContent = state.search.query
    ? `${count ? index + 1 : 0} / ${count}`
    : ''
  elements.searchError.textContent = state.search.error
  document.querySelectorAll('[data-search-option]').forEach((button) => {
    button.classList.toggle('is-active', Boolean(state.search[button.dataset.searchOption]))
  })
}

function validateSearch() {
  state.search.error = ''
  if (!state.search.query || !state.search.isRegexp) return true

  try {
    const expression = new RegExp(state.search.query)
    if (expression.test('')) {
      state.search.error = '正则表达式不能匹配空字符串'
      return false
    }
  } catch {
    state.search.error = '正则表达式无效'
    return false
  }
  return true
}

function scrollToSearchHighlight() {
  const highlight = elements.muyaMount.querySelector('.mu-highlight')
  highlight?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function runSearch(shouldScroll = true) {
  if (!state.muya || state.settings.preview_mode === 'edit') return
  if (!validateSearch()) {
    state.search.result = { index: -1, count: 0 }
    renderSearch()
    return
  }

  const result = state.muya.search(state.search.query, searchOptions())
  state.search.result = searchSnapshot(result)
  renderSearch()
  if (shouldScroll && state.search.result.count) {
    window.requestAnimationFrame(scrollToSearchHighlight)
  }
}

function closeSearch(restoreSelection = true) {
  if (state.muya && state.settings.preview_mode !== 'edit') {
    state.muya.search('', { selectHighlight: restoreSelection })
  }
  state.search.open = false
  state.search.query = ''
  state.search.replace = ''
  state.search.error = ''
  state.search.result = { index: -1, count: 0 }
  renderSearch()
}

function openSearch(type = 'search') {
  if (state.settings.preview_mode === 'edit') {
    setNotice('代码模式请使用预览或分栏模式进行搜索。')
    return
  }
  state.search.open = true
  state.search.type = type
  renderSearch()
  window.requestAnimationFrame(() => {
    elements.searchInput.focus()
    elements.searchInput.select()
    if (state.search.query) runSearch(false)
  })
}

function toggleSearchType() {
  state.search.type = state.search.type === 'search' ? 'replace' : 'search'
  renderSearch()
  elements.searchInput.focus()
}

function moveSearch(action) {
  if (!state.search.query || !state.muya || state.settings.preview_mode === 'edit') return
  const result = state.muya.find(action)
  state.search.result = searchSnapshot(result)
  renderSearch()
  if (state.search.result.count) window.requestAnimationFrame(scrollToSearchHighlight)
}

function replaceSearch(isSingle) {
  if (!state.muya || state.settings.preview_mode === 'edit') return
  if (!validateSearch()) {
    renderSearch()
    return
  }
  const result = state.muya.replace(state.search.replace, {
    ...searchOptions(),
    isSingle
  })
  state.search.result = searchSnapshot(result)
  renderSearch()
  if (state.search.result.count) window.requestAnimationFrame(scrollToSearchHighlight)
}

function syncToolbarSettings() {
  document.querySelectorAll('[data-setting]').forEach((control) => {
    const key = control.dataset.setting
    if (key === 'font_size') {
      control.value = String(state.settings.font_size)
    } else if (key) {
      control.value = state.settings[key] ?? ''
    }
  })
}

function clampZoom(value) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) return 1
  return Math.min(2, Math.max(0.5, Math.round(numeric * 8) / 8))
}

function currentTextDirection() {
  return state.settings.text_direction === 'rtl' ? 'rtl' : 'ltr'
}

function applyTextDirection() {
  const direction = currentTextDirection()
  document.body.dataset.textDirection = direction
  elements.muyaMount?.setAttribute('dir', direction)
  elements.editor?.setAttribute('dir', direction)
  const wrapper = state.codeMirror?.getWrapperElement?.()
  wrapper?.setAttribute('dir', direction)
  state.codeMirror?.setOption('direction', direction)
}

function cursorViewportY() {
  const selection = window.getSelection()
  if (!selection?.rangeCount) return null
  const rect = selection.getRangeAt(0).getBoundingClientRect()
  return Number.isFinite(rect.top) ? rect.top : null
}

function scrollToTypewriterCursor(changes = {}) {
  if (!state.view.typewriter || state.settings.preview_mode === 'edit') return
  const container = elements.muyaMount
  const y = Number.isFinite(changes.cursorCoords?.y)
    ? changes.cursorCoords.y
    : cursorViewportY()
  if (!container || y == null) return

  const containerRect = container.getBoundingClientRect()
  const target =
    container.scrollTop + y - containerRect.top - Math.round(container.clientHeight * 0.5)
  const maxScroll = Math.max(0, container.scrollHeight - container.clientHeight)
  const bounded = Math.min(maxScroll, Math.max(0, target))
  if (Math.abs(container.scrollTop - bounded) > 2) {
    container.scrollTo({ top: bounded, behavior: 'smooth' })
  }
}

function applyViewState() {
  const isPreview = state.settings.preview_mode !== 'edit'
  const typewriter = isPreview && state.view.typewriter
  const focus = isPreview && state.view.focus
  document.body.dataset.typewriter = typewriter ? 'on' : 'off'
  document.body.dataset.focus = focus ? 'on' : 'off'
  document.querySelectorAll('[data-view-action]').forEach((button) => {
    const enabled = state.view[button.dataset.viewAction]
    button.classList.toggle('is-active', Boolean(enabled && isPreview))
  })
  state.muya?.setFocusMode(focus)
  syncNativeMenuState()
  if (elements.zoomValue) {
    const percentage = state.settings.zoom * 100
    elements.zoomValue.textContent = `${Number.isInteger(percentage) ? percentage : percentage.toFixed(1)}%`
  }
}

function toggleViewMode(mode) {
  if (!['typewriter', 'focus'].includes(mode)) return
  if (state.settings.preview_mode === 'edit') {
    setNotice('打字机和专注模式需要预览或分栏模式。')
    return
  }
  state.view[mode] = !state.view[mode]
  applyViewState()
  if (mode === 'typewriter' && state.view.typewriter) {
    window.requestAnimationFrame(() => {
      state.muya?.focus()
      scrollToTypewriterCursor()
    })
  }
}

function setZoom(value) {
  state.settings.zoom = clampZoom(value)
  applySettings()
  void persistSettings()
}

function toggleSidebar() {
  state.settings.sidebar_visible = !state.settings.sidebar_visible
  applySettings()
  void persistSettings()
}

function showToc() {
  if (state.settings.sidebar_visible && state.sidebarTab === 'toc') {
    state.settings.sidebar_visible = false
  } else {
    state.sidebarTab = 'toc'
    state.settings.sidebar_visible = true
  }
  applySettings()
  renderSidebar()
  void persistSettings()
}

function toggleTabbar() {
  state.settings.tab_bar_visible = !state.settings.tab_bar_visible
  applySettings()
  void persistSettings()
}

function isDarkTheme(theme = state.settings.theme) {
  return DARK_THEME_IDS.has(theme)
}

function validTheme(value, fallback) {
  return THEME_IDS.has(value) ? value : fallback
}

function systemPrefersDarkTheme() {
  return Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches)
}

function systemTheme() {
  const fallback = systemPrefersDarkTheme() ? 'dark' : 'light'
  const preferred = systemPrefersDarkTheme()
    ? state.settings.dark_mode_theme
    : state.settings.light_mode_theme
  return validTheme(preferred, fallback)
}

function resolvedTheme() {
  return state.settings.follow_system_theme
    ? systemTheme()
    : validTheme(state.settings.theme, 'dark')
}

function applyCustomCss() {
  const css = typeof state.settings.custom_css === 'string' ? state.settings.custom_css : ''
  const styleId = 'marktext-lite-custom-css'
  let style = document.getElementById(styleId)
  if (!css.trim()) {
    style?.remove()
    return
  }
  if (!style) {
    style = document.createElement('style')
    style.id = styleId
    document.head.append(style)
  }
  style.textContent = css
}

function populateThemeModeOptions() {
  const source = elements.settingsTheme
  if (!source) return
  for (const target of [elements.settingsLightModeTheme, elements.settingsDarkModeTheme]) {
    if (!target || target.options.length) continue
    target.replaceChildren(
      ...Array.from(source.options).map((option) => option.cloneNode(true))
    )
  }
}

function syncThemePreferenceControls() {
  populateThemeModeOptions()
  const follow = Boolean(state.settings.follow_system_theme)
  if (elements.settingsTheme) {
    elements.settingsTheme.value = state.settings.theme
    elements.settingsTheme.disabled = follow
  }
  if (elements.settingsFollowSystemTheme) {
    elements.settingsFollowSystemTheme.checked = follow
  }
  if (elements.settingsLightModeTheme) {
    elements.settingsLightModeTheme.value = state.settings.light_mode_theme
    elements.settingsLightModeTheme.disabled = !follow
  }
  if (elements.settingsDarkModeTheme) {
    elements.settingsDarkModeTheme.value = state.settings.dark_mode_theme
    elements.settingsDarkModeTheme.disabled = !follow
  }
  if (elements.settingsCustomCss && elements.settingsCustomCss.value !== state.settings.custom_css) {
    elements.settingsCustomCss.value = state.settings.custom_css
  }
}

function setTheme(theme) {
  if (state.settings.follow_system_theme || !THEME_IDS.has(theme)) return
  state.settings.theme = theme
  applySettings()
  applyMuyaSettings()
  void persistSettings()
}

function setFollowSystemTheme(enabled) {
  state.settings.follow_system_theme = Boolean(enabled)
  applySettings()
  applyMuyaSettings()
  void persistSettings()
}

function setModeTheme(key, value) {
  if (!['light_mode_theme', 'dark_mode_theme'].includes(key)) return
  state.settings[key] = validTheme(value, key === 'dark_mode_theme' ? 'dark' : 'light')
  applySettings()
  applyMuyaSettings()
  void persistSettings()
}

function setCustomCss(value) {
  state.settings.custom_css = typeof value === 'string' ? value : ''
  applySettings()
  void persistSettings()
}

function registerSystemThemeListener() {
  if (state.themeMediaQuery || !window.matchMedia) return
  const query = window.matchMedia('(prefers-color-scheme: dark)')
  const onChange = () => {
    if (!state.settings.follow_system_theme) return
    const nextTheme = systemTheme()
    if (state.settings.theme === nextTheme) return
    state.settings.theme = nextTheme
    applySettings()
    applyMuyaSettings()
    void persistSettings()
  }
  state.themeMediaQuery = query
  if (query.addEventListener) query.addEventListener('change', onChange)
  else query.addListener(onChange)
}

function setTextDirection(direction) {
  state.settings.text_direction = direction === 'rtl' ? 'rtl' : 'ltr'
  if (elements.settingsTextDirection) {
    elements.settingsTextDirection.value = state.settings.text_direction
  }
  applySettings()
  applyMuyaSettings()
  renderSource()
  syncNativeMenuState()
  void persistSettings()
}

function openExternalUrl(url) {
  if (!/^https?:\/\//i.test(url)) return
  const opened = window.open(url, '_blank', 'noopener,noreferrer')
  if (!opened) setNotice('无法打开外部链接')
}

function openAboutDialog() {
  if (elements.aboutDialog && !elements.aboutDialog.open) elements.aboutDialog.showModal()
}

const NATIVE_CONTAINER_FUNCTION_TYPE = Object.freeze({
  'code-block': 'fencecode',
  frontmatter: 'frontmatter',
  table: 'table',
  'html-block': 'html',
  'math-block': 'multiplemath',
  diagram: 'diagram'
})

function buildNativeSelectionState(changes = {}) {
  const affiliation = {}
  for (const entry of Array.isArray(changes.affiliation) ? changes.affiliation : []) {
    if (!entry || typeof entry !== 'object') continue
    if (entry.type === 'ul') {
      affiliation[entry.listType === 'task' ? 'task' : 'ul'] = true
    } else if (entry.type === 'ol') {
      affiliation.ol = true
    } else if (entry.type === 'pre' || entry.type === 'figure') {
      affiliation[NATIVE_CONTAINER_FUNCTION_TYPE[entry.blockName] || entry.type] = true
    } else if (typeof entry.type === 'string') {
      affiliation[entry.type] = true
    }
  }

  const anchorInfo = changes.anchorBlockInfo || {}
  const focusInfo = changes.focusBlockInfo || {}
  const endpointInfos = [anchorInfo, focusInfo]
  const isCodeContent = endpointInfos.some((info) => info.functionType === 'codeContent')
  const isTableCell = endpointInfos.every((info) => info.functionType === 'cellContent')
  const isTable = Boolean(affiliation.table || isTableCell)
  const isCodeFences = Boolean(
    isCodeContent || isTableCell || affiliation.fencecode || affiliation.multiplemath || affiliation.html || affiliation.frontmatter || affiliation.diagram
  )
  const anchorPath = Array.isArray(changes.anchorPath) ? changes.anchorPath.join('/') : ''
  const focusPath = Array.isArray(changes.focusPath) ? changes.focusPath.join('/') : anchorPath
  const isMultiline = changes.isSelectionInSameBlock === false || Boolean(anchorPath && focusPath && anchorPath !== focusPath)
  const formats = []
  for (const format of Array.isArray(changes.formats) ? changes.formats : []) {
    if (!format || typeof format !== 'object') continue
    const key = format.type === 'html_tag' ? format.tag : format.type
    if (typeof key === 'string' && key) formats.push(key)
  }

  return {
    is_disabled: changes.kind === 'image' || changes.kind === 'table' || isTable,
    is_multiline: isMultiline,
    is_loose_list_item: Boolean(
      Array.isArray(changes.affiliation) &&
        [...changes.affiliation].reverse().find((entry) => entry?.type === 'ul' || entry?.type === 'ol')?.isLooseListItem
    ),
    is_table: isTable,
    is_code_fences: isCodeFences,
    is_code_content: isCodeContent,
    has_front_matter: state.muya?.editor?.scrollPage?.firstChild?.blockName === 'frontmatter',
    affiliation,
    formats: [...new Set(formats)]
  }
}

function syncNativeMenuState() {
  if (!tauri?.core?.invoke) return
  void invoke('update_native_menu_state', {
    state: {
      mode: state.settings.preview_mode,
      typewriter: state.view.typewriter,
      focus: state.view.focus,
      sidebar_visible: state.settings.sidebar_visible,
      tab_bar_visible: state.settings.tab_bar_visible,
      auto_save: state.settings.auto_save,
      theme: state.settings.theme,
      follow_system_theme: state.settings.follow_system_theme,
      text_direction: currentTextDirection(),
      line_ending: activeTab()?.line_ending || 'lf',
      recent_documents: state.settings.recent_documents || [],
      recent_folders: state.settings.recent_folders || [],
      selection: state.selection
    }
  }).catch(() => {})
}

function applyEditorLineWidth() {
  const value = typeof state.settings.editor_line_width === 'string'
    ? state.settings.editor_line_width
    : ''
  const width = /^[0-9]+(?:ch|px|%)$/.test(value)
    ? `calc(100px + ${value})`
    : '980px'
  document.documentElement.style.setProperty('--editor-area-width', width)
  document.documentElement.style.setProperty('--editorAreaWidth', width)
}

function applySettings() {
  state.settings.theme = resolvedTheme()
  document.body.dataset.theme = state.settings.theme
  document.body.dataset.themeMode = isDarkTheme() ? 'dark' : 'light'
  document.body.dataset.followSystemTheme = state.settings.follow_system_theme ? 'on' : 'off'
  applyCustomCss()
  syncThemePreferenceControls()
  document.body.dataset.mode = state.settings.preview_mode
  document.body.dataset.wrap = state.settings.word_wrap ? 'on' : 'off'
  document.body.dataset.hideScrollbar = state.settings.hide_scrollbar ? 'on' : 'off'
  document.body.dataset.tocWrap = state.settings.word_wrap_in_toc ? 'on' : 'off'
  document.body.dataset.sidebar = state.settings.sidebar_visible ? 'visible' : 'hidden'
  document.body.dataset.tabbar = state.settings.tab_bar_visible ? 'visible' : 'hidden'
  applyTextDirection()
  document.documentElement.style.setProperty('--editor-font-size', `${state.settings.font_size}px`)
  document.documentElement.style.setProperty('--editor-font-family', muyaEditorFont())
  document.documentElement.style.setProperty('--editor-line-height', String(state.settings.line_height))
  document.documentElement.style.setProperty('--code-font-size', `${state.settings.code_font_size}px`)
  document.documentElement.style.setProperty('--code-font-family', muyaCodeFont())
  document.documentElement.style.setProperty('--editor-tab-size', String(state.settings.tab_size))
  document.documentElement.style.setProperty('--app-zoom', String(clampZoom(state.settings.zoom)))
  applyEditorLineWidth()
  document.querySelectorAll('button[data-mode]').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.mode === state.settings.preview_mode)
  })
  applyViewState()
  syncToolbarSettings()
  refreshCodeMirror()
}

async function persistSettings() {
  try {
    await invoke('save_settings', { settings: state.settings })
  } catch (error) {
    setNotice(`设置保存失败: ${error.message || error}`)
  }
}

function sessionSnapshot() {
  return {
    tabs: state.tabs.map((tab) => ({
      path: tab.path,
      content: tab.dirty || !tab.path ? tab.content : null,
      encoding: tab.encoding,
      bom: tab.bom,
      line_ending: tab.line_ending,
      adjust_line_ending_on_save: tab.adjust_line_ending_on_save,
      trim_trailing_newline: tab.trim_trailing_newline,
      dirty: Boolean(tab.dirty)
    })),
    active_index: Math.max(0, state.tabs.findIndex((tab) => tab.id === state.activeId)),
    folder: state.folder
  }
}

function scheduleSessionSave() {
  if (!state.sessionReady) return
  window.clearTimeout(state.sessionSaveTimer)
  state.sessionSaveTimer = window.setTimeout(() => void saveSessionNow(), 350)
}

async function saveSessionNow() {
  if (!state.sessionReady) return
  window.clearTimeout(state.sessionSaveTimer)
  state.sessionSaveTimer = null
  commitCurrentSurface()
  try {
    await invoke('save_session', { session: sessionSnapshot() })
  } catch (error) {
    setNotice(`会话保存失败: ${error.message || error}`)
  }
}

async function restoreSession() {
  let session
  try {
    session = await invoke('load_session')
  } catch (error) {
    setNotice(`读取会话失败: ${error.message || error}`)
    return false
  }

  const entries = Array.isArray(session?.tabs) ? session.tabs : []
  for (const entry of entries) {
    if (entry?.path) {
      try {
        const document = await invoke('read_document_command', {
          path: entry.path,
          ...documentReadOptions()
        })
        const tab = createDocumentTab(document)
        if (entry.content !== null && entry.content !== undefined) {
          tab.content = entry.content
          tab.dirty = Boolean(entry.dirty)
          tab.encoding = entry.encoding || tab.encoding
          tab.bom = Boolean(entry.bom)
          tab.line_ending = entry.line_ending || tab.line_ending
          if (typeof entry.adjust_line_ending_on_save === 'boolean') {
            tab.adjust_line_ending_on_save = entry.adjust_line_ending_on_save
          }
          tab.trim_trailing_newline = normalizeTrailingNewlineOption(entry.trim_trailing_newline)
        }
        tab.trim_trailing_newline = normalizeTrailingNewlineOption(entry.trim_trailing_newline)
      } catch (error) {
        if (entry.content === null || entry.content === undefined) continue
        const tab = createTab(entry.content, entry.path)
        tab.dirty = Boolean(entry.dirty)
        tab.encoding = entry.encoding || tab.encoding
        tab.bom = Boolean(entry.bom)
        tab.line_ending = entry.line_ending || tab.line_ending
        if (typeof entry.adjust_line_ending_on_save === 'boolean') {
          tab.adjust_line_ending_on_save = entry.adjust_line_ending_on_save
        }
        tab.trim_trailing_newline = normalizeTrailingNewlineOption(entry.trim_trailing_newline)
      }
      continue
    }

    const tab = createTab(entry?.content ?? '')
    tab.dirty = Boolean(entry?.dirty)
    tab.encoding = entry?.encoding || tab.encoding
    tab.bom = Boolean(entry?.bom)
    tab.line_ending = entry?.line_ending || tab.line_ending
    if (typeof entry?.adjust_line_ending_on_save === 'boolean') {
      tab.adjust_line_ending_on_save = entry.adjust_line_ending_on_save
    }
    tab.trim_trailing_newline = normalizeTrailingNewlineOption(entry?.trim_trailing_newline)
  }

  if (!state.tabs.length) return false
  const activeIndex = Math.min(
    Math.max(0, Number(session?.active_index) || 0),
    state.tabs.length - 1
  )
  state.activeId = state.tabs[activeIndex].id
  if (session?.folder) {
    await openFolderPath(session.folder, { remember: false, quiet: true, newWindow: false })
  }
  return true
}

function clearAutoSaveTimer(tab) {
  if (!tab) return
  const timer = state.autoSaveTimers.get(tab.id)
  if (timer) window.clearTimeout(timer)
  state.autoSaveTimers.delete(tab.id)
}

function scheduleAutoSave(tab = activeTab()) {
  clearAutoSaveTimer(tab)
  if (!state.settings.auto_save || !tab?.path || !tab.dirty || tab.external_change) return

  const delay = Math.max(1000, Number(state.settings.auto_save_delay) || 5000)
  const timer = window.setTimeout(async () => {
    state.autoSaveTimers.delete(tab.id)
    if (tab.dirty && !tab.external_change) await saveTab(tab, false, { silent: true })
  }, delay)
  state.autoSaveTimers.set(tab.id, timer)
}

function scheduleAllDirtyTabs() {
  state.tabs.forEach((tab) => scheduleAutoSave(tab))
}

function setAutoSave(enabled) {
  state.settings.auto_save = Boolean(enabled)
  if (elements.settingsAutoSave) elements.settingsAutoSave.checked = state.settings.auto_save
  if (!state.settings.auto_save) {
    state.tabs.forEach((tab) => clearAutoSaveTimer(tab))
  } else {
    scheduleAllDirtyTabs()
  }
  syncNativeMenuState()
  void persistSettings()
}

function toggleAutoSave() {
  setAutoSave(!state.settings.auto_save)
}

function sameFingerprint(left, right) {
  return Boolean(left && right && left.size === right.size && left.modified_ms === right.modified_ms)
}

function setDocumentMetadata(tab, document) {
  tab.encoding = document.encoding || 'utf8'
  tab.bom = Boolean(document.bom)
  tab.line_ending = document.line_ending || 'lf'
  tab.adjust_line_ending_on_save = document.adjust_line_ending_on_save !== false
  tab.fingerprint = document.fingerprint || null
  tab.external_change = false
  tab.external_fingerprint = null
}

async function reloadTabFromDisk(tab) {
  if (!tab?.path) return false
  try {
    const document = await invoke('read_document_command', {
      path: tab.path,
      ...documentReadOptions()
    })
    tab.content = document.content
    tab.dirty = false
    tab.history = null
    setDocumentMetadata(tab, document)
    clearAutoSaveTimer(tab)
    if (tab.id === state.activeId) loadTabIntoMuya(tab)
    renderAll()
    setNotice('已重新加载外部修改')
    return true
  } catch (error) {
    setNotice(`重新加载失败: ${error.message || error}`)
    return false
  }
}

async function reloadExternalActive() {
  const tab = activeTab()
  if (!tab?.external_change) {
    setNotice('当前文档没有检测到外部修改')
    return
  }
  if (tab.dirty && !window.confirm('当前文档有未保存内容，重新加载会丢弃这些修改。仍要继续吗？')) return
  await reloadTabFromDisk(tab)
}

function reloadImages() {
  if (!state.muya) return
  state.muya.invalidateImageCache()
  setNotice('已重新加载图片')
}

const documentEncodings = ['utf8', 'utf8-bom', 'utf16le', 'utf16be', 'gb18030', 'shift_jis', 'windows-1252']

function changeDocumentEncoding(encoding) {
  const tab = activeTab()
  if (!tab?.path) {
    setNotice('未命名文档没有文件编码设置')
    return
  }
  if (encoding === 'utf8-bom') {
    tab.encoding = 'utf8'
    tab.bom = true
  } else {
    tab.encoding = encoding
    tab.bom = false
  }
  tab.dirty = true
  renderAll()
  setNotice(`保存编码：${encodingLabel(tab.encoding, tab.bom)}`)
  scheduleAutoSave(tab)
}

function cycleFileEncoding() {
  const tab = activeTab()
  const current = tab?.encoding === 'utf8' && tab.bom ? 'utf8-bom' : tab?.encoding || 'utf8'
  const index = Math.max(0, documentEncodings.indexOf(current))
  changeDocumentEncoding(documentEncodings[(index + 1) % documentEncodings.length])
}

function changeLineEnding(lineEnding) {
  const tab = activeTab()
  if (!tab?.path) {
    setNotice('未命名文档没有换行符设置')
    return
  }
  tab.line_ending = lineEnding === 'crlf' ? 'crlf' : 'lf'
  tab.adjust_line_ending_on_save = tab.line_ending === 'crlf'
  tab.dirty = true
  renderAll()
  setNotice(`保存换行符：${tab.line_ending.toUpperCase()}`)
  scheduleAutoSave(tab)
}

function toggleLineEnding() {
  changeLineEnding(activeTab()?.line_ending === 'crlf' ? 'lf' : 'crlf')
}

function changeTrailingNewline(option) {
  const tab = activeTab()
  if (!tab) return
  tab.trim_trailing_newline = normalizeTrailingNewlineOption(option)
  renderAll()
  scheduleSessionSave()
  const labels = ['删除全部尾部换行', '保留一个尾部换行', '保留全部尾部换行']
  setNotice(`保存时尾部换行：${labels[tab.trim_trailing_newline]}`)
}

async function monitorOpenFiles() {
  if (state.monitorBusy) return
  const tabs = state.tabs.filter((tab) => tab.path && tab.fingerprint)
  if (!tabs.length) return

  state.monitorBusy = true
  try {
    await Promise.all(tabs.map(async (tab) => {
      try {
        const fingerprint = await invoke('get_file_fingerprint', { path: tab.path })
        if (sameFingerprint(tab.fingerprint, fingerprint) || sameFingerprint(tab.external_fingerprint, fingerprint)) return

        tab.external_change = true
        tab.external_fingerprint = fingerprint
        clearAutoSaveTimer(tab)
        if (!tab.dirty) {
          const reload = window.confirm(`${fileName(tab.path)} 已被外部修改，是否重新加载？`)
          if (reload) await reloadTabFromDisk(tab)
        }
      } catch {
        tab.external_change = true
        clearAutoSaveTimer(tab)
      }
    }))
  } finally {
    state.monitorBusy = false
    renderTabs()
    updateStatus()
  }
}

function startFileMonitor() {
  if (state.monitorTimer) window.clearInterval(state.monitorTimer)
  state.monitorTimer = window.setInterval(() => void monitorOpenFiles(), 1000)
}

function closeEditorContextMenu() {
  if (elements.editorContextMenu) elements.editorContextMenu.hidden = true
}

function showEditorContextMenu(event) {
  if (
    state.settings.preview_mode === 'edit' ||
    !elements.editorContextMenu ||
    !event.target.closest('#muya-editor') ||
    event.target.closest('img, table')
  ) {
    return
  }

  event.preventDefault()
  event.stopPropagation()
  closeTabContextMenu()
  closeSidebarContextMenu()

  const selectionText = window.getSelection()?.toString() || ''
  const hasSelection = selectionText.trim().length > 0
  const copyActions = new Set(['cut', 'copy', 'copy-rich', 'copy-html'])
  elements.editorContextMenu.querySelectorAll('[data-editor-context-action]').forEach((button) => {
    button.disabled = copyActions.has(button.dataset.editorContextAction) && !hasSelection
  })

  const menu = elements.editorContextMenu
  menu.hidden = false
  menu.style.left = '0px'
  menu.style.top = '0px'
  const rect = menu.getBoundingClientRect()
  const left = Math.max(8, Math.min(event.clientX, window.innerWidth - rect.width - 8))
  const top = Math.max(8, Math.min(event.clientY, window.innerHeight - rect.height - 8))
  menu.style.left = `${left}px`
  menu.style.top = `${top}px`
}

function runEditorContextAction(action) {
  closeEditorContextMenu()
  runEditorAction(action)
}

function closeTabContextMenu() {
  state.tabContextTabId = null
  if (elements.tabContextMenu) elements.tabContextMenu.hidden = true
}

function showTabContextMenu(event, tab) {
  if (!tab || !elements.tabContextMenu) return
  event.preventDefault()
  event.stopPropagation()
  state.tabContextTabId = tab.id

  const enabled = {
    'close-this': state.tabs.length > 0,
    'close-others': state.tabs.length > 1,
    'close-saved': state.tabs.some((item) => !item.dirty),
    'close-all': state.tabs.length > 0,
    rename: Boolean(tab.path),
    'copy-path': Boolean(tab.path),
    'show-in-folder': Boolean(tab.path)
  }
  elements.tabContextMenu.querySelectorAll('[data-tab-context-action]').forEach((button) => {
    button.disabled = !enabled[button.dataset.tabContextAction]
  })

  const menu = elements.tabContextMenu
  menu.hidden = false
  menu.style.left = '0px'
  menu.style.top = '0px'
  const rect = menu.getBoundingClientRect()
  const left = Math.max(8, Math.min(event.clientX, window.innerWidth - rect.width - 8))
  const top = Math.max(8, Math.min(event.clientY, window.innerHeight - rect.height - 8))
  menu.style.left = `${left}px`
  menu.style.top = `${top}px`
}

function reorderTabs(fromId, toId) {
  if (!fromId || !toId || fromId === toId) return
  const fromIndex = state.tabs.findIndex((tab) => tab.id === fromId)
  const toIndex = state.tabs.findIndex((tab) => tab.id === toId)
  if (fromIndex < 0 || toIndex < 0) return
  const [tab] = state.tabs.splice(fromIndex, 1)
  const insertionIndex = state.tabs.findIndex((item) => item.id === toId)
  state.tabs.splice(insertionIndex < 0 ? toIndex : insertionIndex, 0, tab)
  renderTabs()
  scheduleSessionSave()
}

function removeTabsById(tabIds) {
  const ids = new Set(tabIds)
  const closing = state.tabs.filter((tab) => ids.has(tab.id))
  if (!closing.length) return

  const activeWasRemoved = ids.has(state.activeId)
  const activeIndex = state.tabs.findIndex((tab) => tab.id === state.activeId)
  if (activeWasRemoved) commitCurrentSurface()
  closing.forEach((tab) => clearAutoSaveTimer(tab))
  state.tabs = state.tabs.filter((tab) => !ids.has(tab.id))

  if (!state.tabs.length) {
    state.activeId = null
    const fresh = createTab()
    state.activeId = fresh.id
    loadTabIntoMuya(fresh)
  } else if (activeWasRemoved) {
    const nextIndex = Math.min(Math.max(activeIndex, 0), state.tabs.length - 1)
    state.activeId = state.tabs[nextIndex].id
    loadTabIntoMuya(state.tabs[nextIndex])
  }
  renderAll()
  scheduleSessionSave()
}

async function closeTabsById(tabIds) {
  const ids = new Set(tabIds)
  const closing = state.tabs.filter((tab) => ids.has(tab.id))
  if (!closing.length) return false
  const dirtyCount = closing.filter((tab) => tab.dirty).length
  if (dirtyCount && !window.confirm(`${dirtyCount} 个标签尚未保存，仍然关闭吗？`)) return false
  removeTabsById(closing.map((tab) => tab.id))
  return true
}

async function closeOtherTabs(tabId) {
  const target = state.tabs.find((tab) => tab.id === tabId)
  if (!target) return
  if (target.id !== state.activeId) await activateTab(target.id)
  await closeTabsById(state.tabs.filter((tab) => tab.id !== target.id).map((tab) => tab.id))
}

async function closeSavedTabs() {
  await closeTabsById(state.tabs.filter((tab) => !tab.dirty).map((tab) => tab.id))
}

async function closeAllTabs() {
  await closeTabsById(state.tabs.map((tab) => tab.id))
}

async function saveAllTabs() {
  commitCurrentSurface()
  for (const tab of [...state.tabs]) {
    if (tab.dirty) await saveTab(tab)
  }
}

async function copyTabPath(tab) {
  if (!tab?.path) return
  try {
    await navigator.clipboard.writeText(tab.path)
    setNotice('文件路径已复制')
  } catch (error) {
    setNotice(`复制文件路径失败: ${error.message || error}`)
  }
}

async function showTabInFolder(tab) {
  if (!tab?.path) return
  try {
    const folder = state.folder && isFsPathWithin(tab.path, state.folder)
      ? state.folder
      : parentPath(tab.path)
    await invoke('show_in_folder', { folder, path: tab.path })
  } catch (error) {
    setNotice(`打开资源管理器失败: ${error.message || error}`)
  }
}

async function runTabContextAction(action) {
  const tab = state.tabs.find((item) => item.id === state.tabContextTabId)
  closeTabContextMenu()
  switch (action) {
    case 'close-this':
      if (tab) await closeTabsById([tab.id])
      break
    case 'close-others':
      if (tab) await closeOtherTabs(tab.id)
      break
    case 'close-saved':
      await closeSavedTabs()
      break
    case 'close-all':
      await closeAllTabs()
      break
    case 'rename':
      if (tab) await renameFile(tab)
      break
    case 'copy-path':
      await copyTabPath(tab)
      break
    case 'show-in-folder':
      await showTabInFolder(tab)
      break
  }
}

function renderTabs() {
  elements.tabs.replaceChildren()
  const tab = activeTab()
  if (elements.toolbarTitle) {
    elements.toolbarTitle.textContent = fileName(tab?.path)
    elements.toolbarTitle.title = tab?.path || '未命名文档'
    elements.toolbarTitle.dataset.dirty = String(Boolean(tab?.dirty || tab?.external_change))
  }
  for (const tab of state.tabs) {
    const button = document.createElement('button')
    button.draggable = true
    button.className = `tab${tab.id === state.activeId ? ' is-active' : ''}`
    button.title = tab.path || '未命名文档'

    const name = document.createElement('span')
    name.className = 'tab-name'
    name.textContent = fileName(tab.path)
    button.append(name)

    if (tab.dirty) {
      const dirty = document.createElement('span')
      dirty.className = 'tab-dirty'
      dirty.textContent = '•'
      button.append(dirty)
    }

    if (tab.external_change) {
      const external = document.createElement('span')
      external.className = 'tab-external'
      external.textContent = '!'
      external.title = '文件已在外部修改'
      button.append(external)
    }

    const close = document.createElement('span')
    close.className = 'tab-close'
    close.textContent = '×'
    close.title = '关闭标签页'
    close.addEventListener('click', (event) => {
      event.stopPropagation()
      void closeTab(tab.id)
    })
    button.append(close)

    button.addEventListener('click', () => {
      void activateTab(tab.id)
    })
    button.addEventListener('auxclick', (event) => {
      if (event.button !== 1) return
      event.preventDefault()
      void closeTabsById([tab.id])
    })
    button.addEventListener('contextmenu', (event) => showTabContextMenu(event, tab))
    button.addEventListener('dragstart', (event) => {
      state.tabContextTabId = tab.id
      event.dataTransfer?.setData('text/plain', tab.id)
      if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
    })
    button.addEventListener('dragover', (event) => {
      if (!state.tabContextTabId || state.tabContextTabId === tab.id) return
      event.preventDefault()
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
    })
    button.addEventListener('drop', (event) => {
      if (!state.tabContextTabId || state.tabContextTabId === tab.id) return
      event.preventDefault()
      const fromId = state.tabContextTabId
      state.tabContextTabId = null
      reorderTabs(fromId, tab.id)
    })
    button.addEventListener('dragend', () => {
      state.tabContextTabId = null
    })
    elements.tabs.append(button)
  }

  const add = document.createElement('button')
  add.type = 'button'
  add.className = 'tab-new'
  add.textContent = '+'
  add.title = '新建标签'
  add.addEventListener('click', () => void newTab())
  elements.tabs.append(add)
}

function folderSearchExclusionList() {
  return state.folderSearch.exclusions
    .split(/[,;\n]/)
    .map((pattern) => pattern.trim())
    .filter(Boolean)
}

function truncateFolderSearchText(text, limit, fromEnd = false) {
  if (text.length <= limit) return text
  return fromEnd ? `...${text.slice(-limit)}` : `${text.slice(0, limit)}...`
}

function renderFolderSearch() {
  if (!elements.folderSearchInput) return

  if (elements.folderSearchInput.value !== state.folderSearch.query) {
    elements.folderSearchInput.value = state.folderSearch.query
  }
  if (elements.folderSearchExclusions.value !== state.folderSearch.exclusions) {
    elements.folderSearchExclusions.value = state.folderSearch.exclusions
  }
  document.querySelectorAll('[data-folder-search-option]').forEach((button) => {
    button.classList.toggle(
      'is-active',
      Boolean(state.folderSearch[button.dataset.folderSearchOption])
    )
  })

  const matchCount = state.folderSearch.results.reduce(
    (count, result) => count + result.matches.length,
    0
  )
  if (!state.folder) {
    elements.folderSearchSummary.textContent = '请先打开文件夹'
  } else if (state.folderSearch.running) {
    elements.folderSearchSummary.textContent = '搜索中…'
  } else if (!state.folderSearch.query) {
    elements.folderSearchSummary.textContent = '输入内容开始搜索'
  } else if (matchCount) {
    elements.folderSearchSummary.textContent = `${state.folderSearch.results.length} 个文件 · ${matchCount} 个匹配`
  } else {
    elements.folderSearchSummary.textContent = '未找到匹配项'
  }
  elements.folderSearchError.textContent = state.folderSearch.error
  elements.folderSearchResults.replaceChildren()

  for (const result of state.folderSearch.results) {
    const item = document.createElement('section')
    item.className = 'folder-search-result'

    const fileButton = document.createElement('button')
    fileButton.type = 'button'
    fileButton.className = 'folder-search-file'
    fileButton.title = result.path
    fileButton.textContent = `${result.name} · ${result.matches.length}`
    fileButton.addEventListener('click', () => {
      const first = result.matches[0]
      void openFolderSearchMatch(result.path, first?.line, first?.column)
    })
    item.append(fileButton)

    const matches = document.createElement('div')
    matches.className = 'folder-search-matches'
    for (const match of result.matches) {
      const matchButton = document.createElement('button')
      matchButton.type = 'button'
      matchButton.className = 'folder-search-match'
      matchButton.title = match.line_text
      const line = document.createElement('span')
      line.className = 'folder-search-line'
      line.textContent = String(match.line)
      const before = document.createElement('span')
      before.textContent = truncateFolderSearchText(match.before, 24, true)
      const highlighted = document.createElement('span')
      highlighted.className = 'folder-search-highlight'
      highlighted.textContent = match.matched
      const after = document.createElement('span')
      after.textContent = truncateFolderSearchText(match.after, 36)
      matchButton.append(line, before, highlighted, after)
      matchButton.addEventListener('click', () => {
        void openFolderSearchMatch(result.path, match.line, match.column)
      })
      matches.append(matchButton)
    }
    item.append(matches)
    elements.folderSearchResults.append(item)
  }
}

function scheduleFolderSearch(immediate = false) {
  window.clearTimeout(state.folderSearch.timer)
  if (immediate) {
    void runFolderSearch()
    return
  }
  state.folderSearch.timer = window.setTimeout(() => void runFolderSearch(), 180)
}

async function runFolderSearch() {
  const requestId = ++state.folderSearch.requestId
  const query = state.folderSearch.query
  if (!state.folder || !query) {
    state.folderSearch.running = false
    state.folderSearch.results = []
    state.folderSearch.error = ''
    renderFolderSearch()
    return
  }

  state.folderSearch.running = true
  state.folderSearch.error = ''
  renderFolderSearch()
  try {
    const results = await invoke('search_markdown_files', {
      folder: state.folder,
      query,
      isCaseSensitive: state.folderSearch.isCaseSensitive,
      isWholeWord: state.folderSearch.isWholeWord,
      isRegexp: state.folderSearch.isRegexp,
      exclusions: folderSearchExclusionList(),
      maxFileSize: state.settings.search_max_file_size,
      includeHidden: state.settings.search_include_hidden,
      noIgnore: state.settings.search_no_ignore,
      followSymlinks: state.settings.search_follow_symlinks
    })
    if (requestId !== state.folderSearch.requestId) return
    state.folderSearch.results = Array.isArray(results) ? results : []
  } catch (error) {
    if (requestId !== state.folderSearch.requestId) return
    state.folderSearch.results = []
    state.folderSearch.error = error.message || String(error)
  } finally {
    if (requestId === state.folderSearch.requestId) {
      state.folderSearch.running = false
      renderFolderSearch()
    }
  }
}

function persistFolderSearchSettings() {
  state.settings.search_exclusions = state.folderSearch.exclusions
  window.clearTimeout(state.folderSearch.settingsTimer)
  state.folderSearch.settingsTimer = window.setTimeout(() => {
    void persistSettings()
  }, 250)
}

async function openFolderSearchMatch(path, line, column) {
  await openPath(path)
  if (state.settings.preview_mode === 'edit' && state.codeMirror && Number.isFinite(line)) {
    const cursorLine = Math.max(0, Number(line) - 1)
    const cursorColumn = Math.max(0, Number(column || 1) - 1)
    state.codeMirror.focus()
    state.codeMirror.setCursor(cursorLine, cursorColumn)
    state.codeMirror.scrollIntoView({ line: cursorLine, ch: cursorColumn }, 48)
  }
  setNotice(`已打开 ${fileName(path)}${line ? ` · 第 ${line} 行` : ''}`)
}

function clearFolderSearch() {
  state.folderSearch.query = ''
  state.folderSearch.results = []
  state.folderSearch.error = ''
  state.folderSearch.requestId += 1
  renderFolderSearch()
  elements.folderSearchInput?.focus()
}

function openFolderSearch() {
  state.sidebarTab = 'search'
  state.settings.sidebar_visible = true
  applySettings()
  renderSidebar()
  window.requestAnimationFrame(() => elements.folderSearchInput?.focus())
}

function toggleFolder(path) {
  if (state.expandedFolders.has(path)) {
    state.expandedFolders.delete(path)
  } else {
    state.expandedFolders.add(path)
  }
  renderSidebar()
}

function selectTreeEntry(path, kind) {
  state.treeSelection = { path, kind }
}

function treeSelectionDirectory(selection = state.treeSelection) {
  if (!selection?.path) return ''
  return selection.kind === 'folder' ? selection.path : parentPath(selection.path)
}

function closeSidebarContextMenu() {
  if (!elements.sidebarContextMenu) return
  elements.sidebarContextMenu.hidden = true
}

function showSidebarContextMenu(event, path, kind) {
  if (!state.folder || !path || !elements.sidebarContextMenu) return
  event.preventDefault()
  event.stopPropagation()
  selectTreeEntry(path, kind)
  closeSidebarContextMenu()
  renderSidebar()

  const menu = elements.sidebarContextMenu
  const isRoot = sameFsPath(path, state.projectTree?.path)
  const destination = treeSelectionDirectory()
  const canCreate = Boolean(destination && isFsPathWithin(destination, state.folder))
  const canMutate = !isRoot && Boolean(path)
  const canPaste = canCreate && Boolean(state.clipboard)
  const enabled = {
    'new-file': canCreate,
    'new-directory': canCreate,
    copy: canMutate,
    cut: canMutate,
    paste: canPaste,
    rename: canMutate,
    'open-new-window': canMutate && kind === 'file',
    trash: canMutate,
    'show-in-folder': Boolean(path)
  }
  menu.querySelectorAll('[data-context-action]').forEach((button) => {
    button.disabled = !enabled[button.dataset.contextAction]
  })

  menu.hidden = false
  menu.style.left = '0px'
  menu.style.top = '0px'
  const rect = menu.getBoundingClientRect()
  const left = Math.max(8, Math.min(event.clientX, window.innerWidth - rect.width - 8))
  const top = Math.max(8, Math.min(event.clientY, window.innerHeight - rect.height - 8))
  menu.style.left = `${left}px`
  menu.style.top = `${top}px`
}

function updateOpenTabPaths(source, destination) {
  for (const tab of state.tabs) {
    if (!tab.path || !isFsPathWithin(tab.path, source)) continue
    tab.path = replaceFsPathPrefix(tab.path, source, destination)
    tab.external_change = false
    tab.external_fingerprint = null
  }
}

function updateExpandedFolderPaths(source, destination) {
  state.expandedFolders = new Set(
    [...state.expandedFolders].map((path) => replaceFsPathPrefix(path, source, destination))
  )
}

async function createProjectFileFromMenu() {
  const destination = treeSelectionDirectory()
  if (!state.folder || !destination) return
  let name = window.prompt('新建文件', '未命名.md')
  if (name === null) return
  name = name.trim()
  if (!name) return
  if (!hasMarkdownExtension(name)) name += '.md'
  try {
    const path = await invoke('create_project_file', {
      projectRoot: state.folder,
      folder: destination,
      name
    })
    await refreshProjectTree()
    await openPath(path)
    setNotice(`已创建 ${fileName(path)}`)
  } catch (error) {
    setNotice(`新建文件失败: ${error.message || error}`)
  }
}

async function createProjectDirectoryFromMenu() {
  const destination = treeSelectionDirectory()
  if (!state.folder || !destination) return
  const name = window.prompt('新建目录', '新目录')?.trim()
  if (!name) return
  try {
    const path = await invoke('create_project_directory', {
      projectRoot: state.folder,
      folder: destination,
      name
    })
    await refreshProjectTree()
    setNotice(`已创建目录 ${fileName(path)}`)
  } catch (error) {
    setNotice(`新建目录失败: ${error.message || error}`)
  }
}

function copyTreeEntry(mode) {
  const selection = state.treeSelection
  if (!selection?.path || sameFsPath(selection.path, state.projectTree?.path)) return
  state.clipboard = { path: selection.path, kind: selection.kind, mode }
  setNotice(`${mode === 'copy' ? '已复制' : '已剪切'} ${fileName(selection.path)}`)
}

async function pasteTreeEntry() {
  const selection = state.treeSelection
  const clipboard = state.clipboard
  const destination = treeSelectionDirectory(selection)
  if (!state.folder || !clipboard || !destination) return
  try {
    const path = await invoke('paste_project_entry', {
      folder: state.folder,
      source: clipboard.path,
      destinationFolder: destination,
      mode: clipboard.mode
    })
    if (clipboard.mode === 'cut') {
      updateOpenTabPaths(clipboard.path, path)
      updateExpandedFolderPaths(clipboard.path, path)
    }
    state.clipboard = null
    state.treeSelection = { path, kind: clipboard.kind }
    await refreshProjectTree()
    renderAll()
    setNotice(`${clipboard.mode === 'copy' ? '已复制到' : '已移动到'} ${fileName(path)}`)
  } catch (error) {
    setNotice(`粘贴失败: ${error.message || error}`)
  }
}

async function renameTreeEntry() {
  const selection = state.treeSelection
  if (!state.folder || !selection?.path || sameFsPath(selection.path, state.projectTree?.path)) return
  const name = window.prompt('重命名', fileName(selection.path))?.trim()
  if (!name || name === fileName(selection.path)) return
  try {
    const path = await invoke('rename_project_entry', {
      folder: state.folder,
      path: selection.path,
      name
    })
    updateOpenTabPaths(selection.path, path)
    updateExpandedFolderPaths(selection.path, path)
    state.treeSelection = { path, kind: selection.kind }
    await refreshProjectTree()
    renderAll()
    setNotice(`已重命名为 ${fileName(path)}`)
  } catch (error) {
    setNotice(`重命名失败: ${error.message || error}`)
  }
}

async function trashTreeEntry() {
  const selection = state.treeSelection
  if (!state.folder || !selection?.path || sameFsPath(selection.path, state.projectTree?.path)) return
  const affectedTabs = state.tabs.filter((tab) => tab.path && isFsPathWithin(tab.path, selection.path))
  const hasDirtyTabs = affectedTabs.some((tab) => tab.dirty)
  const warning = hasDirtyTabs ? '\n其中包含未保存的文档。' : ''
  if (!window.confirm(`确定要将“${fileName(selection.path)}”及其内容移入回收站吗？${warning}`)) {
    return
  }

  try {
    await invoke('trash_project_entry', { folder: state.folder, path: selection.path })
    for (const tab of affectedTabs) clearAutoSaveTimer(tab)
    const activeWasRemoved = affectedTabs.some((tab) => tab.id === state.activeId)
    state.tabs = state.tabs.filter((tab) => !affectedTabs.includes(tab))
    state.treeSelection = null
    if (activeWasRemoved) {
      state.activeId = state.tabs[0]?.id || null
      if (!state.activeId) {
        const tab = createTab()
        state.activeId = tab.id
      }
      loadTabIntoMuya(activeTab())
    }
    await refreshProjectTree()
    renderAll()
    setNotice(`已移入回收站：${fileName(selection.path)}`)
  } catch (error) {
    setNotice(`移入回收站失败: ${error.message || error}`)
  }
}

async function showTreeEntryInFolder() {
  const selection = state.treeSelection
  if (!state.folder || !selection?.path) return
  try {
    await invoke('show_in_folder', { folder: state.folder, path: selection.path })
  } catch (error) {
    setNotice(`打开资源管理器失败: ${error.message || error}`)
  }
}

async function openSelectedEntryInNewWindow() {
  const selection = state.treeSelection
  if (!selection?.path || selection.kind !== 'file') return
  await openNewWindow(selection.path)
}

async function runSidebarContextAction(action) {
  closeSidebarContextMenu()
  switch (action) {
    case 'new-file':
      await createProjectFileFromMenu()
      break
    case 'new-directory':
      await createProjectDirectoryFromMenu()
      break
    case 'copy':
      copyTreeEntry('copy')
      break
    case 'cut':
      copyTreeEntry('cut')
      break
    case 'paste':
      await pasteTreeEntry()
      break
    case 'rename':
      await renameTreeEntry()
      break
    case 'open-new-window':
      await openSelectedEntryInNewWindow()
      break
    case 'trash':
      await trashTreeEntry()
      break
    case 'show-in-folder':
      await showTreeEntryInFolder()
      break
  }
}

function renderProjectFolder(folder, depth) {
  const wrapper = document.createElement('div')
  wrapper.className = 'tree-folder-node'

  const button = document.createElement('button')
  const expanded = state.expandedFolders.has(folder.path)
  button.className = `tree-folder${sameFsPath(state.treeSelection?.path, folder.path) ? ' is-selected' : ''}`
  button.type = 'button'
  button.style.paddingLeft = `${8 + depth * 16}px`
  button.setAttribute('aria-expanded', String(expanded))
  button.title = folder.path

  const chevron = document.createElement('span')
  chevron.className = 'tree-chevron'
  chevron.setAttribute('aria-hidden', 'true')
  const label = document.createElement('span')
  label.className = 'tree-folder-label'
  label.textContent = folder.name
  button.append(chevron, label)
  button.addEventListener('click', () => {
    selectTreeEntry(folder.path, 'folder')
    toggleFolder(folder.path)
  })
  button.addEventListener('contextmenu', (event) => showSidebarContextMenu(event, folder.path, 'folder'))
  wrapper.append(button)

  const children = document.createElement('div')
  children.className = 'tree-children'
  children.hidden = !expanded
  for (const childFolder of folder.folders ?? []) {
    children.append(renderProjectFolder(childFolder, depth + 1))
  }
  for (const file of folder.files ?? []) {
    children.append(renderProjectFile(file, depth + 1))
  }
  wrapper.append(children)
  return wrapper
}

function renderProjectFile(file, depth) {
  const button = document.createElement('button')
  const isActive = state.tabs.some(
    (tab) => tab.id === state.activeId && sameFsPath(tab.path, file.path)
  )
  const isSelected = sameFsPath(state.treeSelection?.path, file.path)
  button.className = `file-item${isActive ? ' is-active' : ''}${isSelected ? ' is-selected' : ''}`
  button.type = 'button'
  button.style.paddingLeft = `${28 + depth * 16}px`
  button.textContent = file.name
  button.title = file.path
  button.addEventListener('click', () => {
    selectTreeEntry(file.path, 'file')
    void openPath(file.path)
  })
  button.addEventListener('contextmenu', (event) => showSidebarContextMenu(event, file.path, 'file'))
  return button
}

function openedFilesSectionExpanded() {
  return localStorage.getItem('marktext-lite-opened-files-expanded') !== 'false'
}

function toggleOpenedFilesSection() {
  localStorage.setItem(
    'marktext-lite-opened-files-expanded',
    String(!openedFilesSectionExpanded())
  )
  renderSidebar()
}

function renderOpenedFiles() {
  if (!elements.openedFilesSection) return
  const enabled = state.settings.opened_files_in_sidebar !== false
  elements.openedFilesSection.hidden = !enabled
  if (!enabled) return

  const expanded = openedFilesSectionExpanded()
  elements.openedFilesToggle?.setAttribute('aria-expanded', String(expanded))
  elements.openedFilesList.hidden = !expanded
  elements.openedFilesList.replaceChildren()

  for (const tab of state.tabs) {
    const row = document.createElement('div')
    row.className = 'opened-file'
    row.title = tab.path || '未命名文档'

    const open = document.createElement('button')
    open.type = 'button'
    open.className = `opened-file-main${tab.id === state.activeId ? ' is-active' : ''}${tab.dirty ? ' is-dirty' : ''}`
    open.textContent = fileName(tab.path)
    open.title = tab.path || '未命名文档'
    open.addEventListener('click', () => void activateTab(tab.id))

    const close = document.createElement('button')
    close.type = 'button'
    close.className = 'opened-file-close'
    close.textContent = '×'
    close.title = '关闭文件'
    close.setAttribute('aria-label', `关闭 ${fileName(tab.path)}`)
    close.addEventListener('click', () => void closeTab(tab.id))

    row.append(open, close)
    elements.openedFilesList.append(row)
  }
}

function renderSidebar() {
  elements.sidebarTabs.forEach((button) => {
    button.classList.toggle('is-active', button.dataset.sidebarTab === state.sidebarTab)
  })
  elements.sidebarFiles.hidden = state.sidebarTab !== 'files'
  elements.sidebarSearch.hidden = state.sidebarTab !== 'search'
  elements.sidebarToc.hidden = state.sidebarTab !== 'toc'
  renderOpenedFiles()
  const tree = state.projectTree
  const rootExpanded = tree ? state.expandedFolders.has(tree.path) : false
  elements.folderNameLabel.textContent = tree ? tree.name : '未打开文件夹'
  elements.folderName.title = tree?.path || ''
  elements.folderName.disabled = !tree
  elements.folderName.setAttribute('aria-expanded', String(rootExpanded))
  elements.folderName.classList.toggle('is-collapsed', Boolean(tree && !rootExpanded))
  elements.folderName.classList.toggle(
    'is-selected',
    Boolean(tree && sameFsPath(state.treeSelection?.path, tree.path))
  )
  elements.folderName.onclick = tree
    ? () => {
        selectTreeEntry(tree.path, 'folder')
        toggleFolder(tree.path)
      }
    : null
  elements.fileList.replaceChildren()
  if (tree && rootExpanded) {
    for (const folder of tree.folders ?? []) {
      elements.fileList.append(renderProjectFolder(folder, 0))
    }
    for (const file of tree.files ?? []) {
      elements.fileList.append(renderProjectFile(file, 0))
    }
  }
  renderFolderSearch()
  renderToc()
}

function renderToc() {
  elements.tocList.replaceChildren()
  if (!state.toc.length) {
    const empty = document.createElement('div')
    empty.className = 'toc-empty'
    empty.textContent = '当前文档没有标题'
    elements.tocList.append(empty)
    return
  }

  for (const item of state.toc) {
    const button = document.createElement('button')
    const level = Math.min(6, Math.max(1, Number(item.lvl) || 1))
    button.className = 'toc-item'
    button.style.paddingLeft = `${8 + (level - 1) * 14}px`
    button.textContent = item.content || '(无标题)'
    button.title = item.content || '(无标题)'
    button.addEventListener('click', () => scrollToToc(item))
    elements.tocList.append(button)
  }
}

function updateToc() {
  state.toc = state.muya?.getTOC() ?? []
  renderToc()
}

function sourceMarkdown() {
  return state.codeMirror?.getValue() ?? elements.editor.value
}

function setSourceMarkdown(markdown) {
  if (state.codeMirror && state.codeMirror.getValue() !== markdown) {
    state.sourceSyncing = true
    try {
      state.codeMirror.setValue(markdown)
    } finally {
      state.sourceSyncing = false
    }
  }
  elements.editor.value = markdown
}

function codeMirrorTheme() {
  if (state.settings.theme === 'one-dark') return 'railscasts'
  if (state.settings.theme === 'dark') return 'monokai'
  if (isDarkTheme()) return 'railscasts'
  return 'default'
}

function refreshCodeMirror() {
  if (!state.codeMirror) return
  state.codeMirror.setOption('lineWrapping', state.settings.word_wrap)
  state.codeMirror.setOption('theme', codeMirrorTheme())
  state.codeMirror.setOption('direction', currentTextDirection())
  state.codeMirror.setOption('tabSize', Number(state.settings.tab_size) || 4)
  state.codeMirror.setOption('indentUnit', Number(state.settings.tab_size) || 4)
  state.codeMirror.setOption('autoCloseBrackets', Boolean(state.settings.auto_pair_bracket))
  state.codeMirror.getWrapperElement().setAttribute('dir', currentTextDirection())
  state.codeMirror.refresh()
}

function handleCodeMirrorChange() {
  if (state.loading || state.initializing || state.sourceSyncing) return
  const tab = activeTab()
  if (!tab || !state.codeMirror) return

  const markdown = state.codeMirror.getValue()
  if (markdown !== tab.content) {
    tab.content = markdown
    tab.dirty = true
  }
  elements.editor.value = markdown
  state.sourceChanged = true
  renderTabs()
  updateStatus()
  scheduleSourceSync()
  scheduleAutoSave(tab)
  scheduleSessionSave()
}

function mountCodeMirror(markdown) {
  elements.editor.value = markdown
  state.codeMirror = CodeMirror.fromTextArea(elements.editor, {
    mode: { name: 'gfm', gitHubSpice: true },
    theme: codeMirrorTheme(),
    direction: currentTextDirection(),
    lineNumbers: true,
    lineWrapping: state.settings.word_wrap,
    styleActiveLine: true,
    autoCloseBrackets: Boolean(state.settings.auto_pair_bracket),
    matchBrackets: true,
    tabSize: Number(state.settings.tab_size) || 4,
    indentUnit: Number(state.settings.tab_size) || 4,
    indentWithTabs: false,
    viewportMargin: 50
  })
  state.codeMirror.on('change', handleCodeMirrorChange)
  state.codeMirror.setSize('100%', '100%')
  state.codeMirror.refresh()
}

function findMarkdownHeadingLine(markdown, headingIndex) {
  if (headingIndex < 0) return -1

  const lines = markdown.split('\n')
  let fence = null
  let count = 0

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    const fenceMatch = line.match(/^ {0,3}(`{3,}|~{3,})/)
    if (fenceMatch) {
      const marker = fenceMatch[1][0]
      if (fence === null) fence = marker
      else if (marker === fence) fence = null
      continue
    }
    if (fence !== null) continue

    if (/^ {0,3}#{1,6}(?:\s|$)/.test(line)) {
      if (count === headingIndex) return index
      count += 1
      continue
    }

    const next = lines[index + 1]
    if (line.trim() && next !== undefined && /^ {0,3}(?:=+|-+)\s*$/.test(next)) {
      if (count === headingIndex) return index
      count += 1
      index += 1
    }
  }

  return -1
}

function scrollToSourceToc(item) {
  if (!state.codeMirror) {
    setMode('preview')
    window.requestAnimationFrame(() => scrollToToc(item))
    return
  }
  const index = state.toc.findIndex((entry) => entry.slug === item.slug)
  const line = findMarkdownHeadingLine(sourceMarkdown(), index)
  if (line < 0) return
  state.codeMirror.focus()
  state.codeMirror.setCursor(line, 0)
  state.codeMirror.scrollIntoView({ line, ch: 0 }, 48)
}

function scrollToToc(item) {
  if (state.settings.preview_mode === 'edit') {
    scrollToSourceToc(item)
    return
  }

  const index = state.toc.findIndex((entry) => entry.slug === item.slug)
  if (index < 0) return
  const headings = elements.muyaMount.querySelectorAll(
    '.mu-container > h1, .mu-container > h2, .mu-container > h3, .mu-container > h4, .mu-container > h5, .mu-container > h6'
  )
  const heading = headings[index]
  if (!heading) return
  const containerRect = elements.muyaMount.getBoundingClientRect()
  const headingRect = heading.getBoundingClientRect()
  const target = elements.muyaMount.scrollTop + headingRect.top - containerRect.top - 48
  const maxScroll = Math.max(0, elements.muyaMount.scrollHeight - elements.muyaMount.clientHeight)
  elements.muyaMount.scrollTo({
    top: Math.min(maxScroll, Math.max(0, target)),
    behavior: 'smooth'
  })
}

function renderSource() {
  const tab = activeTab()
  if (!tab) return
  if (!state.sourceChanged) {
    setSourceMarkdown(tab.content)
  } else if (!state.codeMirror) {
    elements.editor.value = tab.content
  }
  elements.editor.style.fontSize = `${state.settings.font_size}px`
  refreshCodeMirror()
}

function renderAll() {
  ensureTab()
  applySettings()
  renderRecentMenu()
  renderTabs()
  renderSidebar()
  renderSource()
  renderSearch()
  syncDocumentFormatSettings()
  updateStatus()
}

function syncDocumentFormatSettings() {
  const tab = activeTab()
  if (elements.settingsEncoding) {
    const encoding = tab?.encoding === 'utf8' && tab.bom ? 'utf8-bom' : tab?.encoding || 'utf8'
    elements.settingsEncoding.value = encoding
    elements.settingsEncoding.disabled = !tab?.path
  }
  if (elements.settingsLineEnding) {
    elements.settingsLineEnding.value = tab?.line_ending || 'lf'
    elements.settingsLineEnding.disabled = !tab?.path
  }
  if (elements.settingsTrailingNewline) {
    elements.settingsTrailingNewline.value = String(normalizeTrailingNewlineOption(tab?.trim_trailing_newline))
    elements.settingsTrailingNewline.disabled = !tab
  }
}

function muyaEditorFont() {
  return `${state.settings.editor_font_family}, "Microsoft YaHei", "Segoe UI", sans-serif`
}

function muyaCodeFont() {
  return `${state.settings.code_font_family}, Consolas, "Cascadia Mono", monospace`
}

function muyaListIndentation() {
  if (state.settings.list_indentation === 'dfm' || state.settings.list_indentation === 'tab') {
    return state.settings.list_indentation
  }
  const value = Number(state.settings.list_indentation)
  return [1, 2, 3, 4].includes(value) ? value : 1
}

function applyMuyaSettings(forceRender = false) {
  if (!state.muya) return
  const language = state.settings.spellcheck_language || 'en-US'
  state.muya.setOptions({
    fontSize: Number(state.settings.font_size),
    lineHeight: Number(state.settings.line_height),
    editorFontFamily: muyaEditorFont(),
    codeFontSize: Number(state.settings.code_font_size),
    codeFontFamily: muyaCodeFont(),
    wrapCodeBlocks: Boolean(state.settings.wrap_code_blocks),
    codeBlockLineNumbers: Boolean(state.settings.code_block_line_numbers),
    trimUnnecessaryCodeBlockEmptyLines: Boolean(state.settings.trim_unnecessary_code_block_empty_lines),
    tabSize: Number(state.settings.tab_size) || 4,
    autoPairBracket: Boolean(state.settings.auto_pair_bracket),
    autoPairMarkdownSyntax: Boolean(state.settings.auto_pair_markdown_syntax),
    autoPairQuote: Boolean(state.settings.auto_pair_quote),
    hideQuickInsertHint: Boolean(state.settings.hide_quick_insert_hint),
    hideLinkPopup: Boolean(state.settings.hide_link_popup),
    autoCheck: Boolean(state.settings.auto_check),
    preferLooseListItem: Boolean(state.settings.prefer_loose_list_item),
    bulletListMarker: state.settings.bullet_list_marker,
    orderListDelimiter: state.settings.order_list_delimiter,
    listIndentation: muyaListIndentation(),
    frontmatterType: state.settings.frontmatter_type,
    superSubScript: Boolean(state.settings.super_sub_script),
    footnote: Boolean(state.settings.footnote),
    headingStyle: state.settings.prefer_heading_style === 'setext' ? 'setext' : 'atx',
    disableHtml: !state.settings.html_enabled,
    isGitlabCompatibilityEnabled: Boolean(state.settings.gitlab_compatibility),
    sequenceTheme: state.settings.sequence_theme === 'simple' ? 'simple' : 'hand',
    plantumlServer: state.settings.plantuml_server || 'https://www.plantuml.com/plantuml',
    mermaidTheme: isDarkTheme() ? 'dark' : 'default',
    vegaTheme: isDarkTheme() ? 'dark' : 'latimes',
    spellcheckEnabled: state.settings.spellcheck_enabled,
    spellcheckHideMarks: state.settings.spellcheck_hide_marks
  }, forceRender)
  state.muya.domNode?.setAttribute('dir', currentTextDirection())
  elements.muyaMount?.setAttribute('dir', currentTextDirection())
  state.muya.domNode?.setAttribute('lang', language)
  state.muya.domNode?.setAttribute('spellcheck', state.settings.spellcheck_enabled ? 'true' : 'false')
  elements.muyaMount?.setAttribute('lang', language)
  document.documentElement.lang = language
}

async function storeImage(src) {
  try {
    return await invoke('store_image', {
      src,
      documentPath: activeTab()?.path || null,
      imageInsertAction: state.settings.image_insert_action,
      imageUploader: state.settings.image_uploader,
      imageCliScript: state.settings.image_cli_script,
      imageFolderPath: state.settings.image_folder_path,
      imagePreferRelative: state.settings.image_prefer_relative,
      imageRelativeDirectory: state.settings.image_relative_directory
    })
  } catch (error) {
    setNotice('图片保存失败: ' + (error.message || error))
    return src
  }
}

async function imagePathAutoComplete(src) {
  const tab = activeTab()
  if (!tab?.path || !src) return []
  try {
    const entries = await invoke('search_image_paths', {
      documentPath: tab.path,
      src
    })
    return (Array.isArray(entries) ? entries : []).map((entry) => ({
      ...entry,
      iconClass: entry.type === 'directory' ? 'icon-folder' : 'icon-image',
      text: `${entry.file}${entry.type === 'directory' ? '/' : ''}`
    }))
  } catch {
    return []
  }
}

function registerMuyaPlugins() {
  Muya.use(EmojiSelector)
  Muya.use(FootnoteTool)
  Muya.use(InlineFormatToolbar)
  Muya.use(ImagePathPicker)
  Muya.use(ImageEditTool, {
    imagePathPicker: async () => (await invoke('pick_image_file')) || '',
    imageAction: async ({ src }) => storeImage(src),
    imagePathAutoComplete
  })
  Muya.use(ImageResizeBar)
  Muya.use(ImageToolBar)
  Muya.use(CodeBlockLanguageSelector)
  Muya.use(LinkTools, {
    jumpClick: (linkInfo) => {
      const href = linkInfo?.href
      if (href && /^https?:\/\//i.test(href)) {
        window.open(href, '_blank', 'noopener,noreferrer')
      }
    }
  })
  Muya.use(ParagraphFrontButton)
  Muya.use(ParagraphFrontMenu)
  Muya.use(ParagraphQuickInsertMenu)
  Muya.use(TableChessboard)
  Muya.use(TableColumnToolbar)
  Muya.use(TableDragBar)
  Muya.use(TableRowColumMenu)
  Muya.use(PreviewToolBar)
}

function handleMuyaSelectionChange(changes) {
  state.selection = buildNativeSelectionState(changes)
  scrollToTypewriterCursor(changes)
  syncNativeMenuState()
}

function handleMuyaChange() {
  if (state.loading || state.initializing || !state.muya) return
  const tab = activeTab()
  if (!tab) return

  const markdown = state.muya.getMarkdown()
  if (markdown !== tab.content) {
    tab.content = markdown
    tab.dirty = true
  }
  tab.history = state.muya.getHistory()
  if (!state.sourceChanged) setSourceMarkdown(markdown)
  renderTabs()
  updateToc()
  updateStatus()
  if (state.search.open && state.search.query) runSearch(false)
  scheduleAutoSave(tab)
  scheduleSessionSave()
}

function mountMuya(markdown) {
  const host = document.querySelector('#muya-editor')
  if (!host) throw new Error('Muya 编辑器容器不存在。')

  state.loading = true
  state.muya = new Muya(host, {
    markdown,
    locale: zhCN,
    fontSize: Number(state.settings.font_size),
    lineHeight: Number(state.settings.line_height),
    editorFontFamily: muyaEditorFont(),
    codeFontSize: Number(state.settings.code_font_size),
    codeFontFamily: muyaCodeFont(),
    codeBlockLineNumbers: Boolean(state.settings.code_block_line_numbers),
    trimUnnecessaryCodeBlockEmptyLines: Boolean(state.settings.trim_unnecessary_code_block_empty_lines),
    wrapCodeBlocks: Boolean(state.settings.wrap_code_blocks),
    tabSize: Number(state.settings.tab_size) || 4,
    listIndentation: muyaListIndentation(),
    preferLooseListItem: Boolean(state.settings.prefer_loose_list_item),
    bulletListMarker: state.settings.bullet_list_marker,
    orderListDelimiter: state.settings.order_list_delimiter,
    frontmatterType: state.settings.frontmatter_type,
    headingStyle: state.settings.prefer_heading_style === 'setext' ? 'setext' : 'atx',
    autoPairBracket: Boolean(state.settings.auto_pair_bracket),
    autoPairMarkdownSyntax: Boolean(state.settings.auto_pair_markdown_syntax),
    autoPairQuote: Boolean(state.settings.auto_pair_quote),
    hideQuickInsertHint: Boolean(state.settings.hide_quick_insert_hint),
    hideLinkPopup: Boolean(state.settings.hide_link_popup),
    autoCheck: Boolean(state.settings.auto_check),
    frontMatter: true,
    footnote: Boolean(state.settings.footnote),
    math: true,
    superSubScript: Boolean(state.settings.super_sub_script),
    isGitlabCompatibilityEnabled: Boolean(state.settings.gitlab_compatibility),
    disableHtml: !state.settings.html_enabled,
    sequenceTheme: state.settings.sequence_theme === 'simple' ? 'simple' : 'hand',
    plantumlServer: state.settings.plantuml_server || 'https://www.plantuml.com/plantuml',
    spellcheckEnabled: state.settings.spellcheck_enabled,
    spellcheckHideMarks: state.settings.spellcheck_hide_marks,
    mermaidTheme: isDarkTheme() ? 'dark' : 'default',
    vegaTheme: isDarkTheme() ? 'dark' : 'latimes',
    clipboardText: async () => navigator.clipboard?.readText?.() || '',
    clipboardFilePath: async () => (await invoke('clipboard_file_path')) || '',
    imageAction: async ({ src }) => storeImage(src),
    getPathForFile: (file) => file.path || ''
  })
  state.muya.init()
  state.muya.locale(zhCN)
  state.muya.domNode?.setAttribute('dir', currentTextDirection())
  elements.muyaMount?.setAttribute('dir', currentTextDirection())
  state.muya.domNode?.setAttribute('lang', state.settings.spellcheck_language || 'en-US')
  state.muya.on('json-change', handleMuyaChange)
  state.muya.on('selection-change', handleMuyaSelectionChange)
  state.muya.on('preview-image', ({ data }) => {
    if (data) window.open(data, '_blank', 'noopener,noreferrer')
  })
  state.muya.on('heading-copy-link', async ({ key }) => {
    const item = state.toc.find((entry) => entry.slug === key)
    if (!item) return

    try {
      await navigator.clipboard.writeText(`#${item.githubSlug}`)
      setNotice('标题锚点链接已复制')
    } catch (error) {
      setNotice(`复制标题锚点链接失败: ${error.message || error}`)
    }
  })
  state.loading = false
  const tab = activeTab()
  if (tab) tab.history = state.muya.getHistory()
  applyViewState()
  updateToc()
}

function loadTabIntoMuya(tab) {
  if (!state.muya || !tab) return
  closeSearch(false)
  state.loading = true
  state.sourceChanged = false
  state.muya.setContent(tab.content)
  state.muya.clearHistory()
  if (tab.history) {
    try {
      state.muya.setHistory(tab.history)
    } catch {
      tab.history = null
    }
  }
  state.loading = false
  setSourceMarkdown(tab.content)
  applyViewState()
  updateToc()
}

function syncMuyaToTab(tab = activeTab()) {
  if (!tab || !state.muya) return
  state.muya.flush()
  const markdown = state.muya.getMarkdown()
  if (markdown !== tab.content) {
    // Muya can normalize untouched Markdown while mounting; change events own dirty state.
    tab.content = markdown
  }
  tab.history = state.muya.getHistory()
  if (!state.sourceChanged) setSourceMarkdown(markdown)
  renderTabs()
  updateToc()
  updateStatus()
  scheduleAutoSave(tab)
}

function applySourceToMuya() {
  const tab = activeTab()
  if (!tab || !state.muya) return
  const markdown = sourceMarkdown()
  const changed = markdown !== tab.content
  if (changed) {
    tab.content = markdown
    tab.dirty = true
  }
  if (state.muya.getMarkdown() !== markdown) {
    state.muya.replaceContent(markdown)
  }
  state.sourceChanged = false
  tab.history = state.muya.getHistory()
  renderTabs()
  updateToc()
  updateStatus()
}

function scheduleSourceSync() {
  window.clearTimeout(state.sourceSyncTimer)
  state.sourceSyncTimer = window.setTimeout(() => {
    if (state.settings.preview_mode === 'split' && state.sourceChanged) {
      applySourceToMuya()
    }
  }, 180)
}

function commitCurrentSurface() {
  if (state.settings.preview_mode === 'edit' || state.sourceChanged) {
    applySourceToMuya()
  } else {
    syncMuyaToTab()
  }
}

async function openNewWindow(path = null) {
  try {
    await invoke('new_window', { path })
  } catch (error) {
    setNotice(`新窗口打开失败: ${error.message || error}`)
  }
}

async function activateTab(id) {
  if (id === state.activeId && state.muya) return
  commitCurrentSurface()
  const tab = state.tabs.find((item) => item.id === id)
  if (!tab) return
  state.activeId = tab.id
  loadTabIntoMuya(tab)
  renderAll()
  scheduleSessionSave()
}

async function openPath(path, options = {}) {
  if (options.newWindow ?? state.settings.open_files_new_window) {
    await openNewWindow(path)
    return
  }
  const existing = state.tabs.find((tab) => sameFsPath(tab.path, path))
  if (existing) {
    await activateTab(existing.id)
    return
  }

  try {
    const document = await invoke('read_document_command', {
      path,
      ...documentReadOptions()
    })
    const tab = createDocumentTab(document)
    await activateTab(tab.id)
    rememberRecentPath('recent_documents', document.path)
  } catch (error) {
    setNotice(`打开失败: ${error.message || error}`)
  }
}

async function openFromDialog() {
  try {
    const path = await invoke('pick_open_file')
    if (path) await openPath(path)
  } catch (error) {
    setNotice(`打开失败: ${error.message || error}`)
  }
}

async function openImportedPath(path) {
  try {
    const content = await invoke('import_document', { path })
    const tab = createTab(content)
    tab.dirty = true
    await activateTab(tab.id)
    scheduleSessionSave()
    setNotice(`已导入 ${fileName(path)}`)
  } catch (error) {
    setNotice(`导入失败: ${error.message || error}`)
  }
}

async function importFile() {
  try {
    const path = await invoke('pick_import_file')
    if (path) await openImportedPath(path)
  } catch (error) {
    setNotice(`导入失败: ${error.message || error}`)
  }
}

function projectTreeNaturalCompare(left, right) {
  return String(left ?? '').localeCompare(String(right ?? ''), undefined, {
    numeric: true,
    sensitivity: 'base'
  })
}

function projectTreeTimestamp(value) {
  const timestamp = Number(value)
  return Number.isFinite(timestamp) ? timestamp : 0
}

function compareProjectFiles(left, right) {
  let result
  if (state.settings.file_sort_by === 'created') {
    result = projectTreeTimestamp(left.created_ms) - projectTreeTimestamp(right.created_ms)
  } else if (state.settings.file_sort_by === 'modified') {
    result = projectTreeTimestamp(left.modified_ms) - projectTreeTimestamp(right.modified_ms)
  } else {
    result = projectTreeNaturalCompare(left.name, right.name)
  }

  const ordered = state.settings.file_sort_order === 'desc' ? -result : result
  if (ordered !== 0) return ordered
  return projectTreeNaturalCompare(left.name, right.name) ||
    String(left.path ?? '').localeCompare(String(right.path ?? ''))
}

function sortProjectTree(tree) {
  if (!tree) return tree
  tree.files?.sort(compareProjectFiles)
  tree.folders?.sort((left, right) => projectTreeNaturalCompare(left.name, right.name))
  for (const folder of tree.folders ?? []) sortProjectTree(folder)
  return tree
}

function folderPaths(tree, paths = new Set()) {
  if (!tree) return paths
  paths.add(normalizeFsPath(tree.path))
  for (const folder of tree.folders ?? []) folderPaths(folder, paths)
  return paths
}

function projectTreeOptions(folder) {
  return {
    folder,
    excludePatterns: state.settings.tree_path_exclude_patterns
  }
}

function scheduleProjectTreeRefresh() {
  window.clearTimeout(state.treeRefreshTimer)
  state.treeRefreshTimer = window.setTimeout(() => void refreshProjectTree(), 160)
}

async function refreshProjectTree() {
  if (!state.folder) return
  if (state.treeRefreshBusy) {
    state.treeRefreshQueued = true
    return
  }

  const folder = state.folder
  state.treeRefreshBusy = true
  closeSidebarContextMenu()
  try {
    const tree = sortProjectTree(await invoke('list_markdown_files', projectTreeOptions(folder)))
    if (state.folder !== folder) return
    const availableFolders = folderPaths(tree)
    state.expandedFolders = new Set(
      [...state.expandedFolders].filter((path) => availableFolders.has(normalizeFsPath(path)))
    )
    state.projectTree = tree
    renderSidebar()
  } catch (error) {
    if (state.folder === folder) setNotice(`刷新文件夹失败: ${error.message || error}`)
  } finally {
    state.treeRefreshBusy = false
    if (state.treeRefreshQueued) {
      state.treeRefreshQueued = false
      scheduleProjectTreeRefresh()
    }
  }
}

async function bindFolderWatcher() {
  if (!tauri?.event?.listen) return
  try {
    await tauri.event.listen('project-tree-changed', () => scheduleProjectTreeRefresh())
    await tauri.event.listen('project-tree-watch-error', (event) => {
      setNotice(`文件夹监听失败: ${event.payload || '未知错误'}`)
    })
  } catch (error) {
    setNotice(`注册文件夹监听失败: ${error.message || error}`)
  }
}

async function restartFolderWatcher() {
  if (!state.folder) return
  try {
    await invoke('start_folder_watch', {
      folder: state.folder,
      usePolling: state.settings.watcher_use_polling,
      excludePatterns: state.settings.tree_path_exclude_patterns
    })
  } catch (error) {
    setNotice(`更新文件夹监听失败: ${error.message || error}`)
  }
}

async function handleDroppedPaths(paths) {
  const uniquePaths = [...new Set((paths || []).filter((path) => typeof path === 'string' && path))]
  for (const path of uniquePaths) {
    const key = normalizeFsPath(path)
    if (state.droppedPaths.has(key)) continue
    state.droppedPaths.add(key)
    window.setTimeout(() => state.droppedPaths.delete(key), 800)

    try {
      const kind = await invoke('path_kind', { path })
      if (kind === 'file') await openPath(path)
      else if (kind === 'import') await openImportedPath(path)
      else if (kind === 'folder') await openFolderPath(path)
    } catch (error) {
      setNotice(`拖放打开失败: ${error.message || error}`)
    }
  }
}

function isFileDrag(event) {
  return Array.from(event.dataTransfer?.types || []).includes('Files')
}

function isMuyaDrop(event) {
  return Boolean(elements.muyaMount?.contains(event.target))
}

async function bindDropHandling() {
  window.addEventListener('dragenter', (event) => {
    if (!isFileDrag(event)) return
    event.preventDefault()
    state.dragDepth += 1
    document.body.dataset.dragging = 'true'
  })
  window.addEventListener('dragover', (event) => {
    if (!isFileDrag(event)) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
  })
  window.addEventListener('dragleave', (event) => {
    if (!isFileDrag(event)) return
    state.dragDepth = Math.max(0, state.dragDepth - 1)
    if (!state.dragDepth) delete document.body.dataset.dragging
  })
  window.addEventListener('drop', (event) => {
    if (!event.dataTransfer?.files?.length) return
    if (isMuyaDrop(event)) return
    event.preventDefault()
    state.dragDepth = 0
    delete document.body.dataset.dragging
    const paths = [...event.dataTransfer.files].map((file) => file.path).filter(Boolean)
    void handleDroppedPaths(paths)
  })

  if (!tauri?.event?.listen) return
  try {
    await tauri.event.listen('tauri://drag-drop', (event) => {
      state.dragDepth = 0
      delete document.body.dataset.dragging
      const payload = event.payload
      const paths = Array.isArray(payload) ? payload : payload?.paths
      void handleDroppedPaths(paths)
    })
  } catch (error) {
    setNotice(`注册拖放事件失败: ${error.message || error}`)
  }
}

async function openFolderPath(folder, options = {}) {
  const {
    remember = true,
    quiet = false,
    newWindow = state.settings.open_folders_new_window
  } = options
  if (newWindow) {
    await openNewWindow(folder)
    return true
  }
  try {
    state.folder = folder
    state.projectTree = sortProjectTree(await invoke('list_markdown_files', projectTreeOptions(folder)))
    state.expandedFolders = new Set([state.projectTree.path])
    state.sidebarTab = 'files'
    renderSidebar()
    await invoke('start_folder_watch', {
      folder,
      usePolling: state.settings.watcher_use_polling,
      excludePatterns: state.settings.tree_path_exclude_patterns
    })
    if (remember) rememberRecentPath('recent_folders', folder)
    if (state.folderSearch.query) scheduleFolderSearch(true)
    scheduleSessionSave()
    return true
  } catch (error) {
    if (!quiet) setNotice(`读取文件夹失败: ${error.message || error}`)
    return false
  }
}

async function openFolder() {
  try {
    const folder = await invoke('pick_folder')
    if (!folder) return
    await openFolderPath(folder)
  } catch (error) {
    setNotice(`读取文件夹失败: ${error.message || error}`)
  }
}

async function saveTab(tab, saveAs = false, options = {}) {
  if (!tab) return false
  if (tab.id === state.activeId) commitCurrentSurface()

  const { silent = false, force = false } = options
  if (tab.external_change && !saveAs && !force) {
    if (silent) return false
    if (!window.confirm('文件已被外部修改，保存将覆盖外部内容。仍要继续吗？')) return false
  }

  let path = tab.path
  if (!path || saveAs) {
    path = await invoke('pick_save_file', { suggestedName: fileName(tab.path) })
    if (!path) return false
  }

  try {
    const fingerprint = await invoke('write_markdown', {
      path,
      content: adjustTrailingNewlines(tab.content, normalizeTrailingNewlineOption(tab.trim_trailing_newline)),
      encoding: tab.encoding,
      bom: tab.bom,
      lineEnding: tab.line_ending,
      adjustLineEndingOnSave: tab.adjust_line_ending_on_save
    })
    tab.path = path
    tab.dirty = false
    tab.fingerprint = fingerprint
    tab.external_change = false
    tab.external_fingerprint = null
    clearAutoSaveTimer(tab)
    renderAll()
    rememberRecentPath('recent_documents', path)
    scheduleSessionSave()
    if (!silent) setNotice('已保存')
    return true
  } catch (error) {
    setNotice(`保存失败: ${error.message || error}`)
    return false
  }
}

async function saveActive(saveAs = false, options = {}) {
  await saveTab(activeTab(), saveAs, options)
}

async function renameFile(tab = activeTab()) {
  if (!tab?.path) {
    setNotice('未命名文档不能直接重命名')
    return
  }
  if (tab.id === state.activeId) commitCurrentSurface()
  const name = window.prompt('重命名当前文档', fileName(tab.path))?.trim()
  if (!name || name === fileName(tab.path)) return
  try {
    const path = await invoke('rename_document', { path: tab.path, name })
    tab.path = path
    tab.external_change = false
    tab.fingerprint = await invoke('get_file_fingerprint', { path })
    rememberRecentPath('recent_documents', path)
    renderAll()
    await refreshProjectTree()
    setNotice(`已重命名为 ${fileName(path)}`)
  } catch (error) {
    setNotice(`重命名失败: ${error.message || error}`)
  }
}

async function renameActiveFile() {
  await renameFile(activeTab())
}

async function moveActiveFile() {
  const tab = activeTab()
  if (!tab?.path) {
    setNotice('未命名文档不能直接移动')
    return
  }
  commitCurrentSurface()
  try {
    const path = await invoke('pick_save_file', { suggestedName: fileName(tab.path) })
    if (!path || sameFsPath(path, tab.path)) return
    const movedPath = await invoke('move_document', { path: tab.path, destination: path })
    tab.path = movedPath
    tab.external_change = false
    tab.fingerprint = await invoke('get_file_fingerprint', { path: movedPath })
    rememberRecentPath('recent_documents', movedPath)
    renderAll()
    await refreshProjectTree()
    setNotice(`已移动到 ${movedPath}`)
  } catch (error) {
    setNotice(`移动失败: ${error.message || error}`)
  }
}

function exportField(id) {
  return document.querySelector(`#${id}`)
}

function exportNumber(value, fallback, minimum, maximum) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(maximum, Math.max(minimum, number))
}

function escapeExportHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    const escaped = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
    return escaped[character]
  })
}

function syncExportDialog(preserveValues = false) {
  const options = state.exportSettings
  const type = state.exportType
  const printable = type !== 'styledHtml'
  const pdf = type === 'pdf'
  const setValue = (id, value) => {
    const field = exportField(id)
    if (field) field.value = String(value ?? '')
  }
  const setChecked = (id, value) => {
    const field = exportField(id)
    if (field) field.checked = Boolean(value)
  }

  if (!preserveValues) {
    setValue('export-html-title', options.htmlTitle || documentStem())
    setValue('export-page-size', options.pageSize)
    setValue('export-page-width', options.pageSizeWidth)
    setValue('export-page-height', options.pageSizeHeight)
    setChecked('export-landscape', options.isLandscape)
    setValue('export-margin-top', options.pageMarginTop)
    setValue('export-margin-right', options.pageMarginRight)
    setValue('export-margin-bottom', options.pageMarginBottom)
    setValue('export-margin-left', options.pageMarginLeft)
    setChecked('export-overwrite-font', options.fontSettingsOverwrite)
    setValue('export-font-family', options.fontFamily)
    setValue('export-font-size', options.fontSize)
    setValue('export-line-height', options.lineHeight)
    setChecked('export-auto-numbering', options.autoNumberingHeadings)
    setChecked('export-show-front-matter', options.showFrontMatter)
    setValue('export-theme', options.theme)
    setValue('export-header-type', options.headerType)
    setValue('export-header-left', options.headerTextLeft)
    setValue('export-header-center', options.headerTextCenter)
    setValue('export-header-right', options.headerTextRight)
    setValue('export-footer-type', options.footerType)
    setValue('export-footer-left', options.footerTextLeft)
    setValue('export-footer-center', options.footerTextCenter)
    setValue('export-footer-right', options.footerTextRight)
    setChecked('export-header-footer-customize', options.headerFooterCustomize)
    setChecked('export-header-footer-styled', options.headerFooterStyled)
    setValue('export-header-footer-font-size', options.headerFooterFontSize)
    setValue('export-toc-title', options.tocTitle)
    setChecked('export-toc-top-heading', options.tocIncludeTopHeading)
  }

  const htmlOnly = exportField('export-html-title-row')
  const pdfOnly = exportField('export-pdf-page-options')
  const printableOnly = exportField('export-printable-options')
  const customPageSize = exportField('export-custom-page-size')
  const headerOptions = exportField('export-header-footer-options')
  if (htmlOnly) htmlOnly.hidden = printable
  if (pdfOnly) pdfOnly.hidden = !pdf
  if (printableOnly) printableOnly.hidden = !printable
  if (customPageSize) customPageSize.hidden = exportField('export-page-size')?.value !== 'custom'
  if (headerOptions) headerOptions.hidden = !printable

  const headerType = Number(exportField('export-header-type')?.value || 0)
  const footerType = Number(exportField('export-footer-type')?.value || 0)
  document.querySelectorAll('[data-export-header-three]').forEach((element) => {
    element.hidden = headerType !== 2
  })
  document.querySelectorAll('[data-export-header-any]').forEach((element) => {
    element.hidden = headerType === 0
  })
  document.querySelectorAll('[data-export-footer-three]').forEach((element) => {
    element.hidden = footerType !== 2
  })
  document.querySelectorAll('[data-export-footer-any]').forEach((element) => {
    element.hidden = footerType === 0
  })
  const overwrite = Boolean(exportField('export-overwrite-font')?.checked)
  const customizeHeader = Boolean(exportField('export-header-footer-customize')?.checked)
  document.querySelectorAll('[data-export-font-option]').forEach((element) => {
    element.hidden = !overwrite
  })
  document.querySelectorAll('[data-export-header-style-option]').forEach((element) => {
    element.hidden = !customizeHeader
  })

  const typeLabel = type === 'styledHtml' ? 'HTML' : type === 'pdf' ? 'PDF' : '打印'
  if (elements.exportTypeLabel) elements.exportTypeLabel.textContent = `导出 ${typeLabel}`
  const confirm = exportField('export-confirm')
  if (confirm) confirm.textContent = type === 'styledHtml' ? '导出 HTML' : type === 'pdf' ? '导出 PDF' : '打印'
}

function readExportSettings() {
  const value = (id) => String(exportField(id)?.value ?? '')
  const checked = (id) => Boolean(exportField(id)?.checked)
  return {
    ...state.exportSettings,
    htmlTitle: value('export-html-title').trim(),
    pageSize: value('export-page-size'),
    pageSizeWidth: exportNumber(value('export-page-width'), 210, 100, 1000),
    pageSizeHeight: exportNumber(value('export-page-height'), 297, 100, 1000),
    isLandscape: checked('export-landscape'),
    pageMarginTop: exportNumber(value('export-margin-top'), 20, 0, 100),
    pageMarginRight: exportNumber(value('export-margin-right'), 15, 0, 100),
    pageMarginBottom: exportNumber(value('export-margin-bottom'), 20, 0, 100),
    pageMarginLeft: exportNumber(value('export-margin-left'), 15, 0, 100),
    fontSettingsOverwrite: checked('export-overwrite-font'),
    fontFamily: value('export-font-family'),
    fontSize: exportNumber(value('export-font-size'), 14, 8, 32),
    lineHeight: exportNumber(value('export-line-height'), 1.5, 1, 2),
    autoNumberingHeadings: checked('export-auto-numbering'),
    showFrontMatter: checked('export-show-front-matter'),
    theme: value('export-theme'),
    headerType: Number(value('export-header-type')) || 0,
    headerTextLeft: value('export-header-left'),
    headerTextCenter: value('export-header-center'),
    headerTextRight: value('export-header-right'),
    footerType: Number(value('export-footer-type')) || 0,
    footerTextLeft: value('export-footer-left'),
    footerTextCenter: value('export-footer-center'),
    footerTextRight: value('export-footer-right'),
    headerFooterCustomize: checked('export-header-footer-customize'),
    headerFooterStyled: checked('export-header-footer-styled'),
    headerFooterFontSize: exportNumber(value('export-header-footer-font-size'), 12, 8, 20),
    tocTitle: value('export-toc-title').trim(),
    tocIncludeTopHeading: checked('export-toc-top-heading')
  }
}

function buildExportToc(options) {
  const entries = (state.toc || []).map((item) => ({
    lvl: Math.min(6, Math.max(1, Number(item.lvl) || 1)),
    content: String(item.content || '')
  }))
  if (!entries.length) return ''

  const seen = new Set()
  for (const entry of entries) {
    const base = generateGithubSlug(entry.content) || 'heading'
    let slug = base
    let suffix = 1
    while (seen.has(slug)) slug = `${base}-${suffix++}`
    entry.slug = slug
    seen.add(slug)
  }

  const visible = options.tocIncludeTopHeading ? entries : entries.filter((entry) => entry.lvl > 1)
  if (!visible.length) return ''

  const renderLevel = (start, level) => {
    let index = start
    let html = ''
    while (index < visible.length) {
      const entry = visible[index]
      if (entry.lvl < level) break
      if (entry.lvl > level) {
        const nested = renderLevel(index, entry.lvl)
        html += `<ul>${nested.html}</ul>`
        index = nested.index
        continue
      }
      html += `<li><span><a class="toc-h${entry.lvl}" href="#${entry.slug}">${escapeExportHtml(entry.content)}</a><span class="dots"></span></span>`
      index += 1
      if (visible[index] && visible[index].lvl > level) {
        const nested = renderLevel(index, visible[index].lvl)
        html += `<ul>${nested.html}</ul>`
        index = nested.index
      }
      html += '</li>'
    }
    return { html, index }
  }

  const rendered = renderLevel(0, visible[0].lvl)
  const title = escapeExportHtml(options.tocTitle || 'Table of Contents')
  return `<div class="toc-container"><p class="toc-title">${title}</p><ul class="toc-list">${rendered.html}</ul></div>`
}

function buildExportCss(options, type) {
  const printable = type !== 'styledHtml'
  let css = ''
  if (printable) {
    const dimensions = options.pageSize === 'custom'
      ? [options.pageSizeWidth, options.pageSizeHeight]
      : EXPORT_PAGE_SIZES[options.pageSize] || EXPORT_PAGE_SIZES.A4
    const size = `${dimensions[0]}mm ${dimensions[1]}mm${options.isLandscape ? ' landscape' : ''}`
    css += `@page { size: ${size}; margin: ${options.pageMarginTop}mm ${options.pageMarginRight}mm ${options.pageMarginBottom}mm ${options.pageMarginLeft}mm; }\n`
    css += 'h1,h2,h3,h4,h5,h6{break-after:avoid;break-inside:avoid;}\n'
  }
  if (options.autoNumberingHeadings) {
    css += 'body{counter-reset:h2}h2{counter-reset:h3}h3{counter-reset:h4}h4{counter-reset:h5}h5{counter-reset:h6}'
    css += 'h2:before{counter-increment:h2;content:counter(h2) ". "}'
    css += 'h3:before{counter-increment:h3;content:counter(h2) "." counter(h3) ". "}'
    css += 'h4:before{counter-increment:h4;content:counter(h2) "." counter(h3) "." counter(h4) ". "}'
    css += 'h5:before{counter-increment:h5;content:counter(h2) "." counter(h3) "." counter(h4) "." counter(h5) ". "}'
    css += 'h6:before{counter-increment:h6;content:counter(h2) "." counter(h3) "." counter(h4) "." counter(h5) "." counter(h6) ". "}'
  }
  if (!options.showFrontMatter) css += 'pre.front-matter{display:none!important;}'
  if (options.theme === 'academic') css += academicExportTheme
  if (options.theme === 'liber') css += liberExportTheme
  if (options.fontSettingsOverwrite) {
    const family = escapeExportHtml(options.fontFamily || 'Microsoft YaHei')
    css += `.hf-container{font-family:"${family}","Segoe UI","Microsoft YaHei",sans-serif;}.markdown-body{font-family:"${family}","Segoe UI","Microsoft YaHei",sans-serif;font-size:${options.fontSize}px;line-height:${options.lineHeight};}`
  }
  if (options.headerFooterCustomize) {
    css += `.page-header .hf-container,.page-footer-fake .hf-container,.page-footer .hf-container{font-size:${options.headerFooterFontSize}px;}`
  }
  if (options.headerType || options.footerType) {
    css += 'table.page-container{width:100%;border-collapse:collapse}table.page-container>tbody,table.page-container>tbody>tr,table.page-container>tbody>tr>td{display:block;width:100vw}table.page-container>tbody>tr>td{overflow-wrap:anywhere}table.page-container>thead,table.page-container>tfoot{display:table-header-group}.hf-container{display:flex;justify-content:space-between;font-size:.75em;font-weight:400}.page-header .hf-container{margin-bottom:16px}.page-header.styled .hf-container{padding-bottom:1px;border-bottom:1px solid #1c1c1c}.page-header .hf-container>div{flex:1;max-height:100px;overflow:hidden}.header-content-left{text-align:left;margin-right:4px}.header-content{text-align:center}.header-content-right{text-align:right;margin-left:4px}.page-header.single .header-content-left,.page-header.single .header-content-right{display:none}.page-footer-fake{display:table-footer-group}.page-footer-fake .hf-container{margin-top:16px;visibility:hidden}.page-footer{position:fixed;bottom:0;left:0;right:0}.page-footer.styled .hf-container{padding-top:1px;border-top:1px solid #1c1c1c}.page-footer .hf-container>div{flex:1;white-space:nowrap;overflow:hidden}.footer-content-left{text-align:left;margin-right:14px}.footer-content{text-align:center}.footer-content-right{text-align:right;margin-left:14px}.page-footer.single .footer-content-left,.page-footer.single .footer-content-right{display:none}'
  }
  return css
}

function renderExportHeaderFooter(kind, options) {
  const prefix = kind === 'header' ? 'header' : 'footer'
  const type = Number(options[`${prefix}Type`]) || 0
  if (!type) return ''
  const styled = options.headerFooterCustomize ? (options.headerFooterStyled ? ' styled' : ' simple') : ''
  const single = type === 1 ? ' single' : ''
  const left = escapeExportHtml(options[`${prefix}TextLeft`])
  const center = escapeExportHtml(options[`${prefix}TextCenter`])
  const right = escapeExportHtml(options[`${prefix}TextRight`])
  const className = `page-${kind}${single}${styled}`
  return kind === 'header'
    ? `<thead class="${className}"><tr><th><div class="hf-container"><div class="header-content-left">${left}</div><div class="header-content">${center}</div><div class="header-content-right">${right}</div></div></th></tr></thead>`
    : `<div class="${className}"><div class="hf-container"><div class="footer-content-left">${left}</div><div class="footer-content">${center}</div><div class="footer-content-right">${right}</div></div></div>`
}

function augmentExportHtml(fullHtml, options, type) {
  const match = /<article class="markdown-body">([\s\S]*)<\/article>/i.exec(fullHtml)
  if (!match) return fullHtml
  let article = match[1]
  const toc = buildExportToc(options)
  if (toc) article = article.replace(/<p>\s*\[TOC\]\s*<\/p>/i, toc)

  let body = `<article class="markdown-body">${article}</article>`
  if (type !== 'styledHtml' && (options.headerType || options.footerType)) {
    let wrapped = '<table class="page-container">'
    wrapped += renderExportHeaderFooter('header', options)
    if (options.footerType) {
      wrapped += '<tfoot class="page-footer-fake"><tr><td><div class="hf-container">&nbsp;</div></td></tr></tfoot>'
    }
    wrapped += `<tbody><tr><td><div class="main-container">${body}</div></td></tr></tbody></table>`
    body = options.footerType ? `${wrapped}${renderExportHeaderFooter('footer', options)}` : wrapped
  }
  return fullHtml.replace(/<body>[\s\S]*<\/body>/i, `<body>\n  ${body}\n</body>`)
}

async function buildExportHtml(type, options) {
  const tab = activeTab()
  if (!tab || !state.muya) throw new Error('当前没有可导出的文档。')
  commitCurrentSurface()
  const title = type === 'styledHtml' ? options.htmlTitle || documentStem(tab) : ''
  const fullHtml = await new MarkdownToHtml(tab.content, state.muya).generate({
    title,
    inlineStyles: true,
    extraCSS: buildExportCss(options, type),
    dir: currentTextDirection()
  })
  return augmentExportHtml(fullHtml, options, type)
}

const printSurfaceCss = `
#marktext-print-surface { display: none; }
body[data-marktext-printing="true"] { overflow: visible !important; background: #fff !important; color: #1f2328 !important; }
body[data-marktext-printing="true"] > .app-shell { display: none !important; }
body[data-marktext-printing="true"] > #marktext-print-surface { display: block !important; min-height: 100vh; padding: 0; background: #fff; color: #1f2328; }
@media print { body[data-marktext-printing="true"] > #marktext-print-surface { padding: 0; } }
`

function installPrintSurface(html, direction) {
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  const style = document.createElement('style')
  style.id = 'marktext-print-style'
  style.textContent = `${Array.from(parsed.head.querySelectorAll('style'))
    .map((node) => node.textContent || '')
    .join('\n')}\n${printSurfaceCss}`
  const surface = document.createElement('div')
  surface.id = 'marktext-print-surface'
  surface.setAttribute('dir', direction)
  surface.innerHTML = parsed.body.innerHTML
  document.head.append(style)
  document.body.append(surface)
  document.body.dataset.marktextPrinting = 'true'

  let cleaned = false
  return () => {
    if (cleaned) return
    cleaned = true
    delete document.body.dataset.marktextPrinting
    surface.remove()
    style.remove()
  }
}

function waitForPaint() {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => window.requestAnimationFrame(resolve))
  })
}

function openExportDialog(type) {
  if (!activeTab() || !state.muya || state.exportBusy) return
  if (!state.exportSettingsLoaded) {
    state.exportSettings = loadExportSettings()
    state.exportSettingsLoaded = true
  }
  state.exportType = type
  syncExportDialog()
  if (elements.exportDialog && !elements.exportDialog.open) elements.exportDialog.showModal()
}

async function performExport(type, options) {
  if (state.exportBusy) return
  state.exportBusy = true
  let cleanup
  try {
    if (type === 'styledHtml') {
      const content = await buildExportHtml(type, options)
      const path = await invoke('pick_export_file', {
        format: 'html',
        suggestedName: `${documentStem()}.html`
      })
      if (!path) return
      await invoke('write_text_file', { path, content })
      setNotice('HTML 已导出')
      return
    }
    const content = await buildExportHtml(type, options)
    if (type === 'pdf') {
      const path = await invoke('pick_export_file', {
        format: 'pdf',
        suggestedName: `${documentStem()}.pdf`
      })
      if (!path) return
      cleanup = installPrintSurface(content, currentTextDirection())
      await waitForPaint()
      await invoke('print_to_pdf', { path })
      setNotice('PDF 已导出')
      return
    }
    cleanup = installPrintSurface(content, currentTextDirection())
    await waitForPaint()
    await new Promise((resolve) => {
      let finished = false
      const finish = () => {
        if (finished) return
        finished = true
        window.removeEventListener('afterprint', finish)
        resolve()
      }
      window.addEventListener('afterprint', finish, { once: true })
      window.setTimeout(finish, 300000)
      window.print()
    })
    setNotice('打印窗口已打开')
  } catch (error) {
    const label = type === 'styledHtml' ? 'HTML 导出' : type === 'pdf' ? 'PDF 导出' : '打印'
    setNotice(`${label}失败: ${error.message || error}`)
  } finally {
    cleanup?.()
    state.exportBusy = false
  }
}

function exportHtml() {
  openExportDialog('styledHtml')
}

function exportPdf() {
  openExportDialog('pdf')
}

function printDocument() {
  openExportDialog('print')
}

function undo() {
  if (state.settings.preview_mode === 'edit') {
    state.codeMirror?.focus()
    state.codeMirror?.undo()
  } else {
    state.muya?.undo()
  }
}

function redo() {
  if (state.settings.preview_mode === 'edit') {
    state.codeMirror?.focus()
    state.codeMirror?.redo()
  } else {
    state.muya?.redo()
  }
}

async function quitApplication() {
  commitCurrentSurface()
  if (activeTab()?.dirty && !window.confirm('当前文档尚未保存，仍然退出吗？')) return
  await saveSessionNow()
  await invoke('close_window')
}

async function newTab() {
  const current = activeTab()
  if (current?.dirty && !window.confirm('当前文档尚未保存，仍然新建文档吗？')) return
  const tab = createTab()
  await activateTab(tab.id)
  scheduleSessionSave()
}

async function closeTab(id) {
  const tab = state.tabs.find((item) => item.id === id)
  if (!tab) return
  if (id === state.activeId) commitCurrentSurface()
  if (tab.dirty && !window.confirm('当前文档尚未保存，仍然关闭吗？')) return

  clearAutoSaveTimer(tab)
  const index = state.tabs.findIndex((item) => item.id === id)
  state.tabs.splice(index, 1)
  if (!state.tabs.length) {
    const fresh = createTab()
    state.activeId = fresh.id
    loadTabIntoMuya(fresh)
  } else if (state.activeId === id) {
    const next = state.tabs[Math.max(0, index - 1)]
    state.activeId = next.id
    loadTabIntoMuya(next)
  }
  renderAll()
  scheduleSessionSave()
}

async function cycleTab(step) {
  if (state.tabs.length < 2) return
  const currentIndex = state.tabs.findIndex((tab) => tab.id === state.activeId)
  const nextIndex = (currentIndex + step + state.tabs.length) % state.tabs.length
  await activateTab(state.tabs[nextIndex].id)
}

async function activateTabShortcut(key) {
  if (key === '0') {
    await activateTab(state.tabs[9]?.id)
    return
  }
  const index = Number(key) - 1
  if (index >= 0) await activateTab(state.tabs[index]?.id)
}

function setMode(mode) {
  if (!['preview', 'split', 'edit'].includes(mode)) return
  if (state.settings.preview_mode === mode) return
  if (mode === 'edit' && state.search.open) closeSearch(false)
  commitCurrentSurface()
  state.settings.preview_mode = mode
  state.sourceChanged = false
  applySettings()
  renderSource()
  updateStatus()
  void persistSettings()
}

function renderDictionarySettings() {
  if (!elements.settingsSpellcheckDictionary) return
  elements.settingsSpellcheckDictionary.replaceChildren()
  const words = Array.isArray(state.settings.spellcheck_dictionary)
    ? state.settings.spellcheck_dictionary
    : []
  if (!words.length) {
    const empty = document.createElement('span')
    empty.className = 'settings-dictionary-empty'
    empty.textContent = '暂无自定义词语'
    elements.settingsSpellcheckDictionary.append(empty)
    return
  }
  for (const word of words) {
    const item = document.createElement('span')
    item.className = 'settings-dictionary-item'
    const label = document.createElement('span')
    label.textContent = word
    const remove = document.createElement('button')
    remove.type = 'button'
    remove.textContent = '×'
    remove.title = `移除 ${word}`
    remove.addEventListener('click', () => {
      state.settings.spellcheck_dictionary = state.settings.spellcheck_dictionary.filter(
        (entry) => entry !== word
      )
      renderDictionarySettings()
      void persistSettings()
    })
    item.append(label, remove)
    elements.settingsSpellcheckDictionary.append(item)
  }
}

function renderShortcutSettings() {
  if (!elements.shortcutList) return
  elements.shortcutList.replaceChildren()
  for (const definition of shortcutDefinitions()) {
    const row = document.createElement('label')
    row.className = 'shortcut-row'
    const name = document.createElement('span')
    name.textContent = definition.label
    const input = document.createElement('input')
    input.type = 'text'
    input.readOnly = true
    input.value = shortcutFor(definition.id)
    input.dataset.shortcutId = definition.id
    input.title = '点击后按下新的快捷键；Backspace 清空'
    input.addEventListener('keydown', (event) => {
      event.preventDefault()
      if (event.key === 'Escape') {
        input.blur()
        return
      }
      const value = event.key === 'Backspace' ? '' : eventToShortcut(event)
      if (!value && event.key !== 'Backspace') return
      const conflict = shortcutDefinitions().find(
        (item) => item.id !== definition.id && shortcutFor(item.id) &&
          shortcutParts(shortcutFor(item.id)).join('+') === shortcutParts(value).join('+')
      )
      if (conflict) {
        setNotice(`快捷键已被“${conflict.label}”使用`)
        return
      }
      state.settings.keybindings[definition.id] = value
      input.value = value
      renderCommandPalette()
      void persistSettings()
    })
    row.append(name, input)
    elements.shortcutList.append(row)
  }
}

function syncImageUploaderSettings() {
  const uploadSelected = state.settings.image_insert_action === 'upload'
  const cliSelected = state.settings.image_uploader === 'cliScript'
  if (elements.settingsImageUploadOptions) {
    elements.settingsImageUploadOptions.hidden = !uploadSelected
  }
  if (elements.settingsImageUploader) {
    elements.settingsImageUploader.disabled = !uploadSelected
  }
  if (elements.settingsImageCliScript) {
    elements.settingsImageCliScript.disabled = !uploadSelected || !cliSelected
  }
}

function syncFileSortOrderOptions() {
  if (!elements.settingsFileSortOrder) return
  const options = state.settings.file_sort_by === 'title'
    ? [
        ['asc', 'A 到 Z'],
        ['desc', 'Z 到 A']
      ]
    : [
        ['asc', '较早在前'],
        ['desc', '较晚在前']
      ]
  elements.settingsFileSortOrder.replaceChildren(
    ...options.map(([value, label]) => {
      const option = document.createElement('option')
      option.value = value
      option.textContent = label
      return option
    })
  )
  elements.settingsFileSortOrder.value = state.settings.file_sort_order
}

function applyProjectTreeSort() {
  sortProjectTree(state.projectTree)
  renderSidebar()
  void persistSettings()
}

function openSettings() {
  syncThemePreferenceControls()
  elements.settingsMode.value = state.settings.preview_mode
  elements.settingsTextDirection.value = currentTextDirection()
  elements.settingsEndOfLine.value = state.settings.end_of_line
  elements.settingsDefaultEncoding.value = state.settings.default_encoding
  elements.settingsAutoGuessEncoding.checked = state.settings.auto_guess_encoding
  elements.settingsAutoNormalizeLineEndings.checked = state.settings.auto_normalize_line_endings
  elements.settingsPreferHeadingStyle.value = state.settings.prefer_heading_style
  elements.settingsFontSize.value = state.settings.font_size
  elements.settingsFontFamily.value = state.settings.editor_font_family
  elements.settingsLineHeight.value = state.settings.line_height
  elements.settingsEditorLineWidth.value = state.settings.editor_line_width
  elements.settingsCodeFontSize.value = state.settings.code_font_size
  elements.settingsCodeFontFamily.value = state.settings.code_font_family
  elements.settingsCodeBlockLineNumbers.checked = state.settings.code_block_line_numbers
  elements.settingsTrimCodeBlockEmptyLines.checked = state.settings.trim_unnecessary_code_block_empty_lines
  elements.settingsWrapCodeBlocks.checked = state.settings.wrap_code_blocks
  elements.settingsTabSize.value = state.settings.tab_size
  elements.settingsAutoPairBracket.checked = state.settings.auto_pair_bracket
  elements.settingsAutoPairMarkdown.checked = state.settings.auto_pair_markdown_syntax
  elements.settingsAutoPairQuote.checked = state.settings.auto_pair_quote
  elements.settingsHideQuickInsertHint.checked = state.settings.hide_quick_insert_hint
  elements.settingsHideLinkPopup.checked = state.settings.hide_link_popup
  elements.settingsAutoCheck.checked = state.settings.auto_check
  elements.settingsPreferLooseList.checked = state.settings.prefer_loose_list_item
  elements.settingsBulletMarker.value = state.settings.bullet_list_marker
  elements.settingsOrderDelimiter.value = state.settings.order_list_delimiter
  elements.settingsListIndentation.value = String(state.settings.list_indentation)
  elements.settingsFrontmatterType.value = state.settings.frontmatter_type
  elements.settingsSuperSubScript.checked = state.settings.super_sub_script
  elements.settingsFootnote.checked = state.settings.footnote
  elements.settingsHtmlEnabled.checked = state.settings.html_enabled
  elements.settingsGitlabCompatibility.checked = state.settings.gitlab_compatibility
  elements.settingsSequenceTheme.value = state.settings.sequence_theme
  elements.settingsPlantumlServer.value = state.settings.plantuml_server
  elements.settingsZoom.value = String(state.settings.zoom)
  elements.settingsFileSortBy.value = state.settings.file_sort_by
  syncFileSortOrderOptions()
  elements.settingsHideScrollbar.checked = state.settings.hide_scrollbar
  elements.settingsWordWrapToc.checked = state.settings.word_wrap_in_toc
  elements.settingsTreeExcludePatterns.value = state.settings.tree_path_exclude_patterns.join(', ')
  elements.settingsOpenedFilesInSidebar.checked = state.settings.opened_files_in_sidebar
  elements.settingsWatcherUsePolling.checked = state.settings.watcher_use_polling
  elements.settingsWordWrap.checked = state.settings.word_wrap
  elements.settingsSidebar.checked = state.settings.sidebar_visible
  elements.settingsTabbar.checked = state.settings.tab_bar_visible
  elements.settingsOpenFilesNewWindow.checked = state.settings.open_files_new_window
  elements.settingsOpenFoldersNewWindow.checked = state.settings.open_folders_new_window
  elements.settingsAutoSave.checked = state.settings.auto_save
  elements.settingsAutoSaveDelay.value = state.settings.auto_save_delay
  elements.settingsSearchMaxFileSize.value = state.settings.search_max_file_size
  elements.settingsSearchIncludeHidden.checked = state.settings.search_include_hidden
  elements.settingsSearchNoIgnore.checked = state.settings.search_no_ignore
  elements.settingsSearchFollowSymlinks.checked = state.settings.search_follow_symlinks
  elements.settingsRestoreSession.checked = state.settings.restore_session
  elements.settingsStartupAction.value = state.settings.startup_action
  elements.settingsStartupFolder.value = state.settings.startup_folder
  elements.settingsSpellcheck.checked = state.settings.spellcheck_enabled
  elements.settingsSpellcheckHideMarks.checked = state.settings.spellcheck_hide_marks
  elements.settingsSpellcheckHideMarks.disabled = !state.settings.spellcheck_enabled
  elements.settingsSpellcheckLanguage.value = state.settings.spellcheck_language || 'en-US'
  elements.settingsImageAction.value = state.settings.image_insert_action
  elements.settingsImageUploader.value = state.settings.image_uploader
  elements.settingsImageCliScript.value = state.settings.image_cli_script
  elements.settingsImageFolder.value = state.settings.image_folder_path
  elements.settingsImagePreferRelative.checked = state.settings.image_prefer_relative
  elements.settingsImageRelativeDirectory.value = state.settings.image_relative_directory
  syncDocumentFormatSettings()
  renderDictionarySettings()
  renderShortcutSettings()
  syncImageUploaderSettings()
  elements.settingsDialog.showModal()
}

function setMuyaPreference(key, value, forceRender = false) {
  state.settings[key] = value
  applySettings()
  applyMuyaSettings(forceRender)
  renderSource()
  void persistSettings()
}

function setEditorSetting(key, value) {
  if (key === 'font_size') {
    state.settings.font_size = Math.min(28, Math.max(12, Number(value) || 15))
  } else if (key === 'line_height') {
    state.settings.line_height = Math.min(3, Math.max(1, Number(value) || 1.6))
  } else if (key === 'code_font_size') {
    state.settings.code_font_size = Math.min(32, Math.max(8, Number(value) || 14))
  } else if (key === 'tab_size') {
    state.settings.tab_size = Math.min(8, Math.max(1, Number(value) || 4))
  } else if (key === 'editor_font_family') {
    state.settings.editor_font_family = value
  } else if (key === 'code_font_family') {
    state.settings.code_font_family = value
  } else if (key === 'editor_line_width') {
    state.settings.editor_line_width = typeof value === 'string' ? value.trim() : ''
  } else {
    return
  }
  applySettings()
  applyMuyaSettings()
  renderSource()
  void persistSettings()
}

function runEditorAction(action) {
  const sourceMode = state.settings.preview_mode === 'edit'
  if (sourceMode) {
    const codeMirror = state.codeMirror
    if (!codeMirror) return
    codeMirror.focus()
    if (action === 'select-all') codeMirror.execCommand('selectAll')
    else if (['copy', 'cut', 'paste'].includes(action)) document.execCommand(action)
    else setNotice('该段落或格式操作需要预览模式。')
    return
  }

  if (!state.muya) return
  switch (action) {
    case 'select-all':
      state.muya.selectAll()
      break
    case 'copy':
      state.muya.copyAsRich()
      break
    case 'cut':
      document.execCommand('cut')
      break
    case 'paste':
      document.execCommand('paste')
      break
    case 'paste-plain':
      void state.muya.pasteAsPlainText()
      break
    case 'copy-rich':
      state.muya.copyAsRich()
      break
    case 'copy-html':
      state.muya.copyAsHtml()
      break
    case 'copy-markdown':
      state.muya.copyAsMarkdown()
      break
    case 'duplicate':
      state.muya.duplicate()
      break
    case 'insert-before':
      state.muya.insertParagraph('before')
      break
    case 'insert-after':
      state.muya.insertParagraph('after')
      break
    case 'delete-paragraph':
      state.muya.deleteParagraph()
      break
    case 'table':
      state.muya.createTable({ rows: 2, columns: 2 })
      break
    case 'paragraph':
      state.muya.updateParagraph('paragraph')
      break
    case 'heading-1':
    case 'heading-2':
    case 'heading-3':
    case 'heading-4':
    case 'heading-5':
    case 'heading-6':
      state.muya.updateParagraph(`heading ${action.slice(-1)}`)
      break
    case 'upgrade-heading':
      state.muya.updateParagraph('upgrade heading')
      break
    case 'degrade-heading':
      state.muya.updateParagraph('degrade heading')
      break
    case 'blockquote':
      state.muya.updateParagraph('blockquote')
      break
    case 'math-block':
      state.muya.updateParagraph('mathblock')
      break
    case 'html-block':
      state.muya.updateParagraph('html')
      break
    case 'bullet-list':
      state.muya.updateParagraph('ul-bullet')
      break
    case 'ordered-list':
      state.muya.updateParagraph('ol-order')
      break
    case 'task-list':
      state.muya.updateParagraph('ul-task')
      break
    case 'code-fence':
      state.muya.updateParagraph('pre')
      break
    case 'loose-list-item':
      state.muya.updateParagraph('loose-list-item')
      break
    case 'front-matter':
      state.muya.updateParagraph('front-matter')
      break
    case 'horizontal-rule':
      state.muya.updateParagraph('hr')
      break
    default:
      if (['strong', 'em', 'u', 'sup', 'sub', 'del', 'mark', 'inline_code', 'inline_math', 'link', 'image', 'clear'].includes(action)) {
        state.muya.format(action)
      }
      break
  }
}

function applyFormat(type) {
  runEditorAction(type)
}

async function runNativeMenuAction(action) {
  const recentDocument = action.match(/^recent-document-(\d+)$/)
  if (recentDocument) {
    const path = state.settings.recent_documents?.[Number(recentDocument[1])]
    if (path) await openPath(path)
    return
  }
  const recentFolder = action.match(/^recent-folder-(\d+)$/)
  if (recentFolder) {
    const path = state.settings.recent_folders?.[Number(recentFolder[1])]
    if (path) await openFolderPath(path)
    return
  }

  switch (action) {
    case 'new-tab':
      await newTab()
      break
    case 'new-window':
      await openNewWindow()
      break
    case 'open-file':
      await openFromDialog()
      break
    case 'open-folder':
      await openFolder()
      break
    case 'quick-open':
      openQuickOpen()
      break
    case 'import-file':
      await importFile()
      break
    case 'save':
      await saveActive()
      break
    case 'save-as':
      await saveActive(true)
      break
    case 'toggle-auto-save':
      toggleAutoSave()
      break
    case 'move-file':
      await moveActiveFile()
      break
    case 'rename-file':
      await renameActiveFile()
      break
    case 'export-html':
      await exportHtml()
      break
    case 'export-pdf':
      await exportPdf()
      break
    case 'print':
      await printDocument()
      break
    case 'preferences':
      openSettings()
      break
    case 'close-tab':
      await closeTab(state.activeId)
      break
    case 'close-window':
    case 'quit':
      await quitApplication()
      break
    case 'undo':
      undo()
      break
    case 'redo':
      redo()
      break
    case 'cut':
    case 'copy':
    case 'paste':
    case 'select-all':
    case 'copy-rich':
    case 'copy-html':
    case 'paste-plain':
    case 'copy-markdown':
    case 'duplicate':
      runEditorAction(action)
      break
    case 'find':
      openSearch('search')
      break
    case 'find-next':
      moveSearch('next')
      break
    case 'find-previous':
      moveSearch('previous')
      break
    case 'replace':
      openSearch('replace')
      break
    case 'folder-search':
      openFolderSearch()
      break
    case 'reload-external':
      await reloadExternalActive()
      break
    case 'toggle-line-ending':
      toggleLineEnding()
      break
    case 'line-ending-lf':
      changeLineEnding('lf')
      break
    case 'line-ending-crlf':
      changeLineEnding('crlf')
      break
    case 'reload-images':
      reloadImages()
      break
    case 'mode-preview':
    case 'mode-split':
    case 'mode-edit':
      setMode(action.slice(5))
      break
    case 'typewriter':
    case 'focus':
      toggleViewMode(action)
      break
    case 'toggle-sidebar':
      toggleSidebar()
      break
    case 'toggle-toc':
      showToc()
      break
    case 'toggle-tabbar':
      toggleTabbar()
      break
    case 'text-direction-ltr':
      setTextDirection('ltr')
      break
    case 'text-direction-rtl':
      setTextDirection('rtl')
      break
    case 'zoom-in':
      setZoom(state.settings.zoom + 0.125)
      break
    case 'zoom-out':
      setZoom(state.settings.zoom - 0.125)
      break
    case 'zoom-reset':
      setZoom(1)
      break
    case 'minimize':
      await invoke('minimize_window')
      break
    case 'maximize':
      await invoke('toggle_maximize_window')
      break
    case 'always-on-top':
      await invoke('toggle_always_on_top')
      break
    case 'follow-system-theme':
      setFollowSystemTheme(!state.settings.follow_system_theme)
      break
    case 'fullscreen':
      await invoke('toggle_fullscreen_window')
      break
    case 'command-palette':
      openCommandPalette()
      break
    case 'inline-code':
      runEditorAction('inline_code')
      break
    case 'inline-math':
      runEditorAction('inline_math')
      break
    case 'help-reference':
      openExternalUrl('https://marktext.me/docs/markdown-syntax')
      break
    case 'help-changelog':
      openExternalUrl('https://github.com/marktext/marktext/releases')
      break
    case 'help-follow':
      openExternalUrl('https://twitter.com/marktextapp')
      break
    case 'help-support':
      openExternalUrl('https://github.com/sponsors/marktext')
      break
    case 'help-discussions':
      openExternalUrl('https://github.com/marktext/marktext/discussions')
      break
    case 'help-report':
      openExternalUrl('https://github.com/marktext/marktext/issues')
      break
    case 'help-source':
      openExternalUrl('https://github.com/marktext/marktext')
      break
    case 'help-license':
      openExternalUrl('https://github.com/marktext/marktext/blob/develop/LICENSE')
      break
    case 'help-about':
      openAboutDialog()
      break
    default:
      if (action.startsWith('theme-')) setTheme(action.slice(6))
      else runEditorAction(action)
      break
  }
}

function bindNativeMenu() {
  if (!tauri?.event?.listen) return
  void tauri.event.listen('native-menu', (event) => {
    void runNativeMenuAction(String(event.payload || ''))
  })
}

function bindSettings() {
  populateThemeModeOptions()
  elements.settingsTheme.addEventListener('change', () => {
    setTheme(elements.settingsTheme.value)
  })
  elements.settingsFollowSystemTheme.addEventListener('change', () => {
    setFollowSystemTheme(elements.settingsFollowSystemTheme.checked)
  })
  elements.settingsLightModeTheme.addEventListener('change', () => {
    setModeTheme('light_mode_theme', elements.settingsLightModeTheme.value)
  })
  elements.settingsDarkModeTheme.addEventListener('change', () => {
    setModeTheme('dark_mode_theme', elements.settingsDarkModeTheme.value)
  })
  elements.settingsCustomCss.addEventListener('change', () => {
    setCustomCss(elements.settingsCustomCss.value)
  })
  elements.settingsMode.addEventListener('change', () => setMode(elements.settingsMode.value))
  elements.settingsTextDirection.addEventListener('change', () => {
    setTextDirection(elements.settingsTextDirection.value)
  })
  elements.settingsEndOfLine.addEventListener('change', () => {
    state.settings.end_of_line = ['default', 'lf', 'crlf'].includes(elements.settingsEndOfLine.value)
      ? elements.settingsEndOfLine.value
      : 'default'
    void persistSettings()
  })
  elements.settingsDefaultEncoding.addEventListener('change', () => {
    state.settings.default_encoding = documentEncodings.includes(elements.settingsDefaultEncoding.value) &&
      elements.settingsDefaultEncoding.value !== 'utf8-bom'
      ? elements.settingsDefaultEncoding.value
      : 'utf8'
    elements.settingsDefaultEncoding.value = state.settings.default_encoding
    void persistSettings()
  })
  elements.settingsAutoGuessEncoding.addEventListener('change', () => {
    state.settings.auto_guess_encoding = elements.settingsAutoGuessEncoding.checked
    void persistSettings()
  })
  elements.settingsAutoNormalizeLineEndings.addEventListener('change', () => {
    state.settings.auto_normalize_line_endings = elements.settingsAutoNormalizeLineEndings.checked
    void persistSettings()
  })
  elements.settingsPreferHeadingStyle.addEventListener('change', () => {
    state.settings.prefer_heading_style = elements.settingsPreferHeadingStyle.value === 'setext'
      ? 'setext'
      : 'atx'
    applyMuyaSettings(true)
    void persistSettings()
  })
  elements.settingsFontSize.addEventListener('change', () => {
    setEditorSetting('font_size', elements.settingsFontSize.value)
    elements.settingsFontSize.value = state.settings.font_size
  })
  elements.settingsFontFamily.addEventListener('change', () => {
    setEditorSetting('editor_font_family', elements.settingsFontFamily.value)
  })
  elements.settingsLineHeight.addEventListener('change', () => {
    setEditorSetting('line_height', elements.settingsLineHeight.value)
    elements.settingsLineHeight.value = state.settings.line_height
  })
  elements.settingsCodeFontSize.addEventListener('change', () => {
    setEditorSetting('code_font_size', elements.settingsCodeFontSize.value)
    elements.settingsCodeFontSize.value = state.settings.code_font_size
  })
  elements.settingsCodeFontFamily.addEventListener('change', () => {
    setEditorSetting('code_font_family', elements.settingsCodeFontFamily.value)
  })
  elements.settingsCodeBlockLineNumbers.addEventListener('change', () => {
    setMuyaPreference('code_block_line_numbers', elements.settingsCodeBlockLineNumbers.checked, true)
  })
  elements.settingsTrimCodeBlockEmptyLines.addEventListener('change', () => {
    setMuyaPreference(
      'trim_unnecessary_code_block_empty_lines',
      elements.settingsTrimCodeBlockEmptyLines.checked,
      true
    )
  })
  elements.settingsWrapCodeBlocks.addEventListener('change', () => {
    setMuyaPreference('wrap_code_blocks', elements.settingsWrapCodeBlocks.checked)
  })
  elements.settingsTabSize.addEventListener('change', () => {
    setEditorSetting('tab_size', elements.settingsTabSize.value)
    elements.settingsTabSize.value = state.settings.tab_size
  })
  elements.settingsAutoPairBracket.addEventListener('change', () => {
    setMuyaPreference('auto_pair_bracket', elements.settingsAutoPairBracket.checked)
  })
  elements.settingsAutoPairMarkdown.addEventListener('change', () => {
    setMuyaPreference('auto_pair_markdown_syntax', elements.settingsAutoPairMarkdown.checked)
  })
  elements.settingsAutoPairQuote.addEventListener('change', () => {
    setMuyaPreference('auto_pair_quote', elements.settingsAutoPairQuote.checked)
  })
  elements.settingsHideQuickInsertHint.addEventListener('change', () => {
    setMuyaPreference('hide_quick_insert_hint', elements.settingsHideQuickInsertHint.checked)
  })
  elements.settingsHideLinkPopup.addEventListener('change', () => {
    setMuyaPreference('hide_link_popup', elements.settingsHideLinkPopup.checked)
  })
  elements.settingsAutoCheck.addEventListener('change', () => {
    setMuyaPreference('auto_check', elements.settingsAutoCheck.checked)
  })
  elements.settingsPreferLooseList.addEventListener('change', () => {
    setMuyaPreference('prefer_loose_list_item', elements.settingsPreferLooseList.checked)
  })
  elements.settingsBulletMarker.addEventListener('change', () => {
    setMuyaPreference('bullet_list_marker', elements.settingsBulletMarker.value)
  })
  elements.settingsOrderDelimiter.addEventListener('change', () => {
    setMuyaPreference('order_list_delimiter', elements.settingsOrderDelimiter.value)
  })
  elements.settingsListIndentation.addEventListener('change', () => {
    const value = elements.settingsListIndentation.value
    setMuyaPreference('list_indentation', ['dfm', 'tab'].includes(value) ? value : Number(value) || 1, true)
  })
  elements.settingsFrontmatterType.addEventListener('change', () => {
    setMuyaPreference('frontmatter_type', elements.settingsFrontmatterType.value)
  })
  elements.settingsSuperSubScript.addEventListener('change', () => {
    setMuyaPreference('super_sub_script', elements.settingsSuperSubScript.checked, true)
  })
  elements.settingsFootnote.addEventListener('change', () => {
    setMuyaPreference('footnote', elements.settingsFootnote.checked, true)
  })
  elements.settingsHtmlEnabled.addEventListener('change', () => {
    setMuyaPreference('html_enabled', elements.settingsHtmlEnabled.checked, true)
  })
  elements.settingsGitlabCompatibility.addEventListener('change', () => {
    setMuyaPreference('gitlab_compatibility', elements.settingsGitlabCompatibility.checked, true)
  })
  elements.settingsSequenceTheme.addEventListener('change', () => {
    setMuyaPreference('sequence_theme', elements.settingsSequenceTheme.value)
  })
  elements.settingsPlantumlServer.addEventListener('change', () => {
    setMuyaPreference('plantuml_server', elements.settingsPlantumlServer.value.trim())
  })
  elements.settingsZoom.addEventListener('change', () => {
    setZoom(elements.settingsZoom.value)
    elements.settingsZoom.value = String(state.settings.zoom)
  })
  elements.settingsFileSortBy.addEventListener('change', () => {
    state.settings.file_sort_by = ['created', 'modified', 'title'].includes(
      elements.settingsFileSortBy.value
    )
      ? elements.settingsFileSortBy.value
      : 'created'
    syncFileSortOrderOptions()
    applyProjectTreeSort()
  })
  elements.settingsFileSortOrder.addEventListener('change', () => {
    state.settings.file_sort_order = elements.settingsFileSortOrder.value === 'desc' ? 'desc' : 'asc'
    applyProjectTreeSort()
  })
  elements.settingsHideScrollbar.addEventListener('change', () => {
    state.settings.hide_scrollbar = elements.settingsHideScrollbar.checked
    applySettings()
    void persistSettings()
  })
  elements.settingsWordWrapToc.addEventListener('change', () => {
    state.settings.word_wrap_in_toc = elements.settingsWordWrapToc.checked
    applySettings()
    void persistSettings()
  })
  elements.settingsTreeExcludePatterns.addEventListener('change', () => {
    state.settings.tree_path_exclude_patterns = elements.settingsTreeExcludePatterns.value
      .split(/[,;\n]/)
      .map((pattern) => pattern.trim())
      .filter(Boolean)
    elements.settingsTreeExcludePatterns.value = state.settings.tree_path_exclude_patterns.join(', ')
    void persistSettings()
    void refreshProjectTree()
    void restartFolderWatcher()
  })
  elements.settingsOpenedFilesInSidebar.addEventListener('change', () => {
    state.settings.opened_files_in_sidebar = elements.settingsOpenedFilesInSidebar.checked
    renderSidebar()
    void persistSettings()
  })
  elements.settingsWatcherUsePolling.addEventListener('change', () => {
    state.settings.watcher_use_polling = elements.settingsWatcherUsePolling.checked
    void persistSettings()
    void restartFolderWatcher()
  })
  elements.settingsEditorLineWidth.addEventListener('change', () => {
    setEditorSetting('editor_line_width', elements.settingsEditorLineWidth.value)
    elements.settingsEditorLineWidth.value = state.settings.editor_line_width
  })
  elements.settingsWordWrap.addEventListener('change', () => {
    state.settings.word_wrap = elements.settingsWordWrap.checked
    applySettings()
    void persistSettings()
  })
  elements.settingsSidebar.addEventListener('change', () => {
    state.settings.sidebar_visible = elements.settingsSidebar.checked
    applySettings()
    void persistSettings()
  })
  elements.settingsTabbar.addEventListener('change', () => {
    state.settings.tab_bar_visible = elements.settingsTabbar.checked
    applySettings()
    void persistSettings()
  })
  elements.settingsOpenFilesNewWindow.addEventListener('change', () => {
    state.settings.open_files_new_window = elements.settingsOpenFilesNewWindow.checked
    void persistSettings()
  })
  elements.settingsOpenFoldersNewWindow.addEventListener('change', () => {
    state.settings.open_folders_new_window = elements.settingsOpenFoldersNewWindow.checked
    void persistSettings()
  })
  elements.settingsAutoSave.addEventListener('change', () => {
    setAutoSave(elements.settingsAutoSave.checked)
  })
  elements.settingsAutoSaveDelay.addEventListener('change', () => {
    state.settings.auto_save_delay = Math.min(60000, Math.max(1000, Number(elements.settingsAutoSaveDelay.value) || 5000))
    elements.settingsAutoSaveDelay.value = state.settings.auto_save_delay
    scheduleAllDirtyTabs()
    void persistSettings()
  })
  elements.settingsSearchMaxFileSize.addEventListener('change', () => {
    const value = elements.settingsSearchMaxFileSize.value.trim().toUpperCase()
    if (value && !/^\d+(?:K|M|G)?$/.test(value)) {
      setNotice('最大文件大小必须是数字，可选单位为 K、M 或 G。')
      elements.settingsSearchMaxFileSize.value = state.settings.search_max_file_size
      return
    }
    state.settings.search_max_file_size = value
    elements.settingsSearchMaxFileSize.value = value
    void persistSettings()
    if (state.folderSearch.query) scheduleFolderSearch(true)
  })
  elements.settingsSearchIncludeHidden.addEventListener('change', () => {
    state.settings.search_include_hidden = elements.settingsSearchIncludeHidden.checked
    void persistSettings()
    if (state.folderSearch.query) scheduleFolderSearch(true)
  })
  elements.settingsSearchNoIgnore.addEventListener('change', () => {
    state.settings.search_no_ignore = elements.settingsSearchNoIgnore.checked
    void persistSettings()
    if (state.folderSearch.query) scheduleFolderSearch(true)
  })
  elements.settingsSearchFollowSymlinks.addEventListener('change', () => {
    state.settings.search_follow_symlinks = elements.settingsSearchFollowSymlinks.checked
    void persistSettings()
    if (state.folderSearch.query) scheduleFolderSearch(true)
  })
  elements.settingsRestoreSession.addEventListener('change', () => {
    state.settings.restore_session = elements.settingsRestoreSession.checked
    void persistSettings()
  })
  elements.settingsStartupAction.addEventListener('change', () => {
    state.settings.startup_action = elements.settingsStartupAction.value
    void persistSettings()
  })
  elements.settingsStartupFolder.addEventListener('change', () => {
    state.settings.startup_folder = elements.settingsStartupFolder.value.trim()
    elements.settingsStartupFolder.value = state.settings.startup_folder
    void persistSettings()
  })
  elements.settingsStartupFolderPick.addEventListener('click', async () => {
    try {
      const folder = await invoke('pick_folder')
      if (folder) {
        state.settings.startup_folder = folder
        elements.settingsStartupFolder.value = folder
        void persistSettings()
      }
    } catch (error) {
      setNotice('选择启动文件夹失败: ' + (error.message || error))
    }
  })
  elements.settingsSpellcheck.addEventListener('change', () => {
    state.settings.spellcheck_enabled = elements.settingsSpellcheck.checked
    elements.settingsSpellcheckHideMarks.disabled = !state.settings.spellcheck_enabled
    applyMuyaSettings()
    void persistSettings()
  })
  elements.settingsSpellcheckHideMarks.addEventListener('change', () => {
    state.settings.spellcheck_hide_marks = elements.settingsSpellcheckHideMarks.checked
    applyMuyaSettings()
    void persistSettings()
  })
  elements.settingsSpellcheckLanguage.addEventListener('change', () => {
    state.settings.spellcheck_language = elements.settingsSpellcheckLanguage.value
    applyMuyaSettings()
    void persistSettings()
  })
  elements.settingsSpellcheckWordAdd.addEventListener('click', () => {
    const word = elements.settingsSpellcheckWord.value.trim()
    if (!word) return
    const words = Array.isArray(state.settings.spellcheck_dictionary)
      ? state.settings.spellcheck_dictionary
      : []
    if (!words.includes(word)) {
      state.settings.spellcheck_dictionary = [...words, word].sort((a, b) => a.localeCompare(b))
      renderDictionarySettings()
      void persistSettings()
    }
    elements.settingsSpellcheckWord.value = ''
    elements.settingsSpellcheckWord.focus()
  })
  elements.settingsSpellcheckWord.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    elements.settingsSpellcheckWordAdd.click()
  })
  elements.shortcutsReset.addEventListener('click', () => {
    state.settings.keybindings = { ...DEFAULT_KEYBINDINGS }
    renderShortcutSettings()
    renderCommandPalette()
    void persistSettings()
    setNotice('已恢复默认快捷键')
  })
  elements.settingsImageAction.addEventListener('change', () => {
    state.settings.image_insert_action = elements.settingsImageAction.value
    syncImageUploaderSettings()
    void persistSettings()
  })
  elements.settingsImageUploader.addEventListener('change', () => {
    state.settings.image_uploader = elements.settingsImageUploader.value
    syncImageUploaderSettings()
    void persistSettings()
  })
  elements.settingsImageCliScript.addEventListener('change', () => {
    state.settings.image_cli_script = elements.settingsImageCliScript.value.trim()
    elements.settingsImageCliScript.value = state.settings.image_cli_script
    void persistSettings()
  })
  elements.settingsImageFolder.addEventListener('change', () => {
    state.settings.image_folder_path = elements.settingsImageFolder.value.trim()
    elements.settingsImageFolder.value = state.settings.image_folder_path
    void persistSettings()
  })
  elements.settingsImageFolderPick.addEventListener('click', async () => {
    try {
      const folder = await invoke('pick_folder')
      if (folder) {
        state.settings.image_folder_path = folder
        elements.settingsImageFolder.value = folder
        void persistSettings()
      }
    } catch (error) {
      setNotice('选择图片目录失败: ' + (error.message || error))
    }
  })
  elements.settingsImagePreferRelative.addEventListener('change', () => {
    state.settings.image_prefer_relative = elements.settingsImagePreferRelative.checked
    void persistSettings()
  })
  elements.settingsImageRelativeDirectory.addEventListener('change', () => {
    state.settings.image_relative_directory =
      elements.settingsImageRelativeDirectory.value.trim() || 'assets'
    elements.settingsImageRelativeDirectory.value = state.settings.image_relative_directory
    void persistSettings()
  })
  elements.settingsEncoding.addEventListener('change', () => {
    changeDocumentEncoding(elements.settingsEncoding.value)
  })
  elements.settingsLineEnding.addEventListener('change', () => {
    changeLineEnding(elements.settingsLineEnding.value)
  })
  elements.settingsTrailingNewline.addEventListener('change', () => {
    changeTrailingNewline(elements.settingsTrailingNewline.value)
  })
}

function bindExportDialog() {
  exportField('export-cancel')?.addEventListener('click', () => elements.exportDialog.close())
  elements.exportForm?.addEventListener('submit', (event) => {
    event.preventDefault()
    const type = state.exportType
    if (!type) return
    const options = readExportSettings()
    state.exportSettings = options
    saveExportSettings(options)
    elements.exportDialog.close()
    state.exportType = null
    void performExport(type, options)
  })
  elements.exportDialog?.addEventListener('cancel', () => {
    state.exportType = null
  })
  elements.exportDialog?.addEventListener('close', () => {
    state.exportType = null
  })
  ;['export-page-size', 'export-overwrite-font', 'export-header-type', 'export-footer-type', 'export-header-footer-customize'].forEach((id) => {
    exportField(id)?.addEventListener('change', () => syncExportDialog(true))
  })
}

function bindFormatToolbar() {
  document.querySelectorAll('[data-format]').forEach((button) => {
    button.addEventListener('mousedown', (event) => event.preventDefault())
    button.addEventListener('click', () => applyFormat(button.dataset.format))
  })
  document.querySelectorAll('[data-setting]').forEach((control) => {
    control.addEventListener('change', () => setEditorSetting(control.dataset.setting, control.value))
  })
}

function bindSidebar() {
  elements.openedFilesToggle?.addEventListener('click', toggleOpenedFilesSection)
  elements.openedFilesSaveAll?.addEventListener('click', () => void saveAllTabs())
  elements.openedFilesCloseAll?.addEventListener('click', () => void closeAllTabs())

  elements.sidebarTabs.forEach((button) => {
    button.addEventListener('click', () => {
      state.sidebarTab = button.dataset.sidebarTab
      renderSidebar()
    })
  })

  elements.folderSearchInput.addEventListener('input', () => {
    state.folderSearch.query = elements.folderSearchInput.value
    scheduleFolderSearch()
  })
  elements.folderSearchInput.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    scheduleFolderSearch(true)
  })
  elements.folderSearchExclusions.addEventListener('input', () => {
    state.folderSearch.exclusions = elements.folderSearchExclusions.value
    persistFolderSearchSettings()
    scheduleFolderSearch()
  })
  document.querySelectorAll('[data-folder-search-option]').forEach((button) => {
    button.addEventListener('click', () => {
      const option = button.dataset.folderSearchOption
      state.folderSearch[option] = !state.folderSearch[option]
      scheduleFolderSearch(true)
    })
  })
  document.querySelectorAll('[data-folder-search-action]').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.dataset.folderSearchAction === 'clear') clearFolderSearch()
    })
  })

  elements.folderName.addEventListener('contextmenu', (event) => {
    if (state.projectTree) showSidebarContextMenu(event, state.projectTree.path, 'folder')
  })
  elements.fileList.addEventListener('contextmenu', (event) => {
    if (event.target !== elements.fileList || !state.projectTree) return
    showSidebarContextMenu(event, state.projectTree.path, 'folder')
  })
  elements.sidebarContextMenu?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-context-action]')
    if (!button || button.disabled) return
    void runSidebarContextAction(button.dataset.contextAction)
  })
  document.addEventListener('pointerdown', (event) => {
    if (!elements.sidebarContextMenu?.hidden && !elements.sidebarContextMenu.contains(event.target)) {
      closeSidebarContextMenu()
    }
  })
  window.addEventListener('resize', closeSidebarContextMenu)
}

function bindTabContextMenu() {
  elements.tabContextMenu?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-tab-context-action]')
    if (!button || button.disabled) return
    void runTabContextAction(button.dataset.tabContextAction)
  })
  document.addEventListener('pointerdown', (event) => {
    if (!elements.tabContextMenu?.hidden && !elements.tabContextMenu.contains(event.target)) {
      closeTabContextMenu()
    }
  })
  window.addEventListener('resize', closeTabContextMenu)
}

function bindEditorContextMenu() {
  elements.editorContextMenu?.addEventListener('mousedown', (event) => event.preventDefault())
  elements.editorContextMenu?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-editor-context-action]')
    if (!button || button.disabled) return
    runEditorContextAction(button.dataset.editorContextAction)
  })
  document.addEventListener('contextmenu', showEditorContextMenu)
  document.addEventListener('pointerdown', (event) => {
    if (!elements.editorContextMenu?.hidden && !elements.editorContextMenu.contains(event.target)) {
      closeEditorContextMenu()
    }
  })
  window.addEventListener('resize', closeEditorContextMenu)
}

function bindCommandPalette() {
  elements.commandInput.addEventListener('input', () => {
    state.commandPalette.query = elements.commandInput.value
    state.commandPalette.selected = 0
    renderCommandPalette()
  })
  elements.commandInput.addEventListener('keydown', handleCommandKeydown)
  elements.commandForm.addEventListener('submit', (event) => {
    event.preventDefault()
    const command = availableCommands()[state.commandPalette.selected]
    if (command) void executeCommand(command)
  })
  elements.commandDialog.addEventListener('close', () => {
    state.commandPalette.open = false
  })
  elements.quickOpenInput.addEventListener('input', () => {
    state.quickOpen.query = elements.quickOpenInput.value
    state.quickOpen.selected = 0
    renderQuickOpen()
  })
  elements.quickOpenInput.addEventListener('keydown', handleQuickOpenKeydown)
  elements.quickOpenForm.addEventListener('submit', (event) => {
    event.preventDefault()
    void openQuickOpenResult()
  })
  elements.quickOpenDialog.addEventListener('close', () => {
    state.quickOpen.open = false
  })
}

function bindSearch() {
  elements.searchInput.addEventListener('input', () => {
    state.search.query = elements.searchInput.value
    runSearch()
  })
  elements.searchInput.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    moveSearch(event.shiftKey ? 'previous' : 'next')
  })
  elements.replaceInput.addEventListener('input', () => {
    state.search.replace = elements.replaceInput.value
  })
  elements.replaceInput.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    replaceSearch(true)
  })

  document.querySelectorAll('[data-search-option]').forEach((button) => {
    button.addEventListener('click', () => {
      const option = button.dataset.searchOption
      state.search[option] = !state.search[option]
      runSearch()
    })
  })

  document.querySelectorAll('[data-search-action]').forEach((button) => {
    button.addEventListener('click', () => {
      switch (button.dataset.searchAction) {
        case 'toggle':
          toggleSearchType()
          break
        case 'previous':
          moveSearch('previous')
          break
        case 'next':
          moveSearch('next')
          break
        case 'replace-all':
          replaceSearch(false)
          break
        case 'replace-one':
          replaceSearch(true)
          break
        case 'close':
          closeSearch()
          break
      }
    })
  })
}

function bindToolbar() {
  if (elements.menuButton) elements.menuButton.onclick = () => toggleMenu()
  elements.appMenu?.addEventListener('click', (event) => {
    const recent = event.target.closest('[data-recent-path]')
    const recentAction = event.target.closest('[data-recent-action]')
    if (recent) {
      setMenuOpen(false)
      if (recent.dataset.recentKind === 'folder') void openFolderPath(recent.dataset.recentPath)
      else void openPath(recent.dataset.recentPath)
      return
    }
    if (recentAction?.dataset.recentAction === 'clear') {
      setMenuOpen(false)
      clearRecentPaths()
    }
  })
  document.querySelectorAll('[data-action]').forEach((button) => {
    button.addEventListener('click', async () => {
      const action = button.dataset.action
      setMenuOpen(false)
      switch (action) {
        case 'new':
          await newTab()
          break
        case 'new-window':
          await openNewWindow()
          break
        case 'open':
          await openFromDialog()
          break
        case 'save':
          await saveActive()
          break
        case 'save-as':
          await saveActive(true)
          break
        case 'move-file':
          await moveActiveFile()
          break
        case 'rename-file':
          await renameActiveFile()
          break
        case 'toggle-auto-save':
          toggleAutoSave()
          break
        case 'export-html':
          await exportHtml()
          break
        case 'export-pdf':
          await exportPdf()
          break
        case 'print':
          await printDocument()
          break
        case 'reload-images':
          reloadImages()
          break
        case 'toggle-line-ending':
          toggleLineEnding()
          break
        case 'replace':
          openSearch('replace')
          break
        case 'folder-search':
          openFolderSearch()
          break
        case 'command-palette':
          openCommandPalette()
          break
        case 'undo':
          undo()
          break
        case 'redo':
          redo()
          break
        case 'open-folder':
          await openFolder()
          break
        case 'import':
          await importFile()
          break
        case 'toggle-sidebar':
          toggleSidebar()
          break
        case 'toggle-toc':
          showToc()
          break
        case 'toggle-tabbar':
          toggleTabbar()
          break
        case 'text-direction-ltr':
          setTextDirection('ltr')
          break
        case 'text-direction-rtl':
          setTextDirection('rtl')
          break
        case 'zoom-in':
          setZoom(state.settings.zoom + 0.125)
          break
        case 'zoom-out':
          setZoom(state.settings.zoom - 0.125)
          break
        case 'zoom-reset':
          setZoom(1)
          break
        case 'minimize':
          await invoke('minimize_window')
          break
        case 'toggle-maximize':
          await invoke('toggle_maximize_window')
          break
        case 'always-on-top':
          await invoke('toggle_always_on_top')
          break
        case 'fullscreen':
          await invoke('toggle_fullscreen_window')
          break
        case 'find':
          openSearch('search')
          break
        case 'settings':
          openSettings()
          break
        case 'quit':
          await quitApplication()
          break
      }
    })
  })

  document.querySelectorAll('button[data-mode]').forEach((button) => {
    button.addEventListener('click', () => {
      setMenuOpen(false)
      setMode(button.dataset.mode)
    })
  })
  document.querySelectorAll('[data-view-action]').forEach((button) => {
    button.addEventListener('click', () => {
      setMenuOpen(false)
      toggleViewMode(button.dataset.viewAction)
    })
  })
  document.querySelectorAll('[data-muya-action]').forEach((button) => {
    button.addEventListener('click', () => {
      setMenuOpen(false)
      runEditorAction(button.dataset.muyaAction)
    })
  })
  document.addEventListener('pointerdown', (event) => {
    if (!state.menuOpen || elements.appMenu?.contains(event.target) || elements.menuButton?.contains(event.target)) {
      return
    }
    setMenuOpen(false)
  })
}

function bindEditor() {
  elements.editor.addEventListener('input', () => {
    if (state.codeMirror) return
    const tab = activeTab()
    if (!tab) return
    tab.content = elements.editor.value
    tab.dirty = true
    state.sourceChanged = true
    renderTabs()
    updateStatus()
    scheduleSourceSync()
    scheduleSessionSave()
  })
  elements.editor.addEventListener('keydown', (event) => {
    if (state.codeMirror) return
    if (event.key !== 'Tab') return
    event.preventDefault()
    const start = elements.editor.selectionStart
    const end = elements.editor.selectionEnd
    elements.editor.setRangeText(' '.repeat(Number(state.settings.tab_size) || 4), start, end, 'end')
    elements.editor.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

function bindShortcuts() {
  window.addEventListener('keydown', async (event) => {
    const key = event.key.toLowerCase()
    if (!elements.tabContextMenu?.hidden && key === 'escape') {
      event.preventDefault()
      closeTabContextMenu()
      return
    }
    if (state.menuOpen && key === 'escape') {
      event.preventDefault()
      setMenuOpen(false)
      return
    }
    if (state.quickOpen.open) {
      if (key === 'escape') {
        event.preventDefault()
        closeQuickOpen()
      }
      return
    }
    if (state.commandPalette.open) {
      if (key === 'escape') {
        event.preventDefault()
        closeCommandPalette()
      }
      return
    }
    if (state.search.open && key === 'escape') {
      event.preventDefault()
      closeSearch()
      return
    }
    const definition = shortcutDefinitions().find((item) =>
      eventMatchesShortcut(event, shortcutFor(item.id))
    )
    if (definition) {
      event.preventDefault()
      await definition.run()
      return
    }
    if (event.ctrlKey && !event.altKey && /^[0-9]$/.test(key)) {
      event.preventDefault()
      await activateTabShortcut(key)
      return
    }
    if (event.ctrlKey && !event.altKey && (key === '+' || key === '=')) {
      event.preventDefault()
      setZoom(state.settings.zoom + 0.125)
      return
    }
    if (event.ctrlKey && !event.altKey && key === '-') {
      event.preventDefault()
      setZoom(state.settings.zoom - 0.125)
    }
  })
}

async function bootstrap() {
  registerMuyaPlugins()
  bindToolbar()
  bindNativeMenu()
  setMenuOpen(false)
  bindSettings()
  bindExportDialog()
  bindFormatToolbar()
  bindSidebar()
  bindTabContextMenu()
  bindEditorContextMenu()
  bindCommandPalette()
  bindSearch()
  bindEditor()
  bindShortcuts()
  await bindFolderWatcher()
  await bindDropHandling()

  try {
    state.settings = { ...defaultSettings, ...(await invoke('load_settings')) }
    state.settings.follow_system_theme = state.settings.follow_system_theme === true
    state.settings.theme = validTheme(state.settings.theme, 'dark')
    state.settings.light_mode_theme = validTheme(state.settings.light_mode_theme, 'light')
    state.settings.dark_mode_theme = validTheme(state.settings.dark_mode_theme, 'dark')
    state.settings.custom_css = typeof state.settings.custom_css === 'string'
      ? state.settings.custom_css
      : ''
    state.settings.zoom = clampZoom(state.settings.zoom)
    state.settings.text_direction = state.settings.text_direction === 'rtl' ? 'rtl' : 'ltr'
    state.settings.end_of_line = ['default', 'lf', 'crlf'].includes(state.settings.end_of_line)
      ? state.settings.end_of_line
      : 'default'
    state.settings.default_encoding = documentEncodings.includes(state.settings.default_encoding) &&
      state.settings.default_encoding !== 'utf8-bom'
      ? state.settings.default_encoding
      : 'utf8'
    state.settings.auto_guess_encoding = state.settings.auto_guess_encoding !== false
    state.settings.auto_normalize_line_endings = state.settings.auto_normalize_line_endings === true
    state.settings.prefer_heading_style = state.settings.prefer_heading_style === 'setext'
      ? 'setext'
      : 'atx'
    state.settings.file_sort_by = ['created', 'modified', 'title'].includes(state.settings.file_sort_by)
      ? state.settings.file_sort_by
      : 'created'
    state.settings.file_sort_order = state.settings.file_sort_order === 'desc' ? 'desc' : 'asc'
    state.settings.tree_path_exclude_patterns = Array.isArray(state.settings.tree_path_exclude_patterns)
      ? state.settings.tree_path_exclude_patterns
        .filter((pattern) => typeof pattern === 'string')
        .map((pattern) => pattern.trim())
        .filter(Boolean)
      : []
    state.settings.opened_files_in_sidebar = state.settings.opened_files_in_sidebar !== false
    state.settings.watcher_use_polling = state.settings.watcher_use_polling === true
    state.settings.search_max_file_size = typeof state.settings.search_max_file_size === 'string'
      ? state.settings.search_max_file_size.trim().toUpperCase()
      : ''
    state.settings.search_include_hidden = state.settings.search_include_hidden === true
    state.settings.search_no_ignore = state.settings.search_no_ignore === true
    state.settings.search_follow_symlinks = state.settings.search_follow_symlinks !== false
    state.folderSearch.exclusions = state.settings.search_exclusions || ''
    state.settings.recent_documents = Array.isArray(state.settings.recent_documents)
      ? state.settings.recent_documents
      : []
    state.settings.recent_folders = Array.isArray(state.settings.recent_folders)
      ? state.settings.recent_folders
      : []
    state.settings.restore_session = state.settings.restore_session !== false
    state.settings.startup_action = ['restore', 'last-folder', 'folder', 'blank'].includes(
      state.settings.startup_action
    )
      ? state.settings.startup_action
      : 'restore'
    state.settings.startup_folder = typeof state.settings.startup_folder === 'string'
      ? state.settings.startup_folder
      : ''
    state.settings.keybindings = {
      ...DEFAULT_KEYBINDINGS,
      ...(state.settings.keybindings && typeof state.settings.keybindings === 'object'
        ? state.settings.keybindings
        : {})
    }
    state.settings.spellcheck_dictionary = Array.isArray(state.settings.spellcheck_dictionary)
      ? state.settings.spellcheck_dictionary.filter((word) => typeof word === 'string' && word.trim())
      : []
    state.settings.spellcheck_language =
      SPELLCHECK_LANGUAGES.some(([value]) => value === state.settings.spellcheck_language)
        ? state.settings.spellcheck_language
        : 'en-US'
    state.settings.line_height = Math.min(3, Math.max(1, Number(state.settings.line_height) || 1.6))
    state.settings.code_font_size = Math.min(32, Math.max(8, Number(state.settings.code_font_size) || 14))
    state.settings.tab_size = [1, 2, 3, 4, 8].includes(Number(state.settings.tab_size))
      ? Number(state.settings.tab_size)
      : 4
    state.settings.list_indentation = ['dfm', 'tab'].includes(state.settings.list_indentation)
      ? state.settings.list_indentation
      : [1, 2, 3, 4].includes(Number(state.settings.list_indentation))
        ? Number(state.settings.list_indentation)
        : 1
    state.settings.bullet_list_marker = ['-', '*', '+'].includes(state.settings.bullet_list_marker)
      ? state.settings.bullet_list_marker
      : '-'
    state.settings.order_list_delimiter = ['.', ')'].includes(state.settings.order_list_delimiter)
      ? state.settings.order_list_delimiter
      : '.'
    state.settings.frontmatter_type = ['-', '+', ';', '{'].includes(state.settings.frontmatter_type)
      ? state.settings.frontmatter_type
      : '-'
    state.settings.sequence_theme = state.settings.sequence_theme === 'simple' ? 'simple' : 'hand'
    state.settings.plantuml_server = typeof state.settings.plantuml_server === 'string'
      ? state.settings.plantuml_server
      : 'https://www.plantuml.com/plantuml'
    state.settings.image_insert_action = ['folder', 'path', 'upload'].includes(
      state.settings.image_insert_action
    )
      ? state.settings.image_insert_action
      : 'folder'
    state.settings.image_uploader = ['picgo', 'cliScript'].includes(state.settings.image_uploader)
      ? state.settings.image_uploader
      : 'picgo'
    state.settings.image_cli_script = typeof state.settings.image_cli_script === 'string'
      ? state.settings.image_cli_script
      : ''
  } catch (error) {
    setNotice(`读取设置失败: ${error.message || error}`)
  }

  registerSystemThemeListener()
  applySettings()

  let initialDocuments = []
  try {
    initialDocuments = (await invoke('initial_documents', documentReadOptions())) || []
  } catch (error) {
    setNotice(`读取启动文档失败: ${error.message || error}`)
  }

  let startupPath = null
  try {
    startupPath = await invoke('startup_path')
  } catch (error) {
    setNotice(`读取新窗口启动路径失败: ${error.message || error}`)
  }
  let startupFolder = null
  if (startupPath) {
    try {
      const kind = await invoke('path_kind', { path: startupPath })
      if (kind === 'folder') {
        startupFolder = startupPath
      } else if (kind === 'file') {
        initialDocuments = [await invoke('read_document_command', {
          path: startupPath,
          ...documentReadOptions()
        })]
      }
    } catch (error) {
      setNotice(`读取启动路径失败: ${error.message || error}`)
    }
  }

  let restored = false
  if (!initialDocuments.length && !startupPath) {
    if (state.settings.startup_action === 'restore' && state.settings.restore_session) {
      restored = await restoreSession()
    } else if (state.settings.startup_action === 'last-folder') {
      startupFolder = state.settings.recent_folders[0] || null
    } else if (state.settings.startup_action === 'folder') {
      startupFolder = state.settings.startup_folder || null
    }
  }
  if (!restored) {
    if (initialDocuments.length) {
      for (const document of initialDocuments) createDocumentTab(document)
      state.activeId = state.tabs[0].id
    } else {
      const tab = createTab()
      state.activeId = tab.id
    }
  }
  const tab = activeTab()
  state.initializing = true
  mountMuya(tab.content)
  mountCodeMirror(tab.content)
  renderAll()
  await waitForPaint()
  state.initializing = false
  state.sessionReady = true
  if (startupFolder) {
    await openFolderPath(startupFolder, { remember: false, quiet: true, newWindow: false })
  }
  scheduleSessionSave()
  startFileMonitor()
}

void bootstrap()
