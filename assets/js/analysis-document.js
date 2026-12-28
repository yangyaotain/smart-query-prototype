/* 自动分析的单份参考文档。文件仅保留在当前页面的任务与表单中。 */
(function () {
  'use strict';

  const accept = '.xls,.xlsx,.csv,.doc,.docx,.pdf,.txt,.md,.markdown';
  const maxBytes = 50 * 1024 * 1024;
  function validate(file) {
    if (!accept.split(',').includes(file.name.slice(file.name.lastIndexOf('.')).toLowerCase())) {
      return '请选择 Excel、CSV、Word、PDF、TXT 或 Markdown 文档。';
    }
    if (!file.size) return '文档内容为空，请重新选择。';
    if (file.size > maxBytes) return '单个文档不能超过 50 MB，请重新选择。';
    return '';
  }

  function mount(prefix) {
    const get = suffix => document.getElementById(prefix + suffix);
    get('Document').innerHTML = `
      <div class="sq-analysis-upload" id="${prefix}Upload">
        <div class="sq-analysis-file">
          <strong class="hidden" id="${prefix}FileName"></strong>
          <div id="${prefix}UploadHint">可拖入一份文档</div>
          <div class="sq-analysis-limit">支持 Excel、CSV、Word、PDF、TXT、Markdown，单个文件不超过 50 MB</div>
        </div>
        <input type="file" id="${prefix}File" accept="${accept}" hidden>
        <button data-sq-icon="upload" class="ghost-btn" type="button" id="${prefix}PickFile"><span id="${prefix}PickFileLabel">选择文档</span></button>
        <button data-sq-icon="remove" class="ghost-btn hidden" type="button" id="${prefix}RemoveFile">移除文件</button>
      </div>
      <p id="${prefix}FileError" class="sq-analysis-error hidden" role="alert"></p>`;
    const input = get('File');
    const upload = get('Upload');
    let file = null;
    function update(next, error) {
      file = next;
      input.value = '';
      upload.classList.remove('is-drag-over');
      get('FileName').textContent = file ? file.name : '';
      get('FileName').classList.toggle('hidden', !file);
      get('UploadHint').classList.toggle('hidden', !!file);
      get('RemoveFile').classList.toggle('hidden', !file);
      get('PickFileLabel').textContent = file ? '替换文档' : '选择文档';
      get('FileError').textContent = error || '';
      get('FileError').classList.toggle('hidden', !error);
    }
    function choose(files) {
      if (!files.length) return;
      const error = files.length > 1 ? '每次分析可上传一份文档。' : validate(files[0]);
      update(error ? file : files[0], error);
    }
    get('PickFile').addEventListener('click', () => input.click());
    get('RemoveFile').addEventListener('click', () => {
      update(null);
      get('PickFile').focus();
    });
    input.addEventListener('change', () => choose(input.files));
    upload.addEventListener('dragover', event => {
      event.preventDefault();
      upload.classList.add('is-drag-over');
    });
    upload.addEventListener('dragleave', event => {
      if (!upload.contains(event.relatedTarget)) upload.classList.remove('is-drag-over');
    });
    upload.addEventListener('drop', event => {
      event.preventDefault();
      upload.classList.remove('is-drag-over');
      choose(event.dataTransfer.files);
    });
    return { update, get file() { return file; } };
  }

  // 按列名匹配，兼容指标体系导出的物理表、物理字段等列。
  const columns = {
    table: ['表名', '表名称', '来源表', '数据表', '物理表', '物理表名', 'table', 'table_name'],
    field: ['字段', '字段名', '字段名称', '物理字段', '物理字段名', '统计字段', 'field', 'field_name'],
    alias: ['业务名称', '文档业务名称', '中文名称', '中文名', '别名', '推荐别名', 'alias'],
    tableAlias: ['表别名', '表中文名', '表业务名称', '表中文名称'],
    fieldAlias: ['字段别名', '字段中文名', '字段业务名称', '字段中文名称'],
    fieldNote: ['字段说明'],
    name: ['指标名称', '指标名', '指标'],
    desc: ['业务口径', '统计口径', '指标口径', '口径', '指标说明', '描述'],
    agg: ['聚合方式', '聚合函数', '统计方式'],
    time: ['时间字段', '统计时间', '统计时间字段'],
    filter: ['过滤条件', '默认过滤条件', '筛选条件'],
    unit: ['计量单位', '单位']
  };
  const keys = new Map(Object.entries(columns).flatMap(([key, names]) => names.map(name => [name, key])));

  function rowReader(visit) {
    let header;
    return values => {
      const cells = values.map(value => value.trim());
      if (!cells.some(Boolean)) return;
      if (!header) {
        const names = cells.map(value => keys.get(value.toLowerCase()));
        if (names.some(key => ['table', 'field', 'name'].includes(key))) {
          header = names;
          return;
        }
        visit(null, cells.join('，'));
        return;
      }
      const row = {};
      header.forEach((key, i) => {
        if (key && cells[i] && !/^[-—]+$/.test(cells[i])) row[key] = cells[i];
      });
      visit(row);
    };
  }

  // 逐行交给业务模块，只保留匹配结果。CSV 支持带引号的逗号、换行和双引号。
  function readCsv(text, emit) {
    let row = [], start = 0, quoted = false;
    for (let i = 0; i <= text.length; i++) {
      const ch = text[i];
      if (ch === '"' && (quoted || i === start)) {
        if (quoted && text[i + 1] === '"') i++;
        else quoted = !quoted;
      } else if (!quoted && (ch === ',' || ch === '\n' || ch === '\r' || i === text.length)) {
        const raw = text.slice(start, i);
        row.push(raw.startsWith('"') ? raw.slice(1, -1).replace(/""/g, '"') : raw);
        if (ch !== ',') {
          emit(row);
          row = [];
          if (ch === '\r' && text[i + 1] === '\n') i++;
        }
        start = i + 1;
      }
    }
    if (quoted) throw new Error('CSV 引号不完整');
  }

  // 与问数附件预览相同，使用本地 JSZip 读取工作表，不执行公式。
  async function readWorkbook(file, visit) {
    const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
    async function xml(entry) {
      const doc = new DOMParser().parseFromString(await entry.async('string'), 'application/xml');
      if (doc.querySelector('parsererror')) throw new Error('工作表无法读取');
      return doc;
    }
    const shared = zip.file('xl/sharedStrings.xml');
    const strings = shared ? Array.from((await xml(shared)).getElementsByTagName('si'), item => item.textContent) : [];
    const sheets = zip.file(/^xl\/worksheets\/[^/]+\.xml$/i);
    if (!sheets.length) throw new Error('没有工作表');
    for (const sheet of sheets) {
      const emit = rowReader(visit);
      const doc = await xml(sheet);
      for (const row of doc.getElementsByTagName('row')) {
        const cells = [];
        for (const cell of row.getElementsByTagName('c')) {
          const letters = (cell.getAttribute('r') || '').replace(/\d/g, '');
          const column = letters ? Array.from(letters).reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1 : cells.length;
          if (column < 0 || column > 16383) continue;
          const value = cell.getElementsByTagName('v')[0]?.textContent || '';
          const type = cell.getAttribute('t');
          cells[column] = type === 's' ? strings[value] || '' : type === 'inlineStr' ? cell.textContent : value;
        }
        emit(cells);
      }
    }
  }

  async function read(file, visit) {
    if (!file) return {};
    try {
      const ext = file.name.split('.').pop().toLowerCase();
      if (ext === 'xlsx') {
        await readWorkbook(file, visit);
      } else if (ext === 'xls' && /<html/i.test(await file.slice(0, 512).text())) {
        // 本项目的 Excel 导出为 HTML 表格格式。
        const template = document.createElement('template');
        template.innerHTML = await file.text();
        const emit = rowReader(visit);
        template.content.querySelectorAll('tr').forEach(row => emit(Array.from(row.cells, cell => cell.textContent)));
      } else if (['csv', 'txt', 'md', 'markdown'].includes(ext)) {
        let text = await file.text();
        if (text.includes('\uFFFD')) text = new TextDecoder('gb18030').decode(await file.arrayBuffer());
        const emit = rowReader(visit);
        if (ext === 'csv') readCsv(text, emit);
        else for (const [line] of text.matchAll(/[^\r\n]+/g)) {
          if (line.includes('|')) emit(line.trim().replace(/^\||\|$/g, '').split('|'));
          else if (line.includes('\t')) emit(line.split('\t'));
          else visit(null, line.trim());
        }
      } else {
        // Word、PDF 和二进制旧版 XLS 沿用原型预设口径。
        return { mock: true };
      }
      return {};
    } catch {
      return { error: '文档读取失败，本次仅根据元数据推荐。' };
    }
  }

  window.SQAnalysisDocument = { mount, read };
})();
