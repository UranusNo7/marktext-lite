#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::{
    collections::{BTreeMap, HashMap},
    fs,
    fs::OpenOptions,
    path::{Component, Path, PathBuf},
    process::Command,
    sync::{
        atomic::{AtomicU64, Ordering},
        mpsc, Mutex,
    },
    time::{Duration, SystemTime, UNIX_EPOCH},
};

use base64::{engine::general_purpose, Engine as _};
use encoding_rs::{Encoding, GB18030, SHIFT_JIS, UTF_16BE, UTF_16LE, WINDOWS_1252};
use ignore::WalkBuilder;
use notify::{
    recommended_watcher, Config as NotifyConfig, PollWatcher, RecommendedWatcher, RecursiveMode,
    Watcher,
};
use pulldown_cmark::{html, Options, Parser};
use regex::{Regex, RegexBuilder};
use rfd::FileDialog;
use serde::{Deserialize, Serialize};
use tauri::{
    menu::{MenuBuilder, MenuItemKind, SubmenuBuilder},
    AppHandle, Emitter, Manager, Runtime, State, WebviewUrl, WebviewWindow, WebviewWindowBuilder,
    Window,
};
use trash::delete as move_to_trash;

#[cfg(windows)]
use webview2_com::{
    Microsoft::Web::WebView2::Win32::{ICoreWebView2Environment6, ICoreWebView2_7},
    PrintToPdfCompletedHandler,
};

#[cfg(windows)]
use windows::{
    core::{w, Interface, HSTRING},
    Win32::{
        Foundation::HGLOBAL,
        System::{
            DataExchange::{
                CloseClipboard, GetClipboardData, OpenClipboard, RegisterClipboardFormatW,
            },
            Memory::{GlobalLock, GlobalSize, GlobalUnlock},
        },
    },
};

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(default)]
struct Settings {
    theme: String,
    follow_system_theme: bool,
    light_mode_theme: String,
    dark_mode_theme: String,
    custom_css: String,
    preview_mode: String,
    text_direction: String,
    end_of_line: String,
    default_encoding: String,
    auto_guess_encoding: bool,
    auto_normalize_line_endings: bool,
    prefer_heading_style: String,
    sidebar_visible: bool,
    tab_bar_visible: bool,
    word_wrap: bool,
    font_size: u32,
    editor_font_family: String,
    line_height: f32,
    code_font_size: u32,
    code_font_family: String,
    code_block_line_numbers: bool,
    trim_unnecessary_code_block_empty_lines: bool,
    wrap_code_blocks: bool,
    tab_size: u32,
    auto_pair_bracket: bool,
    auto_pair_markdown_syntax: bool,
    auto_pair_quote: bool,
    hide_quick_insert_hint: bool,
    hide_link_popup: bool,
    auto_check: bool,
    prefer_loose_list_item: bool,
    bullet_list_marker: String,
    order_list_delimiter: String,
    list_indentation: serde_json::Value,
    frontmatter_type: String,
    super_sub_script: bool,
    footnote: bool,
    html_enabled: bool,
    gitlab_compatibility: bool,
    sequence_theme: String,
    plantuml_server: String,
    zoom: f32,
    file_sort_by: String,
    file_sort_order: String,
    hide_scrollbar: bool,
    word_wrap_in_toc: bool,
    tree_path_exclude_patterns: Vec<String>,
    opened_files_in_sidebar: bool,
    watcher_use_polling: bool,
    editor_line_width: String,
    auto_save: bool,
    auto_save_delay: u64,
    search_exclusions: String,
    search_max_file_size: String,
    search_include_hidden: bool,
    search_no_ignore: bool,
    search_follow_symlinks: bool,
    image_insert_action: String,
    image_uploader: String,
    image_cli_script: String,
    image_folder_path: String,
    image_prefer_relative: bool,
    image_relative_directory: String,
    recent_documents: Vec<String>,
    recent_folders: Vec<String>,
    restore_session: bool,
    spellcheck_enabled: bool,
    spellcheck_hide_marks: bool,
    spellcheck_language: String,
    spellcheck_dictionary: Vec<String>,
    keybindings: BTreeMap<String, String>,
    open_files_new_window: bool,
    open_folders_new_window: bool,
    startup_action: String,
    startup_folder: String,
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            theme: "dark".to_owned(),
            follow_system_theme: false,
            light_mode_theme: "light".to_owned(),
            dark_mode_theme: "dark".to_owned(),
            custom_css: String::new(),
            preview_mode: "preview".to_owned(),
            text_direction: "ltr".to_owned(),
            end_of_line: "default".to_owned(),
            default_encoding: "utf8".to_owned(),
            auto_guess_encoding: true,
            auto_normalize_line_endings: false,
            prefer_heading_style: "atx".to_owned(),
            sidebar_visible: true,
            tab_bar_visible: true,
            word_wrap: true,
            font_size: 15,
            editor_font_family: "Microsoft YaHei".to_owned(),
            line_height: 1.6,
            code_font_size: 14,
            code_font_family: "DejaVu Sans Mono".to_owned(),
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
            bullet_list_marker: "-".to_owned(),
            order_list_delimiter: ".".to_owned(),
            list_indentation: serde_json::json!(1),
            frontmatter_type: "-".to_owned(),
            super_sub_script: false,
            footnote: false,
            html_enabled: true,
            gitlab_compatibility: false,
            sequence_theme: "hand".to_owned(),
            plantuml_server: "https://www.plantuml.com/plantuml".to_owned(),
            zoom: 1.0,
            file_sort_by: "created".to_owned(),
            file_sort_order: "asc".to_owned(),
            hide_scrollbar: false,
            word_wrap_in_toc: false,
            tree_path_exclude_patterns: Vec::new(),
            opened_files_in_sidebar: true,
            watcher_use_polling: false,
            editor_line_width: String::new(),
            auto_save: false,
            auto_save_delay: 5000,
            search_exclusions: String::new(),
            search_max_file_size: String::new(),
            search_include_hidden: false,
            search_no_ignore: false,
            search_follow_symlinks: true,
            image_insert_action: "folder".to_owned(),
            image_uploader: "picgo".to_owned(),
            image_cli_script: String::new(),
            image_folder_path: String::new(),
            image_prefer_relative: false,
            image_relative_directory: "assets".to_owned(),
            recent_documents: Vec::new(),
            recent_folders: Vec::new(),
            restore_session: true,
            spellcheck_enabled: true,
            spellcheck_hide_marks: false,
            spellcheck_language: "en-US".to_owned(),
            spellcheck_dictionary: Vec::new(),
            keybindings: BTreeMap::new(),
            open_files_new_window: false,
            open_folders_new_window: false,
            startup_action: "restore".to_owned(),
            startup_folder: String::new(),
        }
    }
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(default)]
struct NativeSelectionState {
    is_disabled: bool,
    is_multiline: bool,
    is_loose_list_item: bool,
    is_table: bool,
    is_code_fences: bool,
    is_code_content: bool,
    has_front_matter: bool,
    affiliation: BTreeMap<String, bool>,
    formats: Vec<String>,
}

#[derive(Clone, Debug, Deserialize)]
#[serde(default)]
struct NativeMenuState {
    mode: String,
    text_direction: String,
    typewriter: bool,
    focus: bool,
    sidebar_visible: bool,
    tab_bar_visible: bool,
    auto_save: bool,
    theme: String,
    follow_system_theme: bool,
    line_ending: String,
    recent_documents: Vec<String>,
    recent_folders: Vec<String>,
    selection: NativeSelectionState,
}

impl Default for NativeMenuState {
    fn default() -> Self {
        Self {
            mode: "preview".to_owned(),
            text_direction: "ltr".to_owned(),
            typewriter: false,
            focus: false,
            sidebar_visible: true,
            tab_bar_visible: true,
            auto_save: false,
            theme: "dark".to_owned(),
            follow_system_theme: false,
            line_ending: "lf".to_owned(),
            recent_documents: Vec::new(),
            recent_folders: Vec::new(),
            selection: NativeSelectionState::default(),
        }
    }
}

#[derive(Clone, Debug, Deserialize, Serialize)]
struct Document {
    path: String,
    content: String,
    encoding: String,
    bom: bool,
    line_ending: String,
    adjust_line_ending_on_save: bool,
    fingerprint: FileFingerprint,
}

fn default_trailing_newline() -> u8 {
    2
}

#[derive(Clone, Debug, Deserialize, Serialize, Default)]
#[serde(default)]
struct SessionTab {
    path: Option<String>,
    content: Option<String>,
    encoding: String,
    bom: bool,
    line_ending: String,
    adjust_line_ending_on_save: Option<bool>,
    #[serde(default = "default_trailing_newline")]
    trim_trailing_newline: u8,
    dirty: bool,
}

#[derive(Clone, Debug, Deserialize, Serialize, Default)]
#[serde(default)]
struct SessionState {
    tabs: Vec<SessionTab>,
    active_index: usize,
    folder: Option<String>,
}

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq, Eq)]
struct FileFingerprint {
    size: u64,
    modified_ms: u64,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
struct FileEntry {
    name: String,
    path: String,
    created_ms: u64,
    modified_ms: u64,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
struct ProjectTree {
    name: String,
    path: String,
    folders: Vec<ProjectTree>,
    files: Vec<FileEntry>,
}

enum FolderWatcher {
    Recommended(RecommendedWatcher),
    Poll(PollWatcher),
}

#[derive(Clone, Debug, Deserialize, Serialize)]
struct ImagePathEntry {
    file: String,
    #[serde(rename = "type")]
    kind: String,
}

#[derive(Default)]
struct AppState {
    folder_watcher: Mutex<Option<FolderWatcher>>,
    pending_window_paths: Mutex<HashMap<String, String>>,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
struct SearchMatch {
    line: usize,
    column: usize,
    line_text: String,
    before: String,
    matched: String,
    after: String,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
struct SearchResult {
    name: String,
    path: String,
    matches: Vec<SearchMatch>,
}

fn command_error(error: impl std::fmt::Display) -> String {
    error.to_string()
}

fn file_fingerprint(path: &Path) -> Result<FileFingerprint, String> {
    let metadata = fs::metadata(path).map_err(command_error)?;
    let modified_ms = metadata
        .modified()
        .ok()
        .and_then(|modified| modified.duration_since(UNIX_EPOCH).ok())
        .map(|duration| duration.as_millis().min(u64::MAX as u128) as u64)
        .unwrap_or(0);

    Ok(FileFingerprint {
        size: metadata.len(),
        modified_ms,
    })
}

fn system_time_millis(time: Option<SystemTime>) -> u64 {
    time.and_then(|value| value.duration_since(UNIX_EPOCH).ok())
        .map(|duration| duration.as_millis().min(u64::MAX as u128) as u64)
        .unwrap_or(0)
}

fn normalize_line_endings(content: &str) -> String {
    content.replace("\r\n", "\n").replace('\r', "\n")
}

fn detect_line_ending(content: &str) -> String {
    let has_crlf = content.contains("\r\n");
    let has_lf = content.replace("\r\n", "").contains('\n');
    if has_crlf && !has_lf {
        "crlf".to_owned()
    } else {
        "lf".to_owned()
    }
}

fn preferred_line_ending(value: &str) -> &'static str {
    match value {
        "crlf" => "crlf",
        "lf" => "lf",
        _ if cfg!(windows) => "crlf",
        _ => "lf",
    }
}

fn decode_with(encoding: &'static Encoding, bytes: &[u8]) -> Option<String> {
    let (content, _, had_errors) = encoding.decode(bytes);
    (!had_errors).then(|| content.into_owned())
}

fn decode_markdown_with_options(bytes: &[u8], auto_guess_encoding: bool) -> (String, String, bool) {
    if bytes.starts_with(&[0xEF, 0xBB, 0xBF]) {
        if let Some(content) = decode_with(encoding_rs::UTF_8, &bytes[3..]) {
            return (content, "utf8".to_owned(), true);
        }
    }
    if bytes.starts_with(&[0xFF, 0xFE]) {
        if let Some(content) = decode_with(UTF_16LE, &bytes[2..]) {
            return (content, "utf16le".to_owned(), true);
        }
    }
    if bytes.starts_with(&[0xFE, 0xFF]) {
        if let Some(content) = decode_with(UTF_16BE, &bytes[2..]) {
            return (content, "utf16be".to_owned(), true);
        }
    }
    if !auto_guess_encoding {
        return (
            String::from_utf8_lossy(bytes).into_owned(),
            "utf8".to_owned(),
            false,
        );
    }
    if let Ok(content) = std::str::from_utf8(bytes) {
        return (content.to_owned(), "utf8".to_owned(), false);
    }
    if let Some(content) = decode_with(GB18030, bytes) {
        return (content, "gb18030".to_owned(), false);
    }
    if let Some(content) = decode_with(SHIFT_JIS, bytes) {
        return (content, "shift_jis".to_owned(), false);
    }
    let (content, _, _) = WINDOWS_1252.decode(bytes);
    (content.into_owned(), "windows-1252".to_owned(), false)
}

fn decode_markdown(bytes: &[u8]) -> (String, String, bool) {
    decode_markdown_with_options(bytes, true)
}

fn encoding_for_name(name: &str) -> Option<&'static Encoding> {
    match name.to_ascii_lowercase().as_str() {
        "utf8" | "utf-8" => Some(encoding_rs::UTF_8),
        "utf16le" | "utf-16le" => Some(UTF_16LE),
        "utf16be" | "utf-16be" => Some(UTF_16BE),
        "gbk" | "gb2312" | "gb18030" => Some(GB18030),
        "shift_jis" | "shift-jis" | "sjis" => Some(SHIFT_JIS),
        "windows-1252" | "cp1252" => Some(WINDOWS_1252),
        _ => None,
    }
}

fn encode_markdown(content: &str, encoding: &str, bom: bool) -> Result<Vec<u8>, String> {
    let encoding =
        encoding_for_name(encoding).ok_or_else(|| format!("不支持的文件编码: {encoding}"))?;
    let (encoded, _, had_errors) = encoding.encode(content);
    if had_errors {
        return Err(format!("文件内容无法编码为 {encoding:?}"));
    }

    let mut bytes = Vec::with_capacity(encoded.len() + 3);
    let add_bom = bom || encoding == UTF_16LE || encoding == UTF_16BE;
    if add_bom {
        if encoding == encoding_rs::UTF_8 {
            bytes.extend_from_slice(&[0xEF, 0xBB, 0xBF]);
        } else if encoding == UTF_16LE {
            bytes.extend_from_slice(&[0xFF, 0xFE]);
        } else if encoding == UTF_16BE {
            bytes.extend_from_slice(&[0xFE, 0xFF]);
        }
    }
    bytes.extend_from_slice(&encoded);
    Ok(bytes)
}

fn read_document_with_options(
    path: &Path,
    preferred_eol: &str,
    auto_guess_encoding: bool,
    auto_normalize_line_endings: bool,
) -> Result<Document, String> {
    let bytes = fs::read(path).map_err(command_error)?;
    let (raw_content, encoding, bom) = decode_markdown_with_options(&bytes, auto_guess_encoding);
    let has_crlf = raw_content.contains("\r\n");
    let has_lf = raw_content.replace("\r\n", "").contains('\n');
    let line_ending = if has_lf && !has_crlf {
        "lf".to_owned()
    } else if has_crlf && !has_lf {
        "crlf".to_owned()
    } else {
        preferred_line_ending(preferred_eol).to_owned()
    };
    let adjust_line_ending_on_save = line_ending == "crlf" && !auto_normalize_line_endings;
    let content = normalize_line_endings(&raw_content);
    Ok(Document {
        path: path.to_string_lossy().into_owned(),
        content,
        encoding,
        bom,
        line_ending,
        adjust_line_ending_on_save,
        fingerprint: file_fingerprint(path)?,
    })
}

fn read_document(path: &Path) -> Result<Document, String> {
    read_document_with_options(path, "lf", true, false)
}

fn write_document(
    path: &Path,
    content: &str,
    encoding: &str,
    bom: bool,
    line_ending: &str,
    adjust_line_ending_on_save: bool,
) -> Result<FileFingerprint, String> {
    let content = if adjust_line_ending_on_save {
        let line_ending = match line_ending {
            "crlf" => "\r\n",
            _ => "\n",
        };
        normalize_line_endings(content).replace('\n', line_ending)
    } else {
        content.to_owned()
    };
    let bytes = encode_markdown(&content, encoding, bom)?;
    fs::write(path, bytes).map_err(command_error)?;
    file_fingerprint(path)
}

fn settings_path(app: &AppHandle) -> Result<PathBuf, String> {
    let directory = app.path().app_config_dir().map_err(command_error)?;
    fs::create_dir_all(&directory).map_err(command_error)?;
    Ok(directory.join("settings.json"))
}

fn session_path(app: &AppHandle) -> Result<PathBuf, String> {
    let settings = settings_path(app)?;
    settings
        .parent()
        .map(|directory| directory.join("session.json"))
        .ok_or_else(|| "无法确定会话目录。".to_owned())
}

fn is_markdown_path(path: &Path) -> bool {
    path.extension()
        .and_then(|extension| extension.to_str())
        .is_some_and(|extension| {
            matches!(
                extension.to_ascii_lowercase().as_str(),
                "md" | "markdown" | "mdown" | "mkdn" | "mkd" | "mdwn" | "mdtxt" | "mdtext" | "txt"
            )
        })
}

const PANDOC_EXTENSIONS: &[&str] = &[
    "html", "docx", "odt", "latex", "tex", "ltx", "rst", "rest", "org", "wiki", "dokuwiki",
    "textile", "opml", "epub",
];

fn is_pandoc_path(path: &Path) -> bool {
    path.extension()
        .and_then(|extension| extension.to_str())
        .is_some_and(|extension| {
            PANDOC_EXTENSIONS
                .iter()
                .any(|supported| extension.eq_ignore_ascii_case(supported))
        })
}

fn pandoc_command() -> Result<PathBuf, String> {
    if let Some(configured) = std::env::var_os("MARKTEXT_PANDOC") {
        let path = PathBuf::from(configured);
        if path.is_file() {
            return Ok(path);
        }
        return Err("MARKTEXT_PANDOC 指向的 Pandoc 文件不存在。".to_owned());
    }
    Ok(PathBuf::from("pandoc"))
}

fn import_with_pandoc(path: &Path) -> Result<String, String> {
    if !path.is_file() {
        return Err("要导入的文件不存在。".to_owned());
    }
    if !is_pandoc_path(path) {
        return Err(format!(
            "不支持导入此文件类型。支持: {}。",
            PANDOC_EXTENSIONS.join(", ")
        ));
    }

    let command = pandoc_command()?;
    let output = Command::new(&command)
        .args(["-s"])
        .arg(path)
        .args(["-t", "markdown"])
        .output()
        .map_err(|error| {
            if error.kind() == std::io::ErrorKind::NotFound {
                "未找到 Pandoc。请安装 Pandoc，或设置 MARKTEXT_PANDOC 指向 pandoc.exe。".to_owned()
            } else {
                format!("启动 Pandoc 失败: {error}")
            }
        })?;

    if !output.status.success() {
        let detail = String::from_utf8_lossy(&output.stderr).trim().to_owned();
        return Err(if detail.is_empty() {
            format!("Pandoc 转换失败，退出码: {}", output.status)
        } else {
            format!("Pandoc 转换失败: {detail}")
        });
    }

    String::from_utf8(output.stdout).map_err(|error| format!("Pandoc 输出不是 UTF-8: {error}"))
}

#[tauri::command]
fn initial_documents(
    preferred_line_ending: Option<String>,
    auto_guess_encoding: Option<bool>,
    auto_normalize_line_endings: Option<bool>,
) -> Result<Vec<Document>, String> {
    let preferred_line_ending = preferred_line_ending.unwrap_or_else(|| "lf".to_owned());
    let auto_guess_encoding = auto_guess_encoding.unwrap_or(true);
    let auto_normalize_line_endings = auto_normalize_line_endings.unwrap_or(false);
    std::env::args_os()
        .skip(1)
        .map(PathBuf::from)
        .filter(|path| !path.to_string_lossy().starts_with('-'))
        .filter(|path| path.is_file() && is_markdown_path(path))
        .map(|path| {
            read_document_with_options(
                &path,
                &preferred_line_ending,
                auto_guess_encoding,
                auto_normalize_line_endings,
            )
        })
        .collect()
}

#[tauri::command]
fn path_kind(path: String) -> Result<String, String> {
    let path = Path::new(&path);
    let metadata = fs::metadata(path).map_err(command_error)?;
    if metadata.is_dir() {
        return Ok("folder".to_owned());
    }
    if metadata.is_file() && is_markdown_path(path) {
        return Ok("file".to_owned());
    }
    if metadata.is_file() && is_pandoc_path(path) {
        return Ok("import".to_owned());
    }
    Err("仅支持 Markdown/TXT 文件或文件夹。".to_owned())
}

#[tauri::command]
fn pick_open_file() -> Option<String> {
    FileDialog::new()
        .add_filter("Markdown", &["md", "markdown", "mdown", "txt"])
        .pick_file()
        .map(|path| path.to_string_lossy().into_owned())
}

#[tauri::command]
fn pick_import_file() -> Option<String> {
    FileDialog::new()
        .add_filter("Pandoc 支持的文件", PANDOC_EXTENSIONS)
        .pick_file()
        .map(|path| path.to_string_lossy().into_owned())
}

#[tauri::command]
fn import_document(path: String) -> Result<String, String> {
    import_with_pandoc(Path::new(&path))
}

#[tauri::command]
fn pick_save_file(suggested_name: Option<String>) -> Option<String> {
    let mut dialog = FileDialog::new().add_filter("Markdown", &["md"]);
    if let Some(name) = suggested_name {
        dialog = dialog.set_file_name(&name);
    }
    dialog
        .save_file()
        .map(|path| path.to_string_lossy().into_owned())
}

#[tauri::command]
fn pick_export_file(format: String, suggested_name: Option<String>) -> Option<String> {
    let (label, extensions, default_extension) = match format.as_str() {
        "html" => ("HTML", &["html", "htm"][..], "html"),
        "pdf" => ("PDF", &["pdf"][..], "pdf"),
        _ => return None,
    };

    let mut dialog = FileDialog::new().add_filter(label, extensions);
    if let Some(name) = suggested_name {
        dialog = dialog.set_file_name(&name);
    }

    dialog.save_file().map(|path| {
        if path.extension().is_none() {
            path.with_extension(default_extension)
                .to_string_lossy()
                .into_owned()
        } else {
            path.to_string_lossy().into_owned()
        }
    })
}

#[tauri::command]
fn pick_image_file() -> Option<String> {
    FileDialog::new()
        .add_filter(
            "Images",
            &["png", "jpg", "jpeg", "gif", "webp", "bmp", "svg"],
        )
        .pick_file()
        .map(|path| path.to_string_lossy().into_owned())
}

fn is_image_path(path: &Path) -> bool {
    path.extension()
        .and_then(|extension| extension.to_str())
        .is_some_and(|extension| {
            matches!(
                extension.to_ascii_lowercase().as_str(),
                "png" | "jpg" | "jpeg" | "gif" | "webp" | "bmp" | "svg" | "ico" | "avif"
            )
        })
}

fn fuzzy_subsequence(value: &str, query: &str) -> bool {
    let lower_value = value.to_lowercase();
    let mut value_chars = lower_value.chars();
    query
        .to_lowercase()
        .chars()
        .all(|query_char| value_chars.any(|value_char| value_char == query_char))
}

#[tauri::command]
fn search_image_paths(
    document_path: Option<String>,
    src: String,
) -> Result<Vec<ImagePathEntry>, String> {
    let trimmed = src.trim();
    if trimmed.is_empty()
        || trimmed.starts_with("data:")
        || trimmed.starts_with("http://")
        || trimmed.starts_with("https://")
    {
        return Ok(Vec::new());
    }

    let document_directory = document_path
        .as_deref()
        .and_then(|path| Path::new(path).parent())
        .unwrap_or_else(|| Path::new("."));
    let requested = Path::new(trimmed);
    let full_path = if requested.is_absolute() {
        requested.to_path_buf()
    } else {
        document_directory.join(requested)
    };
    let has_trailing_separator = trimmed.ends_with('/') || trimmed.ends_with('\\');
    let (directory, search_key) = if has_trailing_separator {
        let requested_directory = Path::new(trimmed.trim_end_matches(['/', '\\']));
        let directory = if requested_directory.is_absolute() {
            requested_directory.to_path_buf()
        } else {
            document_directory.join(requested_directory)
        };
        (directory, String::new())
    } else {
        (
            full_path
                .parent()
                .map(Path::to_path_buf)
                .unwrap_or_else(|| document_directory.to_path_buf()),
            full_path
                .file_name()
                .and_then(|name| name.to_str())
                .unwrap_or_default()
                .to_owned(),
        )
    };

    let mut entries = Vec::new();
    for entry in fs::read_dir(&directory).map_err(command_error)? {
        let entry = entry.map_err(command_error)?;
        let path = entry.path();
        let name = entry.file_name().to_string_lossy().into_owned();
        let kind = if path.is_dir() {
            "directory"
        } else if path.is_file() && is_image_path(&path) {
            "image"
        } else {
            continue;
        };
        if fuzzy_subsequence(&name, &search_key) {
            entries.push(ImagePathEntry {
                file: name,
                kind: kind.to_owned(),
            });
        }
    }
    entries.sort_by_key(|entry| entry.file.to_lowercase());
    Ok(entries)
}

fn parse_clipboard_file_name(raw: &[u16]) -> String {
    let end = raw
        .iter()
        .position(|character| *character == 0)
        .unwrap_or(raw.len());
    String::from_utf16_lossy(&raw[..end]).trim().to_owned()
}

#[cfg(windows)]
fn read_clipboard_file_path() -> Result<String, String> {
    let format = unsafe { RegisterClipboardFormatW(w!("FileNameW")) };
    if format == 0 {
        return Err("无法注册 Windows 剪贴板文件格式。".to_owned());
    }
    if unsafe { OpenClipboard(None) }.is_err() {
        return Ok(String::new());
    }
    let result = (|| {
        let handle = match unsafe { GetClipboardData(format) } {
            Ok(handle) => handle,
            Err(_) => return Ok(String::new()),
        };
        let global = HGLOBAL(handle.0);
        let size = unsafe { GlobalSize(global) };
        if size < 2 {
            return Ok(String::new());
        }
        let pointer = unsafe { GlobalLock(global) } as *const u16;
        if pointer.is_null() {
            return Ok(String::new());
        }
        let character_count = size / std::mem::size_of::<u16>();
        let characters = unsafe { std::slice::from_raw_parts(pointer, character_count) };
        let path = parse_clipboard_file_name(characters);
        let _ = unsafe { GlobalUnlock(global) };
        Ok(path)
    })();
    let _ = unsafe { CloseClipboard() };
    result
}

#[cfg(not(windows))]
fn read_clipboard_file_path() -> Result<String, String> {
    Ok(String::new())
}

#[tauri::command]
fn clipboard_file_path() -> Result<String, String> {
    read_clipboard_file_path()
}

fn decode_data_image(src: &str) -> Result<Option<(String, Vec<u8>)>, String> {
    if !src.to_ascii_lowercase().starts_with("data:") {
        return Ok(None);
    }

    let Some((header, payload)) = src.split_once(',') else {
        return Ok(None);
    };
    let Some(header) = header.strip_prefix("data:") else {
        return Ok(None);
    };
    let mut header_parts = header.split(';');
    let mime = header_parts.next().unwrap_or_default().to_ascii_lowercase();
    if !mime.starts_with("image/") {
        return Ok(None);
    }
    if !header_parts.any(|part| part.eq_ignore_ascii_case("base64")) {
        return Err("仅支持 Base64 编码的图片数据。".to_owned());
    }

    let extension = match mime.as_str() {
        "image/png" => "png",
        "image/jpeg" => "jpg",
        "image/gif" => "gif",
        "image/webp" => "webp",
        "image/bmp" => "bmp",
        "image/svg+xml" => "svg",
        "image/x-icon" | "image/vnd.microsoft.icon" => "ico",
        "image/avif" => "avif",
        _ => return Err(format!("不支持的图片类型: {mime}")),
    };
    let bytes = general_purpose::STANDARD
        .decode(payload)
        .map_err(|error| format!("图片数据解码失败: {error}"))?;
    Ok(Some((extension.to_owned(), bytes)))
}

fn clean_relative_directory(value: &str) -> Result<(PathBuf, String), String> {
    let value = if value.trim().is_empty() {
        "assets"
    } else {
        value.trim()
    };
    let mut path = PathBuf::new();
    let mut parts = Vec::new();

    for component in Path::new(value).components() {
        match component {
            Component::Normal(part) => {
                let part = part.to_string_lossy().into_owned();
                if !part.is_empty() {
                    path.push(&part);
                    parts.push(part);
                }
            }
            Component::CurDir => {}
            Component::ParentDir | Component::RootDir | Component::Prefix(_) => {
                return Err("相对图片目录不能包含绝对路径或 ..。".to_owned());
            }
        }
    }

    if parts.is_empty() {
        return Err("相对图片目录不能为空。".to_owned());
    }
    Ok((path, parts.join("/")))
}

fn unique_image_path(directory: &Path, filename: &str) -> PathBuf {
    let original = Path::new(filename);
    let stem = original
        .file_stem()
        .map(|value| value.to_string_lossy().into_owned())
        .filter(|value| !value.is_empty())
        .unwrap_or_else(|| "image".to_owned());
    let extension = original
        .extension()
        .map(|value| format!(".{}", value.to_string_lossy()))
        .unwrap_or_default();
    let first = directory.join(filename);
    if !first.exists() {
        return first;
    }

    let mut index = 1;
    loop {
        let candidate = directory.join(format!("{stem}-{index}{extension}"));
        if !candidate.exists() {
            return candidate;
        }
        index += 1;
    }
}

fn image_reference(path: &Path, relative_directory: Option<&str>) -> String {
    let filename = path
        .file_name()
        .map(|value| value.to_string_lossy().into_owned())
        .unwrap_or_else(|| "image".to_owned());
    if let Some(relative_directory) = relative_directory {
        return format!("{relative_directory}/{filename}");
    }
    path.to_string_lossy().into_owned()
}

fn store_image_inner(
    src: &str,
    document_path: Option<&str>,
    image_insert_action: &str,
    image_folder_path: &str,
    image_prefer_relative: bool,
    image_relative_directory: &str,
    default_image_folder: &Path,
) -> Result<String, String> {
    if src.is_empty()
        || src.to_ascii_lowercase().starts_with("http://")
        || src.to_ascii_lowercase().starts_with("https://")
        || src.to_ascii_lowercase().starts_with("file://")
    {
        return Ok(src.to_owned());
    }

    let data_image = decode_data_image(src)?;
    let is_data_image = data_image.is_some();
    if !is_data_image && image_insert_action == "path" {
        return Ok(src.to_owned());
    }

    let source_path = if is_data_image {
        None
    } else {
        let source = PathBuf::from(src);
        Some(if source.is_absolute() {
            source
        } else if let Some(document_path) = document_path.filter(|path| !path.is_empty()) {
            Path::new(document_path)
                .parent()
                .unwrap_or_else(|| Path::new("."))
                .join(source)
        } else {
            source
        })
    };

    if let Some(source_path) = source_path.as_ref() {
        if !source_path.is_file() || !is_image_path(source_path) {
            return Ok(src.to_owned());
        }
    }

    let (output_directory, relative_directory) =
        if image_prefer_relative && document_path.is_some_and(|path| !path.is_empty()) {
            let (relative_path, relative_directory) =
                clean_relative_directory(image_relative_directory)?;
            let document_directory = Path::new(document_path.unwrap())
                .parent()
                .unwrap_or_else(|| Path::new("."));
            (
                document_directory.join(relative_path),
                Some(relative_directory),
            )
        } else {
            let configured_directory = image_folder_path.trim();
            (
                if configured_directory.is_empty() {
                    default_image_folder.to_path_buf()
                } else {
                    PathBuf::from(configured_directory)
                },
                None,
            )
        };
    fs::create_dir_all(&output_directory).map_err(command_error)?;

    let (filename, data) = if let Some((extension, data)) = data_image {
        (format!("pasted-image.{extension}"), Some(data))
    } else {
        let source_path = source_path.as_ref().expect("local image path");
        (
            source_path
                .file_name()
                .map(|value| value.to_string_lossy().into_owned())
                .unwrap_or_else(|| "image".to_owned()),
            None,
        )
    };

    let destination = output_directory.join(&filename);
    if source_path
        .as_ref()
        .is_some_and(|source| source == &destination)
    {
        return Ok(image_reference(&destination, relative_directory.as_deref()));
    }
    let destination = unique_image_path(&output_directory, &filename);
    if let Some(data) = data {
        fs::write(&destination, data).map_err(command_error)?;
    } else {
        fs::copy(source_path.expect("local image path"), &destination).map_err(command_error)?;
    }

    Ok(image_reference(&destination, relative_directory.as_deref()))
}

fn extract_upload_url(output: &str) -> Result<String, String> {
    let url = Regex::new(r#"(?i)https?://[^\s\"'<>]+"#)
        .map_err(|error| format!("上传结果解析器初始化失败: {error}"))?
        .find(output)
        .map(|matched| {
            matched
                .as_str()
                .trim_end_matches(|character: char| ",.;:!?)]}".contains(character))
                .to_owned()
        });
    url.filter(|value| !value.is_empty())
        .ok_or_else(|| "上传程序没有返回有效的 HTTP(S) 图片地址。".to_owned())
}

fn run_image_uploader(
    image_path: &Path,
    image_uploader: &str,
    image_cli_script: &str,
) -> Result<String, String> {
    let image_path = image_path
        .to_str()
        .ok_or_else(|| "图片路径不是有效的 Windows 路径。".to_owned())?;
    let mut command = match image_uploader {
        "picgo" => {
            let mut command = Command::new("picgo");
            command.arg("u");
            command
        }
        "cliScript" => {
            let script = image_cli_script.trim();
            if script.is_empty() {
                return Err("请先配置图片上传脚本路径。".to_owned());
            }
            let script_path = Path::new(script);
            if !script_path.is_file() {
                return Err("图片上传脚本不存在。".to_owned());
            }
            let is_batch = script_path
                .extension()
                .and_then(|extension| extension.to_str())
                .is_some_and(|extension| {
                    matches!(extension.to_ascii_lowercase().as_str(), "bat" | "cmd")
                });
            if is_batch {
                let mut command = Command::new("cmd");
                command.args(["/D", "/C"]).arg(script_path);
                command
            } else {
                Command::new(script_path)
            }
        }
        _ => return Err(format!("不支持的图片上传方式: {image_uploader}")),
    };

    let output = command.arg(image_path).output().map_err(|error| {
        if image_uploader == "picgo" {
            format!("启动 PicGo 失败，请确认 picgo 已加入 PATH: {error}")
        } else {
            format!("启动图片上传脚本失败: {error}")
        }
    })?;
    let stdout = String::from_utf8_lossy(&output.stdout);
    let stderr = String::from_utf8_lossy(&output.stderr);
    if !output.status.success() {
        let detail = if stderr.trim().is_empty() {
            stdout.trim()
        } else {
            stderr.trim()
        };
        return Err(format!(
            "图片上传失败{}{}",
            if detail.is_empty() { "。" } else { ": " },
            detail
        ));
    }

    extract_upload_url(&format!("{stdout}\n{stderr}"))
}

fn upload_image_inner(
    src: &str,
    document_path: Option<&str>,
    image_uploader: &str,
    image_cli_script: &str,
) -> Result<String, String> {
    if src.is_empty()
        || src.to_ascii_lowercase().starts_with("http://")
        || src.to_ascii_lowercase().starts_with("https://")
        || src.to_ascii_lowercase().starts_with("file://")
    {
        return Ok(src.to_owned());
    }

    let data_image = decode_data_image(src)?;
    let (source_path, temporary_path) = if let Some((extension, data)) = data_image {
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_millis();
        let path = std::env::temp_dir().join(format!(
            "marktext-lite-upload-{}-{stamp}.{extension}",
            std::process::id()
        ));
        fs::write(&path, data).map_err(command_error)?;
        (path.clone(), Some(path))
    } else {
        let source = PathBuf::from(src);
        let path = if source.is_absolute() {
            source
        } else if let Some(document_path) = document_path.filter(|path| !path.is_empty()) {
            Path::new(document_path)
                .parent()
                .unwrap_or_else(|| Path::new("."))
                .join(source)
        } else {
            source
        };
        (path, None)
    };

    let result = if source_path.is_file() && is_image_path(&source_path) {
        run_image_uploader(&source_path, image_uploader, image_cli_script)
    } else {
        Ok(src.to_owned())
    };
    if let Some(path) = temporary_path {
        let _ = fs::remove_file(path);
    }
    result
}

#[tauri::command]
fn store_image(
    app: AppHandle,
    src: String,
    document_path: Option<String>,
    image_insert_action: Option<String>,
    image_uploader: Option<String>,
    image_cli_script: Option<String>,
    image_folder_path: Option<String>,
    image_prefer_relative: Option<bool>,
    image_relative_directory: Option<String>,
) -> Result<String, String> {
    let settings = settings_path(&app)?;
    let default_image_folder = settings
        .parent()
        .ok_or_else(|| "无法确定图片默认目录。".to_owned())?
        .join("images");
    let image_insert_action = image_insert_action.as_deref().unwrap_or("folder");
    if image_insert_action == "upload" {
        return upload_image_inner(
            &src,
            document_path.as_deref(),
            image_uploader.as_deref().unwrap_or("picgo"),
            image_cli_script.as_deref().unwrap_or_default(),
        );
    }
    store_image_inner(
        &src,
        document_path.as_deref(),
        image_insert_action,
        image_folder_path.as_deref().unwrap_or_default(),
        image_prefer_relative.unwrap_or(false),
        image_relative_directory.as_deref().unwrap_or("assets"),
        &default_image_folder,
    )
}

#[tauri::command]
fn pick_folder() -> Option<String> {
    FileDialog::new()
        .pick_folder()
        .map(|path| path.to_string_lossy().into_owned())
}

#[tauri::command]
fn read_markdown(
    path: String,
    preferred_line_ending: Option<String>,
    auto_guess_encoding: Option<bool>,
    auto_normalize_line_endings: Option<bool>,
) -> Result<String, String> {
    Ok(read_document_with_options(
        Path::new(&path),
        preferred_line_ending.as_deref().unwrap_or("lf"),
        auto_guess_encoding.unwrap_or(true),
        auto_normalize_line_endings.unwrap_or(false),
    )?
    .content)
}

#[tauri::command]
fn read_document_command(
    path: String,
    preferred_line_ending: Option<String>,
    auto_guess_encoding: Option<bool>,
    auto_normalize_line_endings: Option<bool>,
) -> Result<Document, String> {
    read_document_with_options(
        Path::new(&path),
        preferred_line_ending.as_deref().unwrap_or("lf"),
        auto_guess_encoding.unwrap_or(true),
        auto_normalize_line_endings.unwrap_or(false),
    )
}

#[tauri::command]
fn get_file_fingerprint(path: String) -> Result<FileFingerprint, String> {
    file_fingerprint(Path::new(&path))
}

#[tauri::command]
fn write_markdown(
    path: String,
    content: String,
    encoding: Option<String>,
    bom: Option<bool>,
    line_ending: Option<String>,
    adjust_line_ending_on_save: Option<bool>,
) -> Result<FileFingerprint, String> {
    write_document(
        Path::new(&path),
        &content,
        encoding.as_deref().unwrap_or("utf8"),
        bom.unwrap_or(false),
        line_ending.as_deref().unwrap_or("lf"),
        adjust_line_ending_on_save.unwrap_or(true),
    )
}

#[tauri::command]
fn rename_document(path: String, name: String) -> Result<String, String> {
    let source = fs::canonicalize(&path).map_err(command_error)?;
    if !source.is_file() {
        return Err("重命名目标不是文件。".to_owned());
    }
    let name = single_level_name(&name)?;
    let parent = source
        .parent()
        .ok_or_else(|| "无法确定文档所在目录。".to_owned())?;
    let destination = parent.join(name);
    if destination != source && fs::symlink_metadata(&destination).is_ok() {
        return Err(format!("目标已存在: {}", destination.display()));
    }
    if destination != source {
        fs::rename(&source, &destination).map_err(command_error)?;
    }
    Ok(project_path_string(&destination))
}

#[tauri::command]
fn move_document(path: String, destination: String) -> Result<String, String> {
    let source = fs::canonicalize(&path).map_err(command_error)?;
    if !source.is_file() {
        return Err("移动目标不是文件。".to_owned());
    }
    let destination = PathBuf::from(destination);
    let parent = destination
        .parent()
        .ok_or_else(|| "无法确定移动目标目录。".to_owned())?;
    if !parent.is_dir() {
        return Err("移动目标目录不存在。".to_owned());
    }
    if destination != source && fs::symlink_metadata(&destination).is_ok() {
        return Err(format!("目标已存在: {}", destination.display()));
    }
    if destination != source {
        fs::rename(&source, &destination).map_err(command_error)?;
    }
    Ok(project_path_string(&destination))
}

#[tauri::command]
fn write_text_file(path: String, content: String) -> Result<(), String> {
    fs::write(path, content).map_err(command_error)
}

#[tauri::command]
fn list_markdown_files(
    folder: String,
    exclude_patterns: Option<Vec<String>>,
) -> Result<ProjectTree, String> {
    let exclusions = compile_exclusions(exclude_patterns.as_deref().unwrap_or(&[]))?;
    build_project_tree_with_exclusions(Path::new(&folder), Path::new(&folder), &exclusions)
}

fn canonical_project_root(path: &Path) -> Result<PathBuf, String> {
    let root = fs::canonicalize(path).map_err(command_error)?;
    if !root.is_dir() {
        return Err(format!("项目根目录不是文件夹: {}", path.display()));
    }
    Ok(root)
}

fn project_path_string(path: &Path) -> String {
    let value = path.to_string_lossy();
    #[cfg(windows)]
    {
        if let Some(path) = value.strip_prefix(r"\\?\UNC\") {
            return format!(r"\\{path}");
        }
        if let Some(path) = value.strip_prefix(r"\\?\") {
            return path.to_owned();
        }
    }
    value.into_owned()
}

fn single_level_name(name: &str) -> Result<&Path, String> {
    let path = Path::new(name.trim());
    let mut components = path.components();
    match (components.next(), components.next()) {
        (Some(Component::Normal(_)), None) if !path.as_os_str().is_empty() => Ok(path),
        _ => Err("名称不能为空，且不能包含路径分隔符、. 或 ..。".to_owned()),
    }
}

fn canonical_project_entry(root: &Path, path: &Path, allow_root: bool) -> Result<PathBuf, String> {
    let metadata = fs::symlink_metadata(path).map_err(command_error)?;
    if metadata.file_type().is_symlink() {
        return Err("不支持对符号链接执行项目文件操作。".to_owned());
    }

    let entry = fs::canonicalize(path).map_err(command_error)?;
    if !entry.starts_with(root) || (!allow_root && entry == root) {
        return Err("项目文件操作只能作用于当前项目目录内。".to_owned());
    }
    Ok(entry)
}

fn ensure_new_project_path(root: &Path, parent: &Path, name: &str) -> Result<PathBuf, String> {
    let name = single_level_name(name)?;
    if !parent.starts_with(root) {
        return Err("项目文件操作只能作用于当前项目目录内。".to_owned());
    }
    let target = parent.join(name);
    if fs::symlink_metadata(&target).is_ok() {
        return Err(format!("目标已存在: {}", target.display()));
    }
    Ok(target)
}

fn project_destination_folder(root: &Path, path: &Path) -> Result<PathBuf, String> {
    let destination = canonical_project_entry(root, path, true)?;
    if !destination.is_dir() {
        return Err(format!("粘贴目标不是文件夹: {}", path.display()));
    }
    Ok(destination)
}

fn copy_project_entry(source: &Path, destination: &Path) -> Result<(), String> {
    let metadata = fs::symlink_metadata(source).map_err(command_error)?;
    if metadata.file_type().is_symlink() {
        return Err("不支持复制符号链接。".to_owned());
    }

    if metadata.is_dir() {
        fs::create_dir(destination).map_err(command_error)?;
        let result = (|| {
            for entry in fs::read_dir(source).map_err(command_error)? {
                let entry = entry.map_err(command_error)?;
                let child_source = entry.path();
                let child_destination = destination.join(entry.file_name());
                copy_project_entry(&child_source, &child_destination)?;
            }
            Ok::<(), String>(())
        })();
        if result.is_err() {
            let _ = fs::remove_dir_all(destination);
        }
        result
    } else {
        fs::copy(source, destination)
            .map(|_| ())
            .map_err(command_error)
    }
}

#[tauri::command]
fn create_project_file(
    project_root: String,
    folder: String,
    name: String,
) -> Result<String, String> {
    let root = canonical_project_root(Path::new(&project_root))?;
    let parent = project_destination_folder(&root, Path::new(&folder))?;
    let target = ensure_new_project_path(&root, &parent, &name)?;
    OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(&target)
        .map_err(command_error)?;
    Ok(project_path_string(&target))
}

#[tauri::command]
fn create_project_directory(
    project_root: String,
    folder: String,
    name: String,
) -> Result<String, String> {
    let root = canonical_project_root(Path::new(&project_root))?;
    let parent = project_destination_folder(&root, Path::new(&folder))?;
    let target = ensure_new_project_path(&root, &parent, &name)?;
    fs::create_dir(&target).map_err(command_error)?;
    Ok(project_path_string(&target))
}

#[tauri::command]
fn rename_project_entry(folder: String, path: String, name: String) -> Result<String, String> {
    let root = canonical_project_root(Path::new(&folder))?;
    let source = canonical_project_entry(&root, Path::new(&path), false)?;
    let name = single_level_name(&name)?;
    let parent = source
        .parent()
        .ok_or_else(|| "无法确定重命名目标目录。".to_owned())?;
    if !parent.starts_with(&root) {
        return Err("项目文件操作只能作用于当前项目目录内。".to_owned());
    }
    let destination = parent.join(name);
    if destination != source && fs::symlink_metadata(&destination).is_ok() {
        return Err(format!("目标已存在: {}", destination.display()));
    }
    if destination != source {
        fs::rename(&source, &destination).map_err(command_error)?;
    }
    Ok(project_path_string(&destination))
}

#[tauri::command]
fn paste_project_entry(
    folder: String,
    source: String,
    destination_folder: String,
    mode: String,
) -> Result<String, String> {
    let root = canonical_project_root(Path::new(&folder))?;
    let source = canonical_project_entry(&root, Path::new(&source), false)?;
    let destination_folder = project_destination_folder(&root, Path::new(&destination_folder))?;
    let name = source
        .file_name()
        .ok_or_else(|| "无法确定剪贴项目名称。".to_owned())?;
    let destination = destination_folder.join(name);
    if destination == source {
        return Err("源文件和目标文件不能相同。".to_owned());
    }
    if source.is_dir() && destination_folder.starts_with(&source) {
        return Err("不能将文件夹粘贴到自身或其子目录中。".to_owned());
    }
    if fs::symlink_metadata(&destination).is_ok() {
        return Err(format!("目标已存在: {}", destination.display()));
    }

    match mode.as_str() {
        "copy" => copy_project_entry(&source, &destination)?,
        "cut" => fs::rename(&source, &destination).map_err(command_error)?,
        _ => return Err("不支持的剪贴操作。".to_owned()),
    }
    Ok(project_path_string(&destination))
}

#[tauri::command]
fn trash_project_entry(folder: String, path: String) -> Result<(), String> {
    let root = canonical_project_root(Path::new(&folder))?;
    let entry = canonical_project_entry(&root, Path::new(&path), false)?;
    move_to_trash(&entry).map_err(command_error)
}

#[cfg(windows)]
#[tauri::command]
fn show_in_folder(folder: String, path: String) -> Result<(), String> {
    let root = canonical_project_root(Path::new(&folder))?;
    let entry = canonical_project_entry(&root, Path::new(&path), true)?;
    if entry.is_dir() {
        Command::new("explorer.exe")
            .arg(&entry)
            .spawn()
            .map(|_| ())
            .map_err(command_error)
    } else {
        Command::new("explorer.exe")
            .arg(format!("/select,{}", entry.display()))
            .spawn()
            .map(|_| ())
            .map_err(command_error)
    }
}

#[cfg(not(windows))]
#[tauri::command]
fn show_in_folder(_folder: String, _path: String) -> Result<(), String> {
    Err("资源管理器定位仅支持 Windows。".to_owned())
}

#[tauri::command]
fn start_folder_watch(
    app: AppHandle,
    state: State<'_, AppState>,
    folder: String,
    use_polling: Option<bool>,
    exclude_patterns: Option<Vec<String>>,
) -> Result<(), String> {
    let root = canonical_project_root(Path::new(&folder))?;
    let exclusions = compile_exclusions(exclude_patterns.as_deref().unwrap_or(&[]))?;
    let use_polling = use_polling.unwrap_or(false);
    let mut watcher = if use_polling {
        let handler = folder_watch_handler(app.clone(), root.clone(), exclusions.clone());
        FolderWatcher::Poll(
            PollWatcher::new(
                handler,
                NotifyConfig::default().with_poll_interval(Duration::from_millis(500)),
            )
            .map_err(command_error)?,
        )
    } else {
        let handler = folder_watch_handler(app, root.clone(), exclusions);
        FolderWatcher::Recommended(recommended_watcher(handler).map_err(command_error)?)
    };

    match &mut watcher {
        FolderWatcher::Recommended(watcher) => watcher
            .watch(&root, RecursiveMode::Recursive)
            .map_err(command_error)?,
        FolderWatcher::Poll(watcher) => watcher
            .watch(&root, RecursiveMode::Recursive)
            .map_err(command_error)?,
    }

    let mut current = state
        .folder_watcher
        .lock()
        .map_err(|_| "项目目录监听器状态已损坏。".to_owned())?;
    *current = Some(watcher);
    Ok(())
}

fn folder_watch_handler(
    app: AppHandle,
    root: PathBuf,
    exclusions: Vec<Regex>,
) -> impl FnMut(notify::Result<notify::Event>) + Send + 'static {
    move |result| match result {
        Ok(event) => {
            let relevant = event.paths.is_empty()
                || event
                    .paths
                    .iter()
                    .any(|path| !is_hidden_path(path) && !is_excluded(&root, path, &exclusions));
            if relevant {
                let _ = app.emit("project-tree-changed", ());
            }
        }
        Err(error) => {
            let _ = app.emit("project-tree-watch-error", error.to_string());
        }
    }
}

#[tauri::command]
fn stop_folder_watch(state: State<'_, AppState>) -> Result<(), String> {
    let mut current = state
        .folder_watcher
        .lock()
        .map_err(|_| "项目目录监听器状态已损坏。".to_owned())?;
    *current = None;
    Ok(())
}

fn compare_names(left: &str, right: &str) -> std::cmp::Ordering {
    let order = left.to_ascii_lowercase().cmp(&right.to_ascii_lowercase());
    if order == std::cmp::Ordering::Equal {
        left.cmp(right)
    } else {
        order
    }
}

fn project_entry_name(path: &Path) -> String {
    path.file_name()
        .map(|name| name.to_string_lossy().into_owned())
        .unwrap_or_else(|| path.to_string_lossy().into_owned())
}

fn build_project_tree(path: &Path) -> Result<ProjectTree, String> {
    build_project_tree_with_exclusions(path, path, &[])
}

fn build_project_tree_with_exclusions(
    root: &Path,
    path: &Path,
    exclusions: &[Regex],
) -> Result<ProjectTree, String> {
    let mut folders = Vec::new();
    let mut files = Vec::new();

    for entry in fs::read_dir(path).map_err(command_error)? {
        let entry = entry.map_err(command_error)?;
        let entry_path = entry.path();
        if is_hidden_path(&entry_path) || is_excluded(root, &entry_path, exclusions) {
            continue;
        }

        let file_type = entry.file_type().map_err(command_error)?;
        if file_type.is_dir() {
            folders.push(build_project_tree_with_exclusions(
                root,
                &entry_path,
                exclusions,
            )?);
        } else if file_type.is_file() && is_markdown_path(&entry_path) {
            let metadata = entry.metadata().map_err(command_error)?;
            files.push(FileEntry {
                name: project_entry_name(&entry_path),
                path: entry_path.to_string_lossy().into_owned(),
                created_ms: system_time_millis(metadata.created().ok()),
                modified_ms: system_time_millis(metadata.modified().ok()),
            });
        }
    }

    folders.sort_by(|left, right| compare_names(&left.name, &right.name));
    files.sort_by(|left, right| compare_names(&left.name, &right.name));

    Ok(ProjectTree {
        name: project_entry_name(path),
        path: path.to_string_lossy().into_owned(),
        folders,
        files,
    })
}

fn glob_to_regex(pattern: &str) -> String {
    let normalized = pattern.trim().replace('\\', "/");
    let chars = normalized.chars().collect::<Vec<_>>();
    let mut expression = String::from("^");
    let mut index = 0;

    while index < chars.len() {
        if chars[index] == '*' {
            if index + 1 < chars.len() && chars[index + 1] == '*' {
                index += 2;
                if index < chars.len() && chars[index] == '/' {
                    expression.push_str("(?:.*/)?");
                    index += 1;
                } else {
                    expression.push_str(".*");
                }
            } else {
                expression.push_str("[^/]*");
                index += 1;
            }
        } else if chars[index] == '?' {
            expression.push_str("[^/]");
            index += 1;
        } else {
            expression.push_str(&regex::escape(&chars[index].to_string()));
            index += 1;
        }
    }

    expression.push('$');
    expression
}

fn compile_exclusions(exclusions: &[String]) -> Result<Vec<Regex>, String> {
    exclusions
        .iter()
        .filter(|pattern| !pattern.trim().is_empty())
        .map(|pattern| {
            Regex::new(&glob_to_regex(pattern))
                .map_err(|error| format!("排除规则无效: {pattern}: {error}"))
        })
        .collect()
}

fn normalized_relative_path(root: &Path, path: &Path) -> String {
    path.strip_prefix(root)
        .unwrap_or(path)
        .to_string_lossy()
        .replace('\\', "/")
}

fn is_hidden_path(path: &Path) -> bool {
    path.file_name()
        .and_then(|name| name.to_str())
        .is_some_and(|name| name.starts_with('.'))
}

fn is_excluded(root: &Path, path: &Path, exclusions: &[Regex]) -> bool {
    let relative = normalized_relative_path(root, path);
    let filename = path
        .file_name()
        .map(|name| name.to_string_lossy().into_owned())
        .unwrap_or_default();
    exclusions
        .iter()
        .any(|pattern| pattern.is_match(&relative) || pattern.is_match(&filename))
}

fn parse_search_max_file_size(value: &str) -> Result<Option<u64>, String> {
    let value = value.trim().to_ascii_uppercase();
    if value.is_empty() {
        return Ok(None);
    }

    let (digits, multiplier) = match value.chars().next_back() {
        Some('K') => (&value[..value.len() - 1], 1024_u64),
        Some('M') => (&value[..value.len() - 1], 1024_u64.pow(2)),
        Some('G') => (&value[..value.len() - 1], 1024_u64.pow(3)),
        Some(_) => (value.as_str(), 1),
        None => return Ok(None),
    };
    if digits.is_empty() || !digits.chars().all(|character| character.is_ascii_digit()) {
        return Err("最大文件大小必须是数字，可选单位为 K、M 或 G。".to_owned());
    }

    let bytes = digits
        .parse::<u64>()
        .ok()
        .and_then(|number| number.checked_mul(multiplier))
        .ok_or_else(|| "最大文件大小超出可支持范围。".to_owned())?;
    Ok(Some(bytes))
}

fn is_word_character(character: char) -> bool {
    character == '_' || character.is_alphanumeric()
}

fn is_whole_word_match(line: &str, start: usize, end: usize) -> bool {
    let before = line[..start].chars().next_back();
    let after = line[end..].chars().next();
    !before.is_some_and(is_word_character) && !after.is_some_and(is_word_character)
}

fn search_markdown_files_inner(
    folder: &str,
    query: &str,
    is_case_sensitive: bool,
    is_whole_word: bool,
    is_regexp: bool,
    exclusions: &[String],
    max_file_size: &str,
    include_hidden: bool,
    no_ignore: bool,
    follow_symlinks: bool,
) -> Result<Vec<SearchResult>, String> {
    if query.is_empty() {
        return Ok(Vec::new());
    }

    let root = Path::new(folder);
    if !root.is_dir() {
        return Err(format!("文件夹不存在: {folder}"));
    }

    let max_file_size = parse_search_max_file_size(max_file_size)?;
    let exclusions = compile_exclusions(exclusions)?;
    let pattern = if is_regexp {
        query.to_owned()
    } else {
        regex::escape(query)
    };
    let mut builder = RegexBuilder::new(&pattern);
    builder.case_insensitive(!is_case_sensitive);
    let matcher = builder
        .build()
        .map_err(|error| format!("正则表达式无效: {error}"))?;
    if matcher.find("").is_some() {
        return Err("正则表达式不能匹配空字符串".to_owned());
    }

    let exclusion_root = root.to_path_buf();
    let mut walker = WalkBuilder::new(root);
    walker
        .standard_filters(false)
        .hidden(!include_hidden)
        .parents(!no_ignore)
        .ignore(!no_ignore)
        .git_ignore(!no_ignore)
        .git_global(!no_ignore)
        .git_exclude(!no_ignore)
        .follow_links(follow_symlinks)
        .max_filesize(max_file_size)
        .filter_entry(move |entry| !is_excluded(&exclusion_root, entry.path(), &exclusions));

    let mut results = Vec::new();
    for entry in walker.build().filter_map(Result::ok) {
        let path = entry.path();
        if !entry
            .file_type()
            .is_some_and(|file_type| file_type.is_file())
            || !is_markdown_path(path)
        {
            continue;
        }

        let bytes = match fs::read(path) {
            Ok(bytes) => bytes,
            Err(_) => continue,
        };
        let (raw_content, _, _) = decode_markdown(&bytes);
        let content = normalize_line_endings(&raw_content);
        let mut matches = Vec::new();

        for (line_index, line) in content.split('\n').enumerate() {
            for found in matcher.find_iter(line) {
                if is_whole_word && !is_whole_word_match(line, found.start(), found.end()) {
                    continue;
                }
                matches.push(SearchMatch {
                    line: line_index + 1,
                    column: line[..found.start()].chars().count() + 1,
                    line_text: line.to_owned(),
                    before: line[..found.start()].to_owned(),
                    matched: line[found.start()..found.end()].to_owned(),
                    after: line[found.end()..].to_owned(),
                });
            }
        }

        if !matches.is_empty() {
            let name = path
                .file_name()
                .map(|name| name.to_string_lossy().into_owned())
                .unwrap_or_else(|| path.to_string_lossy().into_owned());
            results.push(SearchResult {
                name,
                path: path.to_string_lossy().into_owned(),
                matches,
            });
        }
    }

    results.sort_by_key(|result| result.path.to_ascii_lowercase());
    Ok(results)
}

#[tauri::command]
async fn search_markdown_files(
    folder: String,
    query: String,
    is_case_sensitive: bool,
    is_whole_word: bool,
    is_regexp: bool,
    exclusions: Vec<String>,
    max_file_size: String,
    include_hidden: bool,
    no_ignore: bool,
    follow_symlinks: bool,
) -> Result<Vec<SearchResult>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        search_markdown_files_inner(
            &folder,
            &query,
            is_case_sensitive,
            is_whole_word,
            is_regexp,
            &exclusions,
            &max_file_size,
            include_hidden,
            no_ignore,
            follow_symlinks,
        )
    })
    .await
    .map_err(command_error)?
}

#[tauri::command]
fn render_markdown(markdown: String) -> String {
    let parser = Parser::new_ext(&markdown, Options::all());
    let mut html = String::new();
    html::push_html(&mut html, parser);
    let mut sanitizer = ammonia::Builder::default();
    sanitizer.add_tags(&["u", "font"]);
    sanitizer.add_tag_attributes("font", &["face", "size"]);
    sanitizer.clean(&html).to_string()
}

#[tauri::command]
fn load_settings(app: AppHandle) -> Result<Settings, String> {
    let path = settings_path(&app)?;
    if !path.is_file() {
        return Ok(Settings::default());
    }
    let content = fs::read_to_string(path).map_err(command_error)?;
    serde_json::from_str(&content).map_err(command_error)
}

#[tauri::command]
fn save_settings(app: AppHandle, settings: Settings) -> Result<(), String> {
    let path = settings_path(&app)?;
    let content = serde_json::to_string_pretty(&settings).map_err(command_error)?;
    fs::write(path, content).map_err(command_error)
}

#[tauri::command]
fn load_session(app: AppHandle) -> Result<SessionState, String> {
    let path = session_path(&app)?;
    if !path.is_file() {
        return Ok(SessionState::default());
    }
    let content = fs::read_to_string(path).map_err(command_error)?;
    serde_json::from_str(&content).map_err(command_error)
}

#[tauri::command]
fn save_session(app: AppHandle, session: SessionState) -> Result<(), String> {
    let path = session_path(&app)?;
    let content = serde_json::to_string(&session).map_err(command_error)?;
    fs::write(path, content).map_err(command_error)
}

#[tauri::command]
fn minimize_window(window: WebviewWindow) -> Result<(), String> {
    window.minimize().map_err(command_error)
}

#[tauri::command]
fn toggle_maximize_window(window: WebviewWindow) -> Result<(), String> {
    if window.is_maximized().map_err(command_error)? {
        window.unmaximize().map_err(command_error)
    } else {
        window.maximize().map_err(command_error)
    }
}

#[tauri::command]
fn toggle_fullscreen_window(window: WebviewWindow) -> Result<(), String> {
    let fullscreen = window.is_fullscreen().map_err(command_error)?;
    window.set_fullscreen(!fullscreen).map_err(command_error)
}

#[tauri::command]
fn close_window(window: WebviewWindow) -> Result<(), String> {
    window.close().map_err(command_error)
}

fn set_native_menu_enabled_in_items<R: Runtime>(
    items: &[MenuItemKind<R>],
    id: &str,
    enabled: bool,
) -> Result<bool, String> {
    for item in items {
        if item.id().as_ref() == id {
            if let Some(menu_item) = item.as_menuitem() {
                menu_item.set_enabled(enabled).map_err(command_error)?;
            } else if let Some(check_item) = item.as_check_menuitem() {
                check_item.set_enabled(enabled).map_err(command_error)?;
            } else if let Some(icon_item) = item.as_icon_menuitem() {
                icon_item.set_enabled(enabled).map_err(command_error)?;
            }
            return Ok(true);
        }
        if let Some(submenu) = item.as_submenu() {
            let children = submenu.items().map_err(command_error)?;
            if set_native_menu_enabled_in_items(&children, id, enabled)? {
                return Ok(true);
            }
        }
    }
    Ok(false)
}

fn set_native_menu_text_in_items<R: Runtime>(
    items: &[MenuItemKind<R>],
    id: &str,
    text: &str,
) -> Result<bool, String> {
    for item in items {
        if item.id().as_ref() == id {
            if let Some(menu_item) = item.as_menuitem() {
                menu_item.set_text(text).map_err(command_error)?;
            } else if let Some(check_item) = item.as_check_menuitem() {
                check_item.set_text(text).map_err(command_error)?;
            } else if let Some(icon_item) = item.as_icon_menuitem() {
                icon_item.set_text(text).map_err(command_error)?;
            }
            return Ok(true);
        }
        if let Some(submenu) = item.as_submenu() {
            let children = submenu.items().map_err(command_error)?;
            if set_native_menu_text_in_items(&children, id, text)? {
                return Ok(true);
            }
        }
    }
    Ok(false)
}

fn set_native_menu_check_in_items<R: Runtime>(
    items: &[MenuItemKind<R>],
    id: &str,
    checked: bool,
) -> Result<bool, String> {
    for item in items {
        if item.id().as_ref() == id {
            if let Some(check) = item.as_check_menuitem() {
                check.set_checked(checked).map_err(command_error)?;
            }
            return Ok(true);
        }
        if let Some(submenu) = item.as_submenu() {
            let children = submenu.items().map_err(command_error)?;
            if set_native_menu_check_in_items(&children, id, checked)? {
                return Ok(true);
            }
        }
    }
    Ok(false)
}

fn set_native_menu_check<R: Runtime>(
    app: &AppHandle<R>,
    id: &str,
    checked: bool,
) -> Result<(), String> {
    let Some(menu) = app.menu() else {
        return Ok(());
    };
    let items = menu.items().map_err(command_error)?;
    let _ = set_native_menu_check_in_items(&items, id, checked)?;
    Ok(())
}

fn set_native_menu_enabled<R: Runtime>(
    app: &AppHandle<R>,
    id: &str,
    enabled: bool,
) -> Result<(), String> {
    let Some(menu) = app.menu() else {
        return Ok(());
    };
    let items = menu.items().map_err(command_error)?;
    let _ = set_native_menu_enabled_in_items(&items, id, enabled)?;
    Ok(())
}

fn set_native_menu_text<R: Runtime>(
    app: &AppHandle<R>,
    id: &str,
    text: &str,
) -> Result<(), String> {
    let Some(menu) = app.menu() else {
        return Ok(());
    };
    let items = menu.items().map_err(command_error)?;
    let _ = set_native_menu_text_in_items(&items, id, text)?;
    Ok(())
}

#[tauri::command]
fn update_native_menu_state(
    app: AppHandle,
    window: WebviewWindow,
    state: NativeMenuState,
) -> Result<(), String> {
    let always_on_top = window.is_always_on_top().map_err(command_error)?;
    set_native_menu_check(&app, "always-on-top", always_on_top)?;

    for (id, checked) in [
        ("mode-preview", state.mode == "preview"),
        ("mode-split", state.mode == "split"),
        ("mode-edit", state.mode == "edit"),
        ("text-direction-ltr", state.text_direction != "rtl"),
        ("text-direction-rtl", state.text_direction == "rtl"),
        ("typewriter", state.typewriter && state.mode != "edit"),
        ("focus", state.focus && state.mode != "edit"),
        ("toggle-sidebar", state.sidebar_visible),
        ("toggle-tabbar", state.tab_bar_visible),
        ("toggle-auto-save", state.auto_save),
    ] {
        set_native_menu_check(&app, id, checked)?;
    }
    set_native_menu_check(&app, "follow-system-theme", state.follow_system_theme)?;

    let line_ending = if state.line_ending == "crlf" {
        "crlf"
    } else {
        "lf"
    };
    set_native_menu_check(&app, "line-ending-lf", line_ending == "lf")?;
    set_native_menu_check(&app, "line-ending-crlf", line_ending == "crlf")?;

    for index in 0..12 {
        let document_id = format!("recent-document-{index}");
        let folder_id = format!("recent-folder-{index}");
        let document = state.recent_documents.get(index);
        let folder = state.recent_folders.get(index);
        let document_label = document
            .and_then(|path| Path::new(path).file_name())
            .map(|name| name.to_string_lossy().into_owned())
            .unwrap_or_else(|| "暂无文档".to_owned());
        let folder_label = folder
            .and_then(|path| Path::new(path).file_name())
            .map(|name| name.to_string_lossy().into_owned())
            .unwrap_or_else(|| "暂无文件夹".to_owned());
        set_native_menu_text(&app, &document_id, &document_label)?;
        set_native_menu_text(&app, &folder_id, &folder_label)?;
        set_native_menu_enabled(&app, &document_id, document.is_some())?;
        set_native_menu_enabled(&app, &folder_id, folder.is_some())?;
    }

    let selection = &state.selection;
    let paragraph_checks = [
        ("heading-1", "h1"),
        ("heading-2", "h2"),
        ("heading-3", "h3"),
        ("heading-4", "h4"),
        ("heading-5", "h5"),
        ("heading-6", "h6"),
        ("table", "figure"),
        ("code-fence", "fencecode"),
        ("math-block", "multiplemath"),
        ("html-block", "html"),
        ("blockquote", "blockquote"),
        ("ordered-list", "ol"),
        ("bullet-list", "ul"),
        ("task-list", "task"),
        ("paragraph", "p"),
        ("horizontal-rule", "hr"),
        ("front-matter", "frontmatter"),
    ];
    for (id, key) in paragraph_checks {
        let checked = if id == "table" {
            selection.is_table
        } else {
            selection.affiliation.get(key).copied().unwrap_or(false)
        };
        set_native_menu_check(&app, id, checked)?;
    }
    set_native_menu_check(&app, "loose-list-item", selection.is_loose_list_item)?;

    let format_checks = [
        ("strong", "strong"),
        ("em", "em"),
        ("u", "u"),
        ("sup", "sup"),
        ("sub", "sub"),
        ("mark", "mark"),
        ("inline-code", "inline_code"),
        ("inline-math", "inline_math"),
        ("del", "del"),
        ("link", "link"),
        ("image", "image"),
    ];
    for (id, key) in format_checks {
        set_native_menu_check(
            &app,
            id,
            selection.formats.iter().any(|format| format == key),
        )?;
    }

    let paragraph_ids = [
        "heading-1",
        "heading-2",
        "heading-3",
        "heading-4",
        "heading-5",
        "heading-6",
        "upgrade-heading",
        "degrade-heading",
        "table",
        "code-fence",
        "math-block",
        "html-block",
        "blockquote",
        "ordered-list",
        "bullet-list",
        "task-list",
        "loose-list-item",
        "paragraph",
        "horizontal-rule",
        "front-matter",
        "insert-before",
        "insert-after",
        "delete-paragraph",
    ];
    let paragraph_enabled =
        state.mode != "edit" && !selection.is_disabled && !selection.is_code_fences;
    for id in paragraph_ids {
        set_native_menu_enabled(&app, id, paragraph_enabled)?;
    }
    if state.mode != "edit" && selection.is_code_fences && selection.is_code_content {
        set_native_menu_enabled(&app, "code-fence", true)?;
    }

    let format_ids = [
        "strong",
        "em",
        "u",
        "sup",
        "sub",
        "mark",
        "inline-code",
        "inline-math",
        "del",
        "link",
        "image",
        "clear",
    ];
    let format_enabled =
        state.mode != "edit" && !selection.is_disabled && !selection.is_code_fences;
    for id in format_ids {
        set_native_menu_enabled(&app, id, format_enabled)?;
    }
    if format_enabled && selection.is_multiline {
        set_native_menu_enabled(&app, "link", false)?;
        set_native_menu_enabled(&app, "image", false)?;
    }

    for theme in [
        "light",
        "dark",
        "graphite",
        "material-dark",
        "one-dark",
        "ulysses",
        "ayu-light",
        "ayu-dark",
        "ayu-mirage",
        "catppuccin-latte",
        "catppuccin-mocha",
        "cyberdream",
        "dracula",
        "everforest-light",
        "everforest-dark",
        "gruvbox-light",
        "gruvbox-dark",
        "horizon-dark",
        "kanagawa",
        "monokai-pro",
        "nightfox",
        "nord",
        "oxocarbon-dark",
        "palenight",
        "rose-pine-dawn",
        "rose-pine",
        "rose-pine-moon",
        "solarized-light",
        "solarized-dark",
        "synthwave-84",
        "tokyo-night-light",
        "tokyo-night",
        "tokyo-night-storm",
    ] {
        set_native_menu_enabled(&app, &format!("theme-{theme}"), !state.follow_system_theme)?;
        set_native_menu_check(&app, &format!("theme-{theme}"), state.theme == theme)?;
    }
    Ok(())
}

#[tauri::command]
fn toggle_always_on_top(app: AppHandle, window: WebviewWindow) -> Result<bool, String> {
    let enabled = !window.is_always_on_top().map_err(command_error)?;
    window.set_always_on_top(enabled).map_err(command_error)?;
    set_native_menu_check(&app, "always-on-top", enabled)?;
    Ok(enabled)
}

fn build_native_menu(app: &AppHandle) -> tauri::Result<tauri::menu::Menu<tauri::Wry>> {
    let mut recent_documents = SubmenuBuilder::new(app, "最近打开的文档");
    let mut recent_folders = SubmenuBuilder::new(app, "最近打开的文件夹");
    for index in 0..12 {
        recent_documents = recent_documents.text(format!("recent-document-{index}"), "暂无文档");
        recent_folders = recent_folders.text(format!("recent-folder-{index}"), "暂无文件夹");
    }
    let recent_documents = recent_documents.build()?;
    let recent_folders = recent_folders.build()?;
    let line_ending = SubmenuBuilder::new(app, "换行符")
        .check("line-ending-lf", "LF")
        .check("line-ending-crlf", "CRLF")
        .build()?;

    let file = SubmenuBuilder::new(app, "文件")
        .text("new-tab", "新建标签")
        .text("new-window", "新建窗口")
        .separator()
        .text("open-file", "打开文档")
        .text("open-folder", "打开文件夹")
        .text("quick-open", "快速打开文件")
        .text("import-file", "导入文件")
        .item(&recent_documents)
        .item(&recent_folders)
        .separator()
        .text("save", "保存")
        .text("save-as", "另存为")
        .check("toggle-auto-save", "自动保存")
        .text("move-file", "移动当前文档")
        .text("rename-file", "重命名当前文档")
        .text("export-html", "导出 HTML")
        .text("export-pdf", "导出 PDF")
        .text("print", "打印")
        .separator()
        .text("preferences", "设置")
        .text("close-tab", "关闭当前标签")
        .text("close-window", "关闭窗口")
        .text("quit", "退出")
        .build()?;
    let edit = SubmenuBuilder::new(app, "编辑")
        .text("undo", "撤销")
        .text("redo", "重做")
        .separator()
        .text("cut", "剪切")
        .text("copy", "复制")
        .text("paste", "粘贴")
        .text("select-all", "全选")
        .separator()
        .text("copy-rich", "复制为富文本")
        .text("copy-html", "复制为 HTML")
        .text("paste-plain", "粘贴为纯文本")
        .text("copy-markdown", "复制 Markdown")
        .text("duplicate", "复制当前段落")
        .separator()
        .text("find", "搜索")
        .text("find-next", "下一个搜索结果")
        .text("find-previous", "上一个搜索结果")
        .text("replace", "搜索并替换")
        .text("folder-search", "在文件夹中搜索")
        .text("reload-external", "重新加载外部修改")
        .text("toggle-line-ending", "切换当前文档换行符")
        .text("reload-images", "重新加载图片")
        .item(&line_ending)
        .build()?;
    let paragraph = SubmenuBuilder::new(app, "段落")
        .check("heading-1", "标题 1")
        .check("heading-2", "标题 2")
        .check("heading-3", "标题 3")
        .check("heading-4", "标题 4")
        .check("heading-5", "标题 5")
        .check("heading-6", "标题 6")
        .separator()
        .text("upgrade-heading", "提升标题级别")
        .text("degrade-heading", "降低标题级别")
        .separator()
        .check("table", "表格")
        .check("code-fence", "代码块")
        .check("math-block", "数学公式")
        .check("html-block", "HTML 块")
        .check("blockquote", "引用")
        .separator()
        .check("ordered-list", "有序列表")
        .check("bullet-list", "无序列表")
        .check("task-list", "任务列表")
        .check("loose-list-item", "切换松散列表项")
        .separator()
        .check("paragraph", "普通段落")
        .check("horizontal-rule", "分隔线")
        .check("front-matter", "顶部信息块")
        .text("insert-before", "在前面插入段落")
        .text("insert-after", "在后面插入段落")
        .text("delete-paragraph", "删除当前段落")
        .build()?;
    let format = SubmenuBuilder::new(app, "格式")
        .check("strong", "粗体")
        .check("em", "斜体")
        .check("u", "下划线")
        .check("sup", "上标")
        .check("sub", "下标")
        .check("mark", "高亮")
        .separator()
        .check("inline-code", "行内代码")
        .check("inline-math", "行内公式")
        .check("del", "删除线")
        .check("link", "链接")
        .check("image", "图片")
        .separator()
        .text("clear", "清除格式")
        .build()?;
    let view = SubmenuBuilder::new(app, "视图")
        .text("command-palette", "命令面板")
        .check("mode-preview", "预览模式")
        .check("mode-split", "分栏模式")
        .check("mode-edit", "代码模式")
        .check("typewriter", "打字机模式")
        .check("focus", "专注模式")
        .check("text-direction-ltr", "文本从左到右")
        .check("text-direction-rtl", "文本从右到左")
        .check("toggle-sidebar", "切换文件栏")
        .text("toggle-toc", "显示目录")
        .check("toggle-tabbar", "切换标签栏")
        .separator()
        .text("zoom-out", "缩小界面")
        .text("zoom-reset", "恢复界面缩放")
        .text("zoom-in", "放大界面")
        .text("fullscreen", "切换全屏")
        .build()?;
    let window = SubmenuBuilder::new(app, "窗口")
        .text("minimize", "最小化窗口")
        .text("maximize", "切换窗口最大化")
        .check("always-on-top", "窗口置顶")
        .text("new-window", "新建窗口")
        .text("preferences", "设置")
        .text("close-window", "关闭窗口")
        .build()?;

    let light_themes = SubmenuBuilder::new(app, "浅色主题")
        .check("theme-ayu-light", "Ayu Light")
        .check("theme-light", "Cadmium Light")
        .check("theme-catppuccin-latte", "Catppuccin Latte")
        .check("theme-everforest-light", "Everforest Light")
        .check("theme-graphite", "Graphite")
        .check("theme-gruvbox-light", "Gruvbox Light")
        .check("theme-rose-pine-dawn", "Rose Pine Dawn")
        .check("theme-solarized-light", "Solarized Light")
        .check("theme-tokyo-night-light", "Tokyo Night Light")
        .check("theme-ulysses", "Ulysses")
        .build()?;
    let dark_themes = SubmenuBuilder::new(app, "深色主题")
        .check("theme-ayu-dark", "Ayu Dark")
        .check("theme-ayu-mirage", "Ayu Mirage")
        .check("theme-dark", "Dark")
        .check("theme-catppuccin-mocha", "Catppuccin Mocha")
        .check("theme-cyberdream", "Cyberdream")
        .check("theme-dracula", "Dracula")
        .check("theme-everforest-dark", "Everforest Dark")
        .check("theme-gruvbox-dark", "Gruvbox Dark")
        .check("theme-horizon-dark", "Horizon Dark")
        .check("theme-kanagawa", "Kanagawa")
        .check("theme-material-dark", "Material Dark")
        .check("theme-monokai-pro", "Monokai Pro")
        .check("theme-nightfox", "Nightfox")
        .check("theme-nord", "Nord")
        .check("theme-one-dark", "One Dark")
        .check("theme-oxocarbon-dark", "Oxocarbon Dark")
        .check("theme-palenight", "Palenight")
        .check("theme-rose-pine", "Rose Pine")
        .check("theme-rose-pine-moon", "Rose Pine Moon")
        .check("theme-solarized-dark", "Solarized Dark")
        .check("theme-synthwave-84", "Synthwave 84")
        .check("theme-tokyo-night", "Tokyo Night")
        .check("theme-tokyo-night-storm", "Tokyo Night Storm")
        .build()?;
    let theme = SubmenuBuilder::new(app, "主题")
        .check("follow-system-theme", "跟随系统主题")
        .separator()
        .item(&light_themes)
        .item(&dark_themes)
        .build()?;
    let help = SubmenuBuilder::new(app, "帮助")
        .text("help-reference", "Markdown 语法参考")
        .text("help-changelog", "更新日志")
        .separator()
        .text("help-follow", "关注 MarkText")
        .text("help-support", "支持项目")
        .separator()
        .text("help-discussions", "提问和讨论")
        .text("help-report", "报告问题")
        .text("help-source", "查看源代码")
        .separator()
        .text("help-license", "许可证")
        .text("help-about", "关于 MarkText Lite")
        .build()?;

    MenuBuilder::new(app)
        .item(&file)
        .item(&edit)
        .item(&paragraph)
        .item(&format)
        .item(&window)
        .item(&theme)
        .item(&view)
        .item(&help)
        .build()
}

fn emit_native_menu(window: &Window, event: tauri::menu::MenuEvent) {
    let _ = window.emit("native-menu", event.id().as_ref());
}

static NEXT_WINDOW_ID: AtomicU64 = AtomicU64::new(1);

#[tauri::command]
async fn new_window(app: AppHandle, path: Option<String>) -> Result<(), String> {
    let label = format!("editor-{}", NEXT_WINDOW_ID.fetch_add(1, Ordering::Relaxed));
    if let Some(path) = path {
        app.state::<AppState>()
            .pending_window_paths
            .lock()
            .map_err(|_| "新窗口启动状态已损坏。".to_owned())?
            .insert(label.clone(), path);
    }

    let mut builder = WebviewWindowBuilder::new(&app, &label, WebviewUrl::App("index.html".into()))
        .title("MarkText Lite")
        .inner_size(1280.0, 820.0)
        .min_inner_size(860.0, 560.0)
        .resizable(true)
        .on_menu_event(emit_native_menu);
    if let Some(menu) = app.menu() {
        builder = builder.menu(menu);
    }
    builder.build().map(|_| ()).map_err(|error| {
        if let Ok(mut paths) = app.state::<AppState>().pending_window_paths.lock() {
            paths.remove(&label);
        }
        command_error(error)
    })
}

#[tauri::command]
fn startup_path(
    window: WebviewWindow,
    state: State<'_, AppState>,
) -> Result<Option<String>, String> {
    state
        .pending_window_paths
        .lock()
        .map_err(|_| "新窗口启动状态已损坏。".to_owned())
        .map(|mut paths| paths.remove(window.label()))
}

#[cfg(windows)]
#[tauri::command]
async fn print_to_pdf(window: WebviewWindow, path: String) -> Result<(), String> {
    let (sender, receiver) = mpsc::channel();

    window
        .with_webview(move |webview| {
            let result = (|| -> Result<(), String> {
                let controller = webview.controller();
                let core_webview = unsafe { controller.CoreWebView2() }.map_err(command_error)?;
                let webview7: ICoreWebView2_7 = core_webview.cast().map_err(command_error)?;
                let environment = webview.environment();
                let environment6: ICoreWebView2Environment6 =
                    environment.cast().map_err(command_error)?;
                let print_settings =
                    unsafe { environment6.CreatePrintSettings() }.map_err(command_error)?;

                unsafe {
                    print_settings
                        .SetShouldPrintBackgrounds(true)
                        .map_err(command_error)?;
                    print_settings
                        .SetShouldPrintHeaderAndFooter(false)
                        .map_err(command_error)?;
                }

                let result_path = HSTRING::from(path);
                let sender = sender.clone();
                let handler =
                    PrintToPdfCompletedHandler::create(Box::new(move |error_code, result| {
                        let outcome = if let Err(error) = error_code {
                            Err(error.to_string())
                        } else if !result {
                            Err("WebView2 未能生成 PDF。".to_owned())
                        } else {
                            Ok(())
                        };
                        let _ = sender.send(outcome);
                        Ok(())
                    }));

                unsafe {
                    webview7
                        .PrintToPdf(&result_path, &print_settings, &handler)
                        .map_err(command_error)?;
                }
                Ok(())
            })();

            if let Err(error) = result {
                let _ = sender.send(Err(error));
            }
        })
        .map_err(command_error)?;

    tauri::async_runtime::spawn_blocking(move || {
        receiver
            .recv_timeout(Duration::from_secs(120))
            .map_err(|error| format!("等待 PDF 导出完成失败: {error}"))?
    })
    .await
    .map_err(command_error)?
}

#[cfg(not(windows))]
#[tauri::command]
fn print_to_pdf(_window: WebviewWindow, _path: String) -> Result<(), String> {
    Err("PDF 导出仅支持 Windows。".to_owned())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            initial_documents,
            path_kind,
            search_image_paths,
            clipboard_file_path,
            pick_open_file,
            pick_import_file,
            import_document,
            pick_save_file,
            pick_export_file,
            pick_image_file,
            store_image,
            pick_folder,
            read_markdown,
            read_document_command,
            get_file_fingerprint,
            write_markdown,
            rename_document,
            move_document,
            write_text_file,
            list_markdown_files,
            create_project_file,
            create_project_directory,
            rename_project_entry,
            paste_project_entry,
            trash_project_entry,
            show_in_folder,
            start_folder_watch,
            stop_folder_watch,
            search_markdown_files,
            render_markdown,
            load_settings,
            save_settings,
            load_session,
            save_session,
            minimize_window,
            toggle_maximize_window,
            toggle_fullscreen_window,
            close_window,
            update_native_menu_state,
            toggle_always_on_top,
            new_window,
            startup_path,
            print_to_pdf,
        ])
        .manage(AppState::default())
        .setup(|app| {
            let menu = build_native_menu(app.handle()).map_err(command_error)?;
            app.set_menu(menu).map_err(command_error)?;
            if let Some(window) = app.get_webview_window("main") {
                window.set_title("MarkText Lite").map_err(command_error)?;
                window.on_menu_event(emit_native_menu);
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running MarkText Lite");
}

#[cfg(test)]
mod tests {
    use super::{
        build_project_tree, build_project_tree_with_exclusions, compile_exclusions,
        create_project_directory, create_project_file, decode_markdown, detect_line_ending,
        encode_markdown, extract_upload_url, is_pandoc_path, normalize_line_endings,
        parse_clipboard_file_name, paste_project_entry, rename_project_entry, render_markdown,
        search_image_paths, search_markdown_files_inner, single_level_name, store_image_inner,
    };
    use std::{fs, path::Path};

    #[test]
    fn preview_keeps_editor_font_and_underline_tags() {
        let html = render_markdown(
            r#"<u>下划线</u> <font face="Microsoft YaHei" size="4">字体</font><script>alert(1)</script>"#
                .to_owned(),
        );

        assert!(html.contains("<u>下划线</u>"));
        assert!(html.contains(r#"<font face="Microsoft YaHei" size="4">字体</font>"#));
        assert!(!html.contains("script"));
    }

    #[test]
    fn upload_output_extracts_picgo_and_cli_urls() {
        assert_eq!(
            extract_upload_url("[PicGo SUCCESS]: https://cdn.example/image.png\n"),
            Ok("https://cdn.example/image.png".to_owned())
        );
        assert_eq!(
            extract_upload_url("uploaded: https://cdn.example/image.png)."),
            Ok("https://cdn.example/image.png".to_owned())
        );
        assert!(extract_upload_url("upload failed").is_err());
    }

    #[test]
    fn document_codec_preserves_utf8_bom_and_line_endings() {
        let bytes = [0xEF, 0xBB, 0xBF, b'a', b'\r', b'\n', 0xE4, 0xB8, 0xAD];
        let (raw, encoding, bom) = decode_markdown(&bytes);

        assert_eq!(raw, "a\r\n中");
        assert_eq!(encoding, "utf8");
        assert!(bom);
        assert_eq!(detect_line_ending(&raw), "crlf");
        assert_eq!(normalize_line_endings(&raw), "a\n中");
    }

    #[test]
    fn document_codec_round_trips_gb18030() {
        let bytes = encode_markdown("中文", "gb18030", false).expect("GB18030 should encode");
        let (content, encoding, bom) = decode_markdown(&bytes);

        assert_eq!(content, "中文");
        assert_eq!(encoding, "gb18030");
        assert!(!bom);
    }

    #[test]
    fn import_extension_filter_matches_marktext_pandoc_scope() {
        for extension in [
            "html", "DOCX", "odt", "latex", "tex", "ltx", "rst", "rest", "org", "wiki", "dokuwiki",
            "textile", "opml", "epub",
        ] {
            assert!(is_pandoc_path(Path::new(&format!("文档.{extension}"))));
        }
        assert!(!is_pandoc_path(Path::new("文档.md")));
        assert!(!is_pandoc_path(Path::new("文档.pdf")));
    }

    #[test]
    fn folder_search_matches_chinese_and_exclusions() {
        let folder =
            std::env::temp_dir().join(format!("marktext-lite-search-{}", std::process::id()));
        let nested = folder.join("nested");
        std::fs::create_dir_all(&nested).expect("create search fixture");
        std::fs::write(folder.join("keep.md"), "标题\n需要搜索的中文\n").expect("write fixture");
        std::fs::write(nested.join("skip.md"), "需要搜索的中文\n").expect("write fixture");

        let results = search_markdown_files_inner(
            folder.to_str().expect("fixture path"),
            "中文",
            true,
            false,
            false,
            &["nested/**".to_owned()],
            "",
            false,
            false,
            true,
        )
        .expect("search fixture");

        assert_eq!(results.len(), 1);
        assert_eq!(results[0].name, "keep.md");
        assert_eq!(results[0].matches[0].line, 2);
        assert_eq!(results[0].matches[0].matched, "中文");
        let _ = std::fs::remove_dir_all(folder);
    }

    #[test]
    fn folder_search_rejects_empty_match_pattern() {
        let error = search_markdown_files_inner(
            std::env::temp_dir().to_str().expect("temp path"),
            "^",
            true,
            false,
            true,
            &[],
            "",
            false,
            false,
            true,
        )
        .expect_err("empty regex must be rejected");

        assert!(error.contains("不能匹配空字符串"));
    }

    #[test]
    fn folder_search_honors_hidden_ignore_and_max_file_size() {
        let folder = std::env::temp_dir().join(format!(
            "marktext-lite-search-filters-{}",
            std::process::id()
        ));
        let hidden = folder.join(".hidden");
        fs::create_dir_all(folder.join(".git")).expect("create repository marker");
        fs::create_dir_all(&hidden).expect("create hidden fixture");
        fs::write(folder.join(".gitignore"), "ignored.md\n").expect("write ignore fixture");
        fs::write(folder.join("small.md"), "needle").expect("write small fixture");
        fs::write(folder.join("large.md"), "needle\nlarge").expect("write large fixture");
        fs::write(folder.join("ignored.md"), "needle").expect("write ignored fixture");
        fs::write(hidden.join("hidden.md"), "needle").expect("write hidden fixture");

        let default_results = search_markdown_files_inner(
            folder.to_str().expect("fixture path"),
            "needle",
            true,
            false,
            false,
            &[],
            "",
            false,
            false,
            true,
        )
        .expect("default search");
        let default_names: Vec<_> = default_results
            .iter()
            .map(|result| result.name.as_str())
            .collect();
        assert_eq!(default_names, vec!["large.md", "small.md"]);

        let limited_results = search_markdown_files_inner(
            folder.to_str().expect("fixture path"),
            "needle",
            true,
            false,
            false,
            &[],
            "6",
            false,
            false,
            true,
        )
        .expect("limited search");
        assert_eq!(
            limited_results
                .iter()
                .map(|result| result.name.as_str())
                .collect::<Vec<_>>(),
            vec!["small.md"]
        );

        let unrestricted_results = search_markdown_files_inner(
            folder.to_str().expect("fixture path"),
            "needle",
            true,
            false,
            false,
            &[],
            "",
            true,
            true,
            true,
        )
        .expect("unrestricted search");
        assert!(unrestricted_results
            .iter()
            .any(|result| result.name == "ignored.md"));
        assert!(unrestricted_results
            .iter()
            .any(|result| result.name == "hidden.md"));
        let _ = fs::remove_dir_all(folder);
    }

    #[test]
    fn project_tree_recurses_and_filters_entries() {
        let root =
            std::env::temp_dir().join(format!("marktext-lite-project-tree-{}", std::process::id()));
        let nested = root.join("alpha").join("nested");
        fs::create_dir_all(&nested).expect("create project tree fixture");
        fs::create_dir_all(root.join("empty")).expect("create empty folder fixture");
        fs::create_dir_all(root.join(".hidden")).expect("create hidden folder fixture");
        fs::write(root.join("z.md"), "z").expect("write root fixture");
        fs::write(root.join("A.MARKDOWN"), "a").expect("write root fixture");
        fs::write(root.join("ignore.css"), "css").expect("write non-markdown fixture");
        fs::write(root.join(".hidden").join("secret.md"), "secret").expect("write hidden fixture");
        fs::write(root.join("alpha").join("guide.md"), "guide").expect("write nested fixture");
        fs::write(nested.join("deep.txt"), "deep").expect("write nested fixture");
        fs::write(nested.join("ignore.rs"), "rust").expect("write non-markdown fixture");

        let tree = build_project_tree(&root).expect("build project tree");

        assert_eq!(
            tree.files
                .iter()
                .map(|file| file.name.as_str())
                .collect::<Vec<_>>(),
            ["A.MARKDOWN", "z.md"]
        );
        assert!(tree.files.iter().all(|file| file.created_ms > 0));
        assert!(tree.files.iter().all(|file| file.modified_ms > 0));
        assert_eq!(
            tree.folders
                .iter()
                .map(|folder| folder.name.as_str())
                .collect::<Vec<_>>(),
            ["alpha", "empty"]
        );
        assert_eq!(tree.folders[0].files[0].name, "guide.md");
        assert_eq!(tree.folders[0].folders[0].files[0].name, "deep.txt");
        assert!(!tree.folders.iter().any(|folder| folder.name == ".hidden"));
        let _ = fs::remove_dir_all(root);
    }

    #[test]
    fn project_tree_honors_exclusion_patterns() {
        let root = std::env::temp_dir().join(format!(
            "marktext-lite-project-tree-exclusions-{}",
            std::process::id()
        ));
        let ignored_folder = root.join("ignored");
        let nested_folder = root.join("nested");
        fs::create_dir_all(&ignored_folder).expect("create excluded folder fixture");
        fs::create_dir_all(&nested_folder).expect("create nested fixture");
        fs::write(root.join("keep.md"), "keep").expect("write included fixture");
        fs::write(ignored_folder.join("hidden.md"), "hidden").expect("write excluded fixture");
        fs::write(nested_folder.join("skip.md"), "skip").expect("write excluded fixture");

        let exclusions = compile_exclusions(&["ignored".to_owned(), "nested/**".to_owned()])
            .expect("compile exclusion patterns");
        let tree = build_project_tree_with_exclusions(&root, &root, &exclusions)
            .expect("build excluded project tree");

        assert_eq!(
            tree.files
                .iter()
                .map(|file| file.name.as_str())
                .collect::<Vec<_>>(),
            ["keep.md"]
        );
        assert!(!tree.folders.iter().any(|folder| folder.name == "ignored"));
        assert!(tree.folders.iter().any(|folder| folder.name == "nested"));
        assert!(tree
            .folders
            .iter()
            .find(|folder| folder.name == "nested")
            .is_some_and(|folder| folder.files.is_empty()));
        let _ = fs::remove_dir_all(root);
    }

    #[test]
    fn project_file_operations_validate_names_and_copy_cut_entries() {
        let root = std::env::temp_dir().join(format!(
            "marktext-lite-project-operations-{}",
            std::process::id()
        ));
        let nested = root.join("nested");
        let copy_target = root.join("copy-target");
        let _ = fs::remove_dir_all(&root);
        fs::create_dir_all(&nested).expect("create operation fixture");
        fs::create_dir_all(&copy_target).expect("create operation fixture");
        fs::write(root.join("源.md"), "中文内容").expect("write operation fixture");

        assert!(single_level_name("../越界.md").is_err());
        let created_directory = create_project_directory(
            root.to_string_lossy().into_owned(),
            root.to_string_lossy().into_owned(),
            "新目录".to_owned(),
        )
        .expect("create directory");
        assert!(Path::new(&created_directory).is_dir());
        let created_file = create_project_file(
            root.to_string_lossy().into_owned(),
            root.to_string_lossy().into_owned(),
            "新建.md".to_owned(),
        )
        .expect("create file");
        assert!(Path::new(&created_file).is_file());

        let source = root.join("源.md").to_string_lossy().into_owned();
        let copied = paste_project_entry(
            root.to_string_lossy().into_owned(),
            source,
            nested.to_string_lossy().into_owned(),
            "copy".to_owned(),
        )
        .expect("copy file");
        assert_eq!(
            fs::read(&copied).expect("read copied file"),
            "中文内容".as_bytes()
        );

        let moved = paste_project_entry(
            root.to_string_lossy().into_owned(),
            copied,
            copy_target.to_string_lossy().into_owned(),
            "cut".to_owned(),
        )
        .expect("cut file");
        let renamed = rename_project_entry(
            root.to_string_lossy().into_owned(),
            moved,
            "重命名.md".to_owned(),
        )
        .expect("rename file");
        assert!(Path::new(&renamed).is_file());
        assert!(!nested.join("源.md").is_file());
        let _ = fs::remove_dir_all(root);
    }

    #[test]
    fn image_store_copies_local_images_without_overwriting() {
        let root =
            std::env::temp_dir().join(format!("marktext-lite-image-copy-{}", std::process::id()));
        let source_directory = root.join("source");
        let output_directory = root.join("images");
        fs::create_dir_all(&source_directory).expect("create image fixture");
        let source = source_directory.join("photo.png");
        fs::write(&source, b"png-data").expect("write image fixture");

        let first = store_image_inner(
            source.to_str().expect("source path"),
            None,
            "folder",
            output_directory.to_str().expect("output path"),
            false,
            "assets",
            &root.join("default-images"),
        )
        .expect("copy first image");
        assert_eq!(Path::new(&first).file_name().unwrap(), "photo.png");
        assert_eq!(
            fs::read(&output_directory.join("photo.png")).unwrap(),
            b"png-data"
        );

        let second = store_image_inner(
            source.to_str().expect("source path"),
            None,
            "folder",
            output_directory.to_str().expect("output path"),
            false,
            "assets",
            &root.join("default-images"),
        )
        .expect("copy conflicting image");
        assert_eq!(Path::new(&second).file_name().unwrap(), "photo-1.png");
        assert!(output_directory.join("photo.png").is_file());
        assert!(output_directory.join("photo-1.png").is_file());
        let _ = fs::remove_dir_all(root);
    }

    #[test]
    fn image_store_returns_relative_path_for_saved_documents() {
        let root = std::env::temp_dir().join(format!(
            "marktext-lite-image-relative-{}",
            std::process::id()
        ));
        let source = root.join("source").join("中文图片.jpg");
        let document = root.join("notes").join("文档.md");
        fs::create_dir_all(source.parent().unwrap()).expect("create image fixture");
        fs::write(&source, b"jpeg-data").expect("write image fixture");

        let result = store_image_inner(
            source.to_str().expect("source path"),
            document.to_str(),
            "folder",
            "",
            true,
            "assets",
            &root.join("default-images"),
        )
        .expect("copy relative image");

        assert_eq!(result, "assets/中文图片.jpg");
        assert_eq!(
            fs::read(root.join("notes").join("assets").join("中文图片.jpg")).unwrap(),
            b"jpeg-data"
        );

        let error = store_image_inner(
            source.to_str().expect("source path"),
            document.to_str(),
            "folder",
            "",
            true,
            "../outside",
            &root.join("default-images"),
        )
        .expect_err("parent traversal must be rejected");
        assert!(error.contains("不能包含绝对路径或 .."));
        let _ = fs::remove_dir_all(root);
    }

    #[test]
    fn image_store_writes_data_url_images() {
        let root =
            std::env::temp_dir().join(format!("marktext-lite-image-data-{}", std::process::id()));
        let document = root.join("notes").join("文档.md");
        let data_url =
            "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkAAIAAAoAAv/lxKUAAAAASUVORK5CYII=";

        let result = store_image_inner(
            data_url,
            document.to_str(),
            "path",
            "",
            true,
            "assets",
            &root.join("default-images"),
        )
        .expect("write data URL image");

        assert_eq!(result, "assets/pasted-image.png");
        assert_eq!(
            fs::read(root.join("notes").join("assets").join("pasted-image.png"))
                .unwrap()
                .len(),
            68
        );
        let _ = fs::remove_dir_all(root);
    }

    #[test]
    fn image_store_keeps_non_image_and_remote_references() {
        let root = std::env::temp_dir().join(format!(
            "marktext-lite-image-reference-{}",
            std::process::id()
        ));
        let text_path = root.join("note.txt");
        fs::create_dir_all(&root).expect("create reference fixture");
        fs::write(&text_path, b"not an image").expect("write text fixture");

        for source in [
            text_path.to_string_lossy().into_owned(),
            "https://example.com/image.png".to_owned(),
            "file:///D:/images/photo.png".to_owned(),
        ] {
            let result = store_image_inner(
                &source,
                None,
                "folder",
                "",
                false,
                "assets",
                &root.join("default-images"),
            )
            .expect("keep image reference");
            assert_eq!(result, source);
        }
        let _ = fs::remove_dir_all(root);
    }

    #[test]
    fn image_path_search_returns_fuzzy_directories_and_images() {
        let root =
            std::env::temp_dir().join(format!("marktext-lite-image-search-{}", std::process::id()));
        let document = root.join("文档.md");
        let assets = root.join("assets");
        let nested = assets.join("screenshots");
        let _ = fs::remove_dir_all(&root);
        fs::create_dir_all(&nested).expect("create image search fixture");
        fs::write(assets.join("preview.png"), b"png").expect("write image search fixture");
        fs::write(assets.join("notes.txt"), b"text").expect("write image search fixture");

        let entries = search_image_paths(
            Some(document.to_string_lossy().into_owned()),
            "assets/pre".to_owned(),
        )
        .expect("search image paths");
        assert_eq!(entries.len(), 1);
        assert_eq!(entries[0].file, "preview.png");
        assert_eq!(entries[0].kind, "image");

        let directories = search_image_paths(
            Some(document.to_string_lossy().into_owned()),
            "assets/s".to_owned(),
        )
        .expect("search image directories");
        assert!(directories
            .iter()
            .any(|entry| { entry.file == "screenshots" && entry.kind == "directory" }));
        let _ = fs::remove_dir_all(root);
    }

    #[test]
    fn clipboard_file_name_parser_stops_at_first_nul() {
        assert_eq!(
            parse_clipboard_file_name(&['D' as u16, ':' as u16, '\\' as u16, 0, 65]),
            "D:\\"
        );
    }
}
