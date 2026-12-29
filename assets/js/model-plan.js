/* 数据模型的建模建议只读取当前配置，确认后由统一入口写回。 */
(() => {
  'use strict';
  const DM = window.__DM;
  const M = DM.modelTools;
  const ref = M.makeDimensionRef;
  const lookup = (source, name) => DM.findTable(source, name);
  const keyOf = (table, field) => 'field:' + table.name + ':' + field.name;
  const typeKey = table => 'type:' + table.name;
  const fieldValue = field => [field.bizType || '', field.bizExtra || ''];
  const relationValue = r => r ? [r.from, r.to, r.join, M.mappingKey(r.mappings)] : [];
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const isPending = row => !['existing', 'applied'].includes(row.status);
  const canCheck = row => isPending(row) && !row.risk && !row.block;

  function inferType(table, note) {
    const names = table.fields.map(f => f.alias);
    const keys = table.fields.filter(f => f.pk);
    const clause = note.split(/[，。；\n]/).find(line =>
      (line.includes(table.name) || line.trim().startsWith(table.alias)) &&
      /(?:为|是|作).*(事实表|维度表|桥接表|其它表)/.test(line));
    const choice = clause && M.TABLE_OPTIONS.find(o => clause.includes(o.label));
    if (choice) return [choice.key, '业务说明指定为' + choice.label + '。'];
    if (keys.length > 1 && table.fields.some(f => f.fk)) {
      return ['bridge', keys.map(f => f.alias).join('、') + '组成联合主键，用于记录对象间的多对多关系。'];
    }
    if (/日志|同步任务/.test(table.comment)) return ['other', '记录同步任务状态和运行过程，属于运维信息。'];
    const measures = names.filter(name => /金额|数量|销量/.test(name));
    if (measures.length) return ['fact', '按' + (keys[0]?.alias || '业务记录') + '记录交易，包含' + measures.join('、') + '等度量。'];
    if (keys.length === 1) return ['dim', keys[0].alias + '唯一标识' + table.alias + '，其余字段描述对象特征。'];
    return ['other', '未识别出明确的交易记录或维度标识。'];
  }

  function relationSuggestions(source) {
    const candidates = M.collectRelationCandidates(source);
    // 预览值匹配只作为候选依据，不把有限样本视为全量唯一性证明。
    function semantic(from, field, to, target, join) {
      const a = lookup(source, from), b = lookup(source, to);
      if (!a || !b) return;
      const i = a.fields.findIndex(f => f.name === field), j = b.fields.findIndex(f => f.name === target);
      if (i < 0 || j < 0 || !a.preview.some(row => b.preview.some(other => row[i] === other[j]))) return;
      candidates.push({ from, to, join, mappings: [{ fromField: field, toField: target }],
        reason: a.fields[i].alias + '与' + b.fields[j].alias + '语义相符，预览值存在对应关系。',
        note: b.fields[j].pk ? '' : '目标字段不是唯一键，请核对名称是否重复，避免重复统计。' });
    }
    semantic('sales_order', 'region', 'region_dim', 'region_name', 'left');
    semantic('order_pay', 'pay_channel', 'pay_channel_dim', 'channel_code', 'left');
    return candidates.map(c => {
      const table = lookup(source, c.from), target = lookup(source, c.to);
      const field = table.fields.find(f => f.name === c.mappings[0].fromField);
      const other = target.fields.find(f => f.name === c.mappings[0].toField);
      let risk = c.note && !c.note.includes('可为空') ? c.note : '';
      if (field.pk && table.fields.filter(f => f.pk).length > 1) risk += '涉及桥接关系，请按业务粒度核对重复统计风险。';
      const inner = table.name === 'sales_order_item' && target.name === 'sales_order' && field.nn;
      c.join = inner ? 'inner' : 'left';
      c.reason += inner ? '明细须有对应订单，仅保留匹配记录。' : '保留全部' + table.alias + '记录。';
      return { id: 'relation:' + c.from + ':' + c.to, kind: 'relation', table, target, field, other, c, risk };
    });
  }

  function fieldSuggestion(table, field, type, note) {
    const name = field.alias;
    const clause = note.split(/[，。；\n]/).find(line => line.includes(field.name) || line.includes(name));
    const options = type === 'dim' ? M.DIM_FIELD_BIZ_OPTIONS : M.FACT_FIELD_BIZ_OPTIONS;
    const explicit = clause && options.find(o => clause.includes(o.label) && !(o.key === 'time' && clause.includes('统计时间')));
    if (explicit) return [explicit.key, '依据业务说明，将' + name + '作为' + explicit.label + '。'];
    if (type === 'dim') {
      if (field.pk) return ['dim_code', '主键唯一标识' + table.alias + '。'];
      if (/parent|上级|父/.test(field.name + name)) return ['parent_code', '用于建立上下级层次。'];
      if (/名称|_name$/.test(name + field.name)) return ['dim_name', '用于展示' + table.alias + '名称。'];
      return ['dim_attr', '描述' + table.alias + '的' + name + '特征，可用于筛选或分组。'];
    }
    if (/DATE|TIME/.test(field.type)) {
      return /订单日期|支付时间|交易日期/.test(name)
        ? ['stat_time', '记录业务发生时间，可按此字段统计趋势。'] : ['time', '记录业务过程中的时间。'];
    }
    if (!field.pk && !field.fk && /金额|数量|单价|销量/.test(name)) {
      return ['measure', /单价/.test(name) ? '单价可用于均价分析，不宜直接求和。' : '数值字段，可用于汇总' + name + '。'];
    }
    return ['dimension', field.pk ? '业务主键，可按本表标识分组。' : '可按' + name + '筛选或分组。'];
  }

  function suggest(source, run) {
    const types = {}, rows = [], dimensions = [];
    const tables = source.tables.filter(t => run.tables.includes(t.name));
    const selected = kind => run.kinds.includes(kind);
    function add(row, current, value, configured) {
      row.current = current;
      row.value = value;
      row.changed = !same(current, value);
      if (!(row.id in run.base)) run.base[row.id] = current;
      if (row.changed && !same(run.base[row.id], current)) row.risk = '分析后配置已变更，请核对最新值。' + (row.risk || '');
      if (!row.changed && same(run.applied[row.id], current)) row.status = 'applied';
      else if (row.risk || row.block) row.status = 'review';
      else row.status = !row.changed ? 'existing' : configured ? 'modify' : 'new';
      rows.push(row);
      return row;
    }

    for (const table of tables) {
      const id = typeKey(table);
      const [type, reason] = inferType(table, run.note);
      const manual = id in run.base && table.type !== run.base[id] && table.type !== run.applied[id];
      const proposed = selected('type') ? run.edits[id] || type : table.type;
      const blocked = table.type === 'dim' && proposed !== 'dim' && M.dimensionInUse(source, table);
      types[table.name] = blocked || manual ? table.type : proposed;
      if (!selected('type')) continue;
      const count = table.fields.filter(f => f.bizType).length;
      add({ id, table, kind: 'type', reason: run.edits[id] ? '已手动调整推荐类型。' : reason,
        block: blocked ? '该维度表已被引用，请先调整对应字段。' : '',
        affected: table.type !== proposed ? count : 0 }, table.type, proposed, !!table.type);
    }
    const effective = table => types[table.name] ?? table.type;
    for (const domain of DM.DATA) for (const src of domain.sources) for (const t of src.tables) {
      if ((src === source ? effective(t) : t.type) === 'dim') dimensions.push({ ref: ref(src.id, t.name), table: t, source: src });
    }

    const relations = relationSuggestions(source);
    if (selected('relation')) for (const row of relations) {
      if (!tables.includes(row.table) && !tables.includes(row.target)) continue;
      const { id, c } = row;
      if (run.edits[id]) c.join = run.edits[id];
      const { current } = M.compareRecommendation(source, c);
      row.existing = current;
      row.reason = run.edits[id] ? '已手动调整连接方式。' : c.reason;
      if (current && (M.mappingKey(current.mappings, current.from !== c.from) !== M.mappingKey(c.mappings)
        || current.from !== c.from)) row.risk += '现有映射或方向不同，请核对后再修改。';
      add(row, relationValue(current), relationValue(c), !!current);
    }
    if (selected('field')) for (const table of tables) {
      const type = effective(table);
      if (!['fact', 'dim'].includes(type)) continue;
      for (const field of table.fields) {
        const id = keyOf(table, field);
        const [suggestion, reason] = fieldSuggestion(table, field, type, run.note);
        const edit = run.edits[id]?.type === type ? run.edits[id] : null;
        const biz = edit?.biz || suggestion;
        const row = { id, table, field, type, kind: 'field', deps: [], reason: edit ? '已手动调整字段配置。' : reason };
        if (table.type !== type) row.deps.push(typeKey(table));
        let extra = '';
        if (biz === 'time' || biz === 'stat_time') {
          extra = edit?.extra || (/DATETIME|TIMESTAMP/.test(field.type) ? 'yyyy-MM-dd HH:mm:ss' : 'yyyy-MM-dd');
          if (!/DATE|TIME/.test(field.type)) row.risk = '请核对字段值与时间格式。';
        } else if (biz === 'dimension') {
          const match = relations.find(r => r.table === table && r.field === field && effective(r.target) === 'dim');
          extra = edit?.extra ?? (match ? ref(source.id, match.target.name) : '');
          const dim = dimensions.find(d => d.ref === extra);
          if (!extra && !field.pk) row.risk = '未匹配维度表，请选择维度或核对本表分组用途。';
          const missing = !extra && relations.find(r => r.table === table && r.field === field && inferType(r.target, run.note)[0] === 'dim');
          if (missing) row.block = '请先将' + missing.target.alias + '配置为维度表，或指定其它维度。';
          if (extra && !dim) row.block = '目标已不是维度表，请重新选择。';
          if (dim) {
            if (dim.table.type !== 'dim') row.deps.push(typeKey(dim.table));
            const linked = source.relations.some(r => dim.source === source && (
              (r.from === table.name && r.to === dim.table.name && r.mappings.some(m => m.fromField === field.name && m.toField))
              || (r.to === table.name && r.from === dim.table.name && r.mappings.some(m => m.toField === field.name && m.fromField))));
            if (match && dim.table === match.target) {
              if (match.risk) row.risk = match.risk;
              if (!linked && selected('relation')) row.deps.push(match.id);
              else if (!linked) row.block = '尚无对应关联，请先配置关系。';
            } else if (!linked) row.risk = '所选维度与该字段没有直接关联，请核对业务含义。';
          }
        } else if (biz === 'measure' && !/INT|DECIMAL|FLOAT|DOUBLE|NUMERIC/.test(field.type)) {
          row.risk = '非数值字段，请核对度量用途。';
        }
        row.deps = row.deps.filter(dep => rows.some(r => r.id === dep && isPending(r)));
        if (row.deps.some(dep => rows.some(r => r.id === dep && !canCheck(r)))) {
          row.block = '请先核对并应用依赖的表类型或关联关系。';
        }
        add(row, fieldValue(field), [biz, extra], !!field.bizType);
      }
    }
    return { rows, dimensions, tables };
  }

  function commit(source, run, plan) {
    // 按表、关系、字段顺序统一写入。只处理确认清单内的对象。
    for (const row of plan) {
      if (row.kind === 'type') M.changeTableType(row.table, row.value);
      if (row.kind === 'relation' && row.changed) M.writeRecommendedRelation(source, row.c, row.existing);
      if (row.kind === 'field') [row.field.bizType, row.field.bizExtra] = row.value;
      run.base[row.id] = run.applied[row.id] = row.value;
    }
  }

  DM.modelPlan = { suggest, commit, canCheck, isPending };
})();
