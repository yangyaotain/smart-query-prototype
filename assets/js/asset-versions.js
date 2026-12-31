// 报告和 AI 看板按版本读取，组件搭建看板只保存当前配置。
(function (global) {
  "use strict";
  const prefix = "smart-query-asset-versions-v1:";
  const seeds = new Map();
  const clone = value => JSON.parse(JSON.stringify(value));
  const now = () => new Date().toLocaleString("zh-CN", { hour12: false });
  const uid = () => Date.now() + "-" + Math.random().toString(36).slice(2, 10);
  const reloaded = performance.getEntriesByType("navigation")[0]?.type === "reload";
  if (reloaded) {
    Object.keys(sessionStorage).filter(key => key.startsWith(prefix)).forEach(key => sessionStorage.removeItem(key));
    ["smart-query-report-handoff", "smart-query-board-handoff", "smart-query-current-board-id",
      "smart-query-deleted-board-nodes"].forEach(key => sessionStorage.removeItem(key));
  }
  if (!sessionStorage.getItem(prefix + "session")) sessionStorage.setItem(prefix + "session", uid());
  const session = sessionStorage.getItem(prefix + "session");

  function componentRecord(item, snapshot, updatedAt, revision) {
    const { id, name, category } = item;
    const meta = "来源：人工组件搭建 · 最近修改：" + updatedAt + " · 实时数据";
    return { id, name, category, key: "board:" + id, kind: "board", revision, updatedAt,
      snapshot: { ...snapshot, boardEngine: "component", title: name, meta } };
  }

  function register(kind, entries) {
    entries.forEach(item => {
      const key = kind + ":" + item.id;
      seeds.set(key, item.snapshot?.boardEngine === "component"
        ? componentRecord(item, item.snapshot, item.updatedAt, "")
        : { ...item, key, kind });
    });
  }

  function read(key) {
    const stored = JSON.parse(sessionStorage.getItem(prefix + key) || "null");
    const base = seeds.get(key);
    if (stored?.deleted || !(stored || base)) return null;
    const item = stored || clone(base);
    if (item.snapshot?.boardEngine === "component") return item;
    // 已打开标签页中的旧组件看板只沿用最后一次保存的配置。
    const previous = stored?.versions?.[0];
    if (previous?.snapshot?.boardEngine === "component") {
      return write(componentRecord(item, previous.snapshot, previous.updatedAt || previous.time, uid()));
    }
    if (stored && base) {
      // 首次操作为另存时，原件只写入对话回执，版本仍全部来自默认数据。
      const oldest = stored.versions.at(-1)?.version ?? Infinity;
      item.versions.push(...clone(base.versions.filter(record => record.version < oldest)));
      item.versions.length = Math.min(item.versions.length, 20);
    }
    return item;
  }

  function list(kind) {
    const keys = new Set(seeds.keys());
    Object.keys(sessionStorage).filter(key => key.startsWith(prefix + kind + ":"))
      .forEach(key => keys.add(key.slice(prefix.length)));
    return Array.from(keys).filter(key => key.startsWith(kind + ":")).map(read).filter(Boolean);
  }

  function write(item) {
    const stored = item.versions
      ? { ...item, versions: item.versions.filter(record => record.revision).slice(0, 20) }
      : item;
    sessionStorage.setItem(prefix + item.key, JSON.stringify(stored));
    return read(item.key);
  }

  function current(key, { initial = false } = {}) {
    const item = initial ? (seeds.has(key) && clone(seeds.get(key))) : read(key);
    if (!item) return null;
    if (item.snapshot?.boardEngine === "component") return item;
    const { versions, historyReceipts, ...info } = item;
    const head = versions[0];
    return { ...info, version: head.version, revision: head.revision || "", snapshot: head.snapshot };
  }

  // 只从原件读取最后一次确认结果，避免多次另存后取到旧副本的回执。
  function historyReceipt(key, sourceKey) {
    return read(sourceKey)?.historyReceipts?.[key];
  }

  function equal(kind, a, b) {
    if (kind === "board") {
      return a.querySnapshot?.contentHtml === b.querySnapshot?.contentHtml &&
        JSON.stringify(a.querySnapshot?.chartOptions) === JSON.stringify(b.querySnapshot?.chartOptions);
    }
    if (a.workbook) return JSON.stringify(a.workbook) === JSON.stringify(b.workbook);
    if (a.pptData) return JSON.stringify(a.pptData) === JSON.stringify(b.pptData);
    if (a.pdfData) return JSON.stringify(a.pdfData) === JSON.stringify(b.pdfData);
    return a.body === b.body;
  }

  function audited(item, action) {
    const version = item.versions?.[0]?.version;
    global.AuditTrail?.log(item.kind === "report" ? "我的报告" : "我的看板", action,
      action + "「" + item.name + "」" + (version ? " V" + version : ""));
    return item;
  }

  function requireAction(kind, action) {
    if (!RolePermissionStore.can("biz." + kind + "." + action)) throw new Error("当前角色没有该操作权限");
  }

  function save(base, snapshot, options) {
    const { method, source, summary, restore } = options;
    const original = read(base.key);
    const copy = method === "new";
    if (original) {
      if (restore) requireAction(original.kind, "restore");
      else if (!copy || location.pathname.endsWith("/smart-query.html")) {
        requireAction(original.kind, location.pathname.endsWith("/smart-query.html") ? "ai" : "edit");
      }
      if (copy) requireAction(original.kind, original.kind === "board" ? "create" : "copy");
    }
    if (original?.snapshot?.boardEngine === "component") throw new Error("请在编辑看板页面保存组件配置");
    const head = original?.versions?.[0];
    if (!head || session !== sessionStorage.getItem(prefix + "session") ||
        head.version !== base.version || (head.revision || "") !== (base.revision || "")) {
      throw new Error("内容已更新或已移除，请重新打开后再编辑");
    }
    if (!copy && !restore && !options.historyKey && equal(original.kind, head.snapshot, snapshot)) {
      throw new Error("内容未变化，无需重复保存");
    }
    const item = copy ? { ...original } : original;
    const name = options.name?.trim() || item.name;
    if (copy) {
      item.id = (item.kind === "report" ? "r-copy-" : "b-copy-") + uid();
      item.key = item.kind + ":" + item.id;
      item.category = options.category || item.category;
      item.categoryId = options.categoryId || item.categoryId;
      item.versions = [];
      delete item.historyReceipts;
    }
    item.name = name;
    const time = now();
    const version = copy ? 1 : head.version + (method === "version" ? 1 : 0);
    const content = clone(snapshot);
    if (item.kind === "board") {
      content.title = name;
      content.meta = "来源：" + source + " · 当前版本 V" + version + " · 最近修改：" + time;
    } else if (copy) {
      if (content.workbook) Object.assign(content.workbook, { title: name, fileName: name + ".xlsx" });
      if (content.pdfData) content.pdfData.fileName = name + ".pdf";
    }
    const record = { version, revision: uid(), snapshot: content, source, summary, updatedAt: time,
      time: method === "current" ? head.time : time,
      note: method === "current" ? head.note : options.note };
    if (method === "current") item.versions[0] = record;
    else item.versions.unshift(record);
    if (options.historyKey) {
      const sourceHead = original.versions[0];
      original.historyReceipts ||= {};
      original.historyReceipts[options.historyKey] = {
        key: item.key, name, version, method,
        sourceVersion: sourceHead.version, sourceRevision: sourceHead.revision || ""
      };
      if (copy) {
        const saved = write(item);
        try {
          write(original);
        } catch (error) {
          sessionStorage.removeItem(prefix + item.key);
          throw error;
        }
        return audited(saved, "另存");
      }
    }
    return audited(write(item), copy ? "另存" : restore ? "版本恢复" : method === "version" ? "保存新版本" : "保存");
  }

  function createReport(name, category, fileType, snapshot) {
    requireAction("report", "create");
    const id = "r-query-" + uid();
    const time = now();
    return audited(write({ key: "report:" + id, id, name, category: category.name, categoryId: category.id,
      kind: "report", fileType, generatedAt: snapshot.generatedAt, type: snapshot.type, expanded: true,
      versions: [{ version: 1, revision: uid(), time, source: "智能问数", summary: "保存问数生成文件", snapshot }] }), "新增");
  }

  function createBoard(id, name, category, snapshot, source, summary) {
    requireAction("board", "create");
    const time = now();
    if (snapshot.boardEngine === "component") {
      return audited(write(componentRecord({ id, name, category }, snapshot, time, uid())), "新增");
    }
    return audited(write({ key: "board:" + id, id, name, category, kind: "board",
      versions: [{ version: 1, revision: uid(), time, source, summary, snapshot }] }), "新增");
  }

  function saveComponent(base, name, componentItems, renameOnly = false) {
    requireAction("board", renameOnly ? "rename" : "edit");
    const item = read(base.key);
    if (item?.snapshot?.boardEngine !== "component" || item.revision !== base.revision ||
        session !== sessionStorage.getItem(prefix + "session")) {
      throw new Error("看板已更新或已移除，请返回我的看板重新打开");
    }
    if (!name.trim()) throw new Error("请填写看板名称");
    if (name.trim() !== item.name) requireAction("board", "rename");
    item.name = name.trim();
    return audited(write(componentRecord(item, { ...item.snapshot, componentItems }, now(), uid())), "保存");
  }

  function restore(key, head, selected) {
    const base = { key, version: head.version, revision: head.revision };
    return save(base, selected.snapshot, { method: "version", restore: true, source: "版本恢复",
      summary: "恢复 V" + selected.version + " 的内容，并保留恢复前的版本。" });
  }

  function rename(key, name) {
    requireAction(key.split(":")[0], "rename");
    const item = read(key);
    if (!item) return;
    if (item.snapshot?.boardEngine === "component") {
      return saveComponent(item, name, item.snapshot.componentItems, true);
    }
    item.name = name;
    const head = item.versions[0];
    head.revision = uid();
    if (item.kind === "board") head.snapshot.title = name;
    audited(write(item), "重命名");
  }

  function remove(key) {
    requireAction(key.split(":")[0], "delete");
    const item = read(key);
    sessionStorage.setItem(prefix + key, JSON.stringify({ deleted: true }));
    if (item) audited(item, "删除");
  }

  global.AssetVersions = { register, read, current, list, historyReceipt, save, createReport, createBoard, saveComponent, restore, rename, remove };
})(window);
