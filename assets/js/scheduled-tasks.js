(function () {
  "use strict";

  const taskStore = window.ScheduledTaskStore;
  const form = window.ScheduledTaskForm;
  const SVG = {
    query: '<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2 2h14a2 2 0 0 1 2 2z"></path><path d="M8 9h8"></path><path d="M8 13h5"></path></svg>',
    skill: '<svg viewBox="0 0 24 24"><path d="M12 3l2.3 5.4L20 11l-5.7 2.3L12 19l-2.3-5.7L4 11l5.7-2.6L12 3z"></path></svg>',
  };

  let tasks = [];
  let appliedKeyword = "";
  let currentTaskId = null;
  let workspaceDirty = false;
  let workspaceMode = 'view';
  let currentWorkspaceTab = "config";
  let currentRecordPage = 1;
  let pendingConfirmAction = null;

  function pad(value) { return String(value).padStart(2, "0"); }
  function dateKey(date) { return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate()); }
  function dateTimeText(date) { return dateKey(date) + " " + pad(date.getHours()) + ":" + pad(date.getMinutes()) + ":" + pad(date.getSeconds()); }
  function displayDateTime(value) { return value ? String(value).replace(/-/g, "/") : "—"; }
  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }
  function uid(prefix) { return (prefix || "id") + "-" + Date.now() + "-" + Math.random().toString(16).slice(2, 8); }
  function latestRecord(task) { return task.records && task.records.length ? task.records[0] : null; }
  function statusLabel(status) { return { enabled: "已启用", paused: "已暂停", ended: "已结束" }[status] || status; }
  function resultLabel(status) { return { success: "成功", failed: "失败", running: "执行中", skipped: "已跳过", none: "尚未执行" }[status] || status; }
  function skillLabel(task) { return task.skill || "通用问数"; }
  function scheduleLabel(task) { return window.ScheduledTaskForm.describeSchedule(task); }

  function loadTasks() { tasks = taskStore.load(); }
  function saveTasks() { taskStore.save(tasks); }
  function getTask(id) { return tasks.find(function (task) { return task.id === id; }); }

  function renderOverview() {
    const records = tasks.reduce(function (all, task) { return all.concat(task.records || []); }, []);
    document.getElementById("overviewEnabled").textContent = tasks.filter(function (task) { return task.status === "enabled"; }).length;
    document.getElementById("overviewSuccess").textContent = records.filter(function (record) { return record.status === "success"; }).length;
    document.getElementById("overviewFailed").textContent = records.filter(function (record) { return record.status === "failed"; }).length;
    document.getElementById("overviewPending").textContent = tasks.filter(function (task) { return task.status === "enabled" && task.nextRun && task.nextRun.slice(0, 10) === dateKey(new Date()); }).length;
  }

  window.renderTaskList = function () {
    const keyword = appliedKeyword;
    const type = document.getElementById("taskTypeFilter").value;
    const status = document.getElementById("taskStatusFilter").value;
    const result = document.getElementById("taskResultFilter").value;
    const filtered = tasks.filter(function (task) {
      const latest = latestRecord(task);
      const taskType = task.skill ? "skill" : "general";
      return (!keyword || [task.name, task.prompt].some((text) => String(text ?? "").toLowerCase().includes(keyword))) &&
        (type === "all" || taskType === type) &&
        (status === "all" || task.status === status) &&
        (result === "all" || (latest ? latest.status : "none") === result);
    });
    document.getElementById("taskTableBody").innerHTML = filtered.map(function (task) {
      const latest = latestRecord(task);
      const latestStatus = latest ? latest.status : "none";
      const isSkill = !!task.skill;
      const nextText = task.status === "paused" ? "已暂停调度" : task.status === "ended" ? "任务已结束" : displayDateTime(task.nextRun);
      return '<tr><td><div class="task-name-cell"><span class="task-type-icon ' + (isSkill ? "skill" : "") + '">' + SVG[isSkill ? "skill" : "query"] + '</span><div class="task-name-copy"><button type="button" onclick="openTaskWorkspace(\'' + task.id + '\')" title="' + escapeHTML(task.name) + '">' + keywordHighlight.html(task.name, keyword) + '</button><span title="' + escapeHTML(task.prompt) + '">' + keywordHighlight.excerptHTML(task.prompt, keyword, 32) + "</span></div></div></td>" +
        "<td><strong>" + escapeHTML(task.theme) + '</strong><span class="cell-secondary">' + escapeHTML(skillLabel(task)) + "</span></td>" +
        '<td><div class="task-plan"><strong>' + escapeHTML(scheduleLabel(task)) + '</strong><span class="cell-secondary">北京时间</span></div></td>' +
        '<td><span class="task-badge ' + task.status + '">' + statusLabel(task.status) + "</span></td><td><strong>" + escapeHTML(nextText) + "</strong></td>" +
        '<td><div class="task-last"><strong>' + (latest ? displayDateTime(latest.startedAt) : "—") + '</strong><span class="last-result ' + latestStatus + '">' + resultLabel(latestStatus) + "</span></div></td>" +
        `<td><div class="sq-row-tools">
          <button type="button" class="sq-row-action" data-sq-icon="trial" onclick="trialTask('${task.id}')">试运行</button>
          <button type="button" class="sq-row-action" data-sq-icon="view" onclick="openTaskWorkspace('${task.id}')">查看</button>
          <button type="button" class="sq-row-action" data-sq-icon="edit" onclick="openTaskWorkspace('${task.id}', 'edit')">编辑</button>
          ${task.status === "ended" ? "" : `<button type="button" class="sq-row-action" data-sq-icon="${task.status === 'enabled' ? 'pause' : 'resume'}" data-sq-tone="${task.status === 'enabled' ? 'warning' : 'positive'}" onclick="toggleTaskStatus('${task.id}')">${task.status === 'enabled' ? '暂停' : '恢复'}</button>`}
          <button type="button" class="sq-row-action" data-sq-icon="trash" onclick="confirmDeleteTask('${task.id}')">删除</button>
        </div></td></tr>`;
    }).join("");
    document.getElementById("taskEmpty").classList.toggle("hidden", filtered.length > 0);
    document.getElementById("taskCountText").textContent = "共 " + filtered.length + " 条任务";
    renderOverview();
  };

  window.resetTaskFilters = function () {
    document.getElementById("taskKeyword").value = "";
    ["taskTypeFilter", "taskStatusFilter", "taskResultFilter"].forEach(function (id) { document.getElementById(id).value = "all"; });
    applyTaskQuery();
  };

  function applyTaskQuery() {
    appliedKeyword = document.getElementById("taskKeyword").value.trim().toLowerCase();
    window.renderTaskList();
  }

  function updateWorkspaceDirtyState(dirty) {
    workspaceDirty = dirty;
    document.getElementById('workspaceResetBtn').classList.toggle('hidden', !dirty || workspaceMode !== 'edit');
    document.getElementById('stfSave').disabled = workspaceMode === 'edit' && !dirty;
    if (workspaceMode === 'edit') {
      document.getElementById('workspaceSubtitle').textContent = dirty
        ? '配置已有修改，保存后将应用于后续运行。' : '保存后的配置将应用于后续运行。';
    }
  }

  function renderWorkspaceSummary(task) {
    const latest = task ? latestRecord(task) : null;
    document.getElementById("summaryStatus").textContent = task ? statusLabel(task.status) : "尚未创建";
    document.getElementById("summaryNextRun").textContent = task ? (task.nextRun ? displayDateTime(task.nextRun) : task.status === "paused" ? "已暂停调度" : "暂无后续计划") : "保存后计算";
    document.getElementById("summaryLatestRun").textContent = latest ? displayDateTime(latest.startedAt) + " · " + resultLabel(latest.status) : "尚未执行";
    document.getElementById("summaryCreatedAt").textContent = task ? displayDateTime(task.createdAt) : "保存后生成";
  }

  function renderWorkspaceHeader(task) {
    const isNew = !task;
    document.querySelector('.workspace-actions').classList.toggle('hidden', workspaceMode !== 'edit');
    ["workspaceDeleteBtn", "workspaceTrialBtn"].forEach(function (id) { document.getElementById(id).classList.toggle("hidden", isNew); });
    const toggle = document.getElementById("workspaceToggleBtn");
    toggle.classList.toggle("hidden", isNew || task?.status === "ended");
    if (!isNew && task.status !== "ended") {
      const enabled = task.status === "enabled";
      toggle.dataset.sqIcon = enabled ? "pause" : "resume";
      toggle.dataset.sqTone = enabled ? "warning" : "positive";
      toggle.textContent = enabled ? "暂停任务" : "恢复任务";
    }
    const recordsTab = document.getElementById("taskRecordsTab");
    recordsTab.disabled = isNew;
    recordsTab.classList.toggle("is-disabled", isNew);
    recordsTab.title = isNew ? "创建任务后可查看执行记录" : "查看执行记录";
  }

  function renderRecords(task) {
    const records = task?.records || [];
    document.getElementById("detailRecordCount").textContent = records.length;
    const status = document.getElementById("recordStatusFilter").value;
    const trigger = document.getElementById("recordTriggerFilter").value;
    const startDate = document.getElementById("recordStartDate").value;
    const endDate = document.getElementById("recordEndDate").value;
    const filtered = records.filter(function (record) {
      const recordDate = String(record.startedAt || "").slice(0, 10);
      return (status === "all" || record.status === status) &&
        (trigger === "all" || record.trigger === trigger) &&
        (!startDate || recordDate >= startDate) &&
        (!endDate || recordDate <= endDate);
    });
    const pageSize = Number(document.getElementById("recordPageSize").value || 10);
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    currentRecordPage = Math.min(Math.max(currentRecordPage, 1), totalPages);
    const pageRecords = filtered.slice((currentRecordPage - 1) * pageSize, currentRecordPage * pageSize);

    document.getElementById("recordTableBody").innerHTML = pageRecords.map(function (record) {
      const resultText = record.error || record.summary || (record.status === "running" ? "正在新的智能问数会话中执行任务。" : "本次运行没有生成结果。");
      return '<tr><td><strong>' + escapeHTML(displayDateTime(record.startedAt)) + '</strong></td><td>' + escapeHTML(record.trigger) + '</td><td><span class="record-status ' + record.status + '">' + resultLabel(record.status) + '</span></td><td>' + escapeHTML(record.duration || "—") + '</td><td><p title="' + escapeHTML(resultText) + '">' + escapeHTML(resultText) + '</p></td><td><button type="button" class="sq-row-action" data-sq-icon="chat" onclick="openTaskRecordConversation(\'' + task.id + "','" + record.id + '\')">打开会话</button></td></tr>';
    }).join("");
    document.getElementById("recordEmpty").classList.toggle("hidden", filtered.length > 0);
    document.querySelector(".record-table").classList.toggle("hidden", filtered.length === 0);
    document.getElementById("recordCountText").textContent = "共 " + filtered.length + " 条记录";
    document.getElementById("recordPrevBtn").disabled = currentRecordPage <= 1;
    document.getElementById("recordNextBtn").disabled = currentRecordPage >= totalPages;
    document.getElementById("recordPageNumbers").innerHTML = Array.from({ length: totalPages }, function (_, index) {
      const page = index + 1;
      return '<button type="button" class="' + (page === currentRecordPage ? "active" : "") + '" onclick="goToRecordPage(' + page + ')">' + page + "</button>";
    }).join("");
  }

  function clearRecordFilters() {
    document.getElementById("recordStatusFilter").value = "all";
    document.getElementById("recordTriggerFilter").value = "all";
    document.getElementById("recordStartDate").value = "";
    document.getElementById("recordEndDate").value = "";
    currentRecordPage = 1;
  }

  window.resetRecordFilters = function () {
    clearRecordFilters();
    renderRecords(getTask(currentTaskId));
  };

  window.changeRecordPage = function (offset) {
    currentRecordPage += Number(offset) || 0;
    renderRecords(getTask(currentTaskId));
  };

  window.goToRecordPage = function (page) {
    currentRecordPage = Number(page) || 1;
    renderRecords(getTask(currentTaskId));
  };

  window.switchWorkspaceTab = function (tab) {
    if (tab === "records" && (!currentTaskId || !RolePermissionStore.check("biz.tasks.records"))) return;
    currentWorkspaceTab = tab === "records" ? "records" : "config";
    const records = currentWorkspaceTab === "records";
    const configTab = document.getElementById("taskConfigTab");
    const recordsTab = document.getElementById("taskRecordsTab");
    configTab.classList.toggle("active", !records);
    recordsTab.classList.toggle("active", records);
    configTab.setAttribute("aria-selected", String(!records));
    recordsTab.setAttribute("aria-selected", String(records));
    document.getElementById("taskConfigPanel").classList.toggle("hidden", records);
    document.getElementById("taskRecordsPanel").classList.toggle("hidden", !records);
    if (records) renderRecords(getTask(currentTaskId));
    document.querySelector('#scheduledTaskFormModal .schedule-form-body').scrollTop = 0;
  };

  function populateWorkspace(task, mode = workspaceMode) {
    currentTaskId = task?.id || null;
    workspaceMode = mode;
    form.open({
      mode, initial: task || {},
      onChange: updateWorkspaceDirtyState,
      onEdit() {
        window.switchWorkspaceTab('config');
        populateWorkspace(getTask(currentTaskId), 'edit');
      },
      onClose() {
        currentTaskId = null;
        workspaceDirty = false;
      },
      onSave(updated) {
        if (!RolePermissionStore.check(task ? "biz.tasks.edit" : "biz.tasks.create")) return;
        if (task) {
          const index = tasks.findIndex(item => item.id === task.id);
          if (index < 0) return showToast('任务已删除，请返回列表查看');
          tasks[index] = { ...updated, records: tasks[index].records };
        } else tasks.unshift(updated);
        saveTasks();
        window.AuditTrail?.log("定时任务", task ? "修改" : "新增", "保存任务「" + updated.name + "」");
        window.renderTaskList();
        showToast(task ? '任务配置已保存' : '定时任务已创建');
      }
    });
    renderWorkspaceHeader(task);
    renderWorkspaceSummary(task);
    renderRecords(task);
    updateWorkspaceDirtyState(false);
  }

  window.openNewTask = function () {
    if (!RolePermissionStore.check("biz.tasks.create")) return;
    clearRecordFilters();
    populateWorkspace(null, 'create');
    window.switchWorkspaceTab('config');
  };

  window.openTaskWorkspace = function (taskId, mode = 'view') {
    if (mode === "edit" && !RolePermissionStore.check("biz.tasks.edit")) return;
    const task = getTask(taskId);
    if (!task) return;
    clearRecordFilters();
    populateWorkspace(task, mode);
    window.switchWorkspaceTab('config');
  };

  window.resetWorkspaceChanges = function () {
    const task = getTask(currentTaskId);
    if (!task) return;
    populateWorkspace(task, 'edit');
    showToast('已取消未保存的修改');
  };

  function skillAvailable(task) {
    if (!task.skill) return true;
    const store = window.SkillCatalogStore;
    return !!store && store.load().some(function (item) {
      return (item.id === task.skillId || item.name === task.skill) && item.enabled !== false && store.isReady(item);
    });
  }

  window.trialTask = function (taskId) {
    if (!RolePermissionStore.check("biz.tasks.trial")) return;
    const task = getTask(taskId);
    if (!task) return;
    if (!skillAvailable(task)) { showToast("当前技能已停用或存在待确认内容，请先修改任务"); return; }
    const record = { id: uid("trial"), trigger: "试运行", status: "running", plannedAt: dateTimeText(new Date()), startedAt: dateTimeText(new Date()), endedAt: "", duration: "执行中", conversationId: uid("conversation"), taskSnapshot: taskStore.taskSnapshot(task) };
    task.records = task.records || [];
    task.records.unshift(record);
    saveTasks();
    taskStore.send({ mode: "trial", taskId: task.id, recordId: record.id, conversationId: record.conversationId, ...record.taskSnapshot });
    goTo("smart-query.html");
  };

  window.trialCurrentTask = function () {
    if (!currentTaskId) return;
    if (workspaceDirty) { showToast("请先保存当前修改，再进行试运行"); return; }
    window.trialTask(currentTaskId);
  };

  window.toggleTaskStatus = function (taskId) {
    const task = getTask(taskId);
    if (!task || task.status === "ended") return;
    const resume = task.status !== "enabled";
    if (!RolePermissionStore.check(resume ? "biz.tasks.resume" : "biz.tasks.pause")) return;
    openTaskConfirm({
      title: resume ? "确认恢复任务？" : "确认暂停任务？",
      text: resume
        ? "恢复“" + task.name + "”后，将按原执行计划继续自动调度。"
        : "暂停“" + task.name + "”后，将停止后续自动调度，已有执行记录不受影响。",
      actionIcon: resume ? "resume" : "pause",
      actionText: resume ? "确认恢复" : "确认暂停",
      actionTone: resume ? "positive" : "warning",
      action: function () {
        task.status = resume ? "enabled" : "paused";
        window.AuditTrail?.log("定时任务", resume ? "恢复" : "暂停", (resume ? "恢复" : "暂停") + task.name);
        const next = window.ScheduledTaskForm.nextRun(task);
        task.nextRun = task.status === "enabled" && next ? window.ScheduledTaskForm.dateTimeText(next) : "";
        saveTasks();
        window.closeTaskConfirm();
        window.renderTaskList();
        if (currentTaskId === task.id) populateWorkspace(task);
        showToast(task.status === "enabled" ? "任务已恢复" : "任务已暂停");
      }
    });
  };

  window.toggleCurrentTaskStatus = function () {
    if (!currentTaskId) return;
    if (workspaceDirty) { showToast("请先保存当前修改，再调整任务状态"); return; }
    window.toggleTaskStatus(currentTaskId);
  };

  function openTaskConfirm(options) {
    document.getElementById("confirmTitle").textContent = options.title;
    document.getElementById("confirmText").textContent = options.text;
    const actionButton = document.getElementById("confirmActionBtn");
    actionButton.dataset.sqIcon = options.actionIcon;
    actionButton.dataset.sqTone = options.actionTone || "";
    actionButton.textContent = options.actionText;
    actionButton.className = options.actionClass || "primary-btn";
    pendingConfirmAction = options.action;
    actionButton.onclick = function () { if (pendingConfirmAction) pendingConfirmAction(); };
    document.getElementById("confirmMask").classList.remove("hidden");
    document.getElementById("confirmModal").classList.remove("hidden");
  }

  window.confirmDeleteTask = function (taskId) {
    if (!RolePermissionStore.check("biz.tasks.delete")) return;
    const task = getTask(taskId);
    if (!task) return;
    openTaskConfirm({
      title: "确认删除任务？",
      text: "删除“" + task.name + "”后将停止后续调度并移除执行记录。",
      actionIcon: "trash",
      actionText: "确认删除",
      actionClass: "danger-btn",
      action: function () {
      tasks = tasks.filter(function (item) { return item.id !== taskId; });
      window.AuditTrail?.log("定时任务", "删除", "删除任务「" + task.name + "」");
      saveTasks();
      window.closeTaskConfirm();
      if (currentTaskId === taskId) form.close();
      window.renderTaskList();
      showToast("任务已删除");
      }
    });
  };

  window.deleteCurrentTask = function () { if (currentTaskId) window.confirmDeleteTask(currentTaskId); };
  window.closeTaskConfirm = function () {
    pendingConfirmAction = null;
    document.getElementById("confirmMask").classList.add("hidden");
    document.getElementById("confirmModal").classList.add("hidden");
  };

  window.openTaskRecordConversation = function (taskId, recordId) {
    if (!RolePermissionStore.check("biz.tasks.session")) return;
    const task = getTask(taskId);
    const record = task && (task.records || []).find(function (item) { return item.id === recordId; });
    if (!task || !record) return;
    taskStore.send({
      ...record.taskSnapshot,
      mode: "record", taskId: task.id, recordId: record.id,
      conversationId: record.conversationId, record: record
    });
    goTo("smart-query.html");
  };

  function bindEvents() {
    ["taskTypeFilter", "taskStatusFilter", "taskResultFilter"].forEach(function (id) {
      document.getElementById(id).addEventListener("change", applyTaskQuery);
    });
    document.getElementById("taskQuery").addEventListener("click", applyTaskQuery);
    document.getElementById("taskKeyword").addEventListener("keydown", function (event) {
      if (event.key === "Enter" && !event.isComposing) applyTaskQuery();
    });
    ["recordStatusFilter", "recordTriggerFilter", "recordStartDate", "recordEndDate"].forEach(function (id) {
      document.getElementById(id).addEventListener("change", function () {
        currentRecordPage = 1;
        renderRecords(getTask(currentTaskId));
      });
    });
    document.getElementById("recordPageSize").addEventListener("change", function () {
      currentRecordPage = 1;
      renderRecords(getTask(currentTaskId));
    });
  }

  function init() {
    loadTasks();
    bindEvents();
    window.renderTaskList();
  }

  window.addEventListener("pageshow", function (event) {
    if (!event.persisted) return;
    loadTasks();
    window.renderTaskList();
    if (currentTaskId) {
      const task = getTask(currentTaskId);
      if (!task) form.close();
      else if (!workspaceDirty) {
        populateWorkspace(task);
        window.switchWorkspaceTab(currentWorkspaceTab);
      }
    }
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
