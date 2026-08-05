# MarkText Lite

MarkText Lite is a Windows-only Markdown editor built with Rust, Tauri 2, and
the Windows WebView2 runtime. It does not package Electron or a private
Chromium runtime. The existing Electron MarkText application remains under
packages/desktop.

## Current scope

The Tauri version restores the core MarkText workflow while keeping the
native shell small:

- Multiple document tabs with dirty-state indicators.
- Tab context actions matching MarkText: close the current, other, saved, or
  all tabs; rename a saved tab; copy its path; and show it in Windows Explorer.
  Tabs can also be closed with the middle mouse button, reordered by dragging,
  and a plus button creates a new tab.
- Recent Markdown files and project folders, with a clearable recent list.
- Session restoration for open tabs, active tab, opened folder, and unsaved
  document content; it can be disabled in settings.
- New, open, save, save as, close, and quit actions.
- Unsaved-change confirmation before closing or creating another document.
- Muya WYSIWYG editing as the default preview mode, with code-only and split
  modes available as explicit switches.
- MarkText-style typewriter mode and focus mode in preview/split views; focus
  mode uses Muya's active-block dimming and typewriter mode keeps the caret
  near the viewport center.
- Code mode uses CodeMirror 5 with Markdown/GFM syntax highlighting, line
  numbers, active-line highlighting, bracket pairing, configurable wrapping,
  and configurable trimming of code-block boundary blank lines; the TOC can
  locate headings in the source editor.
- Direct Chinese and other Unicode input in the rendered editing surface.
- MarkText-style inline formatting, including bold, italic, underline,
  strikethrough, highlight, superscript, subscript, inline code, links, and
  images. The preview editor also exposes MarkText-style right-click actions
  for paragraph insertion, cut/copy/paste, rich-text/HTML copy, and plain-text
  paste; copy actions are disabled when there is no text selection.
- Local image resource handling: copy images to the configured image directory
  or keep their original path; pasted data URLs are written as image files,
  duplicate names receive -1/-2 suffixes, and saved documents can use a
  relative assets/ path. HTTP, HTTPS, and file:// references remain unchanged.
- Cloud image upload through the original MarkText-compatible PicGo command or
  a user-configured CLI script. PicGo runs `picgo u <image>`, while a custom
  script receives the image path as its first argument and must print an
  HTTP(S) image URL.
- Muya editing behavior for Markdown/GFM blocks, tables, task lists, code
  blocks with language selection, footnotes, math, diagrams, emoji, undo,
  redo, quick insert, Front Matter, HTML blocks, loose-list toggling, and
  paragraph tools.
- Editor-wide font family and size controls, with persistent settings.
- Recursive folder sidebar that shows Markdown files, skips hidden and
  non-Markdown entries, keeps directories in natural-name order, and sorts
  files by creation time, modification time, or filename in ascending or
  descending order. The selected order is persistent, survives external tree
  refreshes, supports collapsing each directory, and opens files in tabs.
  File-tree exclusions accept comma-separated glob patterns against file names
  or relative paths. An optional opened-files section can be collapsed or
  hidden and provides save-all and close-all actions.
- Sidebar context actions matching MarkText: create Markdown files and
  directories, copy, cut, paste, rename, move entries to the Windows Recycle
  Bin, and show an entry in Windows Explorer. Operations stay inside the
  opened project root, and directory copy is recursive.
- Sidebar file/TOC switcher; the TOC follows heading levels and scrolls to the
  selected heading in the preview.
- Heading hover controls copy the matching GitHub-style `#anchor` link to the
  Windows clipboard.
- In-document search and replace in preview/split modes: Ctrl+F, Ctrl+H,
  previous/next match, case sensitivity, whole-word matching, regular
  expressions, replace-current, and replace-all.
- Folder search in the sidebar: recursive Markdown/TXT search with Chinese
  text, case sensitivity, whole-word matching, regular expressions, comma-
  separated glob exclusions, configurable maximum file size, hidden-file and
  ignore-file handling, optional symbolic-link traversal, result previews, and
  opening the matching file at its source line in code mode.
- Styled self-contained HTML export with Muya's rendered Markdown, inline
  styles, diagrams, math, code blocks, and Chinese text.
- Export settings persist in the WebView2 profile: HTML title, Academic/Liber
  themes, optional font override, font size and line height, heading numbering,
  Front Matter visibility, and `[TOC]` title/top-heading behavior.
- Windows WebView2 PDF export with a temporary print surface, plus system
  printing through the same rendered document surface.
- PDF and print settings include standard or custom paper size, landscape
  orientation, millimeter margins, and one- or three-column headers and
  footers with optional borders and font sizing.
- MarkText built-in light/dark themes, editor font size and maximum width, word
  wrap, hidden scrollbars, TOC text wrapping, sidebar visibility, and tab bar
  visibility, interface zoom, and persistent settings.
- Optional system-theme following selects independent light and dark themes,
  updates the active theme when WebView2's `prefers-color-scheme` changes, and
  keeps the native Windows theme menu synchronized. Custom CSS is applied from
  a separate style element and can be cleared from settings.
- Basic spell-check enable/disable and error-mark visibility controls, using
  the Windows WebView2 dictionary integration.
- Compact single-row toolbar with the current document title, preview/split/code
  mode switcher, and an application menu for export, print, focus, window, and
  other less-frequent commands.
- Native Windows menus for file, edit, paragraph, format, window, theme, view,
  and help commands; menu events are forwarded to the same Muya and Tauri
  actions used by the toolbar and command palette. Theme selection, automatic
  saving, line-ending switching, image-cache reload, current-document move and
  rename, and always-on-top are available from the native menu. Paragraph and
  inline-format checks, source-mode enablement, line-ending radio checks, and
  recent-document/recent-folder entries track the active editor state.
- Command palette with searchable file, edit, view, zoom, and window commands.
- Pandoc-backed import for HTML, DOCX, ODT, LaTeX, RST, Org, Wiki, Textile,
  OPML, and EPUB files; imported content opens as a new unsaved Markdown tab.
- Ctrl+N, Ctrl+O, Ctrl+S, Ctrl+P, Ctrl+Shift+S, and Ctrl+Q shortcuts.
- MarkText Windows shortcuts for command palette, source mode, typewriter/focus
  modes, sidebar/TOC/tab bar, tab cycling, zoom, fullscreen, and tab closing.
- Command-line opening of multiple existing Markdown files.
- Dropping Markdown/TXT files or folders from Windows Explorer opens them in
  tabs or in the project sidebar. Dropping a supported Pandoc file imports it
  into a new unsaved tab.
- Chinese UI text and a CSS font stack beginning with Microsoft YaHei.
- Document encoding detection and preservation for UTF-8, UTF-8 BOM, UTF-16
  LE/BE, GB18030/GBK, Shift JIS, and Windows-1252, plus LF/CRLF preservation.
- File-read preferences match MarkText's document workflow: new documents can
  choose a default encoding and line ending, opening can disable automatic
  encoding guessing or normalize line endings to LF, and new headings can use
  ATX or Setext syntax.
- Per-document trailing-newline modes matching MarkText: preserve the source,
  remove all trailing newlines, or ensure exactly one newline when saving.
- Configurable delayed auto-save, file fingerprint monitoring, external-change
  indicators, reload-from-disk, and confirmation before overwriting external
  edits.

Search and replacement use Muya's document model, so matches and edits remain
consistent with the rendered Markdown and the source-mode text. Search is
available while the WYSIWYG preview or split view is active; code mode remains
an independent source-editing surface.

Folder search runs in the Rust/Tauri filesystem boundary, searches only
Markdown and TXT extensions, and applies explicit exclusions to relative paths
or file names. By default it follows MarkText's search defaults: hidden paths
are skipped, `.gitignore`/`.ignore` rules are respected, and symbolic links are
followed. The settings dialog can include hidden paths, disable ignore rules,
stop following links, or limit the maximum file size with bytes or K/M/G
units. Results are displayed in the sidebar and open the selected document in
a tab; when code mode is active, the matching source line is selected.

The opened project root is watched by the Rust/Tauri filesystem boundary.
External additions, removals, renames, and directory changes trigger a
debounced sidebar tree refresh. Native Windows watching is the default; the
settings dialog can switch to a 500 ms polling watcher for network folders.
File-tree exclusions are applied to both the initial tree and watcher events.
File operations from the sidebar use the same root boundary, reject path
traversal and symlinks, and require a frontend confirmation before moving an
entry to the Windows Recycle Bin.

The original Electron desktop package under `packages/desktop` is unchanged.
Lite reuses the repository's TypeScript `@muyajs/core` engine through a Vite
frontend, while Rust/Tauri continues to own the Windows window and filesystem
boundary. Local image insertion is handled at the Rust/Tauri filesystem
boundary. The default image directory is the application configuration
directory's images subdirectory when no directory is configured. Relative
image copies use assets/ beside a saved document by default. Import uses a
 system Pandoc executable, or the file configured by MARKTEXT_PANDOC. Cloud
 upload uses only an external PicGo or user CLI process, so no cloud SDK or
 bundled network client is added. Spell-check language selection is applied to
 the WebView2 editor, while custom dictionary entries are persisted in Lite
 settings. HTML export is generated by Muya and written as UTF-8. Export
 settings are stored in the WebView2 profile and reused by later HTML, PDF,
 and print operations.
The Lite shell keeps frequent editing actions in a single toolbar row and
places export, print, focus, window, and other infrequent actions in a grouped
application menu. The menu closes when an action is chosen or when focus moves
outside it; the preview, split, and code switches remain directly available.
The Windows native menu provides the same command groups at the OS menu bar;
its events are delivered to the active WebView2 editor. The native theme and
help submenus mirror the original MarkText application menu; help links open
in the system browser and the About entry uses the Lite dialog.
PDF export calls the Windows WebView2
`PrintToPdf` API, while printing opens the system print flow after temporarily
showing the rendered export surface.

Muya's advanced feature set and CodeMirror increase the frontend bundle size
compared with the former hand-written renderer. The current production
frontend is roughly 10 MiB and the embedded release executable is roughly
16.4 MiB; this is the intentional tradeoff for restoring the original editor
behavior without bringing Electron back.

## Build on Windows

The build requires the Rust MSVC toolchain, Visual Studio C++ Build Tools, and
the Windows SDK. The verified local toolchain is installed on D:

- Rust stable x86_64-pc-windows-msvc
- Visual Studio developer environment:
  D:\Visual Studio\Common7\Tools\VsDevCmd.bat
- Windows SDK 10.0.26100.0

From PowerShell, load the Visual Studio developer environment, install only
the Lite/Muya workspace dependencies, build the frontend, and then run Cargo:

~~~powershell
pnpm install --frozen-lockfile --ignore-scripts --filter marktext-lite...
pnpm --dir packages/marktext-lite build
cmd.exe /d /s /c 'call "D:\Visual Studio\Common7\Tools\VsDevCmd.bat" -arch=x64 -host_arch=x64 && cargo build --release --locked --manifest-path "D:\python_code\marktext-develop\packages\marktext-lite\src-tauri\Cargo.toml"'
~~~

The executable is written to
packages/marktext-lite/src-tauri/target/release/marktext-lite.exe.

To open an existing Markdown file:

~~~powershell
packages\marktext-lite\src-tauri\target\release\marktext-lite.exe docs\i18n\README-zh_cn.md
~~~

## GitHub Actions

`.github/workflows/marktext-lite.yml` installs the filtered Lite/Muya
workspace, builds the Vite frontend, builds the Windows x64 executable in
GitHub Actions, and uploads it as the `marktext-lite-windows-x64` artifact. It
does not publish a GitHub Release by itself. The Rust lockfile includes the
WebView2 COM bindings used for Windows PDF output.
