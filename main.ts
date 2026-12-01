/*
 * 文件目录生成器 - main.ts（唯一构建源，v1.3.6）
 *
 * 修改后执行 npm run build 生成 main.js（esbuild，CJS，external obsidian）。
 *
 * 功能：
 *   1. 代码块处理器：```filecatalog\n[[文件名]]\n``` → 动态渲染标题目录
 *      支持 [[文件名]] 格式（触发 Obsidian 自动补全）或纯文件名
 *   2. 命令「插入文件目录」：有选中文本时直接替换为目录，否则插入代码块框架
 *   3. 自定义标题层级：可选择 H1-H6 哪些层级显示，默认 H2+H3
 *   4. 快捷键：跳转 Obsidian 原生「快捷键」设置页配置（自动定位命令，冲突由系统提示）
 *   5. 中英双语 UI，可在设置面板切换语言
 *
 * 构建：npm run build（esbuild，CJS，external obsidian，target es2018，minify）
 */
import type { App } from "obsidian";

/* obsidian 运行时 API 显式 require（Obsidian 不注入全局），类型取自 obsidian 包 */
declare const require: (id: string) => any;
declare const module: { exports: any };
const { Plugin, MarkdownRenderer, MarkdownRenderChild, Notice, PluginSettingTab, Setting } =
  require("obsidian") as typeof import("obsidian");

interface Hotkey {
  modifiers: string[];
  key: string;
}

interface CatalogStyle {
  linkColor: string;
  staticColor: string;
  fontSize: string;
  lineHeight: string;
  indentSize: string;
  // 目录首行文件名颜色；留空跟随主题强调色
  titleColor: string;
}

interface PluginSettings {
  language: "zh" | "en";
  headingLevels: Record<number, boolean>;
  // 目录首行是否显示被引用笔记文件名（默认开启）
  showFileName?: boolean;
  // 旧版自定义快捷键字段：仅迁移时读取，迁移完成后从 data.json 中移除
  hotkeyConfigs?: Array<{ commandId: string; name?: string; hotkey: Hotkey | null }>;
  style: CatalogStyle;
}

const PLUGIN_ID = "file-catalog";

// GitHub 仓库（设置页「帮助与文档」入口，含完整操作手册）
const REPO_URL = "https://github.com/xcloud-ai/file-catalog";

// 插件注册的命令列表（快捷键设置定位用），新增命令时同步维护
// 命令 id 不含插件 id（Obsidian 自动加前缀），完整 id 为 file-catalog:insert
const PLUGIN_COMMANDS = ["insert"];
// 历史命令 id（≤1.1.3），启动时把原生 hotkeys.json 中旧 id 的快捷键迁移到新 id
const LEGACY_COMMAND_ID = "insert-file-catalog";

// ================================================================
//  i18n (中英双语支持)
// ================================================================
const I18N: Record<string, Record<string, string>> = {
  zh: {
    // 命令
    cmd_insert_file_catalog: "插入文件目录",
    // 通知
    notice_catalog_generated: "已生成「{fileName}」的目录",
    // 代码块处理器
    error_input_filename: "请在代码块中输入文件名",
    // Callout 内容
    callout_error_title: "错误",
    callout_info_title: "提示",
    msg_file_not_found: "未找到文件: **{fileName}**，请检查文件名是否正确。",
    msg_no_headings: "文件 **{fileName}** 中没有找到任何标题。",
    msg_no_matching_headings: "文件 **{fileName}** 中没有匹配的标题（当前显示：{enabled}）。",
    label_none: "无",
    sep_levels: "、",
    // 设置 - 标准头
    setting_title: "XU File Catalog（文件目录生成器）",
    setting_header_desc: "读取指定文件的标题生成可点击目录树，支持标题层级筛选、代码块动态渲染、样式自定义与快捷键定位。",
    // 设置 - 语言
    setting_language: "界面语言",
    setting_language_desc: "选择设置面板的显示语言",
    lang_zh: "中文",
    lang_en: "English",
    // 设置 - 标题层级
    setting_heading_levels: "显示的标题层级",
    setting_heading_levels_desc: "勾选要在目录中显示的标题层级，默认 H2 + H3",
    setting_show_filename: "首行显示被引用笔记文件名",
    setting_show_filename_desc: "开启后目录首行显示目标笔记的文件名（可点击），关闭则只显示标题列表",
    // 设置 - 快捷键
    sec_hotkey: "快捷键设置",
    hotkey_desc: "在 Obsidian 原生「快捷键」设置页中配置。点击下方按钮自动打开该页面并定位到对应命令，冲突由系统原生提示。",
    // 设置 - 目录样式
    sec_style: "目录样式",
    setting_title_color: "文件名行颜色",
    setting_title_color_desc: "目录首行文件名的颜色（如 #7c3aed），留空跟随主题强调色",
    setting_title_color_placeholder: "留空跟随主题",
    setting_link_color: "超链接标题颜色",
    setting_link_color_desc: "含 [[]] 链接的标题颜色（如 #7c3aed），留空使用 Obsidian 默认",
    setting_static_color: "无链接标题颜色",
    setting_static_color_desc: "不含链接的标题颜色（如 #333333），留空使用正文色",
    setting_font_size: "字体大小",
    setting_font_size_desc: "目录字体大小(px)，留空使用默认",
    setting_line_height: "行间距",
    setting_line_height_desc: "目录行间距，默认 1.4",
    setting_indent_size: "层级缩进",
    setting_indent_size_desc: "每级标题的缩进距离(px)，默认 20",
    // 设置 - 快捷键定位
    hotkey_native_desc: "通过系统快捷键设置页配置",
    btn_locate_hotkey: "打开并定位",
    notice_hotkeys_located: "已打开快捷键设置并定位到「{name}」",
    notice_hotkeys_open_failed: "无法自动打开，请手动进入：设置 → 快捷键",
    // 设置 - 重置
    setting_reset: "恢复默认设置",
    setting_reset_desc: "将所有设置恢复为默认值（保留语言选择）",
    btn_reset: "重置",
    notice_reset: "设置已恢复为默认值",
    // 设置 - GitHub 使用文档（统一入口）
    setting_docs: "使用文档",
    setting_docs_desc: "在 GitHub 查看完整使用说明（操作手册）与更新日志",
    btn_github: "GitHub",
  },
  en: {
    // Commands
    cmd_insert_file_catalog: "Insert file catalog",
    // Notices
    notice_catalog_generated: "Catalog for '{fileName}' generated",
    // Code block processor
    error_input_filename: "Please enter a file name in the code block",
    // Callout content
    callout_error_title: "Error",
    callout_info_title: "Info",
    msg_file_not_found: "File not found: **{fileName}**. Please check the file name.",
    msg_no_headings: "No headings found in file **{fileName}**.",
    msg_no_matching_headings: "No matching headings in file **{fileName}** (currently showing: {enabled}).",
    label_none: "none",
    sep_levels: ", ",
    // Settings - standard header
    setting_title: "XU File Catalog",
    setting_header_desc: "Generates a clickable catalog tree from the headings of a given file, with heading-level filters, dynamic code-block rendering, style customization and hotkey-based locating.",
    // Settings - language
    setting_language: "UI Language",
    setting_language_desc: "Select the display language for settings panel",
    lang_zh: "中文",
    lang_en: "English",
    // Settings - heading levels
    setting_heading_levels: "Displayed heading levels",
    setting_heading_levels_desc: "Check heading levels to display in the catalog, default H2 + H3",
    setting_show_filename: "Show referenced note name on first line",
    setting_show_filename_desc: "When enabled, the first line shows the target note name (clickable); disable to show only the heading list",
    // Settings - hotkey
    sec_hotkey: "Hotkey Settings",
    hotkey_desc: "Configured in Obsidian's native Hotkeys settings. Click the button below to open that page and locate the command automatically; conflicts are flagged natively.",
    // Settings - style
    sec_style: "Catalog Style",
    setting_title_color: "File name line color",
    setting_title_color_desc: "Color of the first-line note name (e.g. #7c3aed). Leave empty to follow the theme accent color.",
    setting_title_color_placeholder: "Empty = theme",
    setting_link_color: "Link heading color",
    setting_link_color_desc: "Color for headings with [[]] links (e.g. #7c3aed). Leave empty for Obsidian default.",
    setting_static_color: "Non-link heading color",
    setting_static_color_desc: "Color for headings without links (e.g. #333333). Leave empty to use body text color.",
    setting_font_size: "Font size",
    setting_font_size_desc: "Catalog font size (px). Leave empty for default.",
    setting_line_height: "Line height",
    setting_line_height_desc: "Catalog line height. Default 1.4.",
    setting_indent_size: "Level indent",
    setting_indent_size_desc: "Indent per heading level (px). Default 20.",
    // Settings - hotkey locate
    hotkey_native_desc: "Configured in the native Hotkeys settings page",
    btn_locate_hotkey: "Open & locate",
    notice_hotkeys_located: "Hotkeys settings opened and located '{name}'",
    notice_hotkeys_open_failed: "Cannot open automatically. Please go to: Settings → Hotkeys manually.",
    // Settings - reset
    setting_reset: "Reset to defaults",
    setting_reset_desc: "Restore all settings to default values (preserves language selection)",
    btn_reset: "Reset",
    notice_reset: "Settings reset to defaults",
    // Settings - GitHub docs (unified entry)
    setting_docs: "Documentation",
    setting_docs_desc: "View the full usage guide (manual) and changelog on GitHub",
    btn_github: "GitHub",
  },
};

const DEFAULT_SETTINGS: PluginSettings = {
  language: "zh",
  headingLevels: { 1: false, 2: true, 3: true, 4: false, 5: false, 6: false },
  showFileName: true,
  style: {
    linkColor: "",
    staticColor: "",
    fontSize: "",
    lineHeight: "1.4",
    indentSize: "20",
    titleColor: "",
  },
};

// ================================================================
//  工具函数（快捷键设置页跳转 + 定位）
// ================================================================

// 打开 Obsidian 原生快捷键设置页，可选自动填入搜索词定位到指定命令
// 1.15.x 的快捷键页提供 setQuery()（内部会赋值 + focus + 重渲染列表），优先使用；
// 旧版本没有时退回 searchComponent.inputEl + 派发 input 事件的兼容路径。
// 通过 openTabById 的返回值拿到目标页，避免再靠“某个方法是否存在”猜测标签页。
function openHotkeysSettings(app: App, searchQuery?: string, plugin?: any): boolean {
  const setting = (app as any).setting;
  let opened = false;
  let hotkeyTab: any = null;
  try {
    if (setting && typeof setting.openTabById === "function") {
      hotkeyTab = setting.openTabById("hotkeys") || null;
      opened = true;
    }
  } catch {}
  if (!opened) {
    try { (app as any).openSettings(); opened = true; } catch {}
  }
  if (!opened) {
    try { (app as any).commands.executeCommandById("app:open-settings"); opened = true; } catch {}
  }
  if (opened) {
    // 插件卸载后停止轮询，避免残留定时器继续操作设置页
    let cancelled = false;
    if (plugin && typeof plugin.register === "function") {
      plugin.register(() => { cancelled = true; });
    }
    let lastInput: any = null;
    let stableRounds = 0;
    let attempts = 25;
    const locate = (): void => {
      if (cancelled) return;
      try {
        const s = (app as any).setting;
        if (!hotkeyTab && s && typeof s.openTabById === "function") {
          hotkeyTab = s.openTabById("hotkeys") || null;
        }
        const tab = hotkeyTab || (s && s.activeTab);
        // 1.15.x：setQuery 是快捷键页自己维护搜索框与列表的入口
        if (tab && typeof tab.setQuery === "function") {
          tab.setQuery(searchQuery || "");
          return;
        }
        // 兼容旧版：搜索过滤绑定在输入框 input 事件上，需派发事件触发过滤
        const input = tab && tab.searchComponent && tab.searchComponent.inputEl;
        if (input) {
          if (input === lastInput) {
            stableRounds++;
          } else {
            stableRounds = 0;
            lastInput = input;
          }
          input.value = searchQuery || "";
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.focus();
          if (stableRounds >= 1) return;
        }
      } catch {}
      if (--attempts > 0) {
        setTimeout(locate, 120);
      }
    };
    setTimeout(locate, 250);
  }
  return opened;
}

// 从代码块内容解析文件名，支持 [[文件名]] 和纯文件名两种格式
// 空 [[]] 占位（命令插入后的默认内容）视为空，渲染时给出"请输入文件名"提示
function parseFileName(source: string): string {
  const trimmed = source.trim().split("\n")[0].trim();
  const linkMatch = trimmed.match(/^\[\[(.+?)(?:\|(.+?))?\]\]$/);
  if (linkMatch) return linkMatch[1];
  return trimmed === "[[]]" ? "" : trimmed;
}

// HTML 转义：标题/文件名来自用户笔记内容，含 " < > & 等字符时必须转义，防 <a> 标签结构破坏
function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// HTML 文本内容转义：只处理 & < >，保留 * _ ` 等 Markdown 行内语法，
// 使 <a> 里的标题与含链接标题一样能渲染加粗/斜体等格式
function escapeHtmlText(s: string): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// CSS 长度校验：纯数字补 px，带合法单位保留，非法值回退默认，避免 14px → 14pxpx
function cssLength(value: string, fallback: string): string {
  const v = (value || "").trim();
  if (!v) return fallback;
  if (/^\d+(?:\.\d+)?$/.test(v)) return v + "px";
  if (/^\d+(?:\.\d+)?(?:px|em|rem|%|pt|vh|vw)$/.test(v)) return v;
  return fallback;
}

// CSS 纯数字校验（行间距等），非法值回退默认
function cssNumber(value: string, fallback: string): string {
  const v = (value || "").trim();
  return /^\d+(?:\.\d+)?$/.test(v) ? v : fallback;
}

// CSS 颜色校验：只接受浏览器认可的颜色值，非法值忽略，避免把任意 CSS 注入 style
function cssColor(value: string): string {
  const v = (value || "").trim();
  if (!v) return "";
  try {
    const css = (globalThis as any).CSS;
    return css && typeof css.supports === "function" && css.supports("color", v) ? v : "";
  } catch {
    return "";
  }
}

// 每个目录代码块的登记信息。
// child 通过 ctx.addChild 绑定到代码块生命周期，块销毁时自动卸载并反注册，
// 避免插件实例持有已脱离 DOM 的元素。
interface CatalogRecord {
  fileName: string;
  sourcePath: string;
  child: any;
  /** 同一元素的渲染串行队列，避免并发渲染交错产生重复内容 */
  queue: Promise<void>;
}

// ================================================================
//  插件主类
// ================================================================
class FileCatalogPlugin extends Plugin {
  settings!: PluginSettings;
  settingTab!: FileCatalogSettingTab;
  /** 已渲染目录登记表（el -> 记录，自动刷新反查用） */
  _catalogs!: Map<HTMLElement, CatalogRecord>;
  /** 目录刷新防抖定时器 */
  _refreshTimer!: ReturnType<typeof setTimeout> | null;
  /** 已注册的插入命令对象（切换语言时只改名，不重复 addCommand） */
  _insertCommand: any = null;

  // i18n helper
  t(key: string, params?: Record<string, string>): string {
    const lang = this.settings ? this.settings.language : "zh";
    const dict = I18N[lang] || I18N.zh;
    let str = dict[key] || key;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        str = str.replace(new RegExp(`\\{${k}\\}`, "g"), v);
      }
    }
    return str;
  }

  // 根据 commandId 获取翻译后的命令显示名
  getCommandDisplayName(commandId: string): string {
    const map: Record<string, string> = {
      "insert": "cmd_insert_file_catalog",
    };
    return this.t(map[commandId] || commandId);
  }

  async onload(): Promise<void> {
    await this.loadSettings();

    // 已渲染目录登记表（el -> { fileName, sourcePath }，自动刷新反查用）与刷新定时器
    this._catalogs = new Map();
    this._refreshTimer = null;

    // 1. 代码块处理器（渲染逻辑提取为 renderCatalogBlock，供自动刷新复用）
    //    每次处理都把 el 登记到一个 MarkdownRenderChild，通过 ctx.addChild 交给
    //    Obsidian 管理生命周期：块被重建/关闭时 child 卸载并反注册，避免内存泄漏。
    this.registerMarkdownCodeBlockProcessor("filecatalog", (source: string, el: HTMLElement, ctx: any) => {
      const rec = this.getOrCreateRecord(el, ctx && ctx.sourcePath, ctx);
      rec.fileName = parseFileName(source);
      rec.sourcePath = (ctx && ctx.sourcePath) || "";
      return this.renderCatalogBlock(el);
    });

    // 2. 目标文件标题变化 → 自动刷新已渲染的目录代码块
    //    metadataCache.changed 仅在解析结果（含标题）变化时触发，比 vault.modify 精准；
    //    重渲染不改文件，无自触发循环
    this.registerEvent(
      this.app.metadataCache.on("changed", (file: any) => {
        for (const [el, rec] of this._catalogs) {
          if (!el.isConnected) {
            this._catalogs.delete(el);
            continue;
          }
          // 用链接解析结果比对，支持 [[子目录/笔记]] / [[笔记.md]] / 别名，
          // 避免只比较 basename 时子目录文件永远匹配不上（导致目录与编号不刷新）
          const target = this.app.metadataCache.getFirstLinkpathDest(rec.fileName, rec.sourcePath);
          if (target && target.path === file.path) {
            this.scheduleCatalogRefresh();
            return;
          }
        }
      })
    );

    // 2. 命令注册
    this.registerCommands();

    // 3. 迁移旧版 data.json 中保存的快捷键到 Obsidian 原生 hotkeys.json（一次性）
    await this.migrateLegacyHotkeys();

    this.settingTab = new FileCatalogSettingTab(this.app, this);
    this.addSettingTab(this.settingTab);
  }

  // ================================================================
  //  命令注册（提取为独立方法，切换语言时可重新注册）
  // ================================================================
  registerCommands(): void {
    const commandName = this.t("cmd_insert_file_catalog");
    // 切语言/重置时只更新已注册命令的显示名，避免重复 addCommand 累积卸载清理。
    // Obsidian 的 Plugin.addCommand 会把名称注册为「插件名: 命令名」，这里保持一致。
    if (this._insertCommand) {
      this._insertCommand.name = `${this.manifest.name}: ${commandName}`;
      return;
    }
    // 命令：插入文件目录
    //   - 有选中文本（如 [[test]]）→ 直接替换为目录
    //   - 无选中文本 → 插入 ```filecatalog 代码块框架，光标定位到内部
    this._insertCommand = this.addCommand({
      id: "insert",
      name: commandName,
      editorCallback: (editor: any, ctx: any) => {
        const selection = editor.getSelection();
        if (selection) {
          const fileName = parseFileName(selection);
          if (fileName) {
            // 用当前笔记路径解析链接，子目录里的相对/同名文件才能定位正确
            const markdown = this.generateCatalog(fileName, ctx && ctx.file ? ctx.file.path : "");
            // 选中首部若非行边界（前面同行还有文字），目录前补换行防粘连；块尾固定换行
            const from = editor.getCursor("from");
            let block = markdown + "\n";
            if (from.ch > 0) block = "\n" + block;
            editor.replaceSelection(block);
            new Notice(this.t("notice_catalog_generated", { fileName }), 3000);
            return;
          }
        }
        // 无选中 → 插入代码块框架（内含 [[]] 占位），光标定位到 [[ 与 ]] 之间
        const cursor = editor.getCursor();
        const line = editor.getLine(cursor.line);
        const beforeCursor = line.substring(0, cursor.ch);
        const afterCursor = line.substring(cursor.ch);

        let block = "```filecatalog\n[[]]\n```";
        if (beforeCursor.trim() !== "") block = "\n" + block;
        if (afterCursor.trim() !== "") block = block + "\n";
        editor.replaceSelection(block);

        // 占位行 = 插入起始行 +1；若光标前有内容（块前补了换行）则再 +1；列 2 = "[[" 之后
        const placeholderLine = cursor.line + (beforeCursor.trim() !== "" ? 2 : 1);
        editor.setCursor({ line: placeholderLine, ch: 2 });
      },
    });
  }

  // 快捷键由 Obsidian 原生 hotkeys.json 持久化，插件停用/重载时不得清除；
  // 命令/代码块处理器经 register 系注册，Obsidian 自动清理
  onunload() {
    // 设置面板有未落盘的防抖输入时立即写盘
    if (this.settingTab) this.settingTab.flushStyleSave();
    // 清理待执行的刷新定时器；目录子组件由 Obsidian 按 ctx 生命周期卸载
    if (this._refreshTimer) {
      clearTimeout(this._refreshTimer);
      this._refreshTimer = null;
    }
    this._catalogs.clear();
  }

  // 取得（或创建）某个代码块元素的登记记录。
  // 首次创建时用 ctx.addChild 把 MarkdownRenderChild 交给 Obsidian，
  // 块销毁时 child 自动卸载并反注册，_catalogs 不会长期持有脱离 DOM 的元素。
  private getOrCreateRecord(el: HTMLElement, sourcePath: string, ctx?: any): CatalogRecord {
    let rec = this._catalogs.get(el);
    if (rec) return rec;
    const child = new MarkdownRenderChild(el);
    rec = { fileName: "", sourcePath: sourcePath || "", child, queue: Promise.resolve() };
    this._catalogs.set(el, rec);
    if (ctx && typeof ctx.addChild === "function") {
      ctx.addChild(child);
      child.register(() => {
        if (this._catalogs.get(el) === rec) this._catalogs.delete(el);
      });
    }
    return rec;
  }

  // ================================================================
  //  目录代码块渲染（含登记，供自动刷新复用）
  // ================================================================
  renderCatalogBlock(el: HTMLElement): Promise<void> {
    const rec = this._catalogs.get(el);
    if (!rec) return Promise.resolve();
    // 串行化同一元素的渲染，避免并发 render 交错导致内容重复
    rec.queue = rec.queue.then(() => this.renderCatalogBlockNow(el, rec)).catch((e) => {
      console.error("[file-catalog] 渲染目录失败:", e);
    });
    return rec.queue;
  }

  private async renderCatalogBlockNow(el: HTMLElement, rec: CatalogRecord): Promise<void> {
    if (!el.isConnected) {
      if (this._catalogs.get(el) === rec) this._catalogs.delete(el);
      return;
    }
    el.empty();
    el.addClass("file-catalog");
    if (!rec.fileName) {
      el.createEl("p", { text: this.t("error_input_filename"), cls: "catalog-error" });
      return;
    }
    // 应用自定义样式（CSS 变量，先校验避免 14px→14pxpx / 非法颜色注入）
    const s = this.settings.style || ({} as CatalogStyle);
    el.style.setProperty("--fc-line-height", cssNumber(s.lineHeight, "1.4"));
    const fontSize = cssLength(s.fontSize, "");
    const indentSize = cssLength(s.indentSize, "20px");
    if (fontSize) el.style.setProperty("--fc-font-size", fontSize);
    if (indentSize) el.style.setProperty("--fc-indent", indentSize);
    const staticColor = cssColor(s.staticColor);
    if (staticColor) el.style.setProperty("--fc-static-color", staticColor);
    const markdown = this.generateCatalog(rec.fileName, rec.sourcePath);
    // 传块级 MarkdownRenderChild，而不是插件实例：渲染产生的子组件随代码块卸载
    await MarkdownRenderer.render(this.app, markdown, el, rec.sourcePath, rec.child);
    // 渲染后覆盖超链接颜色
    const linkColor = cssColor(s.linkColor);
    if (linkColor && el.isConnected) {
      el.querySelectorAll("a.internal-link:not(.catalog-static-link):not(.catalog-title-link)").forEach((a: HTMLElement) => {
        a.style.color = linkColor;
      });
    }
  }

  // 防抖刷新所有已登记目录（目标文件标题/设置变化后 500ms 统一重渲染）
  scheduleCatalogRefresh(): void {
    if (this._refreshTimer) clearTimeout(this._refreshTimer);
    this._refreshTimer = setTimeout(async () => {
      this._refreshTimer = null;
      // 快照迭代，避免渲染过程中 Map 变动影响遍历
      const entries = Array.from(this._catalogs.entries());
      for (const [el, rec] of entries) {
        if (!el.isConnected) {
          if (this._catalogs.get(el) === rec) this._catalogs.delete(el);
          continue;
        }
        await this.renderCatalogBlock(el);
      }
    }, 500);
  }

  // ================================================================
  //  核心：生成目录 markdown
  // ================================================================
  generateCatalog(fileName: string, sourcePath: string = ""): string {
    const staticColor = cssColor((this.settings.style && this.settings.style.staticColor) || "");
    const file = this.app.metadataCache.getFirstLinkpathDest(fileName, sourcePath) as any;
    if (!file) {
      return `> [!ERROR] ${this.t("callout_error_title")}\n> ${this.t("msg_file_not_found", { fileName })}`;
    }

    const cache = this.app.metadataCache.getFileCache(file);
    if (!cache || !cache.headings || cache.headings.length === 0) {
      return `> [!INFO] ${this.t("callout_info_title")}\n> ${this.t("msg_no_headings", { fileName })}`;
    }

    // 按设置的层级过滤
    const levels = this.settings.headingLevels;
    const headings = cache.headings.filter((h: any) => levels[h.level]);
    if (headings.length === 0) {
      const sep = this.t("sep_levels");
      const enabled = Object.entries(levels).filter(([_, v]) => v).map(([k]) => `H${k}`).join(sep);
      return `> [!INFO] ${this.t("callout_info_title")}\n> ${this.t("msg_no_matching_headings", { fileName, enabled: enabled || this.t("label_none") })}`;
    }

    const lines: string[] = [];
    // 已显示祖先标题的层级栈：缩进按“祖先数量”计算，而不是绝对级别差。
    // 标题跳级（如 H2→H4、H3→H5）时一次只缩进一级，
    // 避免多级缩进超出 Markdown 可解析的列表嵌套范围，导致条目被当成正文而丢失。
    const levelStack: number[] = [];

    for (const h of headings) {
      while (levelStack.length && levelStack[levelStack.length - 1] >= h.level) {
        levelStack.pop();
      }
      const indent = "    ".repeat(levelStack.length);
      levelStack.push(h.level);
      const rawHeading = h.heading;
      const hasLink = /\[\[.*?\]\]/.test(rawHeading);

      if (hasLink) {
        // 含 [[]] 链接 → 保留原样（Obsidian 渲染为蓝色链接，会被追踪）
        lines.push(`${indent}- ${rawHeading}`);
      } else {
        // 不含链接 → HTML <a> 标签（可点击跳转但不被 Obsidian 追踪）。
        // 内层用文本转义而非全转义，保留 **加粗**/*斜体*/`代码` 等行内格式，
        // 与含链接标题的展示保持一致；若标题自带 Markdown 链接则退回全转义，
        // 避免生成嵌套 <a>。
        const href = `${fileName}#${rawHeading}`;
        const styleAttr = staticColor ? ` style="color: ${escapeHtml(staticColor)};"` : "";
        const inner = /\]\([^)]*\)/.test(rawHeading) ? escapeHtml(rawHeading) : escapeHtmlText(rawHeading);
        lines.push(`${indent}- <a data-href="${escapeHtml(href)}" href="${escapeHtml(href)}" class="internal-link catalog-static-link"${styleAttr}>${inner}</a>`);
      }
    }

    // 首行显示被引用笔记的文件名（不含 .md，可点击跳转），与下方标题列表区分。
    // 用独立 div 便于按主题变量着色，且不会被当成一条目录项；开关关闭时不输出该行。
    if (this.settings.showFileName === false) return lines.join("\n");
    const displayName = String(file.basename || fileName || "").replace(/\.md$/i, "");
    const linkPath = String(file.path || fileName || "").replace(/\.md$/i, "");
    // 自定义颜色只写在这个 <a> 上（作用域仅首行文件名文本），
    // 不会影响目录容器、设置面板、模态或其它元素的背景与文字色；
    // 未设置时留空，由 CSS 回落到主题强调色。
    const titleColor = cssColor((this.settings.style && this.settings.style.titleColor) || "");
    const titleStyle = titleColor ? ` style="color: ${escapeHtml(titleColor)};"` : "";
    const titleLine =
      `<div class="file-catalog-title"><a data-href="${escapeHtml(linkPath)}" href="${escapeHtml(linkPath)}" class="internal-link catalog-title-link"${titleStyle}>${escapeHtml(displayName)}</a></div>`;

    return titleLine + "\n\n" + lines.join("\n");
  }

  async loadSettings(): Promise<void> {
    const data = (await this.loadData()) || {};
    // 嵌套字段按默认值逐键合并，旧版 data.json 缺少子键时也能补齐
    this.settings = Object.assign({}, DEFAULT_SETTINGS, data);
    this.settings.headingLevels = Object.assign({}, DEFAULT_SETTINGS.headingLevels, data.headingLevels);
    this.settings.style = Object.assign({}, DEFAULT_SETTINGS.style, data.style);
    if (!this.settings.language) {
      this.settings.language = "zh";
    }
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

  // ================================================================
  //  快捷键迁移（均为一次性）
  //  1. 命令 id 变更迁移：insert-file-catalog → insert（≤1.1.3），
  //     原生 hotkeys.json 中旧 id 的快捷键搬到新 id
  //  2. data.json 迁移：旧版把快捷键存 data.json 并在每次 onload 用
  //     setHotkeys 重绑（仅写内存不落盘），改为转写进原生配置后移除旧字段
  // ================================================================
  async migrateLegacyHotkeys(): Promise<void> {
    await this.migrateCommandId();
    await this.migrateDataJsonHotkeys();
  }

  async migrateCommandId(): Promise<void> {
    try {
      const hm = (this.app as any).hotkeyManager;
      if (typeof hm.getHotkeys !== "function") return;
      const oldFull = `${PLUGIN_ID}:${LEGACY_COMMAND_ID}`;
      const legacy = hm.getHotkeys(oldFull);
      if (!legacy || legacy.length === 0) return;
      const newFull = `${PLUGIN_ID}:${PLUGIN_COMMANDS[0]}`;
      const current = hm.getHotkeys(newFull);
      if (!current || current.length === 0) {
        hm.setHotkeys(newFull, legacy);
      }
      // 新 id 已有快捷键时尊重现值，仅清空旧 id，避免残留死配置
      hm.setHotkeys(oldFull, []);
      if (typeof hm.save === "function") {
        try {
          await Promise.resolve(hm.save()); // 等落盘确认，防快捷键丢失
        } catch (e) {}
      }
    } catch (e) {}
  }

  async migrateDataJsonHotkeys(): Promise<void> {
    if (!this.settings.hotkeyConfigs) return;
    const oldConfigs = this.settings.hotkeyConfigs.filter((c) => c && c.hotkey);
    if (oldConfigs.length > 0) {
      const hm = (this.app as any).hotkeyManager;
      let migrated = 0;
      for (const c of oldConfigs) {
        // 旧 data.json 里可能存的是历史命令 id，统一映射为当前 id
        const cmdId = c.commandId === LEGACY_COMMAND_ID ? PLUGIN_COMMANDS[0] : c.commandId;
        const fullId = `${PLUGIN_ID}:${cmdId}`;
        try {
          // 原生已有自定义快捷键时尊重原生值，不覆盖
          const existing = typeof hm.getHotkeys === "function" ? hm.getHotkeys(fullId) : null;
          if (existing && existing.length > 0) continue;
          hm.setHotkeys(fullId, [c.hotkey]);
          migrated++;
        } catch (e) {
          console.error(`[file-catalog] 迁移 ${cmdId} 快捷键失败:`, e);
        }
      }
      if (migrated > 0 && typeof hm.save === "function") {
        try {
          await Promise.resolve(hm.save()); // hotkeys.json 落盘确认
        } catch (e) {
          return; // 落盘失败保留旧键，下次启动重试
        }
      }
    }
    delete this.settings.hotkeyConfigs;
    await this.saveSettings();
  }
}

// ================================================================
//  设置面板
// ================================================================
class FileCatalogSettingTab extends PluginSettingTab {
  plugin: FileCatalogPlugin;
  private _styleTimer: any = null; // 样式输入防抖定时器

  constructor(app: App, plugin: FileCatalogPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  // 样式输入防抖写盘（400ms）：避免每敲一字符写一次 data.json
  private _scheduleStyleSave(): void {
    if (this._styleTimer) clearTimeout(this._styleTimer);
    this._styleTimer = setTimeout(async () => {
      this._styleTimer = null;
      await this.plugin.saveSettings();
      // 样式变化 → 刷新已渲染目录（linkColor 为渲染后 JS 覆盖）
      this.plugin.scheduleCatalogRefresh();
    }, 400);
  }

  // 面板关闭/插件卸载时立即写盘未落盘的输入
  flushStyleSave(): void {
    if (this._styleTimer) {
      clearTimeout(this._styleTimer);
      this._styleTimer = null;
      this.plugin.saveSettings();
    }
  }

  onHide(): void {
    this.flushStyleSave();
  }

  // i18n helper
  t(key: string, params?: Record<string, string>): string {
    return this.plugin.t(key, params);
  }

  // 版本号以 manifest.json 为唯一来源，升级时无需改代码
  getVersion(): string {
    const v = this.plugin.manifest && this.plugin.manifest.version;
    return v ? String(v) : "";
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    // ---- 标准头：标题带版本号（与 mermaid-lazy-render 一致），描述在下方 ----
    const version = this.getVersion();
    const title = version ? `${this.t("setting_title")} v${version}` : this.t("setting_title");
    new Setting(containerEl).setName(title).setHeading();
    containerEl.createDiv({ cls: "fc-desc", text: this.t("setting_header_desc") });

    // ---- 界面语言切换器（置顶） ----
    new Setting(containerEl)
      .setName(this.t("setting_language"))
      .setDesc(this.t("setting_language_desc"))
      .addDropdown((dropdown) =>
        dropdown
          .addOption("zh", this.t("lang_zh"))
          .addOption("en", this.t("lang_en"))
          .setValue(this.plugin.settings.language)
          .onChange(async (value) => {
            this.plugin.settings.language = value as "zh" | "en";
            await this.plugin.saveSettings();
            // 重新注册命令（使命令名使用新语言）
            this.plugin.registerCommands();
            // 重新渲染设置面板
            this.display();
          })
      );

    // ---- 标题层级设置 ----
    containerEl.createEl("hr", { cls: "fc-divider" });

    const levelSetting = new Setting(containerEl)
      .setName(this.t("setting_heading_levels"))
      .setDesc(this.t("setting_heading_levels_desc"));

    const checkboxContainer = levelSetting.controlEl.createEl("div", { cls: "fc-level-group" });
    for (let level = 1; level <= 6; level++) {
      const wrapper = checkboxContainer.createEl("label", { cls: "fc-level-checkbox" });
      const checkbox = wrapper.createEl("input", { type: "checkbox" });
      checkbox.checked = !!this.plugin.settings.headingLevels[level];
      checkbox.addEventListener("change", async () => {
        this.plugin.settings.headingLevels[level] = checkbox.checked;
        await this.plugin.saveSettings();
        // 层级筛选变化 → 刷新已渲染目录
        this.plugin.scheduleCatalogRefresh();
      });
      wrapper.createEl("span", { text: `H${level}` });
    }

    // ---- 首行文件名开关 ----
    new Setting(containerEl)
      .setName(this.t("setting_show_filename"))
      .setDesc(this.t("setting_show_filename_desc"))
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.showFileName !== false)
          .onChange(async (value) => {
            this.plugin.settings.showFileName = value;
            await this.plugin.saveSettings();
            // 开关变化 → 已有目录块即时重渲染
            this.plugin.scheduleCatalogRefresh();
          })
      );

    // ---- 快捷键设置（跳转 Obsidian 原生设置页并定位） ----
    containerEl.createEl("hr", { cls: "fc-divider" });
    new Setting(containerEl).setName(this.t("sec_hotkey")).setHeading();

    const desc = containerEl.createEl("p", { cls: "fc-desc" });
    desc.textContent = this.t("hotkey_desc");

    for (const commandId of PLUGIN_COMMANDS) {
      this.createHotkeyLocateSetting(commandId);
    }

    // ---- 目录样式设置 ----
    containerEl.createEl("hr", { cls: "fc-divider" });
    new Setting(containerEl).setName(this.t("sec_style")).setHeading();

    const style = this.plugin.settings.style || ({} as CatalogStyle);

    new Setting(containerEl)
      .setName(this.t("setting_title_color"))
      .setDesc(this.t("setting_title_color_desc"))
      .addText((text) =>
        text
          .setPlaceholder(this.t("setting_title_color_placeholder"))
          .setValue(style.titleColor || "")
          .onChange((value) => {
            this.plugin.settings.style.titleColor = value.trim();
            this._scheduleStyleSave();
          })
      );

    new Setting(containerEl)
      .setName(this.t("setting_link_color"))
      .setDesc(this.t("setting_link_color_desc"))
      .addText((text) =>
        text
          .setPlaceholder("#7c3aed")
          .setValue(style.linkColor || "")
          .onChange((value) => {
            this.plugin.settings.style.linkColor = value.trim();
            this._scheduleStyleSave();
          })
      );

    new Setting(containerEl)
      .setName(this.t("setting_static_color"))
      .setDesc(this.t("setting_static_color_desc"))
      .addText((text) =>
        text
          .setPlaceholder("#333333")
          .setValue(style.staticColor || "")
          .onChange((value) => {
            this.plugin.settings.style.staticColor = value.trim();
            this._scheduleStyleSave();
          })
      );

    new Setting(containerEl)
      .setName(this.t("setting_font_size"))
      .setDesc(this.t("setting_font_size_desc"))
      .addText((text) =>
        text
          .setPlaceholder("14")
          .setValue(style.fontSize || "")
          .onChange((value) => {
            this.plugin.settings.style.fontSize = value.trim();
            this._scheduleStyleSave();
          })
      );

    new Setting(containerEl)
      .setName(this.t("setting_line_height"))
      .setDesc(this.t("setting_line_height_desc"))
      .addText((text) =>
        text
          .setPlaceholder("1.4")
          .setValue(style.lineHeight || "1.4")
          .onChange((value) => {
            this.plugin.settings.style.lineHeight = value.trim() || "1.4";
            this._scheduleStyleSave();
          })
      );

    new Setting(containerEl)
      .setName(this.t("setting_indent_size"))
      .setDesc(this.t("setting_indent_size_desc"))
      .addText((text) =>
        text
          .setPlaceholder("20")
          .setValue(style.indentSize || "20")
          .onChange((value) => {
            this.plugin.settings.style.indentSize = value.trim() || "20";
            this._scheduleStyleSave();
          })
      );

    // ---- GitHub 使用文档（统一入口） ----
    containerEl.createEl("hr", { cls: "fc-divider" });
    new Setting(containerEl)
      .setName(this.t("setting_docs"))
      .setDesc(this.t("setting_docs_desc"))
      .addButton((btn) =>
        btn.setButtonText(this.t("btn_github")).onClick(() => {
          window.open(REPO_URL, "_blank");
        })
      );

    // ---- 重置 ----
    containerEl.createEl("hr", { cls: "fc-divider" });

    new Setting(containerEl)
      .setName(this.t("setting_reset"))
      .setDesc(this.t("setting_reset_desc"))
      .addButton((btn) =>
        btn
          .setButtonText(this.t("btn_reset"))
          .setWarning()
          .onClick(async () => {
            // 保留语言选择（快捷键由 Obsidian 原生配置持久化，重置不动它）
            const savedLang = this.plugin.settings.language;
            // 恢复默认设置
            this.plugin.settings = Object.assign({}, DEFAULT_SETTINGS);
            this.plugin.settings.language = savedLang;
            this.plugin.settings.headingLevels = Object.assign({}, DEFAULT_SETTINGS.headingLevels);
            this.plugin.settings.style = Object.assign({}, DEFAULT_SETTINGS.style);
            await this.plugin.saveSettings();
            // 重新注册命令 + 重新渲染面板
            this.plugin.registerCommands();
            this.display();
            new Notice(this.t("notice_reset"), 2000);
          })
      );
  }

  // 快捷键设置：不再本地录制，跳转 Obsidian 原生快捷键设置页并自动定位到命令
  private createHotkeyLocateSetting(commandId: string): void {
    const fullId = `${PLUGIN_ID}:${commandId}`;
    // 优先用实际注册的命令名作为搜索词（与原生设置页列表展示文本一致）
    const registered = (this.app as any).commands.commands[fullId];
    const displayName = (registered && registered.name) || this.plugin.getCommandDisplayName(commandId);

    new Setting(this.containerEl)
      .setName(displayName)
      .setDesc(this.t("hotkey_native_desc"))
      .addButton((btn) =>
        btn.setButtonText(this.t("btn_locate_hotkey")).onClick(() => {
          const ok = openHotkeysSettings(this.app, displayName, this.plugin);
          if (ok) {
            new Notice(this.t("notice_hotkeys_located", { name: displayName }), 4000);
          } else {
            new Notice(this.t("notice_hotkeys_open_failed"), 6000);
          }
        })
      );
  }
}

module.exports = FileCatalogPlugin;
