# Project structure

This repository contains the existing MarkText application and a separate
Windows-native Tauri Lite implementation.

~~~text
<repo-root>/
  packages/
    desktop/          Existing Electron + Vue MarkText application.
    muyajs/           Legacy JavaScript Muya editor engine.
    muya/             TypeScript Muya editor engine and tests.
    website/          MarkText documentation website.
    marktext-lite/    Windows-only Rust + Tauri Markdown editor.
      package.json
      vite.config.js
      frontend/
        index.html
        style.css
        app.js
      src-tauri/
        Cargo.toml
        Cargo.lock
        build.rs
        tauri.conf.json
        capabilities/
        icons/
        src/main.rs
  docs/
    marktext-lite.md  Lite build, usage, and feature scope.
    project-structure.md
  .github/
    workflows/
      marktext-lite.yml  Windows x64 Lite build and artifact upload.
~~~

packages/marktext-lite does not depend on Electron, but its Vite frontend
depends on the repository's @muyajs/core package so the WYSIWYG behavior stays
aligned with MarkText. The GitHub Action installs only the marktext-lite
workspace closure with pnpm; the Tauri shell and Rust commands remain under
src-tauri and the generated frontend/dist directory is ignored.
