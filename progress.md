## 2026-08-04 - Task: create Windows-native MarkText Lite MVP

### What was done

Created an independent native Windows Markdown editor under
`packages/marktext-lite`. The first version uses Rust with `eframe`, has no
Electron or embedded browser engine, and provides source editing, delayed live
preview, new/open/save/save-as, unsaved-change confirmation, light/dark theme
switching, keyboard shortcuts, and command-line file opening. The existing
Electron application under `packages/desktop` was left unchanged.

### Testing

- `cargo fmt --manifest-path packages/marktext-lite/Cargo.toml -- --check` passed.
- `cargo test --manifest-path packages/marktext-lite/Cargo.toml` passed: 2 tests.
- `cargo build --release --manifest-path packages/marktext-lite/Cargo.toml` passed with the D-drive Visual Studio MSVC environment.
- Launched the release executable with the existing `packages/desktop/test/e2e/data/gfm.md` fixture: window title `MarkText Lite`, valid window handle, process remained alive after 3 seconds, and closed with exit code `0`.
- Release executable: `packages/marktext-lite/target/release/marktext-lite.exe`, 4.70 MB, SHA-256 `4ACD54ED03653BDA6F6047CE923D47774399F7523437B141A17BD658C11287C5`.
- Observed working set during the launch check: 126.45 MB. This is a first baseline, not a formal benchmark against the Electron build.

### Notes

- `.gitignore` — ignores Rust `target` build outputs for workspace packages.
- `packages/marktext-lite/Cargo.toml` — defines the independent native Rust application and its minimal runtime dependencies.
- `packages/marktext-lite/Cargo.lock` — records the resolved Rust dependency versions for repeatable builds.
- `packages/marktext-lite/src/main.rs` — implements the native editor window, Markdown parsing/preview, file actions, shortcuts, unsaved-change flow, and focused unit tests.
- `docs/marktext-lite.md` — documents the Lite feature scope, Windows build command, and usage.
- `docs/project-structure.md` — documents the new Rust package alongside the existing MarkText packages.
- Rollback point: remove `packages/marktext-lite`, `docs/marktext-lite.md`, `docs/project-structure.md`, and `progress.md`, then remove the `packages/*/target` line from `.gitignore`; `packages/desktop` requires no rollback.

## 2026-08-04 - Task: fix Chinese glyph fallback in MarkText Lite

### What was done

Diagnosed the square-glyph problem as missing CJK glyphs in egui's built-in
font set. Added a Windows system-font fallback that loads the first available
`.ttf` from the Windows Fonts directory and registers it for both proportional
and monospace families. The application does not bundle the system font, so
the executable remains small.

### Testing

- Added a regression test for the Windows CJK font source; it failed before the fix and passed after the fix.
- `cargo fmt --manifest-path packages/marktext-lite/Cargo.toml -- --check` passed.
- `cargo test --manifest-path packages/marktext-lite/Cargo.toml` passed: 3 tests.
- `cargo build --release --manifest-path packages/marktext-lite/Cargo.toml` passed.
- Launched the release executable with `docs/i18n/README-zh_cn.md`: the window remained alive for 3 seconds and closed with exit code `0`; observed working set was 95.02 MB.

### Notes

- `packages/marktext-lite/src/main.rs` — adds Windows CJK font discovery, egui fallback registration, and the font regression test.
- `docs/marktext-lite.md` — documents the system-font fallback behavior.
- `progress.md` — appends this diagnosis and validation record.
- Rollback point: remove the CJK font discovery/configuration and its test from `packages/marktext-lite/src/main.rs`; no existing Electron files are affected.

## 2026-08-04 - Task: migrate MarkText Lite to Tauri and restore core workflow

### What was done

Replaced the eframe prototype with a Tauri 2 Windows implementation. The
Rust backend now owns file dialogs, Markdown file I/O, folder listing,
sanitized Markdown rendering, persistent settings, command-line document
loading, and native window actions. The static frontend adds tabs, editor,
split/preview modes, sidebar file browsing, settings, Chinese UI text, and
the core keyboard shortcuts. The original Electron package under
packages/desktop was left unchanged. Added a Windows x64 GitHub Actions
workflow that builds and uploads the Lite executable as an artifact.

### Testing

- node --check packages/marktext-lite/frontend/app.js passed.
- cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml -- --check passed.
- cargo check --manifest-path packages/marktext-lite/src-tauri/Cargo.toml passed.
- cargo build --release --manifest-path packages/marktext-lite/src-tauri/Cargo.toml passed with the D-drive Visual Studio MSVC environment.
- The release executable launched with docs/i18n/README-zh_cn.md; window title was MarkText Lite, the main window handle was valid, the process remained alive after 5 seconds, and a normal close returned exit code 0.
- Release executable: packages/marktext-lite/src-tauri/target/release/marktext-lite.exe, 9.69 MB, SHA-256 BE8258805F957B79C7788508E0B21D71A7EDE4B8BBB746C8D3ECBC8ABB459FDF.
- The local Visual Studio developer environment was verified at D:/Visual Studio/Common7/Tools/VsDevCmd.bat; Rust target was stable-x86_64-pc-windows-msvc.

### Notes

- `.gitignore` — ignores the nested Tauri src-tauri/target output.
- `.github/workflows/marktext-lite.yml` — builds the Windows x64 executable in GitHub Actions and uploads it as an artifact.
- `packages/marktext-lite/src-tauri/Cargo.toml` — defines the Tauri backend and Rust dependencies.
- `packages/marktext-lite/src-tauri/Cargo.lock` — records locked dependency versions.
- `packages/marktext-lite/src-tauri/build.rs` — Tauri build integration.
- `packages/marktext-lite/src-tauri/src/main.rs` — implements Tauri commands for documents, settings, rendering, dialogs, and window actions.
- `packages/marktext-lite/src-tauri/tauri.conf.json` — defines the Windows WebView2 application window and NSIS bundle configuration.
- `packages/marktext-lite/src-tauri/capabilities/default.json` — grants the frontend only the required Tauri core/window permissions.
- `packages/marktext-lite/src-tauri/icons/icon.ico` — provides the application icon.
- `packages/marktext-lite/frontend/index.html` — defines the editor shell and settings dialog.
- `packages/marktext-lite/frontend/style.css` — defines the compact light/dark UI and Chinese-capable font stack.
- `packages/marktext-lite/frontend/app.js` — implements tabs, editing, preview, file browsing, settings, and shortcuts.
- `docs/marktext-lite.md` — updates build, usage, scope, and feature-gap documentation for Tauri.
- `docs/project-structure.md` — documents the Tauri package layout and workflow.
- `progress.md` — records this implementation and validation round.
- Rollback point: remove `.github/workflows/marktext-lite.yml` and the nested Tauri ignore line, then restore the three documentation files to their prior entries; the existing `packages/desktop` Electron application is unaffected.

## 2026-08-04 - Task: final locked-build validation for MarkText Lite

### What was done

Completed the final validation after the Tauri documentation and Windows
Actions workflow were added. The repository now has a locally verified
locked-dependency build command and a workflow YAML file that parses with
PyYAML.

### Testing

- node --check packages/marktext-lite/frontend/app.js passed.
- cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml -- --check passed.
- cargo test --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml passed: 0 tests, 0 failures.
- cargo build --release --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml passed.
- .github/workflows/marktext-lite.yml parsed successfully with Python PyYAML.
- The release executable launched with the Chinese README argument, exposed a valid MarkText Lite window, used about 37.1 MB working set during the check, and closed cleanly with exit code 0.

### Notes

- `progress.md` — appends the final locked-build and workflow-validation evidence.
- Rollback point: revert this appended progress entry only if the validation record itself must be removed; no application source or Electron package was changed in this validation round.

## 2026-08-04 - Task: add editable preview mode and Markdown code-mode switch

### What was done

Changed the Lite editor to open in preview-editing mode by default. Added an
explicit Code mode and kept Split mode available. The rendered preview is now
contenteditable, supports direct text input, and exposes formatting controls
for emphasis, underline, strikethrough, fonts, sizes, lists, blockquotes, and
links. Changes are serialized back into the active Markdown document. Rust
sanitization now preserves the limited HTML tags used for underline and font
formatting while still removing script content.

### Testing

- node --check packages/marktext-lite/frontend/app.js passed.
- cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml -- --check passed.
- cargo check --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml passed.
- cargo test --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml passed: 1 test, 0 failures.
- cargo build --release --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml passed.
- The Rust rendering regression test confirmed that underline and font tags survive sanitization and script tags are removed.
- The release executable launched with docs/i18n/README-zh_cn.md, exposed a valid MarkText Lite window, used about 37 MB working set during the check, and closed cleanly with exit code 0.

### Notes

- packages/marktext-lite/frontend/index.html — adds the default preview mode, Code/Split/Preview switches, editable preview surface, and formatting toolbar.
- packages/marktext-lite/frontend/style.css — styles the formatting toolbar and editable preview state.
- packages/marktext-lite/frontend/app.js — adds preview-to-Markdown serialization, selection-preserving formatting commands, direct input syncing, and preview shortcuts.
- packages/marktext-lite/src-tauri/src/main.rs — changes the default mode and preserves safe underline/font tags in rendered HTML, with a regression test.
- docs/marktext-lite.md — documents the editable preview and mode behavior.
- progress.md — records this implementation and validation round.
- Rollback point: restore the five implementation/documentation files to their state before this entry; the existing packages/desktop Electron application is unaffected.

## 2026-08-04 - Task: replace Lite renderer with Muya WYSIWYG and keep switchable source mode

### What was done

Replaced the limited hand-written preview/contenteditable converter with the
repository's `@muyajs/core` Muya editor. Lite now opens in a Chinese-capable
WYSIWYG preview by default, keeps Markdown source as an explicit Code mode,
supports Split mode, synchronizes tabs and source edits through Muya's
Markdown serializer, and registers the original editor's high-impact tools:
inline formatting, quick insert, paragraph menus, tables, code languages,
footnotes, images, links, emoji, preview tools, undo, and redo. Added global
font family/size settings, an image picker command, Vite production packaging,
and a filtered pnpm install/build path for GitHub Actions.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm install --frozen-lockfile --ignore-scripts --filter marktext-lite...` passed with the lockfile frozen.
- `pnpm --dir packages/marktext-lite build` passed; Vite produced the frontend bundle.
- `pnpm --dir packages/muya exec vitest run src/block/base/__tests__/formatToggle.spec.ts` passed: 27 tests.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml -- --check` passed.
- `cargo check --locked` and `cargo test --locked` passed with `D:\Visual Studio\Common7\Tools\VsDevCmd.bat`; Lite Rust tests: 1 passed.
- `cargo build --release --locked` passed with the D-drive MSVC environment.
- GitHub Actions YAML parsed successfully with PyYAML.
- WebView2 CDP smoke test passed against the release executable: Muya mounted with `contenteditable=true`; default `preview`, source-only `edit`, simultaneous `split`, and preview-only return states all matched; injected Chinese input appeared in both preview and Markdown source. The app closed cleanly.
- Release executable measured 13.81 MiB and SHA-256 `B39E4999BFA252553112AC771D888D7D4514E6C0A6C1FACD9A6A2F5DD019ADE7`; observed working set was 37.27 MiB.

### Notes

- `packages/marktext-lite/package.json` — adds the Vite workspace package and Muya dependency.
- `packages/marktext-lite/vite.config.js` — builds the frontend into the Tauri `frontend/dist` directory.
- `packages/marktext-lite/frontend/index.html` — replaces the limited preview surface with the Muya host and keeps the three editor modes.
- `packages/marktext-lite/frontend/style.css` — styles the Lite shell and maps light/dark variables to Muya.
- `packages/marktext-lite/frontend/app.js` — integrates Muya plugins, tab/source synchronization, settings, formatting, and mode switching.
- `packages/marktext-lite/src-tauri/src/main.rs` — persists editor font choice and adds native image selection.
- `packages/marktext-lite/src-tauri/tauri.conf.json` — points Tauri at the Vite build output.
- `pnpm-lock.yaml` — adds the Lite importer with its existing Vite resolution.
- `.github/workflows/marktext-lite.yml` — installs the filtered Lite/Muya closure and builds the frontend before Rust.
- `docs/marktext-lite.md` — documents the Muya-based feature scope and build tradeoff.
- `docs/project-structure.md` — records the Vite workspace structure.
- `progress.md` — appends this implementation and validation record.
- Rollback point: revert this appended entry and restore the listed Lite/workflow/documentation files to the previous editable-preview implementation; `packages/desktop` and the original Muya sources remain unchanged.

## 2026-08-04 - Task: add Lite search/replace and TOC navigation

### What was done

Added an in-document search and replacement panel to MarkText Lite. It is
available through Ctrl+F, Ctrl+H, and the toolbar search action, supports
previous/next navigation, case sensitivity, whole-word matching, regular
expressions, replacing the current match, and replacing all matches. Search
state is cleared on tab switches and is synchronized with Muya's rendered
document model.

Added a File/TOC sidebar switcher. The TOC is refreshed from `muya.getTOC()`
after loading and editing, displays heading levels, and scrolls the Muya outer
container to the selected heading. Code mode remains separate from preview
search and TOC navigation.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed.
- Muya search regression tests passed: 2 files, 8 tests.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml -- --check` passed.
- `cargo test --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml` passed: 1 test.
- The D-drive Visual Studio environment at `D:\Visual Studio\Common7\Tools\VsDevCmd.bat` loaded successfully and `cargo build --release --locked` passed.
- WebView2 CDP verification against the release executable passed: default preview mode and `contenteditable=true`; Chinese query `功能` produced `1 / 4` with one active highlight; replace-all changed the source and a reverse replacement restored it; the TOC exposed 11 headings; clicking `许可证` moved the outer scroll position from `0` to about `2334.7` and left the heading visible; no page errors were reported; the app closed cleanly.
- Release executable: `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe`, 13.82 MiB, SHA-256 `EBE8E16FD1652217E9F7F809F786B94312C77626C0709850ABB8EC2E2D3518F2`.

### Notes

- `packages/marktext-lite/frontend/index.html` — adds search/replace controls and File/TOC sidebar tabs.
- `packages/marktext-lite/frontend/style.css` — styles the search panel, sidebar tabs, and TOC entries.
- `packages/marktext-lite/frontend/app.js` — integrates Muya search/replace, keyboard shortcuts, TOC refresh, and bounded heading navigation.
- `docs/marktext-lite.md` — documents the new search, replacement, and TOC behavior.
- `progress.md` — records this implementation and validation round.
- Rollback point: restore the five files above to their state before this entry; the existing Electron package and Muya source remain unchanged.

## 2026-08-04 - Task: replace Lite source textarea with CodeMirror

### What was done

Replaced the Lite source-mode textarea surface with CodeMirror 5 while keeping
the existing Muya/source synchronization boundary. Code mode now uses the
Markdown/GFM mode, syntax token styling, line numbers, active-line styling,
bracket pairing, configurable wrapping, and CodeMirror undo/redo. Source edits
continue to update the active tab and can be committed back to the WYSIWYG
preview. TOC clicks now locate the corresponding Markdown heading line while
code mode is active instead of forcing a mode switch.

### Testing

- `pnpm install --frozen-lockfile --ignore-scripts --filter marktext-lite...` passed with the updated lockfile.
- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 3998 modules and produced a 9.73 MiB frontend directory.
- The D-drive Visual Studio environment at `D:\Visual Studio\Common7\Tools\VsDevCmd.bat` loaded successfully and `cargo build --release --locked` passed.
- WebView2 CDP verification against the release executable passed with the GFM fixture: CodeMirror was mounted in code mode; 10 line-number nodes and Markdown token classes including `cm-header`, `cm-strikethrough`, and `cm-link` were present; Chinese input reached the source and preview; toolbar undo removed it; code-mode TOC navigation kept code mode active and moved the CodeMirror scroll position; no page errors were reported.
- The persisted view setting was restored to preview through the running application after validation.
- Release executable: `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe`, 13.89 MiB, SHA-256 `9FB88032210315D7C1847D09431C94BDE0D40E19FA2E1781AF8625ADD734AFBA`.

### Notes

- `packages/marktext-lite/package.json` — adds the locked CodeMirror dependency.
- `pnpm-lock.yaml` — records CodeMirror in the Lite workspace importer.
- `packages/marktext-lite/frontend/app.js` — mounts CodeMirror, routes source reads/writes and undo/redo through it, and adds source heading-line navigation.
- `packages/marktext-lite/frontend/style.css` — styles CodeMirror gutters, source text, selections, active lines, and themes.
- `docs/marktext-lite.md` — documents CodeMirror source mode and updated bundle size.
- `progress.md` — records this implementation and validation round.
- Rollback point: restore the six files above to their state before this entry and remove the Lite CodeMirror dependency from the lockfile; the Electron package and original Muya sources remain unchanged.

## 2026-08-04 - Task: final rebuild and Windows smoke validation for MarkText Lite

### What was done

Regenerated the Vite frontend from the current source and rebuilt the Windows
Release executable with the locked Rust dependency set. Rechecked the final
executable through WebView2 CDP: the Chinese fixture opened in preview mode,
the Muya surface was editable, Code mode mounted CodeMirror, and the view was
restored to preview before exit.

### Testing

- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 3998 modules.
- `node --check packages/marktext-lite/frontend/app.js` passed.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml -- --check` passed.
- `cargo test --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml` passed: 1 test, 0 failures.
- `cargo build --release --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml` passed with `D:\Visual Studio\Common7\Tools\VsDevCmd.bat -arch=x64`.
- Final executable: `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe`, 14.27 MiB, SHA-256 `FF7237F30D1C27E87FC5111E210C0807A544BBE1BB55E53A56E35B8BF1454053`.
- Final CDP smoke test passed: default `preview`, Chinese text present, `contenteditable=true`, CodeMirror present in `edit`, 77 line-number nodes, and final mode `preview`.
- Real Windows system print-dialog interaction was not verified; controlled print flow and PDF generation were verified in the prior implementation round.

### Notes

- `packages/marktext-lite/frontend/dist/` — regenerated ignored Vite production assets.
- `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe` — regenerated ignored Windows Release executable.
- `progress.md` — appends this final build and smoke-test record.
- Rollback point: no application source was changed in this validation round; remove the ignored generated outputs and rebuild from the current source if needed, while retaining the existing Electron package unchanged.

## 2026-08-04 - Task: rebuild latest command palette and validate editable preview

### What was done

Regenerated the Lite frontend and rebuilt the Windows x64 Release executable so
the latest window commands in the searchable command palette are embedded in
the final Tauri binary. Revalidated the user-facing editing flow against that
binary: Chinese text remained readable and editable in the default preview,
Code mode remained an explicit CodeMirror-backed switch, and the preview
toolbar applied underline and font changes.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 3998 modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml -- --check` passed.
- `cargo test --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml` passed: 1 test, 0 failures.
- `cargo build --release --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml` passed after loading `D:\Visual Studio\Common7\Tools\VsDevCmd.bat -arch=x64 -host_arch=x64`.
- Playwright/WebView2 CDP validation passed against the rebuilt executable: default `preview`, Chinese text present without replacement characters, `contenteditable=true`, command palette count `29` with minimize/maximize/fullscreen commands, CodeMirror source mode with 76 line-number nodes, preview Chinese input and undo, `<u>` underline formatting, font switch to `SimSun`, return to preview, and no page errors.
- Final executable: `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe`, 14.24 MiB, SHA-256 `624CC32C71FC7CDF2CE891947DE326502313B26E2B35A25C38B1B72CECD2ABB9`.
- The test process was stopped after path verification; no `marktext-lite` process remained.

### Notes

- `packages/marktext-lite/frontend/dist/` — regenerated ignored Vite production assets containing the latest frontend.
- `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe` — regenerated ignored Windows Release executable.
- `progress.md` — appended this build and CDP validation record.
- Rollback point: remove the ignored `frontend/dist` and `src-tauri/target/release` outputs and rebuild from the current tracked source; the existing Electron package and source files remain unchanged.

## 2026-08-04 - Task: preserve document formats and protect external edits

### What was done

Added document format metadata to the Lite file boundary. Open documents now
detect and retain supported encodings, UTF-8/UTF-16 BOM state, and LF versus
CRLF line endings when saving. Added configurable delayed auto-save, file
fingerprint monitoring, external-change state, reload-from-disk, and overwrite
confirmation so a dirty document is not silently replaced after an external
file edit. Added encoding and line-ending controls plus format/external-change
status indicators to the UI.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 3998 modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml -- --check` passed.
- `cargo test --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml` passed: 3 tests, 0 failures.
- `cargo build --release --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml` passed after loading `D:\Visual Studio\Common7\Tools\VsDevCmd.bat -arch=x64 -host_arch=x64`.
- Playwright/WebView2 CDP verification against the rebuilt executable opened a UTF-8 BOM + CRLF Chinese fixture with `UTF-8 BOM · CRLF` status, accepted Chinese input in preview, applied whole-selection underline, changed the Muya editor font to `SimSun`, switched to CodeMirror code mode and back, and saved a file that retained its BOM and all 5 CRLF sequences.
- External-edit verification rewrote the exact fixture externally, detected `文件已在外部修改`, kept local unsaved Chinese content in the editor, and left the external file unchanged after the 1-second auto-save window; the fixture and test process were removed afterward.
- Manual-save confirmation remained a WebView2 dialog timing gap in automation (`Page.handleJavaScriptDialog: No dialog is showing`); the file was still verified unchanged after the attempted save.

### Notes

- `packages/marktext-lite/src-tauri/Cargo.toml` — adds the `encoding_rs` document codec dependency.
- `packages/marktext-lite/src-tauri/Cargo.lock` — locks the codec dependency.
- `packages/marktext-lite/src-tauri/src/main.rs` — adds document decoding, encoding, BOM, line-ending, and fingerprint handling.
- `packages/marktext-lite/frontend/index.html` — adds auto-save, encoding, line-ending, and format status controls.
- `packages/marktext-lite/frontend/app.js` — tracks document metadata, schedules auto-save, monitors external changes, and protects conflicting saves.
- `packages/marktext-lite/frontend/style.css` — styles external-change indicators and format status text.
- `docs/marktext-lite.md` — documents format preservation and external-edit protection.
- `progress.md` — appends this implementation and validation record.
- Rollback point: restore the listed source files to their state before this entry and rebuild with the documented D-drive MSVC command; this checkout has no `.git` directory, so no Git rollback command is available. The existing Electron package remains unchanged.

## 2026-08-04 - Task: add folder search and clean repeated-build caches

### What was done

Added recursive folder search to MarkText Lite. The sidebar search scans
Markdown and TXT files, supports Chinese text, case sensitivity, whole-word
matching, regular expressions, comma-separated glob exclusions, and result
navigation into tabs and source lines. Hidden paths and non-Markdown files are
excluded by the Rust filesystem boundary.

Completed a Windows Release smoke test through WebView2 CDP and the native
folder picker, then restored the persisted view to preview mode and cleared
the temporary search exclusion. Removed the exact folder-search fixture and
its WebView2 profile. Removed Rust debug artifacts, release intermediates,
the PDB/dependency files, and the generated frontend directory, leaving only
the runnable Release executable.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 3998 modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml -- --check` passed.
- `cargo test --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml` passed: 5 tests, 0 failures.
- `cargo build --release --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml` passed with `D:\Visual Studio\Common7\Tools\VsDevCmd.bat -arch=x64 -host_arch=x64`.
- WebView2 CDP/UI verification passed: the native folder picker opened the exact fixture root; basic search returned 4 files and 4 matches; exclusion `excluded/**` returned 3 files and 3 matches; case-insensitive, case-sensitive, whole-word, regexp, invalid-regexp, hidden-file, and non-Markdown behavior matched expectations; clicking the nested result opened `guide.md` and placed the CodeMirror cursor on source line 2; no page errors were reported.
- Settings verification passed after the test: `preview_mode=preview` and `search_exclusions=`; the test process closed cleanly.
- Final executable: `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe`, 16.07 MiB, SHA-256 `30A7C32E0E1229496A30257B13F2302A8401F054454D149B4E31BBCB57C152E2`.
- Cleanup verification passed: only `marktext-lite.exe` remains in `src-tauri/target/release`; the exact fixture, WebView2 test profile, `frontend/dist`, and `src-tauri/target/debug` no longer exist.

### Notes

- `packages/marktext-lite/src-tauri/src/main.rs` — adds Rust recursive Markdown/TXT search, glob exclusions, hidden-path filtering, and search result commands.
- `packages/marktext-lite/frontend/index.html` — adds the folder-search sidebar controls and result surface.
- `packages/marktext-lite/frontend/app.js` — connects folder search state, options, result navigation, settings persistence, and CodeMirror line location.
- `packages/marktext-lite/frontend/style.css` — styles the folder-search controls, matches, and result list.
- `docs/marktext-lite.md` — documents folder search behavior and its Rust filesystem boundary.
- `progress.md` — appends this implementation, verification, and cleanup record.
- Generated cleanup — removes `frontend/dist`, `src-tauri/target/debug`, release intermediates/PDB/dependency files, `D:\Temp\marktext-lite-folder-search-7a1e4f7b`, and `D:\Temp\marktext-lite-webview-7a1e4f7b`; the Release executable is preserved and its hash was verified after cleanup.
- Rollback point: rebuild generated frontend and Rust artifacts with the documented D-drive MSVC commands; restore the listed source files and remove this appended log entry to return to the pre-folder-search state. This checkout has no `.git` directory, so no Git rollback command is available. The existing Electron package remains unchanged.

## 2026-08-04 - Task: restore Lite local image resource workflow

### What was done

Added the native local-image workflow to MarkText Lite. Image insertion can
keep the original local path or copy a local image into a configured image
directory. Pasted Base64 data URLs are decoded and stored as image files,
duplicate names receive numeric suffixes, saved documents can use a relative
assets/ directory, and HTTP, HTTPS, and file:// references are preserved.

Added persistent image settings and a folder picker to the settings dialog.
The Muya image insertion and image-edit callbacks now use the Rust/Tauri
filesystem command, which keeps path validation, directory creation, and file
copying outside the frontend.

### Testing

- node --check packages/marktext-lite/frontend/app.js passed.
- pnpm --dir packages/marktext-lite build passed; Vite transformed 3998
  modules.
- cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml
  -- --check passed.
- cargo test --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml
  passed: 9 tests, 0 failures, including local copy, collision suffixes,
  relative paths, data URLs, non-image paths, and remote/file references.
- cargo build --release --locked passed after loading the D-drive Visual
  Studio environment at D:\Visual Studio\Common7\Tools\VsDevCmd.bat.
- WebView2 CDP verification passed against the Release executable: default
  preview remained editable; image settings were persisted; data URLs were
  stored in the configured folder and as assets/ beside a saved document;
  duplicate files received -1; file:// references were unchanged; no page
  errors were reported.
- Final startup check passed after cleanup. Only the Release executable
  remains in src-tauri/target/release, no marktext-lite process remains, and
  the final executable is 16904192 bytes with SHA-256
  D6F15C3C013523F54FCC0DB76F320089DCA9E1D10616F1394074FC0D55761D0E.

### Notes

- packages/marktext-lite/src-tauri/Cargo.toml — adds the Base64 decoder used
  for pasted image data.
- packages/marktext-lite/src-tauri/Cargo.lock — locks base64 0.22.1 for Lite.
- packages/marktext-lite/src-tauri/src/main.rs — adds image settings,
  filesystem storage, path validation, collision naming, Tauri command
  registration, and unit tests.
- packages/marktext-lite/frontend/index.html — adds image insertion,
  directory, and relative-path settings controls.
- packages/marktext-lite/frontend/app.js — persists image settings and routes
  Muya image callbacks through store_image.
- packages/marktext-lite/frontend/style.css — styles the expanded settings
  dialog and image directory picker row.
- docs/marktext-lite.md — documents local image storage and current Release
  size.
- progress.md — appends this implementation, validation, and cleanup record.
- Generated cleanup — removes the exact temporary CDP fixture/profile,
  frontend/dist, src-tauri/target/debug, the Lite top-level target, and all
  Release intermediates except marktext-lite.exe.
- Rollback point: restore the listed source files to their state before this
  entry, remove the appended log entry, and rebuild with the documented
  D-drive MSVC commands. This checkout has no .git directory, so no Git
  rollback command is available; the original Electron package remains
  unchanged.

## 2026-08-04 - Task: restore recursive project tree sidebar

### What was done

Replaced the Lite folder sidebar's first-level file list with a recursive
project tree matching the original MarkText structure. The Rust filesystem
boundary now returns a root node with sorted child directories and Markdown
files, skips hidden entries and non-Markdown files, and keeps empty directories
visible. The frontend renders the root and nested directories with accessible
expand/collapse controls, preserves the current tree state while switching
tabs, and opens nested files in the existing document-tab workflow.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 3998
  modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml -- --check`
  passed.
- Rust tests passed under the D-drive Visual Studio MSVC environment:
  10 tests, 0 failures, including recursive nesting, name sorting, hidden
  directory filtering, non-Markdown filtering, and empty-directory display.
- `cargo build --release --locked` passed after loading
  `D:\Visual Studio\Common7\Tools\VsDevCmd.bat -arch=x64 -host_arch=x64`.
- WebView2 CDP verification passed against the Release executable: the native
  folder picker opened the nested Chinese fixture; the root showed only the
  expected Markdown/TXT file and visible directories; child directories were
  collapsed by default, expanded recursively, and opened `说明.txt` as the
  active tab; hidden and CSS entries stayed absent; no page errors were
  reported. A screenshot was inspected for indentation, chevrons, truncation,
  and active-file styling.
- Cleanup verification passed: no `marktext-lite` process remains; only
  `marktext-lite.exe` remains in `src-tauri/target/release`; generated
  frontend/debug artifacts, the exact fixture, WebView2 profiles, and the
  screenshot were removed. Final executable size is 16904192 bytes and its
  SHA-256 is
  `3251A59E4BD6FF5398B661AE9DA916EC73DC74DCB2CDB423CB122074BD886F53`.

### Notes

- `packages/marktext-lite/src-tauri/src/main.rs` — returns the recursive
  project tree and adds nested/filtering unit coverage.
- `packages/marktext-lite/frontend/index.html` — makes the root folder row an
  accessible collapse control.
- `packages/marktext-lite/frontend/app.js` — stores tree data, renders nested
  folders/files, and handles expansion and active-file state.
- `packages/marktext-lite/frontend/style.css` — adds tree indentation,
  chevrons, truncation, and explicit hidden-child behavior.
- `docs/marktext-lite.md` — documents recursive sidebar behavior and filters.
- `progress.md` — appends this implementation, validation, and cleanup record.
- Rollback point: restore the listed source files to their state before this
  entry, remove this appended log entry, and rebuild with the documented
  D-drive MSVC commands. This checkout has no .git directory, so no Git
  rollback command is available; the existing Electron package is unchanged.

## 2026-08-04 - Task: restore sidebar filesystem actions and live refresh

### What was done

Restored the MarkText sidebar context-menu workflow in the Windows Lite
editor. The Rust/Tauri boundary now owns project-root validation, single-level
name validation, Markdown file and directory creation, rename, recursive copy,
cut/paste, Recycle Bin deletion, and Windows Explorer location. The opened
project root is watched recursively with `notify`, and the frontend debounces
tree refresh events. The frontend also keeps an internal copy/cut clipboard,
updates open tab paths after rename or cut, confirms Recycle Bin operations,
and normalizes Windows extended paths so active tabs remain stable.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 3998
  modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  `-- --check` passed.
- `cargo test --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  passed under the D-drive Visual Studio MSVC environment: 11 tests, 0
  failures, including Chinese file creation, recursive tree filtering, copy,
  cut, rename, and path validation.
- `cargo build --release --locked` passed after loading
  `D:\Visual Studio\Common7\Tools\VsDevCmd.bat -arch=x64 -host_arch=x64`.
- WebView2 CDP verification passed against the rebuilt Release executable:
  Chinese nested folders opened through the native folder picker; context
  menus exposed the expected enabled/disabled actions; nested file and
  directory creation, file copy, file cut, recursive directory copy, rename
  with active-tab synchronization, Recycle Bin deletion, Explorer location,
  external file creation refresh, and out-of-root rejection all passed; no
  page errors were reported.
- Cleanup verification passed: no `marktext-lite` process remains, only
  `marktext-lite.exe` remains in `src-tauri/target/release`, and the temporary
  fixtures, WebView2 profile, frontend dist, and Rust debug directory were
  removed. Final executable size is 17210368 bytes and its SHA-256 is
  `22499618952A53CBC3543AC89774C2B370F550619F104567529920B797CDAF81`.

### Notes

- `packages/marktext-lite/src-tauri/Cargo.toml` — adds `notify` and `trash`
  dependencies for live project watching and Windows Recycle Bin operations.
- `packages/marktext-lite/src-tauri/Cargo.lock` — locks the new filesystem
  dependencies and their transitive packages.
- `packages/marktext-lite/src-tauri/src/main.rs` — adds project-root-safe
  filesystem commands, recursive watcher setup, Windows Explorer location,
  and operation tests.
- `packages/marktext-lite/frontend/index.html` — adds the sidebar context-menu
  surface.
- `packages/marktext-lite/frontend/app.js` — connects context actions,
  internal clipboard state, live tree refresh, tab path synchronization, and
  deletion confirmation.
- `packages/marktext-lite/frontend/style.css` — styles context actions and
  selected tree entries.
- `docs/marktext-lite.md` — documents sidebar filesystem actions, root safety,
  and live refresh behavior.
- `progress.md` — appends this implementation, validation, cleanup, and final
  artifact record.
- Rollback point: restore the listed source files to their state before this
  entry, remove this appended log entry, and rebuild with the documented
  D-drive MSVC commands. This checkout has no .git directory, so no Git
  rollback command is available; the existing Electron package remains
  unchanged.

## 2026-08-04 - Task: compact Lite toolbar and restore application menu behavior

### What was done

Reduced the Lite shell's top toolbar from an accidental wrapped two-row layout
to a single row of frequent actions. The current document name is shown in the
toolbar, preview/split/code switching remains directly available, and export,
print, focus, window, and other infrequent commands now live in a grouped
Chinese application menu. The menu supports outside-click and Escape closing,
and menu actions reuse the existing command handlers.

Fixed a mode-button selector bug where `body[data-mode]` was registered as a
button and closed the application menu whenever a menu click bubbled to it.
The selector now targets only actual mode buttons, so the menu remains open
until the user chooses an action or clicks outside it.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed in each final rebuild;
  Vite transformed 3998 modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml -- --check`
  passed.
- `cargo test --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  passed: 11 tests, 0 failures.
- `cargo build --release --locked` passed with the D-drive MSVC environment at
  `D:\Visual Studio\Common7\Tools\VsDevCmd.bat`.
- WebView2 CDP verification passed: the toolbar measured 46 CSS pixels and
  stayed on one row; the menu opened immediately during startup, remained open
  after 1.2 seconds, closed on outside click, exposed four sections, opened
  document search from a menu item, accepted Chinese input in preview and
  source, switched to CodeMirror code mode and back, and reported no page
  errors.
- Cleanup passed: `src-tauri/target/release` contains only `marktext-lite.exe`;
  `src-tauri/target/debug`, `frontend/dist`, `.vite-temp`, and the four exact
  temporary screenshots were removed; no Lite process remains.
- Final executable: `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe`,
  17,211,392 bytes, SHA-256
  `7D5072E7EDD966D0456B47B300759223330E0BD1D0095EE0B6DEB3D7C8CD81AF`.
- `pnpm exec prettier --check` reports style mismatches in the three Lite
  frontend files; no full-file formatting rewrite was applied.

### Notes

- `packages/marktext-lite/frontend/index.html` — replaces the wrapped header
  with a compact toolbar and grouped application menu.
- `packages/marktext-lite/frontend/app.js` — adds menu state, document-title
  updates, menu actions, and the mode-button selector fix.
- `packages/marktext-lite/frontend/style.css` — styles the single-row header,
  mode switcher, menu, title, and compact formatting row.
- `docs/marktext-lite.md` — documents the compact toolbar and application menu.
- `progress.md` — appends this implementation, testing, cleanup, and artifact
  record.
- Rollback point: restore the five listed source/document files to their state
  before this entry, remove this appended log entry, and rebuild with the
  documented D-drive MSVC commands. This checkout has no .git directory, so no
  Git rollback command is available; the existing Electron package remains
  unchanged.

## 2026-08-04 - Task: finalize clean session restore and WebView2 IPC policy

### What was done

Fixed a dirty-state regression where Muya's normalization of untouched Markdown
was treated as a user edit when switching tabs or modes. Clean files now keep
`dirty: false` and omit their full content from `session.json`, while actual
preview and source edits continue to mark the tab dirty. The Tauri CSP now
allows the `ipc.localhost` event channel used by folder watching and drag/drop.
Updated the Lite documentation to describe the available WebView2-backed spell
check controls and their language/dictionary boundary.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 3998
  modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml -- --check`
  passed.
- `cargo test --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  passed: 11 tests, 0 failures.
- `cargo build --release --locked` passed with
  `D:\Visual Studio\Common7\Tools\VsDevCmd.bat` and the x64 MSVC environment.
- Final WebView2 CDP verification passed with two temporary Chinese Markdown
  files: default preview, editable preview Chinese input, CodeMirror code-mode
  switching, the seven-section application menu, clean two-tab session output
  with `content: null`, active-tab persistence, second-launch session restore,
  zero dirty tabs, and no page errors.
- Cleanup verification passed: `frontend/dist`, `src-tauri/target/debug`,
  Release intermediates, all temporary CDP roots, and the temporary smoke
  script are absent; no Lite process remains.
- Final executable: `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe`,
  17,253,376 bytes, SHA-256
  `B83AC5654687CF101445EF9B650F9A994DE3EABCF6A5A18E7368E8563618E65B`.
- Existing user `settings.json` and `session.json` were backed up and restored
  after testing; the pre-existing session state was not replaced.

### Notes

- `packages/marktext-lite/frontend/app.js` — prevents Muya normalization during
  surface synchronization from marking untouched files dirty.
- `packages/marktext-lite/frontend/index.html` — allows the Tauri IPC event
  origin in the frontend CSP.
- `packages/marktext-lite/src-tauri/tauri.conf.json` — mirrors the IPC CSP
  allowance in the packaged Tauri configuration.
- `docs/marktext-lite.md` — documents basic spell-check controls and limits.
- `progress.md` — appends this final build, runtime verification, and cleanup
  record.
- Rollback point: remove the added `connect-src` allowance from the two CSP
  files, restore the `tab.dirty = true` assignment in `syncMuyaToTab`, revert
  the spell-check documentation text, remove this log entry, and rebuild with
  the documented D-drive MSVC commands. This checkout has no `.git` directory,
  so no Git rollback command is available; the existing Electron package is
  unchanged.

## 2026-08-05 - Task: complete new-window verification and restore image upload/native menus

### What was done

Completed the pending asynchronous Tauri new-window startup-path fix and
restored two MarkText host-integration areas in Lite. Image insertion can now
upload local or pasted images through PicGo or a configured Windows CLI script,
with URL parsing, temporary-file cleanup, settings persistence, and Chinese UI
controls. The Windows application now exposes native File, Edit, Paragraph,
Format, View, and Window menus; menu events are forwarded to the existing
frontend editor actions, including the full heading range and additional
paragraph block types.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 3999
  modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  `-- --check` passed.
- `cargo test --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  passed: 13 tests, 0 failures, including upload URL parsing.
- x64 Release compilation passed after loading
  `D:\Visual Studio\Common7\Tools\VsDevCmd.bat -arch=x64 -host_arch=x64`.
- WebView2 CDP runtime verification passed: a new window opened the Chinese
  Markdown path in preview mode instead of `about:blank`; the upload settings
  switched to CLI mode and persisted; a real `store_image` call used a
  temporary `.cmd` script and returned
  `https://upload.example.test/image.png`; page and console errors were zero.
- Win32 menu verification found six native top-level menus (`文件`, `编辑`,
  `段落`, `格式`, `视图`, `窗口`). Posting the command-palette menu command
  opened the frontend command dialog and produced no page errors.
- The pre-test user configuration was restored with matching SHA-256 hashes;
  no Lite process remains. Repeated-build cleanup passed: `frontend/dist`,
  `target/debug`, and Release intermediates were removed, leaving only
  `target/release/marktext-lite.exe`.
- Final executable: 17,457,152 bytes, SHA-256
  `8976930250E25AEB29A469018EB7B6C3E129B36DDAB79CBDD32ACD3C738A282B`.

### Notes

- `packages/marktext-lite/src-tauri/src/main.rs` — adds PicGo/CLI upload
  execution, URL parsing, upload settings, native menu construction, menu
  event forwarding, and the asynchronous new-window path handoff.
- `packages/marktext-lite/frontend/app.js` — adds upload settings persistence,
  image upload arguments, native menu dispatch, and additional Muya actions.
- `packages/marktext-lite/frontend/index.html` — adds cloud-upload settings
  controls and CLI script configuration.
- `packages/marktext-lite/frontend/style.css` — styles the upload settings
  group.
- `docs/marktext-lite.md` — documents cloud upload boundaries and native menus.
- `progress.md` — moves this implementation and verification record to the
  end of the append-only log.
- Rollback point: restore the five listed source/document files to their state
  before this entry, remove this appended record, and rebuild with the D-drive
  MSVC commands. The checkout has no `.git` directory. Test-session rollback
  copies remain at `D:\Temp\marktext-lite-verify-resume-20260805`,
  `D:\Temp\marktext-lite-verify-post-20260805`, and
  `D:\Temp\marktext-lite-verify-post-upload-20260805`; the restored user
  configuration is at its original AppData path.

## 2026-08-05 - Task: restore MarkText tab context workflows

### What was done

Restored the main MarkText tab-management workflow in the Windows Lite editor.
Tabs now support a MarkText-style context menu for closing the current, other,
saved, or all tabs, renaming a saved document, copying its path, and locating
it in Windows Explorer. Middle-click closes a tab, tabs can be reordered by
dragging, and the tab strip exposes a new-tab button. Group-close operations
ask once before discarding unsaved tabs and preserve an editable blank tab.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 3999
  modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  `-- --check` passed.
- `cargo test --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  passed: 13 tests, 0 failures.
- x64 Release compilation passed after loading
  `D:\Visual Studio\Common7\Tools\VsDevCmd.bat`.
- WebView2 CDP verification passed with two Chinese Markdown documents:
  drag reorder, all seven tab context actions, saved-path enablement,
  untitled-path disablement, close-other, new-tab, middle-click close, and
  close-all behavior all passed with zero page errors.
- The pre-test user configuration was restored with matching SHA-256 hashes;
  no Lite process remains. Repeated-build cleanup passed: `frontend/dist`,
  `target/debug`, and Release intermediates were removed, leaving only
  `target/release/marktext-lite.exe` (17,572,864 bytes, SHA-256
  `178A20A5C1264AEE9F1E80CD7C33D2ECB93E9833681AF2C5D6E9E13DA0A2666C`).

### Notes

- `packages/marktext-lite/frontend/index.html` — adds the tab context menu.
- `packages/marktext-lite/frontend/app.js` — adds tab grouping, context
  actions, middle-click close, drag reorder, and new-tab rendering.
- `packages/marktext-lite/frontend/style.css` — styles the new-tab control.
- `docs/marktext-lite.md` — documents the restored tab interactions.
- `progress.md` — appends this implementation and verification record.
- Rollback point: restore these five files to their state before this entry,
  remove this appended record, and rebuild with the documented D-drive MSVC
  commands. This checkout has no `.git` directory; the previous Release
  executable remains recoverable only from the prior recorded build or a
  rebuild.

## 2026-08-05 - Task: finish export settings and final Lite runtime verification

### What was done

Completed the pending MarkText Lite export-settings workflow and validated it
against the Windows Release executable. HTML, PDF, and print now use the same
persisted settings model for document title, export theme, typography, heading
numbering, Front Matter, TOC, page geometry, margins, and headers/footers. The
documentation now describes these options and their WebView2-profile storage.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 4001
  modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  `-- --check` passed.
- D-drive x64 MSVC environment loaded from
  `D:\Visual Studio\Common7\Tools\VsDevCmd.bat`; `cargo test --locked`
  passed: 13 tests, 0 failures; `cargo build --release --locked` passed.
- WebView2 CDP verification passed with zero page errors: HTML export captured
  a 65,591-byte standalone document with the Chinese title, export theme
  styles, SimSun 18px override, and automatic heading-numbering CSS; PDF
  passed A5 landscape, 7/8/9/10 mm margins, and three-column header plus
  single-column footer; print passed its 11/12/13/14 mm margins and header.
- Print and PDF temporary surfaces/styles were removed after completion. A new
  preview tab accepted Chinese input, applied underline formatting, switched
  to CodeMirror source mode, and returned to preview with formatting intact.
  An editor-targeted image drop did not invoke the window-level file opener or
  create a document tab.
- Repeated-build cleanup passed: `frontend/dist`, `src-tauri/target/debug`,
  and Release intermediates were removed; only
  `src-tauri/target/release/marktext-lite.exe` remains. Final executable is
  17,577,472 bytes, SHA-256
  `288294753AC6C79468D68210C34ACB686AC403E08CF9442894DFCBAD4944E25D`.

### Notes

- `packages/marktext-lite/frontend/app.js` — completes persisted export
  settings, HTML augmentation, PDF/print surface construction, and export
  execution paths used by this verification.
- `packages/marktext-lite/frontend/index.html` — adds the export settings
  dialog controls.
- `packages/marktext-lite/frontend/style.css` — styles the export settings
  dialog and its responsive option groups.
- `docs/marktext-lite.md` — documents export settings and persistence.
- `progress.md` — appends this implementation and verification record.
- Rollback point: restore the four source/document files above to their state
  before this entry, remove this appended record, and rebuild with the
  documented D-drive MSVC commands. This checkout has no `.git` directory, so
  no Git rollback command is available; the final executable can be recreated
  from the recorded source state.

## 2026-08-05 - Task: restore preview editor context actions and missing format entries

### What was done

Restored the MarkText-style preview editor context workflow. Right-clicking
ordinary preview text now exposes paragraph insertion, cut/copy/paste,
rich-text/HTML copy, and plain-text paste; copy actions follow the current
selection state, while image and table interactions remain with Muya. The
application menu and format toolbar now also expose Front Matter, math and
HTML blocks, loose-list toggling, superscript, and subscript actions.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 4001
  modules.
- `cargo fmt -- --check` passed.
- D-drive x64 MSVC environment loaded from
  `D:\Visual Studio\Common7\Tools\VsDevCmd.bat`; `cargo test --locked`
  passed: 15 tests, 0 failures; `cargo build --release --locked` passed.
- WebView2 CDP verification passed against the rebuilt Release executable:
  default preview and editable Muya surface, Chinese text, all newly exposed
  menu controls, selected-text context actions, disabled copy actions without
  a selection, settings dialog, code-mode switching, return to preview, and
  zero page or console errors.
- The test process was stopped, port 9333 was released, and the original
  AppData `settings.json` and `session.json` were restored with their expected
  SHA-256 hashes.

### Notes

- `packages/marktext-lite/frontend/index.html` — adds the editor context menu
  and missing paragraph/inline-format menu and toolbar entries.
- `packages/marktext-lite/frontend/app.js` — manages context-menu placement,
  selection-aware enablement, and Muya action dispatch.
- `packages/marktext-lite/frontend/style.css` — sizes the editor context menu.
- `docs/marktext-lite.md` — documents the restored preview context workflow and
  additional MarkText block/format actions.
- `progress.md` — appends this implementation and verification record.
- Rollback point: remove the `editor-context-menu` markup/styles and the
  `bindEditorContextMenu`/context-action additions, then remove the added menu
  buttons from the three source files and rebuild with the documented D-drive
  MSVC commands. This checkout has no physical `.git` directory; the current
  Release executable remains at
  `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe`.

## 2026-08-05 - Task: restore MarkText file-tree sorting preferences

### What was done

The Lite project tree now carries Windows file creation and modification times
and matches MarkText's file sorting behavior. Files can be sorted by creation
time, modification time, or filename, in ascending or descending order;
directories remain in natural-name order. The choices are persisted, applied
immediately from the settings dialog, and re-applied after external project
tree refreshes and window reloads. Existing settings without the new fields
continue to use creation-time ascending order.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 4001
  modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  `-- --check` passed.
- D-drive x64 MSVC environment loaded from
  `D:\Visual Studio\Common7\Tools\VsDevCmd.bat`; `cargo test --locked`
  passed: 15 tests, 0 failures; `cargo build --release --locked` passed.
- Release WebView2 CDP verification passed for default creation-time order,
  modification-time ascending/descending order, filename ascending/descending
  order, external tree refresh stability, settings persistence after reload,
  and zero page or console errors.
- The original AppData `settings.json` and `session.json` were restored and
  verified with SHA-256 `8AD84BD139A88C20C12DB299720E24D8821C34194C08A866A66A1C1B864BF2A4`
  and `7B5840C6196FBDE571C05C5741F45661FECF99F75EC3EEC88D998122B0AC973C`.
- Repeated-build cleanup passed: `frontend/dist`, `src-tauri/target/debug`,
  and Release intermediates were moved out of the workspace; only
  `src-tauri/target/release/marktext-lite.exe` remains. The executable is
  17,790,464 bytes with SHA-256
  `ACF4498977D684E2F2BA34BFA9C331CD6AC95ECDEE9814514BB096EC250F46F1`.

### Notes

- `packages/marktext-lite/src-tauri/src/main.rs` — adds persistent sorting
  settings and file timestamp metadata to project-tree entries.
- `packages/marktext-lite/frontend/app.js` — implements MarkText-compatible
  file comparators, settings controls, live resorting, and refresh handling.
- `packages/marktext-lite/frontend/index.html` — adds file sorting controls to
  the settings dialog.
- `docs/marktext-lite.md` — documents file-tree sorting and persistence.
- `progress.md` — appends this implementation and verification record.
- Rollback point: remove the `file_sort_by`/`file_sort_order` settings, the
  `created_ms`/`modified_ms` tree fields, the project-tree comparator and the
  two settings controls from the five files listed above, then rebuild with
  the documented D-drive MSVC commands. This checkout has no physical `.git`
  directory; the current Release executable remains at
  `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe`.

## 2026-08-05 - Task: restore MarkText layout preferences

### What was done

Added the remaining compact-layout preferences from MarkText. The settings
dialog can now hide scrollbars without disabling scrolling, wrap long TOC
entries, and set a maximum editor width using an empty value or `ch`, `px`, or
`%` units. All three options apply immediately and persist across restarts;
the empty width value keeps Lite's existing 980px default.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 4001
  modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  `-- --check` passed.
- D-drive x64 MSVC environment loaded from
  `D:\Visual Studio\Common7\Tools\VsDevCmd.bat`; `cargo test --locked`
  passed: 15 tests, 0 failures; the final `cargo build --release --locked`
  also passed.
- WebView2 CDP verification passed against the final Release executable:
  settings controls existed, the default preview remained editable, valid
  `900px` width applied as 1000px to both preview and CodeMirror surfaces,
  scrollbars reported `display: none` while the scroll container remained,
  TOC items used normal wrapping, settings restored after a second launch,
  clearing the options returned to `off`, `off`, and 980px, and page/console
  errors were zero.
- Cleanup passed: no Lite process or port 9333 listener remains; `frontend/dist`
  and `src-tauri/target/debug` are absent; Release contains only
  `marktext-lite.exe`; temporary CDP, backup, and old build-cache directories
  were removed. The original AppData `settings.json` and `session.json` were
  restored with SHA-256 `8AD84BD139A88C20C12DB299720E24D8821C34194C08A866A66A1C1B864BF2A4`
  and `7B5840C6196FBDE571C05C5741F45661FECF99F75EC3EEC88D998122B0AC973C`.

### Notes

- `packages/marktext-lite/src-tauri/src/main.rs` — adds persistent layout
  preference fields and defaults.
- `packages/marktext-lite/frontend/app.js` — applies, edits, loads, and saves
  the three preferences, including the width CSS variables.
- `packages/marktext-lite/frontend/index.html` — adds the three settings
  controls.
- `packages/marktext-lite/frontend/style.css` — implements hidden scrollbars,
  TOC wrapping, and shared preview/source width constraints.
- `docs/marktext-lite.md` — documents the restored layout preferences.
- `progress.md` — appends this implementation and verification record.
- Rollback point: remove the three layout fields, their settings controls and
  handlers, the related CSS rules, and the documentation bullet from the files
  above, then rebuild with the documented D-drive MSVC commands. This checkout
  has no physical `.git` directory; the verified Release executable remains at
  `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe`.

## 2026-08-05 - Task: restore code-block boundary blank-line preference

### What was done

Restored MarkText's setting for removing unnecessary blank lines at the start
and end of fenced code blocks. The preference is enabled by default, persists
with the native settings file, applies to initial Muya parsing and runtime
option changes, and is exposed in the Lite settings dialog.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 4001
  modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  `-- --check` passed.
- D-drive x64 MSVC was loaded from
  `D:\Visual Studio\Common7\Tools\VsDevCmd.bat`; `cl.exe` and `link.exe`
  resolved under `D:\Visual Studio\VC\Tools\MSVC\14.51.36231`; Rust tests
  passed: 15 tests, 0 failures. `cargo build --release --locked` passed.
- WebView2 CDP verification passed with a Chinese fenced-code fixture: with
  the option disabled, the exact three leading and trailing blank lines
  survived the code-mode -> preview -> code-mode round-trip; with it enabled,
  the round-trip reduced the block to the content line and fence. The disabled
  setting remained disabled after a page reload, and page/console errors were
  zero.
- Cleanup passed: no Lite process or listening port 9333 remains;
  `frontend/dist`, `target/debug`, CDP temporary data, and Release
  intermediates were removed. Only `target/release/marktext-lite.exe` remains:
  17,769,472 bytes, SHA-256
  `0A52BDA147E90320F72C13E3452F11675D1AA229AD4DB72532316153165E6C76`.
  The pre-test AppData `settings.json` and `session.json` were restored with
  SHA-256 `8AD84BD139A88C20C12DB299720E24D8821C34194C08A866A66A1C1B864BF2A4`
  and `7B5840C6196FBDE571C05C5741F45661FECF99F75EC3EE88D998122B0AC973C`.

### Notes

- `packages/marktext-lite/src-tauri/src/main.rs` — adds the persisted setting
  field and its enabled-by-default value.
- `packages/marktext-lite/frontend/app.js` — passes the preference to Muya,
  synchronizes the settings control, and applies runtime changes.
- `packages/marktext-lite/frontend/index.html` — adds the settings checkbox.
- `docs/marktext-lite.md` — documents code-block boundary blank-line trimming.
- `progress.md` — appends this implementation and verification record.
- Rollback point: remove the new setting field, checkbox, Muya option wiring,
  and documentation bullet from the files above, then rebuild with the
  documented D-drive MSVC commands. This checkout has no physical `.git`
  directory; the verified Release executable remains at
  `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe`.

## 2026-08-05 - Task: restore heading anchor-link copying

### What was done

Connected Muya's heading hover copy control to the Lite host application. A
heading activation now resolves the current TOC entry and copies its GitHub-
style `#anchor` fragment to the Windows clipboard, with success and failure
feedback in the status bar.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 4001
  modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  `-- --check` passed.
- D-drive x64 MSVC was loaded from
  `D:\Visual Studio\Common7\Tools\VsDevCmd.bat`; `cargo test --locked`
  passed: 15 tests, 0 failures; `cargo build --release --locked` passed.
- Muya heading-copy parity test passed: 1 file, 5 tests, 0 failures.
- WebView2 CDP verification passed against the Release executable: clicking
  the `## Current scope` heading affordance showed the Chinese success notice,
  copied `#current-scope` to the Windows clipboard, and produced zero page or
  console errors.
- Cleanup passed: no Lite process or port 9333 listener remains;
  `frontend/dist`, `target/debug`, Release intermediates, and the temporary
  CDP profile are absent. Only `target/release/marktext-lite.exe` remains:
  17,769,472 bytes, SHA-256
  `EC49867B79886FF8D78972E6EF9C59B239C41F238F216442FD57D8CA5898DDA3`.

### Notes

- `packages/marktext-lite/frontend/app.js` — subscribes to
  `heading-copy-link`, copies the resolved GitHub slug, and reports the result.
- `docs/marktext-lite.md` — documents heading anchor-link copying.
- `progress.md` — appends this implementation and verification record.
- Rollback point: remove the `heading-copy-link` subscription and the related
  documentation bullet, then rebuild with the documented D-drive MSVC
  commands. This checkout has no physical `.git` directory; the previous
  verified Release executable remains at
  `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe`.

## 2026-08-05 - Task: restore per-document trailing-newline modes

### What was done

Added MarkText-compatible per-document trailing-newline handling. The settings
dialog and command palette can select preserve-as-is, remove-all, or ensure-one
trailing newline; the selected mode is stored in the session and is applied
only at the write boundary, leaving the live editor content unchanged. Old
sessions without the field default to preserve-as-is.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 4001
  modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  `-- --check` passed; `cargo test --locked` passed: 15 tests, 0 failures;
  `cargo build --release --locked` passed with the D-drive x64 MSVC
  environment.
- WebView2 CDP verification passed with a Chinese fixture containing multiple
  trailing newlines: delete-all wrote no final newline, ensure-one wrote one,
  and preserve left Muya's serialized content unchanged; the settings control
  and Ctrl+S path produced zero page or console errors.
- Session persistence passed through the real restore path: after writing
  `trim_trailing_newline: 0` to `session.json`, a restart without command-line
  document arguments restored value `0`. A command-line document argument
  intentionally takes startup precedence and skips session restoration.
- Cleanup passed: no Lite process or port 9333 listener remains;
  `frontend/dist`, `target/debug`, Release intermediates, and the temporary
  fixture/profile are absent. Only `target/release/marktext-lite.exe` remains:
  17,763,840 bytes, SHA-256
  `BFA08EBEAF679E44D4B1E85E80A1E6536031ADF20B001D3E2D9A403C3B8ACFAC`.

### Notes

- `packages/marktext-lite/src-tauri/src/main.rs` — preserves the trailing-
  newline field in serialized session tabs and defaults missing values.
- `packages/marktext-lite/frontend/app.js` — adds per-tab state, session
  restore, settings/command controls, and write-boundary normalization.
- `packages/marktext-lite/frontend/index.html` — adds the trailing-newline
  selector to document format settings.
- `docs/marktext-lite.md` — documents the three save modes.
- `progress.md` — appends this implementation and verification record.
- Rollback point: remove the `trim_trailing_newline` session field, the
  `adjustTrailingNewlines` save path, the selector and command entries, and
  the documentation bullet from the files above, then rebuild with the
  documented D-drive MSVC commands. This checkout has no physical `.git`
  directory; the verified Release executable remains at
  `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe`.

## 2026-08-05 - Task: restore MarkText folder-search filtering preferences

### What was done

Restored the remaining MarkText folder-search controls and behavior. Lite now
persists a maximum file-size limit, hidden-path inclusion, ignore-file
handling, and symbolic-link traversal with MarkText's defaults: no size limit,
hidden paths excluded, `.gitignore`/`.ignore` rules enabled, and symlinks
followed. The Rust filesystem boundary now uses the ripgrep-compatible
`ignore` walker, while explicit glob exclusions remain active. The settings
dialog exposes all four controls and applies changes to the next search.

The original user settings and session files were restored after verification;
their SHA-256 hashes match the pre-test records. A temporary test-state backup
and the previous Release executable remain under `D:\Temp` as rollback copies.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 4001
  modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  `-- --check` passed after formatting.
- D-drive x64 MSVC was loaded from
  `D:\Visual Studio\Common7\Tools\VsDevCmd.bat`; `cargo test --locked`
  passed: 16 tests, 0 failures.
- `cargo build --release --locked` passed. WebView2 CDP verification passed
  for default `.gitignore` filtering, hidden-file inclusion, ignore disabling,
  maximum six-byte filtering, symlink on/off behavior, settings persistence,
  and zero page or console errors.
- Cleanup passed: no Lite process or port 9333 listener remains;
  `frontend/dist`, `target/debug`, Release intermediates, the temporary search
  fixture, and the WebView2 profile are absent. Only
  `target/release/marktext-lite.exe` remains: 18,123,776 bytes, SHA-256
  `F7EA6F9865D8C0E4D826497E3F484D3A4B271DDF955E5E6A80CD167A4B102C69`.
- `C:\Users\UranusNo7\AppData\Roaming\com.marktext.lite\settings.json`
  and `session.json` were restored with SHA-256
  `8AD84BD139A88C20C12DB299720E24D8821C34194C08A866A66A1C1B864BF2A4` and
  `7B5840C6196FBDE571C05C5741F45661FECF99F75EC3EE88D998122B0AC973C`.

### Notes

- `packages/marktext-lite/src-tauri/Cargo.toml` — adds the ripgrep-compatible
  `ignore` filesystem walker and removes the direct `walkdir` dependency.
- `packages/marktext-lite/src-tauri/Cargo.lock` — locks `ignore` and its
  transitive traversal dependencies for repeatable builds.
- `packages/marktext-lite/src-tauri/src/main.rs` — persists the four search
  settings, parses size units, and applies ignore/hidden/size/symlink filters.
- `packages/marktext-lite/frontend/app.js` — loads, persists, validates, and
  passes the search settings to the native command.
- `packages/marktext-lite/frontend/index.html` — adds the four settings-dialog
  controls.
- `docs/marktext-lite.md` — documents the expanded folder-search behavior.
- `progress.md` — appends this implementation and verification record.
- Rollback point: remove the four search fields and `ignore` walker changes
  from the listed source files, restore the prior `Cargo.lock`, and rebuild;
  the pre-change Release executable is preserved at
  `D:\Temp\marktext-lite-release-before-search-20260805.exe`. This checkout
  has no physical `.git` directory.
## 2026-08-05 - Task: restore document encoding, line-ending, and heading preferences

### What was done

Completed the MarkText-compatible document read/write preferences that were
started before the pause. Lite now persists default encoding and line-ending
choices for new documents, optional encoding guessing and LF normalization when
opening files, and the preferred ATX/Setext heading style. The Rust boundary
keeps BOM and detected encoding metadata, normalizes editor content internally,
and applies the selected line-ending policy only at the write boundary.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 4001
  modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  `-- --check` passed.
- D-drive x64 MSVC was loaded from
  `D:\Visual Studio\Common7\Tools\VsDevCmd.bat`; `cargo test --locked`
  passed: 16 tests, 0 failures; `cargo build --release --locked` passed.
- WebView2 CDP verification passed against the Release executable: preview
  remained editable with Chinese text and no page or console errors; the new
  document status became `GB18030 · CRLF`; Setext heading insertion produced a
  heading underline; GB18030 auto-detection and CRLF/BOM preservation versus
  LF normalization matched the selected options at the byte level.
- Settings persistence passed across a restart. No Lite process or port 9333
  listener remains. The original user settings and session files were restored
  from verified backups with SHA-256
  `8AD84BD139A88C20C12DB299720E24D8821C34194C08A866A66A1C1B864BF2A4` and
  `7B5840C6196FBDE571C05C5741F45661FECF99F75EC3EE88D998122B0AC973C`.

### Notes

- `packages/marktext-lite/src-tauri/src/main.rs` — implements the document
  codec options, metadata, and read/write boundary behavior.
- `packages/marktext-lite/frontend/app.js` — passes read preferences, stores
  document metadata, and wires the settings to Muya heading serialization.
- `packages/marktext-lite/frontend/index.html` — exposes the file-read and
  heading-style controls.
- `packages/muya/src/types.ts` — adds the heading-style option type.
- `packages/muya/src/config/index.ts` — applies the heading-style default.
- `packages/muya/src/block/blockTransforms.ts` — emits Setext for new H1/H2
  blocks when requested.
- `packages/muya/src/clipboard/paste.ts` — preserves the heading style for
  HTML-to-Markdown paste.
- `docs/marktext-lite.md` — documents the restored preferences.
- `progress.md` — appends this verification record.
- Rollback point: restore the listed source files and documentation from the
  pre-change copies if available, or remove the new preference fields and
  Muya option wiring, then rebuild with the documented D-drive MSVC command.
  The current test-state backup is
  `D:\Temp\marktext-lite-encoding-test-state-20260805`; the verified Release
  executable is in `packages/marktext-lite/src-tauri/target/release`.

## 2026-08-05 - Task: restore MarkText theme preferences

### What was done

Added persistent theme preferences matching MarkText's theme workflow. Lite
now supports separate light-mode and dark-mode themes, optional following of
the Windows/WebView2 system color scheme, and custom CSS applied through an
independent style element. The settings dialog disables manual theme selection
while system following is active; the native Windows theme menu tracks the
effective theme and exposes the same follow-system toggle. Existing settings
files without the new fields retain the existing manual-theme behavior.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 4001
  modules.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml`
  `-- --check` passed.
- D-drive x64 MSVC was loaded from
  `D:\Visual Studio\Common7\Tools\VsDevCmd.bat`; `cargo test --locked`
  passed: 16 tests, 0 failures; `cargo build --release --locked` passed.
- WebView2 runtime assertions passed for 33 theme options, manual theme
  switching, system light/dark emulation, separate mode-theme selection,
  custom CSS application and clearing, disabled controls, and zero page or
  console errors. A second process launch confirmed persisted theme fields and
  custom CSS, with zero page or console errors.
- User `settings.json` and `session.json` were restored with SHA-256
  `8AD84BD139A88C20C12DB299720E24D8821C34194C08A866A66A1C1B864BF2A4` and
  `7B5840C6196FBDE571C05C5741F45661FECF99F75EC3EE88D998122B0AC973C`.
- Cleanup passed: no Lite process or port 9333 listener remains; workspace
  `frontend/dist`, Rust debug output, and Release intermediates are absent;
  only `target/release/marktext-lite.exe` remains. The executable is
  18,258,432 bytes with SHA-256
  `3D644372B486D215C21287AAF1147DDE22FD43B0D5E9CE33748FA00707DB7D69`.

### Notes

- `packages/marktext-lite/src-tauri/src/main.rs` — persists theme preferences,
  adds the native follow-system menu item, and synchronizes native theme item
  checks/enabled state.
- `packages/marktext-lite/frontend/app.js` — resolves system themes, listens
  for WebView2 color-scheme changes, applies custom CSS, and wires settings.
- `packages/marktext-lite/frontend/index.html` — adds theme-following,
  light/dark mode theme, and custom CSS controls.
- `packages/marktext-lite/frontend/style.css` — styles the theme preference
  group and custom CSS editor.
- `docs/marktext-lite.md` — documents system theme following and custom CSS.
- `progress.md` — appends this verification record.
- Reversible test backups remain at
  `D:\Temp\marktext-lite-theme-test-20260805` and build outputs moved out of
  the workspace are at `D:\Temp\marktext-lite-build-cache-20260805`.
- Rollback point: remove the four theme fields and native menu state changes,
  remove the theme controls/listener/style application from the three frontend
  files, restore the documentation bullet, and rebuild with the documented
  D-drive MSVC command. This checkout has no physical `.git` directory.

## 2026-08-05 - Task: finish file-tree exclusions, opened-files sidebar, and watcher modes

### What was done

Completed the MarkText Lite project-tree workflow additions. Settings now
persist comma-separated glob exclusions for file names and relative paths,
control visibility of the collapsible opened-files section, and select native
Windows or polling folder watching. Exclusions are applied during tree loads,
refreshes, and watcher events; the opened-files section supports switching
documents, saving all, closing all, and individual close actions.

### Testing

- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml
  -- --check` passed.
- `node --check packages/marktext-lite/frontend/app.js` passed.
- `pnpm --dir packages/marktext-lite build` passed; Vite transformed 4001
  modules.
- D-drive x64 MSVC was loaded from
  `D:\Visual Studio\Common7\Tools\VsDevCmd.bat`; `cargo build --release
  --locked` passed and `cargo test --locked` passed: 17 tests, 0 failures.
- Playwright/CDP runtime checks passed for default preview mode, editable
  Chinese input, CodeMirror source-mode switching, settings controls,
  exclusion-filtered tree results, polling watcher start/stop, opened-files
  collapse/expand/hide behavior, and external tree refresh. No page errors or
  console errors were observed.
- A real-config restart check confirmed the exclusion, polling, and
  opened-files settings persisted. User `settings.json` and `session.json`
  were restored with SHA-256
  `8AD84BD139A88C20C12DB299720E24D8821C34194C08A866A66A1C1B864BF2A4` and
  `7B5840C6196FBDE571C05C5741F45661FECF99F75EC3EEC88D998122B0AC973C`.
- Cleanup passed: no Lite process or port 9333 listener remains,
  `frontend/dist` and `src-tauri/target/debug` are absent, and
  `src-tauri/target/release` contains only `marktext-lite.exe`.

### Notes

- `packages/marktext-lite/src-tauri/src/main.rs` — adds persisted tree
  exclusions and native/polling watcher selection, including event filtering.
- `packages/marktext-lite/frontend/app.js` — wires the new settings, tree
  refreshes, watcher restarts, and opened-files sidebar actions.
- `packages/marktext-lite/frontend/index.html` — adds the three settings
  controls and opened-files sidebar structure.
- `packages/marktext-lite/frontend/style.css` — styles the opened-files
  section and related sidebar controls.
- `docs/marktext-lite.md` — documents exclusion globs, opened-files actions,
  and watcher modes.
- `progress.md` — appends this verification record.
- Rollback point: keep or restore
  `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe` with
  SHA-256 `4D82CBA158889E01E711590C5C23C5C01F288024E8BCD6EB1E8EFA1BD4012014`;
  this checkout has no physical `.git` directory, so source rollback requires
  the pre-change copies of the six files listed above and a fresh D-drive MSVC
  Release build.

## 2026-08-05 - Task: Clean local caches and publish the public GitHub repository

### What was done

- Removed 21 obsolete `D:\Temp\marktext-lite-*` build and verification
  directories, releasing 3,579,228,874 bytes (about 3.34 GiB); kept the
  configuration recovery backup `D:\Temp\marktext-lite-theme-test-20260805`.
- Initialized the repository on `main`, committed the existing MarkText Lite
  workspace as `9d80c0af0687227c1c187a3edef72a17811eee08`, and pushed it to the
  public repository `UranusNo7/marktext-lite`.
- Verified the dedicated Windows Actions workflow and its
  `marktext-lite-windows-x64` artifact.

### Testing

- Repository visibility, default branch, remote commit, and clean working tree
  were verified through GitHub CLI and Git.
- Staged-file checks found 1,883 files, no staged build directories, no files
  over 10 MB, and no common private-key or service-token content. Existing
  upstream whitespace warnings from `git diff --check` were left unchanged.
- GitHub Actions run `30972872839` completed successfully in 7m40s. The
  Windows executable was verified at 18,355,200 bytes with SHA-256
  `4B57E16EBECADCC68054A76D22A9EF642F10FC630A67C2B435067A686775BF57`.
- The artifact API reports `marktext-lite-windows-x64` as present and not
  expired; only the configuration recovery backup remains under
  `D:\Temp\marktext-lite-*`.

### Notes

- `progress.md` - appends this cleanup, publication, and Actions verification
  record.
- Repository metadata was initialized in `.git`; no application source files
  were changed in this task.
- Rollback point: source publication commit
  `9d80c0af0687227c1c187a3edef72a17811eee08`; revert this task's follow-up
  record commit if needed. The removed temporary caches were intentionally
  deleted and are not part of the repository.

## 2026-08-05 - Task: Match MarkText menu layout and remove the Windows console

### What was done

- Added the release-only Windows GUI subsystem declaration to the Rust entry
  point so launching `marktext-lite.exe` does not create a console window.
- Removed duplicate top-toolbar actions and the visible format toolbar; the
  existing Tauri native File, Edit, Paragraph, Format, Window, Theme, View,
  and Help menus are now the primary command surface, matching MarkText's
  menu-oriented layout. The document title remains in the compact header.
- Updated `docs/marktext-lite.md` to describe the native-menu layout and pushed
  the implementation as commit `fd8828013bd8a3b950b5e9677ed397c57e82b021`.

### Testing

- `node --check packages/marktext-lite/frontend/app.js` passed.
- `cargo fmt --manifest-path packages/marktext-lite/src-tauri/Cargo.toml
  -- --check` passed.
- `pnpm --dir packages/marktext-lite build` passed with 4,001 modules
  transformed; only the existing large-chunk warning was reported.
- `cargo build --release --locked` passed with the D-drive MSVC toolchain.
  `cargo test --locked` passed: 17 tests, 0 failures.
- The local release executable reported PE subsystem `2 / WINDOWS_GUI`; a
  direct startup test found zero `conhost.exe` children and exited cleanly.
- Build-cache cleanup passed: `frontend/dist` and `src-tauri/target/debug`
  were removed, and `src-tauri/target/release` retains only
  `marktext-lite.exe`.
- GitHub Actions run `30973904905` completed successfully in 7m25s for commit
  `fd8828013bd8a3b950b5e9677ed397c57e82b021`. Its executable was verified at
  18,354,688 bytes with SHA-256
  `ACDA0674FF9B5A92FB814C4E03522B3ADD1E68ABF9BDD0AE95C1C81611964C5E`.
  The non-expired `marktext-lite-windows-x64` artifact is available.

### Notes

- `packages/marktext-lite/src-tauri/src/main.rs` - suppresses the release
  console subsystem on Windows.
- `packages/marktext-lite/frontend/index.html` - removes duplicate toolbar
  commands and hides the format toolbar in favor of the native menu.
- `docs/marktext-lite.md` - documents the menu-oriented shell layout.
- `progress.md` - appends this implementation and verification record.
- Rollback point: code commit
  `fd8828013bd8a3b950b5e9677ed397c57e82b021`; revert the follow-up record
  commit if only the progress entry needs to be removed.

## 2026-08-05 - Task: Keep only the MarkText Lite source tree

### What was done

- Removed the obsolete Electron desktop package, website package, legacy
  `packages/muyajs` package, Electron-only scripts/configuration, and unrelated
  CI/editor configuration from the workspace.
- Retained `packages/marktext-lite` and its active `packages/muya` editor-core
  dependency, and reduced the root workspace metadata to those packages.
- Moved the two Lite export themes into the Lite package and updated its
  frontend reference paths.
- Rebuilt the Windows Release executable after regenerating the frontend, then
  removed generated frontend output and Rust intermediates, leaving only the
  runnable Release executable in the local output directory.

### Testing

- `pnpm install --frozen-lockfile --ignore-scripts --filter marktext-lite...`
  passed with the reduced workspace lockfile.
- `pnpm build` passed; Vite transformed 4,001 modules.
- `cargo build --release --locked --manifest-path
  packages/marktext-lite/src-tauri/Cargo.toml` passed with the D-drive Visual
  Studio MSVC environment.
- Release cleanup verification passed: only
  `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe` remains;
  `packages/marktext-lite/frontend/dist` is absent. The executable is
  18,343,936 bytes with SHA-256
  `14563FF76063557528586C9B07117E5B5B5BC22132D675109192AC8B1325C3F1`.

### Notes

- Removed source groups: `.github` Electron/website workflows and templates,
  `packages/desktop`, `packages/website`, `packages/muyajs`, and the root
  Electron-only scripts/configuration.
- Retained source groups: `packages/marktext-lite`, `packages/muya`, Lite
  documentation, the Lite workflow, root workspace metadata, and licenses.
- `packages/marktext-lite/frontend/themes/export/academic.theme.css` and
  `packages/marktext-lite/frontend/themes/export/liber.theme.css` - keep the
  export themes required by Lite.
- `progress.md` - appends this cleanup and verification record.
- Rollback point: restore commit
  `fd8828013bd8a3b950b5e9677ed397c57e82b021` before this cleanup; the local
  generated executable can be rebuilt from the retained source tree.

## 2026-08-05 - Task: Verify the Lite-only public Actions build

### What was done

- Pushed the Lite-only cleanup as commit `bb5393b3ec6049f4075e3854db36d257ca549127`
  to the public `UranusNo7/marktext-lite` repository.
- Confirmed the dedicated Windows workflow built and uploaded the executable
  artifact for the exact cleanup commit.

### Testing

- GitHub Actions run `30978056187` completed successfully in 6m49s; frontend
  installation/build, Rust Release compilation, executable verification, and
  artifact upload all passed.
- The runner executable was 18,354,688 bytes with SHA-256
  `58FBA474BCB89EED89799E61D20FEF4843FF65962FB48CCAE4EE45A345780DBA`.
- Artifact `marktext-lite-windows-x64` was uploaded successfully with ID
  `8919153731`; its artifact ZIP digest is
  `e45b3c74d284803ca42c219162c2229d53fa2baa94e70562b50e3cbce7896046` and
  retention is 14 days.

### Notes

- `.github/workflows/marktext-lite.yml` - remains the only build workflow and
  publishes the Windows x64 executable artifact.
- `progress.md` - appends the remote Actions verification record.
- Rollback point: the source cleanup commit is
  `bb5393b3ec6049f4075e3854db36d257ca549127`; the prior source state is
  `fd8828013bd8a3b950b5e9677ed397c57e82b021`.
