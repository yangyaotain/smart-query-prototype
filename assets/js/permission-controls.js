// 页面按操作标识生成可见性规则，动态表格、右键菜单和抽屉共用同一判断。
// 事件捕获时再次按当前角色验证，兼顾键盘操作和普通导航返回。
window.SQAccess = (() => {
  const auth = RolePermissionStore;
  const page = location.pathname.split("/").pop().replace(/\.html$/, "");
  const rules = [];
  function register(prefix, entries) {
    for (const [action, selector] of Object.entries(entries)) {
      rules.push({ permission: prefix + "." + action, selector });
    }
  }
  const click = fn => '[onclick^="' + fn + '("]';
  const act = key => '[data-act="' + key + '"]';
  const icon = key => '[data-sq-icon="' + key + '"]';
  const action = key => '[data-action="' + key + '"]';
  const argument = (fn, value) => `[onclick*="${fn}('${value}')"]`;
  const row = key => '.sq-row-action' + act(key);
  const pages = {
    roles() {
      register("admin.role", {
        create: "#roleAddBtn," + action("add"), rename: action("rename"), delete: action("delete") + ",#roleDeleteConfirm",
        save: "#savePermissionBtn,#plainGrantConfirm"
      });
    },
    users() {
      rules.push({ permission: ["admin.user.edit", "admin.user.bindRole"], selector: act("edit") });
      register("admin.user", {
        create: act("create"), org: "#umOrgCtxMenu", reset: act("reset-password"),
        enable: act("enable"), disable: act("disable"), import: act("import"), export: act("export"),
        delete: act("delete"), batch: act("batch-delete")
      });
    },
    "data-source"() {
      register("admin.datasource", {
        create: "#dsBtnAdd", edit: "#dsBtnEdit,#dsCtxMenu[data-kind=source] [data-action=rename]",
        catalog: "[data-action=add-domain],#dsCtxMenu[data-kind=domain] [data-action=rename],#dsCtxMenu[data-kind=domain] [data-action=delete]",
        sync: "#dsBtnSync", test: "#dseBtnTest", preview: ".ds-act-preview", structure: ".ds-act-schema",
        alias: ".dssc-alias-edit,[data-edit-meta],[data-role$='alias-edit'],[data-role$='comment-edit']",
        autoAlias: "#dsBtnAlias,#dsAliasConfirmApply", register: "#dsBtnRegister,#dsrBtnRegister,#dsrBtnRegisterAll,#dsrBtnUnregister,#dsrBtnUnregisterAll,#dsrBtnImport",
        import: "#dsBtnImport", export: "#dsBtnExport", delete: "#dsCtxMenu[data-kind=source] [data-action=delete]"
      });
    },
    "data-model"() {
      register("admin.datamodel", {
        analyze: "#dmBtnAuto,[data-model-table],#dmAnalyzeAgain", apply: "#dmApplyAll,#dmApplySelected,[data-apply]",
        topology: "#dmBtnReset", relation: "#dmBtnAddRel,[data-role=add-mapping],[data-role=del-mapping],[data-role=del-rel]",
        import: "#dmBtnImport,#dmiOkBtn", export: "#dmBtnExport", preview: "[data-tab=preview],[data-pane=preview]"
      });
    },
    theme() {
      register("admin.theme", {
        create: "#atBtnNewTheme," + act("new"), edit: act("edit") + "," + act("toggle-status"), delete: act("delete"),
        bindModel: "#atBtnAddModel", unbindModel: act("remove-model"), bindIndicator: "#atBtnAddIndicator",
        unbindIndicator: act("remove-indicator"), preview: "[data-tab=preview],[data-pane=preview]"
      });
    },
    "knowledge-indicator"() {
      register("admin.indicator", {
        create: "#kiBtnNewIndicator", edit: act("edit") + "," + act("switch-edit"), delete: row("delete"),
        catalog: "#kiBtnNewGroup,.ki-ctxmenu", analyze: "#kiAnalysisButton,#kiAnalysisStart",
        apply: "#kiAnalysisApplyAll,[data-analysis-row]", import: "#kiBtnImport,#kiiOkBtn", export: "#kiBtnExport"
      });
    },
    "knowledge-example"() {
      register("admin.example", { create: "#keBtnNewExample", edit: act("edit") + "," + act("switch-edit"),
        catalog: "#keBtnNewGroup,#keCtxMenu", delete: row("delete") });
    },
    "knowledge-faq"() {
      register("admin.industry", { create: "#ikBtnNew", edit: "[data-act=edit],[data-act=switch-edit],[data-act=toggle]",
        catalog: "#ikBtnNewRoot,#ikCtxMenu,.ik-ctx-item", delete: row("delete") });
    },
    "knowledge-skill"() {
      register("admin.skill", {
        create: "#ksBtnNew", edit: action("basic"), content: action("content"), analyze: action("reanalyze"),
        enable: action("status") + icon("enable"), disable: action("status") + icon("power"), delete: action("delete")
      });
    },
    "knowledge-skill-edit"() {
      register("admin.skill", { test: "#swRunAll,#swRun", confirm: "#swConfirmAll,#swConfirmPart" });
    },
    "knowledge-instructions"() {
      register("admin.instructions", { edit: "#instructionSave", reset: "#instructionReset" });
    },
    "operation-feedback"() { register("admin.feedback", { process: "[data-act=process],[data-act=confirm-process]" }); },
    "operation-indicator"() { register("admin.deposit", { process: "[data-act=process],[data-act=confirm-process]" }); },
    "system-config"() {
      register("admin.config", {
        logo: "#sysLogoSave,#sysLogoReset,#sysRemoveLogo,#sysRemoveStandardLogo,[data-logo-mode],label[for^=sys][for*=Logo]",
        theme: "#sysThemeSave,#sysThemeReset", reset: "#sysLogoReset,#sysThemeReset"
      });
    },
    dashboard() {
      register("biz.dashboard", { catalog: "[data-action=add-child],[data-action=add-sibling],[data-action=rename],[data-action=delete]",
        delete: ".overlay-btn.danger,.sq-row-action.danger", batch: "#btnBatchDelete" });
    },
    board() {
      register("biz.board", {
        create: action("add-board") + "," + click("createBoardFromToolbar"), edit: "#boardEditBtn",
        ai: "#boardReferenceModifyBtn,#aiChatSendBtn", versions: "#boardVersionBtn", restore: "#restoreBoardVersionBtn",
        exportWord: argument("boardExportAction","word"), exportPdf: argument("boardExportAction","pdf")
      });
      rules.push({permission: ["biz.board.exportWord", "biz.board.exportPdf"], selector: "#boardExportBtn"});
    },
    report() {
      register("biz.report", {
        copy: "#reportCopyBtn,[data-copy-act=confirm]", versions: "#reportVersionBtn", restore: "#restoreReportVersionBtn",
        edit: "#reportEditBtn", ai: "#reportReferenceModifyBtn", update: "#reportDataUpdateBtn,#reportUpdateStopBtn,#reportUpdateRetryBtn",
        exportWord: "#reportExportBtn[data-format=word]", exportPdf: "#reportExportBtn[data-format=pdf]",
        exportPpt: "#reportExportBtn[data-format=ppt]", exportExcel: "#reportExportBtn[data-format=excel]"
      });
    },
    "report-edit"() { register("biz.dashboard", { view: "#btnInsertDashboard" }); },
    "scheduled-tasks"() {
      register("biz.tasks", {
        create: click("openNewTask"), edit: '[onclick^=openTaskWorkspace][data-sq-icon=edit]',
        delete: click("confirmDeleteTask") + ",#workspaceDeleteBtn", trial: click("trialTask") + ",#workspaceTrialBtn",
        pause: icon("pause"), resume: icon("resume"), records: "#taskRecordsTab,#summaryLatestRun",
        session: click("openTaskRecordConversation")
      });
    },
    "smart-query"() {
      register("biz.history", { view: "#historyTab,#historyList", pin: "#historyContextMenu [data-sq-icon=pin]",
        rename: "#historyContextMenu [data-sq-icon=edit]", delete: "#historyContextMenu [data-sq-icon=trash]," + click("confirmDelete") });
      register("biz.feedback", { view: "#favoriteTab,#favoriteList", pin: "#favoriteContextMenu [data-sq-icon=pin]", rename: "#favoriteContextMenu [data-sq-icon=edit]" });
      register("biz.query", {
        "catalog.view": "#themeIndicatorList,#themeIndicatorSearchBox,#themeTreeStatus,#themeDetailCard",
        "task.edit": "[data-scheduled-action=confirm]",
        uploadImage: argument("triggerUpload","image"), uploadFile: argument("triggerUpload","file"),
        skill: "#skillSelectTrigger", reference: "#referencePickerTrigger",
        feedback: '[aria-label="反馈"],' + click("submitQueryFeedback"),
        exportExcel: click("exportTableData"), exportWord: argument("exportAction","word"), exportPdf: argument("exportAction","pdf"),
        download: click("downloadGeneratedFile"), preview: click("previewGeneratedFile"), followup: argument("askFollowup","free"),
        interpret: argument("askFollowup","interpret"), reason: argument("askFollowup","attribution"), trend: argument("askFollowup","trend"),
        compare: argument("askFollowup","comparison"), template: argument("askFollowup","template")
      });
      register("biz.dashboard", { create: click("addCurrentResultToDashboard") });
      register("biz.report", { view: "[data-reference-tab=report],#referenceReportLink", create: click("saveGeneratedFileToReport"), ai: click("saveReferenceChanges") + ",#referenceSaveButton" });
      register("biz.board", { view: "[data-reference-tab=board]", create: click("saveCurrentResultAsBoard") + "," + click("saveArchivedQueryResult"), ai: click("saveBoardDraft") + "," + click("saveArchivedBoardDraft") });
      register("biz.tasks", { create: "#scheduledTaskCreateTrigger", session: "[data-scheduled-execution]", edit: "[data-scheduled-action=edit]", view: "[data-scheduled-action=list]" });
      rules.push({ permission: ["biz.query.exportWord","biz.query.exportPdf"], selector: click("toggleExport") },
        { permission: SQPermissions.branches.get("query.analysis"), selector: click("toggleAskMenu") },
        { permission: ["biz.report.view","biz.board.view"], selector: "#referencePickerTrigger" },
        { permission: ["biz.feedback.view","biz.history.view"], selector: "#sideHistorySearch" });
    }
  };
  pages[page]?.();
  if (page === "scheduled-tasks" || page === "smart-query") {
    register("biz.tasks", { edit: "#stfSave[data-permission=edit]", create: "#stfSave[data-permission=create]" });
  }
  if (page === "smart-query" || page === "query-attachment-preview") {
    register("biz.query", { download: "[data-preview-action=download]" });
  }
  if (page === "board" || page === "report") {
    register("biz." + page, {
      catalog: "[data-action=add-category],[data-kind=category] [data-action=rename],[data-kind=category] [data-action=delete]",
      rename: "[data-kind=asset] [data-action=rename]", delete: "[data-kind=asset] [data-action=delete]"
    });
  }
  if (/^(board|report)/.test(page)) {
    register("biz." + (page.startsWith("board") ? "board" : "report"), {
      [page.startsWith("board") ? "create" : "copy"]: "[data-method=new]"
    });
  }

  const style = document.createElement("style");
  document.head.appendChild(style);
  const navigation = ".menu-item[data-page],.menu-item[onclick],.admin-topbar [onclick*=smart-query]";
  function refresh() {
    if (!auth.accessiblePage(page)) {
      document.documentElement.style.visibility = "hidden";
      const business = auth.firstPage(false), admin = auth.firstPage(true);
      location.replace(admin && (!business || location.pathname.includes("/admin/"))
        ? "../admin/" + admin + ".html" : "../business/" + (business || "login") + ".html");
      return;
    }
    document.documentElement.style.visibility = "";
    const grants = auth.grants();
    const hidden = rules.filter(rule => ![rule.permission].flat().some(id => grants.has(id)));
    style.textContent = hidden.map(rule => rule.selector + " {display:none!important}").join("\n");
    document.querySelectorAll(navigation).forEach(button => {
      const key = button.dataset.page || button.getAttribute("onclick")?.match(/([\w-]+)\.html/)?.[1];
      if (key) button.style.display = auth.accessiblePage(key) ? "" : "none";
    });
    if (page === "roles" && !grants.has("admin.role.save")) {
      document.querySelectorAll("#rolePermBody [data-perm-kind], #rolePermBody [data-act=enable-permission], #rolePermBody [data-act=open-dim-add], #rolePermBody [data-act=delete-dim]").forEach(input => input.disabled = true);
    }
    if (page === "smart-query" && !grants.has("biz.history.view") && grants.has("biz.feedback.view") && window.switchSideTab) {
      window.switchSideTab("favorite");
    }
    if (page === "board-edit") {
      const name = document.getElementById("boardNameInput");
      if (name) name.readOnly = !grants.has("biz.board.rename");
    }
    if (page === "system-config") {
      document.querySelectorAll("#sysProductName,#sysStandardLogo,#sysCustomLogo").forEach(input => input.disabled = !grants.has("admin.config.logo"));
      document.querySelectorAll("#sysThemeSelect").forEach(input => input.disabled = !grants.has("admin.config.theme"));
    }
    if (page === "knowledge-instructions") {
      const field = document.getElementById("instructionInput");
      if (field) field.readOnly = !grants.has("admin.instructions.edit");
    }
  }

  function guard(event) {
    const target = event.target;
    if (!target.closest) return;
    const denied = rules.find(rule => target.closest(rule.selector) && !auth.can(rule.permission));
    if (!denied) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    showToast("当前角色没有该操作权限");
  }
  document.addEventListener("click", guard, true);
  document.addEventListener("change", guard, true);
  window.addEventListener("pageshow", event => {
    if (event.persisted) window.setupAdminSidebar?.();
    refresh();
  });
  document.addEventListener("sq-profile-saved", refresh);
  refresh();
  return { refresh };
})();
