// 两端共用。业务端仅接入显式标记的表格，避免改变文档、画布和导出内容。
(() => {
  'use strict';
  const selector = document.querySelector('.admin-shell')
    ? 'table:is([data-sq-table],.sq-admin-table,.data-table,.ki-table,.ik-table,.ks-table,.um-table,.of-table,.oi-table,.at-models-table,.dmd-table,.dmd-fields-table,.sw-result-table)'
    : 'table[data-sq-table]';
  const layouts = new Map();
  const mounted = new WeakMap();
  let drag = null;

  function minimum(cell, label, style) {
    const configured = parseFloat(style.getPropertyValue('--sq-col-min'));
    if (configured) return configured;
    // 操作列的原始宽度按最多按钮数预留，筛选到操作较少的行时也不缩窄。
    if (label === '操作') return parseFloat(cell.style.width) || 124;
    if (cell.querySelector('.oi-sort-head')) return label.length * 13 + 40;
    if (cell.matches('.sortable')) return 100;
    if (label.includes('状态')) return 88;
    if (cell.closest('[data-sq-table]')) return Math.max(68, Math.min(160, label.length * 13 + 26));
    return 68;
  }

  // 手动调整的列使用像素值。缩窄后优先把空白交给右侧未调整的内容列。
  function columnWidths(state) {
    const { columns, changes } = state;
    const widths = columns.map((col, i) => changes.get(i) ?? col.base);
    // 按默认列宽计算差额，窄屏已有的横向滚动不计入拖动量。
    for (const [index, width] of changes) {
      const spare = columns[index].base - width;
      const free = (col, i) => i > index && !changes.has(i) && !col.fixed && !col.action;
      let target = columns.findIndex((col, i) => free(col, i) && col.grow);
      if (target < 0 && spare > 0) target = columns.findIndex(free);
      if (target >= 0) widths[target] = Math.max(columns[target].min, widths[target] + spare);
    }
    return widths;
  }

  function paint(state) {
    const { table, columns } = state;
    const widths = columnWidths(state);
    const sized = widths.some((width, i) => width !== columns[i].natural);
    table.classList.toggle('sq-sized', sized);
    if (sized) table.style.setProperty('--sq-table-width', widths.reduce((a, b) => a + b, 0) + 'px');
    else table.style.removeProperty('--sq-table-width');
    columns.forEach(({ cell, col, grip }, i) => {
      if (sized) {
        cell.style.setProperty('--sq-col-width', widths[i] + 'px');
        if (col) col.style.setProperty('--sq-col-width', widths[i] + 'px');
      } else {
        cell.style.removeProperty('--sq-col-width');
        col?.style.removeProperty('--sq-col-width');
      }
      if (grip) grip.setAttribute('aria-valuenow', Math.round(widths[i]));
    });
  }

  function measure(state) {
    const { table, wrap, columns } = state;
    if (!wrap.clientWidth || !table.getClientRects().length || drag?.state === state) return;
    const scrollLeft = wrap.scrollLeft;
    table.classList.remove('sq-sized');
    state.available = wrap.clientWidth;
    let extra = 0;
    columns.forEach(item => {
      item.natural = item.cell.getBoundingClientRect().width;
      item.base = Math.max(item.natural, item.min);
      extra += item.base - item.natural;
    });
    // 个别百分比列过窄时从宽内容列补足，避免初次展示就多出几像素的滚动条。
    const flexible = columns.filter(item => !item.fixed && !item.action && item.base > item.min);
    flexible.sort((a, b) => b.base - a.base);
    for (const item of flexible) {
      if (!extra) break;
      const take = Math.min(extra, item.base - item.min);
      item.base -= take;
      extra -= take;
    }
    paint(state);
    wrap.scrollLeft = scrollLeft;
  }

  function resize(state, index, width) {
    if (!state.available) measure(state);
    if (!state.available) return;
    const column = state.columns[index];
    if (width == null) state.changes.delete(index);
    else state.changes.set(index, Math.max(column.min, Math.round(width)));
    paint(state);
  }

  function endDrag(cancel) {
    if (!drag) return;
    const { state, index, grip, guide, previous, pointer } = drag;
    drag = null;
    if (cancel) resize(state, index, previous);
    grip.classList.remove('is-dragging');
    if (grip.hasPointerCapture(pointer)) grip.releasePointerCapture(pointer);
    guide.remove();
    document.body.classList.remove('sq-col-dragging');
    if (state.available !== state.wrap.clientWidth) measure(state);
  }

  function move(event) {
    if (!drag || drag.pointer !== event.pointerId) return;
    const { state, index, start, width, guide, grip } = drag;
    const delta = event.clientX - start;
    if (!drag.moved && Math.abs(delta) < 2) return;
    drag.moved = true;
    resize(state, index, width + delta);
    const rect = state.wrap.getBoundingClientRect();
    const x = grip.getBoundingClientRect().right - 2;
    guide.hidden = x < rect.left || x > rect.right;
    guide.style.left = x + 'px';
    guide.style.top = rect.top + 'px';
    guide.style.height = rect.height + 'px';
  }

  function addGrip(state, index) {
    const item = state.columns[index];
    const grip = document.createElement('span');
    grip.className = 'sq-col-grip';
    grip.tabIndex = 0;
    grip.setAttribute('role', 'separator');
    grip.setAttribute('aria-orientation', 'vertical');
    grip.setAttribute('aria-label', '调整' + item.label + '列宽');
    grip.setAttribute('aria-valuemin', item.min);
    grip.setAttribute('aria-description', '左右方向键调整列宽，双击或按 Home 恢复默认宽度');
    grip.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary || drag) return;
      event.preventDefault();
      event.stopPropagation();
      if (!state.available) measure(state);
      const guide = document.createElement('div');
      guide.className = 'sq-table-guide';
      guide.hidden = true;
      document.body.appendChild(guide);
      document.body.classList.add('sq-col-dragging');
      grip.classList.add('is-dragging');
      grip.setPointerCapture(event.pointerId);
      drag = {
        state, index, grip, guide, pointer: event.pointerId, start: event.clientX,
        width: item.cell.getBoundingClientRect().width,
        previous: state.changes.get(index)
      };
    });
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', event => {
      if (drag?.pointer === event.pointerId) endDrag(false);
    });
    grip.addEventListener('lostpointercapture', event => {
      if (drag?.pointer === event.pointerId) endDrag(true);
    });
    // 分隔线与可排序表头共存，拖动及双击均不触发排序。
    grip.addEventListener('click', event => event.stopPropagation());
    grip.addEventListener('dblclick', event => {
      event.stopPropagation();
      resize(state, index, null);
    });
    grip.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      const step = event.key === 'ArrowLeft' ? -8 : 8;
      resize(state, index, event.key === 'Home' ? null : item.cell.getBoundingClientRect().width + step);
    });
    item.grip = grip;
    item.cell.appendChild(grip);
  }

  const observer = new ResizeObserver(entries => {
    for (const { target } of entries) {
      const state = mounted.get(target.querySelector(':scope > .sq-admin-table'));
      if (!state) continue;
      if (!target.clientWidth) state.available = 0;
      else if (state.available !== target.clientWidth) measure(state);
    }
  });

  function mount(table) {
    const row = table.tHead?.rows[0];
    if (!row?.cells.length || !table.isConnected) return;
    const old = mounted.get(table);
    if (old?.row === row && old.columns.length === row.cells.length &&
        old.columns.every((col, i) => col.cell === row.cells[i] && (col.fixed || col.grip?.isConnected))) return;
    // 历史问答会复制整块 DOM，复制的分隔线没有事件，必须重新绑定。
    table.querySelectorAll(':scope > thead .sq-col-grip').forEach(grip => grip.remove());
    let wrap = table.parentElement;
    // 带内边距的卡片、映射区还包含空状态和操作按钮，只有表格本身滚动。
    if (wrap.matches('.admin-card-body, .dmd-section, .sensitive-preview, .dash-table-wrap') ||
        table.previousElementSibling?.matches('.result-table-toolbar')) {
      wrap = document.createElement('div');
      wrap.dataset.sqTableWrap = '';
      table.before(wrap);
      wrap.appendChild(table);
    }
    wrap.classList.add('sq-table-scroll');
    table.classList.add('sq-admin-table');
    table.classList.remove('sq-sized');
    const cols = table.querySelectorAll(':scope > colgroup > col');
    const columns = Array.from(row.cells, (cell, i) => {
      const label = (cell.querySelector('.oi-sort-head > span') || cell).textContent.trim();
      const fixed = !label || label === '序号' || !!cell.querySelector('input[type=checkbox]');
      const style = getComputedStyle(cell);
      return { cell, label, fixed, col: cols[i], action: label === '操作',
        grow: style.getPropertyValue('--sq-col-grow').trim() === '1',
        min: fixed ? 0 : minimum(cell, label, style) };
    });
    // 表头可能因查询、排序、切换页签或重建抽屉被整体替换。按列结构隔离本页内存记录。
    const key = JSON.stringify([table.dataset.sqTable, table.className, ...columns.map(item => item.label)]);
    if (!layouts.has(key)) layouts.set(key, new Map());
    const state = { table, wrap, row, columns, changes: layouts.get(key) };
    mounted.set(table, state);
    columns.forEach((item, i) => { if (!item.fixed) addGrip(state, i); });
    observer.observe(wrap);
    measure(state);
  }

  // 仅处理用于保存的副本，保留源表格和当前页面的列宽。
  window.SQTable = {
    cleanClone(root) {
      root.querySelectorAll('table[data-sq-table]').forEach(table => {
        table.querySelectorAll('.sq-col-grip').forEach(grip => grip.remove());
        table.classList.remove('sq-admin-table', 'sq-sized');
        table.style.removeProperty('--sq-table-width');
        table.querySelectorAll('th, col').forEach(cell => cell.style.removeProperty('--sq-col-width'));
        table.removeAttribute('data-sq-table');
        if (table.parentElement?.hasAttribute('data-sq-table-wrap')) table.parentElement.replaceWith(table);
      });
    }
  };
  document.querySelectorAll(selector).forEach(mount);
  new MutationObserver(records => {
    if (drag && !drag.grip.isConnected) endDrag(true);
    const pending = new Set();
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches('thead, thead > tr, th')) {
          const table = node.closest('table');
          if (table?.matches(selector)) pending.add(table);
        } else if (node.matches(selector)) pending.add(node);
        else if (node.childElementCount && !node.matches('tbody, tr, td, svg')) {
          node.querySelectorAll(selector).forEach(table => pending.add(table));
        }
      }
    }
    pending.forEach(mount);
  }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('blur', () => endDrag(true));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !drag) return;
    event.stopPropagation();
    endDrag(true);
  }, true);
})();
