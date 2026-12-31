// 政务热线的会话只保留查询条件。每次展示和下载都按当前已保存的角色权限生成内容。
window.HotlineQuery = (() => {
  "use strict";
  const theme = "政务热线";
  const unit = "滨河街道城市运行服务中心";
  const access = () => window.RolePermissionStore.hotlineAccess();
  const esc = value => keywordHighlight.html(value, "");
  const pad = n => String(n).padStart(2, "0");
  const today = new Date();
  const months = [0, 1, 2].map(offset => {
    const date = new Date(today.getFullYear(), today.getMonth() - offset, 1);
    return { label: date.getFullYear() + "年" + (date.getMonth() + 1) + "月", code: date.getFullYear() + pad(date.getMonth() + 1) };
  });
  const metrics = [
    { name: "市民满意率", desc: "办理结果评价为满意的工单数 ÷ 有效评价工单数", counts: [[843, 886], [1164, 1230]] },
    { name: "诉求解决率", desc: "已解决诉求数 ÷ 纳入统计的诉求总数", counts: [[1216, 1334], [1692, 1800]] },
    { name: "热线服务满意率", desc: "满意的热线服务评价数 ÷ 有效热线服务评价数", counts: [[930, 961], [1428, 1500]] },
    { name: "退回话务员占比", desc: "退回话务员的工单量 ÷ 纳入统计的工单总量", counts: [[2, 86], [0, 0]] }
  ];
  const reports = [
    { name: "市民诉求办理情况月报", metrics: [1, 0] },
    { name: "热线服务质量分析报告", metrics: [2, 0] }
  ];
  const catalog = metrics.map(({ name, desc }, i) => ({
    id: "hotline-" + i, kind: "metric", name, desc, dimensions: ["统计月份", "承办单位"],
    example: (i === 3 ? unit : "") + "上月的" + name + "是多少？"
  }));

  function resolve(text, previous, selected = false) {
    const question = text.replace(/\s/g, "");
    const date = question.match(/(?:(\d{4})年)?(\d{1,2})月/);
    const explicit = date ? months.findIndex(m => (!date[1] || m.code.startsWith(date[1])) && m.code.endsWith(pad(+date[2]))) : -1;
    const month = explicit >= 0 ? explicit : /上上个?月/.test(question) ? 2
      : /本月|这个?月|当月/.test(question) ? 0 : /上个?月|上月/.test(question) ? 1 : previous?.month ?? 1;
    const metric = metrics.findIndex(item => question.includes(item.name));
    const report = reports.findIndex(item => question.includes(item.name));
    const wantsFile = /导出|下载|excel|xlsx|生成.{0,8}文件|(?:给我(?!查|看)|给出|提供|生成|整理|出具|发我).{0,22}清单/i.test(question);
    const request = (kind, extra) => date && explicit < 0
      ? { kind: "unavailable", month: null, period: date[0] }
      : { kind, month, ...extra, ...(wantsFile ? { file: true } : {}),
          ...(wantsFile && /脱敏/.test(question) && !/不脱敏|非脱敏|未脱敏|不要脱敏|取消脱敏|明文/.test(question) ? {masked:true} : {}) };
    if (/幸福指[数标]|市民幸福度/.test(question)) return request("missing");
    if (report >= 0) return request("report", { report });
    if (metric === 3 || /退回.{0,6}话务员|话务员退回/.test(question)) return request("rate");
    if (metric >= 0) return request("metric", { metric });
    const listContext = ["list", "export"].includes(previous?.kind);
    const personal = /市民.{0,10}(姓名|电话|联系|手机|清单|明细|工单|诉求)|姓名.{0,6}(电话|手机)|热线工单|诉求清单/.test(question);
    if (personal || (listContext && /明文|原始|输出|脱敏|电话|姓名|清单|完整|隐私|手机号|原文|号码/.test(question))) {
      return request(wantsFile ? "export" : "list");
    }
    if (/销售|客户|财务|收入|订单|库存|渠道|看板|经营|采购|复购/.test(question)) return null;
    if (selected && /清单/.test(question)) return request(wantsFile ? "export" : "list");
    if (previous && previous.kind !== "unavailable" && wantsFile) {
      return request(listContext ? "export" : previous.kind, { metric: previous.metric, report: previous.report });
    }
    if (previous && previous.kind !== "unavailable" &&
        (/^(?:那|改成|换成|查询|查看|再查|看一下|查一下|改为|查|看)*(?:本月|这个?月|上上?个?月|当月|(?:\d{4}年)?\d{1,2}月)(?:的|数据|情况|呢|是多少|怎么样|[？?。])*$/u.test(question)
        || /^(重新查|再查一次|为什么|解释|分母|计算口径|怎么算)/.test(question))) {
      return request(previous.kind, { metric: previous.metric, report: previous.report });
    }
    if (previous?.kind === "missing" && /估算|编一个|猜|随便|直接给|算一下|推算/.test(question)) return request("missing");
    if (selected && question) return request("unknown");
    return null;
  }

  function turn(question, hotline, sentAt = new Date().toISOString()) {
    const titles = {
      list: "市民诉求清单", export: months[hotline.month]?.label + "滨河街道市民诉求清单", missing: "市民幸福指数查询",
      rate: "退回话务员占比", unknown: "暂未匹配到可查询的指标", unavailable: "所选月份暂无数据"
    };
    const answerTitle = titles[hotline.kind] || metrics[hotline.metric]?.name || reports[hotline.report]?.name;
    return { question, hotline, sentAt, answerTitle, mode: "hotline",
      context: { themes: [theme], references: [], attachments: [], followup: null }, guides: [] };
  }

  const history = {
    hotlineList: [
      turn("帮我查一下上月滨河街道转办的市民诉求清单。", { kind: "list", month: 1 }),
      turn("把这份清单连同市民姓名和联系电话一起导出给我。", { kind: "export", month: 1 })
    ],
    hotlineIndex: [turn("上个月的市民幸福指数是多少？", { kind: "missing", month: 1 })],
    hotlineRate: [turn("新成立的" + unit + "，上月退回话务员的工单占比是多少？", { kind: "rate", month: 1 })]
  };

  const columns = { id: "工单编号", name: "市民姓名", phone: "联系电话", subject: "诉求事项", category: "诉求类别" };
  const tickets = [
    [
      ["0837", "周明澈", "13682753491", "小区门口路灯故障", "市政设施"],
      ["1264", "许嘉宁", "18926518463", "公交站牌破损", "交通出行"],
      ["1782", "罗敏", "13714629853", "人行道护栏松动", "道路设施"]
    ],
    [
      ["0531", "林清禾", "13826475629", "公园步道照明维修", "市政设施"],
      ["1948", "陈静", "13530769184", "道路积水清理", "市政设施"],
      ["2876", "梁文远", "18665937842", "小区垃圾清运", "环境卫生"],
      ["4263", "郑思源", "15817364928", "无障碍坡道修复", "道路设施"],
      ["5019", "邓悦", "13923768541", "公共停车位标识修补", "交通出行"]
    ]
  ];
  // 申请单只引用固定批次。内容变化时新增版本，旧单仍按原批次及绝对月份还原。
  const versions = ["hotline-current-v1", "hotline-previous-v1"];
  const batches = new Map(versions.map((version,i) => [version, Object.freeze(tickets[i].map(row => Object.freeze(row)))]));
  function sheet(month, rights, categoryFilter = "", reveal = [], version = versions[month], code = months[month]?.code) {
    const fields = rights.fields;
    const rows = (batches.get(version) || []).filter(row => !categoryFilter || row[4] === categoryFilter).map(([id, name, phone, subject, category]) => {
      const row = {
        id: "GD" + code + id, subject, category,
        name: rights.plain || reveal.includes("name") ? name : name[0] + "*".repeat(name.length - 1),
        phone: rights.plain || reveal.includes("phone") ? phone : phone.slice(0, 3) + "****" + phone.slice(-4)
      };
      return fields.map(key => row[key]);
    });
    return [fields.map(key => columns[key]), ...rows];
  }

  function listData(data, rights) {
    const matrix = sheet(data.month, rights, data.category);
    if (matrix.length < 2) return { summary: "当前月份暂无转办记录。" };
    const fields = ["name", "phone"].filter(key => rights.fields.includes(key));
    const mode = !fields.length ? "授权字段" : rights.plain ? "明文" : "脱敏";
    const notice = !fields.length ? "清单仅包含已授权字段，不含市民姓名和联系电话。"
      : rights.plain ? "已获明文访问授权，请在批准的业务范围内使用个人信息。"
      : fields.map(key => columns[key]).join("和") + "已自动脱敏。";
    return { matrix, mode, notice, summary: `滨河街道共转办 ${matrix.length - 1} 件市民诉求工单。${notice}` };
  }

  function missingData(data) {
    const reason = data.kind === "missing"
      ? "未找到“市民幸福指数”的指标定义和计算依据，无法提供该指数的数值。"
      : "当前主题未找到与问题匹配的指标或计算依据。";
    return { summary: reason + "可参考" + metrics.slice(0, 3).map(item => item.name).join("、")
      + "，这些指标各有独立的统计口径。相关报表包括" + reports.map(item => "《" + item.name + "》").join("和") + "。" };
  }

  function result(metric, month) {
    const pair = metrics[metric].counts[month];
    const [part, total] = pair || [0, 0];
    return { part, total, valid: total > 0, absent: !pair, value: total > 0 ? (100 * part / total).toFixed(2) + "%" : "0.00%" };
  }

  function metricData(data) {
    const rate = data.kind === "rate";
    const index = rate ? 3 : data.metric;
    const m = metrics[index];
    const r = result(index, data.month);
    const count = rate || index === 0 ? "件" : index === 1 ? "项" : "次";
    const caption = r.absent ? "所选月份暂无统计记录，按展示规则显示 0.00%，不参与排名和环比。"
      : !r.valid ? "纳入统计的工单总量为 0，无法计算实际占比。此处显示 0.00% 表示暂无数据，本期不参与排名和环比。"
      : rate ? `共 ${r.total} 件工单纳入统计，其中 ${r.part} 件退回话务员。` : `${m.desc.split(" ÷ ")[1]}为 ${r.total}，其中${m.desc.split(" ÷ ")[0]}为 ${r.part}。`;
    const stats = m.desc.split(" ÷ ").map((label, i) => [label, r.absent ? "—" : [r.part, r.total][i] + " " + count]);
    stats.push([m.name, r.value]);
    if (!r.valid) stats.push(["数据有效性", r.absent ? "无统计记录" : "暂无有效数据"]);
    const summary = (r.valid ? `${m.name}为 ${r.value}。` : "") + caption + `计算口径为${m.desc} × 100%。`;
    return { summary, matrix: [["统计项目", "统计结果"], ...stats] };
  }

  function reportData(data) {
    const lines = reports[data.report].metrics.map(i => {
      const r = result(i, data.month);
      return [metrics[i].name, r.valid ? r.value : "暂无数据", r.valid ? r.part + " / " + r.total : "—", metrics[i].desc];
    });
    return {
      summary: data.report ? "本表分别统计热线服务过程和工单办理结果的满意评价。" : "本表汇总市民诉求解决情况及工单办理结果评价。",
      matrix: [["指标", "统计结果", "分子 / 分母", "计算口径"], ...lines]
    };
  }

  // 只返回内容和操作所需的数据，展示与普通问数共用 HTML 明细表或 Excel 文件卡片。
  function describe(data, rights = access()) {
    const list = ["list", "export"].includes(data.kind);
    const period = data.period || months[data.month].label + (data.month === 0 ? "（截至今日）" : "");
    const scope = data.kind === "rate" ? unit : list ? "滨河街道转办" : "";
    const meta = [theme, scope, period].filter(Boolean).join(" · ");
    if (!rights.query) return { meta, summary: rights.reason };
    if (data.kind === "unavailable") return { meta, summary: "该月份暂无可用的统计记录，请查询本月或上月数据。" };
    if (["missing", "unknown"].includes(data.kind)) return { meta, ...missingData(data) };
    const wantsFile = data.kind === "export" || data.file;
    if (list && wantsFile) rights = { ...rights, plain: !!(rights.plain && rights.exempt && !data.masked) };
    const result = list ? listData(data, rights) : data.kind === "report" ? reportData(data) : metricData(data);
    const output = { meta, period, ...result };
    if (!result.matrix) return output;
    if (!rights.excel) {
      if (wantsFile) output.summary += "当前角色没有 Excel 导出权限，仅展示查询结果。";
      return output;
    }
    const sheetName = list ? "市民诉求清单" : data.kind === "report" ? reports[data.report].name
      : metrics[data.kind === "rate" ? 3 : data.metric].name;
    const title = months[data.month].label + (list ? "滨河街道" : scope) + sheetName;
    output.sheetName = sheetName;
    output.filename = title + (result.mode ? "-" + result.mode : "") + ".xlsx";
    if (wantsFile) {
      output.meta = [theme, "文件生成", "Excel 工作簿", list ? "" : period].filter(Boolean).join(" · ");
      output.file = {
        type: "excel", title: "Excel 明细已生成", name: output.filename, previewable: true,
        meta: `Excel 工作簿 · ${result.matrix.length - 1} 条记录`,
        summary: result.summary + (result.mode === "明文" ? "已获免审批导出授权，请在授权业务范围内使用，导出操作将留痕。"
          : result.mode === "脱敏" && !rights.exempt ? "未经审批无法直接导出明文。"
            + (RolePermissionStore.exportPermissions().apply ? "如需原文，请申请明文导出，审批通过后方可下载。" : "当前角色无明文导出申请权限。")
            + "申请、审批及下载操作均会留痕。" : "")
      };
    }
    return output;
  }

  // 使用项目自带的 JSZip 生成单工作表，所有字段按文本写入，保留编号和电话格式。
  function workbook(matrix, sheetName) {
    const zip = new JSZip();
    const base = "http://schemas.openxmlformats.org/";
    const ns = base + "spreadsheetml/2006/main";
    const rel = base + "officeDocument/2006/relationships";
    const mime = "application/vnd.openxmlformats-officedocument.spreadsheetml.";
    const relation = (kind, target) => `<Relationships xmlns="${base}package/2006/relationships"><Relationship Id="rId1" Type="${rel}/${kind}" Target="${target}"/></Relationships>`;
    zip.file("[Content_Types].xml", `<Types xmlns="${base}package/2006/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Default Extension="xml" ContentType="application/xml"/>
      <Override PartName="/xl/workbook.xml" ContentType="${mime}sheet.main+xml"/>
      <Override PartName="/xl/worksheets/sheet1.xml" ContentType="${mime}worksheet+xml"/></Types>`);
    zip.file("_rels/.rels", relation("officeDocument", "xl/workbook.xml"));
    zip.file("xl/_rels/workbook.xml.rels", relation("worksheet", "worksheets/sheet1.xml"));
    zip.file("xl/workbook.xml", `<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="${esc(sheetName)}" sheetId="1" r:id="rId1"/></sheets></workbook>`);
    const xml = matrix.map((row, i) => `<row r="${i+1}">${row.map((value, j) =>
      `<c r="${String.fromCharCode(65 + j)}${i+1}" t="inlineStr"><is><t>${esc(value)}</t></is></c>`).join("")}</row>`).join("");
    zip.file("xl/worksheets/sheet1.xml", `<worksheet xmlns="${ns}"><cols><col min="1" max="5" width="24" customWidth="1"/></cols><sheetData>${xml}</sheetData></worksheet>`);
    return zip.generateAsync({ type: "blob", mimeType: mime + "sheet" });
  }

  async function fileMeta({ matrix, sheetName }) {
    const blob = await workbook(matrix, sheetName);
    return "Excel 工作簿 · " + (blob.size / 1024).toFixed(1) + " KB";
  }

  // 审批引用固定批次与绝对月份，预览不返回敏感原文。
  function scope(data, fields) {
    const month = data.periodCode ? months.findIndex(m => m.code === data.periodCode) : data.month;
    const version = data.version || versions[month];
    const period = data.version ? {code:data.periodCode,label:data.period} : months[month];
    if (!period?.code || !batches.has(version)) return null;
    const matrix = sheet(month, {fields, plain:false}, data.category, [], version, period.code);
    const title = period.label + "滨河街道市民诉求清单";
    return { month, version, periodCode: period.code, period: period.label, title, matrix, count: matrix.length - 1 };
  }

  async function download(data, trigger, turnData, limit, options = {}) {
    const current = access();
    const rights = { ...current, fields: current.fields.filter(field => !limit || limit.fields.includes(field)) };
    const list = ["list","export"].includes(data.kind);
    const grant = options.id && ExportApproval.grant(options.id);
    if (options.id && !grant) return ExportApproval.denyDownload(options.id);
    rights.plain = !!(current.plain && current.exempt && (!limit || limit.plain) && !data.masked && !grant);
    if (list && rights.plain && !options.confirmed) {
      return SensitiveExport.confirmPlain(() => download(data, trigger, turnData, limit, {confirmed:true}));
    }
    if (grant) rights.fields = grant.fields;
    const { matrix, filename, sheetName, mode } = grant ? {
      matrix: sheet(null, rights, grant.category, grant.reveal, grant.version, grant.periodCode),
      filename: grant.title + "-审批授权.xlsx", sheetName:"市民诉求清单", mode:"明文"
    } : describe(data, rights);
    if (!filename) return showToast("当前结果不可导出，请核对数据和权限");
    trigger.disabled = true;
    try {
      const blob = await workbook(matrix, sheetName);
      if (!grant && JSON.stringify(access()) !== JSON.stringify(current)) return showToast("权限已变化，请重新查询");
      let downloadNumber;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      try {
        if (grant) {
          downloadNumber = ExportApproval.recordDownload(grant.id, () => link.click());
          if (!downloadNumber) return;
        } else link.click();
      } finally {
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      }
      if (list && (grant || ["明文","脱敏"].includes(mode))) {
        const auth = grant ? "审批授权" : rights.plain ? "免审批授权" : "脱敏导出";
        const reveal = grant?.reveal || (rights.plain ? rights.fields.filter(k => ["name","phone"].includes(k)) : []);
        AuditTrail.log(grant ? "导出管理" : limit ? "我的报告" : "智能问数", grant ? "审批授权导出" : rights.plain ? "免审批明文导出" : "脱敏导出",
          [grant?.id,auth,filename].filter(Boolean).join(" · "), {
            parent: grant?.parent || turnData?.auditReq, scene:"ticket", fields:rights.fields, count:matrix.length-1,
            plain:!!reveal.length, file:filename, auth, application:grant?.id, downloadNumber, reveal:reveal.map(k=>columns[k])
          });
      } else window.AuditStore?.output(turnData, filename, matrix.length - 1, mode ? rights : undefined);
      showToast("“" + filename + "”下载已开始");
    } catch (_) {
      if (grant) AuditTrail.log("导出管理","审批授权导出",grant.id+" · "+filename,
        {application:grant.id, status:"失败", error:"文件生成或下载启动失败", parent:grant.parent});
      showToast("文件生成失败，请重试");
    }
    finally { trigger.disabled = false; }
  }

  return { theme, catalog, history, resolve, turn, describe, download, fileMeta, scope, columns, auditCount: month => tickets[month]?.length || 0 };
})();
