function showToast(text) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast hidden";
    document.body.appendChild(toast);
  }
  toast.textContent = text;
  toast.classList.remove("hidden");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.add("hidden"), 1800);
}

function goTo(path) {
  window.location.href = path;
}

// 角色授权在当前标签页内跨页共享，实际刷新恢复默认配置。
(function (global) {
  const KEY = "smart-query-role-permissions-runtime-v1";
  const auditKey = "smart-query-audit-runtime-v1";
  const exportKey = "smart-query-export-approval-v1";
  const statusKey = exportKey + ":account-status";
  const reviewerKey = exportKey + ":reviewer";
  const loginRoleKey = "smart-query-login-role";
  const accountKey = KEY + ":login";
  const bindingKey = KEY + ":bindings";
  const usersKey = KEY + ":users";
  const { defaults, names: roleNames, routes } = SQPermissions;
  let memory = null;
  try {
    if (global.performance?.getEntriesByType("navigation")[0]?.type === "reload") {
      global.sessionStorage.removeItem(KEY);
      global.sessionStorage.removeItem(bindingKey);
      global.sessionStorage.removeItem(usersKey);
      global.sessionStorage.removeItem(exportKey);
      global.sessionStorage.removeItem(statusKey);
      global.sessionStorage.removeItem(auditKey);
      global.sessionStorage.removeItem(auditKey + ":start");
    }
  } catch (_) {}

  function read() {
    try {
      const raw = global.sessionStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return memory || []; }
  }

  function write(roles) {
    const serialized = JSON.stringify(roles, (_, value) => value instanceof Set ? [...value] : value);
    try { global.sessionStorage.setItem(KEY, serialized); }
    catch (_) { return false; }
    memory = JSON.parse(serialized);
    return true;
  }

  function roleList() {
    return read() ?? Object.entries(roleNames).map(([id, name]) => ({ id, name, functions: defaults[id] }));
  }

  function user(id, account, name, deptId, dept, status, role, phone, email, remark) {
    return { id, account, name, deptId, dept, status, roleIds: [role].flat(), phone, email, remark };
  }
  const defaultUsers = [
    user("u009", "linxiran", "林希然", "dept.ops.hotline", "热线服务中心", "normal", "r4", "13682405973", "linxiran@company.com", "负责敏感数据导出审批"),
    user("u001", "zhangsan", "张三", "dept.sales.east", "华东销售部", "normal", "r3", "13800000001", "zhangsan@example.com", "负责系统配置与业务审批"),
    user("u002", "lisi", "李四", "dept.data.ops", "数据运营部", "normal", ["r2", "r1"], "13800000002", "lisi@example.com", "负责问数运营和反馈处理"),
    user("u003", "wangwu", "王五", "dept.it.system", "系统管理部", "normal", ["r3", "r2"], "13800000003", "wangwu@example.com", "负责系统权限和基础配置"),
    user("u004", "zhaoliu", "赵六", "dept.sales.south", "华南销售部", "disabled", "r1", "13800000004", "zhaoliu@example.com", "账号临时停用"),
    user("u005", "sunqi", "孙七", "dept.ops.feedback", "反馈运营部", "normal", "r2", "13800000005", "sunqi@example.com", "负责反馈分派和处理跟踪"),
    user("u006", "zhouba", "周八", "dept.ops.metric", "指标运营部", "disabled", "r2", "13800000006", "zhouba@example.com", "负责指标沉淀审核"),
    user("u007", "wujiumei", "吴九妹", "dept.data.model", "模型管理部", "normal", "r2", "13800000007", "wujiu@example.com", "负责数据模型维护"),
    user("u008", "chenyi", "陈一", "dept.sales.north", "华北销售部", "normal", "r1", "13800000008", "chenyi@example.com", "负责华北销售专题分析")
  ];

  function accounts() {
    const records = sessionStorage.getItem(usersKey);
    return records ? JSON.parse(records) : defaultUsers.map(item => ({ ...item }));
  }

  function idsFor(account) {
    return assignedIds(account, defaultUsers.find(item => item.account === account)?.roleIds || []);
  }

  function roleCount(id) {
    return accounts().filter(item => idsFor(item.account).includes(id)).length;
  }

  function bindings() {
    return JSON.parse(sessionStorage.getItem(bindingKey) || "{}");
  }

  function assignedIds(account, fallback) {
    const saved = bindings();
    return Object.hasOwn(saved, account) ? saved[account] : fallback;
  }

  function bind(account, ids) {
    sessionStorage.setItem(bindingKey, JSON.stringify({ ...bindings(), [account]: ids }));
  }

  function rawProfile() {
    const reviewer = sessionStorage.getItem(reviewerKey);
    if (reviewer) return JSON.parse(reviewer);
    const current = sessionStorage.getItem(accountKey);
    if (current) {
      const item = accounts().find(user => user.account === current);
      if (!item) return { account: current, name: current };
      return { account: current, name: item.name, avatar: item.name.slice(0,1), dept: item.dept, email: item.email, phone: item.phone, signature: "",
        ...JSON.parse(sessionStorage.getItem(accountKey + ":profile:" + current) || "{}") };
    }
    const profile = JSON.parse(localStorage.getItem("smart-query-user-profile") || "{}");
    return { ...profile, account: "zhangsan" };
  }

  function currentRoles() {
    const profile = rawProfile();
    const account = accounts().find(item => item.account === profile.account);
    if (!account || !accountEnabled(account.account, account.status === "normal")) return [];
    const selected = idsFor(profile.account);
    return roleList().filter(role => selected.includes(role.id));
  }

  function profileRole() {
    return currentRoles().map(role => role.name).join("、") || "未分配角色";
  }

  function activeProfile() {
    return { ...rawProfile(), role: profileRole() };
  }

  function grants() {
    return new Set(currentRoles().flatMap(role => role.functions));
  }

  function can(id) {
    const allowed = grants();
    return Array.isArray(id) ? id.some(key => allowed.has(key)) : allowed.has(id);
  }

  function check(id) {
    if (can(id)) return true;
    showToast("当前角色没有该操作权限");
    return false;
  }

  function accessiblePage(page) {
    return !Object.hasOwn(routes, page) || can(routes[page]);
  }

  function firstPage(admin) {
    const allowed = grants();
    return Object.keys(routes).find(page => {
      const key = [routes[page]].flat()[0];
      return key.startsWith(admin ? "admin." : "biz.") && [routes[page]].flat().some(id => allowed.has(id));
    });
  }

  function accountEnabled(account, fallback = true) {
    try {
      const statuses = JSON.parse(global.sessionStorage.getItem(statusKey) || "{}");
      return Object.hasOwn(statuses,account) ? statuses[account] === "normal" : fallback;
    } catch (_) { return false; }
  }

  function setAccountStatus(account,status) {
    const statuses = JSON.parse(global.sessionStorage.getItem(statusKey) || "{}");
    global.sessionStorage.setItem(statusKey,JSON.stringify({...statuses,[account]:status}));
  }

  function exportPermissions() {
    const allowed = grants();
    const has = id => allowed.has(id);
    const mine = has("biz.exports.mine.view"), review = has("biz.exports.review.view");
    return { mine, review, apply: has("biz.query.applyPlain"),
      withdraw: mine && has("biz.exports.mine.withdraw"), retry: mine && has("biz.exports.mine.retry"),
      download: mine && has("biz.exports.mine.download"), approve: review && has("biz.exports.review.approve") };
  }

  function hotlineAccess() {
    const denied = { query: false, plain: false, excel: false, feedback: false, fields: [], reason: "无法核实当前角色的政务热线授权，请联系管理员核对角色配置。" };
    try {
      const matched = currentRoles();
      const roles = read();
      const fields = ["id", "name", "phone", "subject", "category"];
      if (roles === null) return can("biz.query.new")
        ? { query: true, plain: false, excel: can("biz.query.exportExcel"), feedback: can("biz.query.feedback"), fields } : denied;
      if (!matched.length) return denied;
      const enabled = matched.filter(role => role.functions.includes("biz.query.new"));
      if (!enabled.length) return { ...denied, reason: "当前角色没有新建问数权限，请联系管理员核对功能授权。" };
      const assigned = enabled.filter(role => !role.dataPermissions.theme || role.topics.includes("topic.hotline"));
      if (!assigned.length) return { ...denied, reason: "当前角色未获政务热线主题的查询授权，请联系管理员核对主题权限。" };
      const visible = (role, key) => !role.dataPermissions.model || role.models.includes("s_hotline.ticket." + key);
      const accessible = assigned.filter(role => visible(role, "id"));
      if (!accessible.length) return { ...denied, reason: "当前角色无权查询热线工单编号，请联系管理员核对热线工单的字段权限。" };
      const allowedFields = fields.filter(key => accessible.some(role => visible(role, key)));
      const sensitive = allowedFields.filter(key => key === "name" || key === "phone");
      return {
        query: accessible.length > 0,
        plain: sensitive.length > 0 && sensitive.every(key => accessible.some(role => role.allowPlain === true && visible(role, key))),
        exempt: sensitive.length > 0 && sensitive.every(key => accessible.some(role => role.allowPlain === true
          && role.allowPlainExport === true && role.functions.includes("biz.query.exportExcel") && visible(role, key))),
        excel: accessible.some(role => role.functions.includes("biz.query.exportExcel")),
        feedback: accessible.some(role => role.functions.includes("biz.query.feedback")),
        fields: allowedFields
      };
    } catch (_) { return denied; }
  }

  function canGiveFeedback() {
    return can("biz.query.feedback");
  }

  function canMaintainInChat(kind, action) {
    const prefix = "biz.query." + kind + ".";
    if (!SQPermissions.branches.get("biz.query." + kind)?.includes(prefix + action)) return false;
    const allowed = grants();
    return allowed.has("biz.query.new") && allowed.has(prefix + "view") && allowed.has(prefix + action);
  }

  function canMaintainIndicator(action) {
    return canMaintainInChat("indicator", action === "help" || action === "list" ? "view" : action);
  }

  function canMaintainTask(action) {
    return canMaintainInChat("task", action);
  }

  function canAudit(tab, action = "search") {
    const allowed = grants();
    const has = key => allowed.has("admin.audit." + tab + "." + key);
    return has("search") && has(action) && (action !== "exportFull" || (has("export") && has("full")));
  }
  global.RolePermissionStore = { read, write, grants, can, check, accessiblePage, firstPage, roleList, idsFor, bind, usersKey, accounts, roleCount, accountKey, hotlineAccess, canGiveFeedback, canMaintainIndicator, canMaintainTask, canAudit, profileRole, auditKey,
    exportKey, reviewerKey, loginRoleKey, activeProfile, exportPermissions, accountEnabled, setAccountStatus };
})(window);

// 仅记录业务事件及审计元数据，不收集接口报文、连接配置或查询结果。
window.AuditTrail = (() => {
  const key = RolePermissionStore.auditKey;
  let memory = [];
  function read() {
    try {
      const entries = JSON.parse(sessionStorage.getItem(key) || "[]");
      return Array.isArray(entries) ? entries : [];
    }
    catch (_) { return memory; }
  }
  function clean(value) {
    return String(value ?? "").replace(/(?:密码|口令|令牌|密钥|password|token|secret|authorization|api[_-]?key)\s*[:：=]?\s*.*/gis, "[凭据已隐藏]")
      .replace(/1[3-9]\d{9}/g, s => s.slice(0, 3) + "****" + s.slice(-4))
      .replace(/\b\d{17}[\dxX]\b/g, "[证件号已隐藏]").replace(/[\w.+-]+@[\w.-]+/g, "[邮箱已隐藏]").slice(0, 500);
  }
  function actor() {
    let profile = {};
    try { profile = RolePermissionStore.activeProfile(); } catch (_) {}
    return [profile.name || "张三", profile.account || "zhangsan", profile.dept || "销售运营部",
      profile.role || RolePermissionStore.profileRole(), "10.20.8.16"].map(clean);
  }
  function log(module, type, text, extra = {}) {
    const time = Date.now();
    const req = "REQ" + time.toString(36).toUpperCase() + Math.random().toString(36).slice(2, 7).toUpperCase();
    const entry = { time, req, actor: actor(), module, type, text: clean(text), ...extra };
    if (entry.changes) entry.changes = entry.changes.map(row => row.map(clean));
    if (entry.criteria) entry.criteria = clean(entry.criteria);
    memory = [entry, ...read()];
    try { sessionStorage.setItem(key, JSON.stringify(memory)); }
    catch (_) { showToast("当前标签页存储空间不足，日志未能跨页保存"); }
    return req;
  }
  function start() {
    const now = Date.now();
    try {
      const previous = Number(sessionStorage.getItem(key + ":start"));
      if (previous > 0) return previous;
      sessionStorage.setItem(key + ":start", String(now));
    } catch (_) {}
    return now;
  }
  return { read, log, clean, start, actor };
})();

// 业务主页面共用导航，编辑工作区保留原有返回操作。
(function setupNavigation() {
  const toolbar = document.querySelector(".admin-topbar .toolbar");
  if (toolbar) {
    const link = document.createElement("a");
    link.href = "../business/requirements.html";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "secondary-btn icon-btn";
    link.dataset.sqIcon = "document";
    link.textContent = "需求说明";
    link.style.textDecoration = "none";
    toolbar.prepend(link);
  }
  const bar = document.querySelector("[data-business-nav]");
  if (!bar) return;
  const active = bar.dataset.businessNav;
  const pages = { "smart-query": "智能问数", dashboard: "我的仪表盘", board: "我的看板", report: "我的报告", "scheduled-tasks": "定时任务" };
  bar.innerHTML = `<div class="top-left"><div class="logo">数</div><div class="product-name">智能问数</div></div>
    <nav class="top-menu">${Object.entries(pages).map(([key,name]) =>
      `<button class="menu-item${key === active ? ' active' : ''}" ${key === active ? 'aria-current="page"' : 'data-page="'+key+'"'}>${name}</button>`).join("")}</nav>
    <div class="top-actions">
      <button class="requirements-link icon-btn" data-sq-icon="download" data-page="export-management" ${active === "export-management" ? 'aria-current="page"' : ''}>导出管理</button>
      <button data-sq-icon="settings" class="admin-link icon-btn" data-page="../admin/data-source">管理后台</button>
      <button class="user-trigger" type="button"><div class="avatar"></div><strong></strong><span class="dropdown-arrow"></span></button>
    </div>`;
  bar.addEventListener("click", e => {
    const page = e.target.closest("[data-page]")?.dataset.page;
    if (page && page !== active) goTo((page === "../admin/data-source" ? "../admin/" + RolePermissionStore.firstPage(true) : page) + ".html");
  });
  function sync() {
    const p = RolePermissionStore.exportPermissions();
    const link = bar.querySelector('[data-page="export-management"]');
    link.classList.toggle("hidden", !p.mine && !p.review);
    bar.querySelector(".admin-link").classList.toggle("hidden", !RolePermissionStore.firstPage(true));
    link.querySelector("em")?.remove();
    if (p.approve && window.ExportApproval) {
      const count = ExportApproval.list("review").filter(r => r.state === "pending").length;
      if (count) link.insertAdjacentHTML("beforeend", `<em>${count}</em>`);
    }
  }
  sync();
  window.addEventListener("pageshow", sync);
  document.addEventListener("sq-profile-saved", sync);
  document.addEventListener("sq-export-changed", sync);
})();

const keywordHighlight = {
  pattern(keyword) {
    const text = String(keyword ?? '').trim();
    return text ? new RegExp('(' + text.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&') + ')', 'i') : null;
  },

  html(value, keyword) {
    const text = String(value ?? '');
    const pattern = typeof keyword === 'string' ? this.pattern(keyword) : keyword;
    const parts = pattern ? text.split(pattern) : [text];
    return parts.map((part, index) => {
      const escaped = part.replace(/[&<>"']/g, (character) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[character]);
      return index % 2 ? '<mark class="sq-keyword-hit">' + escaped + '</mark>' : escaped;
    }).join('');
  },

  excerptHTML(value, keyword, limit = 64) {
    const text = String(value ?? '');
    const pattern = typeof keyword === 'string' ? this.pattern(keyword) : keyword;
    const match = pattern?.exec(text);
    if (!match || text.length <= limit) return this.html(text, pattern);
    const start = Math.max(0, match.index - Math.floor(limit / 4));
    const end = Math.max(start + limit, match.index + match[0].length);
    return (start ? '…' : '') + this.html(text.slice(start, end), pattern) + (end < text.length ? '…' : '');
  },

  apply(label, keyword) {
    if (!label) return;
    const marks = label.querySelectorAll('mark.sq-keyword-hit');
    marks.forEach((mark) => mark.replaceWith(...mark.childNodes));
    if (marks.length) label.normalize();
    const pattern = typeof keyword === 'string' ? this.pattern(keyword) : keyword;
    if (!pattern) return;

    const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
    const hits = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (pattern.test(node.data)) hits.push(node);
    }
    if (!hits.length) return;
    const template = document.createElement('template');
    hits.forEach((node) => {
      template.innerHTML = this.html(node.data, pattern);
      node.replaceWith(template.content);
    });
  }
};

function filterKeywordTree(tree, keyword, {
  nodeSelector = '.tree-node',
  labelSelector = ':scope > .tree-row > .tree-label',
  toggleSelector = ':scope > .tree-row > .tree-toggle',
  emptyText = '未找到匹配目录'
} = {}) {
  const pattern = keywordHighlight.pattern(keyword);
  const visible = new Set();
  const nodes = tree.querySelectorAll(nodeSelector);
  nodes.forEach((node) => {
    const label = node.querySelector(labelSelector);
    keywordHighlight.apply(label, pattern);
    if (!pattern || !label || !pattern.test(label.textContent)) return;
    visible.add(node);
    for (let parent = node.parentElement.closest(nodeSelector); parent && tree.contains(parent); parent = parent.parentElement.closest(nodeSelector)) {
      visible.add(parent);
      parent.classList.remove('collapsed');
      parent.classList.add('expanded');
      const toggle = parent.querySelector(toggleSelector);
      if (toggle && !toggle.classList.contains('empty')) toggle.textContent = '▾';
    }
  });
  nodes.forEach((node) => { node.style.display = !pattern || visible.has(node) ? '' : 'none'; });
  let empty = tree.querySelector(':scope > .sq-tree-search-empty');
  if (pattern && !visible.size) {
    if (!empty) {
      empty = document.createElement('div');
      empty.className = 'sq-tree-search-empty';
      empty.setAttribute('role', 'status');
      tree.appendChild(empty);
    }
    empty.textContent = emptyText;
  } else if (empty) {
    empty.remove();
  }
}

/* ============================================================
 * 全局主题样式切换（静态原型）
 * - 系统配置页保存 smart-query-theme 后，所有引入 common.js 的页面自动应用
 * - 主题变量定义在 assets/css/theme.css
 * ============================================================ */
(function setupGlobalTheme() {
  const THEME_KEY = "smart-query-theme";
  const THEMES = {
    blue: {
      name: "蓝色科技风格",
      primary: "#1677ff",
      accent: "#55c7ff",
      soft: "#eaf3ff",
      bg: "#f3f8ff"
    },
    green: {
      name: "绿色清新风格",
      primary: "#20a565",
      accent: "#2eb872",
      soft: "#e8f5e9",
      bg: "#f0fdf6"
    }
  };

  function normalizeTheme(theme) {
    return Object.prototype.hasOwnProperty.call(THEMES, theme) ? theme : "blue";
  }

  function readTheme() {
    try {
      return normalizeTheme(localStorage.getItem(THEME_KEY) || "blue");
    } catch (e) {
      return "blue";
    }
  }

  function applyTheme(theme) {
    const nextTheme = normalizeTheme(theme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    if (document.body) {
      document.body.setAttribute("data-theme", nextTheme);
    }
    return nextTheme;
  }

  function saveTheme(theme) {
    const nextTheme = applyTheme(theme);
    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch (e) {}
    return nextTheme;
  }

  function hexToRgbCsv(hex) {
    const value = String(hex || "").trim().replace(/^#/, "");
    if (!/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value)) return "22, 119, 255";
    const full = value.length === 3
      ? value.split("").map((c) => c + c).join("")
      : value;
    const intValue = parseInt(full, 16);
    return [
      (intValue >> 16) & 255,
      (intValue >> 8) & 255,
      intValue & 255
    ].join(", ");
  }

  function readCssVar(styles, name, fallback) {
    if (!styles || typeof styles.getPropertyValue !== "function") return fallback;
    return styles.getPropertyValue(name).trim() || fallback;
  }

  function getThemeColors() {
    const activeTheme = normalizeTheme(document.documentElement.getAttribute("data-theme") || readTheme());
    const fallback = THEMES[activeTheme] || THEMES.blue;
    const styles = typeof window.getComputedStyle === "function"
      ? window.getComputedStyle(document.documentElement)
      : null;
    const primary = readCssVar(styles, "--primary", fallback.primary);
    const primaryRgb = readCssVar(styles, "--primary-rgb", hexToRgbCsv(primary));
    const colors = {
      theme: activeTheme,
      primary,
      primaryDark: readCssVar(styles, "--primary-dark", primary),
      primarySoft: readCssVar(styles, "--primary-soft", fallback.soft),
      primaryBg: readCssVar(styles, "--primary-bg", fallback.bg),
      primaryRgb,
      primaryAccent: readCssVar(styles, "--primary-accent", fallback.accent),
      primaryAccentStrong: readCssVar(styles, "--primary-accent-strong", fallback.accent),
      primaryBorder: readCssVar(styles, "--primary-border", fallback.soft),
      primaryBorderSoft: readCssVar(styles, "--primary-border-soft", fallback.soft),
      primaryHoverBg: readCssVar(styles, "--primary-hover-bg", fallback.bg),
      primaryPanelBg: readCssVar(styles, "--primary-panel-bg", fallback.bg),
      focusBorder: readCssVar(styles, "--focus-border", fallback.accent),
      focusRing: readCssVar(styles, "--focus-ring", "rgba(" + primaryRgb + ", 0.12)"),
      heading: readCssVar(styles, "--heading", "#102a48"),
      headingStrong: readCssVar(styles, "--heading-strong", "#0f2f57"),
      border: readCssVar(styles, "--border", "#e5e7eb"),
      line: readCssVar(styles, "--line", "#eef2f7")
    };
    colors.primaryRgba = function (alpha) {
      return "rgba(" + colors.primaryRgb + ", " + alpha + ")";
    };
    colors.rgba = colors.primaryRgba;
    colors.chartPalette = [
      colors.primary,
      colors.primaryAccent,
      colors.focusBorder,
      colors.primaryBorder,
      colors.primaryBorderSoft,
      "#fbbf24",
      "#f59e0b"
    ];
    colors.heatmapPalette = [colors.primarySoft, colors.primary, colors.primaryDark];
    return colors;
  }

  window.SMART_QUERY_THEMES = THEMES;
  window.getSmartQueryTheme = readTheme;
  window.getSmartQueryThemeColors = getThemeColors;
  window.applySmartQueryTheme = applyTheme;
  window.saveSmartQueryTheme = saveTheme;

  applyTheme(readTheme());
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      applyTheme(readTheme());
    });
  }
})();

/* ============================================================
 * 用户下拉菜单 + 个人信息修改 / 密码修改 弹窗（全局公共能力）
 * - 适用所有引入了 common.js 且 topbar 中含 .user-trigger 的页面
 * - 自动接管页面中 .user-trigger 的旧 click 行为
 * - 自动注入 user-menu DOM、个人信息弹窗、密码修改弹窗
 * ============================================================ */
(function setupUserMenuModule() {
  const ARROW_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

  const USER_PROFILE_KEY = "smart-query-user-profile";
  const DEFAULT_PROFILE = {
    avatar: "张",
    name: "张三",
    account: "zhangsan",
    role: RolePermissionStore.profileRole(),
    dept: "销售运营部",
    email: "zhangsan@company.com",
    phone: "138 0000 1234",
    signature: ""
  };

  function loadProfile() {
    try {
      return Object.assign({}, DEFAULT_PROFILE, RolePermissionStore.activeProfile());
    } catch (e) {
      return Object.assign({}, DEFAULT_PROFILE);
    }
  }

  function saveProfile(profile) {
    try {
      if (sessionStorage.getItem(RolePermissionStore.reviewerKey)) sessionStorage.setItem(RolePermissionStore.reviewerKey, JSON.stringify(profile));
      else if (sessionStorage.getItem(RolePermissionStore.accountKey)) {
        const { role, ...personal } = profile;
        sessionStorage.setItem(RolePermissionStore.accountKey + ":profile:" + profile.account, JSON.stringify(personal));
      }
      else {
        const { role, ...personal } = profile;
        localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(personal));
      }
    } catch (e) {}
  }

  function escapeHTML(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;"
    }[c]));
  }

  function escapeAttr(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function buildUserMenuHTML(profile) {
    return [
      '<div class="user-menu-head">',
      '<div class="avatar">' + escapeHTML(profile.avatar) + "</div>",
      "<div>",
      "<strong>" + escapeHTML(profile.name) + "</strong>",
      "<span>" + escapeHTML(profile.dept) + "</span>",
      "</div>",
      "</div>",
      '<div class="user-menu-row"><span>账号</span><strong>' +
        escapeHTML(profile.account) +
        "</strong></div>",
      '<div class="user-menu-row"><span>角色</span><strong>' +
        escapeHTML(profile.role) +
        "</strong></div>",
      '<div class="user-menu-divider"></div>',
      '<button type="button" class="user-menu-item" onclick="openUserProfileModal()">',
      '<span class="um-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg></span>',
      "用户信息修改",
      "</button>",
      '<button type="button" class="user-menu-item" onclick="openUserPasswordModal()">',
      '<span class="um-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="11" width="15" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none"/></svg></span>',
      "密码修改",
      "</button>",
      '<div class="user-menu-divider"></div>',
      '<button type="button" class="user-menu-action" onclick="logoutFromUserMenu()">',
      '<span class="um-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg></span>',
      "退出登录",
      "</button>"
    ].join("");
  }

  function ensureUserMenuDOM(trigger) {
    const topActions = trigger.parentElement;
    if (!topActions) return null;
    const computed = getComputedStyle(topActions);
    if (computed.position === "static") {
      topActions.style.position = "relative";
    }
    let menu = document.getElementById("userMenu");
    if (!menu) {
      menu = document.createElement("div");
      menu.id = "userMenu";
      menu.className = "user-menu hidden";
      topActions.appendChild(menu);
    } else if (!topActions.contains(menu)) {
      topActions.appendChild(menu);
    }
    return menu;
  }

  function refreshUserMenuContent() {
    const menu = document.getElementById("userMenu");
    if (!menu) return;
    const profile = loadProfile();
    menu.innerHTML = buildUserMenuHTML(profile);
    const trigger = document.querySelector(".user-trigger");
    if (trigger) {
      const avatar = trigger.querySelector(".avatar");
      const nameEl = trigger.querySelector("strong");
      if (avatar) avatar.textContent = profile.avatar;
      if (nameEl) nameEl.textContent = profile.name;
    }
  }

  function fixDropdownArrow(trigger) {
    let arrow = trigger.querySelector(".dropdown-arrow");
    if (!arrow) {
      arrow = document.createElement("span");
      arrow.className = "dropdown-arrow";
      trigger.appendChild(arrow);
    }
    if (!arrow.querySelector("svg")) {
      arrow.innerHTML = ARROW_SVG;
    }
  }

  function bindTriggerClick(trigger) {
    trigger.removeAttribute("onclick");
    trigger.addEventListener("click", function (event) {
      event.stopPropagation();
      window.toggleUserMenu(event);
    });
  }

  function ensureModals() {
    if (document.getElementById("userModalRoot")) return;
    const root = document.createElement("div");
    root.id = "userModalRoot";
    root.innerHTML = [
      '<div id="userModalMask" class="modal-mask hidden" onclick="closeAllUserModals()"></div>',
      '<div id="userProfileModal" data-sq-drawer="compact" data-mode="edit" class="modal hidden" role="dialog" aria-modal="true" aria-labelledby="upmTitle">',
      '<div class="modal-head">',
      '<div><h3 id="upmTitle">用户信息修改</h3><p>更新个人资料后将同步到顶部展示。</p></div>',
      '<button data-sq-icon="close" data-sq-tip type="button" class="close" onclick="closeAllUserModals()" aria-label="关闭"></button>',
      "</div>",
      '<div class="modal-body">',
      '<div class="form-grid">',
      '<div class="field"><label>姓名</label><input id="upmName" type="text" placeholder="请输入姓名" /></div>',
      '<div class="field"><label>账号</label><input id="upmAccount" type="text" disabled /></div>',
      '<div class="field"><label>所属部门</label><input id="upmDept" type="text" placeholder="如：销售运营部" /></div>',
      '<div class="field"><label>角色</label><input id="upmRole" type="text" readonly /></div>',
      '<div class="field"><label>邮箱</label><input id="upmEmail" type="email" placeholder="name@company.com" /></div>',
      '<div class="field"><label>手机号</label><input id="upmPhone" type="text" placeholder="138 0000 0000" /></div>',
      '<div class="field full"><label>个人简介</label><textarea id="upmSignature" rows="3" placeholder="一句话介绍自己（可选）"></textarea></div>',
      "</div>",
      "</div>",
      '<div class="modal-foot">',
      '<button data-sq-icon="close" type="button" class="ghost-btn" onclick="closeAllUserModals()">取消</button>',
      '<button data-sq-icon="save" type="button" class="primary-btn" onclick="saveUserProfile()">保存</button>',
      "</div>",
      "</div>",
      '<div id="userPasswordModal" class="modal small hidden" role="dialog" aria-modal="true" aria-labelledby="upwTitle">',
      '<div class="modal-head">',
      '<div><h3 id="upwTitle">密码修改</h3><p>为了账户安全，新密码需至少 8 位且包含字母与数字。</p></div>',
      '<button data-sq-icon="close" data-sq-tip type="button" class="close" onclick="closeAllUserModals()" aria-label="关闭"></button>',
      "</div>",
      '<div class="modal-body">',
      '<div class="form-grid" style="grid-template-columns:1fr;">',
      '<div class="field full"><label>当前密码</label><input id="upwOld" type="password" placeholder="请输入当前密码" autocomplete="current-password" /></div>',
      '<div class="field full"><label>新密码</label><input id="upwNew" type="password" placeholder="至少 8 位，含字母 + 数字" autocomplete="new-password" /></div>',
      '<div class="field full"><label>确认新密码</label><input id="upwConfirm" type="password" placeholder="再次输入新密码" autocomplete="new-password" /></div>',
      '<div id="upwHint" class="upm-hint" style="font-size:12.5px;color:#6b7280;line-height:1.6;">建议使用大小写字母 + 数字 + 符号的组合，避免使用与账号相关的弱口令。</div>',
      "</div>",
      "</div>",
      '<div class="modal-foot">',
      '<button data-sq-icon="close" type="button" class="ghost-btn" onclick="closeAllUserModals()">取消</button>',
      '<button data-sq-icon="check" type="button" class="primary-btn" onclick="changeUserPassword()">确认修改</button>',
      "</div>",
      "</div>"
    ].join("");
    document.body.appendChild(root);
    window.SQDrawer.mount(root.querySelector("#userProfileModal"));
  }

  function openModal(modalId) {
    ensureModals();
    closeUserMenu();
    const mask = document.getElementById("userModalMask");
    const modal = document.getElementById(modalId);
    if (!mask || !modal) return;
    mask.classList.remove("hidden");
    modal.classList.remove("hidden");
  }

  window.toggleUserMenu = function (event) {
    if (event && typeof event.stopPropagation === "function") event.stopPropagation();
    const menu = document.getElementById("userMenu");
    const trigger = document.querySelector(".user-trigger");
    if (!menu || !trigger) return;
    const willOpen = menu.classList.contains("hidden");
    if (willOpen) refreshUserMenuContent();
    menu.classList.toggle("hidden");
    trigger.classList.toggle("is-open", !menu.classList.contains("hidden"));
    if (willOpen) {
      try {
        document.dispatchEvent(new CustomEvent("user-menu-open"));
      } catch (e) {}
    }
  };

  window.closeUserMenu = function () {
    const menu = document.getElementById("userMenu");
    const trigger = document.querySelector(".user-trigger");
    if (menu) menu.classList.add("hidden");
    if (trigger) trigger.classList.remove("is-open");
  };

  window.openUserProfileModal = function () {
    ensureModals();
    const profile = loadProfile();
    const $ = (id) => document.getElementById(id);
    if ($("upmName")) $("upmName").value = profile.name || "";
    if ($("upmAccount")) $("upmAccount").value = profile.account || "";
    if ($("upmDept")) $("upmDept").value = profile.dept || "";
    if ($("upmRole")) $("upmRole").value = profile.role || "";
    if ($("upmEmail")) $("upmEmail").value = profile.email || "";
    if ($("upmPhone")) $("upmPhone").value = profile.phone || "";
    if ($("upmSignature")) $("upmSignature").value = profile.signature || "";
    openModal("userProfileModal");
  };

  window.openUserPasswordModal = function () {
    ensureModals();
    ["upwOld", "upwNew", "upwConfirm"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    openModal("userPasswordModal");
  };

  window.closeAllUserModals = function () {
    const mask = document.getElementById("userModalMask");
    const profileModal = document.getElementById("userProfileModal");
    const passwordModal = document.getElementById("userPasswordModal");
    if (mask) mask.classList.add("hidden");
    if (profileModal) profileModal.classList.add("hidden");
    if (passwordModal) passwordModal.classList.add("hidden");
  };

  window.saveUserProfile = function () {
    const $ = (id) => document.getElementById(id);
    const name = ($("upmName") && $("upmName").value.trim()) || "";
    const dept = ($("upmDept") && $("upmDept").value.trim()) || "";
    const role = RolePermissionStore.profileRole();
    const email = ($("upmEmail") && $("upmEmail").value.trim()) || "";
    const phone = ($("upmPhone") && $("upmPhone").value.trim()) || "";
    const signature = ($("upmSignature") && $("upmSignature").value.trim()) || "";
    if (!name) {
      showToast("请填写姓名");
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast("邮箱格式不正确");
      return;
    }
    const next = Object.assign(loadProfile(), {
      name,
      dept,
      role,
      email,
      phone,
      signature,
      avatar: name.slice(0, 1) || "我"
    });
    saveProfile(next);
    if (document.querySelector(".admin-sidebar")) setupAdminSidebar();
    document.dispatchEvent(new CustomEvent("sq-profile-saved"));
    refreshUserMenuContent();
    closeAllUserModals();
    showToast("用户信息已更新");
  };

  window.logoutFromUserMenu = function () {
    AuditTrail.log("登录认证", "退出", "退出登录");
    sessionStorage.removeItem(RolePermissionStore.accountKey);
    sessionStorage.removeItem(RolePermissionStore.reviewerKey);
    sessionStorage.removeItem(RolePermissionStore.loginRoleKey);
    const path = (window.location && window.location.pathname) || "";
    if (/\/pages\/admin\//.test(path)) {
      goTo("../business/login.html");
    } else {
      goTo("login.html");
    }
  };

  window.changeUserPassword = function () {
    const $ = (id) => document.getElementById(id);
    const oldPwd = ($("upwOld") && $("upwOld").value) || "";
    const newPwd = ($("upwNew") && $("upwNew").value) || "";
    const confirmPwd = ($("upwConfirm") && $("upwConfirm").value) || "";
    if (!oldPwd) {
      showToast("请输入当前密码");
      return;
    }
    if (newPwd.length < 8) {
      showToast("新密码长度至少 8 位");
      return;
    }
    if (!/[A-Za-z]/.test(newPwd) || !/\d/.test(newPwd)) {
      showToast("新密码需包含字母与数字");
      return;
    }
    if (newPwd === oldPwd) {
      showToast("新密码不能与当前密码相同");
      return;
    }
    if (newPwd !== confirmPwd) {
      showToast("两次输入的新密码不一致");
      return;
    }
    closeAllUserModals();
    AuditTrail.log("登录认证", "修改密码", "更新账号登录凭据");
    showToast("密码修改成功，下次登录请使用新密码");
  };

  function init() {
    const trigger = document.querySelector(".user-trigger");
    if (trigger) {
      window.addEventListener("pageshow", event => { if (event.persisted) refreshUserMenuContent(); });
      document.addEventListener("sq-profile-saved", refreshUserMenuContent);
      fixDropdownArrow(trigger);
      bindTriggerClick(trigger);
      ensureUserMenuDOM(trigger);
      refreshUserMenuContent();
      ensureModals();

      document.addEventListener("click", function (event) {
        const t = event.target;
        if (!t.closest(".user-trigger") && !t.closest("#userMenu")) {
          closeUserMenu();
        }
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          closeUserMenu();
          closeAllUserModals();
        }
      });
    }

    setupAdminSidebar();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/* ===========================================================
 * 管理后台 - 一级 + 二级 折叠菜单注入（自动接管 .admin-menu）
 * =========================================================== */
(function exposeAdminSidebar() {
  const ADMIN_MENU = [
    {
      key: "data",
      title: "数据管理",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5V12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V5.5"/><path d="M5 12v6.5c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V12"/></svg>',
      children: [
        { name: "数据源", href: "data-source.html", match: ["data-source"] },
        { name: "数据模型", href: "data-model.html", match: ["data-model"] },
        { name: "分析主题", href: "theme.html", match: ["theme"] }
      ]
    },
    {
      key: "knowledge",
      title: "知识库管理",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h11v16H6a2 2 0 0 0-2 2V5z"/><path d="M17 3l3 1.6V21l-3-1.6"/><path d="M8 8h6"/><path d="M8 12h6"/></svg>',
      children: [
        { name: "指标体系", href: "knowledge-indicator.html", match: ["knowledge-indicator"] },
        { name: "示例库", href: "knowledge-example.html", match: ["knowledge-example"] },
        { name: "行业知识", href: "knowledge-faq.html", match: ["knowledge-faq"] },
        { name: "技能管理", href: "knowledge-skill.html", match: ["knowledge-skill", "knowledge-skill-edit"] },
        { name: "自定义指令", href: "knowledge-instructions.html", match: ["knowledge-instructions"] }
      ]
    },
    {
      key: "operation",
      title: "运营管理",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3v17a1 1 0 0 0 1 1h17"/><path d="M7 15l4-4 3 3 5-6"/><path d="M16 8h3v3"/></svg>',
      children: [
        { name: "反馈管理", href: "operation-feedback.html", match: ["operation-feedback"] },
        { name: "指标沉淀", href: "operation-indicator.html", match: ["operation-indicator"] }
      ]
    },
    {
      key: "system",
      title: "系统管理",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.4"/><path d="M5.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="18" cy="6" r="1.5"/></svg>',
      children: [
        { name: "用户管理", href: "users.html", match: ["users"] },
        { name: "角色管理", href: "roles.html", match: ["roles"] },
        { name: "日志审计", href: "audit.html", match: ["audit"] },
        { name: "系统配置", href: "system-config.html", match: ["system-config"] }
      ]
    }
  ];

  const CHEVRON_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

  function getCurrentAdminFile() {
    const path = (window.location && window.location.pathname) || "";
    if (!/\/pages\/admin\//.test(path)) return null;
    const file = (path.split("/").pop() || "").toLowerCase();
    return file.replace(/\.html$/i, "");
  }

  function escapeHTMLLocal(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;"
    }[c]));
  }

  function findActive(currentFile) {
    if (!currentFile) return { groupKey: null, childHref: null };
    for (const g of ADMIN_MENU) {
      for (const c of g.children) {
        const matchKeys = (c.match || []).map((m) => m.toLowerCase().replace(/\.html$/i, ""));
        if (matchKeys.includes(currentFile)) {
          return { groupKey: g.key, childHref: c.href };
        }
      }
    }
    return { groupKey: null, childHref: null };
  }

  function renderAdminMenu(nav, currentFile) {
    const { groupKey, childHref } = findActive(currentFile);
    nav.classList.add("admin-menu-tree");
    nav.innerHTML = ADMIN_MENU.map((g) => {
      const isActiveGroup = g.key === groupKey;
      const childrenHTML = g.children
        .filter(c => RolePermissionStore.accessiblePage(c.href.replace(".html", "")))
        .map((c) => {
          const cls = c.href === childHref ? "adm-item active" : "adm-item";
          return (
            '<a class="' +
            cls +
            '" href="' +
            escapeHTMLLocal(c.href) +
            '">' +
            escapeHTMLLocal(c.name) +
            "</a>"
          );
        })
        .join("");
      if (!childrenHTML) return "";
      return [
        '<div class="adm-group',
        isActiveGroup ? " is-open is-active" : "",
        '" data-key="',
        escapeHTMLLocal(g.key),
        '">',
        '<button type="button" class="adm-group-head">',
        '<span class="adm-group-ico">' + g.icon + "</span>",
        '<span class="adm-group-title">' + escapeHTMLLocal(g.title) + "</span>",
        '<span class="adm-chevron">' + CHEVRON_SVG + "</span>",
        "</button>",
        '<div class="adm-children">',
        childrenHTML,
        "</div>",
        "</div>"
      ].join("");
    }).join("");
  }

  function bindToggle(nav) {
    nav.addEventListener("click", function (event) {
      const head = event.target.closest(".adm-group-head");
      if (!head) return;
      const group = head.parentElement;
      if (!group) return;
      group.classList.toggle("is-open");
    });
  }

  window.setupAdminSidebar = function setupAdminSidebar() {
    const sidebar = document.querySelector(".admin-sidebar");
    if (!sidebar) return;
    const nav = sidebar.querySelector(".admin-menu");
    if (!nav) return;
    const currentFile = getCurrentAdminFile();
    renderAdminMenu(nav, currentFile);
    if (!nav.dataset.toggleBound) {
      bindToggle(nav);
      nav.dataset.toggleBound = "true";
    }
  };
})();

// 图标按钮统一复用可访问名称。只在浮层打开期间跟踪当前按钮的状态。
(function setupButtonTips() {
  const selector = "[data-sq-tip], button.answer-action-btn";
  const tip = document.createElement("div");
  tip.className = "sq-button-tip";
  tip.setAttribute("aria-hidden", "true");
  let active = null;
  const observer = new MutationObserver(position);

  function hide() {
    observer.disconnect();
    tip.remove();
    active = null;
  }

  function position() {
    if (!active || !active.getClientRects().length) return hide();
    const label = active.getAttribute("aria-label") || active.dataset.tip;
    if (!label) return hide();
    tip.textContent = label;
    const rect = active.getBoundingClientRect();
    const top = rect.top - tip.offsetHeight - 8;
    const left = rect.left + (rect.width - tip.offsetWidth) / 2;
    tip.style.left = Math.max(8, Math.min(left, document.documentElement.clientWidth - tip.offsetWidth - 8)) + "px";
    tip.style.top = (top >= 8 ? top : rect.bottom + 8) + "px";
  }

  function show(event) {
    const button = event.target.closest(selector);
    if (!button || button === active || (event.type === "focusin" && !button.matches(":focus-visible"))) return;
    hide();
    active = button;
    document.body.appendChild(tip);
    observer.observe(button, { attributes: true, attributeFilter: ["aria-label", "data-tip", "class", "hidden"] });
    position();
  }

  function leave(event) {
    if (active && active.contains(event.target) && !active.contains(event.relatedTarget)) hide();
  }

  document.addEventListener("pointerover", show);
  document.addEventListener("pointerout", leave);
  document.addEventListener("focusin", show);
  document.addEventListener("focusout", leave);
  document.addEventListener("pointerdown", hide, true);
  document.addEventListener("keydown", event => { if (event.key === "Escape" || event.key === "Enter" || event.key === " ") hide(); }, true);
  window.addEventListener("scroll", hide, true);
  window.addEventListener("resize", hide);
  window.addEventListener("blur", hide);
})();
