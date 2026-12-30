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
    const request = (kind, extra) => date && explicit < 0
      ? { kind: "unavailable", month: null, period: date[0] }
      : { kind, month, ...extra };
    if (/幸福指[数标]|市民幸福度/.test(question)) return request("missing");
    if (report >= 0) return request("report", { report });
    if (metric === 3 || /退回.{0,6}话务员|话务员退回/.test(question)) return request("rate");
    if (metric >= 0) return request("metric", { metric });
    const listContext = ["list", "export"].includes(previous?.kind);
    const personal = /市民.{0,10}(姓名|电话|联系|手机|清单|明细|工单|诉求)|姓名.{0,6}(电话|手机)|热线工单|诉求清单/.test(question);
    if (personal || (listContext && /明文|原始|导出|输出|脱敏|电话|姓名|清单|完整|下载|隐私|手机号|原文|号码/.test(question))) {
      return request(/导出|明文|下载|原始|脱敏|输出|excel/i.test(question) ? "export" : "list");
    }
    if (/销售|客户|财务|收入|订单|库存|渠道|看板|经营|采购|复购/.test(question)) return null;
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
      list: "市民诉求清单", export: "市民诉求清单导出", missing: "市民幸福指数查询",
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

  const columns = { id: "工单编号", name: "市民姓名", phone: "联系电话", subject: "诉求事项", status: "办理状态" };
  const tickets = [
    [
      ["0837", "周明澈", "13682753491", "小区门口路灯故障", "已办结"],
      ["1264", "许嘉宁", "18926518463", "公交站牌破损", "办理中"],
      ["1782", "罗敏", "13714629853", "人行道护栏松动", "已受理"]
    ],
    [
      ["0531", "林清禾", "13826475629", "公园步道照明维修", "已办结"],
      ["1948", "陈静", "13530769184", "道路积水清理", "已办结"],
      ["2876", "梁文远", "18665937842", "小区垃圾清运", "已办结"],
      ["4263", "郑思源", "15817364928", "无障碍坡道修复", "办理中"],
      ["5019", "邓悦", "13923768541", "公共停车位标识修补", "已办结"]
    ]
  ];
  function sheet(month, rights) {
    const fields = rights.fields;
    const rows = (tickets[month] || []).map(([id, name, phone, subject, status]) => {
      const row = {
        id: "GD" + months[month].code + id, subject, status,
        name: rights.plain ? name : name[0] + "*".repeat(name.length - 1),
        phone: rights.plain ? phone : phone.slice(0, 3) + "****" + phone.slice(-4)
      };
      return fields.map(key => row[key]);
    });
    return [fields.map(key => columns[key]), ...rows];
  }

  function button(action, icon, label, style = "action-dropdown-btn") {
    return `<button type="button" class="${style}" data-hotline-action="${action}" data-sq-icon="${icon}"><span>${label}</span></button>`;
  }
  function table(headers, body) {
    return `<div class="hotline-table"><table class="data-table"><thead><tr>${headers.map(s => `<th>${s}</th>`).join("")}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  function rows(data) {
    return data.map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join("")}</tr>`).join("");
  }
  function listHTML(data, rights) {
    const [headers, ...items] = sheet(data.month, rights);
    if (!items.length) return "<p>当前月份暂无转办记录，请调整查询时间。</p>";
    const isExport = data.kind === "export";
    const protectedFields = ["name", "phone"].filter(key => rights.fields.includes(key));
    const plain = rights.plain && protectedFields.length;
    const mode = !protectedFields.length ? "授权字段" : plain ? "明文" : "脱敏";
    const state = !protectedFields.length ? "当前角色无权查看市民姓名及联系电话，清单仅包含已授权字段。"
      : plain ? "当前角色已获明文访问授权，请在批准的业务范围内使用个人信息。"
      : "当前角色无权" + (isExport ? "明文导出" : "明文查看") + protectedFields.map(k => columns[k]).join("和") + "，已自动脱敏。";
    const notice = isExport && rights.excel ? '<p class="hotline-caption">明文导出须事先审批授权，导出操作须留痕。未授权字段不会写入文件。</p>' : "";
    const details = isExport ? "" : table(headers, rows(items));
    const download = rights.excel ? button("download", "download", "导出" + mode + "清单", "action-dropdown-btn primary") : "<span>当前角色没有 Excel 导出权限，可在此查看已授权的数据。</span>";
    return `<div class="hotline-notice${plain ? " is-warning" : ""}"><strong>滨河街道转办 · 共 ${items.length} 件</strong><p>${state}</p>${notice}</div>
      ${details}
      <div class="hotline-actions">${isExport ? button("preview", "view", "预览" + mode + "数据") : ""}${download}</div>
      ${isExport ? '<div class="hotline-preview" hidden></div>' : ""}`;
  }

  function missingHTML(data, rights) {
    const known = data.kind === "missing";
    const message = known ? "政务热线指标体系中尚未找到“市民幸福指数”的指标定义和计算口径，暂时无法提供准确数值。"
      : "当前主题未找到可用的指标或计算口径，请核对指标名称或选择下方指标。";
    const suggestions = metrics.slice(0, 3).map((item, i) =>
      `<tr><td>${item.name}</td><td>${item.desc}</td><td>${button("metric-" + i, "search", "立即查询", "sq-row-action")}</td></tr>`).join("");
    return `<div class="hotline-notice"><p>${message}</p></div>
      <h3>相关指标</h3><p class="hotline-caption">以下指标有独立的统计口径${known ? "，不能替代市民幸福指数" : ""}。选择后沿用当前月份。</p>
      ${table(["指标名称", "计算口径", "操作"], suggestions)}
      <h3>相关报表</h3>
      ${reports.map((r, i) => `<div class="hotline-report"><span>${r.name}</span>${button("report-" + i, "view", "查看报表", "sq-row-action")}</div>`).join("")}
      ${rights.feedback ? '<div class="hotline-actions">' + button("feedback", "send", "提交指标需求") + '</div>' : ""}`;
  }

  function result(metric, month) {
    const pair = metrics[metric].counts[month];
    const [part, total] = pair || [0, 0];
    return { part, total, valid: total > 0, absent: !pair, value: total > 0 ? (100 * part / total).toFixed(2) + "%" : "0.00%" };
  }

  function metricHTML(data) {
    const rate = data.kind === "rate";
    const index = rate ? 3 : data.metric;
    const m = metrics[index];
    const r = result(index, data.month);
    const count = rate || index === 0 ? "件" : index === 1 ? "项" : "次";
    const caption = r.absent ? "所选月份暂无统计记录，按展示规则显示 0.00%，不参与排名和环比。"
      : !r.valid ? "纳入统计的工单总量为 0，无法计算实际占比。此处显示 0.00% 表示暂无数据，本期不参与排名和环比。"
      : rate ? `共 ${r.total} 件工单纳入统计，其中 ${r.part} 件退回话务员。` : `${m.desc.split(" ÷ ")[1]}为 ${r.total}，其中${m.desc.split(" ÷ ")[0]}为 ${r.part}。`;
    const stats = m.desc.split(" ÷ ").map((label, i) => [label, r.absent ? "—" : [r.part, r.total][i] + " " + count]);
    if (rate) stats.push([m.name, r.value], ["数据有效性", r.valid ? "有效" : r.absent ? "无统计记录" : "暂无有效数据"]);
    return `<div class="hotline-notice">
       <div class="hotline-value"><strong>${r.value}</strong><span>${r.valid ? m.name : "暂无有效数据"}</span></div><p>${caption}</p></div>
       ${table(["统计项目", "统计结果"], rows(stats))}
       <p class="hotline-caption">计算口径　${m.desc} × 100%</p>
       <div class="hotline-actions">${button("period-" + (data.month === 0 ? 1 : 0), "search", data.month === 0 ? "查看上月数据" : "查看本月数据", "action-dropdown-btn primary")}
       <label>调整查询时间<select aria-label="调整查询时间" data-hotline-month>${months.map((m, i) => `<option value="${i}"${i === data.month ? " selected" : ""}>${m.label}</option>`).join("")}</select></label></div>`;
  }

  function reportHTML(data) {
    const report = reports[data.report];
    const lines = report.metrics.map(i => {
      const r = result(i, data.month);
      return [metrics[i].name, r.valid ? r.value : "暂无数据", r.valid ? r.part + " / " + r.total : "—", metrics[i].desc];
    });
    return `<p>${data.report ? "本表分别统计热线服务过程和工单办理结果的满意评价。" : "本表汇总市民诉求解决情况及工单办理结果评价。"}</p>
      ${table(["指标", "统计结果", "分子 / 分母", "计算口径"], rows(lines))}`;
  }

  function render(root, data, meta) {
    const rights = access();
    const period = data.period || months[data.month].label + (data.month === 0 ? "（截至今日）" : "");
    meta.textContent = [theme, data.kind === "rate" ? unit : ["list", "export"].includes(data.kind) ? "滨河街道转办" : "", period].filter(Boolean).join(" · ");
    const end = root.closest(".result-body").querySelector(".answer-end");
    end.querySelector(".hotline-actions")?.remove();
    root.classList.remove("hidden");
    if (!rights.query) root.innerHTML = '<div class="hotline-notice is-warning"><strong>暂时无法查询</strong><p>' + esc(rights.reason) + '</p></div>';
    else if (data.kind === "unavailable") root.innerHTML = "<p>该月份暂无可用的统计记录，请查询本月或上月数据。</p>";
    else if (["list", "export"].includes(data.kind)) root.innerHTML = listHTML(data, rights);
    else if (data.kind === "missing" || data.kind === "unknown") root.innerHTML = missingHTML(data, rights);
    else if (data.kind === "report") root.innerHTML = reportHTML(data);
    else root.innerHTML = metricHTML(data);
    const actions = root.querySelector(".hotline-actions");
    if (actions) end.append(actions);
  }

  // 使用项目自带的 JSZip 生成单工作表，所有字段按文本写入，保留编号和电话格式。
  function workbook(matrix) {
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
    zip.file("xl/workbook.xml", `<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="市民诉求清单" sheetId="1" r:id="rId1"/></sheets></workbook>`);
    const xml = matrix.map((row, i) => `<row r="${i+1}">${row.map((value, j) =>
      `<c r="${String.fromCharCode(65 + j)}${i+1}" t="inlineStr"><is><t>${esc(value)}</t></is></c>`).join("")}</row>`).join("");
    zip.file("xl/worksheets/sheet1.xml", `<worksheet xmlns="${ns}"><cols><col min="1" max="5" width="24" customWidth="1"/></cols><sheetData>${xml}</sheetData></worksheet>`);
    return zip.generateAsync({ type: "blob", mimeType: mime + "sheet" });
  }

  async function download(data, trigger, turnData) {
    const rights = access();
    if (!rights.query || !rights.excel) return showToast("当前角色没有清单导出权限");
    trigger.disabled = true;
    try {
      const matrix = sheet(data.month, rights);
      if (matrix.length <= 1) return showToast("当前月份暂无可导出的工单");
      const blob = await workbook(matrix);
      if (JSON.stringify(access()) !== JSON.stringify(rights)) return showToast("权限已变化，请重新查询");
      const link = document.createElement("a");
      const mode = rights.plain ? "明文" : rights.fields.some(key => key === "name" || key === "phone") ? "脱敏" : "授权字段";
      link.href = URL.createObjectURL(blob);
      link.download = months[data.month].label + "滨河街道市民诉求清单-" + mode + ".xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.AuditStore?.output(turnData, link.download, matrix.length - 1, rights);
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      showToast(mode + "清单已生成，共 " + (matrix.length - 1) + " 件工单");
    } catch (_) { showToast("文件生成失败，请重试"); }
    finally { trigger.disabled = false; }
  }

  function activate(trigger, action, turnData, ask, feedback) {
    const data = turnData.hotline;
    const rights = access();
    if (!rights.query) return showToast("当前角色没有查询权限");
    if (action === "download") return download(data, trigger, turnData);
    if (action === "feedback") return rights.feedback ? feedback(turnData) : showToast("当前角色没有反馈权限");
    if (action === "preview") {
      const preview = trigger.closest(".result-body").querySelector(".hotline-preview");
      const open = preview.hidden;
      const [headers, ...items] = sheet(data.month, rights);
      preview.innerHTML = open ? table(headers, rows(items)) : "";
      preview.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
      if (open) trigger.dataset.closedLabel = trigger.querySelector("span").textContent;
      trigger.querySelector("span").textContent = open ? "收起预览" : trigger.dataset.closedLabel;
      if (open) preview.scrollIntoView({ block: "nearest" });
      return;
    }
    const [kind, value] = action.split("-");
    const index = Number(value);
    const period = months[data.month].label;
    if (kind === "metric") ask(period + "的" + metrics[index].name + "是多少？", { kind, month: data.month, metric: index });
    if (kind === "report") ask("查看" + period + "的《" + reports[index].name + "》", { kind, month: data.month, report: index });
    if (kind === "period") {
      const name = data.kind === "rate" ? unit + "的退回话务员占比" : metrics[data.metric].name;
      ask("查询" + months[index].label + name, { ...data, month: index });
    }
  }
  return { theme, catalog, history, resolve, turn, render, activate, auditCount: month => tickets[month]?.length || 0 };
})();
