# MarkText Lite

MarkText Lite 是面向 Windows 的轻量 Markdown 编辑器。它使用 Rust、Tauri、WebView2 和 Muya 编辑器核心，不包含 Electron 或内置 Chromium 运行时。

## 下载

从 [GitHub Release](https://github.com/UranusNo7/marktext-lite/releases/latest) 下载 `marktext-lite.exe`。

当前版本：`v0.2.0`，仅提供 Windows x64 构建。

## 功能

- 所见即所得 Markdown 编辑和实时预览。
- 中文输入、中文界面和中文字体回退。
- 预览、分栏和代码模式切换。
- 粗体、斜体、下划线、删除线、标题、列表、表格、公式和代码块。
- 文件、文件夹、标签页、搜索替换、目录和最近项目管理。
- HTML、PDF 导出和 Windows 打印。
- 原生 Windows 菜单，不启动 CMD 窗口。

## 本地构建

需要 Rust MSVC 工具链、Visual Studio C++ Build Tools、Windows SDK、Node.js 20+ 和 pnpm 10+。

```powershell
pnpm install --frozen-lockfile --ignore-scripts --filter marktext-lite...
pnpm --dir packages/marktext-lite build
cargo build --release --locked --manifest-path packages/marktext-lite/src-tauri/Cargo.toml
```

可执行文件位于 `packages/marktext-lite/src-tauri/target/release/marktext-lite.exe`。

## 项目结构

- `packages/marktext-lite`：Tauri Windows 外壳和前端界面。
- `packages/muya`：Lite 使用的 TypeScript Muya 编辑器核心。
- `docs/`：构建、功能和项目结构说明。
- `.github/workflows/marktext-lite.yml`：Windows x64 GitHub Actions 构建。
