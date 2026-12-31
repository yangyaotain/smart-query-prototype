(function (global) {
  "use strict";
  const paths = {
    save: "M5 4h12l2 2v14H5z M8 4v6h8V4 M8 20v-6h8v6",
    version: "M12 7v10 M7 12h10 M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0",
    new: "M9 9h11v11H9z M5 15H4V4h11v1",
    cancel: "M6 6l12 12M6 18L18 6", down: "M6 9l6 6 6-6",
    restore: "M4 4v6h6 M4 10a8 8 0 1 1 1 7 M12 8v5l3 2"
  };
  function icon(name) {
    return '<svg class="asset-action-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[name] + '"/></svg>';
  }
  const label = base => base.kind === "board" ? "看板" : "报告";
  function run(callback) {
    try { return callback(); }
    catch (error) {
      showToast(error.name === "QuotaExceededError" ? "本次保存空间不足，内容尚未写入" : error.message);
      return false;
    }
  }

  // AI 编辑显示全部保存选项，人工编辑从下拉菜单进入对应表单。
  function open(base, summary, onSave, mode) {
    const type = label(base);
    const mask = document.createElement("div");
    mask.className = "modal-mask asset-save-mask";
    const dialog = document.createElement("section");
    dialog.className = "modal asset-save-dialog";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-label", "保存" + type);
    const headings = {
      current: "更新当前版本 V" + base.version,
      version: "保存为新版本 V" + (base.version + 1),
      new: "另存为新" + type
    };
    if (!RolePermissionStore.can(base.kind === "board" ? "biz.board.create" : "biz.report.copy")) {
      if (mode === "new") return showToast("当前角色不能另存副本");
      delete headings.new;
    }
    const descriptions = {
      current: "替换当前内容，版本号保持不变",
      version: "保留 V" + base.version + "，将本次修改作为新的当前版本",
      new: "原" + type + "保持不变，新" + type + "从 V1 开始"
    };
    dialog.innerHTML = `
      <div class="modal-head"><div><h3>${mode ? headings[mode] : "保存" + type}</h3>
        <p>${mode ? descriptions[mode] : "选择本次修改的保存方式"}</p></div>
        <button data-sq-icon="close" data-sq-tip type="button" class="close" aria-label="关闭"></button></div>
      <div class="modal-body">
        <div class="board-save-context">
          <div><span>目标${type}</span><strong data-name></strong></div>
          <div><span>基于版本</span><strong>V${base.version}</strong></div>
          <div class="full"><span>本次调整</span><strong data-summary></strong></div>
        </div>
        <div class="board-save-methods ${mode ? "hidden" : ""}" role="radiogroup" aria-label="保存方式">
          ${Object.keys(headings).map(key => `<label class="board-save-method">
            <input type="radio" name="assetSaveMethod" value="${key}">
            <span><strong>${headings[key]}${key === "current" ? "<b>默认</b>" : ""}</strong>
              <em>${descriptions[key]}</em></span></label>`).join("")}
        </div>
        <div class="board-save-warning">更新后，无法从版本记录找回本次覆盖前的内容。如需保留，请选择【保存为新版本】。</div>
        <div class="field asset-note"><label for="assetNote">版本说明（选填）</label>
          <input id="assetNote" maxlength="100" placeholder="简要说明本次调整，方便日后查找"></div>
        <div class="form-grid asset-copy">
          <div class="field"><label for="assetName">${type}名称</label><input id="assetName" maxlength="60"></div>
          <div class="field"><label for="assetDir">保存目录</label>
            <input id="assetDir" autocomplete="off" placeholder="搜索并选择目录" role="combobox" aria-expanded="false" aria-controls="assetDirs">
            <div id="assetDirs" class="asset-directories hidden" role="listbox"></div>
          </div>
        </div>
      </div>
      <div class="modal-foot"><button type="button" class="ghost-btn" data-sq-icon="close">取消</button>
        <button type="button" class="primary-btn" data-sq-icon="save">确认保存</button></div>`;
    const get = selector => dialog.querySelector(selector);
    get("[data-name]").textContent = base.name;
    get("[data-summary]").textContent = summary;
    const name = get("#assetName");
    name.value = base.name.slice(0, 56) + "（副本）";
    const dir = get("#assetDir");
    const dirs = get("#assetDirs");
    const items = AssetVersions.list(base.kind);
    const categories = new Map(items.map(item => [item.category, item.categoryId]));
    dir.value = base.category || categories.keys().next().value;
    function hideDirs() {
      dirs.classList.add("hidden");
      dir.setAttribute("aria-expanded", "false");
    }
    function showDirs(filter) {
      dirs.replaceChildren();
      for (const category of categories.keys()) {
        if (!category.toLowerCase().includes(filter.trim().toLowerCase())) continue;
        const option = document.createElement("button");
        option.type = "button";
        option.textContent = category;
        option.setAttribute("role", "option");
        option.onmousedown = event => event.preventDefault();
        option.onclick = () => { dir.value = category; hideDirs(); };
        dirs.append(option);
      }
      if (!dirs.children.length) dirs.textContent = "未找到匹配的目录";
      dirs.classList.remove("hidden");
      dir.setAttribute("aria-expanded", "true");
      dirs.scrollIntoView({ block: "nearest" });
    }
    dir.onfocus = () => { dir.select(); showDirs(""); };
    dir.onclick = () => { if (dirs.classList.contains("hidden")) showDirs(""); };
    dir.oninput = () => showDirs(dir.value);
    dir.onblur = event => { if (!dirs.contains(event.relatedTarget)) hideDirs(); };
    dir.onkeydown = event => {
      if (event.key === "Enter" && dirs.children.length === 1) dirs.firstChild.click();
    };
    let method = mode || "current";
    const choices = dialog.querySelectorAll("input[type=radio]");
    function choose(key) {
      method = key;
      choices.forEach(input => {
        input.checked = input.value === key;
        input.closest("label").classList.toggle("selected", input.checked);
      });
      get(".board-save-warning").classList.toggle("hidden", key !== "current");
      get(".asset-note").classList.toggle("hidden", key !== "version");
      get(".asset-copy").classList.toggle("hidden", key !== "new");
    }
    choices.forEach(input => input.onchange = () => choose(input.value));
    function close() {
      document.removeEventListener("keydown", escape, true);
      mask.remove();
      dialog.remove();
    }
    function escape(event) {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      if (!dirs.classList.contains("hidden")) hideDirs();
      else close();
    }
    mask.onclick = get(".close").onclick = get(".ghost-btn").onclick = close;
    get(".primary-btn").onclick = () => {
      const options = { method };
      if (method === "version") options.note = get("#assetNote").value.trim();
      if (method === "new") {
        options.name = name.value.trim();
        options.category = dir.value.trim();
        options.categoryId = categories.get(options.category);
        if (!options.name) { showToast("请填写" + type + "名称"); name.focus(); return; }
        if (!categories.has(options.category)) { showToast("请选择保存目录"); dir.focus(); return; }
        if (items.some(item => item.category === options.category && item.name === options.name)) {
          showToast("该目录下已有同名" + type); name.focus(); return;
        }
      }
      if (run(() => onSave(options)) !== false) close();
    };
    document.body.append(mask, dialog);
    document.addEventListener("keydown", escape, true);
    choose(method);
    (mode === "version" ? get("#assetNote") : mode === "new" ? name : get("input:checked")).focus();
  }

  function bind(button, base, summary, collect) {
    const group = document.createElement("div");
    group.className = "asset-split";
    button.before(group);
    button.dataset.sqIcon = "save";
    button.innerHTML = "<span>保存</span>";
    group.append(button);
    group.insertAdjacentHTML("beforeend", '<button type="button" class="primary-btn asset-toggle" data-sq-tip aria-expanded="false" aria-label="更多保存方式">' + icon("down") + '</button>');
    const toggle = group.lastElementChild;
    const menu = document.createElement("div");
    menu.className = "asset-save-menu hidden";
    menu.innerHTML = '<button type="button" data-method="version" data-sq-icon="version">保存为新版本</button>' +
      '<button type="button" data-method="new" data-sq-icon="copy">另存为新' + label(base) + '</button>';
    document.body.append(menu);
    function hide() {
      menu.classList.add("hidden");
      toggle.setAttribute("aria-expanded", "false");
    }
    toggle.onclick = () => {
      if (button.disabled || !menu.classList.contains("hidden")) return hide();
      const rect = group.getBoundingClientRect();
      menu.style.top = rect.bottom + 6 + "px";
      menu.style.right = Math.max(8, innerWidth - rect.right) + "px";
      menu.classList.remove("hidden");
      toggle.setAttribute("aria-expanded", "true");
    };
    document.addEventListener("click", event => { if (!group.contains(event.target)) hide(); });
    document.addEventListener("keydown", event => { if (event.key === "Escape") hide(); });
    window.addEventListener("resize", hide);
    window.addEventListener("pageshow", event => {
      if (event.persisted) {
        hide();
        button.disabled = false;
      }
    });
    function submit(options) {
      const data = collect(options.method);
      if (!data) return false;
      const item = AssetVersions.save(base, data.snapshot, { source: "人工编辑", summary, name: data.name, ...options });
      button.disabled = true;
      data.done?.();
      const param = item.kind === "report" ? "report" : "boardId";
      goTo(item.kind + ".html?" + param + "=" + encodeURIComponent(item.id) + "&savedVersion=" + item.versions[0].version + "&saveMethod=" + options.method);
      return true;
    }
    button.onclick = () => run(() => submit({ method: "current" }));
    menu.onclick = event => {
      const option = event.target.closest("button");
      if (!option || button.disabled) return;
      hide();
      open(base, summary, submit, option.dataset.method);
    };
  }

  function feedback(version) {
    const url = new URL(location.href);
    if (Number(url.searchParams.get("savedVersion")) !== version) return;
    const action = url.searchParams.get("saveMethod");
    showToast((action === "new" ? "已另存为独立副本 V" : action === "version" ? "已保存为新版本 V" : "已更新当前版本 V") + version);
    url.searchParams.delete("savedVersion");
    url.searchParams.delete("saveMethod");
    // 直接打开本地 HTML 时，浏览器可能限制改写地址栏的查询参数。
    try { history.replaceState(history.state, "", url); } catch (error) {
      if (error.name !== "SecurityError") throw error;
    }
  }
  global.AssetSave = { bind, open, run, feedback, icon };
})(window);
