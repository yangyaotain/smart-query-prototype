(function () {
  'use strict';
  const Store = window.SkillCatalogStore, UI = window.SkillWorkflowUI, IO = window.SkillTemplateIO;
  const runtimeId = sessionStorage.getItem(Store.runtimeKey);
  window.addEventListener('pageshow', () => {
    if (sessionStorage.getItem(Store.runtimeKey) !== runtimeId) location.replace('knowledge-skill.html');
    else if (skill) {
      const latest = Store.load().find((item) => item.id === id);
      if (!latest || latest.analysisJob || latest.contentVersion !== openedContentVersion) location.replace('knowledge-skill.html');
    }
  });
  const Attachments = window.QueryAttachments;
  const { esc, button, message } = UI;
  const $ = (id) => document.getElementById(id);
  const id = new URLSearchParams(location.search).get('id');
  const names = { metric: '指标', chart: '图表', analysis: '自定义' };
  let skill, draft, selectedId, dirty = false, busy = false, documentReady = false;
  let activeSqlId = '';
  const positionedSqlInputs = new WeakSet();
  let singleTest = null, globalTest = null, lastGlobalTestStatus = '';
  let aiRun = null, aiFailure = null;
  let lockedConfigControls = [];
  const aiComposerDrafts = new Map();
  const aiQuestions = new WeakMap();
  const aiReplies = new WeakMap();
  const questionClock = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const executionRuns = new Map();
  const stopIcon = 'M7 7h10v10H7z';
  let searchTerm = '';
  let failurePanel = null, failureSearchTerm = '';
  let drawingMode = false, drag = null;
  let outlineEntries = [], activeOutlineId = '', outlineOpen = true, outlineFrame = null;
  const missingAnchors = new Set();
  const fail = (e) => { message(e); };
  function createExecutionControl(kind) {
    return { id: `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, kind, stopRequested: false, waits: new Set() };
  }
  function waitForExecution(milliseconds, control) {
    return new Promise((resolve) => {
      if (!control) { setTimeout(() => resolve(true), milliseconds); return; }
      if (control.stopRequested) { resolve(false); return; }
      const pending = { timer: null, finish: null };
      pending.finish = (completed) => {
        if (!control.waits.has(pending)) return;
        control.waits.delete(pending); clearTimeout(pending.timer); resolve(completed);
      };
      pending.timer = setTimeout(() => pending.finish(true), milliseconds);
      control.waits.add(pending);
    });
  }
  function requestExecutionStop(control) {
    if (!control || control.stopRequested) return false;
    control.stopRequested = true;
    [...control.waits].forEach((pending) => pending.finish(false));
    return true;
  }
  try { skill = Store.load().find((s) => s.id === id); } catch (e) { fail(e); }
  const openedContentVersion = skill?.contentVersion;
  if (!skill || skill.parseStatus !== 'completed' || skill.analysisJob) {
    $('swWorkbench').innerHTML = '<div class="sw-empty">当前技能不存在或模板尚未解析完成，请返回列表查看。</div>';
    return;
  }
  if (skill.enabled) {
    $('swWorkbench').innerHTML = '<div class="sw-empty">当前技能已启用，请先返回列表停用后再修改内容配置。</div>';
    return;
  }
  function updateSkill(mutate) {
    return Store.update(id, (current) => {
      if (current.enabled) throw new Error('技能已启用，请先停用后再修改内容配置。');
      if (current.analysisJob) throw new Error('技能正在重新分析，请完成后返回列表查看。');
      if (current.contentVersion !== openedContentVersion) throw new Error('内容已重新分析，请返回列表打开最新配置。');
      mutate(current);
    });
  }
  function promptParameters() {
    return (skill.testParams || []).filter((parameter) => (parameter.usage || []).includes('业务端变量'));
  }
  function promptParameterNode(key) {
    return [...$('swTestPrompt').querySelectorAll('[data-test-param]')].find((node) => node.dataset.testParam === key);
  }
  function promptParameterValues(key) {
    return [...$('swTestPrompt').querySelectorAll('[data-test-param]')].filter((node) => node.dataset.testParam === key)
      .map((node) => {
        const value = node.textContent.replace(/\u00a0/g, ' ').trim();
        return value === node.dataset.placeholder ? '' : value;
      }).filter(Boolean);
  }
  function createTestSkillTag() {
    const tag = document.createElement('span');
    tag.className = 'sw-context-skill-tag'; tag.dataset.skillTag = skill.id; tag.contentEditable = 'false'; tag.textContent = skill.name;
    return tag;
  }
  function ensureTestSkillTag() {
    const editor = $('swTestPrompt');
    if (!editor.querySelector('[data-skill-tag]')) editor.insertBefore(createTestSkillTag(), editor.firstChild);
  }
  function parameterValue(parameter) {
    if (!(parameter.usage || []).includes('业务端变量')) return String(parameter.value ?? '').trim();
    return promptParameterValues(parameter.key)[0] || '';
  }
  function readTestQuestion() {
    const editor = $('swTestPrompt');
    const readNode = (node) => {
      if (node.nodeType === Node.TEXT_NODE) return node.nodeValue || '';
      if (node.nodeType !== Node.ELEMENT_NODE || node.matches('[data-skill-tag]')) return '';
      if (node.tagName === 'BR') return '\n';
      const content = [...node.childNodes].map(readNode).join('');
      return /^(DIV|P)$/.test(node.tagName) ? `${content}\n` : content;
    };
    return [...editor.childNodes].map(readNode).join('').replace(/\u00a0/g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  function params() {
    return Store.parameterSettings(skill.testParams, parameterValue, readTestQuestion());
  }
  function missingTestParams() {
    return promptParameters().filter((parameter) => parameter.required && !parameterValue(parameter));
  }
  function renderTestParamStatus(markInvalid = false) {
    const missing = missingTestParams();
    $('swTestPrompt').querySelectorAll('[data-test-param]').forEach((node) => {
      const value = String(node.textContent || '').replace(/\u00a0/g, ' ').trim();
      const invalid = markInvalid && missing.some((parameter) => parameter.key === node.dataset.testParam);
      node.classList.toggle('is-filled', !!value && value !== node.dataset.placeholder);
      node.classList.toggle('is-missing', invalid);
      node.setAttribute('aria-invalid', String(invalid));
    });
    $('swTestPromptState').textContent = missing.length ? `待补充 ${missing.length} 个变量` : '当前提问可用于测试';
    $('swTestPromptState').classList.toggle('is-incomplete', missing.length > 0);
  }
  function updateTestParamLock() {
    const editor = $('swTestPrompt'), locked = busy || !!globalTest;
    editor.contentEditable = String(!locked);
    editor.classList.toggle('is-disabled', locked);
    editor.setAttribute('aria-disabled', String(locked));
  }
  function renderTestContext() {
    const editor = $('swTestPrompt'), text = String(skill.userPrompt || '');
    editor.replaceChildren();
    editor.appendChild(createTestSkillTag());
    const pattern = /【([^【】\r\n]+)】/g;
    let cursor = 0, match;
    while ((match = pattern.exec(text))) {
      if (match.index > cursor) editor.appendChild(document.createTextNode(text.slice(cursor, match.index)));
      const label = match[1].trim();
      const parameter = promptParameters().find((item) => item.label === label);
      const variable = document.createElement('span');
      variable.className = 'sw-context-variable'; variable.dataset.testParam = parameter?.key || '';
      variable.dataset.placeholder = label; variable.title = label;
      variable.textContent = parameter?.value || label;
      variable.classList.toggle('is-filled', !!parameter?.value);
      editor.appendChild(variable);
      cursor = pattern.lastIndex;
    }
    if (cursor < text.length) editor.appendChild(document.createTextNode(text.slice(cursor)));
    if (!text) editor.appendChild(document.createTextNode('请在基本信息中配置业务端预置提示词'));
    $('swTestParamError').classList.add('hidden');
    renderTestParamStatus();
    if (!missingTestParams().length) $('swTestPromptState').textContent = '使用业务端预置提示词';
    updateTestParamLock();
  }
  function validateTestParams() {
    const conflict = promptParameters().find(({ key }) => new Set(promptParameterValues(key)).size > 1);
    if (conflict) {
      $('swTestParamError').textContent = '请让同一变量「' + conflict.label + '」的填写值保持一致。';
      $('swTestParamError').classList.remove('hidden');
      return false;
    }
    const missing = missingTestParams();
    if (!missing.length) { $('swTestParamError').classList.add('hidden'); renderTestParamStatus(); return true; }
    const labels = missing.map((parameter) => parameter.label).join('、');
    $('swTestParamError').textContent = `请先填写：${labels}`;
    $('swTestParamError').classList.remove('hidden');
    renderTestParamStatus(true);
    (promptParameterNode(missing[0].key) || $('swTestPrompt')).focus();
    message(`请先填写提问变量“${missing[0].label}”。`);
    return false;
  }
  function settingsText(settings) {
    const values = Object.entries(settings.variables || {}).filter(([, value]) => value).map(([label, value]) => `${label} ${value}`);
    return values.length ? values.join('，') : '未设置测试参数';
  }
  function setupResize() {
    const workbench = $('swWorkbench'), handle = $('swResizeHandle'), value = $('swResizeValue');
    const storageKey = 'smart-query-skill-content-split-v1';
    let ratio = 0.57;
    try {
      const stored = Number(localStorage.getItem(storageKey));
      if (stored >= 0.3 && stored <= 0.7) ratio = stored;
    } catch (_) { /* Use the default split when browser storage is unavailable. */ }
    function apply(nextRatio, persist = false) {
      if (innerWidth <= 1000) return;
      const width = workbench.getBoundingClientRect().width;
      if (!width) return;
      const compact = innerWidth <= 1250;
      const minPreview = compact ? 330 : 380, minConfig = compact ? 360 : 395;
      const reserved = 24;
      const left = Math.max(minPreview, Math.min(width - minConfig - reserved, width * nextRatio));
      ratio = left / width;
      workbench.style.setProperty('--sw-preview-width', `${left}px`);
      handle.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
      if (handle.classList.contains('is-dragging')) value.textContent = `预览 ${Math.round(ratio * 100)}% · 配置 ${100 - Math.round(ratio * 100)}%`;
      if (persist) try { localStorage.setItem(storageKey, String(ratio)); } catch (_) { /* The current split remains usable. */ }
    }
    handle.addEventListener('pointerdown', (event) => {
      if (innerWidth <= 1000 || event.button !== 0) return;
      event.preventDefault(); handle.classList.add('is-dragging'); document.body.classList.add('sw-resizing');
      value.textContent = `预览 ${Math.round(ratio * 100)}% · 配置 ${100 - Math.round(ratio * 100)}%`;
      handle.setPointerCapture?.(event.pointerId);
    });
    handle.addEventListener('pointermove', (event) => {
      if (!handle.classList.contains('is-dragging') || !handle.hasPointerCapture?.(event.pointerId)) return;
      const rect = workbench.getBoundingClientRect();
      apply((event.clientX - rect.left) / rect.width);
    });
    function finish(event) {
      if (!handle.classList.contains('is-dragging')) return;
      if (handle.hasPointerCapture?.(event.pointerId)) handle.releasePointerCapture(event.pointerId);
      handle.classList.remove('is-dragging'); document.body.classList.remove('sw-resizing'); apply(ratio, true);
      value.textContent = '左右拖动调整宽度';
    }
    handle.addEventListener('pointerup', finish);
    handle.addEventListener('pointercancel', finish);
    handle.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || innerWidth <= 1000) return;
      event.preventDefault();
      const width = workbench.getBoundingClientRect().width || 1;
      apply(ratio + (event.key === 'ArrowLeft' ? -24 : 24) / width, true);
    });
    window.addEventListener('resize', () => apply(ratio));
    apply(ratio);
  }
  function numberedOutline(source) {
    if (!Array.isArray(source) || !source.length) return [];
    const base = Math.max(1, Math.min(...source.map((entry) => Number(entry.level) || 1)));
    const counters = Array(10).fill(0);
    let previousLevel = 1;
    return source.map((entry, index) => {
      const requested = Math.max(1, Math.min(9, (Number(entry.level) || base) - base + 1));
      const level = Math.min(requested, previousLevel + 1);
      counters[level] += 1;
      counters.fill(0, level + 1);
      previousLevel = level;
      return { ...entry, id: entry.id || `outline-${index + 1}`, level, number: counters.slice(1, level + 1).join('.') };
    });
  }
  function outlineTree(entries) {
    const roots = [], stack = [];
    entries.forEach((entry) => {
      const node = { ...entry, children: [] };
      while (stack.length >= entry.level) stack.pop();
      (stack.length ? stack[stack.length - 1].children : roots).push(node);
      stack.push(node);
    });
    return roots;
  }
  function outlineNodes(nodes) {
    return `<ul class="sw-outline-list">${nodes.map((node) => {
      const children = node.children.length ? `<button type="button" class="sw-outline-toggle" data-sq-tip data-outline-toggle aria-expanded="true" aria-label="收起${esc(node.text)}的下级标题"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9l5 5 5-5"/></svg></button>` : '<span class="sw-outline-toggle-placeholder"></span>';
      const label = /^(?:\d+(?:\.\d+)*[.、]?|第[一二三四五六七八九十百]+章)\s*/.test(node.text) ? node.text : `${node.number}. ${node.text}`;
      return `<li class="sw-outline-node" data-outline-node="${esc(node.id)}" data-level="${node.level}"><div class="sw-outline-node-row">${children}<button type="button" class="sw-outline-item" data-outline-id="${esc(node.id)}" title="${esc(label)}"><span>${esc(label)}</span></button></div>${node.children.length ? outlineNodes(node.children) : ''}</li>`;
    }).join('')}</ul>`;
  }
  function setOutlineOpen(open, persist = false) {
    outlineOpen = !!open && outlineEntries.length > 0;
    $('swPreviewBody').classList.toggle('is-outline-open', outlineOpen);
    $('swOutline').setAttribute('aria-hidden', String(!outlineOpen));
    $('swOutlineOpen').classList.toggle('hidden', outlineOpen || !outlineEntries.length);
    if (persist) try { localStorage.setItem('smart-query-word-outline-open-v1', outlineOpen ? '1' : '0'); } catch (_) { /* The current outline state remains usable. */ }
  }
  function renderOutline() {
    outlineEntries = numberedOutline(skill.outline);
    $('swPreviewBody').classList.toggle('is-outline-empty', !outlineEntries.length);
    $('swOutlineTree').innerHTML = outlineEntries.length ? outlineNodes(outlineTree(outlineEntries)) : '';
    setOutlineOpen(outlineOpen);
    updateOutlineActive();
  }
  function outlineTarget(entry) {
    if (!entry) return null;
    return skill.reportTemplate.source === 'sample'
      ? $('swDocument').querySelector(`.sw-word-page[data-page="${Number(entry.page)}"]`)
      : $('swDocument').querySelector(`[data-outline-id="${CSS.escape(entry.id)}"]`);
  }
  function activateOutline(id) {
    if (!id || id === activeOutlineId) return;
    activeOutlineId = id;
    $('swOutlineTree').querySelectorAll('[data-outline-id]').forEach((item) => {
      const active = item.dataset.outlineId === id;
      item.classList.toggle('is-active', active);
      if (active) item.setAttribute('aria-current', 'location'); else item.removeAttribute('aria-current');
    });
    const active = $('swOutlineTree').querySelector(`[data-outline-id="${CSS.escape(id)}"]`);
    if (outlineOpen && active) {
      const tree = $('swOutlineTree'), top = active.offsetTop, bottom = top + active.offsetHeight;
      if (top < tree.scrollTop) tree.scrollTop = Math.max(0, top - 8);
      else if (bottom > tree.scrollTop + tree.clientHeight) tree.scrollTop = bottom - tree.clientHeight + 8;
    }
  }
  function updateOutlineActive() {
    if (!outlineEntries.length || !documentReady) return;
    const scroll = $('swDocumentScroll'), scrollRect = scroll.getBoundingClientRect();
    const threshold = scrollRect.top + Math.min(120, scrollRect.height * .2);
    let current = outlineEntries.find((entry) => outlineTarget(entry));
    outlineEntries.forEach((entry) => {
      const target = outlineTarget(entry);
      if (target && target.getBoundingClientRect().top <= threshold) current = entry;
    });
    if (current) activateOutline(current.id);
  }
  function anchorImportedOutline() {
    const blocks = [...$('swDocument').querySelectorAll('p,h1,h2,h3,h4,h5,h6')];
    let cursor = 0;
    outlineEntries.forEach((entry) => {
      const wanted = entry.text.replace(/\s+/g, ' ').trim();
      let target = null;
      for (let index = cursor; index < blocks.length; index++) {
        const actual = blocks[index].textContent.replace(/\s+/g, ' ').trim();
        if (actual === wanted || actual.endsWith(wanted)) { target = blocks[index]; cursor = index + 1; break; }
      }
      if (target) target.dataset.outlineId = entry.id;
    });
  }
  function setupOutline() {
    try { outlineOpen = localStorage.getItem('smart-query-word-outline-open-v1') !== '0'; } catch (_) { outlineOpen = true; }
    $('swOutlineClose').onclick = () => setOutlineOpen(false, true);
    $('swOutlineOpen').onclick = () => setOutlineOpen(true, true);
    $('swOutlineTree').onclick = (event) => {
      const toggle = event.target.closest('[data-outline-toggle]');
      if (toggle) {
        const node = toggle.closest('.sw-outline-node'), collapsed = node.classList.toggle('is-collapsed');
        toggle.setAttribute('aria-expanded', String(!collapsed));
        toggle.setAttribute('aria-label', `${collapsed ? '展开' : '收起'}${outlineEntries.find((entry) => entry.id === node.dataset.outlineNode)?.text || '当前标题'}的下级标题`);
        return;
      }
      const item = event.target.closest('[data-outline-id]');
      if (!item) return;
      if (drawingMode) setDrawingMode(false);
      const entry = outlineEntries.find((candidate) => candidate.id === item.dataset.outlineId), target = outlineTarget(entry);
      if (!target) return message('当前标题在 Word 预览中尚未匹配位置。');
      activateOutline(entry.id);
      target.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'auto' });
    };
    $('swDocumentScroll').addEventListener('scroll', () => {
      if (outlineFrame !== null) return;
      outlineFrame = requestAnimationFrame(() => { outlineFrame = null; updateOutlineActive(); });
    }, { passive: true });
  }
  function isPartConfirmed(part) {
    return !!part.confirmed && !(dirty && part.id === selectedId);
  }
  function renderConfirmationStats() {
    const confirmed = skill.parts.filter(isPartConfirmed).length;
    const unconfirmed = skill.parts.length - confirmed;
    $('swConfirmedCount').textContent = String(confirmed);
    $('swUnconfirmedCount').textContent = String(unconfirmed);
    $('swLocateConfirmed').disabled = !documentReady || busy || !confirmed;
    $('swLocateUnconfirmed').disabled = !documentReady || busy || !unconfirmed;
  }
  function renderHeader() {
    $('swSkillName').textContent = skill.name;
    $('swSkillName').title = skill.name;
    $('swTotalCount').textContent = `共 ${skill.parts.length} 项`;
    $('swTypeCounts').innerHTML = Object.entries(names).map(([type, label]) => `<span class="is-${type}">${label} ${skill.parts.filter((p) => p.type === type).length}</span>`).join('');
    renderConfirmationStats();
    renderConfirmAll(); renderFailureTrigger();
  }
  function confirmationIssue(part, settings, parts = skill.parts) {
    if (missingAnchors.has(part.id)) return 'anchor';
    if (!part.result) return 'untested';
    if (!part.result.ok) return 'failed';
    if (part.result.stale || part.result.signature !== Store.signature(part, settings, parts)) return 'stale';
    return '';
  }
  function confirmationSummary() {
    const settings = params();
    const issues = { anchor: 0, untested: 0, failed: 0, stale: 0 };
    skill.parts.forEach((part) => {
      const issue = confirmationIssue(part, settings);
      if (issue) issues[issue] += 1;
    });
    const confirmed = skill.parts.filter(isPartConfirmed).length;
    const blockers = Object.values(issues).reduce((sum, count) => sum + count, 0);
    return { settings, issues, blockers, confirmed, remaining: skill.parts.length - confirmed, total: skill.parts.length };
  }
  function confirmationDisabledReason(summary) {
    if (globalTest) return '全局测试仍在执行，请完成后再确认';
    if (busy) return '当前操作正在执行，请稍候';
    if (!summary.total) return '当前没有可确认的内容项';
    if (!documentReady) return 'Word 原文预览尚未就绪';
    if (dirty) return '请先保存当前配置并重新测试';
    const missing = missingTestParams();
    if (missing.length) return `请先填写提问变量：${missing.map((parameter) => parameter.label).join('、')}`;
    if (summary.issues.anchor) return `还有 ${summary.issues.anchor} 项原文位置尚未匹配`;
    if (summary.issues.failed) return `还有 ${summary.issues.failed} 项测试未通过`;
    if (summary.issues.stale) return `还有 ${summary.issues.stale} 项测试结果已过期`;
    if (summary.issues.untested) return `还有 ${summary.issues.untested} 项尚未测试`;
    if (!summary.remaining) return '所有内容已确认';
    return '确认全部配置项的最新测试结果';
  }
  function renderConfirmAll() {
    const confirmButton = $('swConfirmAll'), confirmText = $('swConfirmAllText');
    if (!confirmButton || !confirmText) return;
    const summary = confirmationSummary();
    const ready = !busy && !globalTest && documentReady && !dirty && !missingTestParams().length && !summary.blockers && summary.remaining > 0;
    confirmButton.disabled = !ready;
    confirmText.textContent = !summary.remaining && !summary.blockers ? '已全部确认' : '全部确认';
    confirmButton.title = confirmationDisabledReason(summary);
  }
  function globalFailureEntry(part, settings = params()) {
    const meta = skill.lastGlobalTest;
    if (!meta?.failedIds?.includes(part.id)) return null;
    const validResult = !(dirty && part.id === selectedId) && part.result && !part.result.stale && part.result.signature === Store.signature(part, settings, skill.parts);
    if (validResult && part.result.ok) return null;
    const trace = executionRuns.get(part.id) || part.result?.trace;
    const failedStep = trace?.steps?.find((step) => step.status === 'error');
    const pending = !validResult;
    return {
      part,
      state: pending ? 'pending' : 'failed',
      step: pending ? '配置已变化' : failedStep?.label || '执行校验',
      reason: pending ? '配置已修改，请重新测试并确认结果。' : part.result?.error || failedStep?.detail || '测试执行失败，请查看执行过程。'
    };
  }
  function globalFailures() {
    const settings = params();
    return (skill.lastGlobalTest?.failedIds || []).map((partId) => skill.parts.find((part) => part.id === partId)).filter(Boolean).map((part) => globalFailureEntry(part, settings)).filter(Boolean);
  }
  function globalRunRecord(run, status) {
    return {
      runId: run.id, status, total: run.total, completed: run.done, passed: run.passed, failed: run.failed, skipped: run.skipped,
      failedIds: [...run.failedIds], startedAt: run.startedAt, finishedAt: status === 'running' ? '' : new Date().toISOString()
    };
  }
  function storedGlobalTestStatus(meta = skill.lastGlobalTest) {
    if (!meta) return '';
    // Each batch saves its results and progress together, including the final batch.
    if (meta.status === 'running' && !(meta.total > 0 && meta.completed === meta.total)) return '上次全局测试未正常结束，请重新执行。';
    if (meta.status === 'interrupted') return '全局测试中断，请重新执行。';
    const resolved = meta.failed > 0 && !meta.failedIds?.length ? ' · 失败项已处理' : '';
    if (meta.status === 'stopped') return `全局测试已停止 · 完成 ${meta.completed}/${meta.total} · 成功 ${meta.passed} · 未执行 ${Math.max(0, meta.total - meta.completed)}${meta.skipped ? ` · ${meta.skipped} 项配置已变化` : ''}${resolved}`;
    return `全局测试完成 · 成功 ${meta.passed}${meta.failed ? ` · 失败 ${meta.failed}` : ''}${meta.skipped ? ` · ${meta.skipped} 项配置已变化` : ''}${resolved}`;
  }
  function closeFailurePanel() {
    if (!failurePanel) return;
    const { host, outside, keyboard, position } = failurePanel;
    host.remove(); document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', keyboard); document.removeEventListener('scroll', position, true); window.removeEventListener('resize', position);
    failurePanel = null; $('swFailureTrigger').setAttribute('aria-expanded', 'false');
  }
  function positionFailurePanel() {
    if (!failurePanel) return;
    const trigger = $('swFailureTrigger'), host = failurePanel.host, rect = trigger.getBoundingClientRect();
    const width = Math.min(460, innerWidth - 24), height = host.offsetHeight;
    const left = Math.max(12, Math.min(innerWidth - width - 12, rect.right - width));
    const above = rect.top - height - 8, top = above >= 12 ? above : Math.min(innerHeight - height - 12, rect.bottom + 8);
    host.style.left = `${left}px`; host.style.top = `${Math.max(12, top)}px`;
  }
  function failurePanelSignature(entries = globalFailures()) {
    return JSON.stringify([failureSearchTerm, entries.map(({ part, state, step, reason }) => [part.id, state, step, reason])]);
  }
  function syncFailurePanelSelection(ensureVisible = false) {
    if (!failurePanel) return;
    let active = null;
    failurePanel.host.querySelectorAll('[data-failure-id]').forEach((row) => {
      const selected = row.dataset.failureId === selectedId;
      row.classList.toggle('is-active', selected);
      if (selected) active = row;
    });
    if (ensureVisible && active) active.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'auto' });
  }
  function locateGlobalFailure(partId, ensureListVisible = false) {
    const entry = globalFailures().find((failure) => failure.part.id === partId);
    if (!entry) return;
    const trace = executionRuns.get(partId) || (entry.part.result?.trace ? Store.clone(entry.part.result.trace) : null);
    if (trace) { trace.expanded = true; executionRuns.set(partId, trace); }
    selectPart(partId, true);
    if (selectedId !== partId) return;
    const mark = $('swDocument').querySelector(`[data-part-id="${CSS.escape(partId)}"]`);
    if (mark) { mark.classList.remove('is-failure-located'); void mark.offsetWidth; mark.classList.add('is-failure-located'); setTimeout(() => mark.classList.remove('is-failure-located'), 1200); }
    syncFailurePanelSelection(ensureListVisible);
  }
  function renderFailurePanel() {
    if (!failurePanel) return;
    const previousList = failurePanel.host.querySelector('.sw-failure-list');
    const previousScrollTop = previousList ? previousList.scrollTop : failurePanel.scrollTop || 0;
    const focusedFailureId = document.activeElement?.closest?.('[data-failure-id]')?.dataset.failureId || '';
    const searchFocused = document.activeElement?.matches?.('#swFailureSearch input') || false;
    const entries = globalFailures();
    if (!entries.length) { closeFailurePanel(); return; }
    const term = failureSearchTerm.trim().toLowerCase();
    const filtered = term ? entries.filter(({ part, step, reason }) => `${part.name} ${names[part.type]} ${step} ${reason}`.toLowerCase().includes(term)) : entries;
    const rowMarkup = filtered.length ? filtered.map(({ part, state, step, reason }, index) => `<button type="button" class="sw-failure-item ${part.id === selectedId ? 'is-active' : ''}" data-failure-id="${esc(part.id)}"><span class="sw-failure-item-main"><span class="sw-failure-item-title"><span class="sw-failure-type">${keywordHighlight.html(names[part.type], term)}</span><strong>${keywordHighlight.html(part.name, term)}</strong><span class="sw-failure-state ${state === 'pending' ? 'is-pending' : ''}">${state === 'pending' ? '待重测' : '测试失败'}</span></span><span class="sw-failure-item-meta">${part.anchor?.page ? `第 ${part.anchor.page} 页 · ` : ''}${keywordHighlight.html(step, term)}</span><span class="sw-failure-item-error" title="${esc(reason)}">${keywordHighlight.excerptHTML(reason, term, 48)}</span></span><span class="sw-failure-item-locate"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>定位查看</span></button>`).join('') : '<div class="sw-failure-empty">没有匹配的失败项</div>';
    const searchMarkup = entries.length > 10 ? `<form class="sw-failure-search" id="swFailureSearch"><input type="search" value="${esc(failureSearchTerm)}" placeholder="输入配置项名称或失败原因" aria-label="搜索失败项"><button type="submit" class="secondary-btn sw-button"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>搜索</button></form>` : '';
    failurePanel.host.innerHTML = `<div class="sw-failure-popover-head"><div><strong>全局测试失败项</strong><small>${entries.length} 项待处理${filtered.length !== entries.length ? ` · 当前显示 ${filtered.length} 项` : ''}</small></div><div class="sw-failure-popover-nav"><button type="button" class="ghost-btn sw-button" data-failure-prev ${filtered.length ? '' : 'disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>上一项</button><button type="button" class="ghost-btn sw-button" data-failure-next ${filtered.length ? '' : 'disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>下一项</button><button type="button" class="ghost-btn sw-button" data-failure-close aria-label="关闭失败项列表"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>关闭</button></div></div>${searchMarkup}<div class="sw-failure-list">${rowMarkup}</div>`;
    const list = failurePanel.host.querySelector('.sw-failure-list');
    list.scrollTop = previousScrollTop; failurePanel.scrollTop = previousScrollTop;
    failurePanel.host.querySelectorAll('[data-failure-id]').forEach((row) => { row.onclick = () => locateGlobalFailure(row.dataset.failureId); });
    const move = (offset) => { if (!filtered.length) return; const activeIndex = filtered.findIndex(({ part }) => part.id === selectedId); const index = activeIndex < 0 ? offset > 0 ? 0 : filtered.length - 1 : (activeIndex + offset + filtered.length) % filtered.length; locateGlobalFailure(filtered[index].part.id, true); };
    failurePanel.host.querySelector('[data-failure-prev]').onclick = () => move(-1);
    failurePanel.host.querySelector('[data-failure-next]').onclick = () => move(1);
    failurePanel.host.querySelector('[data-failure-close]').onclick = closeFailurePanel;
    const search = failurePanel.host.querySelector('#swFailureSearch');
    if (search) search.onsubmit = (event) => { event.preventDefault(); failureSearchTerm = search.querySelector('input').value.trim(); list.scrollTop = 0; failurePanel.scrollTop = 0; renderFailurePanel(); failurePanel?.host.querySelector('#swFailureSearch input')?.focus(); };
    const focusTarget = focusedFailureId ? failurePanel.host.querySelector(`[data-failure-id="${CSS.escape(focusedFailureId)}"]`) : searchFocused ? failurePanel.host.querySelector('#swFailureSearch input') : null;
    if (focusTarget) { try { focusTarget.focus({ preventScroll: true }); } catch (_) { focusTarget.focus(); } list.scrollTop = previousScrollTop; }
    failurePanel.signature = failurePanelSignature(entries);
    positionFailurePanel();
  }
  function openFailurePanel() {
    if (failurePanel || !globalFailures().length || globalTest || busy) return;
    const host = document.createElement('section'); host.className = 'sw-failure-popover'; host.setAttribute('role', 'dialog'); host.setAttribute('aria-label', '全局测试失败项'); document.body.append(host);
    const outside = (event) => { if (failurePanel && !host.contains(event.target) && !$('swFailureTrigger').contains(event.target)) closeFailurePanel(); };
    const keyboard = (event) => { if (event.key === 'Escape') closeFailurePanel(); };
    const position = () => positionFailurePanel();
    failurePanel = { host, outside, keyboard, position }; failureSearchTerm = ''; $('swFailureTrigger').setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', outside, true); document.addEventListener('keydown', keyboard); document.addEventListener('scroll', position, true); window.addEventListener('resize', position);
    renderFailurePanel();
  }
  function renderFailureTrigger() {
    const trigger = $('swFailureTrigger'), triggerText = $('swFailureTriggerText');
    if (!trigger || !triggerText) return;
    const failures = globalFailures();
    trigger.classList.toggle('hidden', !failures.length);
    trigger.disabled = !!globalTest || busy;
    triggerText.textContent = `失败 ${failures.length} 项`;
    trigger.title = failures.length ? `查看并定位 ${failures.length} 个待处理失败项` : '';
    if (!failures.length) closeFailurePanel();
    else if (failurePanel) {
      if (failurePanel.signature !== failurePanelSignature(failures)) renderFailurePanel();
      else syncFailurePanelSelection(false);
    }
  }
  function renderTestAction() {
    const button = $('swRun'), buttonText = $('swRunText');
    if (!button || !buttonText) return;
    const stopping = !!singleTest;
    button.classList.toggle('is-stop-action', stopping);
    button.dataset.sqIcon = stopping ? 'stop' : 'play';
    buttonText.textContent = stopping ? singleTest.stopRequested ? '正在停止…' : '停止测试' : globalTest ? '全局测试中' : '测试';
    button.disabled = stopping ? singleTest.stopRequested : busy || !!globalTest || !draft;
    const missing = missingTestParams();
    button.title = stopping ? singleTest.stopRequested ? '正在停止当前测试' : '停止当前内容项测试' : globalTest ? '全局测试执行期间不能单独测试' : missing.length ? `请先填写提问变量：${missing.map((parameter) => parameter.label).join('、')}` : '使用当前提问执行当前内容项';
  }
  function renderGlobalTest() {
    const button = $('swRunAll'), buttonText = $('swRunAllText'), statusText = $('swGlobalTestStatus');
    if (!button || !buttonText || !statusText) return;
    if (globalTest) {
      button.classList.add('is-stop-action');
      button.dataset.sqIcon = 'stop';
      buttonText.textContent = globalTest.stopRequested ? '正在停止…' : '停止全局测试';
      statusText.textContent = `已完成 ${globalTest.done}/${globalTest.total} · 成功 ${globalTest.passed} · 失败 ${globalTest.failed}`;
      button.disabled = globalTest.stopRequested;
      button.title = globalTest.stopRequested ? '正在停止全局测试' : '停止本次全局测试';
    } else {
      button.classList.remove('is-stop-action');
      button.dataset.sqIcon = 'play';
      buttonText.textContent = '全局测试';
      statusText.textContent = lastGlobalTestStatus || storedGlobalTestStatus();
      button.disabled = busy || !skill.parts.length;
      const missing = missingTestParams();
      button.title = missing.length ? `请先填写提问变量：${missing.map((parameter) => parameter.label).join('、')}` : '使用当前提问执行全部内容项';
    }
    updateTestParamLock();
    renderTestAction();
    renderConfirmAll();
    renderFailureTrigger();
  }
  function executionSteps(part, settings) {
    if (part.type === 'metric') return [
      { label: '读取当前标注配置', detail: `指标：${part.name}` },
      { label: '解析提示词与查询参数', detail: settingsText(settings) },
      { label: '校验 SQL 与字段映射', detail: `检查回填字段 ${part.field || 'value'}` },
      { label: '执行数据查询', detail: executionDestination(part) },
      { label: '格式化指标结果', detail: `按提示词处理单位和数值格式` }
    ];
    if (part.type === 'chart') return [
      { label: '读取当前标注配置', detail: `图表：${part.name}` },
      { label: '解析提示词与查询参数', detail: settingsText(settings) },
      { label: '校验并执行 SQL', detail: executionDestination(part) },
      { label: '整理图表数据', detail: '按提示词处理排序和展示数量' },
      { label: '生成图表预览', detail: '按提示词生成图表类型、坐标轴和展示样式' }
    ];
    const date = Store.usesGenerationDate(part);
    let source = { label: '识别所需业务内容', detail: '根据提示词识别已配置的指标和图表结果' };
    if (Store.hasAnalysisSql(part)) source = { label: '校验并模拟执行 SQL', detail: Store.analysisQueries(part).map((query) => `${query.name} · ${executionDestination(query)}`).join('；') };
    else if (date) source = { label: '读取报告生成时间', detail: `本次测试值 ${settings.generatedAt}` };
    return [
      { label: '读取当前标注配置', detail: `自定义：${part.name}` },
      { label: '解析提示词与测试参数', detail: `已读取 ${part.prompt.length} 字提示词；${settingsText(settings)}` },
      source,
      date && !Store.hasAnalysisSql(part) ? { label: '生成日期内容', detail: '按提示词指定格式转换日期' } : { label: '生成文字内容', detail: '依据统一提示词及各指标值生成分析建议' },
      { label: '检查输出格式', detail: date ? '保持原文档位置与格式，仅替换内容' : '检查长度和内容完整性' }
    ];
  }
  function createExecution(part, settings, state = 'queued') {
    return { status: state, startedAt: null, durationMs: 0, expanded: state === 'running', steps: executionSteps(part, settings).map((step) => ({ ...step, status: 'waiting' })) };
  }
  function durationText(milliseconds) {
    if (!milliseconds) return '';
    return milliseconds < 1000 ? `${milliseconds} 毫秒` : `${(milliseconds / 1000).toFixed(1)} 秒`;
  }
  function executionDelays(part, mode = 'single') {
    if (mode === 'global') return [90, 120, 140, 220, 130];
    const full = Store.usesGenerationDate(part) ? [350, 550, 450, 650, 450]
      : part.type === 'metric' ? [400, 750, 850, 1400, 600]
        : part.type === 'chart' ? [450, 800, 1000, 1200, 850]
          : [450, 850, 850, 1800, 700];
    return full;
  }
  function failureStep(trace, error) {
    const text = String(error?.message || error || '执行失败');
    const pattern = /SQL|SELECT|FROM|参数|字段|查询/.test(text) ? /SQL|查询/ : /提示词|名称|主题/.test(text) ? /提示词|配置/ : /日期|时间/.test(text) ? /日期|时间/ : /生成|格式/;
    const index = trace.steps.findIndex((step) => pattern.test(step.label));
    return index >= 0 ? index : trace.steps.length - 1;
  }
  function enrichExecution(trace, part, result) {
    if (!result?.ok) return;
    const analysisSql = Store.hasAnalysisSql(part);
    if (analysisSql) trace.steps[2].detail = result.queryResults.map((query, index) => `${query.name} ${query.text} · ${executionDestination(Store.analysisQueries(part)[index])}`).join('；');
    if (Store.usesGenerationDate(part)) {
      if (!analysisSql) trace.steps[2].detail = `已读取 ${new Date(result.at).toLocaleString('zh-CN', { hour12: false })}`;
      trace.steps[3].detail = `生成结果：${result.text}`;
    } else if (part.type === 'metric') {
      trace.steps[3].detail = `${executionDestination(part)} · 返回 ${result.rows.length} 条数据`;
      trace.steps[4].detail = `生成结果：${result.text}`;
    } else if (part.type === 'chart') {
      trace.steps[2].detail = `${executionDestination(part)} · 返回 ${result.rows.length} 条数据`;
      trace.steps[3].detail = `已整理 ${result.rows.length} 个图表数据点`;
    } else {
      trace.steps[3].detail = `已生成 ${result.text.length} 字内容`;
      trace.steps[4].detail = '输出内容校验通过';
    }
  }
  function executionTraceMarkup({ state, title, meta, open, icon, steps }) {
    const stepMarks = { success: '✓', error: '!', stopped: '■' };
    return `<details class="sw-trace is-${state}" ${open ? 'open' : ''}>
      <summary><span class="sw-trace-summary-icon" aria-hidden="true">${icon}</span><span class="sw-trace-summary-text">${title}</span><span class="sw-trace-summary-meta">${meta}</span><svg class="sw-trace-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>
      <div class="sw-trace-body">${steps.map((step, index) => `<div class="sw-trace-step is-${step.status}"><span class="sw-trace-step-icon" aria-hidden="true">${step.status === 'waiting' ? index + 1 : stepMarks[step.status] || ''}</span><div><strong>${esc(step.label)}</strong>${step.detail ? `<small>${esc(step.detail)}</small>` : ''}</div></div>`).join('')}</div>
    </details>`;
  }
  function renderExecutionTrace() {
    const host = $('swTestStatus');
    if (!draft) { host.innerHTML = ''; return; }
    const trace = executionRuns.get(draft.id) || draft.result?.trace;
    if (!trace) { host.innerHTML = ''; return; }
    const resultStale = dirty || draft.result?.stale || (draft.result && draft.result.signature !== Store.signature(draft, params(), skill.parts));
    const state = resultStale && !['running', 'queued', 'stopped', 'cancelled'].includes(trace.status) ? 'stale' : trace.status;
    const completed = trace.steps.filter((step) => step.status === 'success').length;
    const failedIndex = trace.steps.findIndex((step) => step.status === 'error');
    const titles = { queued: '等待 AI 执行', running: 'AI 正在执行', success: 'AI 执行完成', error: 'AI 执行失败', stale: '上次 AI 执行过程已失效', stopped: 'AI 执行已停止', cancelled: '本次全局测试未执行' };
    const meta = state === 'queued' || state === 'cancelled' ? `共 ${trace.steps.length} 个步骤` : state === 'running' || state === 'stopped' ? `${completed}/${trace.steps.length} 个步骤${trace.durationMs ? ` · ${durationText(trace.durationMs)}` : ''}` : state === 'error' ? `第 ${failedIndex + 1} 步 · ${durationText(trace.durationMs)}` : `${trace.steps.length} 个步骤${trace.durationMs ? ` · ${durationText(trace.durationMs)}` : ''}`;
    const open = trace.expanded ?? (state === 'running' || state === 'error');
    const summaryIcon = state === 'success' ? '✓' : state === 'error' || state === 'stale' ? '!' : state === 'stopped' || state === 'cancelled' ? '■' : '';
    host.innerHTML = executionTraceMarkup({ state, title: titles[state] || '执行过程', meta, open, icon: summaryIcon, steps: trace.steps });
    host.querySelector('details').addEventListener('toggle', (event) => { trace.expanded = event.currentTarget.open; });
  }
  async function executePart(part, settings, parts, mode = 'single', control) {
    const queued = executionRuns.get(part.id);
    const trace = queued?.status === 'queued' ? queued : createExecution(part, settings);
    executionRuns.set(part.id, trace);
    trace.status = 'running'; trace.mode = mode; trace.runId = control?.id || ''; trace.startedAt = Date.now(); trace.durationMs = 0; trace.expanded = true;
    trace.steps.forEach((step) => { step.status = 'waiting'; });
    let result, error;
    try { result = Store.runDemo(part, settings, parts); }
    catch (caught) { error = caught; result = { ok: false, error: caught.message, params: settings, signature: Store.signature(part, settings, parts) }; }
    enrichExecution(trace, part, result);
    const failedAt = error ? failureStep(trace, error) : -1;
    const delays = executionDelays(part, mode);
    for (let index = 0; index < trace.steps.length; index += 1) {
      const step = trace.steps[index];
      if (failedAt >= 0 && index > failedAt) { step.status = 'skipped'; continue; }
      step.status = 'running';
      if (selectedId === part.id) renderExecutionTrace();
      const completed = await waitForExecution(delays[index], control);
      if (!completed) {
        step.status = 'stopped'; step.detail = '已响应停止操作，本步骤未完成';
        trace.steps.slice(index + 1).forEach((next) => { if (next.status === 'waiting') next.status = 'skipped'; });
        trace.durationMs = Date.now() - trace.startedAt; trace.status = 'stopped'; trace.expanded = true;
        if (selectedId === part.id) renderExecutionTrace();
        return { stopped: true, trace: Store.clone(trace) };
      }
      if (index === failedAt) { step.status = 'error'; step.detail = error.message; break; }
      step.status = 'success';
      if (selectedId === part.id) renderExecutionTrace();
    }
    trace.durationMs = Date.now() - trace.startedAt;
    trace.status = error ? 'error' : 'success'; trace.expanded = !!error;
    result.mode = mode; result.runId = control?.id || '';
    result.trace = Store.clone(trace);
    const queries = part.type === 'analysis' ? Store.analysisQueries(part) : [part];
    window.AuditStore?.skillTest(skill, part, queries, result, trace.durationMs);
    if (selectedId === part.id) renderExecutionTrace();
    return result;
  }
  function renderIndex() {
    const matches = searchMatches();
    const index = matches.findIndex((p) => p.id === selectedId);
    $('swSearchStatus').textContent = !searchTerm ? '' : !matches.length ? '无匹配标注' : index >= 0 ? `${index + 1} / ${matches.length} 处` : `共 ${matches.length} 处`;
  }
  function searchMatches() {
    return searchTerm ? skill.parts.filter((p) => `${p.name} ${p.sourceText}`.toLowerCase().includes(searchTerm)) : [];
  }
  function searchDocument(event) {
    event.preventDefault();
    if (busy) return message('当前操作正在执行，请稍候。');
    if (!saveDraft()) return;
    const nextTerm = $('swPartSearch').value.trim().toLowerCase();
    const repeated = nextTerm === searchTerm;
    searchTerm = nextTerm;
    const matches = searchMatches();
    if (matches.length) {
      const current = repeated ? matches.findIndex((p) => p.id === selectedId) : -1;
      selectPart(matches[(current + 1) % matches.length].id);
    } else { renderIndex(); syncMarks(); }
  }
  function syncMarks() {
    $('swDocument').querySelectorAll('[data-part-id]').forEach((el) => {
      const part = skill.parts.find((p) => p.id === el.dataset.partId);
      if (!part) {
        if (el.tagName === 'BUTTON') el.remove();
        else el.replaceWith(...el.childNodes);
        return;
      }
      const confirmed = isPartConfirmed(part);
      const trackedFailure = globalFailureEntry(part);
      const failed = !!trackedFailure && trackedFailure.state === 'failed';
      const failurePending = !!trackedFailure && trackedFailure.state === 'pending';
      el.classList.toggle('is-selected', part?.id === selectedId);
      el.classList.toggle('is-confirmed', !!confirmed);
      el.classList.toggle('is-failed', failed);
      el.classList.toggle('is-failure-pending', failurePending);
      el.classList.toggle('is-search-match', !!searchTerm && `${part?.name} ${part?.sourceText}`.toLowerCase().includes(searchTerm));
      el.dataset.markType = names[part.type];
      el.dataset.markSymbol = failed ? '!' : confirmed ? '✓' : '○';
      el.dataset.markLabel = `${names[part.type]} · ${failed ? '测试失败' : failurePending ? '待重新测试' : confirmed ? '已确认' : '未确认'}`;
      el.title = `${names[part.type]}：${part.name} · ${failed ? `测试失败 · ${trackedFailure.reason}` : failurePending ? '配置已修改，待重新测试' : confirmed ? '已确认' : '未确认'}`;
      el.setAttribute('aria-label', el.title);
    });
  }
  function field(label, key, value, options = {}) {
    const control = options.select ? `<select data-field="${key}">${options.select.map((v) => `<option value="${esc(v)}" ${v === value ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>` : options.textarea ? `<textarea data-field="${key}" rows="${options.rows || 4}" maxlength="6000">${esc(value)}</textarea>` : `<input data-field="${key}" value="${esc(value)}" ${options.number ? 'type="number" min="0" max="6" step="1"' : 'maxlength="100"'}>`;
    return `<label class="sw-field">${label}${control}</label>`;
  }
  function activeSqlQuery() {
    const queries = Store.analysisQueries(draft);
    if (!queries.some((query) => query.id === activeSqlId)) activeSqlId = queries[0]?.id || '';
    return queries.find((query) => query.id === activeSqlId);
  }
  function currentSqlQuery() {
    return draft.type === 'analysis' ? activeSqlQuery() : draft;
  }
  function databaseLabel(theme) {
    return theme?.database ? `${theme.database.name} · ${theme.database.type}` : '';
  }
  function executionDestination(query) {
    const theme = Store.executionTheme(query);
    return theme?.database ? `${theme.name} · ${databaseLabel(theme)}` : '等待配置执行主题和库';
  }
  function executionFields(query) {
    const themes = Store.executionThemeOptions(skill);
    const disabled = (theme) => theme.status === 'disabled' || !theme.database;
    const themeLabel = (theme) => `${theme.name}${theme.status === 'disabled' ? '（已禁用）' : !theme.database ? '（未绑定执行库）' : ''}`;
    let picker;
    if (themes.length > 10) {
      const options = themes.map((theme) => `<button type="button" data-execution-choice="${esc(theme.id)}" data-execution-search-text="${esc(`${theme.name} ${databaseLabel(theme)}`)}" ${disabled(theme) ? 'disabled' : ''}>${UI.icon('document')}<span>${esc(themeLabel(theme))}</span></button>`).join('');
      picker = `<details class="sw-execution-dropdown" data-execution-dropdown>
        <summary aria-labelledby="swExecutionThemeLabel swExecutionThemeValue" aria-describedby="swExecutionHint"><span id="swExecutionThemeValue" data-execution-value></span></summary>
        <div class="sw-execution-options">
          <input type="search" data-execution-search aria-label="搜索执行主题" placeholder="搜索主题或执行库">
          <div class="sw-execution-list">${options}<p class="sw-help" data-execution-empty hidden>没有匹配的执行主题</p></div>
        </div>
      </details>`;
    } else {
      const options = themes.map((theme) => `<option value="${esc(theme.id)}" ${theme.id === query.executionThemeId ? 'selected' : ''} ${disabled(theme) ? 'disabled' : ''}>${esc(themeLabel(theme))}</option>`).join('');
      picker = `<select data-execution-theme aria-labelledby="swExecutionThemeLabel" aria-describedby="swExecutionHint" aria-required="true">
        <option value="" data-execution-placeholder disabled>请选择执行主题</option>${options}
      </select>`;
    }
    return `<div class="sw-sql-execution" data-execution-fields>
      <div class="sw-field"><span id="swExecutionThemeLabel">执行主题 <em>*</em></span>${picker}</div>
      <label class="sw-field">执行库<input data-execution-database readonly placeholder="随执行主题自动带出"></label>
      <p class="sw-help" id="swExecutionHint" data-execution-hint></p>
    </div>`;
  }
  function refreshExecutionFields(rebuild = false) {
    let controls = $('swConfigFields').querySelector('[data-execution-fields]');
    const query = draft && currentSqlQuery();
    if (!controls || !query) return;
    if (rebuild) {
      controls.outerHTML = executionFields(query);
      controls = $('swConfigFields').querySelector('[data-execution-fields]');
    }
    const theme = Store.executionTheme(query);
    const placeholder = query.executionThemeId && !theme ? '原执行主题已失效' : '请选择执行主题';
    const select = controls.querySelector('[data-execution-theme]');
    if (select) {
      select.querySelector('[data-execution-placeholder]').textContent = placeholder;
      select.value = theme?.id || '';
    }
    const value = controls.querySelector('[data-execution-value]');
    if (value) {
      value.textContent = theme?.name || placeholder;
      controls.querySelectorAll('[data-execution-choice]').forEach((option) => {
        option.setAttribute('aria-pressed', String(option.dataset.executionChoice === theme?.id));
      });
    }
    const database = controls.querySelector('[data-execution-database]');
    database.value = database.title = databaseLabel(theme);
    controls.querySelector('[data-execution-hint]').textContent = theme?.status === 'disabled' ? '当前主题已禁用，请重新选择。'
      : theme && !theme.database ? '当前主题未绑定执行库，请重新选择。'
      : theme ? query.executionThemeManual ? '执行库由所选主题带出，仅可在技能适用范围内调整。' : 'AI 已在技能适用范围内推荐执行主题，可手动调整。'
      : String(query.sql || '').trim() ? '请在技能适用范围内为当前 SQL 选择执行主题。' : '未匹配到所选主题的数据，请补充 SQL 并选择范围内的执行主题。';
  }
  function setExecutionTheme(themeId) {
    const query = currentSqlQuery();
    if (!query || query.executionThemeId === themeId) return;
    if (!Store.executionThemeOptions(skill).some((theme) => theme.id === themeId && theme.status !== 'disabled' && theme.database)) return message('请选择技能适用范围内的可用执行主题。');
    query.executionThemeId = themeId;
    query.executionThemeManual = true;
    refreshExecutionFields();
    markConfigDirty();
  }
  function analysisSqlMarkup() {
    const queries = Store.analysisQueries(draft), active = activeSqlQuery();
    return `<div class="sw-sql-heading"><span>SQL 配置（选填）<small>共 ${queries.length} 项</small></span>${button('plus', '新增 SQL', 'data-sql-query-action="add"', 'secondary-btn')}</div>` +
      (active ? `<div class="sw-sql-tabs" role="tablist" aria-label="指标 SQL">${queries.map((query) => `<div class="sw-sql-tab-item" role="presentation"><button type="button" class="sw-sql-tab sw-button ${query.id === activeSqlId ? 'is-active' : ''}" id="swSqlTab-${esc(query.id)}" role="tab" aria-controls="swSqlQueryPanel" aria-selected="${query.id === activeSqlId}" tabindex="${query.id === activeSqlId ? 0 : -1}" data-sql-query-id="${esc(query.id)}" title="${esc(query.name || '未命名 SQL')}（双击修改名称）">${UI.icon('document')}<span>${esc(query.name || '未命名 SQL')}</span></button><button type="button" class="sw-sql-tab-delete" data-delete-sql-id="${esc(query.id)}" aria-label="删除 ${esc(query.name || '未命名 SQL')}" data-sq-tip>${UI.icon('close')}</button></div>`).join('')}</div>
        <div class="sw-sql-query-panel" id="swSqlQueryPanel" role="tabpanel" aria-labelledby="swSqlTab-${esc(active.id)}">${sqlQueryEditor(active)}</div>` : '<div class="sw-sql-empty">暂未配置 SQL，将按提示词生成内容。点击“新增 SQL”添加指标查询。</div>') +
      '<p class="sw-help">每个 Tab 独立查询，下方提示词统一分析全部指标。示例使用报告月份和组织范围；成交项目数沿用一行一项目的示例口径。</p>';
  }
  function sqlQueryEditor(query) {
    return executionFields(query) + window.SmartQuerySqlEditor.render({ value: query.sql, bind: 'analysisSql', minLines: 6, ariaLabel: `${query.name || '当前指标'} SQL`, placeholder: '编写查询语句，使用 AS value 返回指标值' }) + sqlVariableHelp();
  }
  function sqlVariableHelp() {
    const variables = skill.promptVariables.map(({ label }) => button('plus',
      esc(label), 'data-sql-variable="' + esc(label) + '"', 'secondary-btn'));
    return '<div class="sw-sql-help"><p>用 <code>${变量名}</code> 引用业务端预置提示词变量。先在 SQL 框内定位光标，再点击变量插入。变量外无需加引号。</p>' +
      (variables.length ? '<div class="sw-prompt-variables" role="group" aria-label="插入 SQL 变量">' + variables.join('') + '</div>'
        : '<p>当前技能还没有可用变量，可在「基本信息 → 业务端预置提示词」中添加。</p>') +
      '</div>';
  }
  function activateSqlQuery(queryId) {
    const query = draft.sqlQueries.find((item) => item.id === queryId);
    if (!query) return;
    activeSqlId = query.id;
    $('swAnalysisSql').querySelectorAll('[data-sql-query-id]').forEach((tab) => {
      const selected = tab.dataset.sqlQueryId === queryId;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected)); tab.tabIndex = selected ? 0 : -1;
    });
    const panel = $('swSqlQueryPanel');
    panel.setAttribute('aria-labelledby', `swSqlTab-${query.id}`);
    panel.innerHTML = sqlQueryEditor(query);
    refreshExecutionFields();
  }
  function beginSqlTabRename(tab) {
    if (busy || tab.parentElement.querySelector('[data-sql-rename-id]')) return;
    const query = draft.sqlQueries.find((item) => item.id === tab.dataset.sqlQueryId);
    if (!query) return;
    const input = document.createElement('input');
    input.type = 'text'; input.className = 'sw-sql-tab-name'; input.maxLength = 40;
    input.value = query.name; input.dataset.sqlRenameId = query.id;
    input.setAttribute('aria-label', '修改指标名称');
    tab.hidden = true; tab.after(input); input.focus(); input.select();
  }
  function finishSqlTabRename(input, cancel = false) {
    const tab = input.parentElement?.querySelector('[data-sql-query-id]');
    if (!tab) return;
    const query = draft?.sqlQueries?.find((item) => item.id === input.dataset.sqlRenameId);
    const name = input.value.trim();
    let changed = false;
    if (query && !cancel && !busy && name !== query.name) {
      const duplicate = draft.sqlQueries.some((item) => item.id !== query.id && item.name.trim() === name);
      if (!name) message('指标名称不能为空，已保留原名称。');
      else if (duplicate) message('指标名称重复，已保留原名称。');
      else {
        query.name = name;
        tab.querySelector('span').textContent = name; tab.title = `${name}（双击修改名称）`;
        tab.parentElement.querySelector('[data-delete-sql-id]').setAttribute('aria-label', `删除 ${name}`);
        $('swSqlQueryPanel').querySelector('.sq-sql-input')?.setAttribute('aria-label', `${activeSqlQuery().name} SQL`);
        changed = true;
      }
    }
    delete input.dataset.sqlRenameId; input.remove(); tab.hidden = false;
    if (changed) {
      Store.syncExecutionTheme(query, draft, true);
      if (query.id === activeSqlId) refreshExecutionFields();
      markConfigDirty();
    }
  }
  function renderAnalysisSql() {
    $('swAnalysisSql').innerHTML = analysisSqlMarkup();
    refreshExecutionFields();
  }
  function markConfigDirty() {
    dirty = true;
    status(); renderResult(); syncMarks(); renderHeader();
  }
  function deleteSqlQuery(queryId) {
    const query = draft.sqlQueries.find((item) => item.id === queryId);
    if (!query) return;
    const partId = draft.id;
    const { host, close } = UI.modal('删除 SQL', '删除后，分析将使用其余 SQL 的查询结果。', `<p>确认删除指标查询“${esc(query.name || '未命名 SQL')}”？</p><p class="sw-help">删除全部 SQL 后将恢复仅通过提示词生成内容。</p>`, button('close', '取消', 'data-close') + button('trash', '确认删除', 'id="swDeleteSqlConfirm"', 'primary-btn sq-danger-confirm'));
    host.querySelector('#swDeleteSqlConfirm').onclick = () => {
      if (busy || draft?.id !== partId) { close(); return; }
      const index = draft.sqlQueries.findIndex((item) => item.id === queryId);
      if (index < 0) { close(); return; }
      draft.sqlQueries.splice(index, 1);
      if (activeSqlId === queryId) activeSqlId = draft.sqlQueries[Math.min(index, draft.sqlQueries.length - 1)]?.id || '';
      renderAnalysisSql(); markConfigDirty(); close();
      ($('swAnalysisSql').querySelector('[aria-selected="true"]') || $('swAnalysisSql').querySelector('[data-sql-query-action="add"]')).focus();
    };
  }
  function renderFields() {
    if (!draft) return;
    $('swPartType').className = `sw-type is-${draft.type}`;
    $('swPartType').textContent = `标注对象 · ${names[draft.type]}${draft.anchor?.page ? ` · 第 ${draft.anchor.page} 页` : ''}`;
    $('swPartTitle').textContent = draft.name;
    $('swPartTitle').title = draft.name;
    const sqlEditor = window.SmartQuerySqlEditor.render({
      value: draft.sql,
      bind: 'sql',
      minLines: 6,
      ariaLabel: draft.type === 'analysis' ? '当前内容 SQL（选填）' : '当前内容 SQL',
      placeholder: draft.type === 'analysis' ? '请输入 SQL，留空时沿用提示词生成流程' : undefined
    });
    $('swConfigFields').innerHTML = (draft.type === 'analysis' ? `<div class="sw-field sw-analysis-sql" id="swAnalysisSql">${analysisSqlMarkup()}</div>` : `<div class="sw-field"><span>SQL 配置</span>${executionFields(draft)}${sqlEditor}${sqlVariableHelp()}</div>`) +
      field('提示词', 'prompt', draft.prompt, { textarea: true, rows: draft.type === 'analysis' ? 7 : draft.type === 'chart' ? 9 : 5 });
    refreshExecutionFields();
    $('swAIInput').dataset.example = draft.type === 'metric' ? '例如：排除已取消的订单' : draft.type === 'chart' ? '例如：按成交金额降序展示前 10 项' : Store.usesGenerationDate(draft) ? '例如：将生成日期改为 YYYY-MM-DD 格式' : '例如：重点解释节资率下降，控制在 200 字以内';
    syncAIComposer();
    renderChat(); renderResult(); status();
  }
  function status() {
    if (!draft) return;
    const confirmed = draft.confirmed && !dirty;
    const currentResult = draft.result && !draft.result.stale && draft.result.signature === Store.signature(draft, params(), skill.parts);
    const failedResult = currentResult && !draft.result.ok;
    const trackedFailure = globalFailureEntry(draft);
    $('swPartStatus').className = `sw-status ${failedResult ? 'is-error' : trackedFailure?.state === 'pending' ? 'is-pending' : confirmed ? 'is-confirmed' : 'is-pending'}`;
    $('swPartStatus').textContent = failedResult ? '! 测试失败 · 未确认' : trackedFailure?.state === 'pending' ? '○ 待重新测试' : confirmed ? '✓ 已确认' : '○ 未确认';
    const validResult = currentResult && draft.result.ok;
    const testing = !!singleTest || !!globalTest?.pending.has(draft.id);
    $('swConfirmPart').disabled = busy || testing || dirty || confirmed || !validResult || !documentReady || missingAnchors.has(draft.id);
    $('swConfirmPart').title = missingAnchors.has(draft.id) ? '原文位置尚未匹配，请先核对模板' : validResult ? '确认当前配置与测试结果' : '先测试当前配置，检查结果后确认';
    $('swSave').title = dirty ? '有未保存修改' : '配置已保存';
    renderTestAction();
  }
  function renderResult() {
    const result = draft?.result;
    renderExecutionTrace();
    const testing = !!draft && !!globalTest?.pending.has(draft.id);
    const trace = draft ? executionRuns.get(draft.id) : null;
    if (dirty || result?.stale) { $('swResult').innerHTML = '<div class="sw-empty">配置已修改，请重新测试后查看最新结果并确认此项。</div>'; return; }
    if (!result) {
      const emptyText = trace?.status === 'stopped' ? '测试已停止，本次未生成结果' : trace?.status === 'cancelled' ? '本次全局测试未执行此项' : testing ? '当前项正在等待或执行全局测试' : '测试后在这里预览回填结果';
      $('swResult').innerHTML = `<div class="sw-empty">${emptyText}</div>`; return;
    }
    if (!result.stale && result.signature !== Store.signature(draft, params(), skill.parts)) { $('swResult').innerHTML = '<div class="sw-empty">测试提问已变更，请使用当前内容重新测试。</div>'; return; }
    if (!result.ok) { $('swResult').innerHTML = `<div class="sw-empty sw-error">${esc(result.error)}</div>`; return; }
    let html = trace?.status === 'stopped' ? '<div class="sw-result-state-note">本次测试已停止，以下为上次测试结果。</div>' : trace?.status === 'cancelled' ? '<div class="sw-result-state-note">本次全局测试未执行此项，以下为上次测试结果。</div>' : '';
    if (result.bindings?.length) {
      const bindings = [...new Map(result.bindings.map((binding) => [binding.key, binding])).values()];
      html += '<div class="sw-result-bindings">本次绑定 ' + bindings.map(({ label, value }) => esc(label + ' ' + value)).join(' · ') + '</div>';
    }
    if (draft.type === 'metric') html += `<div class="sw-fill-value"><small>回填值</small>${esc(result.text)}</div>`;
    else if (draft.type === 'chart') {
      const max = Math.max(...result.rows.map((r) => r.value), 1);
      html += `<div class="sw-chart-bars">${result.rows.map((r) => `<div class="sw-chart-row"><span>${esc(r.category)}</span><i style="width:${r.value / max * 100}%"></i><span>${esc(r.value)}</span></div>`).join('')}</div>`;
    } else {
      if (result.queryResults?.length) html += `<div class="sw-sql-result-heading">指标查询结果 <small>模拟数据</small></div><div class="sw-sql-result-wrap"><table class="sw-result-table"><thead><tr><th>指标</th><th>指标值</th><th>单位</th></tr></thead><tbody>${result.queryResults.map((query) => `<tr><td>${esc(query.name)}</td><td>${esc(query.value.toLocaleString('zh-CN', { maximumFractionDigits: 6 }))}</td><td>${esc(query.unit || '—')}</td></tr>`).join('')}</tbody></table></div><div class="sw-sql-result-heading">综合分析与建议</div>`;
      html += `<div class="sw-analysis-result">${esc(result.text)}</div>`;
    }
    $('swResult').innerHTML = html;
  }
  function groupChatTurns(messages) {
    const turns = [];
    for (const message of messages) {
      const previous = turns.at(-1);
      if (message.role === 'user') {
        if (message.appended && previous && !previous.answer) previous.questions.push(message);
        else turns.push({ questions: [message] });
      } else if (message.role === 'assistant' && previous && !previous.answer) previous.answer = message;
    }
    return turns;
  }
  function chatThinkingMarkup(answer, runningOpen, replyOnly = false) {
    const legacyStopped = answer?.text?.startsWith('已停止生成');
    const thinking = answer?.thinking;
    const state = answer ? thinking?.state || (legacyStopped ? 'stopped' : 'success') : 'running';
    const changed = thinking?.changed ?? !answer?.text?.startsWith('已收到图片或附件');
    const stateLabels = { running: '处理中', success: '已完成', stopped: '已停止', error: '失败' };
    const stateIcons = { running: '', success: '✓', stopped: '■', error: '!' };
    const meta = [stateLabels[state], thinking?.durationMs ? durationText(thinking.durationMs) : ''].filter(Boolean).join(' · ');
    const rephrased = replyOnly || thinking?.regenerated;
    const steps = rephrased ? [
      { status: 'success', label: '读取本轮问题和答复' },
      { status: state, label: '重新生成回复' }
    ] : [
      { status: 'success', label: '读取当前内容配置' },
      { status: state, label: '整理本轮调整要求' }
    ];
    if (!rephrased && state === 'success') steps.push({ status: 'success', label: changed ? '保存配置调整' : '等待补充调整要求' });
    return executionTraceMarkup({ state, title: '思考过程', meta, open: state === 'running' && runningOpen, icon: stateIcons[state], steps });
  }
  function chatCopyButton(action, title) {
    return `<button type="button" class="sw-chat-action sw-button" data-sw-chat-action="${action}" data-sq-tip aria-label="${title}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg></button>`;
  }
  function chatQuestionMarkup(question, isFirst) {
    const sentAt = question.sentAt ? new Date(question.sentAt) : null;
    const time = sentAt && Number.isFinite(sentAt.getTime()) ? `<time datetime="${sentAt.toISOString()}" title="${esc(sentAt.toLocaleString('zh-CN', { hour12: false }))}">${questionClock.format(sentAt)}</time>` : '';
    const copy = isFirst && question.text ? chatCopyButton('copy', '复制问题') : '';
    const edit = isFirst ? button('edit', '', `data-sw-chat-action="edit" data-sq-tip aria-label="编辑问题"${busy ? ' disabled' : ''}`, 'sw-chat-action') : '';
    return `<div class="sw-chat-question">
      ${question.attachments?.length ? '<div class="sw-chat-attachments"></div>' : ''}
      <div class="sw-chat-question-display">${question.text ? `<div class="sw-chat-bubble">${question.appended ? '<span class="sw-chat-guide">追加要求</span>' : ''}${esc(question.text)}</div>` : ''}${time || copy || edit ? `<div class="sw-chat-question-actions">${time}${copy}${edit}</div>` : ''}</div>
    </div>`;
  }
  function chatReplyMarkup(answer, open, replyOnly = false) {
    const thinking = chatThinkingMarkup(answer, open, replyOnly);
    if (replyOnly) return `${thinking}<div class="sw-chat-reply-actions"><button type="button" class="sw-chat-action sw-button" data-sw-chat-action="stop-reply" data-sq-tip aria-label="停止生成"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${stopIcon}"/></svg></button></div>`;
    if (!answer) return thinking;
    return `${thinking}<div class="sw-chat-reply"><div class="sw-chat-answer${answer.thinking?.state === 'error' ? ' is-error' : ''}">${esc(answer.text)}</div>
      <div class="sw-chat-reply-actions">${chatCopyButton('copy-reply', '复制回复')}${button('reset', '', `data-sw-chat-action="regenerate" data-sq-tip aria-label="重新生成"${busy ? ' disabled' : ''}`, 'sw-chat-action')}</div></div>`;
  }
  function renderChat() {
    const chat = $('swChat');
    const runningOpen = chat.querySelector('.sw-chat-turn.is-running .sw-trace')?.open ?? true;
    const turns = groupChatTurns(draft?.messages || []);
    if (aiRun && !aiRun.replyOnly) turns.push({ questions: aiRun.messages, running: true });
    if (aiFailure) turns.push(aiFailure);
    chat.innerHTML = turns.map(({ questions, answer, running }) => `<article class="sw-chat-turn${running ? ' is-running' : ''}">
      <div class="sw-chat-user" role="group" aria-label="我的提问"><div class="sw-chat-questions">${questions.map((question, index) => chatQuestionMarkup(question, index === 0)).join('')}</div><span class="sw-chat-user-avatar" aria-hidden="true">我</span></div>
      ${answer || running ? `<div class="sw-chat-assistant" role="group" aria-label="AI 助手"><span class="sw-chat-avatar" aria-hidden="true">AI</span><div class="sw-chat-response">${chatReplyMarkup(answer, runningOpen)}</div></div>` : ''}
    </article>`).join('');
    chat.querySelectorAll('.sw-chat-turn').forEach((row, index) => {
      const turn = turns[index], reply = row.querySelector('.sw-chat-response');
      if (turn.answer && reply) aiReplies.set(reply, turn);
    });
    const questions = turns.flatMap((turn) => turn.questions);
    chat.querySelectorAll('.sw-chat-question').forEach((row, index) => {
      const question = questions[index];
      aiQuestions.set(row, question);
      const slot = row.querySelector('.sw-chat-attachments');
      if (!slot) return;
      const available = [];
      question.attachments.forEach((file) => {
        const entry = Attachments.get(file.id);
        if (entry) { available.push(entry); return; }
        const label = document.createElement('div');
        label.className = 'sw-chat-expired';
        label.textContent = `${file.name}（请重新上传后预览）`;
        slot.appendChild(label);
      });
      Attachments.renderMessage(slot, available);
    });
    if (!turns.length && draft) chat.innerHTML = '<p class="sw-chat-intro">可以描述测试结果的问题，或添加图片和附件说明调整要求。</p>';
    chat.scrollTop = chat.scrollHeight;
  }
  function closeAIQuestionEdit(restoreFocus = false) {
    const form = $('swChat').querySelector('.sw-chat-edit');
    if (!form) return;
    const row = form.parentElement;
    form.remove();
    row.querySelector('.sw-chat-question-display').classList.remove('hidden');
    if (restoreFocus) row.querySelector('[data-sw-chat-action="edit"]').focus({ preventScroll: true });
  }
  function openAIQuestionEdit(row, question) {
    closeAIQuestionEdit();
    const form = $('swAIQuestionEditTemplate').content.firstElementChild.cloneNode(true);
    const editor = form.querySelector('textarea');
    editor.value = question.text || '';
    row.querySelector('.sw-chat-question-display').classList.add('hidden');
    row.appendChild(form);
    editor.focus();
    editor.setSelectionRange(editor.value.length, editor.value.length);
  }
  async function copyAIChatText(text, trigger, success) {
    try {
      await navigator.clipboard.writeText(text);
      message(success);
      return;
    } catch { /* Use the selection fallback on local preview pages. */ }
    const field = document.createElement('textarea');
    field.className = 'sw-chat-copy-field';
    field.value = text; field.tabIndex = -1; field.setAttribute('aria-hidden', 'true');
    document.body.appendChild(field);
    let copied = false;
    try { field.select(); copied = document.execCommand('copy'); }
    catch { /* The browser may restrict clipboard access. */ }
    finally { field.remove(); if (trigger.isConnected) trigger.focus({ preventScroll: true }); }
    message(copied ? success : '复制失败，请手动复制');
  }
  function regeneratedReply(turn, durationMs) {
    const { answer, questions } = turn;
    const previous = answer.thinking;
    const fields = previous?.fields || answer.text.match(/^已更新([^。]+)。/)?.[1] || '';
    const unapplied = previous?.unapplied || ['stopped', 'error'].includes(previous?.state) || answer.text.startsWith('已停止生成');
    let text = '已收到本轮附件。请说明希望调整的配置或期望的结果。';
    if (unapplied) text = '本轮要求尚未写入配置。可以编辑原问题并重新发送，继续调整。';
    else if (fields || previous?.changed) {
      text = `本轮已保存${fields || '当前内容项'}的调整。请在【结果预览】重新测试，核对结果后点击【确认此项】。`;
    } else if (questions.some((question) => question.text)) {
      text = '请在【配置信息】核对本轮要求对应的配置，并在【结果预览】验证结果。';
    }
    return { role: 'assistant', text, thinking: { state: 'success', regenerated: true, changed: Boolean(fields || previous?.changed), fields, unapplied, durationMs } };
  }
  async function regenerateAIReply(turn, host, trigger) {
    if (!draft || busy) return;
    const partId = draft.id, index = draft.messages.indexOf(turn.answer);
    const expectedHistory = JSON.stringify(draft.messages);
    const control = createExecutionControl('ai-reply'), startedAt = Date.now();
    const wasOpen = host.querySelector('.sw-trace').open;
    const focusStop = document.activeElement === trigger;
    const previousAnswer = turn.answer;
    aiRun = { control, replyOnly: true };
    lock(true);
    host.innerHTML = chatReplyMarkup(null, true, true);
    if (focusStop) host.querySelector('[data-sw-chat-action="stop-reply"]').focus({ preventScroll: true });
    try {
      if (!await waitForExecution(2400, control)) { message('已停止重新生成'); return; }
      const reply = regeneratedReply(turn, Date.now() - startedAt);
      if (index >= 0) {
        skill = updateSkill((current) => {
          const part = current.parts.find((item) => item.id === partId);
          if (!part || JSON.stringify(part.messages) !== expectedHistory) throw new Error('对话已在其他窗口更新，请刷新后重新生成。');
          part.messages[index] = reply;
        });
        draft.messages[index] = reply;
      }
      turn.answer = reply;
    } catch (error) { fail(error); }
    finally {
      const restoreFocus = host.contains(document.activeElement) || document.activeElement === $('swAISend');
      aiRun = null; lock(false);
      host.innerHTML = chatReplyMarkup(turn.answer, false);
      if (turn.answer === previousAnswer && wasOpen) host.querySelector('.sw-trace').open = true;
      if (restoreFocus) host.querySelector('[data-sw-chat-action="regenerate"]').focus({ preventScroll: true });
    }
  }
  function syncAIComposer() {
    const input = $('swAIInput'), send = $('swAISend');
    const hasText = Boolean(input.value.trim());
    const replyOnly = !!aiRun?.replyOnly;
    const stopping = !!aiRun && (replyOnly || !hasText);
    const label = aiRun ? stopping ? '停止生成' : '追加' : '发送';
    input.disabled = !draft || replyOnly || (busy && !aiRun);
    input.placeholder = aiRun ? '可继续补充本轮调整要求…' : draft ? input.dataset.example || '' : '选择内容项后开始调整';
    $('swAIImage').disabled = $('swAIFile').disabled = !draft || busy;
    $('attachmentPreviewList').inert = busy;
    send.disabled = !stopping && (input.disabled || (!aiRun && !hasText && !Attachments.getPending().length));
    send.classList.toggle('is-stop-action', stopping);
    send.dataset.sqIcon = stopping ? 'stop' : 'send';
    send.querySelector('span').textContent = label;
    $('swAIHint').textContent = replyOnly ? '正在重新生成回复' : aiRun ? 'Enter 追加 · Shift + Enter 换行' : 'Enter 发送 · Shift + Enter 换行';
    $('swChat').querySelectorAll('[data-sw-chat-action="edit"], [data-sw-chat-action="regenerate"], .sw-chat-edit [type="submit"]').forEach((control) => { control.disabled = busy; });
  }
  function switchAIComposer(partId) {
    if (selectedId === partId) return;
    const input = $('swAIInput');
    if (selectedId && skill.parts.some((part) => part.id === selectedId)) {
      aiComposerDrafts.set(selectedId, { text: input.value, attachments: Attachments.getPending() });
    } else if (selectedId) Attachments.clearPending(true);
    const saved = aiComposerDrafts.get(partId);
    aiComposerDrafts.delete(partId);
    input.value = saved?.text || '';
    aiFailure = null;
    Attachments.restorePending(saved?.attachments || []);
  }
  function revealAIComposer() {
    $('swAIInput').closest('.sw-ai-compose').scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function saveDraft() {
    if (!RolePermissionStore.check("admin.skill.content")) return;
    if (!draft || !dirty) return true;
    if (!draft.name.trim()) { message('请填写内容名称。'); return false; }
    if (draft.type === 'metric' && (!Number.isInteger(Number(draft.decimals)) || draft.decimals < 0 || draft.decimals > 6)) { message('小数位应为 0 至 6 的整数。'); return false; }
    try {
      const edited = Store.clone(draft);
      skill = updateSkill((s) => {
        if (s.enabled) throw new Error('技能已启用，请先停用后再修改内容配置。');
        const index = s.parts.findIndex((p) => p.id === selectedId);
        if (index < 0 || s.parts[index].revision !== edited.revision) throw new Error('当前配置已被其他窗口更新，请刷新后再修改。');
        s.parts[index] = Store.syncPartMetadata(edited);
        Store.invalidate(s, selectedId);
      });
      draft = Store.clone(skill.parts.find((p) => p.id === selectedId)); dirty = false;
      const input = $('swConfigFields').querySelector('.sq-sql-input');
      const sql = (draft.type === 'analysis' ? activeSqlQuery()?.sql : draft.sql) || '';
      if (input && input.value !== sql) {
        input.value = sql;
        positionedSqlInputs.delete(input);
        window.SmartQuerySqlEditor.sync(input);
      }
      refreshExecutionFields();
      renderHeader(); renderIndex(); syncMarks(); renderResult(); status(); return true;
    } catch (e) { fail(e); return false; }
  }
  function selectPart(partId, locate = true) {
    if (busy) return message('当前操作正在执行，请稍候。');
    if (!saveDraft()) return;
    switchAIComposer(partId);
    selectedId = partId;
    draft = Store.clone(skill.parts.find((p) => p.id === partId));
    ['swSave', 'swNext', 'swDeletePart'].forEach((key) => $(key).disabled = false);
    renderFields(); renderIndex(); syncMarks();
    $('swConfigScroll').scrollTop = 0;
    if (locate) {
      const target = $('swDocument').querySelector(`[data-part-id="${CSS.escape(partId)}"]`);
      if (target) {
        // Lazy page images keep their aspect ratio, so the target position is stable.
        target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' });
      }
      else if (documentReady) message('当前内容在浏览器预览中尚未匹配位置，请核对原 Word 文档。');
    }
  }
  function locateFirstByConfirmation(confirmed) {
    if (!documentReady || busy || !saveDraft()) return;
    const matchingIds = new Set(skill.parts.filter((part) => isPartConfirmed(part) === confirmed).map((part) => part.id));
    if (!matchingIds.size) return;
    for (const page of regionPages()) {
      let firstId, firstRect;
      for (const mark of page.querySelectorAll('[data-part-id]')) {
        if (!matchingIds.has(mark.dataset.partId)) continue;
        const rect = mark.getBoundingClientRect();
        if (!firstRect || rect.top < firstRect.top || (rect.top === firstRect.top && rect.left < firstRect.left)) {
          firstId = mark.dataset.partId;
          firstRect = rect;
        }
      }
      if (firstId) {
        if (drawingMode) setDrawingMode(false);
        selectPart(firstId);
        return;
      }
    }
    message('该状态的标注尚未匹配到原文位置。');
  }
  function lock(value) {
    if (value && drawingMode) setDrawingMode(false);
    busy = value;
    if (value) lockedConfigControls = [...$('swConfigFields').querySelectorAll(':is(input,textarea,select,button):enabled')];
    lockedConfigControls.forEach((control) => { control.disabled = value; });
    if (!value) lockedConfigControls = [];
    ['swRun', 'swRunAll', 'swConfirmAll', 'swSave', 'swNext', 'swDeletePart'].forEach((key) => $(key).disabled = value);
    $('swDrawRegion').disabled = value || !documentReady;
    syncAIComposer();
    status(); renderGlobalTest(); updateTestParamLock(); renderConfirmationStats();
  }
  async function test() {
    if (!RolePermissionStore.check("admin.skill.test")) return;
    if (busy || globalTest || !draft || !saveDraft() || !validateTestParams()) return;
    const captured = Store.clone(draft), settings = params();
    const wasGlobalFailure = !!skill.lastGlobalTest?.failedIds?.includes(captured.id);
    const control = createExecutionControl('single'); singleTest = control;
    lock(true);
    try {
      const result = await executePart(captured, settings, skill.parts, 'single', control);
      if (result.stopped) { renderResult(); message('当前项测试已停止，本次结果未保存。'); return; }
      skill = updateSkill((s) => {
        const p = s.parts.find((p) => p.id === captured.id);
        if (!p || Store.signature(p, settings, s.parts) !== Store.signature(captured, settings, skill.parts)) throw new Error('测试期间配置已变化，请重新执行。');
        p.result = result;
        if (result.ok && wasGlobalFailure && s.lastGlobalTest?.failedIds) s.lastGlobalTest.failedIds = s.lastGlobalTest.failedIds.filter((partId) => partId !== captured.id);
        if (!result.ok) { p.confirmed = false; s.enabled = false; }
      });
      draft = Store.clone(skill.parts.find((p) => p.id === selectedId)); renderResult(); renderHeader(); renderIndex(); syncMarks();
      if (result.ok && wasGlobalFailure) {
        const remainingFailures = globalFailures().length;
        message(remainingFailures ? `当前失败项已通过，剩余 ${remainingFailures} 项待处理。` : '全局测试失败项已全部处理。');
      }
    } catch (e) { fail(e); }
    finally { if (singleTest === control) singleTest = null; lock(false); renderResult(); }
  }
  function stopSingleTest() {
    if (requestExecutionStop(singleTest)) renderTestAction();
  }
  function stopGlobalTest() {
    if (requestExecutionStop(globalTest)) renderGlobalTest();
  }
  async function testAll() {
    if (!RolePermissionStore.check("admin.skill.test")) return;
    if (busy || globalTest) return;
    if (!skill.parts.length) return message('当前没有可测试的内容项。');
    if (!saveDraft() || !validateTestParams()) return;
    const settings = params();
    const snapshots = skill.parts.map(Store.clone);
    const run = Object.assign(createExecutionControl('global'), { total: snapshots.length, done: 0, passed: 0, failed: 0, skipped: 0, failedIds: new Set(), startedAt: new Date().toISOString(), pending: new Set(snapshots.map((part) => part.id)) });
    globalTest = run; lastGlobalTestStatus = '';
    closeFailurePanel();
    snapshots.forEach((part) => executionRuns.set(part.id, createExecution(part, settings, 'queued')));
    try {
      skill = updateSkill((s) => { s.lastGlobalTest = globalRunRecord(run, 'running'); });
      renderGlobalTest(); renderHeader(); renderResult(); syncMarks(); status();
      for (let start = 0; start < snapshots.length; start += 12) {
        if (run.stopRequested) break;
        const batch = snapshots.slice(start, start + 12);
        const completed = await Promise.all(batch.map(async (captured) => ({ captured, result: await executePart(captured, settings, snapshots, 'global', run) })));
        const applied = new Set();
        const finished = completed.filter(({ result }) => !result.stopped);
        if (finished.length) {
          const progress = { done: run.done + finished.length, passed: run.passed, failed: run.failed, skipped: run.skipped, failedIds: new Set(run.failedIds) };
          skill = updateSkill((s) => {
            finished.forEach(({ captured, result }) => {
              const part = s.parts.find((entry) => entry.id === captured.id);
              if (!part || part.revision !== captured.revision) {
                progress.skipped += 1;
                return;
              }
              part.result = result; part.confirmed = false; s.enabled = false;
              applied.add(captured.id);
              if (result.ok) progress.passed += 1;
              else { progress.failed += 1; progress.failedIds.add(captured.id); }
            });
            s.lastGlobalTest = globalRunRecord({ ...run, ...progress }, 'running');
          });
          Object.assign(run, progress);
        }
        completed.forEach(({ captured, result }) => {
          run.pending.delete(captured.id);
          if (!result.stopped && !applied.has(captured.id)) {
            const trace = executionRuns.get(captured.id);
            if (trace) { trace.status = 'stale'; trace.expanded = false; }
          }
        });
        if (draft && !dirty && !busy) {
          const current = skill.parts.find((part) => part.id === selectedId);
          if (current) { draft = Store.clone(current); renderResult(); status(); }
        }
        renderHeader(); syncMarks(); renderGlobalTest();
        if (run.stopRequested) break;
      }
      const stopped = run.stopRequested && run.done < run.total;
      if (stopped) {
        run.pending.forEach((partId) => {
          const trace = executionRuns.get(partId);
          if (trace?.status === 'queued') {
            trace.status = 'cancelled'; trace.expanded = false;
            trace.steps.forEach((step) => { if (step.status === 'waiting') step.status = 'skipped'; });
          }
        });
        run.pending.clear();
        skill = updateSkill((s) => { s.lastGlobalTest = globalRunRecord(run, 'stopped'); });
        lastGlobalTestStatus = storedGlobalTestStatus();
        message('全局测试已停止，未完成项目未写入本次结果。');
      } else {
        try {
          skill = updateSkill((s) => { s.lastGlobalTest = globalRunRecord(run, 'completed'); });
        } catch (error) {
          const reason = error?.name === 'QuotaExceededError' ? '浏览器本地存储空间不足' : error?.message || String(error);
          lastGlobalTestStatus = `${storedGlobalTestStatus()} · 结果已保留，完成状态保存失败（${reason}）`;
          message(lastGlobalTestStatus);
          return;
        }
        lastGlobalTestStatus = storedGlobalTestStatus();
        message(run.failed || run.skipped ? '全局测试已完成，请逐项检查失败或配置变化的内容。' : '全局测试已完成，请逐项检查并确认。');
      }
    } catch (e) {
      try { skill = updateSkill((s) => { s.lastGlobalTest = globalRunRecord(run, 'interrupted'); }); } catch (_) { /* Preserve the original execution error. */ }
      lastGlobalTestStatus = '全局测试中断，请重新执行。'; fail(e);
    } finally {
      globalTest = null;
      if (draft && !dirty && !busy) {
        const current = skill.parts.find((part) => part.id === selectedId);
        if (current) { draft = Store.clone(current); renderResult(); status(); }
      }
      renderGlobalTest(); renderHeader(); syncMarks();
    }
  }
  function handleAISend(fromKeyboard = false) {
    const input = $('swAIInput'), request = input.value.trim();
    if ($('swAISend').disabled) return;
    if (!aiRun) { runAIAdjustment(request, Attachments.getPending()); return; }
    if (aiRun.replyOnly || !request) {
      if (!fromKeyboard) requestExecutionStop(aiRun.control);
      return;
    }
    const sentAt = new Date();
    aiRun.messages.push({ role: 'user', text: request, appended: true, sentAt: sentAt.toISOString() });
    aiRun.finishAt = Math.max(aiRun.finishAt, sentAt.getTime() + 3000);
    input.value = '';
    syncAIComposer(); renderChat();
    input.focus({ preventScroll: true });
    revealAIComposer();
  }
  async function runAIAdjustment(request, attachments, { fromEdit = false } = {}) {
    if (!draft || busy || !saveDraft()) return;
    const { id: partId, revision } = draft;
    const startedAt = Date.now();
    const input = $('swAIInput');
    const composerDraft = fromEdit ? { text: input.value, attachments: Attachments.getPending() } : null;
    const run = {
      control: createExecutionControl('ai'), finishAt: startedAt + 6000,
      messages: [{ role: 'user', text: request, sentAt: new Date(startedAt).toISOString(), attachments: attachments.map(({ id, name }) => ({ id, name })) }]
    };
    aiRun = run; aiFailure = null;
    input.value = ''; Attachments.clearPending();
    lock(true); renderChat();
    input.focus({ preventScroll: true });
    revealAIComposer();
    let updated = false;
    try {
      while (!run.control.stopRequested && run.finishAt > Date.now()) {
        await waitForExecution(run.finishAt - Date.now(), run.control);
      }
      skill = updateSkill((s) => {
        const part = s.parts.find((p) => p.id === partId);
        if (!part) throw new Error('当前内容项已被删除，请刷新页面。');
        const requests = run.messages.map((entry) => entry.text).filter(Boolean);
        let reply = '已收到图片或附件。请补充要调整的配置或预期结果。';
        if (run.control.stopRequested) reply = '已停止生成，本轮 AI 修改未写入配置。';
        else if (requests.length) {
          if (part.revision !== revision) throw new Error('当前配置已被其他窗口更新，请刷新后重新发送。');
          const next = requests.reduce((configuration, text) => Store.aiEdit(configuration, text, s.promptVariables).next, part);
          const changed = [next.sql !== part.sql && 'SQL', next.prompt !== part.prompt && '提示词', next.decimals !== part.decimals && '小数位'].filter(Boolean);
          reply = `已更新${changed.join('、')}。请在【结果预览】点击【测试】，核对结果后点击【确认此项】。`;
          Object.assign(part, next);
          Store.invalidate(s, part.id);
          updated = true;
        }
        const thinking = { state: run.control.stopRequested ? 'stopped' : 'success', changed: updated, durationMs: Date.now() - startedAt };
        const history = [...part.messages, ...run.messages, { role: 'assistant', text: reply, thinking }];
        const firstQuestion = history.findIndex((entry, index) => index >= history.length - 20 && entry.role === 'user' && !entry.appended);
        part.messages = history.slice(firstQuestion === -1 ? part.messages.length : firstQuestion);
      });
      draft = Store.clone(skill.parts.find((p) => p.id === selectedId)); dirty = false;
    } catch (error) {
      updated = false;
      aiFailure = {
        questions: run.messages,
        answer: { text: `本轮调整未完成。${error?.message || String(error)}`, thinking: { state: 'error', durationMs: Date.now() - startedAt } }
      };
      if (!fromEdit) {
        input.value = [...run.messages.map((entry) => entry.text), input.value].filter(Boolean).join('\n');
        Attachments.restorePending(attachments);
      }
    } finally {
      const returnFocus = document.activeElement === $('swAISend');
      if (composerDraft) {
        input.value = [composerDraft.text, input.value].filter(Boolean).join('\n');
        Attachments.restorePending(composerDraft.attachments);
      }
      aiRun = null;
      lock(false);
      if (returnFocus) input.focus({ preventScroll: true });
    }
    if (updated || draft.revision !== revision) {
      renderFields(); renderHeader(); renderIndex(); syncMarks();
    } else { renderChat(); renderResult(); }
    if (updated) message('AI 修改已保存，请重新测试当前内容项。');
  }
  function addAIUploads(files, type = '') {
    if (!draft || busy || !files.length) return;
    const accepted = $('swAIFileInput').accept.split(',');
    let rejected = 0;
    files.forEach((file) => {
      const image = file.type.startsWith('image/') || /\.(png|jpe?g|gif|webp|bmp|svg|avif|ico|tiff?|heic)$/i.test(file.name);
      const extension = file.name.match(/\.[^.]+$/)?.[0].toLowerCase();
      if (!image && (type === 'image' || !accepted.includes(extension))) { rejected += 1; return; }
      Attachments.add(image ? 'image' : 'file', file);
    });
    if (rejected < files.length) revealAIComposer();
    if (rejected) message(`${rejected} 个文件格式暂不支持，请选择图片或支持的附件格式。`);
  }
  function confirmPart() {
    if (!RolePermissionStore.check("admin.skill.confirm")) return;
    if (busy || !draft || dirty || $('swConfirmPart').disabled) return;
    try {
      skill = updateSkill((s) => {
        const p = s.parts.find((p) => p.id === selectedId);
        if (!p?.result?.ok || p.result.stale || p.result.signature !== Store.signature(p, params(), s.parts)) throw new Error('配置已更新，请重新测试后确认。');
        p.confirmed = true; p.confirmedAt = new Date().toISOString();
      });
      draft = Store.clone(skill.parts.find((p) => p.id === selectedId));
      renderHeader(); renderIndex(); syncMarks(); status();
      message(Store.isReady(skill) ? '全部内容已确认，可返回列表启用技能。' : '当前内容已确认。');
    } catch (e) { fail(e); }
  }
  function confirmAllParts() {
    if (!RolePermissionStore.check("admin.skill.confirm")) return;
    if (busy || globalTest) return;
    if (!saveDraft()) return;
    const summary = confirmationSummary();
    if (confirmationDisabledReason(summary) !== '确认全部配置项的最新测试结果') return message(confirmationDisabledReason(summary));
    const typeCounts = Object.keys(names).map((type) => `<span><strong>${skill.parts.filter((part) => part.type === type).length}</strong>${esc(names[type])}</span>`).join('');
    const body = `<div class="sw-confirm-all-summary" data-content-modal><p>本次将确认 <strong>${summary.remaining}</strong> 项，已确认的 ${summary.confirmed} 项保持不变。</p><div class="sw-confirm-all-counts">${typeCounts}</div><div class="sw-confirm-all-note">后续修改任一配置，相关配置项将重新变为未确认状态；全部确认后仍需返回技能管理手动启用技能。</div></div>`;
    const { host, close } = UI.modal('确认全部配置项', `当前 ${summary.total} 个配置项均已通过最新测试。`, body, button('close', '取消', 'data-close') + button('check', '确认全部', 'id="swConfirmAllSubmit"', 'primary-btn'));
    const submit = host.querySelector('#swConfirmAllSubmit');
    submit.onclick = () => {
      if (submit.disabled) return;
      submit.disabled = true;
      try {
        if (!documentReady || missingTestParams().length || skill.parts.some((part) => missingAnchors.has(part.id))) throw new Error('确认条件已变化，请核对后重新操作。');
        const settings = params();
        const expectedTestParams = JSON.stringify(skill.testParams || []);
        const expected = new Map(skill.parts.map((part) => [part.id, { revision: part.revision, signature: Store.signature(part, settings, skill.parts) }]));
        skill = updateSkill((s) => {
          if (JSON.stringify(s.testParams || []) !== expectedTestParams) throw new Error('测试提问已发生变化，请重新测试后确认。');
          if (s.parts.length !== expected.size) throw new Error('配置项已发生变化，请刷新后重新确认。');
          s.parts.forEach((part) => {
            const snapshot = expected.get(part.id);
            if (!snapshot || snapshot.revision !== part.revision || snapshot.signature !== Store.signature(part, settings, s.parts)) throw new Error('配置项已发生变化，请刷新后重新确认。');
            if (confirmationIssue(part, settings, s.parts)) throw new Error('存在未通过最新测试的配置项，请重新测试后确认。');
          });
          const confirmedAt = new Date().toISOString();
          s.parts.forEach((part) => {
            if (!part.confirmed) { part.confirmed = true; part.confirmedAt = confirmedAt; }
          });
        });
        if (draft && !dirty) draft = Store.clone(skill.parts.find((part) => part.id === selectedId));
        close(); renderHeader(); renderIndex(); syncMarks(); status(); renderGlobalTest();
        message('全部配置项已确认，可返回技能管理启用技能。');
      } catch (e) { submit.disabled = false; fail(e); }
    };
  }
  function emptyPart() {
    aiComposerDrafts.delete(selectedId);
    draft = null; selectedId = null; dirty = false;
    $('swPartType').textContent = ''; $('swPartTitle').textContent = '请选择内容项';
    $('swPartStatus').textContent = ''; $('swPartStatus').className = 'sw-status';
    $('swConfigFields').innerHTML = '<div class="sw-empty">点击“框选新增”，在文档中补充内容项。</div>';
    $('swResult').innerHTML = '<div class="sw-empty">选择标注项后测试并预览结果</div>';
    aiFailure = null; $('swTestStatus').innerHTML = ''; $('swAIInput').value = '';
    Attachments.clearPending(true); renderChat(); syncAIComposer();
    ['swRun', 'swSave', 'swNext', 'swDeletePart', 'swConfirmPart'].forEach((key) => $(key).disabled = true);
    renderGlobalTest();
  }
  function deletePart() {
    if (busy || !draft) return;
    const captured = Store.clone(draft), index = skill.parts.findIndex((p) => p.id === captured.id);
    const body = `<div data-content-modal><p>确定删除“${esc(captured.name)}”的标注和配置？原 Word 中的文字、图表及格式保留。</p>${dirty ? '<p class="sw-help">当前项尚未保存的修改也将删除。</p>' : ''}</div>`;
    const { host, close } = UI.modal('删除此项', '删除后，该位置不再自动替换内容。', body, button('close', '取消', 'data-close') + button('trash', '确认删除', 'id="swDeleteConfirm"', 'primary-btn sq-danger-confirm'));
    host.querySelector('#swDeleteConfirm').onclick = () => {
      try {
        skill = updateSkill((s) => {
          const current = s.parts.find((p) => p.id === captured.id);
          if (!current || current.revision !== captured.revision) throw new Error('当前配置已被其他窗口更新，请刷新后再删除。');
          Store.removePart(s, captured.id);
          if (s.lastGlobalTest?.failedIds) s.lastGlobalTest.failedIds = s.lastGlobalTest.failedIds.filter((partId) => partId !== captured.id);
        });
        dirty = false; draft = null; missingAnchors.delete(captured.id); executionRuns.delete(captured.id);
        close(); syncMarks(); renderHeader();
        const next = skill.parts[Math.min(index, skill.parts.length - 1)];
        if (next) selectPart(next.id, false); else emptyPart();
        renderIndex();
        message('标注及配置已删除，原文内容保留。');
      } catch (e) { fail(e); }
    };
  }
  async function preview() {
    const template = skill.reportTemplate;
    try {
      if (template.source === 'sample') {
        $('swDocument').innerHTML = Array.from({ length: template.pages }, (_, i) => {
          const page = i + 1;
          const marks = skill.parts.filter((p) => p.anchor?.page === page).map((p) => { const a = p.anchor; return `<button type="button" class="sw-mark is-${p.type}" data-part-id="${esc(p.id)}" style="left:${a.x}%;top:${a.y}%;width:${a.w}%;height:${a.h}%" title="${esc(names[p.type] + ' · ' + p.name)}"></button>`; }).join('');
          return `<div class="sw-word-page" data-page="${page}"><img src="${esc(template.pageImageBase)}${String(page).padStart(2, '0')}.png" width="993" height="1404" alt="原 Word 模板第 ${page} 页" ${page > 3 ? 'loading="lazy"' : ''}>${marks}</div>`;
        }).join('');
        $('swPageInfo').textContent = `原模板 · 共 ${template.pages} 页`;
      } else {
        const file = await IO.get(id);
        if (!file) throw new Error('本地原文件不可用，请返回列表通过【重新分析】上传文档。');
        if (!skill.outline.length && IO.outline) {
          const extracted = await IO.outline(file);
          if (extracted.length) skill = updateSkill((current) => { current.outline = extracted; });
        }
        $('swDocument').innerHTML = '';
        await docx.renderAsync(await file.arrayBuffer(), $('swDocument'), $('swDocxStyles'), { inWrapper: true, ignoreLastRenderedPageBreak: false, renderAltChunks: false, renderComments: false, useBase64URL: true });
        $('swDocument').querySelectorAll('a').forEach((a) => a.removeAttribute('href'));
        renderOutline();
        anchorImportedOutline();
        markImportedDocument();
        $('swPageInfo').textContent = 'Word 原文件预览';
      }
      if (template.source === 'sample') renderOutline();
      documentReady = true; renderManualMarks(); syncMarks(); status(); renderHeader(); renderConfirmAll(); renderConfirmationStats(); updateOutlineActive();
      $('swDrawRegion').disabled = false;
      const selected = $('swDocument').querySelector(`[data-part-id="${CSS.escape(selectedId || '')}"]`);
      if (selected) selected.scrollIntoView({ block: 'center', inline: 'nearest' });
    } catch (e) { $('swDocument').innerHTML = `<div class="sw-empty sw-error">${esc(e.message || '模板预览失败，请检查 Word 文件。')}</div>`; documentReady = false; $('swDrawRegion').disabled = true; renderOutline(); status(); renderConfirmAll(); renderConfirmationStats(); }
  }
  function markImportedDocument() {
    const nodes = [], ranges = [];
    const walker = document.createTreeWalker($('swDocument'), NodeFilter.SHOW_TEXT);
    let node, full = '';
    while ((node = walker.nextNode())) {
      if (node.parentElement.closest('style,script')) continue;
      nodes.push({ node, start: full.length, end: full.length + node.textContent.length }); full += node.textContent;
    }
    const drawings = [...$('swDocument').querySelectorAll('article img, article svg')];
    skill.parts.forEach((p) => {
      if (p.anchor.kind === 'region') return;
      if (p.anchor.kind === 'drawing') {
        const target = drawings[p.anchor.index];
        if (target) {
          const wrapper = document.createElement('span');
          wrapper.className = `sw-mark sw-drawing-mark is-${p.type}`;
          wrapper.dataset.partId = p.id; wrapper.tabIndex = 0; wrapper.setAttribute('role', 'button');
          target.replaceWith(wrapper); wrapper.appendChild(target);
        }
        else missingAnchors.add(p.id);
        return;
      }
      let index = -1, from = 0;
      for (let i = 0; i <= p.anchor.occurrence; i++) { index = full.indexOf(p.anchor.text, from); if (index < 0) break; from = index + p.anchor.text.length; }
      const start = nodes.find((n) => n.start <= index && n.end > index);
      const end = nodes.find((n) => n.start < index + p.anchor.text.length && n.end >= index + p.anchor.text.length);
      if (index < 0 || !start || !end) { missingAnchors.add(p.id); return; }
      const range = document.createRange(); range.setStart(start.node, index - start.start); range.setEnd(end.node, index + p.anchor.text.length - end.start);
      ranges.push({ range, p, index });
    });
    ranges.sort((a, b) => b.index - a.index).forEach(({ range, p }) => {
      try {
        const mark = document.createElement('mark'); mark.className = `sw-mark is-${p.type}`; mark.dataset.partId = p.id; mark.title = `${names[p.type]} · ${p.name}`; mark.tabIndex = 0; mark.setAttribute('role', 'button');
        mark.appendChild(range.extractContents()); range.insertNode(mark);
      } catch (_) { missingAnchors.add(p.id); }
    });
  }
  function regionPages() {
    return [...$('swDocument').querySelectorAll(skill.reportTemplate.source === 'sample' ? '.sw-word-page' : 'section.docx')];
  }
  function positionRegion(el, anchor) {
    el.style.left = `${anchor.x}%`; el.style.top = `${anchor.y}%`;
    el.style.width = `${anchor.w}%`; el.style.height = `${anchor.h}%`;
  }
  function renderManualMarks() {
    const pages = regionPages();
    skill.parts.filter((p) => p.anchor?.kind === 'region').forEach((p) => {
      if ($('swDocument').querySelector(`[data-part-id="${CSS.escape(p.id)}"]`)) return;
      const page = pages[p.anchor.page - 1];
      if (!page) { missingAnchors.add(p.id); return; }
      const mark = document.createElement('button');
      mark.type = 'button'; mark.className = `sw-mark sw-manual-mark is-${p.type}`; mark.dataset.partId = p.id;
      positionRegion(mark, p.anchor); page.appendChild(mark); missingAnchors.delete(p.id);
    });
  }
  function cancelDrag() {
    if (!drag) return;
    const previous = drag; drag = null; previous.box.remove();
    if (previous.page.hasPointerCapture?.(previous.pointerId)) previous.page.releasePointerCapture(previous.pointerId);
  }
  function setDrawingMode(enabled) {
    cancelDrag(); drawingMode = enabled;
    $('swDocument').classList.toggle('is-drawing', enabled);
    $('swDrawHint').classList.toggle('hidden', !enabled);
    $('swDrawRegion').setAttribute('aria-pressed', String(enabled));
    $('swDrawRegion').innerHTML = enabled ? UI.icon('close') + '取消框选' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M12 8v8M8 12h8"/></svg>框选新增';
  }
  function pointInPage(event, page) {
    const rect = page.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return { x: Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100)), y: Math.max(0, Math.min(100, (event.clientY - rect.top) / rect.height * 100)) };
  }
  function updateDrag(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const point = pointInPage(event, drag.page); if (!point) return;
    drag.anchor = { kind: 'region', page: drag.pageNumber, x: Math.min(drag.start.x, point.x), y: Math.min(drag.start.y, point.y), w: Math.abs(drag.start.x - point.x), h: Math.abs(drag.start.y - point.y) };
    positionRegion(drag.box, drag.anchor);
  }
  function configureRegion(anchor, box) {
    let saving = false;
    const form = `<form id="swRegionForm" class="sw-form"><label>内容类型<select id="swRegionType"><option value="metric">指标</option><option value="chart">图表</option><option value="analysis">自定义</option></select></label><label>标注名称<input id="swRegionName" required maxlength="100" placeholder="例如：本月节资金额"></label><p class="sw-help">已框选第 ${anchor.page} 页区域。添加后在右侧配置 SQL 或提示词，并测试确认。</p></form>`;
    const { host, close } = UI.modal('新增标注项', '补充模板中遗漏的指标、图表或自定义内容。', form, button('close', '取消', 'data-close') + button('plus', '添加并配置', 'id="swRegionAdd"', 'primary-btn'), { onClose: () => { if (saving) return false; box.remove(); return true; } });
    host.querySelector('#swRegionName').focus();
    host.querySelector('form').onsubmit = (event) => { event.preventDefault(); host.querySelector('#swRegionAdd').click(); };
    host.querySelector('#swRegionAdd').onclick = () => {
      if (saving || !host.querySelector('form').reportValidity()) return;
      const name = host.querySelector('#swRegionName').value.trim();
      if (!name) return message('请填写标注名称。');
      const type = host.querySelector('#swRegionType').value;
      const partId = `manual-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      saving = true;
      try {
        skill = updateSkill((s) => {
          s.parts.push(Store.preparePart({ id: partId, type, name, theme: s.themes[0] || '', allowedThemes: [...s.themes], source: 'manual', sourceText: `第 ${anchor.page} 页手动框选区域`, anchor, confirmed: false, result: null, messages: [] }, 0, s.promptVariables));
          s.enabled = false;
        });
        saving = false; close();
        renderManualMarks(); renderHeader(); selectPart(partId, false);
        message('标注已添加，请配置并测试确认。');
      } catch (e) { saving = false; fail(e); }
    };
  }
  $('swDrawRegion').onclick = () => {
    if (busy || !documentReady) return;
    if (!drawingMode && !saveDraft()) return;
    setDrawingMode(!drawingMode);
  };
  $('swDocument').addEventListener('pointerdown', (event) => {
    if (!drawingMode || busy || event.button !== 0 || drag) return;
    const page = event.target.closest('.sw-word-page,section.docx');
    if (!page || !$('swDocument').contains(page)) return;
    const start = pointInPage(event, page); if (!start) return;
    event.preventDefault(); event.stopPropagation();
    const box = document.createElement('div'); box.className = 'sw-region-selection'; page.appendChild(box);
    drag = { page, pageNumber: regionPages().indexOf(page) + 1, box, start, pointerId: event.pointerId };
    positionRegion(box, { ...start, w: 0, h: 0 });
    page.setPointerCapture?.(event.pointerId);
  }, true);
  $('swDocument').addEventListener('pointermove', (event) => { if (drag) { event.preventDefault(); updateDrag(event); } });
  $('swDocument').addEventListener('pointerup', (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    event.preventDefault(); updateDrag(event);
    const completed = drag; drag = null;
    if (completed.page.hasPointerCapture?.(event.pointerId)) completed.page.releasePointerCapture(event.pointerId);
    const rect = completed.page.getBoundingClientRect(), a = completed.anchor;
    if (!a || a.w * rect.width / 100 < 8 || a.h * rect.height / 100 < 8) { completed.box.remove(); message('框选区域过小，请拖动框选完整内容。'); return; }
    setDrawingMode(false); configureRegion(a, completed.box);
  });
  $('swDocument').addEventListener('pointercancel', cancelDrag);
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && drawingMode) { event.preventDefault(); setDrawingMode(false); } });
  $('swConfigFields').addEventListener('input', (e) => {
    if (!draft || busy) return;
    if (e.target.matches('[data-execution-search]')) {
      const keyword = e.target.value.trim().toLowerCase();
      const dropdown = e.target.closest('[data-execution-dropdown]');
      const options = [...dropdown.querySelectorAll('[data-execution-choice]')];
      options.forEach((option) => { option.hidden = !option.dataset.executionSearchText.toLowerCase().includes(keyword); });
      dropdown.querySelector('[data-execution-empty]').hidden = options.some((option) => !option.hidden);
      return;
    }
    if (e.target.matches('.sq-sql-input')) {
      if (e.isTrusted) positionedSqlInputs.add(e.target);
      const query = currentSqlQuery();
      if (!query) return;
      query.sql = e.target.value;
      Store.syncExecutionTheme(query, draft, true);
      refreshExecutionFields();
      markConfigDirty(); return;
    }
    if (e.target.dataset.field !== 'prompt') return;
    draft.prompt = e.target.value;
    markConfigDirty();
  });
  $('swConfigFields').addEventListener('change', (event) => {
    if (!busy && draft && event.target.matches('[data-execution-theme]')) setExecutionTheme(event.target.value);
  });
  $('swConfigFields').addEventListener('click', (event) => {
    const summary = event.target.closest('[data-execution-dropdown] summary');
    if (busy && summary) event.preventDefault();
    if (!draft || busy) return;
    const choice = event.target.closest('[data-execution-choice]');
    if (choice && !choice.disabled) {
      setExecutionTheme(choice.dataset.executionChoice);
      const dropdown = choice.closest('[data-execution-dropdown]');
      dropdown.open = false;
      dropdown.querySelector('summary').focus();
      return;
    }
    if (event.target.matches('.sq-sql-input')) {
      positionedSqlInputs.add(event.target);
      return;
    }
    const format = event.target.closest('[data-sql-action="format"]');
    if (format) {
      positionedSqlInputs.delete(format.closest('.sq-sql-editor').querySelector('.sq-sql-input'));
      return;
    }
    const variable = event.target.closest('[data-sql-variable]');
    if (variable) {
      const input = variable.closest('.sw-sql-help').previousElementSibling.querySelector('.sq-sql-input');
      if (!input || input.disabled || input.readOnly) return;
      const label = variable.dataset.sqlVariable;
      if (!Store.validSqlVariableName(label)) {
        message('此变量名不能用于 SQL，请在技能基本信息中修改。');
        return;
      }
      if (!positionedSqlInputs.has(input)) {
        message('请先在 SQL 框内将光标移到要插入变量的位置。');
        return;
      }
      input.setRangeText(Store.sqlVariableToken(label), input.selectionStart, input.selectionEnd, 'end');
      input.focus({ preventScroll: true });
      input.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    if (draft.type !== 'analysis') return;
    const remove = event.target.closest('[data-delete-sql-id]');
    if (remove) { deleteSqlQuery(remove.dataset.deleteSqlId); return; }
    const tab = event.target.closest('[data-sql-query-id]');
    if (tab) {
      activateSqlQuery(tab.dataset.sqlQueryId); tab.focus(); return;
    }
    const action = event.target.closest('[data-sql-query-action]')?.dataset.sqlQueryAction;
    if (action === 'add') {
      const queries = draft.sqlQueries;
      let index = queries.length + 1;
      while (queries.some((query) => query.name.trim() === `指标 ${index}`)) index++;
      const query = { id: `sql-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: `指标 ${index}`, sql: '', unit: '', allowedThemes: [...skill.themes] };
      queries.push(query); activeSqlId = query.id;
      renderAnalysisSql(); markConfigDirty(); $('swAnalysisSql').querySelector('[aria-selected="true"]').focus();
    }
  });
  $('swConfigFields').addEventListener('dblclick', (event) => {
    const tab = event.target.closest('[data-sql-query-id]');
    if (tab && draft?.type === 'analysis' && !busy) { event.preventDefault(); beginSqlTabRename(tab); }
  });
  $('swConfigFields').addEventListener('focusout', (event) => {
    if (event.target.matches('[data-sql-rename-id]')) finishSqlTabRename(event.target);
  });
  $('swConfigFields').addEventListener('keydown', (event) => {
    const dropdown = event.target.closest('[data-execution-dropdown][open]');
    if (dropdown && event.key === 'Escape') {
      event.preventDefault();
      dropdown.open = false;
      dropdown.querySelector('summary').focus();
      return;
    }
    const movesSqlCaret = /^(Arrow(Left|Right|Up|Down)|Home|End|PageUp|PageDown|Tab)$/.test(event.key)
      || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a');
    if (event.target.matches('.sq-sql-input') && movesSqlCaret) {
      positionedSqlInputs.add(event.target);
      return;
    }
    if (event.target.matches('[data-sql-rename-id]')) {
      if (!event.isComposing && ['Enter', 'Escape'].includes(event.key)) {
        event.preventDefault(); event.stopPropagation();
        const tab = event.target.parentElement.querySelector('[data-sql-query-id]');
        finishSqlTabRename(event.target, event.key === 'Escape'); tab.focus();
      }
      return;
    }
    const tab = event.target.closest('[role="tab"][data-sql-query-id]');
    if (tab && !busy && event.key === 'F2') { event.preventDefault(); beginSqlTabRename(tab); return; }
    if (!tab || busy || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const queries = draft.sqlQueries, index = queries.findIndex((query) => query.id === tab.dataset.sqlQueryId);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? queries.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + queries.length) % queries.length;
    activateSqlQuery(queries[next].id); $('swAnalysisSql').querySelector('[aria-selected="true"]').focus();
  });
  document.addEventListener('click', (event) => {
    const dropdown = $('swConfigFields').querySelector('[data-execution-dropdown][open]');
    if (dropdown && !dropdown.contains(event.target)) dropdown.open = false;
  });
  $('swConfigFields').addEventListener('toggle', (event) => {
    if (event.target.matches('[data-execution-dropdown][open]') && !busy) event.target.querySelector('[data-execution-search]').focus();
  }, true);
  $('swTestPrompt').addEventListener('input', () => {
    if (busy || globalTest) return;
    try {
      ensureTestSkillTag();
      const values = new Map(promptParameters().map((parameter) => [parameter.key, parameterValue(parameter)]));
      skill = updateSkill((current) => {
        current.testParams.forEach((parameter) => {
          if (values.has(parameter.key)) parameter.value = values.get(parameter.key);
        });
      });
      lastGlobalTestStatus = '测试提问已变更，请重新执行全局测试';
      $('swTestParamError').classList.add('hidden');
      renderTestParamStatus();
      if (!missingTestParams().length) $('swTestPromptState').textContent = '已调整本次测试提问';
      renderResult(); status(); renderGlobalTest();
    } catch (error) { fail(error); }
  });
  $('swTestPrompt').addEventListener('click', (event) => {
    const variable = event.target.closest('[data-test-param]');
    if (!variable || busy || globalTest || (variable.textContent && variable.textContent !== variable.dataset.placeholder)) return;
    const range = document.createRange();
    range.selectNodeContents(variable);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  });
  $('swSearchForm').onsubmit = searchDocument;
  $('swPartSearch').oninput = () => { if (!$('swPartSearch').value.trim()) { searchTerm = ''; renderIndex(); syncMarks(); } };
  $('swDocument').onclick = (e) => { if (drawingMode || document.querySelector('#swRegionForm')) { e.preventDefault(); return; } const target = e.target.closest('[data-part-id]'); if (target && !$('swDocument').classList.contains('hide-marks')) { e.preventDefault(); selectPart(target.dataset.partId, false); } };
  $('swDocument').onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.partId) { e.preventDefault(); selectPart(e.target.dataset.partId, false); } };
  $('swSave').onclick = () => { if (saveDraft()) message('当前配置已保存。'); };
  $('swRun').onclick = () => singleTest ? stopSingleTest() : test();
  $('swRunAll').onclick = () => globalTest ? stopGlobalTest() : testAll();
  $('swLocateConfirmed').onclick = () => locateFirstByConfirmation(true);
  $('swLocateUnconfirmed').onclick = () => locateFirstByConfirmation(false);
  $('swFailureTrigger').onclick = () => failurePanel ? closeFailurePanel() : openFailurePanel();
  $('swConfirmAll').onclick = confirmAllParts; $('swAISend').onclick = () => handleAISend(); $('swConfirmPart').onclick = confirmPart;
  $('swDeletePart').onclick = deletePart;
  $('swChat').addEventListener('click', (event) => {
    const control = event.target.closest('[data-sw-chat-action]');
    if (!control) return;
    const action = control.dataset.swChatAction;
    if (action === 'cancel') { closeAIQuestionEdit(true); return; }
    if (action === 'stop-reply') { requestExecutionStop(aiRun?.control); return; }
    const replyHost = control.closest('.sw-chat-response');
    const turn = aiReplies.get(replyHost);
    if (turn) {
      if (action === 'copy-reply') copyAIChatText(turn.answer.text, control, '已复制回复');
      if (action === 'regenerate') regenerateAIReply(turn, replyHost, control);
      return;
    }
    const row = control.closest('.sw-chat-question');
    const question = aiQuestions.get(row);
    if (!question) return;
    if (action === 'copy' && question.text) copyAIChatText(question.text, control, '已复制问题');
    if (action === 'edit' && !busy) openAIQuestionEdit(row, question);
  });
  $('swChat').addEventListener('submit', (event) => {
    const form = event.target;
    if (!form.matches('.sw-chat-edit')) return;
    event.preventDefault();
    const question = aiQuestions.get(form.parentElement);
    if (busy || !question) return;
    const editor = form.querySelector('textarea'), request = editor.value.trim();
    if (!request) { message('请输入问题'); editor.focus(); return; }
    runAIAdjustment(request, question.attachments || [], { fromEdit: true });
  });
  $('swChat').addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.isComposing || !event.target.closest('.sw-chat-edit')) return;
    event.preventDefault(); event.stopPropagation();
    closeAIQuestionEdit(true);
  });
  $('swAIInput').oninput = syncAIComposer;
  $('swAIInput').onkeydown = (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    handleAISend(true);
  };
  $('swAIInput').onpaste = (event) => {
    const data = event.clipboardData;
    if (!data) return;
    const items = Array.from(data.items || []).filter((item) => item.kind === 'file').map((item) => item.getAsFile()).filter(Boolean);
    const files = items.length ? items : Array.from(data.files || []);
    if (!files.length) return;
    event.preventDefault();
    if (busy) { message('当前对话暂不能添加附件，请在本轮结束后粘贴。'); return; }
    addAIUploads(files);
  };
  [['swAIImage', 'swAIImageInput', 'image'], ['swAIFile', 'swAIFileInput', 'file']].forEach(([buttonId, inputId, type]) => {
    const input = $(inputId);
    $(buttonId).onclick = () => input.click();
    input.onchange = () => {
      addAIUploads(Array.from(input.files || []), type);
      input.value = '';
    };
  });
  $('attachmentPreviewList').addEventListener('attachmentschange', syncAIComposer);
  $('swNext').onclick = () => {
    if (!saveDraft()) return;
    const start = skill.parts.findIndex((p) => p.id === selectedId);
    const next = [...skill.parts.slice(start + 1), ...skill.parts.slice(0, start + 1)].find((p) => !p.confirmed);
    if (next) selectPart(next.id); else message('全部内容已确认。');
  };
  $('swBack').onclick = (e) => { if (busy || globalTest || !saveDraft()) { e.preventDefault(); if (busy || globalTest) message(globalTest ? '全局测试仍在执行，请完成后返回。' : '当前操作正在执行，请稍候。'); } };
  window.addEventListener('beforeunload', (e) => { if (dirty || busy || globalTest) { e.preventDefault(); e.returnValue = ''; } });
  window.addEventListener('storage', (e) => {
    const themesChanged = e.key === window.AnalysisThemeCatalog.key;
    if (e.key !== Store.key && !themesChanged) return;
    if (dirty || busy || globalTest || drawingMode || document.querySelector('#swRegionForm,[data-content-modal]')) {
      if (themesChanged && !busy) refreshExecutionFields(true);
      message(themesChanged ? '分析主题已更新，请核对当前 SQL 的执行主题和执行库。' : '其他窗口已更新技能；当前修改保留，请完成操作后核对。');
      return;
    }
    const next = Store.load().find((s) => s.id === id);
    if (!next) { message('技能已在其他窗口删除。'); location.href = 'knowledge-skill.html'; return; }
    if (next.enabled) { message('技能已启用，内容配置已关闭。'); location.href = 'knowledge-skill.html'; return; }
    if (next.analysisJob || next.contentVersion !== openedContentVersion) { message('技能已重新分析，请从列表查看最新配置。'); location.href = 'knowledge-skill.html'; return; }
    skill = next; renderManualMarks(); renderTestContext();
    const current = skill.parts.find((p) => p.id === selectedId) || skill.parts[0];
    if (current) selectPart(current.id, false);
    else emptyPart();
    renderHeader(); renderIndex(); syncMarks();
  });
  setupResize(); setupOutline(); renderHeader(); renderIndex(); renderTestContext(); renderGlobalTest();
  if (skill.parts.length) selectPart(skill.parts.find((p) => !p.confirmed)?.id || skill.parts[0].id, false);
  else emptyPart();
  preview();
})();
