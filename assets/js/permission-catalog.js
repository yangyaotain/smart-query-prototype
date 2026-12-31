// 菜单顺序、默认角色和操作依赖由两端共用。父级只用于展示，不参与授权判断。
window.SQPermissions = (() => {
  const group = (id, name, children) => ({ id, name, children });
  function menu(id, name, labels, prefix = id) {
    const actions = Object.entries(labels).map(([key, label]) =>
      [key.startsWith("biz.") ? key : prefix + "." + key, label]);
    return { id, name, actions };
  }
  const tree = [
    group("block.biz", "业务端", [
      group("biz.query", "智能问数", [
        menu("query.base", "基础问数", {
          new: "新建问数", "catalog.view": "查看指标与维度", uploadImage: "上传图片", uploadFile: "上传附件",
          skill: "使用技能", reference: "引用看板与报告"
        }, "biz.query"),
        menu("biz.history", "历史对话", { view: "查看历史", pin: "置顶", rename: "编辑标题", delete: "删除对话" }),
        menu("query.analysis", "追问分析", {
          followup: "自由追问", interpret: "数据解读", reason: "归因分析", trend: "趋势分析", compare: "对比分析", template: "模板分析"
        }, "biz.query"),
        menu("biz.query.indicator", "自然语言维护指标", {
          view: "查看指标", create: "新增指标", edit: "修改指标", delete: "删除指标"
        }),
        menu("biz.query.task", "自然语言维护定时任务", {
          view: "查看任务", create: "新增任务", edit: "修改任务", delete: "删除任务"
        }),
        menu("query.save", "结果保存", {
          "biz.dashboard.create": "添加仪表盘", "biz.board.create": "保存看板", "biz.report.create": "保存报告"
        }),
        menu("query.export", "结果导出", {
          exportExcel: "导出数据", exportWord: "导出 Word", exportPdf: "导出 PDF", preview: "预览文件", download: "下载文件", applyPlain: "申请明文导出"
        }, "biz.query"),
        menu("biz.feedback", "我的反馈", { view: "查看反馈", "biz.query.feedback": "提交反馈", pin: "置顶", rename: "编辑标题" })
      ]),
      menu("biz.dashboard", "我的仪表盘", { view: "查看", create: "添加仪表盘", catalog: "目录维护", delete: "删除", batch: "批量删除" }),
      menu("biz.board", "我的看板", {
        view: "查看", create: "新建", rename: "重命名", edit: "编辑看板", ai: "AI 编辑", catalog: "分类维护",
        versions: "查看版本", restore: "恢复版本", exportWord: "导出 Word", exportPdf: "导出 PDF", delete: "删除"
      }),
      menu("biz.report", "我的报告", {
        view: "查看", rename: "重命名", copy: "复制", edit: "人工编辑", ai: "AI 编辑", update: "数据更新",
        catalog: "分类维护", versions: "查看版本", restore: "恢复版本", exportWord: "导出 Word",
        exportExcel: "导出 Excel", exportPpt: "导出 PPT", exportPdf: "导出 PDF", delete: "删除"
      }),
      menu("biz.tasks", "定时任务", {
        view: "查看", create: "新建", edit: "编辑", trial: "试运行", pause: "暂停", resume: "恢复",
        records: "查看执行记录", session: "查看执行会话", delete: "删除"
      }),
      group("biz.exports", "导出管理", [
        menu("biz.exports.mine", "我的申请", { view: "查看", withdraw: "撤回", retry: "重新申请", download: "下载" }),
        menu("biz.exports.review", "我的审批", { view: "查看", approve: "审批" })
      ])
    ]),
    group("block.admin", "管理后台", [
      group("group.data", "数据管理", [
        menu("admin.datasource", "数据源", {
          view: "查看", create: "新增", edit: "编辑", catalog: "分组维护", test: "测试连接", sync: "同步元数据",
          structure: "查看结构", preview: "数据预览", alias: "别名维护", autoAlias: "自动填充别名",
          register: "注册管理", import: "导入", export: "导出", delete: "删除"
        }),
        menu("admin.datamodel", "数据模型", {
          view: "查看", edit: "编辑表及字段属性", topology: "拓扑配置", relation: "关联关系维护",
          analyze: "AI 智能建模", apply: "应用建模建议", preview: "数据预览", import: "导入关联关系", export: "导出关联关系"
        }),
        menu("admin.theme", "分析主题", {
          view: "查看", create: "新建主题", edit: "编辑主题", bindModel: "关联模型", unbindModel: "解除模型关联",
          bindIndicator: "关联指标", unbindIndicator: "解除指标关联", preview: "数据预览", delete: "删除主题"
        })
      ]),
      group("group.knowledge", "知识库管理", [
        menu("admin.indicator", "指标体系", {
          view: "查看", create: "新增指标", edit: "编辑指标", catalog: "目录维护", analyze: "自动指标分析",
          apply: "应用分析建议", import: "导入", export: "导出", delete: "删除指标"
        }),
        menu("admin.example", "示例库", { view: "查看", create: "新增示例", edit: "编辑示例", catalog: "目录维护", delete: "删除示例" }),
        menu("admin.industry", "行业知识", { view: "查看", create: "新增知识", edit: "编辑知识", catalog: "目录维护", delete: "删除知识" }),
        menu("admin.skill", "技能管理", {
          view: "查看", create: "新增技能", edit: "编辑基本信息", content: "内容配置", analyze: "重新分析",
          test: "测试执行", confirm: "确认配置", enable: "启用", disable: "停用", delete: "删除技能"
        }),
        menu("admin.instructions", "自定义指令", { view: "查看", edit: "编辑保存", reset: "恢复常用要求" })
      ]),
      group("group.operation", "运营管理", [
        menu("admin.feedback", "反馈管理", { view: "查看", process: "处理反馈" }),
        menu("admin.deposit", "指标沉淀", { view: "查看", process: "沉淀指标" })
      ]),
      group("group.system", "系统管理", [
        menu("admin.user", "用户管理", {
          view: "查看", create: "新增用户", edit: "编辑用户", org: "组织维护", bindRole: "绑定角色", reset: "重置密码",
          enable: "启用用户", disable: "禁用用户", import: "导入", export: "导出", delete: "删除用户", batch: "批量删除"
        }),
        menu("admin.role", "角色管理", { view: "查看", create: "新增角色", rename: "重命名", save: "配置权限", delete: "删除角色" }),
        group("admin.audit", "日志审计", [
          menu("admin.audit.op", "操作日志", { search: "查询日志", view: "查看详情", export: "导出日志" }),
          menu("admin.audit.sql", "SQL 执行日志", {
            search: "查询日志", view: "查看详情", full: "查看完整 SQL", export: "导出日志", exportFull: "导出完整 SQL"
          }),
          menu("admin.audit.data", "数据访问日志", { search: "查询日志", view: "查看详情", fields: "查看字段明细", export: "导出日志" })
        ]),
        menu("admin.config", "系统配置", { view: "查看", logo: "配置 Logo", theme: "配置主题样式", reset: "恢复默认配置" })
      ])
    ])
  ];

  const branches = new Map(), requires = new Map(), menus = [];
  function collect(node) {
    if (node.actions) {
      menus.push(node);
      const base = node.actions[0][0];
      for (const [id] of node.actions) {
        if (!requires.has(id)) requires.set(id, []);
        // 保存入口与资产模块共用同一个授权，按目标模块的查看权限校验。
        if (id !== base && node.id !== "query.save" && !node.id.startsWith("query.")) requires.get(id).push(base);
      }
    }
    const ids = node.actions ? node.actions.map(([id]) => id) : node.children.flatMap(collect);
    branches.set(node.id, [...new Set(ids)]);
    return ids;
  }
  tree.forEach(collect);
  const ids = [...requires.keys()];
  const depend = (id, ...parents) => requires.get(id).push(...parents);
  for (const id of ids) {
    if (id.startsWith("biz.query.") && id !== "biz.query.new") depend(id, "biz.query.new");
    if (id.endsWith(".restore")) depend(id, id.replace(/restore$/, "versions"));
  }
  depend("biz.dashboard.create", "biz.query.new");
  depend("biz.report.create", "biz.report.view", "biz.query.new");
  depend("biz.query.applyPlain", "biz.query.exportExcel");
  depend("biz.exports.mine.retry", "biz.query.applyPlain");
  depend("biz.tasks.session", "biz.tasks.records", "biz.query.new");
  depend("biz.tasks.trial", "biz.query.new");
  depend("biz.history.view", "biz.query.new");
  depend("biz.feedback.view", "biz.query.new");
  depend("admin.audit.sql.exportFull", "admin.audit.sql.export", "admin.audit.sql.full");
  depend("admin.audit.sql.full", "admin.audit.sql.view");
  depend("admin.audit.data.fields", "admin.audit.data.view");
  depend("admin.datamodel.apply", "admin.datamodel.analyze");
  depend("admin.indicator.apply", "admin.indicator.analyze");
  depend("admin.instructions.reset", "admin.instructions.edit");
  depend("admin.skill.test", "admin.skill.content");
  depend("admin.skill.confirm", "admin.skill.content");
  depend("admin.user.create", "admin.user.bindRole");
  depend("biz.board.ai", "biz.query.reference");
  depend("biz.report.ai", "biz.query.reference");

  function change(selected, key, checked) {
    const affected = branches.get(key) || [key];
    function grant(id) {
      if (!requires.has(id) || selected.has(id)) return;
      selected.add(id);
      requires.get(id).forEach(grant);
    }
    if (checked) return affected.forEach(grant);
    affected.forEach(id => selected.delete(id));
    let size;
    do {
      size = selected.size;
      for (const id of selected) if (requires.get(id)?.some(parent => !selected.has(parent))) selected.delete(id);
    } while (selected.size !== size);
  }

  const names = { r1: "业务分析师", r2: "运营管理员", r3: "系统管理员", r4: "业务审批员" };
  const defaults = {
    r1: ids.filter(id => id.startsWith("biz.") && !id.startsWith("biz.exports.review.") && !/^biz\.query\.indicator\.(create|edit|delete)$/.test(id)),
    r2: ids.filter(id => !branches.get("group.system").includes(id) && !id.startsWith("biz.exports.review.")),
    r3: ids, r4: branches.get("biz.exports.review")
  };
  const routes = {
    "smart-query": "biz.query.new", dashboard: "biz.dashboard.view", board: "biz.board.view", report: "biz.report.view",
    "scheduled-tasks": "biz.tasks.view", "export-management": ["biz.exports.mine.view", "biz.exports.review.view"],
    "data-source": "admin.datasource.view", "data-model": "admin.datamodel.view", theme: "admin.theme.view",
    "knowledge-indicator": "admin.indicator.view", "knowledge-example": "admin.example.view", "knowledge-faq": "admin.industry.view",
    "knowledge-skill": "admin.skill.view", "knowledge-instructions": "admin.instructions.view",
    "operation-feedback": "admin.feedback.view", "operation-indicator": "admin.deposit.view", users: "admin.user.view",
    roles: "admin.role.view", audit: ["admin.audit.op.search", "admin.audit.sql.search", "admin.audit.data.search"],
    "system-config": "admin.config.view", "knowledge-skill-edit": "admin.skill.content",
    "report-edit": "biz.report.edit", "report-excel-edit": "biz.report.edit", "board-edit": "biz.board.edit", "query-export": "biz.query.exportExcel"
  };
  return { tree, menus, branches, ids, change, requires, defaults, names, routes };
})();
