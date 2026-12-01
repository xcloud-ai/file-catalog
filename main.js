/* XU File Catalog 1.3.3 — built from main.ts via esbuild */

// main.ts
var { Plugin, MarkdownRenderer, MarkdownRenderChild, Notice, PluginSettingTab, Setting } = require("obsidian");
var PLUGIN_ID = "file-catalog";
var REPO_URL = "https://github.com/xcloud-ai/file-catalog";
var PLUGIN_COMMANDS = ["insert"];
var LEGACY_COMMAND_ID = "insert-file-catalog";
var I18N = {
  zh: {
    // 命令
    cmd_insert_file_catalog: "\u63D2\u5165\u6587\u4EF6\u76EE\u5F55",
    // 通知
    notice_catalog_generated: "\u5DF2\u751F\u6210\u300C{fileName}\u300D\u7684\u76EE\u5F55",
    // 代码块处理器
    error_input_filename: "\u8BF7\u5728\u4EE3\u7801\u5757\u4E2D\u8F93\u5165\u6587\u4EF6\u540D",
    // Callout 内容
    callout_error_title: "\u9519\u8BEF",
    callout_info_title: "\u63D0\u793A",
    msg_file_not_found: "\u672A\u627E\u5230\u6587\u4EF6: **{fileName}**\uFF0C\u8BF7\u68C0\u67E5\u6587\u4EF6\u540D\u662F\u5426\u6B63\u786E\u3002",
    msg_no_headings: "\u6587\u4EF6 **{fileName}** \u4E2D\u6CA1\u6709\u627E\u5230\u4EFB\u4F55\u6807\u9898\u3002",
    msg_no_matching_headings: "\u6587\u4EF6 **{fileName}** \u4E2D\u6CA1\u6709\u5339\u914D\u7684\u6807\u9898\uFF08\u5F53\u524D\u663E\u793A\uFF1A{enabled}\uFF09\u3002",
    label_none: "\u65E0",
    sep_levels: "\u3001",
    // 设置 - 标准头
    setting_title: "XU File Catalog\uFF08\u6587\u4EF6\u76EE\u5F55\u751F\u6210\u5668\uFF09",
    setting_header_desc: "\u8BFB\u53D6\u6307\u5B9A\u6587\u4EF6\u7684\u6807\u9898\u751F\u6210\u53EF\u70B9\u51FB\u76EE\u5F55\u6811\uFF0C\u652F\u6301\u6807\u9898\u5C42\u7EA7\u7B5B\u9009\u3001\u4EE3\u7801\u5757\u52A8\u6001\u6E32\u67D3\u3001\u6837\u5F0F\u81EA\u5B9A\u4E49\u4E0E\u5FEB\u6377\u952E\u5B9A\u4F4D\u3002",
    // 设置 - 语言
    setting_language: "\u754C\u9762\u8BED\u8A00",
    setting_language_desc: "\u9009\u62E9\u8BBE\u7F6E\u9762\u677F\u7684\u663E\u793A\u8BED\u8A00",
    lang_zh: "\u4E2D\u6587",
    lang_en: "English",
    // 设置 - 标题层级
    setting_heading_levels: "\u663E\u793A\u7684\u6807\u9898\u5C42\u7EA7",
    setting_heading_levels_desc: "\u52FE\u9009\u8981\u5728\u76EE\u5F55\u4E2D\u663E\u793A\u7684\u6807\u9898\u5C42\u7EA7\uFF0C\u9ED8\u8BA4 H2 + H3",
    // 设置 - 快捷键
    sec_hotkey: "\u5FEB\u6377\u952E\u8BBE\u7F6E",
    hotkey_desc: "\u5728 Obsidian \u539F\u751F\u300C\u5FEB\u6377\u952E\u300D\u8BBE\u7F6E\u9875\u4E2D\u914D\u7F6E\u3002\u70B9\u51FB\u4E0B\u65B9\u6309\u94AE\u81EA\u52A8\u6253\u5F00\u8BE5\u9875\u9762\u5E76\u5B9A\u4F4D\u5230\u5BF9\u5E94\u547D\u4EE4\uFF0C\u51B2\u7A81\u7531\u7CFB\u7EDF\u539F\u751F\u63D0\u793A\u3002",
    // 设置 - 目录样式
    sec_style: "\u76EE\u5F55\u6837\u5F0F",
    setting_link_color: "\u8D85\u94FE\u63A5\u6807\u9898\u989C\u8272",
    setting_link_color_desc: "\u542B [[]] \u94FE\u63A5\u7684\u6807\u9898\u989C\u8272\uFF08\u5982 #7c3aed\uFF09\uFF0C\u7559\u7A7A\u4F7F\u7528 Obsidian \u9ED8\u8BA4",
    setting_static_color: "\u65E0\u94FE\u63A5\u6807\u9898\u989C\u8272",
    setting_static_color_desc: "\u4E0D\u542B\u94FE\u63A5\u7684\u6807\u9898\u989C\u8272\uFF08\u5982 #333333\uFF09\uFF0C\u7559\u7A7A\u4F7F\u7528\u6B63\u6587\u8272",
    setting_font_size: "\u5B57\u4F53\u5927\u5C0F",
    setting_font_size_desc: "\u76EE\u5F55\u5B57\u4F53\u5927\u5C0F(px)\uFF0C\u7559\u7A7A\u4F7F\u7528\u9ED8\u8BA4",
    setting_line_height: "\u884C\u95F4\u8DDD",
    setting_line_height_desc: "\u76EE\u5F55\u884C\u95F4\u8DDD\uFF0C\u9ED8\u8BA4 1.4",
    setting_indent_size: "\u5C42\u7EA7\u7F29\u8FDB",
    setting_indent_size_desc: "\u6BCF\u7EA7\u6807\u9898\u7684\u7F29\u8FDB\u8DDD\u79BB(px)\uFF0C\u9ED8\u8BA4 20",
    // 设置 - 快捷键定位
    hotkey_native_desc: "\u901A\u8FC7\u7CFB\u7EDF\u5FEB\u6377\u952E\u8BBE\u7F6E\u9875\u914D\u7F6E",
    btn_locate_hotkey: "\u6253\u5F00\u5E76\u5B9A\u4F4D",
    notice_hotkeys_located: "\u5DF2\u6253\u5F00\u5FEB\u6377\u952E\u8BBE\u7F6E\u5E76\u5B9A\u4F4D\u5230\u300C{name}\u300D",
    notice_hotkeys_open_failed: "\u65E0\u6CD5\u81EA\u52A8\u6253\u5F00\uFF0C\u8BF7\u624B\u52A8\u8FDB\u5165\uFF1A\u8BBE\u7F6E \u2192 \u5FEB\u6377\u952E",
    // 设置 - 重置
    setting_reset: "\u6062\u590D\u9ED8\u8BA4\u8BBE\u7F6E",
    setting_reset_desc: "\u5C06\u6240\u6709\u8BBE\u7F6E\u6062\u590D\u4E3A\u9ED8\u8BA4\u503C\uFF08\u4FDD\u7559\u8BED\u8A00\u9009\u62E9\uFF09",
    btn_reset: "\u91CD\u7F6E",
    notice_reset: "\u8BBE\u7F6E\u5DF2\u6062\u590D\u4E3A\u9ED8\u8BA4\u503C",
    // 设置 - GitHub 使用文档（统一入口）
    setting_docs: "\u4F7F\u7528\u6587\u6863",
    setting_docs_desc: "\u5728 GitHub \u67E5\u770B\u5B8C\u6574\u4F7F\u7528\u8BF4\u660E\uFF08\u64CD\u4F5C\u624B\u518C\uFF09\u4E0E\u66F4\u65B0\u65E5\u5FD7",
    btn_github: "GitHub"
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
    lang_zh: "\u4E2D\u6587",
    lang_en: "English",
    // Settings - heading levels
    setting_heading_levels: "Displayed heading levels",
    setting_heading_levels_desc: "Check heading levels to display in the catalog, default H2 + H3",
    // Settings - hotkey
    sec_hotkey: "Hotkey Settings",
    hotkey_desc: "Configured in Obsidian's native Hotkeys settings. Click the button below to open that page and locate the command automatically; conflicts are flagged natively.",
    // Settings - style
    sec_style: "Catalog Style",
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
    notice_hotkeys_open_failed: "Cannot open automatically. Please go to: Settings \u2192 Hotkeys manually.",
    // Settings - reset
    setting_reset: "Reset to defaults",
    setting_reset_desc: "Restore all settings to default values (preserves language selection)",
    btn_reset: "Reset",
    notice_reset: "Settings reset to defaults",
    // Settings - GitHub docs (unified entry)
    setting_docs: "Documentation",
    setting_docs_desc: "View the full usage guide (manual) and changelog on GitHub",
    btn_github: "GitHub"
  }
};
var DEFAULT_SETTINGS = {
  language: "zh",
  headingLevels: { 1: false, 2: true, 3: true, 4: false, 5: false, 6: false },
  style: {
    linkColor: "",
    staticColor: "",
    fontSize: "",
    lineHeight: "1.4",
    indentSize: "20"
  }
};
function openHotkeysSettings(app, searchQuery, plugin) {
  const setting = app.setting;
  let opened = false;
  let hotkeyTab = null;
  try {
    if (setting && typeof setting.openTabById === "function") {
      hotkeyTab = setting.openTabById("hotkeys") || null;
      opened = true;
    }
  } catch (e) {
  }
  if (!opened) {
    try {
      app.openSettings();
      opened = true;
    } catch (e) {
    }
  }
  if (!opened) {
    try {
      app.commands.executeCommandById("app:open-settings");
      opened = true;
    } catch (e) {
    }
  }
  if (opened) {
    let cancelled = false;
    if (plugin && typeof plugin.register === "function") {
      plugin.register(() => {
        cancelled = true;
      });
    }
    let lastInput = null;
    let stableRounds = 0;
    let attempts = 25;
    const locate = () => {
      if (cancelled) return;
      try {
        const s = app.setting;
        if (!hotkeyTab && s && typeof s.openTabById === "function") {
          hotkeyTab = s.openTabById("hotkeys") || null;
        }
        const tab = hotkeyTab || s && s.activeTab;
        if (tab && typeof tab.setQuery === "function") {
          tab.setQuery(searchQuery || "");
          return;
        }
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
      } catch (e) {
      }
      if (--attempts > 0) {
        setTimeout(locate, 120);
      }
    };
    setTimeout(locate, 250);
  }
  return opened;
}
function parseFileName(source) {
  const trimmed = source.trim().split("\n")[0].trim();
  const linkMatch = trimmed.match(/^\[\[(.+?)(?:\|(.+?))?\]\]$/);
  if (linkMatch) return linkMatch[1];
  return trimmed === "[[]]" ? "" : trimmed;
}
function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function escapeHtmlText(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function cssLength(value, fallback) {
  const v = (value || "").trim();
  if (!v) return fallback;
  if (/^\d+(?:\.\d+)?$/.test(v)) return v + "px";
  if (/^\d+(?:\.\d+)?(?:px|em|rem|%|pt|vh|vw)$/.test(v)) return v;
  return fallback;
}
function cssNumber(value, fallback) {
  const v = (value || "").trim();
  return /^\d+(?:\.\d+)?$/.test(v) ? v : fallback;
}
function cssColor(value) {
  const v = (value || "").trim();
  if (!v) return "";
  try {
    const css = globalThis.CSS;
    return css && typeof css.supports === "function" && css.supports("color", v) ? v : "";
  } catch (e) {
    return "";
  }
}
var FileCatalogPlugin = class extends Plugin {
  constructor() {
    super(...arguments);
    /** 已注册的插入命令对象（切换语言时只改名，不重复 addCommand） */
    this._insertCommand = null;
  }
  // i18n helper
  t(key, params) {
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
  getCommandDisplayName(commandId) {
    const map = {
      "insert": "cmd_insert_file_catalog"
    };
    return this.t(map[commandId] || commandId);
  }
  async onload() {
    await this.loadSettings();
    this._catalogs = /* @__PURE__ */ new Map();
    this._refreshTimer = null;
    this.registerMarkdownCodeBlockProcessor("filecatalog", (source, el, ctx) => {
      const rec = this.getOrCreateRecord(el, ctx && ctx.sourcePath, ctx);
      rec.fileName = parseFileName(source);
      rec.sourcePath = ctx && ctx.sourcePath || "";
      return this.renderCatalogBlock(el);
    });
    this.registerEvent(
      this.app.metadataCache.on("changed", (file) => {
        for (const [el, rec] of this._catalogs) {
          if (!el.isConnected) {
            this._catalogs.delete(el);
            continue;
          }
          const target = this.app.metadataCache.getFirstLinkpathDest(rec.fileName, rec.sourcePath);
          if (target && target.path === file.path) {
            this.scheduleCatalogRefresh();
            return;
          }
        }
      })
    );
    this.registerCommands();
    await this.migrateLegacyHotkeys();
    this.settingTab = new FileCatalogSettingTab(this.app, this);
    this.addSettingTab(this.settingTab);
  }
  // ================================================================
  //  命令注册（提取为独立方法，切换语言时可重新注册）
  // ================================================================
  registerCommands() {
    const commandName = this.t("cmd_insert_file_catalog");
    if (this._insertCommand) {
      this._insertCommand.name = `${this.manifest.name}: ${commandName}`;
      return;
    }
    this._insertCommand = this.addCommand({
      id: "insert",
      name: commandName,
      editorCallback: (editor, ctx) => {
        const selection = editor.getSelection();
        if (selection) {
          const fileName = parseFileName(selection);
          if (fileName) {
            const markdown = this.generateCatalog(fileName, ctx && ctx.file ? ctx.file.path : "");
            const from = editor.getCursor("from");
            let block2 = markdown + "\n";
            if (from.ch > 0) block2 = "\n" + block2;
            editor.replaceSelection(block2);
            new Notice(this.t("notice_catalog_generated", { fileName }), 3e3);
            return;
          }
        }
        const cursor = editor.getCursor();
        const line = editor.getLine(cursor.line);
        const beforeCursor = line.substring(0, cursor.ch);
        const afterCursor = line.substring(cursor.ch);
        let block = "```filecatalog\n[[]]\n```";
        if (beforeCursor.trim() !== "") block = "\n" + block;
        if (afterCursor.trim() !== "") block = block + "\n";
        editor.replaceSelection(block);
        const placeholderLine = cursor.line + (beforeCursor.trim() !== "" ? 2 : 1);
        editor.setCursor({ line: placeholderLine, ch: 2 });
      }
    });
  }
  // 快捷键由 Obsidian 原生 hotkeys.json 持久化，插件停用/重载时不得清除；
  // 命令/代码块处理器经 register 系注册，Obsidian 自动清理
  onunload() {
    if (this.settingTab) this.settingTab.flushStyleSave();
    if (this._refreshTimer) {
      clearTimeout(this._refreshTimer);
      this._refreshTimer = null;
    }
    this._catalogs.clear();
  }
  // 取得（或创建）某个代码块元素的登记记录。
  // 首次创建时用 ctx.addChild 把 MarkdownRenderChild 交给 Obsidian，
  // 块销毁时 child 自动卸载并反注册，_catalogs 不会长期持有脱离 DOM 的元素。
  getOrCreateRecord(el, sourcePath, ctx) {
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
  renderCatalogBlock(el) {
    const rec = this._catalogs.get(el);
    if (!rec) return Promise.resolve();
    rec.queue = rec.queue.then(() => this.renderCatalogBlockNow(el, rec)).catch((e) => {
      console.error("[file-catalog] \u6E32\u67D3\u76EE\u5F55\u5931\u8D25:", e);
    });
    return rec.queue;
  }
  async renderCatalogBlockNow(el, rec) {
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
    const s = this.settings.style || {};
    el.style.setProperty("--fc-line-height", cssNumber(s.lineHeight, "1.4"));
    const fontSize = cssLength(s.fontSize, "");
    const indentSize = cssLength(s.indentSize, "20px");
    if (fontSize) el.style.setProperty("--fc-font-size", fontSize);
    if (indentSize) el.style.setProperty("--fc-indent", indentSize);
    const staticColor = cssColor(s.staticColor);
    if (staticColor) el.style.setProperty("--fc-static-color", staticColor);
    const markdown = this.generateCatalog(rec.fileName, rec.sourcePath);
    await MarkdownRenderer.render(this.app, markdown, el, rec.sourcePath, rec.child);
    const linkColor = cssColor(s.linkColor);
    if (linkColor && el.isConnected) {
      el.querySelectorAll("a.internal-link:not(.catalog-static-link)").forEach((a) => {
        a.style.color = linkColor;
      });
    }
  }
  // 防抖刷新所有已登记目录（目标文件标题/设置变化后 500ms 统一重渲染）
  scheduleCatalogRefresh() {
    if (this._refreshTimer) clearTimeout(this._refreshTimer);
    this._refreshTimer = setTimeout(async () => {
      this._refreshTimer = null;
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
  generateCatalog(fileName, sourcePath = "") {
    const staticColor = cssColor(this.settings.style && this.settings.style.staticColor || "");
    const file = this.app.metadataCache.getFirstLinkpathDest(fileName, sourcePath);
    if (!file) {
      return `> [!ERROR] ${this.t("callout_error_title")}
> ${this.t("msg_file_not_found", { fileName })}`;
    }
    const cache = this.app.metadataCache.getFileCache(file);
    if (!cache || !cache.headings || cache.headings.length === 0) {
      return `> [!INFO] ${this.t("callout_info_title")}
> ${this.t("msg_no_headings", { fileName })}`;
    }
    const levels = this.settings.headingLevels;
    const headings = cache.headings.filter((h) => levels[h.level]);
    if (headings.length === 0) {
      const sep = this.t("sep_levels");
      const enabled = Object.entries(levels).filter(([_, v]) => v).map(([k]) => `H${k}`).join(sep);
      return `> [!INFO] ${this.t("callout_info_title")}
> ${this.t("msg_no_matching_headings", { fileName, enabled: enabled || this.t("label_none") })}`;
    }
    const minLevel = Math.min(...headings.map((h) => h.level));
    const lines = [];
    for (const h of headings) {
      const indent = "    ".repeat(h.level - minLevel);
      const rawHeading = h.heading;
      const hasLink = /\[\[.*?\]\]/.test(rawHeading);
      if (hasLink) {
        lines.push(`${indent}- ${rawHeading}`);
      } else {
        const href = `${fileName}#${rawHeading}`;
        const styleAttr = staticColor ? ` style="color: ${escapeHtml(staticColor)};"` : "";
        const inner = /\]\([^)]*\)/.test(rawHeading) ? escapeHtml(rawHeading) : escapeHtmlText(rawHeading);
        lines.push(`${indent}- <a data-href="${escapeHtml(href)}" href="${escapeHtml(href)}" class="internal-link catalog-static-link"${styleAttr}>${inner}</a>`);
      }
    }
    return lines.join("\n");
  }
  async loadSettings() {
    const data = await this.loadData() || {};
    this.settings = Object.assign({}, DEFAULT_SETTINGS, data);
    this.settings.headingLevels = Object.assign({}, DEFAULT_SETTINGS.headingLevels, data.headingLevels);
    this.settings.style = Object.assign({}, DEFAULT_SETTINGS.style, data.style);
    if (!this.settings.language) {
      this.settings.language = "zh";
    }
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
  // ================================================================
  //  快捷键迁移（均为一次性）
  //  1. 命令 id 变更迁移：insert-file-catalog → insert（≤1.1.3），
  //     原生 hotkeys.json 中旧 id 的快捷键搬到新 id
  //  2. data.json 迁移：旧版把快捷键存 data.json 并在每次 onload 用
  //     setHotkeys 重绑（仅写内存不落盘），改为转写进原生配置后移除旧字段
  // ================================================================
  async migrateLegacyHotkeys() {
    await this.migrateCommandId();
    await this.migrateDataJsonHotkeys();
  }
  async migrateCommandId() {
    try {
      const hm = this.app.hotkeyManager;
      if (typeof hm.getHotkeys !== "function") return;
      const oldFull = `${PLUGIN_ID}:${LEGACY_COMMAND_ID}`;
      const legacy = hm.getHotkeys(oldFull);
      if (!legacy || legacy.length === 0) return;
      const newFull = `${PLUGIN_ID}:${PLUGIN_COMMANDS[0]}`;
      const current = hm.getHotkeys(newFull);
      if (!current || current.length === 0) {
        hm.setHotkeys(newFull, legacy);
      }
      hm.setHotkeys(oldFull, []);
      if (typeof hm.save === "function") {
        try {
          await Promise.resolve(hm.save());
        } catch (e) {
        }
      }
    } catch (e) {
    }
  }
  async migrateDataJsonHotkeys() {
    if (!this.settings.hotkeyConfigs) return;
    const oldConfigs = this.settings.hotkeyConfigs.filter((c) => c && c.hotkey);
    if (oldConfigs.length > 0) {
      const hm = this.app.hotkeyManager;
      let migrated = 0;
      for (const c of oldConfigs) {
        const cmdId = c.commandId === LEGACY_COMMAND_ID ? PLUGIN_COMMANDS[0] : c.commandId;
        const fullId = `${PLUGIN_ID}:${cmdId}`;
        try {
          const existing = typeof hm.getHotkeys === "function" ? hm.getHotkeys(fullId) : null;
          if (existing && existing.length > 0) continue;
          hm.setHotkeys(fullId, [c.hotkey]);
          migrated++;
        } catch (e) {
          console.error(`[file-catalog] \u8FC1\u79FB ${cmdId} \u5FEB\u6377\u952E\u5931\u8D25:`, e);
        }
      }
      if (migrated > 0 && typeof hm.save === "function") {
        try {
          await Promise.resolve(hm.save());
        } catch (e) {
          return;
        }
      }
    }
    delete this.settings.hotkeyConfigs;
    await this.saveSettings();
  }
};
var FileCatalogSettingTab = class extends PluginSettingTab {
  // 样式输入防抖定时器
  constructor(app, plugin) {
    super(app, plugin);
    this._styleTimer = null;
    this.plugin = plugin;
  }
  // 样式输入防抖写盘（400ms）：避免每敲一字符写一次 data.json
  _scheduleStyleSave() {
    if (this._styleTimer) clearTimeout(this._styleTimer);
    this._styleTimer = setTimeout(async () => {
      this._styleTimer = null;
      await this.plugin.saveSettings();
      this.plugin.scheduleCatalogRefresh();
    }, 400);
  }
  // 面板关闭/插件卸载时立即写盘未落盘的输入
  flushStyleSave() {
    if (this._styleTimer) {
      clearTimeout(this._styleTimer);
      this._styleTimer = null;
      this.plugin.saveSettings();
    }
  }
  onHide() {
    this.flushStyleSave();
  }
  // i18n helper
  t(key, params) {
    return this.plugin.t(key, params);
  }
  // 版本号以 manifest.json 为唯一来源，升级时无需改代码
  getVersion() {
    const v = this.plugin.manifest && this.plugin.manifest.version;
    return v ? String(v) : "";
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    const version = this.getVersion();
    const title = version ? `${this.t("setting_title")} v${version}` : this.t("setting_title");
    new Setting(containerEl).setName(title).setHeading();
    containerEl.createDiv({ cls: "fc-desc", text: this.t("setting_header_desc") });
    new Setting(containerEl).setName(this.t("setting_language")).setDesc(this.t("setting_language_desc")).addDropdown(
      (dropdown) => dropdown.addOption("zh", this.t("lang_zh")).addOption("en", this.t("lang_en")).setValue(this.plugin.settings.language).onChange(async (value) => {
        this.plugin.settings.language = value;
        await this.plugin.saveSettings();
        this.plugin.registerCommands();
        this.display();
      })
    );
    containerEl.createEl("hr", { cls: "fc-divider" });
    const levelSetting = new Setting(containerEl).setName(this.t("setting_heading_levels")).setDesc(this.t("setting_heading_levels_desc"));
    const checkboxContainer = levelSetting.controlEl.createEl("div", { cls: "fc-level-group" });
    for (let level = 1; level <= 6; level++) {
      const wrapper = checkboxContainer.createEl("label", { cls: "fc-level-checkbox" });
      const checkbox = wrapper.createEl("input", { type: "checkbox" });
      checkbox.checked = !!this.plugin.settings.headingLevels[level];
      checkbox.addEventListener("change", async () => {
        this.plugin.settings.headingLevels[level] = checkbox.checked;
        await this.plugin.saveSettings();
        this.plugin.scheduleCatalogRefresh();
      });
      wrapper.createEl("span", { text: `H${level}` });
    }
    containerEl.createEl("hr", { cls: "fc-divider" });
    new Setting(containerEl).setName(this.t("sec_hotkey")).setHeading();
    const desc = containerEl.createEl("p", { cls: "fc-desc" });
    desc.textContent = this.t("hotkey_desc");
    for (const commandId of PLUGIN_COMMANDS) {
      this.createHotkeyLocateSetting(commandId);
    }
    containerEl.createEl("hr", { cls: "fc-divider" });
    new Setting(containerEl).setName(this.t("sec_style")).setHeading();
    const style = this.plugin.settings.style || {};
    new Setting(containerEl).setName(this.t("setting_link_color")).setDesc(this.t("setting_link_color_desc")).addText(
      (text) => text.setPlaceholder("#7c3aed").setValue(style.linkColor || "").onChange((value) => {
        this.plugin.settings.style.linkColor = value.trim();
        this._scheduleStyleSave();
      })
    );
    new Setting(containerEl).setName(this.t("setting_static_color")).setDesc(this.t("setting_static_color_desc")).addText(
      (text) => text.setPlaceholder("#333333").setValue(style.staticColor || "").onChange((value) => {
        this.plugin.settings.style.staticColor = value.trim();
        this._scheduleStyleSave();
      })
    );
    new Setting(containerEl).setName(this.t("setting_font_size")).setDesc(this.t("setting_font_size_desc")).addText(
      (text) => text.setPlaceholder("14").setValue(style.fontSize || "").onChange((value) => {
        this.plugin.settings.style.fontSize = value.trim();
        this._scheduleStyleSave();
      })
    );
    new Setting(containerEl).setName(this.t("setting_line_height")).setDesc(this.t("setting_line_height_desc")).addText(
      (text) => text.setPlaceholder("1.4").setValue(style.lineHeight || "1.4").onChange((value) => {
        this.plugin.settings.style.lineHeight = value.trim() || "1.4";
        this._scheduleStyleSave();
      })
    );
    new Setting(containerEl).setName(this.t("setting_indent_size")).setDesc(this.t("setting_indent_size_desc")).addText(
      (text) => text.setPlaceholder("20").setValue(style.indentSize || "20").onChange((value) => {
        this.plugin.settings.style.indentSize = value.trim() || "20";
        this._scheduleStyleSave();
      })
    );
    containerEl.createEl("hr", { cls: "fc-divider" });
    new Setting(containerEl).setName(this.t("setting_docs")).setDesc(this.t("setting_docs_desc")).addButton(
      (btn) => btn.setButtonText(this.t("btn_github")).onClick(() => {
        window.open(REPO_URL, "_blank");
      })
    );
    containerEl.createEl("hr", { cls: "fc-divider" });
    new Setting(containerEl).setName(this.t("setting_reset")).setDesc(this.t("setting_reset_desc")).addButton(
      (btn) => btn.setButtonText(this.t("btn_reset")).setWarning().onClick(async () => {
        const savedLang = this.plugin.settings.language;
        this.plugin.settings = Object.assign({}, DEFAULT_SETTINGS);
        this.plugin.settings.language = savedLang;
        this.plugin.settings.headingLevels = Object.assign({}, DEFAULT_SETTINGS.headingLevels);
        this.plugin.settings.style = Object.assign({}, DEFAULT_SETTINGS.style);
        await this.plugin.saveSettings();
        this.plugin.registerCommands();
        this.display();
        new Notice(this.t("notice_reset"), 2e3);
      })
    );
  }
  // 快捷键设置：不再本地录制，跳转 Obsidian 原生快捷键设置页并自动定位到命令
  createHotkeyLocateSetting(commandId) {
    const fullId = `${PLUGIN_ID}:${commandId}`;
    const registered = this.app.commands.commands[fullId];
    const displayName = registered && registered.name || this.plugin.getCommandDisplayName(commandId);
    new Setting(this.containerEl).setName(displayName).setDesc(this.t("hotkey_native_desc")).addButton(
      (btn) => btn.setButtonText(this.t("btn_locate_hotkey")).onClick(() => {
        const ok = openHotkeysSettings(this.app, displayName, this.plugin);
        if (ok) {
          new Notice(this.t("notice_hotkeys_located", { name: displayName }), 4e3);
        } else {
          new Notice(this.t("notice_hotkeys_open_failed"), 6e3);
        }
      })
    );
  }
};
module.exports = FileCatalogPlugin;
