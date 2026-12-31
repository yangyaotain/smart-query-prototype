/* AI 智能建模：范围、进度及审核共用一个抽屉，按数据源、单表分别保留草稿。 */
(() => {
  'use strict';
  const DM = window.__DM;
  const M = DM.modelTools;
  const icons = window.SQModelIcons;
  const { suggest, commit, canCheck, isPending } = DM.modelPlan;
  const $ = id => document.getElementById('dm' + id);
  const esc = DM.escapeHTML;
  const drawer = $('AnalysisDrawer'), scope = $('Scope'), wrap = $('AnalysisTableWrap');
  const names = { type: '表类型', relation: '关联关系', field: '业务属性' };
  const steps = { type: '识别数据表的业务用途及类型', relation: '分析表之间的关联关系', field: '识别字段业务属性及配置' };
  const status = { new: ['待配置', 'blue'], modify: ['推荐修改', 'warn'], review: ['待确认', 'warn'],
    existing: ['已一致', 'ok'], applied: ['已应用', 'ok'] };
  const pageSize = 10;
  const cacheKey = 'smart-query-model-assistant-runtime-v1';
  let runs = {}, key, source, single, screen, model, visible, pageRows;
  const active = () => runs[key];
  const show = (id, on) => $(id).classList.toggle('hidden', !on);
  const checked = name => Array.from(scope.querySelectorAll('input[name="' + name + '"]:checked'), el => el.value);
  const elapsed = ms => Math.floor(ms / 1000) + ' 秒';
  const label = item => item.alias || item.name;
  const runKey = (src, table) => src.id + '/' + (table || '');

  // 普通导航保存本次模型及分析草稿，真实刷新仅重置本模块。
  try {
    if (performance.getEntriesByType('navigation')[0]?.type === 'reload') sessionStorage.removeItem(cacheKey);
    const saved = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
    if (saved && DM.findSource(saved.sourceId)) {
      DM.DATA.splice(0, DM.DATA.length, ...saved.data);
      DM.activeSourceId = saved.sourceId;
      runs = saved.runs;
    }
  } catch { /* 存储不可用时保留内存状态。 */ }
  window.addEventListener('pagehide', () => {
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify({ sourceId: DM.activeSourceId, data: DM.DATA, runs }));
    } catch { /* 本轮仍可在当前页操作。 */ }
  });

  function updateButton() {
    const src = DM.findSource(DM.activeSourceId).source;
    const run = runs[runKey(src)];
    $('BtnAuto').classList.toggle('is-analyzing', !!run?.running);
    $('AutoLabel').textContent = run?.running ? 'AI 分析中' : run ? '查看建模推荐' : 'AI 智能建模';
    const button = $('DrawerBody').querySelector('[data-model-table]');
    if (button) {
      const job = runs[runKey(src, button.dataset.modelTable)];
      button.textContent = job?.running ? 'AI 分析中' : job ? '查看建模推荐' : 'AI 推荐配置';
    }
  }

  function view(next) {
    screen = next;
    show('Scope', next === 'scope');
    show('ScopeActions', next === 'scope');
    show('AnalysisProcess', next === 'running');
    show('AnalysisResults', next === 'results');
    show('AnalyzeAgain', next === 'results');
    show('AnalysisPagination', next === 'results');
    show('ModelPreview', next === 'preview');
    show('AnalysisSummary', next === 'results');
    const run = active();
    $('AnalysisTitle').textContent = next === 'results' ? 'AI 建模推荐' : next === 'preview' ? '查看数据表' : 'AI 智能建模';
    $('AnalysisSource').textContent = source.name + ' · ' + source.type + ' · ' +
      (single ? label(DM.findTable(source, single)) : (next === 'scope' ? source.tables.length : run.tables.length) + ' 张表');
    drawer.querySelector('.dm-analysis-body').scrollTop = 0;
  }

  function refreshScope() {
    const partial = scope.elements.range.value === 'some';
    show('RangeSection', !single);
    show('TableOptions', partial && !single);
    const count = partial ? checked('tables').length : source.tables.length;
    $('ScopeCount').textContent = '已选 ' + count + ' 张表';
    $('ScopeError').textContent = '';
  }

  function configure() {
    view('scope');
    const run = active();
    scope.reset();
    const tables = run?.tables || (single ? [single] : []);
    scope.elements.range.value = single || run?.partial ? 'some' : 'all';
    scope.querySelectorAll('[name=range]').forEach(input => input.disabled = !!single);
    $('TableOptions').innerHTML = source.tables.filter(t => !single || single === t.name).map(t =>
      '<label><input type="checkbox" name="tables" value="' + esc(t.name) + '"' +
      (tables.includes(t.name) ? ' checked' : '') + (single ? ' disabled' : '') + '>' +
      '<span class="sq-model-label">' + icons.table + '<span class="sq-model-text">' + esc(label(t)) +
      '</span></span> <small>' + esc(t.name) + '</small></label>').join('');
    scope.querySelectorAll('[name=kind]').forEach(input => {
      input.checked = run ? run.kinds.includes(input.value) : !single || input.value !== 'relation';
    });
    $('BusinessNote').value = run?.note || '';
    refreshScope();
  }

  function tick(id) {
    const run = runs[id];
    if (!run?.running) return;
    const since = Date.now() - run.started;
    const stages = ['扫描数据表及字段结构', ...run.kinds.map(k => steps[k]), '检查模型配置的一致性', '生成建模推荐方案'];
    const index = Math.floor(since / 800);
    const open = key === id && screen === 'running';
    if (index >= stages.length) {
      run.running = false;
      run.elapsed = stages.length * 800;
      updateButton();
      if (open) results(true);
      return;
    }
    if (open) {
      const pct = Math.floor(100 * (index + 0.5) / stages.length);
      $('AnalysisElapsed').textContent = elapsed(since);
      $('AnalysisPct').textContent = $('AnalysisFill').style.width = pct + '%';
      $('AnalysisProgress').setAttribute('aria-valuenow', pct);
      $('ProcessNote').textContent = run.kinds.map(k => names[k]).join('、') + (run.note ? ' · 已结合业务说明' : '');
      $('AnalysisSteps').innerHTML = stages.map((stage, i) =>
        '<li class="' + (i < index ? 'is-done' : i === index ? 'is-current' : '') + '"><span class="dm-analysis-step-marker">' +
        (i < index ? '✓' : i + 1) + '</span><span>' + stage + '</span><small class="dm-analysis-step-status">' +
        (i < index ? '已完成' : i === index ? '进行中' : '待开始') + '</small></li>').join('');
    }
    setTimeout(() => tick(id), 400);
  }

  function start(event) {
    event.preventDefault();
    const partial = scope.elements.range.value === 'some';
    const tables = partial ? checked('tables') : source.tables.map(t => t.name);
    const kinds = checked('kind');
    if (!tables.length || !kinds.length) {
      $('ScopeError').textContent = !tables.length ? '请至少选择一张数据表。' : '请至少选择一项分析内容。';
      return;
    }
    const run = runs[key] = { partial, tables, kinds, note: $('BusinessNote').value.trim(), started: Date.now(),
      running: true, base: {}, edits: {}, applied: {}, selected: [], tab: kinds[0], filters: {}, pages: {} };
    suggest(source, run);
    view('running');
    updateButton();
    $('AnalysisClose').focus();
    tick(key);
  }

  function open(table) {
    source = DM.findSource(DM.activeSourceId).source;
    single = table || '';
    key = runKey(source, single);
    show('AnalysisDrawer', true);
    show('AnalysisMask', true);
    $('BtnAuto').setAttribute('aria-expanded', 'true');
    if (!active()) configure();
    else if (active().running) view('running');
    else results(true);
    $('AnalysisClose').focus();
  }

  function close() {
    screen = '';
    show('AnalysisDrawer', false);
    show('AnalysisMask', false);
    $('BtnAuto').setAttribute('aria-expanded', 'false');
    const trigger = single && $('DrawerBody').querySelector('[data-model-table]');
    (trigger || $('BtnAuto')).focus();
  }

  function preview(table) {
    view('preview');
    const grid = (heads, rows, schema = false) => '<div class="dmd-preview-wrap"><table class="dmd-table"><thead><tr>' +
      heads.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map(row => '<tr>' + row.map((v, index) => '<td>' + (schema && index === 0
        ? '<span class="sq-model-label">' + icons.field + '<span class="sq-model-text">' + esc(v) + '</span></span>'
        : esc(v)) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
    $('ModelPreview').innerHTML = '<button type="button" data-sq-icon="back" class="ghost-btn" data-back>返回推荐</button>' +
      '<h4 class="sq-model-label">' + icons.table + esc(label(table) + ' · ' + table.name) + '</h4><p>' + esc(table.comment) + '</p><h4>表结构</h4>' +
      grid(['字段名', '别名', '数据类型', '属性', '业务属性'], table.fields.map(f => [f.name, f.alias, f.type,
        [f.pk && '主键', f.fk && '外键', f.nn && '非空'].filter(Boolean).join('、') || '—', describe([f.bizType, f.bizExtra])]), true) +
      '<h4>数据预览</h4>' + grid(table.fields.map(label), table.preview);
    $('ModelPreview').querySelector('button').focus();
  }

  function describe([biz, extra]) {
    if (!biz) return '未配置';
    return M.optionLabel([...M.FACT_FIELD_BIZ_OPTIONS, ...M.DIM_FIELD_BIZ_OPTIONS], biz) +
      (extra ? ' · ' + (biz === 'dimension' ? M.getDimensionLabel(extra) || '维度已变更' : extra) : '');
  }

  const meta = text => '<span class="dm-analysis-meta">' + text + '</span>';
  const diff = text => '<span class="dm-analysis-diff">' + esc(text) + '</span>';
  const warningIcon = '<svg class="btn-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5a2.3 2.3 0 0 1 4 0l8 14a1.4 1.4 0 0 1-1.3 2H3.3A1.4 1.4 0 0 1 2 19Z"/><path d="M12 10v4m0 3v.2"/></svg>';
  const explanation = text => '<span class="dma-help" tabindex="0" role="img" data-sq-tip aria-label="' + esc(text) +
    '"><svg class="btn-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/></svg></span>';
  const link = (table, filters) => '<button type="button" class="dma-table-link sq-model-label" data-preview="' + esc(table.name) +
    '" data-sq-tip aria-label="查看' + esc(label(table) + ' · ' + table.name) + '">' + icons.table +
    '<span class="sq-model-text">' + keywordHighlight.html(label(table), filters.table) + '</span></button>';
  let adjusting = '';
  function rowHTML(row, filters, last = false) {
    const { kind, id, table, field, current, value } = row;
    const editing = adjusting === id;
    const editable = isPending(row) || editing;
    const control = (name, options, selected, title) => editable
      ? '<select aria-label="' + esc(label(field || table) + ' ' + title) + '" class="dmd-biz-select" data-edit="' + name +
        '">' + M.buildOptions(options, selected) + '</select>'
      : esc(M.optionLabel(options, selected));
    const fieldLabel = f => '<span class="sq-model-label">' + icons.field +
      '<span class="sq-model-text" data-sq-tip data-tip="' + esc(label(f) + ' · ' + f.name) + '">' +
      keywordHighlight.html(label(f), filters.field) + meta(keywordHighlight.html(f.name, filters.field)) + '</span>' +
      (kind === 'field' ? explanation(row.reason) : '') + '</span>';
    const notes = [];
    if (row.risk) notes.push(diff(row.risk));
    if (row.block) notes.push(diff(row.block));
    if (row.affected) notes.push(diff('切换类型将清除 ' + row.affected + ' 项不兼容的字段配置。'));
    let cells;
    if (kind === 'type') {
      cells = [link(table, filters) + meta(keywordHighlight.html(table.name, filters.table)),
        esc(M.getTableTypeMeta(current).label), control('type', M.TABLE_OPTIONS, value, '推荐类型')];
    } else if (kind === 'relation') {
      const endpoint = (t, f) => link(t, filters) + fieldLabel(f);
      const join = control('join', ['left', 'inner', 'right', 'full'].map(k => ({ key: k, label: k.toUpperCase() + ' JOIN' })), row.c.join, '关联类型');
      cells = [endpoint(table, field), endpoint(row.target, row.other), join + meta(row.c.cardinality || '')];
      if (row.existing && row.changed) {
        const r = row.existing;
        const mapping = r.from !== table.name || M.mappingKey(r.mappings) !== M.mappingKey(row.c.mappings)
          ? ' · ' + r.from + ' → ' + r.to + ' · ' + r.mappings.map(m => m.fromField + ' = ' + m.toField).join('、') : '';
        notes.push(meta(esc('当前 ' + r.join.toUpperCase() + ' JOIN' + mapping)));
      }
    } else {
      const [biz, extra] = value;
      const attribute = control('biz', row.type === 'fact' ? M.FACT_FIELD_BIZ_OPTIONS : M.DIM_FIELD_BIZ_OPTIONS, biz, '推荐属性');
      let config = meta(biz === 'measure' ? '无需配置' : '—');
      if (biz === 'dimension') config = editable ? M.buildDimensionPicker(extra, field.name, model.dimensions, field.pk)
        : esc(M.getDimensionLabel(extra) || (field.pk ? '本表标识' : '未指定维度表'));
      if (biz === 'stat_time' || biz === 'time') config = control('extra', M.TIME_FORMATS.map(fmt => ({ key: fmt, label: fmt })), extra, '时间格式');
      cells = [fieldLabel(field),
        esc(describe(current)), attribute, config];
      if (row.deps.length) notes.push(meta('需一并应用 ' + row.deps.map(dep => {
        const item = model.rows.find(r => r.id === dep);
        return esc(label(item.table) + (item.kind === 'type' ? ' → ' + M.getTableTypeMeta(item.value).label : '与' + label(item.target) + '的关联'));
      }).join('、')));
    }
    if (kind !== 'field') cells.push(notes.join('') + (notes.length ? meta(esc(row.reason)) : esc(row.reason)));
    const [text, tone] = status[row.status];
    const badge = '<span class="dma-state dma-' + row.status + ' status-' + tone + '">' +
      (row.status === 'review' ? warningIcon : row.status === 'applied' ? '<span data-sq-icon="check" aria-hidden="true"></span>' : '') + text + '</span>';
    let action = '—';
    if (isPending(row) && !row.block) {
      action = '<button type="button" class="sq-row-action" data-sq-icon="check" data-apply>' +
        (!row.changed ? '核对' : row.risk ? '核对应用' : row.status === 'modify' ? '应用修改' : '应用') + '</button>';
    } else if (!isPending(row)) {
      action = '<button type="button" class="sq-row-action dma-adjust" data-sq-icon="' + (editing ? 'close' : 'edit') + '" data-adjust>' +
        (editing ? '收起' : '调整') + '</button>';
    }
    const box = '<input type="checkbox" data-select aria-label="选择' + esc(label(table) + (field ? label(field) : '')) + '"' +
      (canCheck(row) ? '' : ' disabled') + (active().selected.includes(id) ? ' checked' : '') + '>';
    const note = kind === 'field' && notes.length
      ? '<tr class="dma-note"><td></td><td colspan="6" class="' + (last ? '' : 'sq-model-continuation') + '">' +
        notes.join('') + '</td></tr>' : '';
    const childCell = '<td class="sq-model-child' + (last ? ' sq-model-last' : '') + '">';
    return '<tr data-id="' + esc(id) + '" class="' + (note ? 'dma-with-note ' : '') + (!editable ? 'dma-settled' : '') + '">' +
      [box, ...cells, badge, action].map((cell, index) =>
        (kind === 'field' && index === 1 ? childCell : '<td>') + cell + '</td>').join('') + '</tr>' + note;
  }

  // 业务属性以整张表为单位分页，组内选择只覆盖符合当前筛选条件的可应用字段。
  function resultPages(tab) {
    const pages = [[]];
    for (const row of visible) {
      let page = pages[pages.length - 1];
      if (page.length >= pageSize && (tab !== 'field' || page[page.length - 1].table !== row.table)) {
        page = [];
        pages.push(page);
      }
      page.push(row);
    }
    return pages;
  }

  function fieldGroups(filters) {
    return [...new Set(pageRows.map(r => r.table))].map(table => {
      const rows = pageRows.filter(r => r.table === table);
      const pending = rows.filter(isPending).length;
      const open = !active().collapsed.includes(table.name);
      const type = rows[0].type;
      const name = esc(table.name);
      const toggle = '<button type="button" class="dma-toggle" data-toggle="' + name + '" aria-expanded="' + open +
        '" data-sq-tip aria-label="' + (open ? '收起' : '展开') + esc(label(table)) + '字段">' + icons.chevron + '</button>';
      return '<tr class="dma-group"><td><input type="checkbox" data-group="' + name + '" aria-label="选择' +
        esc(label(table)) + '组内可应用的字段"></td><td colspan="6"><div>' + toggle + link(table, filters) +
        '<span>' + keywordHighlight.html(table.name, filters.table) + '</span><span class="dma-group-count">' +
        (table.type === type ? '' : '推荐为') + M.getTableTypeMeta(type).label + ' · ' + rows.length + ' 个字段 · ' +
        pending + ' 项待处理</span></div></td></tr>' + (open ? rows.map((r, index) => rowHTML(r, filters, index === rows.length - 1)).join('') : '');
    }).join('');
  }

  function results(reset = false) {
    if (screen !== 'results') view('results');
    const run = active(), tab = run.tab;
    model = suggest(source, run);
    const { rows, tables } = model;
    const filters = run.filters[tab] || {};
    run.collapsed ||= [];
    if (reset) {
      adjusting = '';
      $('AnalysisTable').value = filters.table || '';
      $('AnalysisField').value = filters.field || '';
      $('AnalysisStatus').value = filters.status || '';
      wrap.scrollTop = wrap.scrollLeft = 0;
    }
    run.selected = run.selected.filter(id => rows.some(r => r.id === id && canCheck(r)));
    const fieldCount = tables.reduce((sum, table) => sum + table.fields.length, 0);
    $('AnalysisSummary').textContent = ' · ' + fieldCount + ' 个字段 · ' + rows.filter(r => r.status === 'review').length +
      ' 项待确认 · 用时 ' + elapsed(run.elapsed);
    $('ModelTabs').innerHTML = run.kinds.map(kind => {
      const count = rows.filter(r => r.kind === kind && isPending(r)).length;
      return '<button type="button" class="dmd-tab' + (kind === tab ? ' active' : '') + '" data-kind-tab="' +
        kind + '" aria-pressed="' + (kind === tab) + '">' + names[kind] + '推荐<span class="' + (count ? '' : 'is-zero') +
        '" aria-label="' + count + ' 项待处理">' + count + '</span></button>';
    }).join('');
    show('FieldFilter', tab !== 'type');
    const matches = (query, ...items) => !query || items.some(t => t && keywordHighlight.pattern(query).test(t.name + ' ' + t.alias));
    visible = rows.filter(r => r.kind === tab && matches(filters.table, r.table, r.target) &&
      matches(filters.field, r.field, r.other) && (!filters.status || r.status === filters.status));
    const groups = resultPages(tab);
    const pages = groups.length;
    const page = run.pages[tab] = Math.min(run.pages[tab] || 1, pages);
    pageRows = groups[page - 1];
    const heads = {
      type: ['表名称', '当前类型', 'AI 推荐类型', '推荐说明'],
      relation: ['源表及字段', '目标表及字段', '关联类型', '推荐说明'],
      field: ['字段名称', '当前属性', 'AI 推荐属性', '推荐配置']
    };
    const empty = rows.some(r => r.kind === tab) ? '没有符合查询条件的推荐' :
      tab === 'field' ? '当前范围没有可配置的事实表或维度表，请先核对表类型。' : '当前范围未发现可推荐的关联关系。';
    const checkbox = '<input type="checkbox" id="dmCheckPage" aria-label="选择本页可批量应用的推荐">';
    const labels = [checkbox, ...heads[tab], '状态', '操作'];
    const body = (tab === 'field' ? fieldGroups(filters) : pageRows.map(r => rowHTML(r, filters)).join('')) ||
      '<tr><td colspan="7">' + empty + '</td></tr>';
    wrap.innerHTML = '<table class="data-table dma-grid dma-' + tab + '"><thead><tr>' +
      labels.map(h => '<th scope="col">' + h + '</th>').join('') + '</tr></thead><tbody>' + body + '</tbody></table>';
    $('AnalysisPageInfo').textContent = '共 ' + visible.length + ' 项';
    $('PageNumber').textContent = page + ' / ' + pages;
    $('AnalysisPrev').disabled = page === 1;
    $('AnalysisNext').disabled = page === pages;
    updateSelection();
  }

  function updateSelection() {
    const run = active();
    function reflect(box, rows) {
      const available = rows.filter(canCheck);
      const count = available.filter(r => run.selected.includes(r.id)).length;
      box.disabled = !available.length;
      box.checked = !!available.length && available.length === count;
      box.indeterminate = count > 0 && count < available.length;
    }
    reflect($('CheckPage'), pageRows);
    wrap.querySelectorAll('[data-group]').forEach(box => reflect(box, pageRows.filter(r => r.table.name === box.dataset.group)));
    $('SelectedInfo').textContent = '已选 ' + run.selected.length + ' 项' +
      (run.selected.some(id => !pageRows.some(r => r.id === id)) ? '（含其他页或分类）' : '');
    wrap.querySelectorAll('[data-select]').forEach(el => el.checked = run.selected.includes(el.closest('tr').dataset.id));
    const total = visible.filter(canCheck).length;
    $('ApplyAll').textContent = '全部应用（' + total + '）';
    $('ApplyAll').disabled = !total;
    $('ApplySelected').textContent = '应用所选（' + run.selected.length + '）';
    $('ApplySelected').disabled = !run.selected.length;
  }

  function filter(event) {
    event.preventDefault();
    const run = active();
    run.filters[run.tab] = { table: $('AnalysisTable').value.trim(), field: $('AnalysisField').value.trim(), status: $('AnalysisStatus').value };
    run.pages[run.tab] = 1;
    if (run.tab === 'field') run.collapsed = [];
    results(true);
  }

  function edit(row, name, value) {
    const run = active();
    if (row.kind === 'field') {
      const [biz] = row.value;
      run.edits[row.id] = name === 'biz' ? { type: row.type, biz: value } : { type: row.type, biz, extra: value };
    } else {
      run.edits[row.id] = value;
      if (row.kind === 'type') {
        const prefix = 'field:' + row.table.name + ':';
        for (const id of Object.keys(run.edits)) if (id.startsWith(prefix)) delete run.edits[id];
        run.selected = run.selected.filter(id => !id.startsWith(prefix));
      }
    }
    results();
    const tr = wrap.querySelector('[data-id="' + row.id + '"]');
    tr?.querySelector('[data-edit="' + name + '"], [data-role="biz-picker-trigger"]')?.focus({ preventScroll: true });
  }

  function apply(mode, id) {
    if (!RolePermissionStore.check("admin.datamodel.apply")) return;
    const run = active();
    const requested = mode === 'all' ? visible.filter(canCheck).map(r => r.id) : mode === 'selected' ? run.selected : [id];
    const ids = new Set(requested);
    const deps = [];
    for (const row of model.rows) if (ids.has(row.id)) {
      for (const dep of row.deps || []) if (!ids.has(dep)) {
        const item = model.rows.find(r => r.id === dep);
        deps.push(item);
        ids.add(dep);
      }
    }
    const plan = model.rows.filter(r => ids.has(r.id));
    if (!plan.length || plan.some(r => r.block || !isPending(r) || (r.risk && mode !== 'one'))) return;
    const risk = plan.find(r => r.risk);
    const affected = plan.reduce((sum, row) => sum + (row.affected || 0), 0);
    const summary = Object.keys(names).map(kind => {
      const group = plan.filter(r => r.kind === kind);
      const add = group.filter(r => r.changed && !r.current[0]).length;
      const change = group.filter(r => r.changed).length - add;
      if (!group.length) return '';
      const totals = !add && !change ? '<span class="dma-keep">保留当前配置</span>' :
        '<span>新增 <b>' + add + '</b> 项</span><span>修改 <b>' + change + '</b> 项</span>';
      return '<div><strong>' + names[kind] + '</strong>' + totals + '</div>';
    }).filter(Boolean);
    const skipped = visible.filter(r => r.status === 'review').length;
    const target = plan.find(r => r.id === id);
    const scopeLabel = mode === 'one' ? label(target.table) + (target.field ? ' · ' + label(target.field) : '') :
      mode === 'all' ? names[run.tab] + '推荐 · 当前筛选范围内所有分页' : '各页签已勾选的 ' + requested.length + ' 项推荐';
    const warnings = [];
    if (deps.length) warnings.push('需一并应用' + deps.map(r => r.kind === 'type' ? label(r.table) + ' → ' +
      M.getTableTypeMeta(r.value).label : label(r.table) + ' → ' + label(r.target) + '的关联').join('、') + '。');
    if (affected) warnings.push('修改表类型将清除 ' + affected + ' 项不兼容的原字段配置。');
    if (risk) warnings.push(risk.risk);
    if (mode === 'all' && skipped) warnings.push('已排除 ' + skipped + ' 项待确认推荐。');
    DM.showDmConfirm({
      title: risk ? '核对建模推荐' : '确认应用建模推荐', subtitle: source.name + ' · ' + scopeLabel,
      message: '<div class="dma-summary">' + summary.join('') + '</div>' +
        (warnings.length ? '<div class="dma-alerts">' + warnings.map(text => '<div>' + warningIcon + esc(text) + '</div>').join('') + '</div>' : ''),
      danger: false,
      okText: risk ? (risk.changed ? '已核对，应用' : '确认保留') : '确认应用',
      onConfirm() {
        const latest = suggest(source, run).rows.filter(r => ids.has(r.id));
        const signature = items => JSON.stringify(items.map(r => [r.id, r.current, r.value, r.block, r.risk, r.deps, r.affected]));
        if (run !== active() || signature(plan) !== signature(latest)) {
          results();
          return showToast('模型配置已变化，请重新核对。');
        }
        adjusting = '';
        commit(source, run, latest);
        DM.renderTree();
        DM.renderHeader();
        DM.renderTopology();
        if (single) DM.renderTableDrawer(DM.findTable(source, single));
        updateButton();
        results();
        $('AnalysisTitle').focus();
        showToast(risk && !risk.changed ? '已核对并保留当前配置' : '已应用 ' + plan.length + ' 项建模推荐');
      }
    });
  }

  function filterDimensions(input) {
    const menu = input.closest('.dmd-biz-menu');
    const pattern = keywordHighlight.pattern(input.value);
    const options = menu.querySelectorAll('[data-role="biz-picker-option"]');
    options.forEach(item => item.classList.toggle('hidden', !!pattern && !pattern.test(item.textContent)));
    menu.querySelectorAll('.dmd-biz-tree-source,.dmd-biz-tree-domain').forEach(item => {
      const empty = !item.nextElementSibling.querySelector('[data-role="biz-picker-option"]:not(.hidden)');
      item.classList.toggle('hidden', empty);
      item.nextElementSibling.classList.toggle('hidden', empty);
    });
    menu.querySelector('[data-empty]').classList.toggle('hidden', !options.length || !!menu.querySelector('[data-role="biz-picker-option"]:not(.hidden)'));
  }

  function bind() {
    scope.querySelectorAll('[data-model-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icons[el.dataset.modelIcon]));
    updateButton();
    Object.keys(runs).forEach(id => { if (runs[id].running) tick(id); });
    $('DrawerBody').addEventListener('click', e => {
      const trigger = e.target.closest('[data-model-table]');
      if (trigger) open(trigger.dataset.modelTable);
    });
    scope.addEventListener('change', refreshScope);
    scope.addEventListener('submit', start);
    $('AnalysisMask').onclick = $('AnalysisClose').onclick = close;
    $('ScopeCancel').onclick = () => active() ? results(true) : close();
    $('AnalyzeAgain').onclick = configure;
    $('AnalysisFilters').onsubmit = $('AnalysisStatus').onchange = filter;
    $('ModelTabs').onclick = e => {
      const tab = e.target.closest('[data-kind-tab]');
      if (!tab) return;
      active().tab = tab.dataset.kindTab;
      results(true);
      $('ModelTabs').querySelector('.active').focus();
    };
    $('ModelPreview').onclick = e => { if (e.target.closest('[data-back]')) results(); };
    ['AnalysisPrev', 'AnalysisNext'].forEach((name, index) => {
      $(name).onclick = () => {
        const run = active();
        adjusting = '';
        run.pages[run.tab] += index ? 1 : -1;
        wrap.scrollTop = 0;
        results();
      };
    });
    $('ApplyAll').onclick = () => apply('all');
    $('ApplySelected').onclick = () => apply('selected');
    const getRow = el => pageRows.find(row => row.id === el.closest('tr')?.dataset.id);
    wrap.onchange = e => {
      const el = e.target;
      if (el.dataset.edit) return edit(getRow(el), el.dataset.edit, el.value);
      if (!el.matches('[data-select],#dmCheckPage,[data-group]')) return;
      const ids = new Set(active().selected);
      const rows = el.dataset.group ? pageRows.filter(r => r.table.name === el.dataset.group && canCheck(r))
        : el.id === 'dmCheckPage' ? pageRows.filter(canCheck) : [getRow(el)];
      rows.forEach(r => el.checked ? ids.add(r.id) : ids.delete(r.id));
      active().selected = [...ids];
      updateSelection();
    };
    wrap.onclick = e => {
      const el = e.target.closest('button');
      if (!el) return;
      if (el.dataset.toggle) {
        const collapsed = new Set(active().collapsed);
        const name = el.dataset.toggle;
        if (collapsed.has(name)) collapsed.delete(name);
        else collapsed.add(name);
        active().collapsed = [...collapsed];
        results();
        wrap.querySelector('[data-toggle="' + name + '"]').focus({ preventScroll: true });
        return;
      }
      if (el.hasAttribute('data-adjust')) {
        const row = getRow(el);
        adjusting = adjusting === row.id ? '' : row.id;
        results();
        wrap.querySelector('[data-id="' + row.id + '"] ' + (adjusting ? 'select' : '[data-adjust]')).focus({ preventScroll: true });
        return;
      }
      if (el.dataset.preview) return preview(DM.findTable(source, el.dataset.preview));
      if (el.hasAttribute('data-apply')) return apply('one', getRow(el).id);
      if (el.dataset.role === 'biz-picker-option') edit(getRow(el), 'extra', el.dataset.value);
      if (el.dataset.role === 'biz-picker-trigger') el.nextElementSibling.classList.toggle('hidden');
    };
    document.addEventListener('input', e => {
      if (e.target.matches('.dma-dim-search')) filterDimensions(e.target);
    });
    document.addEventListener('click', e => {
      document.querySelectorAll('.dmd-biz-tree-menu:not(.hidden)').forEach(menu => {
        if (!menu.parentElement.contains(e.target)) return menu.classList.add('hidden');
        if (!e.target.closest('[data-role="biz-picker-trigger"]')) return;
        const scroller = menu.closest('.dmd-schema-wrap,.dm-analysis-table-wrap');
        const trigger = menu.previousElementSibling.getBoundingClientRect();
        const area = scroller.getBoundingClientRect();
        const above = trigger.top - area.top - 44;
        const below = area.bottom - trigger.bottom;
        menu.classList.toggle('dma-above', below < 260 && above > below);
        menu.style.maxHeight = Math.max(118, Math.min(260, Math.max(above, below) - 6)) + 'px';
        menu.querySelector('input').focus({ preventScroll: true });
      });
    });
    document.addEventListener('keydown', e => {
      if (!$('ConfirmModal').classList.contains('hidden')) return;
      const menu = document.querySelector('.dmd-biz-tree-menu:not(.hidden)');
      if (menu && e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        menu.classList.add('hidden');
        menu.previousElementSibling.focus();
        return;
      }
      if (!screen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (screen === 'preview') results();
        else close();
      } else if (e.key === 'Tab') M.keepAnalysisFocus(e, drawer);
    }, true);
  }
  DM.autoAnalyze = () => open();
  DM.modelAssistant = { bind, updateButton };
})();
