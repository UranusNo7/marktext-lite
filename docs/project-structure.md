# Project structure

This repository contains the Windows-native MarkText Lite implementation.

~~~text
<repo-root>/
  packages/
    muya/             TypeScript Muya editor engine and tests.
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

packages/marktext-lite does not depend on Electron. Its Vite frontend depends
on the repository's @muyajs/core package for the WYSIWYG editor engine. The
GitHub Action installs only the Lite/Muya workspace closure with pnpm; the
Tauri shell and Rust commands remain under src-tauri and the generated
frontend/dist directory is ignored.
