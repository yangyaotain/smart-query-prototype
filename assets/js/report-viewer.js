// 我的报告与问数文件页共用同一个只读阅读区。每页仅挂载一个实例。
window.createReportViewer = function (root, { standalone = false } = {}) {
  root.innerHTML = `
    <div class="module-scroll report-content-wrap">
      <div class="report-layout" id="reportLayout">
        <aside class="context-card section-nav">
          <h4 id="reportSectionTitle">报告章节</h4>
          <div id="reportSectionList"></div>
        </aside>
        <main class="report-doc-stage" id="reportDocStage">
          <div class="file-preview-toolbar hidden" id="filePreviewToolbar">
            <div class="file-preview-identity">
              <span class="file-preview-type">EXCEL</span>
              <span class="file-preview-icon" aria-hidden="true">X</span>
              <span class="file-preview-copy">
                <strong id="filePreviewName">文件预览</strong>
                <small id="filePreviewMeta">只读预览</small>
              </span>
            </div>
            <span class="file-preview-status" id="filePreviewStatus">—</span>
          </div>
          <article class="report-page" id="reportArticle"></article>
        </main>
      </div>
    </div>
    <div class="report-zoom-toolbar" id="reportZoomToolbar" aria-label="报告缩放工具条">
      <button type="button" id="reportZoomOut" data-sq-tip aria-label="缩小">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"></path></svg>
      </button>
      <input type="range" id="reportZoomRange" min="60" max="160" step="10" value="100" aria-label="缩放比例" />
      <button type="button" id="reportZoomIn" data-sq-tip aria-label="放大">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14"></path><path d="M5 12h14"></path></svg>
      </button>
      <button class="report-zoom-value" type="button" id="reportZoomReset" title="恢复 100%" aria-label="恢复 100%">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="2"></rect><path d="M8 9h8"></path><path d="M8 13h5"></path></svg>
        <span id="reportZoomValue">100%</span>
      </button>
    </div>
  `;
  let currentType;
  const PPT_SALES_SERIES = [2380, 2510, 2790, 3010, 3120, 3248];

  function buildPptSalesBars() {
    const baseline = 110;
    const y = (sales) => baseline - sales / 4000 * 92;
    const grid = [0, 2000, 4000].map((tick) => `
      <path d="M37 ${y(tick)} H407" stroke="#dce8f4" />
      <text x="32" y="${y(tick) + 4}" text-anchor="end" fill="currentColor">${tick}</text>
    `).join('');
    const bars = PPT_SALES_SERIES.map((sales, index) => {
      const x = 66 + index * 60;
      const latest = index === PPT_SALES_SERIES.length - 1;
      return `
        <rect x="${x - 15}" y="${y(sales)}" width="30" height="${baseline - y(sales)}" rx="3" fill="${latest ? '#2864a9' : '#83abd5'}" />
        <text x="${x}" y="${y(sales) - 6}" text-anchor="middle" fill="#173f70">${sales.toLocaleString('zh-CN')}</text>
        <text x="${x}" y="128" text-anchor="middle" fill="currentColor">${index + 1}月</text>
      `;
    }).join('');
    return `<svg class="ppt-sales-chart" viewBox="0 0 412 134" role="img" aria-label="1 至 6 月销售额依次为 2,380、2,510、2,790、3,010、3,120、3,248 万元">${grid}${bars}</svg>`;
  }

  function buildPptCoverTrend() {
    const points = PPT_SALES_SERIES.map((sales, index) => [20 + index * 64, Math.round(92 - (sales - 2000) / 1600 * 82)]);
    const line = points.map((point) => point.join(',')).join(' ');
    const [lastX, lastY] = points[points.length - 1];
    return `
      <svg class="ppt-sales-chart" viewBox="0 0 360 112" role="img" aria-label="上半年销售额持续增长，从 1 月 2,380 万元升至 6 月 3,248 万元">
        <path d="M20 35 H340 M20 64 H340 M20 92 H340" stroke="#fff" stroke-opacity=".18" />
        <polygon points="20,92 ${line} 340,92" fill="#7cbcff" fill-opacity=".2" />
        <polyline points="${line}" fill="none" stroke="#9bcfff" stroke-width="3" stroke-linejoin="round" />
        <circle cx="${lastX}" cy="${lastY}" r="4" fill="#fff" />
        <text x="20" y="108" fill="#d7e7f8">1月</text><text x="340" y="108" fill="#d7e7f8" text-anchor="end">6月</text>
      </svg>`;
  }

  // 图表使用当前样例模板，已保存版本继续提供各页的 AI 编辑结论。
  const PPT_SLIDE_VISUALS = {
    '封面': `
      <div class="ppt-cover-body">
        <div>
          <span class="pdf-cover-brand">管理层汇报</span>
          <h1>2026 年 6 月<br>经营汇报</h1>
          <span>经营表现 · 重点风险 · 7 月行动</span>
        </div>
        <div class="ppt-cover-chart">
          <span>上半年销售走势</span>
          <strong class="ppt-metric">3,248 万元</strong>
          <span>6 月销售额 · 环比 +4.1%</span>
          ${buildPptCoverTrend()}
        </div>
      </div>`,
    '核心经营指标': `
      <div class="pdf-kpi-grid">
        <div class="pdf-kpi"><span>销售额</span><strong>3,248 万</strong><small>环比 +4.1%</small></div>
        <div class="pdf-kpi"><span>订单量</span><strong>17,260</strong><small>环比 +2.3%</small></div>
        <div class="pdf-kpi"><span>客单价</span><strong>1,882 元</strong><small>环比 +1.8%</small></div>
        <div class="pdf-kpi"><span>目标完成率</span><strong>86%</strong><small class="ppt-warning">距目标 14 个百分点</small></div>
      </div>
      <div class="ppt-split">
        <div class="ppt-panel">
          <div class="ppt-panel-head"><h3>1–6 月销售趋势</h3><span class="ppt-caption">单位：万元</span></div>
          ${buildPptSalesBars()}
        </div>
        <div class="ppt-panel ppt-target">
          <div class="ppt-panel-head"><h3>6 月目标完成率</h3></div>
          <strong class="ppt-metric">86%</strong>
          <span class="ppt-track" aria-hidden="true"><i style="width:86%"></i></span>
          <span class="ppt-caption ppt-warning">距目标 14 个百分点</span>
        </div>
      </div>`,
    '经营亮点与风险': `
      <div class="ppt-split">
        <div class="ppt-panel">
          <div class="ppt-panel-head"><h3>渠道结构</h3><span class="ppt-caption">6 月销售额占比</span></div>
          <div class="ppt-channel-chart">
            <span class="ppt-donut" aria-hidden="true"><b>40.6%</b></span>
            <div class="ppt-channel-legend"><span>线上渠道 <b>40.6%</b></span><span>其他渠道 <b>59.4%</b></span></div>
          </div>
          <span class="ppt-note">华东销售额 <b>1,248 万元</b>，环比 <b>+12.6%</b></span>
        </div>
        <div class="ppt-panel">
          <div class="ppt-panel-head"><h3>库存周转</h3><span class="ppt-caption">0–50 天</span></div>
          <div class="ppt-risk-row"><span>5 月</span><span class="ppt-track" aria-hidden="true"><i style="width:76%"></i></span><b>38 天</b></div>
          <div class="ppt-risk-row"><span class="ppt-warning">6 月</span><span class="ppt-track" aria-hidden="true"><i style="width:84%"></i></span><b class="ppt-warning">42 天</b></div>
          <span class="ppt-note">北区目标完成率 <b class="ppt-warning">79%</b><br>重点客户流失预警 <b class="ppt-warning">3 家</b></span>
        </div>
      </div>`,
    '下月行动计划': `
      <div class="ppt-plan-goal"><span>整体目标完成率</span><b>86% → 92%</b><span class="ppt-caption">较 6 月提高 6 个百分点</span></div>
      <div class="ppt-panel">
        <div class="ppt-panel-head"><h3>7 月专项时间轴</h3><span class="ppt-caption">按周跟踪进度</span></div>
        <table class="ppt-timeline" aria-label="7 月专项时间轴">
          <thead><tr><th scope="col" class="ppt-timeline-edge">专项与责任团队</th><th scope="col">第 1 周</th><th scope="col">第 2 周</th><th scope="col">第 3 周</th><th scope="col">第 4 周</th><th scope="col" class="ppt-timeline-edge">验收指标</th></tr></thead>
          <tbody>
            <tr><th scope="row">北区促销<br><span class="ppt-caption">北区销售</span></th><td>确定方案</td><td colspan="2">投放与跟踪</td><td>复盘</td><td>销售额 +8%</td></tr>
            <tr><th scope="row">库存改善<br><span class="ppt-caption">供应链</span></th><td>盘点</td><td colspan="2">调拨与清理</td><td>复核</td><td>周转 ≤40 天</td></tr>
            <tr><th scope="row">客户挽回<br><span class="ppt-caption">大客户团队</span></th><td colspan="2">重点回访</td><td>跟进订单</td><td>验收</td><td>恢复 80% 订单</td></tr>
          </tbody>
        </table>
      </div>`
  };

  const reportSectionTitleEl = document.getElementById('reportSectionTitle');
  const reportSectionListEl = document.getElementById('reportSectionList');
  const reportLayoutEl = document.getElementById('reportLayout');
  const reportArticleEl = document.getElementById('reportArticle');
  const reportDocStageEl = document.getElementById('reportDocStage');
  const reportEditBtn = document.getElementById('reportEditBtn');
  const filePreviewToolbar = document.getElementById('filePreviewToolbar');
  const filePreviewName = document.getElementById('filePreviewName');
  const filePreviewMeta = document.getElementById('filePreviewMeta');
  const filePreviewStatus = document.getElementById('filePreviewStatus');
  const reportZoomRange = document.getElementById('reportZoomRange');
  const reportZoomValue = document.getElementById('reportZoomValue');
  const reportZoomOut = document.getElementById('reportZoomOut');
  const reportZoomIn = document.getElementById('reportZoomIn');
  const reportZoomReset = document.getElementById('reportZoomReset');
  const REPORT_ZOOM_MIN = 60;
  const REPORT_ZOOM_MAX = 160;
  const REPORT_ZOOM_STEP = 10;
  let reportZoom = 100;
  let excelPreviewSpread = null;
  let excelPreviewRenderToken = 0;

  function clampReportZoom(value) {
    const zoom = Number(value) || 100;
    return Math.max(REPORT_ZOOM_MIN, Math.min(REPORT_ZOOM_MAX, Math.round(zoom)));
  }

  function resizeVisibleCharts(scope) {
    if (typeof echarts === 'undefined') return;
    (scope || document).querySelectorAll('.chart-canvas').forEach((dom) => {
      const inst = echarts.getInstanceByDom(dom);
      if (inst) inst.resize();
    });
  }

  function applyReportZoom() {
    reportZoom = clampReportZoom(reportZoom);
    const hasNativeExcelPreview = Boolean(excelPreviewSpread && document.getElementById('excelNativePreview'));
    reportArticleEl.style.zoom = hasNativeExcelPreview ? '1' : (reportZoom / 100).toFixed(2);
    if (hasNativeExcelPreview) {
      const sheet = excelPreviewSpread.getActiveSheet();
      if (sheet) sheet.zoom(reportZoom / 100);
      excelPreviewSpread.refresh();
    }
    if (reportZoomRange) reportZoomRange.value = reportZoom;
    if (reportZoomValue) reportZoomValue.textContent = reportZoom + '%';
    if (reportZoomOut) reportZoomOut.disabled = reportZoom <= REPORT_ZOOM_MIN;
    if (reportZoomIn) reportZoomIn.disabled = reportZoom >= REPORT_ZOOM_MAX;
    requestAnimationFrame(() => resizeVisibleCharts(reportArticleEl));
  }

  function setReportZoom(value) {
    reportZoom = clampReportZoom(value);
    applyReportZoom();
  }

  function isPagedFile(fileType) {
    return fileType === 'pdf' || fileType === 'ppt';
  }

  function setPreviewMode(fileType) {
    const paged = isPagedFile(fileType);
    reportDocStageEl.classList.toggle('is-pdf-preview', paged);
    reportDocStageEl.classList.toggle('is-excel-preview', fileType === 'excel');
    reportLayoutEl.classList.toggle('is-pdf-layout', paged);
    reportLayoutEl.classList.toggle('is-ppt-layout', fileType === 'ppt');
    reportLayoutEl.classList.toggle('is-excel-layout', fileType === 'excel');
    reportArticleEl.classList.toggle('preview-pdf', paged);
    reportArticleEl.classList.toggle('preview-ppt', fileType === 'ppt');
    reportArticleEl.classList.toggle('preview-excel', fileType === 'excel');
    reportArticleEl.classList.toggle('preview-word', fileType === 'word');
    filePreviewToolbar.classList.toggle('hidden', fileType !== 'excel');
    reportEditBtn?.classList.toggle('hidden', paged);
  }

  function columnLetter(index) {
    let value = Number(index) + 1;
    let letter = '';
    while (value > 0) {
      const remainder = (value - 1) % 26;
      letter = String.fromCharCode(65 + remainder) + letter;
      value = Math.floor((value - 1) / 26);
    }
    return letter;
  }

  function parseExcelPreviewNumber(value) {
    const source = String(value == null ? '' : value);
    const numeric = Number(source.replace(/[¥￥,$,%\s]/g, ''));
    if (!Number.isFinite(numeric)) return NaN;
    return source.includes('%') ? numeric / 100 : numeric;
  }

  function cellKey(row, column) {
    return row + ':' + column;
  }

  function formatExcelPreviewValue(value, style) {
    if (!style || !style.numberFormat || ['general', 'text'].includes(style.numberFormat)) return String(value == null ? '' : value);
    if (style.numberFormat === 'date') {
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? String(value == null ? '' : value) : date.toISOString().slice(0, 10);
    }
    const numeric = parseExcelPreviewNumber(value);
    if (!Number.isFinite(numeric)) return String(value == null ? '' : value);
    const decimals = Math.max(0, Number(style.decimals) || 0);
    if (style.numberFormat === 'currency') return '¥' + numeric.toLocaleString('zh-CN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    if (style.numberFormat === 'percent') return (numeric * 100).toFixed(decimals) + '%';
    return numeric.toLocaleString('zh-CN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }

  function getExcelPreviewConditionalStyle(sheet, row, column) {
    const output = {};
    (sheet.conditionalRules || []).forEach((rule) => {
      if (row < rule.rowStart || row > rule.rowEnd || column < rule.columnStart || column > rule.columnEnd) return;
      const value = (sheet.rows[row] || [])[column] || '';
      const numeric = parseExcelPreviewNumber(value);
      if (rule.type === 'greater' && Number.isFinite(numeric) && numeric > Number(rule.value)) { output.backgroundColor = '#fee2e2'; output.color = '#b91c1c'; }
      if (rule.type === 'text' && String(value).includes(rule.value || '')) { output.backgroundColor = '#fef3c7'; output.color = '#92400e'; }
      if (rule.type === 'dataBar' && Number.isFinite(numeric)) {
        const width = Math.max(8, Math.min(100, Math.abs(numeric) / Math.max(1, Number(rule.max) || Math.abs(numeric)) * 100));
        output.backgroundImage = 'linear-gradient(90deg, rgba(34,166,90,.28) 0 ' + width + '%, transparent ' + width + '%)';
      }
    });
    return output;
  }

  function excelPreviewStyleAttribute(style) {
    if (!style) return '';
    const rules = [];
    if (style.bold) rules.push('font-weight:700');
    if (style.italic) rules.push('font-style:italic');
    const decorations = [];
    if (style.underline) decorations.push('underline');
    if (style.strike) decorations.push('line-through');
    if (decorations.length) rules.push('text-decoration:' + decorations.join(' '));
    if (style.align) rules.push('text-align:' + style.align);
    if (style.verticalAlign) rules.push('vertical-align:' + style.verticalAlign);
    if (style.fontFamily) rules.push('font-family:' + style.fontFamily);
    if (style.fontSize) rules.push('font-size:' + style.fontSize + 'px');
    if (style.color) rules.push('color:' + style.color);
    if (style.fillColor) rules.push('background-color:' + style.fillColor);
    if (style.backgroundColor) rules.push('background-color:' + style.backgroundColor);
    if (style.backgroundImage) rules.push('background-image:' + style.backgroundImage);
    if (style.wrap) rules.push('white-space:normal;line-height:1.5');
    if (style.indent) rules.push('padding-left:' + (9 + Number(style.indent) * 12) + 'px');
    if (style.border === 'all') rules.push('border:1px solid #64748b');
    if (style.border === 'outer') rules.push('outline:2px solid #64748b;outline-offset:-2px');
    if (style.border === 'bottom') rules.push('border-bottom:2px solid #64748b');
    if (style.border === 'none') rules.push('border-color:transparent');
    return rules.length ? ' style="' + rules.join(';') + '"' : '';
  }

  function buildExcelPreviewCharts(sheet) {
    if (!sheet.charts || !sheet.charts.length) return '';
    return '<div class="excel-preview-charts">' + sheet.charts.map((chart) => {
      const max = Math.max.apply(null, (chart.values || []).concat([1]));
      return '<section class="excel-preview-chart"><strong>' + escapeHTML(chart.title || '数据图表') + '</strong><div>' + (chart.values || []).map((value, index) => '<i style="height:' + Math.max(12, value / max * 110) + 'px"><span>' + escapeHTML((chart.labels || [])[index] || '') + '</span></i>').join('') + '</div></section>';
    }).join('') + '</div>';
  }

  function buildExcelPreview(workbook) {
    const sheet = workbook.sheets[0];
    const columns = sheet.columns || [];
    const rows = sheet.rows || [];
    const styles = sheet.styles || {};
    const displayedRows = rows.map((row, index) => ({ row: row, index: index })).filter((entry) => !Object.keys(sheet.filters || {}).some((columnKey) => {
      const allowed = sheet.filters[columnKey];
      return Array.isArray(allowed) && !allowed.includes(String(entry.row[Number(columnKey)] || ''));
    }));
    const visibleRowCount = Math.max(displayedRows.length, Math.min(49, Math.ceil(window.innerHeight / 30)));
    let bodyRows = '';

    bodyRows += '<tr><th class="excel-row-number">1</th>' + columns.map((column, columnIndex) => (
      '<td class="excel-header-cell"' + excelPreviewStyleAttribute(styles[cellKey(-1, columnIndex)] || {}) + '>' + escapeHTML(column) + '</td>'
    )).join('') + '</tr>';

    for (let rowIndex = 0; rowIndex < visibleRowCount; rowIndex += 1) {
      const entry = displayedRows[rowIndex];
      const sourceIndex = entry ? entry.index : rows.length + rowIndex - displayedRows.length;
      const row = entry ? entry.row : [];
      bodyRows += '<tr><th class="excel-row-number">' + (sourceIndex + 2) + '</th>' + columns.map((column, columnIndex) => {
        const style = Object.assign({}, styles[cellKey(sourceIndex, columnIndex)] || {}, entry ? getExcelPreviewConditionalStyle(sheet, sourceIndex, columnIndex) : {});
        return '<td tabindex="-1"' + excelPreviewStyleAttribute(style) + '>' + escapeHTML(formatExcelPreviewValue(row[columnIndex] ?? '', style)) + '</td>';
      }).join('') + '</tr>';
    }

    return (
      '<section class="excel-preview-shell">' +
        '<div class="excel-preview-formula">' +
          '<span class="excel-name-box">A1</span>' +
          '<span class="excel-fx">fx</span>' +
          '<span class="excel-formula-box">' + escapeHTML(columns[0] || '') + '</span>' +
        '</div>' +
        '<div class="excel-grid-wrap">' +
          '<table class="excel-preview-grid' + (sheet.view && sheet.view.showGridlines === false ? ' no-gridlines' : '') + '">' +
          '<colgroup><col style="width:44px">' + columns.map((column, index) => {
            const width = Number(sheet.columnWidths?.[index]) || 148;
            return '<col style="width:' + width + 'px">';
          }).join('') + '</colgroup>' +
            '<thead><tr><th class="excel-corner"></th>' + columns.map((column, index) => '<th>' + columnLetter(index) + '</th>').join('') + '</tr></thead>' +
            '<tbody>' + bodyRows + '</tbody>' +
          '</table>' +
        '</div>' +
        buildExcelPreviewCharts(sheet) +
      '</section>'
    );
  }

  function destroyExcelPreview() {
    excelPreviewRenderToken += 1;
    if (excelPreviewSpread) {
      excelPreviewSpread.destroy();
      excelPreviewSpread = null;
    }
  }

  async function mountNativeExcelPreview(workbook, fallbackHTML) {
    const token = ++excelPreviewRenderToken;
    const host = document.getElementById('excelNativePreview');
    const state = document.getElementById('excelNativePreviewState');
    let pendingSpread = null;
    if (!host || !window.ReportExcelSpread || !window.ReportExcelSpread.isAvailable()) {
      reportArticleEl.innerHTML = fallbackHTML;
      applyReportZoom();
      return;
    }

    try {
      GC.Spread.Common.CultureManager.culture('zh-cn');
      const spread = new GC.Spread.Sheets.Workbook(host, {
        sheetCount: 1,
        tabStripVisible: false,
        newTabVisible: false,
        tabEditable: false,
        allowSheetReorder: false,
        allowContextMenu: false,
        allowUndo: false
      });
      pendingSpread = spread;
      await window.ReportExcelSpread.load(spread, workbook);
      if (token !== excelPreviewRenderToken) {
        spread.destroy();
        return;
      }
      excelPreviewSpread = spread;
      pendingSpread = null;
      window.ReportExcelSpread.setReadOnly(spread);
      if (state) state.classList.add('hidden');
      applyReportZoom();
    } catch (error) {
      console.error(error);
      if (token !== excelPreviewRenderToken) return;
      if (pendingSpread) pendingSpread.destroy();
      if (excelPreviewSpread) excelPreviewSpread.destroy();
      excelPreviewSpread = null;
      reportArticleEl.innerHTML = fallbackHTML;
      applyReportZoom();
    }
  }

  function renderExcelReport(data, index = 0) {
    const { workbook } = data;
    const sheet = workbook.sheets[index];
    destroyExcelPreview();
    const selected = workbook.sheets.length === 1 ? workbook : { ...workbook, sheets: [sheet], spreadSnapshot: null };
    const fallbackHTML = buildExcelPreview(selected);
    reportSectionTitleEl.textContent = '';
    reportSectionListEl.innerHTML = '';
    reportArticleEl.innerHTML = (
      '<section class="excel-native-preview-shell">' +
        '<div id="excelNativePreview" aria-label="Excel 报告只读预览"></div>' +
        '<div class="excel-native-preview-state" id="excelNativePreviewState">正在加载 Excel 预览…</div>' +
      '</section>'
    );
    filePreviewName.textContent = workbook.fileName || (data.title + '.xlsx');
    filePreviewMeta.textContent = data.viewerNote || (standalone || workbook.sheets.length > 1 ? '只读预览' : '单张业务明细表 · 可通过 Web Excel 编辑');
    filePreviewStatus.textContent = (sheet.rows || []).length + ' 行 · ' + (sheet.columns || []).length + ' 列';
    mountNativeExcelPreview(selected, fallbackHTML);
    renderSheets(data, index);
  }

  function buildFileThumbnails(pages) {
    return pages.map((page, index) => (
      '<button class="pdf-thumbnail' + (index === 0 ? ' active' : '') + '" type="button" data-pdf-page="' + index + '">' +
        '<span class="pdf-thumb-sheet"><i></i><i></i><i></i></span>' +
        '<span class="pdf-thumb-copy"><strong>' + escapeHTML(page.label) + '</strong><small>第 ' + (index + 1) + ' 页</small></span>' +
      '</button>'
    )).join('');
  }

  function buildFilePages(data, file, isPpt) {
    const total = file.pages.length;
    const coverClass = isPpt ? ' ppt-cover' : ' pdf-cover-page';
    return file.pages.map((page, index) => (
      page.source ? '<section class="pdf-viewer-page source-page" data-pdf-page-index="' + index + '">' + page.html + '</section>' :
      '<section class="pdf-viewer-page' + (page.cover ? coverClass : '') + '" id="pdf-page-' + (index + 1) + '" data-pdf-page-index="' + index + '">' +
        (page.cover ? '' : '<div class="pdf-page-head"><strong>' + escapeHTML(page.label) + '</strong><span>' + escapeHTML(data.title) + '</span></div>') +
        (isPpt ? ((data.useSlideVisuals && PPT_SLIDE_VISUALS[page.label]) || page.html || '') + '<p class="ppt-takeaway">' + escapeHTML(page.summary) + '</p>' : page.html) +
        '<div class="pdf-page-foot"><span>' + escapeHTML(file.fileName) + '</span><span>' + (index + 1) + ' / ' + total + '</span></div>' +
      '</section>'
    )).join('');
  }

  function updateFilePageState(pageIndex) {
    const thumbnails = reportSectionListEl.querySelectorAll('.pdf-thumbnail');
    if (!thumbnails.length) return;
    const activeIndex = Math.max(0, Math.min(Number(pageIndex) || 0, thumbnails.length - 1));
    thumbnails.forEach((thumbnail) => {
      thumbnail.classList.toggle('active', Number(thumbnail.dataset.pdfPage) === activeIndex);
    });
  }

  function renderPagedFile(data, fileType) {
    const isPpt = fileType === 'ppt';
    const file = isPpt ? { ...data.pptData, fileName: data.title + '.pptx' } : data.pdfData;
    reportSectionTitleEl.textContent = isPpt ? '幻灯片缩略图' : '页面缩略图';
    reportSectionListEl.innerHTML = buildFileThumbnails(file.pages);
    reportArticleEl.innerHTML = buildFilePages(data, file, isPpt);
    updateFilePageState(0);
    applyReportZoom();
  }

  function renderWordReport(data) {
    reportSectionTitleEl.textContent = '报告章节';
    reportSectionListEl.innerHTML = (data.sections || []).map((section, index) => (
      '<div class="section-link' + (index === 0 ? ' active' : '') + '" data-target="' + section.id + '">' + escapeHTML(section.name) + '</div>'
    )).join('');
    if (data.documentNode) reportArticleEl.replaceChildren(data.documentNode);
    else reportArticleEl.innerHTML = window.ReportReference.buildWordPages({ ...data, name: data.title });
    applyReportZoom();
    requestAnimationFrame(() => renderCharts(reportArticleEl));
  }

  // ====================================================================
  // 7.x ECharts 图表渲染
  // ====================================================================
  function disposeCharts(scope) {
    if (typeof echarts === 'undefined') return;
    scope.querySelectorAll('.chart-canvas').forEach((dom) => {
      const inst = echarts.getInstanceByDom(dom);
      if (inst) inst.dispose();
    });
  }

  function renderCharts(scope) {
    if (typeof echarts === 'undefined') return;
    scope.querySelectorAll('.asset-preview[data-chart]').forEach((wrap) => {
      const type = wrap.getAttribute('data-chart');
      const title = wrap.getAttribute('data-chart-title') || '';
      const dom = wrap.querySelector('.chart-canvas');
      if (!dom) return;
      const inst = echarts.init(dom);
      inst.setOption(window.buildReportChartOption(type, title));
    });
  }

  window.addEventListener('resize', function () {
    resizeVisibleCharts(document);
    if (excelPreviewSpread) excelPreviewSpread.refresh();
  });

  // 缩略图与章节锚点跳转，分页预览保留滚动区的顶部留白。
  const pagedPreviewInset = 24;
  reportSectionListEl.addEventListener('click', function (e) {
    const pdfThumbnail = e.target.closest('.pdf-thumbnail');
    if (pdfThumbnail) {
      const pageIndex = Number(pdfThumbnail.dataset.pdfPage) || 0;
      const targetPage = reportArticleEl.querySelector('[data-pdf-page-index="' + pageIndex + '"]');
      updateFilePageState(pageIndex);
      if (targetPage) {
        const top = targetPage.getBoundingClientRect().top - reportDocStageEl.getBoundingClientRect().top;
        reportDocStageEl.scrollTo({ top: Math.max(0, reportDocStageEl.scrollTop + top - pagedPreviewInset), behavior: 'smooth' });
      }
      return;
    }
    const link = e.target.closest('.section-link');
    if (!link) return;
    reportSectionListEl.querySelectorAll('.section-link.active').forEach((el) => el.classList.remove('active'));
    link.classList.add('active');
    const targetId = link.dataset.target;
    const target = reportArticleEl.querySelector('#' + targetId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  let pdfScrollFrame = null;
  reportDocStageEl.addEventListener('scroll', function () {
    if (!isPagedFile(currentType) || pdfScrollFrame) return;
    pdfScrollFrame = requestAnimationFrame(() => {
      pdfScrollFrame = null;
      const pages = reportArticleEl.querySelectorAll('[data-pdf-page-index]');
      const maxScrollTop = reportDocStageEl.scrollHeight - reportDocStageEl.clientHeight;
      if (maxScrollTop > 0 && reportDocStageEl.scrollTop >= maxScrollTop - 1) {
        updateFilePageState(pages.length - 1);
        return;
      }
      const stageTop = reportDocStageEl.getBoundingClientRect().top + pagedPreviewInset;
      let nearestIndex = 0;
      let nearestDistance = Infinity;
      pages.forEach((page) => {
        const distance = Math.abs(page.getBoundingClientRect().top - stageTop);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = Number(page.dataset.pdfPageIndex) || 0;
        }
      });
      updateFilePageState(nearestIndex);
    });
  });

  if (reportZoomOut) reportZoomOut.addEventListener('click', () => setReportZoom(reportZoom - REPORT_ZOOM_STEP));
  if (reportZoomIn) reportZoomIn.addEventListener('click', () => setReportZoom(reportZoom + REPORT_ZOOM_STEP));
  if (reportZoomReset) reportZoomReset.addEventListener('click', () => setReportZoom(100));
  if (reportZoomRange) reportZoomRange.addEventListener('input', (e) => setReportZoom(e.target.value));

  function escapeHTML(s) {
    return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
  }

  const tabs = document.createElement('div');
  reportArticleEl.addEventListener('click', event => {
    const cell = event.target.closest('.excel-preview-grid td');
    if (!cell) return;
    reportArticleEl.querySelector('.excel-name-box').textContent = columnLetter(cell.cellIndex - 1) + cell.parentElement.cells[0].textContent;
    reportArticleEl.querySelector('.excel-formula-box').textContent = cell.textContent;
  });
  tabs.className = 'workbook-tabs';
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', '工作表');
  reportArticleEl.after(tabs);

  // 底层表格只装载一张表。切换时保留原工作簿，避免裁掉其他工作表。
  function renderSheets(data, index) {
    tabs.replaceChildren();
    data.workbook.sheets.forEach((sheet, i) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', String(i === index));
      tab.textContent = sheet.name || 'Sheet' + (i + 1);
      tab.onclick = () => {
        if (index === i) return;
        renderExcelReport(data, i);
        tabs.children[i].focus();
      };
      tabs.append(tab);
    });
  }

  function render(fileType, data) {
    currentType = fileType;
    disposeCharts(reportArticleEl);
    destroyExcelPreview();
    tabs.replaceChildren();
    setPreviewMode(fileType);
    reportDocStageEl.scrollTop = reportDocStageEl.scrollLeft = 0;
    if (data.notice) {
      reportSectionTitleEl.textContent = '';
      reportSectionListEl.replaceChildren();
      reportArticleEl.textContent = data.notice;
      filePreviewToolbar.classList.add('hidden');
      return;
    }
    if (fileType === 'excel') renderExcelReport(data);
    else if (isPagedFile(fileType)) renderPagedFile(data, fileType);
    else renderWordReport(data);
  }

  return { render, isPagedFile };
};
