// 每个事件对应一次请求。只保存审计元数据，不保存查询结果、文件内容或连接参数。
window.AuditStore = (() => {
  "use strict";
  const {read, log, clean} = AuditTrail;
  function authorization(before, role, groups, labels) {
    const changes = [];
    const after = JSON.parse(JSON.stringify(role, (_, v) => v instanceof Set ? [...v] : v));
    const diff = (name, a, b) => { if (a !== b) changes.push([name, a || "无", b || "无"]); };
    const status = value => value ? "已授权" : "未授权";
    const recorded = new Set();
    for (const group of groups) for (const menu of group.menus) for (const [id, name] of menu.actions) {
      if (recorded.has(id)) continue;
      recorded.add(id);
      diff(menu.name + " / " + name, status(before?.functions.includes(id)), status(after.functions.includes(id)));
    }
    diff("敏感数据明文访问", status(before?.allowPlain), status(after.allowPlain));
    diff("允许明文免审批导出", status(before?.allowPlainExport), status(after.allowPlainExport));
    for (const [k, label] of Object.entries({ theme: "主题权限", model: "模型权限", dimension: "维度权限" })) {
      diff(label, status(before?.dataPermissions[k]), status(after.dataPermissions[k]));
    }
    const describe = ids => [...ids].sort().map(id=>labels.get(id)||id).join("、");
    for (const [k, label] of Object.entries({ topics: "分析主题", models: "数据模型" })) {
      const a=before?.[k] || [], b=after[k];
      diff(label+"变动项",describe(a.filter(id=>!b.includes(id))),describe(b.filter(id=>!a.includes(id))));
    }
    for (const id of new Set([...Object.keys(before?.dimensions||{}),...Object.keys(after.dimensions)])) {
      const describeDim = d => d ? "第"+d.level+"级 · "+(describe(d.selected)||"未选值") : "未配置";
      diff(labels.get(id)||id,describeDim(before?.dimensions[id]),describeDim(after.dimensions[id]));
    }
    log("角色管理", "授权", "保存「" + role.name + "」的权限", { changes });
  }

  // 本轮操作仅写入场景和必要参数，审计页与预置请求共用同一套语句及字段映射。
  function query(turn, conversation, error) {
    if (!turn || turn.auditReq) return;
    const task = turn.scheduledExecution;
    const h = turn.hotline;
    const rights = h && RolePermissionStore.hotlineAccess();
    const list = h && ["list", "export"].includes(h.kind);
    const title = clean(turn.answerTitle);
    const question = clean(turn.question);
    const scope = [question, title, ...(turn.context?.themes || [])].join(" ");
    const skipped = ["file", "reference"].includes(turn.mode) || ["missing", "unknown"].includes(h?.kind);
    const scene = skipped || error ? null : h ? (list ? "ticket" : "rate")
      : /同比|上年同期/.test(question) && /城市/.test(question) && /明细/.test(question) ? "compare"
      : /客户.*交易明细/.test(question) ? "detail" : /财务|应收/.test(scope) ? "finance" : /客户|复购/.test(scope) ? "customer"
      : /库存/.test(scope) ? "stock" : "sales";
    const chat = conversation ? (conversation.dataset.auditChat ||= "CHAT" + Date.now().toString(36).toUpperCase()) : "";
    const module = task ? "定时任务" : "智能问数";
    const type = task ? "试运行" : turn.context?.followup ? "追问" : ({
      analysis: "数据解读", trend: "趋势分析", comparison: "对比分析", attribution: "归因分析", template: "技能执行"
    }[turn.mode] || "查询");
    turn.auditReq = log(module, type, question || title, {
      chat, scene, title, task: task?.recordId, taskName: clean(task?.name), trigger: task ? "手动试运行" : "用户操作",
      scope: scene==="compare" ? (/华南/.test(question)?"华南":"华东") : undefined,
      error: clean(error || (rights && !rights.query ? "当前角色未获授权访问政务热线数据" : "")), status: error ? "失败" : rights && !rights.query ? "权限拒绝" : "成功",
      plain: !!rights?.plain && (h.kind !== "export" || (!!rights.exempt && !h.masked)), fields: list ? rights.fields : undefined,
      count: list ? HotlineQuery.auditCount(h.month) : undefined
    });
    if (h?.kind === "export" && rights.query && !rights.exempt && !h.masked && /姓名|电话|手机|明文|完整|原文|不脱敏|非脱敏/.test(question)
        && rights.fields.some(k=>["name","phone"].includes(k))) {
      log("智能问数","明文导出拦截",rights.excel ? "明文未获授权，已提供脱敏文件" : "当前角色无导出权限",{
        parent:turn.auditReq,chat,status:"权限拒绝",theme:"政务热线",auth:"未获授权"
      });
    }
  }
  function output(turn, file, count, rights) {
    const origin = read().find(x => x.req === turn?.auditReq);
    log("智能问数", "导出", "导出 " + clean(file), {
      parent: origin?.req, chat: origin?.chat, file: clean(file), count, scene: rights ? "ticket" : origin?.scene,
      unmeasured: count == null, scope:origin?.scope,
      plain: !!rights?.plain, fields: rights?.fields
    });
  }
  function preview(source, table, schema, module = "数据源", theme = "") {
    if (!source) return;
    log(module, "预览", "预览数据表 " + table, {
      scene: "preview", source: clean(source.name), engine: clean(source.type), db: clean(source.dbName),
      theme: clean(theme), table: clean(table), fields: (schema.columns || (schema.fields || []).map(f=>f.name)).map(clean),
      count: (schema.rows || schema.preview || []).length
    });
  }
  function skillTest(skill, part, queries, result, duration) {
    const statements = queries.filter(q=>q.sql).map(query=>{
      const scope = SkillCatalogStore.executionTheme(query);
      const sql = clean(query.sql.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, " ")
        .replace(/'(?:''|[^'])*'|"(?:""|[^"])*"|\{\{[^}]*\}\}|\b\d+(?:\.\d+)?\b/g, "?")).trim();
      return { sql, name:clean(query.name), source:clean(scope?.database?.name), engine:clean(scope?.database?.type),
        theme:clean(scope?.name), count:part.type==="analysis" ? 1 : result.rows?.length };
    });
    log("技能管理","测试",skill.name+" · "+part.name,{
      scene: statements.length ? "skill" : null, statements, ms:Math.round(duration/Math.max(statements.length,1)),
      status:result.ok ? "成功" : "失败",error:result.ok?"":"内容项测试未通过，请核对执行主题、参数和字段配置"
    });
  }
  return { read, log, authorization, query, output, preview, skillTest };
})();
