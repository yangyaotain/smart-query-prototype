(function (global) {
  "use strict";

  const STORE_KEY = "smart-query-scheduled-runtime-v2";
  const HANDOFF_KEY = "smart-query-scheduled-handoff-v2";
  const CHAT_KEY = "smart-query-scheduled-chats-v1";
  const LEGACY_KEYS = ["smart-query-scheduled-tasks-v1", "smart-query-scheduled-tasks-seeded-20260914-v2", "smart-query-scheduled-records-seeded-20260914-v1", "smart-query-scheduled-conversation"];
  let memory = null;
  let handoff = null;
  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function pad(value) { return String(value).padStart(2, "0"); }
  function dateKey(date) { return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate()); }
  function dateTimeText(date) { return dateKey(date) + " " + pad(date.getHours()) + ":" + pad(date.getMinutes()); }

  function seedTasks() {
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0);
    const common = { interval: 1, customUnit: "day", onceDate: "", weekDays: [1], monthDay: 1, records: [] };
    return [
      Object.assign({}, common, { id: "task-sales-daily", name: "华东区每日销售简报", theme: "销售分析", skillId: "", skill: "", prompt: "分析华东区昨日销售额、订单量和客单价，与前一日对比，说明波动明显的城市及主要原因。", frequency: "daily", time: "09:00", status: "enabled", nextRun: dateTimeText(tomorrow), createdAt: "2026-09-01 10:18", records: [{ id: "run-sales-1", trigger: "定时执行", status: "success", plannedAt: dateKey(now) + " 09:00", startedAt: dateKey(now) + " 09:00", endedAt: dateKey(now) + " 09:01", duration: "1分08秒", summary: "华东区昨日销售额较前一日增长 6.2%，杭州和苏州贡献了主要增量。", conversationId: "conversation-sales-1" }] }),
      Object.assign({}, common, { id: "task-weekday-customer", name: "重点客户流失风险监测", theme: "客户分析", skillId: "", skill: "", prompt: "每次运行时识别最近一个工作日采购频次或金额明显下降的重点客户，分析流失风险并给出跟进优先级。", frequency: "weekdays", time: "08:30", status: "enabled", nextRun: dateTimeText(tomorrow), createdAt: "2026-08-22 14:36", records: [{ id: "run-customer-1", trigger: "定时执行", status: "failed", plannedAt: "2026-09-14 08:30", startedAt: "2026-09-14 08:30", endedAt: "2026-09-14 08:31", duration: "42秒", error: "客户活跃度指标数据源连接超时，请确认数据源恢复后重新执行。" }] }),
      Object.assign({}, common, { id: "task-monthly-report", name: "月度供应商绩效报告", theme: "供应商管理", skillId: "skill-supplier-monthly", skill: "供应商绩效月报", prompt: "生成上月全公司的供应商绩效报告，分析供应商参与、履约、异常及采购贡献情况，并给出重点跟进建议。", frequency: "monthly", monthDay: 3, time: "09:00", status: "enabled", nextRun: "2026-10-03 09:00", createdAt: "2026-07-03 11:20", records: [{ id: "run-monthly-1", trigger: "定时执行", status: "success", plannedAt: "2026-09-03 09:00", startedAt: "2026-09-03 09:00", endedAt: "2026-09-03 09:04", duration: "4分16秒", summary: "8 月重点供应商履约率为 96.8%，3 家供应商存在连续延期交付。", conversationId: "conversation-monthly-1" }] }),
      Object.assign({}, common, { id: "task-inventory", name: "库存周转异常监测", theme: "库存分析", skillId: "", skill: "", prompt: "检查最近30天库存周转异常商品，按库存金额排序，说明异常原因和建议处理动作。", frequency: "hourly", interval: 6, time: "09:00", status: "paused", nextRun: "", createdAt: "2026-08-01 16:42" }),
      Object.assign({}, common, { id: "task-campaign-ended", name: "中秋促销活动复盘", theme: "销售分析", skillId: "", skill: "", prompt: "复盘中秋促销活动的销售增长、渠道贡献、商品表现和投入产出，形成专项分析结论。", frequency: "once", onceDate: "2026-09-12", time: "10:00", status: "ended", nextRun: "", createdAt: "2026-09-10 09:12", records: [{ id: "run-campaign-1", trigger: "定时执行", status: "success", plannedAt: "2026-09-12 10:00", startedAt: "2026-09-12 10:00", endedAt: "2026-09-12 10:03", duration: "3分21秒", summary: "活动期销售额同比增长 18.6%，直营网点礼盒组合贡献最大。", conversationId: "conversation-campaign-1" }] })
    ];
  }

  function normalizeTask(task) {
    const normalized = Object.assign({ theme: "销售分析", skillId: "", skill: "", prompt: "", frequency: "daily", time: "09:00", interval: 1, customUnit: "day", onceDate: "", weekDays: [1], monthDay: 1, status: "enabled", nextRun: "", records: [] }, task);
    if (!normalized.skill && normalized.type === "skill") normalized.skill = "供应商绩效月报";
    return normalized;
  }

  function supplementalSalesRecords(now) {
    const examples = [
      [1, "定时执行", "success", "58秒", "华东区销售额保持增长，南京和杭州订单量贡献较高。"],
      [2, "试运行", "success", "36秒", "试运行完成，核心指标口径和区域范围匹配正常。"],
      [3, "定时执行", "success", "1分02秒", "华东区客单价小幅回升，直营网点增长较明显。"],
      [4, "定时执行", "failed", "24秒", "销售订单明细数据源连接超时，请稍后重试。"],
      [5, "定时执行", "success", "55秒", "区域销售整体平稳，苏州订单量较前一日增长 4.8%。"],
      [6, "试运行", "success", "31秒", "任务指令验证完成，已生成区域销售趋势和异常说明。"],
      [7, "定时执行", "success", "1分11秒", "华东区销售额环比增长 3.6%，主要来自重点客户补货。"],
      [8, "定时执行", "success", "49秒", "销售额与订单量同步增长，客单价保持稳定。"],
      [9, "定时执行", "failed", "19秒", "客户区域映射数据暂未完成更新，本次任务执行失败。"],
      [10, "定时执行", "success", "57秒", "华东区域销售表现正常，未发现需要升级处理的异常。"],
      [11, "试运行", "success", "34秒", "试运行完成，分析主题、指标范围和任务指令均已正确应用。"]
    ];
    return examples.map(function (item, index) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - item[0]);
      const startedAt = dateKey(date) + " 09:00";
      return {
        id: "run-sales-history-" + (index + 1),
        trigger: item[1],
        status: item[2],
        plannedAt: startedAt,
        startedAt: startedAt,
        endedAt: dateKey(date) + " 09:01",
        duration: item[3],
        summary: item[2] === "success" ? item[4] : "",
        error: item[2] === "failed" ? item[4] : "",
        conversationId: item[2] === "success" ? "conversation-sales-history-" + (index + 1) : ""
      };
    });
  }


  function taskSnapshot(task) {
    const { records, configChanges, ...configuration } = task;
    return clone(configuration);
  }

  // 默认执行结果和任务配置一同初始化，查看历史时仅回放当次保存的内容。
  function salesResult(record) {
    const runDate = new Date(record.startedAt.slice(0, 10) + "T12:00:00");
    const today = new Date();
    const offset = Math.round((new Date(dateKey(today) + "T12:00:00") - runDate) / 86400000);
    const factors = [1, 1 / 1.062, .91, .90, .88, .86, .84, .83, .81, .80, .78, .77];
    const factor = (day) => factors[day] ?? .77 * Math.pow(.985, day - 11);
    const cities = ["上海", "杭州", "南京", "苏州", "其他城市"];
    const cityData = (day) => {
      const amounts = day === 0 ? [162, 115, 92, 90, 50.76] : [160, 100, 90, 80, 50].map(value => value * factor(day) / factor(1));
      const orders = day === 0 ? [810, 550, 460, 430, 254] : [800, 500, 450, 400, 250].map(value => Math.round(value * factor(day) / factor(1)));
      return amounts.map((value, index) => ({ amount: Math.round(value * 100) / 100, orders: orders[index] }));
    };
    const current = cityData(offset), previous = cityData(offset + 1);
    const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
    const amount = sum(current, "amount"), before = sum(previous, "amount");
    const orders = sum(current, "orders"), beforeOrders = sum(previous, "orders");
    const average = amount * 10000 / orders, beforeAverage = before * 10000 / beforeOrders;
    const change = (value, base) => ((value / base - 1) * 100 >= 0 ? "+" : "") + ((value / base - 1) * 100).toFixed(1) + "%";
    const format = (value, decimals = 0) => value.toLocaleString("zh-CN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    const businessDate = new Date(runDate); businessDate.setDate(runDate.getDate() - 1);
    const comparisonDate = new Date(businessDate); comparisonDate.setDate(businessDate.getDate() - 1);
    const growth = change(amount, before);
    return {
      period: dateKey(businessDate) + "，对比 " + dateKey(comparisonDate) + " · 华东区 · 已支付订单",
      summary: "华东区昨日销售额 " + format(amount, 2) + " 万元，较前一日 " + growth + "；订单量 " + format(orders) + " 单，客单价 " + format(average, 2) + " 元。" + (offset === 0 ? "杭州和苏州合计贡献 84.0% 的销售增量，是本次增长的主要来源。" : "各城市销售额保持增长，订单规模扩大是主要驱动因素。"),
      metrics: [
        { label: "销售额", value: format(amount, 2) + " 万元", previous: format(before, 2) + " 万元", change: growth },
        { label: "订单量", value: format(orders) + " 单", previous: format(beforeOrders) + " 单", change: change(orders, beforeOrders) },
        { label: "客单价", value: format(average, 2) + " 元", previous: format(beforeAverage, 2) + " 元", change: change(average, beforeAverage) }
      ],
      table: { title: "城市销售对比", columns: ["城市", "昨日销售额（万元）", "前日销售额（万元）", "较前日", "订单量（单）", "客单价（元）"], rows: current.map((row, index) => [cities[index], format(row.amount, 2), format(previous[index].amount, 2), change(row.amount, previous[index].amount), format(row.orders), format(row.amount * 10000 / row.orders, 2)]) },
      chart: { title: "近 7 日销售额走势", unit: "万元", points: Array.from({ length: 7 }, (_, index) => {
        const date = new Date(businessDate); date.setDate(date.getDate() - 6 + index);
        return { label: pad(date.getMonth() + 1) + "-" + pad(date.getDate()), value: Math.round(sum(cityData(offset + 6 - index), "amount") * 100) / 100 };
      }) },
      findings: offset === 0 ? ["杭州销售额 115.00 万元，较前日增长 15.0%，新增 15.00 万元；会员复购活动带动线上订单增加。", "苏州销售额 90.00 万元，较前日增长 12.5%，新增 10.00 万元；重点企业客户集中补货带动订单规模提升。", "上海销售额 162.00 万元，占区域销售额 31.8%，规模保持领先；南京及其他城市小幅增长。", "订单量较前日增长 4.3%，客单价增长 1.8%，订单规模与单笔成交金额共同推动销售额增长。"] : ["城市销售明细与区域汇总口径一致，按订单支付日期统计，剔除已取消及未支付订单。", "各城市销售额与订单量同步增长，杭州和苏州持续贡献区域订单增量。", "近 7 日销售规模总体上行，客单价变化相对平稳，增长主要来自订单数量增加。"],
      recommendations: ["持续跟踪杭州会员活动转化，核对活动结束后的复购表现。", "跟进苏州重点客户补货周期，提前协调热销商品库存与配送。", "对照城市明细关注订单量与客单价变化，避免以单日波动替代持续趋势判断。"]
    };
  }

  function reportResult(task) {
    if (task.id === "task-monthly-report") return {
      period: "2026-08-01 至 2026-08-31 · 全公司 · 供应商绩效月报",
      summary: "8 月共有 126 家供应商参与业务，完成 482 笔采购订单，采购金额 2,846.50 万元。按期履约率为 96.8%，3 家供应商存在连续延期交付，需优先跟进。",
      metrics: [{ label: "参与供应商", value: "126 家" }, { label: "采购金额", value: "2,846.50 万元" }, { label: "按期履约率", value: "96.8%" }],
      table: { title: "重点供应商履约情况", columns: ["供应商", "订单数", "采购金额（万元）", "按期履约率", "跟进优先级"], rows: [["浙江恒信机电有限公司", "38", "326.80", "100.0%", "常规"], ["苏州远程精密制造有限公司", "31", "284.60", "90.3%", "高"], ["上海启源工业设备有限公司", "27", "248.20", "92.6%", "高"], ["宁波瑞达新材料有限公司", "24", "186.50", "91.7%", "高"]] },
      findings: ["供应商整体按期履约率保持在 96.8%，但延期问题集中于苏州远程、上海启源及宁波瑞达，存在连续交付延误。", "异常主要涉及原材料备货不足和交付排程冲突，需逐笔核对未完成订单及承诺交期。", "浙江恒信机电本月交付稳定，可纳入关键物料备选供应商评估范围。"],
      recommendations: ["采购负责人在两个工作日内确认 3 家供应商的交期整改计划。", "对影响生产的关键物料建立逐日到货跟踪，并同步评估替代供货方案。", "将连续延期情况纳入下月供应商绩效复核。"]
    };
    return {
      period: "2026-09-10 至 2026-09-12 · 中秋促销活动",
      summary: "活动期销售额 862.40 万元，同比增长 18.6%；成交订单 4,320 单，投入产出比 4.8。直营网点礼盒组合贡献最高，渠道表现存在差异。",
      metrics: [{ label: "活动销售额", value: "862.40 万元", change: "+18.6%", comparison: "同比" }, { label: "成交订单", value: "4,320 单" }, { label: "投入产出比", value: "4.8" }],
      table: { title: "活动渠道表现", columns: ["渠道", "销售额（万元）", "订单量", "销售额占比", "同比"], rows: [["直营网点", "438.20", "2,080", "50.8%", "+22.4%"], ["线上商城", "286.60", "1,640", "33.2%", "+18.1%"], ["经销渠道", "137.60", "600", "16.0%", "+8.5%"]] },
      findings: ["直营网点贡献销售额 438.20 万元，占比 50.8%，礼盒组合及企业团购是主要增长来源。", "线上商城订单占比 38.0%，成交规模提升；经销渠道增长相对偏弱。", "活动投入约 179.67 万元，投入产出比为 4.8，后续需结合毛利进一步复核活动收益。"],
      recommendations: ["保留高转化礼盒组合，提前规划下一节点的企业团购方案。", "复盘经销渠道备货与促销触达，调整活动资源分配。", "跟踪活动新客在未来 30 天的复购及售后情况。"]
    };
  }

  function seedRecordResults(tasks) {
    tasks.forEach(function (task) {
      task.records.forEach(function (record) {
        const configuration = record.taskSnapshot;
        if (record.status === "success") {
          const result = task.id === "task-sales-daily" ? salesResult(record) : reportResult(task);
          record.summary = result.summary;
          record.turn = { mode: "qa", question: configuration.prompt, context: { themes: [configuration.theme], references: [], attachments: [], followup: null }, scheduledResult: result };
        } else if (record.status === "failed") {
          const mapping = /映射/.test(record.error);
          record.failure = {
            stage: mapping ? "校验城市与区域映射" : "读取指标数据",
            source: task.theme === "客户分析" ? "客户数据仓库 · 客户活跃度" : mapping ? "销售业务库 · 客户区域映射" : "销售业务库 · 销售订单明细",
            impact: "本次任务未生成完整分析结果。任务配置及历史成功记录均保留。",
            suggestion: mapping ? "确认客户区域映射更新完成后，在任务详情中发起试运行，核对分析结果。" : "检查对应数据源的连接状态及访问权限，恢复后在任务详情中发起试运行。",
            steps: [{ name: "读取当次任务配置", status: "done" }, { name: "匹配分析主题与指标", status: "done" }, { name: mapping ? "校验城市与区域映射" : "读取指标数据", status: "failed" }, { name: "生成分析结论与图表", status: "skipped" }]
          };
        }
      });
    });
  }

  function normalizeRecords(task) {
    task.records = (task.records || []).map(function (record) {
      return Object.assign({}, record, {
        conversationId: record.conversationId || "conversation-" + task.id + "-" + record.id,
        taskSnapshot: record.taskSnapshot || taskSnapshot(task)
      });
    });
    return task;
  }

  function defaults() {
    const tasks = seedTasks();
    // 执行及后续配置修改来自同一批历史记录，不能出现在当前时间之后。
    const now = new Date();
    const salesDay = new Date(now);
    salesDay.setHours(9, 22, 28, 0);
    if (salesDay > now) salesDay.setDate(salesDay.getDate() - 1);
    const customerDay = new Date(now);
    customerDay.setHours(8, 30, 42, 0);
    if (customerDay > now) customerDay.setDate(customerDay.getDate() - 1);
    while ([0, 6].includes(customerDay.getDay())) customerDay.setDate(customerDay.getDate() - 1);
    tasks[0].records[0].startedAt = dateKey(salesDay) + " 09:00";
    tasks[1].records[0].startedAt = dateKey(customerDay) + " 08:30";
    tasks[0].records = tasks[0].records.concat(supplementalSalesRecords(salesDay));
    for (const task of tasks) {
      for (const record of task.records) {
        const duration = record.duration.match(/^(?:(\d+)分)?(\d+)秒$/);
        const seconds = Number(duration[1] || 0) * 60 + Number(duration[2]);
        record.startedAt += ":00";
        record.plannedAt = record.startedAt;
        const end = new Date(record.startedAt.replace(" ", "T"));
        end.setSeconds(end.getSeconds() + seconds);
        record.endedAt = dateTimeText(end) + ":" + pad(end.getSeconds());
      }
    }
    tasks.map(normalizeRecords);
    const sales = tasks[0];
    const before = taskSnapshot(sales);
    sales.frequency = "weekdays";
    sales.time = "08:30";
    sales.prompt = "分析华东区和华南区昨日销售额、订单量和客单价，与前一日及去年同期对比，说明波动明显的城市及主要原因。";
    const next = new Date();
    next.setHours(8, 30, 0, 0);
    if (next <= new Date()) next.setDate(next.getDate() + 1);
    while (next.getDay() === 0 || next.getDay() === 6) next.setDate(next.getDate() + 1);
    sales.nextRun = dateTimeText(next);
    sales.configChanges = [{ id: "sales-config-change-1", conversationId: "conversation-sales-config", source: "智能问数", createdAt: dateKey(salesDay) + " 09:22:28", before: before, after: taskSnapshot(sales) }];
    seedRecordResults(tasks);
    return tasks;
  }

  function save(tasks) {
    memory = clone(tasks.map(normalizeTask).map(normalizeRecords));
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(memory)); } catch (error) {}
  }

  function load() {
    try {
      const stored = JSON.parse(sessionStorage.getItem(STORE_KEY) || "null");
      if (Array.isArray(stored)) memory = stored;
    } catch (error) {}
    return clone(memory);
  }

  function send(payload) {
    handoff = clone(payload);
    try { sessionStorage.setItem(HANDOFF_KEY, JSON.stringify(handoff)); } catch (error) {}
  }

  function take() {
    let payload = handoff;
    try {
      payload = JSON.parse(sessionStorage.getItem(HANDOFF_KEY) || "null") || payload;
      sessionStorage.removeItem(HANDOFF_KEY);
    } catch (error) {}
    handoff = null;
    return payload;
  }

  let conversations = {};
  function loadConversations() {
    try { conversations = JSON.parse(sessionStorage.getItem(CHAT_KEY) || "{}"); } catch (error) {}
    return clone(conversations);
  }
  function saveConversation(id, conversation) {
    loadConversations();
    conversations[id] = clone(conversation);
    try { sessionStorage.setItem(CHAT_KEY, JSON.stringify(conversations)); } catch (error) {}
  }

  // Only an actual reload resets this module; navigation and back/forward retain its temporary data.
  const navigation = global.performance?.getEntriesByType?.("navigation")?.[0];
  const reloaded = navigation ? navigation.type === "reload" : global.performance?.navigation?.type === 1;
  try {
    LEGACY_KEYS.forEach(function (key) { localStorage.removeItem(key); });
    if (reloaded) {
      sessionStorage.removeItem(STORE_KEY);
      sessionStorage.removeItem(HANDOFF_KEY);
      sessionStorage.removeItem(CHAT_KEY);
    }
    memory = JSON.parse(sessionStorage.getItem(STORE_KEY) || "null");
  } catch (error) {}
  if (!Array.isArray(memory)) memory = defaults();
  save(memory);
  global.ScheduledTaskStore = { load: load, save: save, taskSnapshot: taskSnapshot, send: send, take: take, loadConversations: loadConversations, saveConversation: saveConversation };
})(window);
