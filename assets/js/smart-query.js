const welcomeBlock = document.getElementById("welcomeBlock");
const answerBlock = document.getElementById("answerBlock");
const conversationHistory = document.getElementById("conversationHistory");
const mainPanel = document.getElementById("mainPanel");
const questionInput = document.getElementById("questionInput");
let questionEditorSelection = null;
let questionEditorRevision = 0;
let insertingQuestionContext = false;
const suggestPop = document.getElementById("suggestPop");
const userQuestionBubble = document.getElementById("userQuestionBubble");
const thinkingBox = document.getElementById("thinkingBox");
const thinkingTitle = document.getElementById("thinkingTitle");
const thinkingElapsed = document.getElementById("thinkingElapsed");
const resultCard = document.getElementById("resultCard");
const resultTitle = document.getElementById("resultTitle");
const aiConclusion = document.getElementById("aiConclusion");
const insightBox = document.getElementById("insightBox");
const conclusionTags = document.getElementById("conclusionTags");
const answerActionBar = document.getElementById("answerActionBar");
const inlineAnalysisToggle = document.getElementById("inlineAnalysisToggle");
const inlineAnalysisPanel = document.getElementById("inlineAnalysisPanel");
const inlineAnalysisExportTrigger = document.getElementById("inlineAnalysisExportTrigger");
const inlineAnalysisExportMenu = document.getElementById("inlineAnalysisExportMenu");
const analysisResult = document.getElementById("analysisResult");
const analysisReportTitle = document.getElementById("analysisReportTitle");
const resultViewToolbar = document.getElementById("resultViewToolbar");
const chartResult = document.getElementById("chartResult");
const tableResult = document.getElementById("tableResult");
const defaultQaTableHTML = tableResult?.querySelector("table")?.innerHTML || "";
const defaultQaTagsHTML = conclusionTags?.innerHTML || "";
const feedbackDetailPanel = document.getElementById("feedbackDetailPanel");
const chartArea = document.getElementById("chartArea");
const modalMask = document.getElementById("modalMask");
const saveModal = document.getElementById("saveModal");
const feedbackModal = document.getElementById("feedbackModal");
const attributionResult = document.getElementById("attributionResult");
const attributionReportTitle = document.getElementById("attributionReportTitle");
const trendResult = document.getElementById("trendResult");
const trendReportTitle = document.getElementById("trendReportTitle");
const comparisonResult = document.getElementById("comparisonResult");
const comparisonReportTitle = document.getElementById("comparisonReportTitle");
const templateResult = document.getElementById("templateResult");
const templateReportTitle = document.getElementById("templateReportTitle");
const boardDraftResult = document.getElementById("boardDraftResult");
const boardDraftTitle = document.getElementById("boardDraftTitle");
const boardDraftChangeCount = document.getElementById("boardDraftChangeCount");
const boardDraftKpiGrid = document.getElementById("boardDraftKpiGrid");
const fileResult = document.getElementById("fileResult");
const fileResultAnswerTitle = document.getElementById("fileResultAnswerTitle");
const fileResultSummary = document.getElementById("fileResultSummary");
const generatedFileIcon = document.getElementById("generatedFileIcon");
const generatedFileName = document.getElementById("generatedFileName");
const generatedFileMeta = document.getElementById("generatedFileMeta");
const generatedFileStatus = document.getElementById("generatedFileStatus");
const generatedFileActions = document.getElementById("generatedFileActions");
const referenceConversationResult = document.getElementById("referenceConversationResult");
const referenceResultIcon = document.getElementById("referenceResultIcon");
const referenceResultBadge = document.getElementById("referenceResultBadge");
const referenceResultHeading = document.getElementById("referenceResultHeading");
const referenceResultSummary = document.getElementById("referenceResultSummary");
const referenceResultDetails = document.getElementById("referenceResultDetails");
const referenceExecutionFeedback = document.getElementById("referenceExecutionFeedback");
const referenceFeedbackTitle = document.getElementById("referenceFeedbackTitle");
const referenceFeedbackDesc = document.getElementById("referenceFeedbackDesc");
const referenceFeedbackMeta = document.getElementById("referenceFeedbackMeta");
const referenceSaveActions = document.getElementById("referenceSaveActions");
const referenceSaveButton = document.getElementById("referenceSaveButton");
const deleteModal = document.getElementById("deleteModal");
const uploadModal = document.getElementById("uploadModal");
const exportMenu = document.getElementById("exportMenu");
const exportTrigger = document.getElementById("exportTrigger");
const addMenu = document.getElementById("addMenu");
const askMenu = document.getElementById("askMenu");
const chartContextMenu = document.getElementById("chartContextMenu");
const historyContextMenu = document.getElementById("historyContextMenu");
const favoriteContextMenu = document.getElementById("favoriteContextMenu");
const imageUploadInput = document.getElementById("imageUploadInput");
const fileUploadInput = document.getElementById("fileUploadInput");
const attachmentPreviewList = document.getElementById("attachmentPreviewList");
const referencePreviewList = document.getElementById("referencePreviewList");
const referencePickerTriggerText = document.getElementById("referencePickerTriggerText");
const referenceModalMask = document.getElementById("referenceModalMask");
const referenceModal = document.getElementById("referenceModal");
const referencePickerSearch = document.getElementById("referencePickerSearch");
const referencePickerTree = document.getElementById("referencePickerTree");
const referencePickerEmpty = document.getElementById("referencePickerEmpty");
const referenceSelectedCount = document.getElementById("referenceSelectedCount");
const themeSelectDropdown = document.getElementById("themeSelectDropdown");
const themeSelectTrigger = document.getElementById("themeSelectTrigger");
const themeSelectText = document.getElementById("themeSelectText");
const themeSelectOptions = document.getElementById("themeSelectOptions");
const followupContextChip = document.getElementById("followupContextChip");
const followupChipTitle = document.getElementById("followupChipTitle");
const followupPrefix = document.getElementById("followupPrefix");
const sendBtn = document.getElementById("sendBtn");
const currentChatMessage = answerBlock?.querySelector(".current-chat-message");
const questionTurns = new WeakMap();
const conversationSnapshots = new WeakMap();
const queryConfirmationForm = document.getElementById("queryConfirmationForm");
const queryConfirmationOptions = document.getElementById("queryConfirmationOptions");
const queryConfirmationReply = queryConfirmationForm.elements.customReply;
const queryConfirmationSend = queryConfirmationForm.querySelector('[type="submit"]');
const reopenQueryConfirmation = document.getElementById("reopenQueryConfirmation");
const queryConfirmationInputCard = document.querySelector(".input-card");
const queryConfirmationNote = currentChatMessage.querySelector(".query-confirmation-note");
const queryConfirmationPrompt = queryConfirmationNote.querySelector(".query-confirmation-prompt");
const qaChartHeading = chartResult.querySelector(".chart-top h3");
const defaultQaChartHeading = qaChartHeading.textContent;
const answerTimeouts = new Set();
const associateList = document.getElementById("associateList");
const skillSelectWrap = document.getElementById("skillSelectWrap");
const skillSelectTrigger = document.getElementById("skillSelectTrigger");
const skillSelectText = document.getElementById("skillSelectText");
const skillPicker = document.getElementById("skillPicker");
let activeSideItem = null;
let pendingUpload = null;
let selectedChartMenuAction = "";
const answerEnd = resultCard.querySelector(".answer-end");
const ratingControls = answerEnd.querySelector(".answer-action-left");
const answerTime = currentChatMessage.querySelector(".answer-time");
let pendingFollowupContext = null;
let thinkingElapsedSeconds = 0;
let thinkingElapsedTimer = null;
let reportTypingTimer = null;
let conclusionTypingTimer = null;
let isAnswering = false;
let isThinking = false;
let thinkingCompletion = null;
let activeConversationItem = null;
let conversationChanged = false;
let replayingHistory = false;
let currentAnswerMode = "qa";
let currentQuestionText = "近 6 个月华东区销售额趋势如何？";
let currentAnswerTitle = "华东区近6个月销售额趋势分析";
let selectedSkillKey = "general";
let activeSkillRun = null;
let activeReferenceRun = null;
let activeBoardDraftRun = null;
let historySequenceToken = 0;
const boardDraftStates = new Map();
const reportDraftStates = new Map();
const archivedBoardDraftRuns = new Map();
const archivedQueryBoardData = new Map();
let currentReferenceTab = "board";
let selectedReferences = [];
let referencePrefillText = null;
let pendingReferenceKeys = new Set();
const BASE_QUESTION_PLACEHOLDER = questionInput?.dataset.placeholder || "请输入你想了解的业务问题";

const REFERENCE_CATALOG = { board: [], report: [] };

function syncAssetReferences() {
  for (const kind of ["board", "report"]) {
    const groups = new Map();
    AssetVersions.list(kind).forEach(item => {
      const { key, name, category, fileType } = item;
      const { version, snapshot } = item.versions?.[0] || item;
      const boardEngine = snapshot.boardEngine;
      const component = boardEngine === "component";
      const type = kind === "report" ? ({ word: "Word", pdf: "PDF", excel: "Excel", ppt: "PPT" })[fileType]
        : boardEngine === "ai-html" ? "AI 生成" : "组件搭建";
      if (!groups.has(category)) groups.set(category, { category, items: [] });
      groups.get(category).items.push({ key, kind, name, category, fileType, boardEngine, ...(component ? {} : { version }),
        label: kind === "report" ? "报告" : "看板", meta: category + " / " + type + (component ? " · 实时数据" : " · 当前版本 V" + version) });
    });
    REFERENCE_CATALOG[kind] = [...groups.values()];
  }
}
syncAssetReferences();
window.addEventListener("pageshow", event => {
  if (!event.persisted) return;
  syncAssetReferences();
  selectedReferences = selectedReferences.map(item => getReferenceItem(item.key)).filter(Boolean);
  renderReferencePreview();
  if (activeReferenceRun?.result?.saveBase) {
    if (activeReferenceRun.result.boardDraft) updateBoardDraftStatus(boardDraftResult, activeReferenceRun);
    else renderCompletedReferenceHistory(activeReferenceRun);
  }
});

const SKILL_DEFINITIONS = {
  general: {
    key: "general",
    id: null,
    name: "通用问数",
    prompt: "",
    placeholder: BASE_QUESTION_PLACEHOLDER
  },
  monthly: {
    key: "monthly",
    id: "skill-monthly",
    name: "月度采购快报",
    prompt: "请生成一份【报告月份】【采购主体范围】的月度采购快报，重点分析成交与节资表现、采购结构、供应商情况、采购效能和闲废处置业务，并给出改进建议。",
    placeholder: "请继续描述本次月度采购快报要求"
  },
  quarterly: {
    key: "quarterly",
    id: "skill-quarterly",
    name: "季度经营复盘",
    prompt: "请生成一份关于【报告季度】【分析范围】的季度经营复盘报告，重点分析目标完成、结构变化和问题归因，并给出下一季度改进建议。",
    placeholder: "请继续描述本次季度经营复盘要求"
  },
  annual: {
    key: "annual",
    id: "skill-annual",
    name: "年度经营总结",
    prompt: "请生成一份关于【报告年度】【分析范围】的年度经营总结，重点呈现目标完成、增长结构、重点成果和核心问题，并提出下一年度经营规划。",
    placeholder: "请继续描述本次年度经营总结要求"
  },
  campaign: {
    key: "campaign",
    id: "skill-campaign",
    name: "营销活动复盘",
    prompt: "请对【活动名称】【活动周期】进行复盘，重点分析活动目标、转化漏斗、渠道与客群贡献、投入产出和低效环节，并给出优化建议。",
    placeholder: "请继续描述本次营销活动复盘要求"
  }
};

const LEGACY_DEFAULT_SKILL_PROMPTS = {
  report_monthly: "请生成一份2026年6月全公司经营分析报告，结合销售和客户数据，分析目标完成情况、同比环比、区域与渠道贡献、主要风险，并提出下月重点行动。",
  report_quarterly: "请复盘2026年第二季度全公司的经营情况，结合销售和客户数据分析季度目标完成、同比环比、区域渠道贡献、重点问题及下一季度改进动作。",
  report_annual: "请总结2026年度全公司的经营表现，结合销售、客户和库存数据，呈现年度目标完成、增长结构、重点成果、核心问题以及下一年度经营规划。",
  analysis_campaign: "请对618年中促销活动进行复盘，结合活动周期内的触达、转化、成交、ROI、客群和商品数据，分析目标完成情况、低效环节与优化建议。"
};

let resultChart = null;
let reportChart = null;
let attributionChart = null;
let trendChart = null;
let comparisonChart = null;
const boardDraftCharts = new Map();
let currentResultView = "line";
let lastWordExportScope = null;
let currentSaveType = "";
let currentDashboardAssetType = "chart";
let activeDashboardAssetButton = null;
let activeBoardSaveButton = null;
let currentBoardSaveData = null;
let activeReportPicker = "";

const resultChartData = [
  { name: "1月", value: 2180 },
  { name: "2月", value: 2360 },
  { name: "3月", value: 2510 },
  { name: "4月", value: 2890, anomaly: true, anomalyTip: "异常 +15.1%" },
  { name: "5月", value: 3120 },
  { name: "6月", value: 3248 }
];

function getSmartQueryChartTheme() {
  return window.getSmartQueryThemeColors();
}

function getResultChartPalette() {
  const theme = getSmartQueryChartTheme();
  return [
    theme.primary,
    theme.primaryAccent,
    theme.focusBorder,
    theme.primaryBorder,
    theme.primaryBorderSoft,
    "#fbbf24",
    "#f59e0b"
  ];
}

const feedbackRecords = {
  sql: {
    status: "已处理",
    resultType: "修正SQL",
    question: "华东区销售额趋势为什么和看板不一致？",
    answerTitle: "华东区近6个月销售额趋势分析",
    type: "数据不准确",
    desc: "问数结果里 4 月销售额明显偏低，看板中同口径数据没有下降。",
    submittedAt: "2026-05-09 09:32",
    processedAt: "2026-05-09 16:30",
    originalSql: "SELECT DATE_FORMAT(order_date, '%Y-%m') AS month,\n       SUM(amount) AS sales_amount\nFROM sales_order\nWHERE region = '华东'\nGROUP BY DATE_FORMAT(order_date, '%Y-%m')\nORDER BY month;",
    correctedSql: "SELECT DATE_FORMAT(order_date, '%Y-%m') AS month,\n       SUM(pay_amount) AS sales_amount\nFROM sales_order\nWHERE region = '华东'\n  AND order_status = 'paid'\nGROUP BY DATE_FORMAT(order_date, '%Y-%m')\nORDER BY month;"
  },
  metric: {
    status: "已处理",
    resultType: "沉淀指标",
    question: "客户复购率下降原因能不能直接看到？",
    answerTitle: "客户复购率趋势分析",
    type: "指标缺失",
    desc: "当前只能查订单数，复购率没有标准指标，业务需要按区域和客户等级拆分。",
    submittedAt: "2026-05-08 15:18",
    processedAt: "2026-05-08 18:42",
    metric: {
      name: "客户复购率",
      type: "衍生指标",
      source: "客户数据仓库 / PostgreSQL",
      formula: "复购客户数 / 成交客户数",
      desc: "统计周期内发生 2 次及以上成交的客户占全部成交客户的比例。"
    }
  },
  reply: {
    status: "已处理",
    resultType: "回复用户",
    question: "为什么没有展示同比？",
    answerTitle: "华东区销售额趋势分析",
    type: "结论不合理",
    desc: "用户问题未明确要求同比，但希望知道本次结果缺少同比的原因。",
    submittedAt: "2026-05-07 11:06",
    processedAt: "2026-05-07 14:20",
    reply: "本次问题未包含同比维度，系统默认返回近周期趋势。后续可直接提问“销售额趋势及同比变化”，系统会同时返回同比指标。"
  },
  pendingSql: {
    status: "待处理",
    question: "SQL 执行失败，提示 amount 字段不存在",
    answerTitle: "本周 GMV 汇总分析",
    type: "SQL 执行失败",
    desc: "用户问题是“本周 GMV”，后台生成 SQL 使用了旧字段 amount。",
    submittedAt: "2026-05-09 10:52"
  },
  pendingChart: {
    status: "待处理",
    question: "渠道转化率对比的图表不适合展示趋势",
    answerTitle: "渠道转化率趋势分析",
    type: "图表不合适",
    desc: "结果用了饼图，想看各渠道近 8 周转化率变化。",
    submittedAt: "2026-05-08 15:21"
  },
  pendingReason: {
    status: "待处理",
    question: "库存周转偏慢产品没有说明判断阈值",
    answerTitle: "库存周转偏慢产品分析",
    type: "结论不合理",
    desc: "系统回答只给了 SKU 列表，没有说明偏慢阈值，业务看不出判断依据。",
    submittedAt: "2026-05-08 11:40"
  }
};

const trendForecastData = [
  { name: "7月", value: 3380, upper: 3540, lower: 3220, mom: 4.1, yoy: 30.5 },
  { name: "8月", value: 3520, upper: 3720, lower: 3320, mom: 4.1, yoy: 28.2 },
  { name: "9月", value: 3680, upper: 3910, lower: 3450, mom: 4.5, yoy: 25.8 }
];

const suggestionPool = [
  "近 6 个月华东区销售额趋势如何？",
  "本月各渠道订单转化率对比",
  "本季度销售目标完成情况怎么样？",
  "华东区销售额同比增长多少？",
  "各产品线销售贡献占比如何？",
  "本月销售额排名前10的客户有哪些？",
  "本季度各区域销售业绩对比",
  "上月新增客户数量及来源分布",
  "近30天销售毛利率变化",
  "本月退款金额TOP10商品",
  "近一年华东区客单价变化",
  "本季度品牌销售排名",
  "本月线上线下渠道占比",
  "近6个月新客复购率趋势",
  "今年累计销售目标完成进度",
  "重点客户的订单异常波动",
  "各渠道转化效率对比",
  "库存周转天数本月趋势"
];

const themeDescMap = {
  "销售分析": "覆盖销售额、订单量、渠道转化、区域业绩、产品销售等核心经营指标。",
  "客户分析": "覆盖新增客户、复购率、客户价值分层、流失预警等客户经营主题。",
  "库存分析": "覆盖库存金额、周转天数、滞销品识别、缺货风险和补货建议。",
  "财务分析": "覆盖收入、毛利率、费用结构、预算执行与利润贡献分析。",
  "经营概览": "整合销售、客户、库存和财务指标，形成经营全景与关键风险预警。",
  "政务热线": "按月查询市民诉求工单、办理情况和热线服务评价。"
};

const themeOptionNames = Object.keys(themeDescMap);
const ALL_THEMES = "全部主题";
const DEFAULT_THEME = "销售分析";
const selectedThemes = new Set([DEFAULT_THEME]);

const qaThinkingSteps = [
  ["识别业务意图", "识别问题类型、业务对象和时间范围。"],
  ["匹配分析主题", "根据当前上下文匹配销售分析主题。"],
  ["匹配指标与维度", "匹配销售额指标，以及月份、区域等分析维度。"],
  ["关联数据模型", "关联销售订单表、区域组织表和相关字段。"],
  ["生成图表结果", "生成结论、趋势图和明细数据表。"]
];

const analysisThinkingSteps = [
  ["识别解读目标", "识别当前问答的核心结论、时间范围和业务对象。"],
  ["提炼关键变化", "提炼趋势拐点、增速变化和量价结构特征。"],
  ["关联业务因素", "关联活动、渠道和季节因素，定位核心驱动。"],
  ["生成解读报告", "输出结论、指标解读、外部因素与行动建议。"],
  ["校验表达口径", "统一术语与业务口径，确保内容可复用到汇报场景。"]
];

const attributionThinkingSteps = [
  ["锁定异常对象", "识别问题中的异常指标点，定位时间、区域与口径。"],
  ["量化异常幅度", "对比基线增速，计算超出阈值的偏离程度。"],
  ["选择拆解维度", "依据指标特征匹配渠道、产品线、客户等关键维度。"],
  ["计算贡献占比", "对各维度的增量与占比进行排序，识别主因。"],
  ["生成归因结论", "输出根因解释、可持续性判断与行动建议。"]
];

const trendThinkingSteps = [
  ["加载历史时序", "对齐近 6 个月销售额时间序列与同期参考数据。"],
  ["分解趋势季节", "拆出趋势项、季节项与残差，校准节假日影响。"],
  ["拟合预测模型", "采用 Holt-Winters 三参数指数平滑结合业务规则修正。"],
  ["计算置信区间", "基于历史波动估计 90% 置信带，量化预测不确定性。"],
  ["生成趋势报告", "输出概述、预测明细、模型依据、风险机会与节奏建议。"]
];

const comparisonThinkingSteps = [
  ["读取上传文件", "读取附件中 2025 年上半年的月度销售额，核对月份和金额单位。"],
  ["校验数据口径", "对齐时间字段、区域、币种与销售口径，确保两期数据可比。"],
  ["对齐同比维度", "与当前 2026 年同期数据按月份、区域、渠道、产品维度逐一对齐。"],
  ["计算同比差异", "对销售额、订单量、客单价、复购率、退货率、毛利率等核心指标计算同比变化。"],
  ["生成对比报告", "输出概述、关键指标对比表、月度对比图、差异原因拆解与行动建议。"]
];

const templateThinkingSteps = [
  ["识别报告需求", "识别用户需要生成 5 月份销售分析月报。"],
  ["匹配数据口径", "对齐销售额、订单量、客单价等核心指标统计口径与数据源。"],
  ["按月份提取数据", "按 5 月份从数据模型抽取业绩、区域、渠道、产品数据。"],
  ["生成报告章节", "生成业绩概述、指标完成、区域贡献、风险与下月计划等章节。"],
  ["格式化与校对", "校对术语、数据单位与同环比口径，输出最终月报。"]
];

const fileThinkingSteps = [
  ["识别文件需求", "识别文件类型、报告月份和业务分析范围。"],
  ["汇总分析结果", "汇总销售表现、结构变化、风险提示与经营建议。"],
  ["生成报告文件", "按销售月报结构生成 Word 文档并完成版式整理。"],
  ["校验文件内容", "校验数据口径、章节完整性和文件可用性。"]
];

const referenceThinkingSteps = [
  ["读取引用内容", "加载当前对话引用的看板或报告内容。"],
  ["识别对话要求", "判断本次请求是引用分析、修改看板、修改报告还是写入报告。"],
  ["组织处理结果", "结合引用内容生成分析结论、完整看板草稿或报告候选内容。"],
  ["反馈执行状态", "看板修改先返回可继续调整的 HTML 草稿，由用户主动选择保存方式。"]
];

const BOARD_DRAFT_BASE = AssetVersions.current("board:ai1", { initial: true }).snapshot;

function cloneBoardDraft(data) {
  return JSON.parse(JSON.stringify(data));
}

function buildBoardDraftQuerySnapshot(draft) {
  const kpiHtml = draft.kpis.map((item) => (
    `<div class="kpi-card${item.primary ? " primary" : ""}${item.emphasis ? " is-emphasis" : ""}">` +
      `<p>${escapeHtml(item.label)}</p><h2>${escapeHtml(item.value)}</h2>` +
      `<span class="${escapeHtml(item.deltaCls || "")}">${escapeHtml(item.delta)}</span>` +
    "</div>"
  )).join("");
  const chartBlock = (title, index) => (
    `<section class="chart-card"><div class="chart-top"><h3>${escapeHtml(title)}</h3></div>` +
    `<div class="chart-area"><div class="chart-canvas saved-query-chart" data-saved-chart-index="${index}"></div></div></section>`
  );
  const trendBlock = chartBlock("销售额月度趋势", 0);
  const regionBlock = chartBlock("区域销售对比", 1);
  const channelBlock = chartBlock("渠道销售占比", 2);
  const chartHtml = draft.layout === "region-after-trend"
    ? `${trendBlock}${regionBlock}${channelBlock}`
    : `${trendBlock}${channelBlock}${regionBlock}`;
  return {
    mode: "qa",
    modeLabel: "智能问数 · 对话修改",
    question: draft.lastPrompt || "基于引用看板生成新的 HTML 版本",
    conclusion: draft.insight,
    contentHtml:
      `<section class="insight-box"><p>${escapeHtml(draft.insight)}</p>` +
        `<div class="tag-row">${(draft.tags || []).map((label) => `<span>${escapeHtml(label)}</span>`).join("")}</div>` +
        `<div class="kpi-grid">${kpiHtml}</div>` +
      `</section>${chartHtml}`,
    chartOptions: [
      {
        color: ["#2f7df6"], tooltip: { trigger: "axis" },
        grid: { top: 28, left: 54, right: 24, bottom: 34 },
        xAxis: { type: "category", data: draft.trend.months },
        yAxis: { type: "value" },
        series: [{ name: "销售额", type: "line", smooth: true, areaStyle: { opacity: 0.08 }, data: draft.trend.values }]
      },
      {
        color: ["#43b69a"], tooltip: { trigger: "axis" },
        grid: { top: 24, left: 54, right: 24, bottom: 34 },
        xAxis: { type: "category", data: draft.region.names },
        yAxis: { type: "value" },
        series: [{ name: "销售额", type: "bar", barMaxWidth: 34, data: draft.region.values }]
      },
      {
        tooltip: { trigger: "item" },
        legend: { bottom: 0 },
        series: [{ type: "pie", radius: ["42%", "68%"], label: { show: Boolean(draft.channelLabels), formatter: "{b} {d}%" }, data: draft.channel }]
      }
    ],
    chartView: "line",
    savedAt: draft.updatedAt || "刚刚"
  };
}

function createBoardDraft(reference, question, priorDraft) {
  const base = AssetVersions.current(reference.key);
  const draft = cloneBoardDraft(priorDraft || base?.snapshot || BOARD_DRAFT_BASE);
  draft.title = reference.name;
  draft.directory = base?.category || reference.category || "销售经营";
  draft.sourceVersion = priorDraft?.sourceVersion || base?.version || 1;
  draft.baseRevision = priorDraft ? (priorDraft.baseRevision || "") : base?.revision;
  draft.changeLabels = priorDraft?.changeLabels?.slice() || [];
  if (/(目标|完成率|卡片|突出)/.test(question) && !draft.changeLabels.includes("目标完成率卡片")) {
    draft.changeLabels.push("目标完成率卡片");
    const target = draft.kpis.find((item) => item.label.includes("目标完成率"));
    if (target) target.emphasis = true;
  }
  if (/(区域|布局|趋势图下方|移动)/.test(question) && !draft.changeLabels.includes("区域布局")) {
    draft.changeLabels.push("区域布局");
    draft.layout = "region-after-trend";
  }
  if (/(渠道|占比)/.test(question) && !draft.changeLabels.includes("渠道图表")) {
    draft.changeLabels.push("渠道图表");
    draft.channelLabels = true;
  }
  if (/(标题|名称)/.test(question) && !draft.changeLabels.includes("看板标题")) {
    draft.changeLabels.push("看板标题");
  }
  if (!draft.changeLabels.length) draft.changeLabels.push("看板展示配置");
  draft.lastPrompt = question;
  draft.updatedAt = new Date().toLocaleString("zh-CN", { hour12: false });
  draft.boardEngine = "ai-html";
  draft.viewType = "query-html";
  draft.querySnapshot = buildBoardDraftQuerySnapshot(draft);
  return draft;
}

// 历史消息引用当时的内容。继续追问与确认保存时再校验当前对象。
const reportHistoryRef = {
  key: "report:r1", kind: "report", fileType: "word", label: "报告",
  name: "二季度销售复盘报告", meta: "销售经营 / Word · 引用版本 V13"
};
const boardHistoryRef = {
  key: "board:ai1", kind: "board", boardEngine: "ai-html", label: "看板",
  name: "华东区销售趋势分析", meta: "销售经营 / AI 生成 · 引用版本 V1"
};

function revisionHistory(key) {
  const board = key === "boardRevision";
  const reference = board ? boardHistoryRef : reportHistoryRef;
  const { snapshot, ...base } = AssetVersions.current(reference.key, { initial: true });
  let prior = board ? { ...snapshot, sourceVersion: base.version, baseRevision: base.revision }
    : { ...base, ...snapshot, reportId: base.id, label: "报告" };
  const questions = board ? [
    "把《华东区销售趋势分析》里的目标完成率卡片突出显示，标清距离目标还差多少。",
    "保留刚才的卡片，把区域销售对比移到月度趋势图下方。",
    "再给渠道销售占比加上数据标签，把这三处调整合在一起给我看。"
  ] : [
    "请重新整理《二季度销售复盘报告》第四章，说明库存周转放缓的风险。",
    "再把库存风险的改进措施补充到第五章，和第四章的调整一起给我看。"
  ];
  const turns = questions.map((question, index) => {
    const result = board ? { boardDraft: createBoardDraft(reference, question, prior) }
      : buildReportModificationResult(reference, question, false, prior);
    prior = result.boardDraft || result.reportDraft;
    result.superseded = index < questions.length - 1;
    if (result.superseded && !board) result.details = ["本轮修改已合并到后续草稿，未单独保存。"];
    return { question, mode: "reference", reference, result,
      answerTitle: reference.name + " · 第 " + (index + 1) + " 轮调整" };
  });
  const final = turns.at(-1).result;
  final.historyKey = key;
  // 历史草稿保留生成时的内容和版本，后续保存单独校验原件。
  final.saveBase = base;
  const receipt = AssetVersions.historyReceipt(key, base.key);
  if (receipt) applySaveReceipt(final, receipt);
  return turns;
}

const firstHalfSales = {
  question: "2026 年上半年华东区销售额趋势如何？", mode: "qa",
  salesScope: { period: "six-months", fixed: true, byCity: false, tableOnly: false }
};
const REVENUE_THEME_QUESTION = "近 6 个月的收入趋势如何？";
const QUERY_CONFIRMATIONS = {
  sales: {
    title: "本次华东区销售额趋势按什么口径统计？",
    prompt: "已识别华东区和近 6 个月的时间范围。下单金额和实收金额会得出不同的结果，查询已暂停，等待你确认统计口径。",
    metrics: {
      received: { label: "实收金额", hint: "推荐 · 用于看实际回款", aliases: ["实际回款"], values: [2400, 2550, 2700, 2630, 2860, 3000] },
      ordered: { label: "下单金额", hint: "用于看订单规模", aliases: ["订单金额"], values: [2680, 2800, 3070, 3020, 3210, 3460] }
    }
  },
  theme: {
    title: "你想看哪个主题下的收入指标？",
    prompt: "我在全部主题中匹配到两项收入指标。请选择本次要查看的主题和指标。",
    metrics: {
      salesFee: { theme: "销售分析", label: "招标平台服务费", hint: "查看招标业务的平台服务费收入", aliases: ["平台服务费"], values: [142, 156, 172, 164, 181, 190] },
      financeRevenue: { theme: "财务分析", label: "总收入", hint: "查看平台各项业务的合计收入", aliases: ["平台总收入"], values: [410, 428, 451, 475, 502, 528] }
    }
  }
};

const HISTORY_SCENARIOS = {
  ...Object.fromEntries(Object.entries(HotlineQuery.history).map(([key, turns]) => [key, { hotlineHistory: turns }])),
  scheduledTaskSuccess: { scheduledHistory: "success" },
  scheduledTaskFailed: { scheduledHistory: "failed" },
  scheduledTaskEdit: { scheduledHistory: "edit" },
  ...QueryAttachments.scenarios,
  indicatorCreate: { indicatorHistory: "create" },
  indicatorEdit: { indicatorHistory: "edit" },
  indicatorDelete: { indicatorHistory: "delete" },
  indicatorDependency: { indicatorHistory: "dependency" },
  normal: { question: "近 6 个月华东区销售额趋势如何？", mode: "qa" },
  salesConfirmation: {
    question: "近 6 个月华东区销售额趋势如何？",
    mode: "qa",
    confirmation: { status: "pending" }
  },
  revenueThemeConfirmation: {
    question: REVENUE_THEME_QUESTION,
    mode: "qa",
    context: { themes: themeOptionNames, references: [], attachments: [], followup: null },
    confirmation: { kind: "theme", status: "pending" }
  },
  guidedSales: {
    ...firstHalfSales,
    guides: [
      { text: "先只看 2026 年 6 月。" },
      { text: "按城市拆分，只展示表格。" },
      { text: "时间改回 2026 年上半年，保留按城市拆分和表格。" }
    ]
  },
  free: { question: "再按城市拆分看看。", mode: "qa", followup: true, salesScope: { period: "six-months", byCity: true } },
  interpret: { question: "请整体解读上半年华东区的销售趋势。", answerTitle: "华东区上半年销售趋势解读", mode: "analysis", followup: true },
  attribution: { question: "4 月销售额为什么增长明显？", answerTitle: "华东区 4 月销售额增长原因", mode: "attribution", followup: true },
  trend: { question: "基于上半年的数据，预测第三季度各月销售额。", answerTitle: "华东区第三季度销售预测", mode: "trend", followup: true },
  comparison: {
    question: "与附件中 2025 年同期的销售额对比，分析变化原因。",
    answerTitle: "华东区上半年销售额同比分析",
    mode: "comparison",
    followup: true,
    attachment: QueryAttachments.comparisonFile
  },
  template: { question: "按销售月报模板分析 2026 年 5 月的经营情况。", answerTitle: "2026 年 5 月销售分析月报", mode: "template", followup: true },
  file: {
    question: "请生成 2026 年 5 月销售分析月报，保存为 Word 文件。",
    mode: "file",
    answerTitle: "2026年5月销售分析月报",
    artifact: {
      type: "word",
      name: "2026年5月销售分析月报.docx",
      meta: "Word 文档 · 2.8 MB",
      title: "Word 月报已生成",
      summary: "已根据 5 月份销售数据生成 Word 销售分析月报，包含经营摘要、核心指标、结构分析、风险提示与下月建议。"
    }
  },
  filePdf: {
    question: "请生成 2026 年 5 月销售分析月报，保存为 PDF 文件。",
    mode: "file",
    answerTitle: "2026年5月销售分析月报",
    artifact: {
      type: "pdf",
      name: "2026年5月销售分析月报.pdf",
      meta: "PDF 文档 · 1.9 MB",
      title: "PDF 月报已生成",
      summary: "已生成适合直接分发和归档的 PDF 销售分析月报，页面包含经营摘要、趋势图表、风险提示与行动建议。"
    }
  },
  filePpt: {
    question: "请生成 2026 年 6 月经营汇报 PPT。",
    mode: "file",
    answerTitle: "2026年6月经营汇报",
    artifact: {
      type: "ppt",
      name: "2026年6月经营汇报.pptx",
      meta: "PPT 演示文稿 · 4 页",
      title: "PPT 经营汇报已生成",
      generatingTitle: "正在生成 PPT 经营汇报",
      summary: "已根据 6 月经营数据生成 4 页管理层汇报，包含封面、核心经营指标、经营亮点与风险、下月行动计划。"
    }
  },
  fileExcel: {
    question: "请将 2026 年 5 月销售明细导出为 Excel 文件。",
    mode: "file",
    answerTitle: "2026年5月销售分析明细",
    artifact: {
      type: "excel",
      name: "2026年5月销售分析明细.xlsx",
      meta: "Excel 工作簿 · 3.6 MB",
      title: "Excel 明细已生成",
      summary: "已生成 5 月份销售分析 Excel 工作簿，包含销售明细、区域汇总、渠道结构、产品贡献和异常数据五个工作表。"
    }
  },
  boardReferenceAnalysis: {
    question: "分析《销售经营总览》看板，重点看看目标完成情况和区域差异。",
    mode: "reference",
    answerTitle: "销售经营总览看板分析",
    reference: { key: "board:b1", kind: "board", label: "看板", boardEngine: "component", name: "销售经营总览", meta: "销售经营 / 组件搭建" },
    result: {
      badge: "引用看板分析",
      title: "目标完成率为 86%，华东区销售额领先",
      summary: "距离目标还差 14 个百分点，建议优先跟踪重点区域的订单和回款进度。",
      details: [
        "华东区销售额为 4,820 万元，比华南区高 1,260 万元。",
        "东北地区销售额为 1,210 万元，可结合重点客户的下单频次排查增长瓶颈。",
        "本次仅分析看板数据，未修改看板配置。"
      ]
    }
  },
  boardRevision: { revisionHistory: true },
  reportReferenceAnalysis: {
    question: "分析《二季度销售复盘报告》，总结主要结论和需要重点关注的问题。",
    mode: "reference",
    answerTitle: "二季度销售复盘报告分析",
    reference: reportHistoryRef,
    result: {
      badge: "引用报告分析",
      title: "销售额同比增长 12.4%，库存周转放缓",
      summary: "二季度销售额达到 9,258 万元，目标完成率为 86%。华东区的经营经验可以推广，同时需要关注长尾商品库存。",
      details: [
        "华北和东北的目标完成率分别为 79% 和 76%，均低于整体水平。",
        "库存周转天数由 38 天升至 42 天，部分商品超过 90 天，建议优先安排调拨与清仓。",
        "本次仅分析报告 V13，未修改报告内容。"
      ]
    }
  },
  reportRevision: { revisionHistory: true },
  reportAppend: {
    turns: [
      firstHalfSales,
      {
        question: "把华东区的增长经验补到《二季度销售复盘报告》第五章，保留原来的 V12。",
        mode: "reference", answerTitle: "将华东区增长经验写入经营建议",
        reference: { ...reportHistoryRef, meta: "销售经营 / Word · 引用版本 V12" },
        result: {
          badge: "对话添加报告", title: "已保存为新版本 V13", savedKey: "report:r1",
          summary: "在第五章“经营建议”中增加了推广华东区经营经验的建议，原有章节保持不变。",
          details: ["本次选择了【保存为新版本】，V12 已保留，可在报告版本记录中查看。"],
          feedback: { title: "已保留 V12 并创建 V13", desc: "第五章的修改已写入 V13。",
            meta: [["目标报告", "二季度销售复盘报告"], ["修改范围", "五、经营建议"], ["保存方式", "保存为新版本"], ["版本变化", "V12 → V13"]] }
        }
      },
      {
        question: "再把推广建议写具体些，列出线上促销、大客户运营和仓配优化，直接更新 V13。",
        mode: "reference", answerTitle: "细化华东区经营经验的推广措施",
        reference: reportHistoryRef,
        result: {
          badge: "引用修改报告", title: "已更新当前版本 V13", savedKey: "report:r1",
          summary: "第五章的中期建议已明确三项措施，将线上促销、大客户运营和仓配优化整理为可复制的操作流程。",
          details: ["本次选择了【更新当前版本】，版本号仍为 V13，历史版本 V12 保持不变。"],
          feedback: { title: "修改已保存", desc: "本次更新未新增版本记录。",
            meta: [["目标报告", "二季度销售复盘报告"], ["修改范围", "五、经营建议"], ["保存方式", "更新当前版本"], ["版本变化", "V13（不变）"]] }
        }
      }
    ]
  }
};

const analysisReportTasks = [
  { id: "reportCoreConclusion", text: "上半年华东区销售额合计 16,308 万元。6 月销售额为 3,248 万元，较 1 月增长 49.0%。4 月增速最高，此后两个月销售额继续增长，增速逐月放缓。", block: 0 },
  { id: "reportMetric1", text: "1 月销售额为 2,180 万元，6 月增至 3,248 万元，增加 1,068 万元。", block: 1 },
  { id: "reportMetric2", text: "4 月环比增长 15.1%，5 月和 6 月增幅分别回落至 8.0% 和 4.1%。", block: 1 },
  { id: "reportMetric3", text: "订单量从 12,430 单增至 17,260 单，客单价从 1,754 元升至 1,882 元。", block: 1 },
  { id: "reportExternal1", text: "营销活动：4月促销活动提升转化效率，对新增销售贡献明显。", block: 2 },
  { id: "reportExternal2", text: "渠道变化：线上渠道贡献提升，加速整体销售规模放大。", block: 2 },
  { id: "reportExternal3", text: "季节因素：二季度需求回暖，与销售增速抬升阶段一致。", block: 2 },
  { id: "reportAdvice1", text: "区域拆解：建议继续下钻至城市层级，识别高增长贡献来源。", block: 3 },
  { id: "reportAdvice2", text: "活动归因：按活动类型和渠道评估ROI，沉淀可复制增长策略。", block: 3 },
  { id: "reportAdvice3", text: "客户分层：结合新客/复购结构，验证增长可持续性与质量。", block: 3 }
];

const attributionReportTasks = [
  { id: "attributionCoreConclusion", text: "4 月华东区销售额为 2,890 万元，较 3 月增加 380 万元，环比增长 15.1%。线上渠道和大客户直销分别贡献 160 万元和 95 万元，合计占增量的 67.1%。", block: 0, embedChart: true },
  { id: "attributionDriver1", text: "4·25 线上大促：活动期间 GMV 同比 +38%，线上渠道占比由 35% 提升至 42%。", block: 2 },
  { id: "attributionDriver2", text: "A 系列高端新品上市：4 月首销贡献订单 110 万元，单价高于均值 28%，拉升整体客单价。", block: 2 },
  { id: "attributionDriver3", text: "上海伟业和杭州凯越的季度采购在 4 月集中入账，带动大客户直销增加 95 万元。", block: 2 },
  { id: "attributionDriver4", text: "履约能力提升：4 月平均交付周期由 6 天缩短至 4 天，订单兑付率显著改善。", block: 2 },
  { id: "attributionSustain1", text: "两家重点客户均按季度集中采购，后续月份的订单可能回落。", block: 3 },
  { id: "attributionSustain2", text: "4 月促销带来的增量主要集中在活动期间，5 月和 6 月的增速已放缓。", block: 3 },
  { id: "attributionSustain3", text: "新品后劲较强：A 系列在 5、6 月仍有补货预期，月均贡献 80~100 万元。", block: 3 },
  { id: "attributionAction1", text: "单独跟踪促销期以外的线上销售额，核对日常需求变化。", block: 4 },
  { id: "attributionAction2", text: "与上海伟业、杭州凯越协商分月供货，降低集中采购对月度业绩的影响。", block: 4 },
  { id: "attributionAction3", text: "提前为 A 系列新品备货 + 营销侧重，承接 5、6 月需求。", block: 4 }
];

const trendReportTasks = [
  { id: "trendOverview", text: "按上半年销售趋势推算，第三季度销售额预计为 10,580 万元。7 月至 9 月分别预计为 3,380 万元、3,520 万元和 3,680 万元，月度增幅在 4.1% 至 4.5% 之间。", block: 0, embedChart: true },
  { id: "trendModelIntro", text: "预测以近 6 个月销售时序为底层数据，采用 Holt-Winters 三参数指数平滑（α=0.62、β=0.18、γ=0.30），叠加 4·25 大促与 9 月双节季节性修正，并按业务规则对新品上市与大客户节奏进行权重调整。", block: 2 },
  { id: "trendRiskUp1", text: "9 月双节叠加旺季，节奏与活动有望进一步放大销售增速。", block: 3 },
  { id: "trendRiskUp2", text: "A 系列高端新品渠道铺货持续扩张，对客单价具备拉升空间。", block: 3 },
  { id: "trendRiskUp3", text: "重点大客户 Q3 续约与新签订单可能带来额外增量。", block: 3 },
  { id: "trendRiskDown1", text: "Q3 高基数效应使同比增速可能逐月走弱，需警惕环比放缓。", block: 3 },
  { id: "trendRiskDown2", text: "原材料成本与渠道返利波动，可能挤压主推产品毛利。", block: 3 },
  { id: "trendRiskDown3", text: "若 7 月线上自然销不及预期，需向下重新校准 8-9 月预测。", block: 3 },
  { id: "trendActionPace", text: "按 7 月 +4.1% / 8 月 +4.1% / 9 月 +4.5% 制定团队 KPI 与回款节奏，9 月双节按上限冲刺。", block: 4 },
  { id: "trendActionStock", text: "A 系列新品按预测上限（≈9% 上浮）备货；老品按中位预测备货，避免库存积压。", block: 4 },
  { id: "trendActionMonitor", text: "周度跟踪订单转化率、客单价与库存周转；若任一指标连续 2 周偏离基线 ±3%，触发预测重校准。", block: 4 }
];

const comparisonReportTasks = [
  { id: "comparisonOverview", text: "2026 年上半年华东区销售额为 16,308 万元，较附件中的上年同期增加 3,668 万元，同比增长 29.0%。结合销售分析主题中的同期数据，订单量和客单价分别增长 14.9% 和 12.3%，复购率提高 4.2 个百分点。", block: 0, embedChart: true },
  { id: "comparisonDriverM1", text: "2026 年新增 4·25 大促与 6·18 升级 2 场年中活动，新增订单贡献占总增量的 21%。", block: 3 },
  { id: "comparisonDriverM2", text: "直播带货 GMV 占比由 2025 年的 5% 提升至 2026 年的 12%，是新增量的主要来源。", block: 3 },
  { id: "comparisonDriverC1", text: "线上自营渠道占比由 2025 年的 35% 提升至 2026 年的 41%，规模效应放大。", block: 3 },
  { id: "comparisonDriverC2", text: "私域复购贡献同比提升 4 个百分点，留存型增量稳健。", block: 3 },
  { id: "comparisonDriverS1", text: "高端系列与主推新品上量，带动客单价同比 +12.3%，结构升级显著。", block: 3 },
  { id: "comparisonDriverS2", text: "户外 / 出行品类同比 +28%，与销售结构改善方向吻合。", block: 3 },
  { id: "comparisonAction1", text: "沿用 2026 营销节奏与渠道组合，巩固已验证的 +29% 同比增速与高 ROI 模式。", block: 4 },
  { id: "comparisonAction2", text: "对比各城市的渠道结构，优先在增速较低的城市核查重点客户的复购情况。", block: 4 },
  { id: "comparisonAction3", text: "周度跟踪销售额、客单价、退货率三项核心指标，同比波动 ±5% 触发预警与干预。", block: 4 }
];

function getTemplateReportTasks(profile = buildSkillReportProfile(getActiveSkillRun())) {
  return [
    { id: "templateSummary", text: profile.tasks.summary, block: 0 },
    { id: "templateOverview", text: profile.tasks.overview, block: 1 },
    { id: "templateRisk1", text: profile.tasks.risks[0], block: 4 },
    { id: "templateRisk2", text: profile.tasks.risks[1], block: 4 },
    { id: "templateRisk3", text: profile.tasks.risks[2], block: 4 },
    { id: "templatePlan1", text: profile.tasks.plans[0], block: 4 },
    { id: "templatePlan2", text: profile.tasks.plans[1], block: 4 },
    { id: "templatePlan3", text: profile.tasks.plans[2], block: 4 }
  ];
}

// 用户下拉菜单的开关由 common.js 接管，这里只在它打开时关闭其他下拉。
document.addEventListener("user-menu-open", function () {
  if (typeof hideExport === "function") hideExport();
  if (typeof hideAddMenu === "function") hideAddMenu();
  if (typeof hideAskMenu === "function") hideAskMenu();
  if (typeof hideSideMenus === "function") hideSideMenus();
  if (typeof hideChartContextMenu === "function") hideChartContextMenu();
});

function switchSideTab(type) {
  document.getElementById("historyTab").classList.toggle("active", type === "history");
  document.getElementById("favoriteTab").classList.toggle("active", type === "favorite");
  document.getElementById("historyList").classList.toggle("hidden", type !== "history");
  document.getElementById("favoriteList").classList.toggle("hidden", type !== "favorite");
  hideSideMenus();
  filterSideHistory();
}

function filterSideHistory() {
  const pattern = keywordHighlight.pattern(document.getElementById("sideHistorySearch").value);
  ["historyList", "favoriteList"].forEach((id) => {
    const list = document.getElementById(id);
    const visibleGroups = new Set();
    let group = null;
    let count = 0;
    for (const child of list.children) {
      if (child.classList.contains("group-title")) group = child;
      if (!child.classList.contains("history-item")) continue;
      const labels = Array.from(child.querySelectorAll(":scope > strong, :scope > span > em"));
      const matches = !pattern || labels.some((label) => pattern.test(label.textContent));
      labels.forEach((label) => keywordHighlight.apply(label, pattern));
      child.style.display = matches ? "" : "none";
      if (matches) {
        count++;
        visibleGroups.add(group);
      }
    }
    list.querySelectorAll(".group-title").forEach((title) => {
      title.style.display = !pattern || visibleGroups.has(title) ? "" : "none";
    });
    let empty = list.querySelector(".sq-tree-search-empty");
    if (!empty) {
      empty = document.createElement("div");
      empty.className = "sq-tree-search-empty";
      empty.setAttribute("role", "status");
      empty.textContent = id === "historyList" ? "没有匹配的历史对话" : "没有匹配的反馈";
      list.appendChild(empty);
    }
    empty.classList.toggle("hidden", !pattern || count > 0);
  });
}

document.getElementById("sideHistorySearch").addEventListener("input", filterSideHistory);

function toggleHistoryMore(event) {
  const button = event.currentTarget;
  const group = button.dataset.group;
  if (!group) return;

  const hiddenItems = document.querySelectorAll(`[data-more-group="${group}"]`);
  const isExpanded = button.dataset.expanded === "true";
  hiddenItems.forEach((item) => {
    item.classList.toggle("hidden", isExpanded);
  });

  button.dataset.expanded = String(!isExpanded);
  button.textContent = isExpanded ? "更多..." : "收起";
}

function hideSideMenus() {
  historyContextMenu.classList.add("hidden");
  favoriteContextMenu.classList.add("hidden");
}

function hideChartContextMenu() {
  if (!chartContextMenu) return;
  chartContextMenu.classList.add("hidden");
}

function setChartMenuSelection(action) {
  if (!chartContextMenu) return;
  chartContextMenu.querySelectorAll("button").forEach((button) => {
    button.classList.toggle("selected", button.dataset.action === action);
  });
}

function openChartContextMenu(event) {
  if (!chartContextMenu) return;
  event.preventDefault();
  event.stopPropagation();
  hideExport();
  hideSideMenus();
  setChartMenuSelection(selectedChartMenuAction);
  chartContextMenu.style.left = `${event.clientX}px`;
  chartContextMenu.style.top = `${event.clientY}px`;
  chartContextMenu.classList.remove("hidden");
}

function openSideMenu(event, type) {
  event.preventDefault();
  event.stopPropagation();
  activeSideItem = event.currentTarget;
  hideExport();
  hideSideMenus();
  hideChartContextMenu();

  const menu = type === "favorite" ? favoriteContextMenu : historyContextMenu;
  if (type === "history") menu.querySelector("[data-sq-icon=pin]").textContent = activeSideItem.classList.contains("pinned") ? "取消置顶" : "置顶";
  menu.style.left = `${event.clientX}px`;
  menu.style.top = `${event.clientY}px`;
  menu.classList.remove("hidden");
}

function sideMenuAction(action) {
  hideSideMenus();
  if (action === "编辑标题") {
    startEditSideTitle();
    return;
  }
  if (action === "删除") {
    openDeleteConfirm();
    return;
  }
  if (action === "置顶" && activeSideItem?.closest("#historyList")) {
    activeSideItem.classList.toggle("pinned");
    refreshHistoryList();
    return;
  }
  if (action === "查看反馈") activeSideItem?.click();
}

function startEditSideTitle() {
  if (!activeSideItem) return;
  const editedSideItem = activeSideItem;
  const titleEl = activeSideItem.querySelector("strong");
  if (!titleEl) return;

  const oldTitle = titleEl.textContent.trim();
  const input = document.createElement("input");
  input.className = "history-title-input";
  input.value = oldTitle;
  titleEl.replaceWith(input);
  input.focus();
  input.select();

  const save = () => {
    const nextTitle = input.value.trim() || oldTitle;
    const nextStrong = document.createElement("strong");
    nextStrong.textContent = nextTitle;
    nextStrong.title = nextTitle;
    input.replaceWith(nextStrong);
    if (editedSideItem.dataset.scheduledConversation) {
      const item = editedSideItem;
      const old = window.ScheduledTaskStore.loadConversations()[item.dataset.scheduledConversation];
      const kind = item.dataset.scheduledConversation === "conversation-sales-config" ? "edit" : item.dataset.scheduledTask === "task-weekday-customer" ? "failed" : "success";
      const turns = conversationSnapshots.get(item) || old?.turns || window.ScheduledTaskChat.history(kind);
      window.ScheduledTaskStore.saveConversation(item.dataset.scheduledConversation, {
        title: nextTitle, type: item.querySelector("em").textContent, taskId: item.dataset.scheduledTask,
        time: item.querySelector("em:last-child").textContent, turns: turns
      });
    }
    showToast("标题已保存");
  };

  input.addEventListener("blur", save, { once: true });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") input.blur();
    if (event.key === "Escape") {
      input.value = oldTitle;
      input.blur();
    }
  });
}

function openDeleteConfirm() {
  if (!activeSideItem) return;
  const title = activeSideItem.querySelector("strong")?.textContent.trim() || "该条历史对话";
  document.getElementById("deleteTitle").textContent = title;
  modalMask.classList.remove("hidden");
  deleteModal.classList.remove("hidden");
}

function confirmDelete() {
  if (activeSideItem) {
    if (activeSideItem.dataset.scheduledConversation) window.ScheduledTaskStore.saveConversation(activeSideItem.dataset.scheduledConversation, { deleted: true });
    if (activeSideItem === activeConversationItem) {
      setActiveConversationItem(null);
      conversationChanged = false;
      resetChat();
    }
    activeSideItem.remove();
    refreshHistoryList();
    activeSideItem = null;
  }
  closeModal();
  showToast("已删除历史对话");
}

function triggerUpload(type) {
  if (type === "image") {
    imageUploadInput.click();
    return;
  }
  fileUploadInput.click();
}

function handleUploadSelected(type, file) {
  if (!file) return;
  QueryAttachments.add(type, file);
}

function openUploadModal(type) {
  closeModal();
  modalMask.classList.remove("hidden");
  uploadModal.classList.remove("hidden");

  const isImage = type === "image";
  const fileName = pendingUpload?.file?.name || (isImage ? "图片" : "附件");
  document.getElementById("uploadTitle").textContent = isImage ? "上传图片" : "上传附件";
  document.getElementById("uploadDesc").textContent = isImage
    ? "上传图片后，可结合图片内容进行问数和分析。"
    : "上传附件后，可结合文件内容进行问数和分析。";
  const preview = document.getElementById("uploadConfirmPreview");
  preview.innerHTML = isImage && pendingUpload?.previewUrl
    ? `<img src="${pendingUpload.previewUrl}" alt="图片预览" /><strong>${fileName}</strong><span>确认后将添加到对话框</span>`
    : `<div class="upload-icon">↗</div><strong>${fileName}</strong><span>确认后将添加到对话框</span>`;
}

function addAttachmentPreview(upload) {
  attachmentPreviewList.classList.remove("hidden");

  const chip = document.createElement("div");
  chip.className = "attachment-chip";
  const fileSize = formatFileSize(upload.file.size);
  chip.innerHTML = upload.type === "image"
    ? `<img src="${upload.previewUrl}" alt="图片附件" /><div class="attachment-info"><strong>${upload.file.name}</strong><span>${fileSize}</span></div><button data-sq-icon="close" data-sq-tip class="attachment-remove" type="button" aria-label="移除附件"></button>`
    : `<div class="attachment-file-icon">文</div><div class="attachment-info"><strong>${upload.file.name}</strong><span>${fileSize}</span></div><button data-sq-icon="close" data-sq-tip class="attachment-remove" type="button" aria-label="移除附件"></button>`;

  chip.querySelector(".attachment-remove").addEventListener("click", () => {
    chip.remove();
    if (!attachmentPreviewList.children.length) {
      attachmentPreviewList.classList.add("hidden");
    }
  });

  attachmentPreviewList.appendChild(chip);
}

function formatFileSize(size) {
  if (!size) return "0KB";
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))}KB`;
  return `${(size / 1024 / 1024).toFixed(1)}MB`;
}

function getAllReferenceItems() {
  return Object.values(REFERENCE_CATALOG).flatMap((groups) => groups.flatMap((group) => group.items));
}

function getReferenceItem(key) {
  return getAllReferenceItems().find((item) => item.key === key) || null;
}

function getReferenceFileType(item) {
  return ["word", "pdf", "excel", "ppt"].includes(item?.fileType) ? item.fileType : "word";
}

function getReferenceFileTypeLabel(item) {
  return ({ word: "W", pdf: "PDF", excel: "X", ppt: "PPT" })[getReferenceFileType(item)];
}

function applyReferenceResultIcon(reference) {
  if (!referenceResultIcon) return;
  referenceResultIcon.classList.remove("is-board", "is-word", "is-pdf", "is-excel", "is-ppt");
  if (reference?.kind === "report") {
    const fileType = getReferenceFileType(reference);
    referenceResultIcon.classList.add(`is-${fileType}`);
    referenceResultIcon.textContent = getReferenceFileTypeLabel(reference);
    return;
  }
  referenceResultIcon.classList.add("is-board");
  referenceResultIcon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h7v6H4z"></path><path d="M13 5h7v4h-7z"></path><path d="M4 13h7v6H4z"></path><path d="M13 11h7v8h-7z"></path></svg>';
}

function updateReferenceSelectedCount() {
  if (referenceSelectedCount) referenceSelectedCount.textContent = String(pendingReferenceKeys.size);
}

function renderReferencePicker(keyword = "") {
  if (!referencePickerTree) return;
  const query = String(keyword || "").trim().toLowerCase();
  referencePickerTree.replaceChildren();
  let visibleCount = 0;
  (REFERENCE_CATALOG[currentReferenceTab] || []).forEach((group) => {
    const categoryMatched = group.category.toLowerCase().includes(query);
    const items = group.items.filter((item) => !query || categoryMatched || item.name.toLowerCase().includes(query));
    if (!items.length) return;
    visibleCount += items.length;
    const section = document.createElement("section");
    section.className = "reference-tree-group";
    const heading = document.createElement("div");
    heading.className = "reference-tree-group-title";
    heading.innerHTML = `<span>${keywordHighlight.html(group.category, query)}</span><em>${items.length}</em>`;
    section.appendChild(heading);
    items.forEach((item) => {
      const row = document.createElement("label");
      row.className = `reference-tree-item${pendingReferenceKeys.has(item.key) ? " selected" : ""}`;
      row.dataset.referenceKey = item.key;
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = pendingReferenceKeys.has(item.key);
      input.addEventListener("change", () => {
        if (input.checked) pendingReferenceKeys.add(item.key);
        else pendingReferenceKeys.delete(item.key);
        row.classList.toggle("selected", input.checked);
        updateReferenceSelectedCount();
      });
      const icon = document.createElement("span");
      const fileType = item.kind === "report" ? getReferenceFileType(item) : "";
      icon.className = `reference-tree-icon is-${item.kind}${fileType ? ` is-${fileType}` : ""}`;
      icon.innerHTML = item.kind === "board"
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h7v6H4z"></path><path d="M13 5h7v4h-7z"></path><path d="M4 13h7v6H4z"></path><path d="M13 11h7v8h-7z"></path></svg>'
        : `<b class="reference-file-type-mark">${getReferenceFileTypeLabel(item)}</b>`;
      const main = document.createElement("span");
      main.className = "reference-tree-main";
      const engineTag = item.kind === "board"
        ? `<i class="reference-engine-tag is-${item.boardEngine === "ai-html" ? "ai" : "component"}">${item.boardEngine === "ai-html" ? "AI生成" : "组件搭建"}</i>`
        : "";
      main.innerHTML = `<strong>${keywordHighlight.html(item.name, query)}${engineTag}</strong><em>${escapeHtml(item.meta)}</em>`;
      const check = document.createElement("span");
      check.className = "reference-tree-check";
      check.textContent = "✓";
      row.append(input, icon, main, check);
      section.appendChild(row);
    });
    referencePickerTree.appendChild(section);
  });
  referencePickerEmpty?.classList.toggle("hidden", visibleCount > 0);
  updateReferenceSelectedCount();
}

function openReferencePicker() {
  closeModal();
  pendingReferenceKeys = new Set(selectedReferences.map((item) => item.key));
  referenceModalMask?.classList.remove("hidden");
  referenceModal?.classList.remove("hidden");
  if (referencePickerSearch) referencePickerSearch.value = "";
  switchReferenceTab(currentReferenceTab, document.querySelector(`[data-reference-tab="${currentReferenceTab}"]`));
}

function closeReferencePicker() {
  referenceModalMask?.classList.add("hidden");
  referenceModal?.classList.add("hidden");
}

function switchReferenceTab(tab, button) {
  currentReferenceTab = tab === "report" ? "report" : "board";
  document.querySelectorAll("[data-reference-tab]").forEach((item) => {
    item.classList.toggle("active", item === button || item.dataset.referenceTab === currentReferenceTab);
  });
  if (referencePickerSearch) {
    referencePickerSearch.value = "";
    referencePickerSearch.placeholder = currentReferenceTab === "report" ? "搜索报告名称" : "搜索看板名称";
  }
  renderReferencePicker();
}

function filterReferencePicker(keyword) {
  renderReferencePicker(keyword);
}

function renderReferencePreview() {
  if (!referencePreviewList) return;
  referencePreviewList.replaceChildren();
  selectedReferences.forEach((item) => {
    const chip = document.createElement("div");
    chip.className = `reference-chip is-${item.kind}`;
    const typeClass = item.kind === "report" ? ` is-${getReferenceFileType(item)}` : "";
    const typeText = item.kind === "report" ? getReferenceFileTypeLabel(item) : item.label;
    chip.innerHTML = `<span class="reference-chip-type${typeClass}">${typeText}</span><strong>${escapeHtml(item.name)}</strong>`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.dataset.sqIcon = "close";
    remove.dataset.sqTip = "";
    remove.setAttribute("aria-label", `移除引用“${item.name}”`);
    remove.addEventListener("click", () => removeSelectedReference(item.key));
    chip.appendChild(remove);
    referencePreviewList.appendChild(chip);
  });
  referencePreviewList.classList.toggle("hidden", selectedReferences.length === 0);
  if (referencePickerTriggerText) {
    referencePickerTriggerText.textContent = selectedReferences.length ? `引用 ${selectedReferences.length}` : "引用";
  }
  syncComposerSendButton();
}

function confirmReferenceSelection() {
  selectedReferences = Array.from(pendingReferenceKeys).map(getReferenceItem).filter(Boolean);
  renderReferencePreview();
  closeReferencePicker();
  showToast(selectedReferences.length ? `已引用 ${selectedReferences.length} 项内容` : "已清空引用内容");
}

function removeSelectedReference(key) {
  selectedReferences = selectedReferences.filter((item) => item.key !== key);
  renderReferencePreview();
}

referenceModalMask?.addEventListener("click", closeReferencePicker);

function readQuestionEditorText(editor = questionInput, readVariable) {
  if (!editor) return "";
  const readNode = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return node.nodeValue || "";
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    if (node.matches("[data-skill-tag]")) return "";
    if (node.tagName === "BR") return "\n";
    if (readVariable && node.dataset.sqlParam) return readVariable(node);
    const content = Array.from(node.childNodes).map(readNode).join("");
    return /^(DIV|P)$/.test(node.tagName) ? `${content}\n` : content;
  };
  return Array.from(editor.childNodes)
    .map(readNode)
    .join("")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function createSkillTag(skill) {
  const tag = document.createElement("span");
  tag.className = "composer-skill-tag";
  tag.dataset.skillTag = skill.key;
  tag.contentEditable = "false";

  const name = document.createElement("span");
  name.textContent = skill.name;
  tag.appendChild(name);

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "composer-skill-remove";
  remove.dataset.sqIcon = "close";
  remove.dataset.sqTip = "";
  remove.setAttribute("aria-label", `取消技能“${skill.name}”`);
  remove.addEventListener("click", clearSelectedSkill);
  tag.appendChild(remove);
  return tag;
}

function appendPromptTemplate(container, template, withHints, variables = [], values = {}) {
  const text = String(template || "");
  if (!withHints) {
    if (text) container.appendChild(document.createTextNode(text));
    return;
  }

  const tokenPattern = /【([^【】\n]+)】/g;
  let cursor = 0;
  let match;
  while ((match = tokenPattern.exec(text))) {
    if (match.index > cursor) {
      container.appendChild(document.createTextNode(text.slice(cursor, match.index)));
    }
    const label = match[1].trim();
    const variable = variables.find((item) => item.label === label);
    const value = variable && Object.hasOwn(values, variable.key) ? values[variable.key].value : "";
    const hint = document.createElement("span");
    hint.className = "composer-prompt-hint";
    hint.dataset.promptHint = label;
    if (variable) hint.dataset.sqlParam = variable.key;
    hint.textContent = value || label;
    hint.classList.toggle("is-filled", !!value);
    container.appendChild(hint);
    cursor = tokenPattern.lastIndex;
  }
  if (cursor < text.length) {
    container.appendChild(document.createTextNode(text.slice(cursor)));
  }
}

function readSkillPrompt(editor, variables) {
  const hints = [...editor.querySelectorAll("[data-sql-param]")];
  const values = new Map();
  for (const hint of hints) {
    const value = hint.textContent.replace(/\u00a0/g, " ").trim();
    if (!value || value === hint.dataset.promptHint) continue;
    const key = hint.dataset.sqlParam;
    if (values.has(key) && values.get(key) !== value) throw new Error("请让同一变量「" + hint.dataset.promptHint + "」的填写值保持一致。");
    values.set(key, value);
  }
  const question = readQuestionEditorText(editor);
  const settings = window.SkillCatalogStore.parameterSettings(variables, ({ key }) => values.get(key), question);
  const promptDraft = readQuestionEditorText(editor, (node) => "【" + node.dataset.promptHint + "】");
  return { settings, promptDraft };
}

function selectEmptySkillVariable(event) {
  const hint = event.target.closest("[data-sql-param]");
  if (!hint || (hint.textContent && hint.textContent !== hint.dataset.promptHint)) return;
  const range = document.createRange();
  range.selectNodeContents(hint);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
}

function syncQuestionEditorEmptyState() {
  if (!questionInput) return;
  questionInput.dataset.empty = String(!readQuestionEditorText());
  syncComposerSendButton();
}

function setQuestionEditorContent(text, options = {}) {
  if (!questionInput) return;
  questionEditorSelection = null;
  questionEditorRevision += 1;
  // 清除将被重建的原生选区，避免 blur 把浏览器回退到开头的旧位置重新保存。
  const selection = window.getSelection();
  if (selection?.rangeCount) {
    const range = selection.getRangeAt(0);
    if (questionInput.contains(range.startContainer) || questionInput.contains(range.endContainer)) selection.removeAllRanges();
  }
  const withHints = options.withHints === true;
  questionInput.replaceChildren();
  if (selectedSkillKey !== "general" && !pendingFollowupContext) {
    const skill = SKILL_DEFINITIONS[selectedSkillKey];
    if (skill) questionInput.appendChild(createSkillTag(skill));
  }
  appendPromptTemplate(questionInput, text, withHints, SKILL_DEFINITIONS[selectedSkillKey]?.promptVariables);
  syncQuestionEditorEmptyState();
}

function ensureSelectedSkillTag() {
  if (!questionInput || pendingFollowupContext) return;
  const existingTag = questionInput.querySelector("[data-skill-tag]");
  if (selectedSkillKey === "general") {
    existingTag?.remove();
    return;
  }
  if (!existingTag) {
    const skill = SKILL_DEFINITIONS[selectedSkillKey];
    if (skill) questionInput.insertBefore(createSkillTag(skill), questionInput.firstChild);
  }
}

function normalizeEditedPromptHints(editor = questionInput) {
  if (!editor) return;
  editor.querySelectorAll("[data-prompt-hint]").forEach((hint) => {
    const current = hint.textContent || "";
    if (!current) {
      if (hint.dataset.sqlParam) hint.classList.remove("is-filled");
      else hint.remove();
      return;
    }
    hint.classList.toggle("is-filled", current !== hint.dataset.promptHint);
  });
}

function placeQuestionCaretAtEnd(editor = questionInput) {
  if (!editor) return;
  const range = document.createRange();
  range.selectNodeContents(editor);
  range.collapse(false);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
}

// 只保存编辑区内部的选区，右侧目录与搜索框的选区不能覆盖此记录。
function rememberQuestionSelection() {
  const selection = window.getSelection();
  if (!questionInput || !selection?.rangeCount) return;
  const range = selection.getRangeAt(0);
  if (questionInput.contains(range.startContainer) && questionInput.contains(range.endContainer)) {
    questionEditorSelection = range.cloneRange();
  }
}

function captureQuestionInsertTarget() {
  if (document.activeElement === questionInput) rememberQuestionSelection();
  suggestPop?.classList.add("hidden");
  return { range: questionEditorSelection?.cloneRange() || null, revision: questionEditorRevision };
}

function insertQuestionAtCaret(text, target = captureQuestionInsertTarget()) {
  if (!questionInput || !text) return;
  const saved = target?.revision === questionEditorRevision ? target.range : null;
  let range;
  if (saved && questionInput.contains(saved.startContainer) && questionInput.contains(saved.endContainer)) {
    range = saved.cloneRange();
  } else {
    range = document.createRange();
    range.selectNodeContents(questionInput);
    range.collapse(false);
  }

  // 技能标签位于正文之前，不作为可替换文字，也不允许在标签内部插入。
  const skillTag = questionInput.querySelector("[data-skill-tag]");
  if (skillTag) {
    const textStart = document.createRange();
    textStart.setStartAfter(skillTag);
    textStart.collapse(true);
    if (range.compareBoundaryPoints(Range.START_TO_START, textStart) < 0) range.setStartAfter(skillTag);
  }

  // 获取焦点和 input 都会刷新联想；此次插入期间仅同步编辑状态，避免弹层介入。
  insertingQuestionContext = true;
  try {
    questionInput.focus({ preventScroll: true });
    range.deleteContents();
    const name = document.createTextNode(String(text));
    range.insertNode(name);
    range.setStartAfter(name);
    range.collapse(true);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    questionInput.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: String(text) }));
    rememberQuestionSelection();
  } finally {
    insertingQuestionContext = false;
    suggestPop?.classList.add("hidden");
  }
}

function fillQuestion(text) {
  if (!questionInput) return;
  setQuestionEditorContent(text);
  handleQuestionInput();
  focusQuestionComposer();
  placeQuestionCaretAtEnd();
}

function showSuggest() {
  handleQuestionInput();
}

function positionSuggestPop() {
  if (!suggestPop) return;
  const inputCard = document.querySelector(".input-card");
  const inputShell = document.querySelector(".input-shell");
  if (!inputCard || !inputShell) return;
  const cardRect = inputCard.getBoundingClientRect();
  const shellRect = inputShell.getBoundingClientRect();
  const bottomOffset = Math.max(shellRect.bottom - cardRect.top + 10, 0);
  suggestPop.style.setProperty("--suggest-pop-bottom", `${bottomOffset}px`);
}

function handleQuestionInput() {
  if (!questionInput || !suggestPop) return;
  normalizeEditedPromptHints();
  ensureSelectedSkillTag();
  syncQuestionEditorEmptyState();
  if (insertingQuestionContext) {
    suggestPop.classList.add("hidden");
    return;
  }
  if (isAnswering) {
    suggestPop.classList.add("hidden");
    return;
  }
  if (selectedSkillKey !== "general" && !pendingFollowupContext) {
    suggestPop.classList.add("hidden");
    return;
  }
  const text = readQuestionEditorText();
  if (referencePrefillText !== null) {
    if (selectedReferences.length && text === referencePrefillText) {
      suggestPop.classList.add("hidden");
      return;
    }
    referencePrefillText = null;
  }
  const trimmed = text.trim();
  if (!trimmed) {
    suggestPop.classList.add("hidden");
    return;
  }
  const matches = getMatchedSuggestions(trimmed);
  if (!matches.length) {
    suggestPop.classList.add("hidden");
    return;
  }
  renderSuggestions(matches, trimmed);
  positionSuggestPop();
  suggestPop.classList.remove("hidden");
}

function scoreSuggestion(item, input) {
  if (!input) return 0;
  if (item === input) return 999;
  if (item.includes(input)) return 500 + input.length;
  let charScore = 0;
  for (const ch of input) {
    if (item.includes(ch)) charScore += 1;
  }
  return charScore;
}

function getMatchedSuggestions(input) {
  return suggestionPool
    .map((item) => ({ item, score: scoreSuggestion(item, input) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((entry) => entry.item);
}

function renderSuggestions(items, input) {
  if (!associateList) return;
  associateList.innerHTML = "";
  items.forEach((text) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.innerHTML = keywordHighlight.html(text, input);
    btn.addEventListener("click", () => runSuggestedQuestion(text));
    associateList.appendChild(btn);
  });
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function runSuggestedQuestion(text) {
  if (!questionInput) return;
  setQuestionEditorContent(text);
  suggestPop?.classList.add("hidden");
  runQuestion();
}

function handleThemeChange(theme) {
  if (theme !== ALL_THEMES && !Object.hasOwn(themeDescMap, theme)) return;
  selectedThemes.clear();
  (theme === ALL_THEMES ? themeOptionNames : [theme]).forEach((name) => selectedThemes.add(name));
  syncThemeSelection();
}

function getSelectedThemeList() {
  const themes = Array.from(selectedThemes).filter((theme) => themeDescMap[theme]);
  return themes.length ? themes : [DEFAULT_THEME];
}

function hasAllThemes(themes = getSelectedThemeList()) {
  return themeOptionNames.every((theme) => themes.includes(theme));
}

function getThemeSummary(themes) {
  if (hasAllThemes(themes)) return ALL_THEMES;
  if (themes.length <= 2) return themes.join("、");
  return `${themes.slice(0, 2).join("、")}等${themes.length}个`;
}

function renderThemeOptions() {
  if (!themeSelectOptions) return;
  const focusedTheme = themeSelectOptions.contains(document.activeElement) ? document.activeElement.dataset.themeOption : null;
  const selected = getSelectedThemeList();
  const allSelected = hasAllThemes(selected);
  themeSelectOptions.innerHTML = [ALL_THEMES, ...themeOptionNames].map((theme) => {
    const isAllOption = theme === ALL_THEMES;
    const isSelected = isAllOption ? allSelected : selected.includes(theme);
    const isMixed = isAllOption && selected.length > 0 && !allSelected;
    const checkedState = isMixed ? "mixed" : String(isSelected);
    const checkPath = isMixed ? "M6 12h12" : "M5 12l4 4L19 6";
    return `
      <button type="button" class="theme-select-option${isSelected ? " selected" : ""}" role="checkbox" aria-checked="${checkedState}" data-theme-option="${escapeHtml(theme)}" onclick="toggleThemeOption('${escapeHtml(theme)}', event)">
        <span class="theme-option-check"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${checkPath}"/></svg></span>
        <span>${escapeHtml(theme)}</span>
      </button>
    `;
  }).join("");
  if (focusedTheme) themeSelectOptions.querySelector(`[data-theme-option="${CSS.escape(focusedTheme)}"]`)?.focus();
}

function syncThemeSelection() {
  const themes = getSelectedThemeList();
  const summary = getThemeSummary(themes);
  if (themeSelectText) themeSelectText.textContent = summary;
  document.getElementById("composerThemeText").textContent = summary;
  renderThemeOptions();
  window.SmartQueryContext?.render(themes);
}

function toggleThemeDropdown(event) {
  event?.stopPropagation();
  if (!themeSelectDropdown || !themeSelectOptions) return;
  const isOpen = themeSelectDropdown.classList.toggle("open");
  themeSelectOptions.classList.toggle("hidden", !isOpen);
  themeSelectTrigger?.setAttribute("aria-expanded", String(isOpen));
}

function closeThemeDropdown() {
  themeSelectDropdown?.classList.remove("open");
  themeSelectOptions?.classList.add("hidden");
  themeSelectTrigger?.setAttribute("aria-expanded", "false");
}

function toggleThemeOption(theme, event) {
  event?.stopPropagation();
  if (theme === ALL_THEMES) {
    handleThemeChange(hasAllThemes() ? DEFAULT_THEME : ALL_THEMES);
    return;
  }
  if (!Object.hasOwn(themeDescMap, theme)) return;
  const selected = selectedThemes.has(theme);
  if (selected && selectedThemes.size <= 1) {
    showToast("至少保留一个分析主题");
    return;
  }
  if (selected) selectedThemes.delete(theme);
  else selectedThemes.add(theme);
  syncThemeSelection();
}

function toggleModelItem(item) {
  if (!item) return;
  item.classList.toggle("expanded");
}
window.toggleModelItem = toggleModelItem;
window.handleThemeChange = handleThemeChange;
window.toggleThemeDropdown = toggleThemeDropdown;
window.toggleThemeOption = toggleThemeOption;

syncThemeSelection();

function focusQuestionComposer() {
  questionInput?.focus();
}

function syncSkillInputMode() {
  const hasSkill = selectedSkillKey !== "general";
  questionInput?.classList.toggle("has-skill-prompt", hasSkill);
  questionInput?.setAttribute("aria-hidden", "false");
  ensureSelectedSkillTag();
  syncQuestionEditorEmptyState();
}

function syncSkillQuestionPlaceholder() {
  if (!questionInput || pendingFollowupContext) return;
  const skill = SKILL_DEFINITIONS[selectedSkillKey] || SKILL_DEFINITIONS.general;
  const placeholder = skill.placeholder || BASE_QUESTION_PLACEHOLDER;
  questionInput.dataset.placeholder = placeholder;
  questionInput.setAttribute("aria-placeholder", placeholder);
  syncQuestionEditorEmptyState();
}

function toggleSkillPicker(event) {
  event?.stopPropagation();
  if (!skillPicker || !skillSelectWrap) return;
  const willOpen = skillPicker.classList.contains("hidden");
  skillPicker.classList.toggle("hidden", !willOpen);
  skillSelectWrap.classList.toggle("is-open", willOpen);
  skillSelectTrigger?.setAttribute("aria-expanded", String(willOpen));
  suggestPop?.classList.add("hidden");
}

function closeSkillPicker() {
  skillPicker?.classList.add("hidden");
  skillSelectWrap?.classList.remove("is-open");
  skillSelectTrigger?.setAttribute("aria-expanded", "false");
}

function syncSkillPickerSelection() {
  const hasSkill = selectedSkillKey !== "general";
  const skill = SKILL_DEFINITIONS[selectedSkillKey] || SKILL_DEFINITIONS.general;
  if (skillSelectText) skillSelectText.textContent = skill.name;
  if (skillSelectTrigger) {
    skillSelectTrigger.classList.toggle("has-skill", hasSkill);
    skillSelectTrigger.title = `当前技能：${skill.name}，点击切换`;
  }
  document.querySelectorAll(".skill-option[data-skill]").forEach((option) => {
    const selected = option.dataset.skill === selectedSkillKey;
    option.classList.toggle("selected", selected);
    option.setAttribute("aria-selected", String(selected));
  });
}

function clearSelectedSkill(event) {
  event?.preventDefault();
  event?.stopPropagation();
  const currentText = readQuestionEditorText();
  selectedSkillKey = "general";
  activeSkillRun = null;
  setQuestionEditorContent(currentText);
  syncSkillPickerSelection();
  syncSkillInputMode();
  syncSkillQuestionPlaceholder();
  focusQuestionComposer();
  placeQuestionCaretAtEnd();
  showToast("已取消技能，当前文字已保留");
}

function selectSkill(skillKey, event, silent) {
  event?.stopPropagation();
  const currentText = readQuestionEditorText();
  const next = SKILL_DEFINITIONS[skillKey] ? skillKey : "general";
  selectedSkillKey = next;
  const skill = SKILL_DEFINITIONS[next];
  activeSkillRun = null;
  if (questionInput && !pendingFollowupContext) {
    setQuestionEditorContent(next === "general" ? currentText : skill.prompt || "", {
      withHints: next !== "general"
    });
    handleQuestionInput();
  }
  syncSkillInputMode();
  syncSkillPickerSelection();
  syncSkillQuestionPlaceholder();
  closeSkillPicker();
  if (!silent) {
    showToast(next === "general" ? "已切换为通用问数，当前文字已保留" : `已选择“${skill.name}”，提示内容可自由修改`);
    window.setTimeout(() => {
      focusQuestionComposer();
      placeQuestionCaretAtEnd();
    }, 0);
  }
}

function hydrateSkillsFromAdminStore() {
  const codeMap = {
    report_monthly: "monthly",
    report_quarterly: "quarterly",
    report_annual: "annual",
    analysis_campaign: "campaign"
  };
  const Store = window.SkillCatalogStore;
  const Picker = window.SkillPicker;
  const optionList = skillPicker?.querySelector(".skill-picker-list");
  if (!Store || !Picker || !optionList) return;

  const availableSkills = Store.load()
    .filter((item) => item.enabled !== false && Store.isReady(item))
    .sort((a, b) => Number(a.sort || 0) - Number(b.sort || 0));

  const pickerItems = availableSkills.map((item, index) => {
    const fixedKey = codeMap[item.code];
    const managedKey = fixedKey || `managed_${String(item.id || item.code || index).replace(/[^a-zA-Z0-9_]/g, "_")}`;
    if (fixedKey) {
      const definition = SKILL_DEFINITIONS[fixedKey];
      const fallbackPrompt = definition.prompt;
      if (definition && item.id) definition.id = item.id;
      if (definition && item.name) definition.name = item.name;
      if (definition && item.userPrompt) {
        definition.prompt = item.userPrompt === LEGACY_DEFAULT_SKILL_PROMPTS[item.code]
          ? fallbackPrompt
          : item.userPrompt;
      }
      if (definition) {
        definition.category = item.category;
        definition.desc = item.desc;
        definition.placeholder = `请继续描述本次${item.name || "技能"}要求`;
        definition.contentParts = item.parts || [];
        definition.promptVariables = item.promptVariables;
        definition.reportTemplate = item.reportTemplate || null;
      }
    } else {
      SKILL_DEFINITIONS[managedKey] = {
        key: managedKey,
        id: item.id || item.code || managedKey,
        name: item.name || "自定义经营分析",
        category: item.category,
        desc: item.desc,
        prompt: item.userPrompt || `请使用“${item.name || "当前技能"}”完成分析。你可以继续修改这段内容，补充时间、范围、重点和输出要求。`,
        placeholder: `可补充“${item.name || "该技能"}”的分析重点和输出要求`,
        contentParts: item.parts || [],
        promptVariables: item.promptVariables,
        reportTemplate: item.reportTemplate || null
      };
    }
    return { ...item, pickerKey: managedKey };
  });

  Picker.render({
    container: optionList,
    items: pickerItems,
    selectedKey: selectedSkillKey,
    general: Picker.generalSkill,
    ariaLabel: "业务端可用技能"
  });

  const count = skillPicker?.querySelector(".skill-picker-count");
  if (count) count.textContent = `${availableSkills.length} 个技能`;
}

function validateSelectedSkill() {
  if (selectedSkillKey === "general") return true;
  const selected = SKILL_DEFINITIONS[selectedSkillKey];
  const managed = window.SkillCatalogStore?.load().find((item) => item.id === selected?.id);
  if (!managed || !managed.enabled || !window.SkillCatalogStore.isReady(managed)) {
    showToast("当前技能已停用或有待确认内容，请重新选择技能。");
    hydrateSkillsFromAdminStore();
    return false;
  }
  selected.contentParts = managed.parts;
  selected.promptVariables = managed.promptVariables;
  selected.reportTemplate = managed.reportTemplate;
  selected.category = managed.category;
  selected.desc = managed.desc;
  if (readQuestionEditorText()) return true;
  questionInput?.focus();
  showToast("请先补充技能提示内容");
  return false;
}

function getActiveSkillRun() {
  const defaultPrompt = SKILL_DEFINITIONS.monthly.prompt;
  return activeSkillRun || { key: "monthly", skillId: "skill-monthly", prompt: defaultPrompt };
}

function getSkillAnswerTitle(run) {
  const skill = SKILL_DEFINITIONS[run.key] || SKILL_DEFINITIONS.monthly;
  return /报告$/.test(skill.name) ? skill.name : `${skill.name}报告`;
}

function getFinalSkillPrompt(run, inputText) {
  const skill = SKILL_DEFINITIONS[run.key];
  return String(inputText || run.prompt || skill?.prompt || "").trim();
}

function isSpecialAnalysisRun(run) {
  return run?.category === "专项分析";
}

function buildSpecialAnalysisFileProfile(run) {
  const prompt = String(run.prompt || "");
  const skill = SKILL_DEFINITIONS[run.key];
  const title = /报$/.test(skill?.name || "") ? skill.name : getSkillAnswerTitle(run);
  const monthMatch = prompt.match(/(20\d{2})\s*[年\-/]\s*(1[0-2]|0?[1-9])(?:\s*月|(?=[^\d]|$))/);
  const period = monthMatch
    ? `${monthMatch[1]}年${Number(monthMatch[2])}月`
    : extractTimeKeyword(prompt);
  const org = prompt.match(/(?:华东|华南|华北|华中|西南|西北|东北)(?:区域|地区|区)?|华润建材科技|全公司|全集团|总部/)?.[0] || "";
  const reportName = `${period}${org}${title}`.replace(/[\\/:*?"<>|\r\n]/g, "");
  const results = run.contentParts?.length ? executeSkillContent(run) : [];
  const scope = skillBindingSummary(results) || [period, org].filter(Boolean).join("、");
  return {
    type: "word",
    name: `${reportName}.docx`,
    meta: "Word 文档 · 专项分析",
    title: `${title}已生成`,
    generatingTitle: `正在生成${title}`,
    summary: `已${scope ? `根据${scope}的业务数据` : "根据本次分析要求"}生成${title}。${skill?.desc || "报告包含专项分析结论与改进建议。"}`,
    skillReport: true
  };
}

function skillExecutionSettings(run) {
  const prompt = String(run.prompt || "");
  const monthMatch = prompt.match(/(20\d{2})[年\-/](\d{1,2})/);
  const month = monthMatch ? `${monthMatch[1]}-${monthMatch[2].padStart(2, "0")}` : new Date().toISOString().slice(0, 7);
  const org = prompt.match(/(?:华东|华南|华北|西南|华中)(?:区域|地区|区)?/)?.[0] || "华润建材科技";
  const settings = run.settings;
  if (!settings) return { month, org, promptVariables: run.promptVariables };
  return {
    ...settings,
    month: Object.hasOwn(settings.sqlValues, "report_month") ? window.SkillCatalogStore.normalizeReportMonth(settings.month) : month,
    org: Object.hasOwn(settings.sqlValues, "org_name") ? settings.org : org
  };
}

function executeSkillContent(run) {
  const settings = skillExecutionSettings(run);
  return run.contentParts.map((part) => {
    try { return { part, result: window.SkillCatalogStore.runDemo(part, settings, run.contentParts) }; }
    catch (error) { return { part, result: { text: error.message, rows: [], ok: false } }; }
  });
}

function skillBindingSummary(results) {
  const bindings = new Map(results.flatMap(({ result }) => (result.bindings || []).map((binding) => [binding.key, binding])));
  return [...bindings.values()].map(({ label, value }) => label + " " + value).join("、");
}

function buildSkillReportProfile(run) {
  const title = getSkillAnswerTitle(run);
  if (run.contentParts?.length) {
    const results = executeSkillContent(run);
    const bindings = skillBindingSummary(results);
    const metrics = results.filter((r) => r.part.type === 'metric').slice(0, 4);
    const charts = results.filter((r) => r.part.type === 'chart').slice(0, 3);
    const analyses = results.filter((r) => r.part.type === 'analysis');
    return {
      title, section1: '一、报告内容摘要', section2: '二、内容生成进度', section2Intro: '按已确认的内容配置生成指标、图表与分析。',
      section3: '三、模板图表数据', section3Intro: '按模板绑定的分类和数值字段展示查询结果。', section4: '四、模板分析内容', planTitle: '后续分析',
      kpis: metrics.map(({ part, result }) => [part.name, result.text, '', '原模板指标', '已生成']),
      progress: Object.entries({ metric: '指标', chart: '图表', analysis: '分析模块' }).map(([type, name]) => { const group = results.filter((r) => r.part.type === type); return [name, `${group.length ? Math.round(group.filter((r) => r.result.ok).length / group.length * 100) : 100}%`, '100%']; }),
      contributions: charts.map(({ part, result }) => { const max = Math.max(...result.rows.map((row) => row.value), 1); return [part.name, result.rows.map((row) => [row.category, String(row.value), `${row.value / max * 100}%`])]; }),
      tasks: {
        summary: `已读取“${run.reportTemplate?.name || title}”及 ${run.contentParts.length} 项已确认内容配置。${bindings ? '本次查询参数为' + bindings + '。' : ''}Word 格式沿用原模板。`,
        overview: analyses[0]?.result.text || metrics.map((r) => `${r.part.name}：${r.result.text}`).join('；'),
        risks: [1, 2, 3].map((i) => analyses[i]?.result.text || '当前模板没有更多对应分析内容。'),
        plans: [4, 5, 6].map((i) => analyses[i]?.result.text || '当前模板没有更多对应分析内容。')
      },
      steps: [['读取技能模板', '读取原 Word 模板、内容位置及已确认配置。'], ['识别查询参数', bindings ? '绑定本次查询参数：' + bindings : '按已确认的 SQL 配置准备查询。'], ['执行指标与图表查询', '按每个内容项的 SQL 获取查询结果并生成图表。'], ['生成模块分析', '依据引用数据和各模块提示词生成分析文字。'], ['回填模板内容', '按绑定位置回填内容，保留原 Word 样式与版式。']]
    };
  }
  if (run.key === "campaign") {
    const activity = "本次营销活动";
    return {
      title,
      section1: "一、活动执行概览",
      section2: "二、活动目标完成情况",
      section2Intro: "对齐活动目标，跟踪触达、转化、成交、投入产出和新客贡献等核心指标。",
      section3: "三、渠道、人群与商品贡献",
      section3Intro: `${activity}在渠道、人群和商品三个维度的主要贡献结构。`,
      section4: "四、问题诊断与优化建议",
      planTitle: "优化建议",
      kpis: [
        ["活动触达", "128.6", "万人", "目标 120 万 · 完成 107.2%", "同比 +24.8%"],
        ["成交订单", "1.86", "万单", "目标 1.70 万 · 完成 109.4%", "同比 +31.5%"],
        ["支付转化率", "3.42", "%", "目标 3.20% · 高 0.22pp", "环比 +0.36pp"],
        ["活动 ROI", "5.6", "", "目标 5.0 · 完成 112.0%", "同比 +0.8"]
      ],
      progress: [["触达人数完成率", "107.2%", "100%"], ["成交订单完成率", "109.4%", "100%"], ["新客获取完成率", "96.8%", "96.8%"], ["活动 GMV 完成率", "111.6%", "100%"], ["活动 ROI 完成率", "112.0%", "100%"]],
      contributions: [
        ["渠道贡献 TOP3", [["线上自营", "46.2%"], ["私域商城", "31.5%"], ["线下门店", "22.3%"]]],
        ["高转化人群 TOP3", [["老客会员", "38.7%"], ["近30日新客", "27.4%"], ["沉睡唤醒", "18.9%"]]],
        ["商品贡献 TOP3", [["智能 Pro", "35.6%"], ["组合套装", "26.8%"], ["配件礼包", "17.5%"]]]
      ],
      tasks: {
        summary: `${activity}整体超额完成目标：活动触达 128.6 万人，成交订单 1.86 万单，支付转化率 3.42%，活动 ROI 达 5.6。成交规模和投入产出表现突出，但新客获取与部分渠道转化仍有提升空间。`,
        overview: `${activity}活动期累计实现活动 GMV 1,382 万元，较活动前同期提升 36.8%；线上自营与私域商城贡献 77.7%，老客会员仍是主要成交人群。活动节奏前稳后高，最后三天贡献 41.2% 成交额。`,
        risks: ["新客获取完成率为 96.8%，低于整体成交目标完成度，增长仍偏依赖老客会员。", "线下门店触达充分但支付转化率仅 2.18%，需要复盘导购承接和权益说明。", "配件礼包退货率较日常提升 0.6pp，应核查组合规则与商品详情表达。"],
        plans: ["沉淀高转化人群包与渠道投放组合，作为下一次大促的默认策略。", "针对新客补充首购权益和二次触达机制，提升首单转化及 30 日复购。", "按渠道复算边际 ROI，减少低效流量投入，将预算向私域和高转化商品倾斜。"]
      },
      steps: [["读取活动配置", `加载${activity}的目标、周期和活动范围。`], ["对齐活动口径", "统一触达、转化、成交、成本与 ROI 统计口径。"], ["拆解转化漏斗", "按渠道、人群和商品拆解活动转化路径。"], ["诊断目标差异", "识别未达目标指标和低效环节。"], ["生成复盘报告", "输出活动结论、贡献结构、问题和优化建议。"]]
    };
  }

  if (run.key === "annual") {
    const period = "本年度";
    return {
      title,
      section1: "一、年度经营概览", section2: "二、年度目标完成情况", section2Intro: "对齐年度经营目标，跟踪规模、效率、质量和客户价值核心指标。", section3: "三、区域、渠道与产品结构", section3Intro: `${period}主要经营结构和增长贡献。`, section4: "四、年度问题与下一年度规划", planTitle: "下一年度规划",
      kpis: [["年度销售额", "32,680", "万元", "目标 31,500 万 · 完成 103.7%", "同比 +21.6%"], ["年度订单量", "43.6", "万单", "目标 42.0 万 · 完成 103.8%", "同比 +17.2%"], ["年度客单价", "749", "元", "目标 740 元 · 完成 101.2%", "同比 +3.8%"], ["年度毛利率", "31.8", "%", "目标 31.0% · 高 0.8pp", "同比 +1.1pp"]],
      progress: [["销售额完成率", "103.7%", "100%"], ["订单量完成率", "103.8%", "100%"], ["客单价完成率", "101.2%", "100%"], ["毛利率完成率", "102.6%", "100%"], ["复购率完成率", "98.5%", "98.5%"]],
      contributions: [["区域贡献 TOP3", [["华东区", "36.4%"], ["华南区", "24.8%"], ["北区", "18.6%"]]], ["渠道贡献 TOP3", [["线上自营", "42.8%"], ["线下门店", "34.1%"], ["经销商", "23.1%"]]], ["产品贡献 TOP3", [["智能设备", "40.2%"], ["服务产品", "24.7%"], ["配件类", "19.8%"]]]],
      tasks: { summary: `${period}经营总体稳中向好：销售额 32,680 万元，年度目标完成率 103.7%，同比增长 21.6%；订单量、客单价和毛利率同步改善，增长质量保持稳定。`, overview: `${period}公司在华东区和线上自营渠道带动下实现规模增长，新产品与服务产品贡献持续提升。全年四个季度均保持正增长，但复购率目标完成度为 98.5%，客户持续经营仍是下一年度重点。`, risks: ["北区年度目标完成率为 91.2%，区域增长差距仍然明显。", "经销商库存周转天数升至 44 天，渠道库存压力需要持续化解。", "年度复购率略低于目标，新增客户的持续价值尚未充分释放。"], plans: ["下一年度聚焦区域均衡增长，建立北区和重点城市专项提升机制。", "优化渠道库存与返利政策，将经销商周转天数控制在 38 天以内。", "完善新客首年运营旅程，推动复购率提升 2 个百分点。"] },
      steps: [["汇总年度数据", `加载${period}完整经营数据和目标。`], ["校验年度口径", "统一全年指标、组织和数据版本。"], ["分析增长结构", "拆解季度、区域、渠道和产品贡献。"], ["识别年度问题", "定位目标差距、结构风险和持续性问题。"], ["生成年度总结", "形成年度成果、问题和下一年度规划。"]]
    };
  }

  if (run.key === "quarterly") {
    const period = "本季度";
    return {
      title,
      section1: "一、季度经营概览", section2: "二、季度目标完成情况", section2Intro: "按季度目标对齐，跟踪经营规模、效率和质量指标。", section3: "三、区域与渠道贡献", section3Intro: `${period}区域、渠道和产品三个维度的主要贡献。`, section4: "四、重点问题与下季度行动", planTitle: "下季度行动",
      kpis: [["季度销售额", "8,946", "万元", "目标 8,600 万 · 完成 104.0%", "同比 +28.4%"], ["季度订单量", "12.04", "万单", "目标 11.70 万 · 完成 102.9%", "同比 +22.7%"], ["季度客单价", "743", "元", "目标 735 元 · 完成 101.1%", "同比 +4.6%"], ["季度毛利率", "32.1", "%", "目标 31.2% · 高 0.9pp", "环比 +0.7pp"]],
      progress: [["销售额完成率", "104.0%", "100%"], ["订单量完成率", "102.9%", "100%"], ["客单价完成率", "101.1%", "100%"], ["毛利率完成率", "102.9%", "100%"], ["复购率完成率", "101.8%", "100%"]],
      contributions: [["区域贡献 TOP3", [["华东区", "35.8%"], ["华南区", "24.5%"], ["北区", "18.2%"]]], ["渠道贡献 TOP3", [["线上自营", "43.2%"], ["线下门店", "34.8%"], ["经销商", "22.0%"]]], ["产品贡献 TOP3", [["智能设备", "39.7%"], ["配件类", "27.1%"], ["服务类", "18.4%"]]]],
      tasks: { summary: `${period}整体经营表现优于目标：销售额 8,946 万元，季度目标完成率 104.0%，同比增长 28.4%；订单量和毛利率同步提升，经营质量保持向好。`, overview: `${period}销售增长主要由华东区、线上自营和智能设备产品带动。季度内 4 月增速最高，5—6 月延续增长但增幅趋稳；北区目标差距和经销商库存是下季度需要优先处理的问题。`, risks: ["北区季度目标完成率仅 86.4%，连续两个月低于整体水平。", "经销商库存周转放慢至 41 天，影响渠道补货积极性。", "部分头部客户采购集中度上升，需关注单一客户波动风险。"], plans: ["启动北区重点城市补强专项，明确月度目标与渠道责任人。", "优化经销商库存结构，推动慢动商品联合促销和调拨。", "对 TOP20 客户建立复购预警和季度经营回访机制。"] },
      steps: [["读取季度目标", `加载${period}经营目标和实际完成数据。`], ["统一指标口径", "对齐季度累计、同比和环比统计规则。"], ["拆解经营结构", "按区域、渠道、产品和客户分析贡献。"], ["定位目标差距", "识别未达目标和异常波动环节。"], ["生成季度复盘", "输出季度结论、问题和下季度行动。"]]
    };
  }

  const may = /2026\s*年\s*5\s*月/.test(run.prompt);
  const period = may ? "2026 年 5 月" : "本月";
  return {
    title: may ? "华东区 2026 年 5 月销售分析月报" : title,
    section1: "一、月度业绩概述", section2: "二、核心指标完成情况", section2Intro: "按月度目标对齐，跟踪 5 项核心指标的完成度，颜色越深完成度越高。", section3: "三、区域与渠道贡献", section3Intro: `${period}区域、渠道、产品三个维度 TOP 贡献排名。`, section4: "四、风险预警与下月计划", planTitle: "下月计划",
    kpis: may ? [
      ["销售额", "3,120", "万元", "目标 3,100 万 · 完成 100.6%", "同比 +38.1%"],
      ["订单量", "16,880", "单", "目标 16,500 单 · 完成 102.3%", "环比 +6.0%"],
      ["客单价", "1,848", "元", "目标 1,820 元 · 完成 101.5%", "环比 +1.8%"],
      ["毛利率", "32.6", "%", "目标 31.5% · 高 1.1 个百分点", "环比 +0.5 个百分点"]
    ] : [["销售额", "3,248", "万元", "目标 3,100 万 · 完成 104.8%", "同比 +31.2%"], ["订单量", "4.36", "万单", "目标 4.20 万单 · 完成 103.8%", "同比 +26.4%"], ["客单价", "745", "元", "目标 738 元 · 完成 100.9%", "同比 +3.9%"], ["毛利率", "32.6", "%", "目标 31.5% · 高 1.1pp", "环比 +0.5pp"]],
    progress: [["销售额完成率", may ? "100.6%" : "104.8%", "100%"], ["订单量完成率", may ? "102.3%" : "103.8%", "100%"], ["客单价完成率", may ? "101.5%" : "100.9%", "100%"], ["毛利率完成率", "103.5%", "100%"], ["复购率完成率", "106.4%", "100%"]],
    contributions: [["区域贡献 TOP3", [["上海", "32.8%"], ["苏州", "21.4%"], ["杭州", "15.7%"]]], ["渠道贡献 TOP3", [["线上自营", "42.1%"], ["线下门店", "35.9%"], ["经销商", "22.0%"]]], ["产品贡献 TOP3", [["智能设备", "39.1%"], ["配件类", "27.9%"], ["服务类", "17.2%"]]]],
    tasks: { summary: may ? "5 月华东区销售额为 3,120 万元，完成目标的 100.6%，同比增长 38.1%。订单量、客单价和毛利率均达到目标。" : `${period}经营表现稳健：销售额 3,248 万元，月度目标完成率 104.8%，同比增长 31.2%；订单量、客单价和毛利率均达到目标，整体延续高质量增长态势。`, overview: may ? "较 4 月增加 230 万元，环比增长 8.0%。本月共成交 16,880 单，客单价为 1,848 元。毛利率为 32.6%，比目标高 1.1 个百分点。" : `${period}销售额 3,248 万元，同比 +31.2%、环比 +4.5%；订单量 4.36 万单，同比 +26.4%；客单价 745 元，同比 +3.9%；毛利率 32.6%，较目标高 1.1 个百分点。华东重点城市和线上自营仍是主要增长来源。`, risks: ["二三线城市客单价增速放缓，需要关注价格敏感型客户的转化变化。", "经销商库存周转放慢至 39 天，应主动调整发货和促销节奏。", "智能配件品类退货率小幅上升，需复盘商品质量和详情表达。"], plans: ["延续重点城市增长节奏，补充二线城市新客获取活动。", "优化经销商库存结构，将库存周转控制在 36 天以内。", "升级会员分层运营，推动下月复购率再提升 1 个百分点。"] },
    steps: [["识别报告需求", `识别用户需要生成${period}经营分析报告。`], ["匹配数据口径", "对齐销售额、订单量、客单价等核心指标。"], ["提取月度数据", `按${period}抽取区域、渠道、产品和客户数据。`], ["生成报告章节", "生成业绩概述、指标完成、结构贡献、风险和计划。"], ["格式化与校对", "校对术语、数据单位与同环比口径，输出最终报告。"]]
  };
}

function applySkillReportProfile(profile) {
  if (!templateResult || !profile) return;
  if (templateReportTitle) templateReportTitle.textContent = profile.title;
  const setText = (selector, value) => {
    const el = templateResult.querySelector(selector);
    if (el) el.textContent = value;
  };
  setText('[data-template-block="1"] h5', profile.section1);
  setText('[data-template-block="2"] h5', profile.section2);
  setText('[data-template-block="2"] .template-block-intro', profile.section2Intro);
  setText('[data-template-block="3"] h5', profile.section3);
  setText('[data-template-block="3"] .template-block-intro', profile.section3Intro);
  setText('[data-template-block="4"] h5', profile.section4);
  setText('[data-template-block="4"] .template-plan-card.next strong', profile.planTitle);

  templateResult.querySelectorAll(".template-kpi-card").forEach((card, index) => {
    const item = profile.kpis[index];
    card.classList.toggle("hidden", !item);
    if (!item) return;
    const label = card.querySelector(".template-kpi-label");
    const value = card.querySelector(".template-kpi-value");
    const metas = card.querySelectorAll(".template-kpi-meta span");
    if (label) label.textContent = item[0];
    if (value) value.innerHTML = `${escapeHtml(item[1])}<span>${escapeHtml(item[2])}</span>`;
    if (metas[0]) metas[0].textContent = item[3];
    if (metas[1]) metas[1].textContent = item[4];
  });

  templateResult.querySelectorAll(".template-progress-list li").forEach((row, index) => {
    const item = profile.progress[index];
    row.classList.toggle("hidden", !item);
    if (!item) return;
    const name = row.querySelector(".template-progress-name");
    const fill = row.querySelector(".template-progress-fill");
    const value = row.querySelector(".template-progress-value");
    if (name) name.textContent = item[0];
    if (fill) fill.style.setProperty("--w", item[2]);
    if (value) value.textContent = item[1];
  });

  templateResult.querySelectorAll(".template-contribution-card").forEach((card, cardIndex) => {
    const group = profile.contributions[cardIndex];
    card.classList.toggle("hidden", !group);
    if (!group) return;
    const head = card.querySelector(".template-contribution-head");
    if (head) head.textContent = group[0];
    card.querySelectorAll("li").forEach((row, rowIndex) => {
      const item = group[1][rowIndex];
      row.classList.toggle("hidden", !item);
      if (!item) return;
      const name = row.querySelector(".template-contribution-name");
      const fill = row.querySelector(".template-contribution-bar > span");
      const value = row.querySelector(".template-contribution-value");
      if (name) name.textContent = item[0];
      if (fill) fill.style.setProperty("--w", item[2] || item[1]);
      if (value) value.textContent = item[1];
    });
  });
}

function renderThinkingTimeline(mode = "qa") {
  const timeline = thinkingBox?.querySelector(".timeline");
  if (!timeline) return;
  let steps;
  if (mode === "analysis") steps = analysisThinkingSteps;
  else if (mode === "attribution") steps = attributionThinkingSteps;
  else if (mode === "trend") steps = trendThinkingSteps;
  else if (mode === "comparison") steps = comparisonThinkingSteps;
  else if (mode === "template") steps = buildSkillReportProfile(getActiveSkillRun()).steps || templateThinkingSteps;
  else if (mode === "file") steps = fileThinkingSteps;
  else if (mode === "reference") steps = referenceThinkingSteps;
  else steps = qaThinkingSteps;
  timeline.innerHTML = steps.map(([title, desc]) => (
    `<div class="step"><div class="step-dot loading">·</div><div><strong>${title}</strong><span>${desc}</span></div></div>`
  )).join("");
}

const SMART_MODE_RULES = [
  {
    mode: "template",
    patterns: [
      "模板分析", "模板套用", "套用模板", "按模板", "模板月报", "模板生成",
      "月度报告", "月度月报", "月度分析报告", "月报模板", "月报生成", "销售月报", "月度总结"
    ]
  },
  {
    mode: "comparison",
    patterns: [
      "对比分析", "横向对比", "纵向对比", "同期对比", "同比对比", "环比对比",
      "同比变化", "差异分析", "差异对比", "对比一下", "对比下", "做对比", "做个对比",
      "比较一下", "比较下", "做个比较", "比较分析", "同比环比"
    ]
  },
  {
    mode: "attribution",
    patterns: [
      "归因分析", "归因", "异常归因", "原因分析", "根因分析", "根本原因",
      "异常诊断", "异常分析", "为什么会", "为什么", "是什么原因", "原因是什么",
      "什么原因导致", "影响因素", "造成的原因", "什么影响"
    ]
  },
  {
    mode: "trend",
    patterns: [
      "趋势分析", "走势分析", "趋势预测", "走势预测", "销售预测", "业绩预测",
      "预测未来", "预测一下", "预测下", "未来3个月", "未来三个月",
      "未来走势", "未来趋势", "后续走势", "后续趋势"
    ]
  },
  {
    mode: "analysis",
    patterns: [
      "数据解读", "深度解读", "详细解读", "解读一下", "解读下", "做个解读",
      "进行解读", "深度分析", "详细分析", "深入分析", "做个分析", "分析一下", "分析下",
      "数据洞察", "深入洞察"
    ]
  }
];

function detectModeFromText(text) {
  if (!text) return "qa";
  const lower = String(text).toLowerCase();
  if (/(word|pdf|excel|ppt|文件|文档)/i.test(lower) && /(生成|制作|输出|导出)/.test(lower)) return "file";
  for (const rule of SMART_MODE_RULES) {
    if (rule.patterns.some((p) => lower.includes(p.toLowerCase()))) return rule.mode;
  }
  return "qa";
}

// ==================== 智能标题生成 ====================
function extractTimeKeyword(text) {
  if (!text) return "";
  const patterns = [
    [/未来三个月|未来3个月/, "未来3个月"],
    [/未来一年|未来1年/, "未来1年"],
    [/未来半年/, "未来半年"],
    [/未来\s*(\d+)\s*个月/, (m) => `未来${m[1]}个月`],
    [/近\s*(\d+)\s*个月/, (m) => `近${m[1]}个月`],
    [/上半年/, "上半年"],
    [/下半年/, "下半年"],
    [/第一季度|一季度|Q1/i, "Q1"],
    [/第二季度|二季度|Q2/i, "Q2"],
    [/第三季度|三季度|Q3/i, "Q3"],
    [/第四季度|四季度|Q4/i, "Q4"],
    [/(20\d{2})\s*年/, (m) => `${m[1]}年`],
    [/(\d{1,2})\s*月/, (m) => `${m[1]}月`],
    [/本月|当月|这个月/, "本月"],
    [/上个月|上月/, "上月"],
    [/今年/, "今年"],
    [/去年/, "去年"]
  ];
  for (const [re, val] of patterns) {
    const m = text.match(re);
    if (m) return typeof val === "function" ? val(m) : val;
  }
  return "";
}

function extractRegionKeyword(text) {
  if (!text) return "";
  if (/华南|广东|广州|深圳|福建/.test(text)) return "华南区";
  if (/华北|北京|天津|河北/.test(text)) return "华北区";
  if (/华东|上海|江苏|浙江|苏州|杭州/.test(text)) return "华东区";
  if (/西南|四川|重庆|成都/.test(text)) return "西南区";
  if (/西北|陕西|甘肃|西安/.test(text)) return "西北区";
  if (/东北|辽宁|吉林|黑龙江/.test(text)) return "东北区";
  return "";
}

function extractSubjectKeyword(text) {
  if (!text) return "";
  if (/客户|复购|留存|新客|老客/.test(text)) return "客户";
  if (/订单|转化|成单/.test(text)) return "订单";
  if (/库存|周转|SKU|备货/i.test(text)) return "库存";
  if (/财务|利润|毛利|净利|成本/.test(text)) return "财务";
  if (/产品|品类|品牌/.test(text)) return "产品";
  if (/渠道|线上|线下|经销商/.test(text)) return "渠道";
  return "";
}

function getCurrentThemeSubject(themes) {
  const text = themes.join("、");
  if (text.includes("客户")) return "客户";
  if (text.includes("库存")) return "库存";
  if (text.includes("财务")) return "财务";
  if (text.includes("经营")) return "经营";
  return "销售";
}

function generateAnswerTitle(userInput, mode, themes = getSelectedThemeList()) {
  if (mode === "qa") {
    return /城市|拆分/.test(userInput || "")
      ? "华东区城市销售额拆分"
      : "华东区近6个月销售额趋势分析";
  }

  const region = extractRegionKeyword(userInput) || "华东区";
  const subject = extractSubjectKeyword(userInput) || getCurrentThemeSubject(themes);
  const time = extractTimeKeyword(userInput);

  switch (mode) {
    case "analysis":
      return `${region}${subject}数据深度解读`;
    case "attribution":
      return time
        ? `${region}${time}${subject}异常归因分析`
        : `${region}${subject}异常归因分析`;
    case "trend":
      return time
        ? `${region}${subject}${time}趋势预测分析`
        : `${region}${subject}趋势预测分析`;
    case "comparison":
      return time
        ? `${region}${time}${subject}对比分析`
        : `${region}${subject}对比分析`;
    case "template":
      return getSkillAnswerTitle(getActiveSkillRun());
    case "file":
      return "2026年5月销售分析月报";
    default:
      return `${region}${subject}分析`;
  }
}

function resolveReferencedReport(question, references) {
  const reports = references.filter((item) => item.kind === "report");
  return reports.find((item) => question.includes(item.name)) || (reports.length === 1 ? reports[0] : null);
}

function resolveReferencedBoard(question, references) {
  const boards = references.filter((item) => item.kind === "board");
  return boards.find((item) => question.includes(item.name)) || (boards.length === 1 ? boards[0] : null);
}

function activeDraft(states, key) {
  const draft = states.get(key);
  if (!draft) return null;
  const latest = AssetVersions.current(key);
  if (!latest || latest.version !== (draft.baseVersion || draft.sourceVersion) ||
      latest.revision !== (draft.baseRevision ?? draft.revision ?? "")) {
    states.delete(key);
    return null;
  }
  return draft;
}

function buildReferenceRun(question, references) {
  const refs = references.map((item) => ({ ...item }));
  const targetReport = resolveReferencedReport(question, refs);
  const wantsAppend = /(添加到|加入到|写入|插入到|追加到).*(报告|章节)|把.*(添加到|加入到|写入|插入到|追加到)/.test(question);
  const wantsModify = /(修改|改写|重写|重新整理|调整|更新|补充|删除|替换|改成|移动|隐藏|新增|增加|突出)/.test(question)
    || (targetReport?.fileType === "ppt" && /精简|简化|缩短|缩写|压缩|扩写/.test(question));
  const namedAsset = refs.find((item) => question.includes(item.name));
  const targetAsset = wantsAppend ? targetReport : (namedAsset || (refs.length === 1 ? refs[0] : null));
  let answerTitle = "引用内容分析";
  let result;

  if ((wantsAppend || wantsModify) && !targetAsset) {
    result = {
      badge: "需要明确目标",
      title: "请明确需要处理的看板或报告",
      summary: "当前对话没有唯一可识别的目标成果。请只引用一个看板或报告，或在问题中明确写出名称后再发送处理要求。",
      details: ["引用多个成果时，需要在对话中说明目标看板或报告。", "修改报告时如需写入指定章节，请同时说明章节名称。"]
    };
    answerTitle = "成果处理信息确认";
  } else if (wantsAppend) {
    answerTitle = `${targetReport.name}内容添加结果`;
    result = buildReportModificationResult(targetReport, question, true);
  } else if (wantsModify) {
    if (targetAsset.kind === "board") {
      if (targetAsset.boardEngine !== "ai-html") {
        result = {
          badge: "组件看板修改受限",
          title: "该看板需在编辑页调整",
          summary: `《${targetAsset.name}》由人工组件搭建，智能问数可继续分析和解读，但不能直接改写其组件结构与排版。`,
          details: ["可继续追问指标变化、异常原因和经营建议。", "如需增删组件、调整图表或拖拽布局，请前往“我的看板”点击“编辑看板”。", "两类看板采用不同渲染结构，修改过程不互相转换。"]
        };
        answerTitle = `${targetAsset.name}修改方式说明`;
      } else {
        const priorDraft = activeDraft(boardDraftStates, targetAsset.key);
        const boardDraft = createBoardDraft(targetAsset, question, priorDraft);
        boardDraft.boardEngine = "ai-html";
        boardDraft.viewType = "query-html";
        boardDraftStates.set(targetAsset.key, boardDraft);
        result = { boardDraft };
        answerTitle = `${targetAsset.name}看板草稿`;
      }
    } else {
      answerTitle = `${targetAsset.name}修改结果`;
      result = buildReportModificationResult(targetAsset, question, false);
    }
  } else {
    const boardRefs = refs.filter((item) => item.kind === "board");
    const reportRefs = refs.filter((item) => item.kind === "report");
    const primary = refs[0];
    answerTitle = primary ? `${primary.name}分析` : "引用内容分析";
    result = {
      badge: boardRefs.length && reportRefs.length ? "跨内容引用分析" : boardRefs.length ? "引用看板分析" : "引用报告分析",
      title: "引用内容分析完成",
      summary: boardRefs.length
        ? "引用看板整体经营趋势向好，但目标达成、区域差异和客户集中度仍是当前需要重点关注的问题。"
        : "引用报告显示经营规模和质量同步改善，同时仍需关注目标缺口、库存周转和重点客户风险。",
      details: boardRefs.length
        ? ["核心指标整体保持增长，当前目标完成率仍存在提升空间。", "华东区域贡献领先，低完成率区域需要继续拆解原因。", "建议结合客户贡献和库存变化进一步追问。",
          boardRefs.some(item => item.boardEngine === "component") ? "本次仅进行引用分析，未修改看板配置。" : "本次仅进行引用分析，没有修改看板内容，也不会产生新版本。"]
        : ["报告核心结论与数据口径保持一致，主要增长来源清晰。", "区域达成、库存周转和客户集中度是主要风险。", "本次仅进行引用分析，没有修改报告内容，也不会产生新版本。"]
    };
  }

  return {
    question,
    mode: "reference",
    answerTitle,
    reference: targetAsset || refs[0] || null,
    references: refs,
    result
  };
}

function buildReportModificationResult(reference, question, append, prior) {
  const draft = window.ReportReference.buildDraft(reference, question, prior || activeDraft(reportDraftStates, reference.key), append);
  if (!draft) return {
    badge: "引用修改报告",
    title: "未找到指定幻灯片",
    summary: "请核对页码，或按幻灯片标题描述需要修改的页面。",
    details: []
  };
  if (!prior) reportDraftStates.set(reference.key, draft);
  return {
    badge: append ? "对话添加报告" : "引用修改报告",
    title: `报告修改草稿 · 第 ${draft.round} 轮`,
    summary: `已调整《${reference.name}》的${draft.scope}。`,
    details: [draft.round > 1 ? "前几轮的调整已合并到这份草稿中。" : "可以继续提出修改要求。",
      `保存时默认更新 V${draft.baseVersion}。如需保留修改前的内容，可保存为新版本或另存为新报告。`],
    reportDraft: draft,
    feedback: { title: "报告修改结果待保存", desc: "当前内容尚未写入正式报告版本",
      meta: [["目标报告", reference.name], ["修改范围", draft.scope], ["基于版本", `V${draft.baseVersion}`], ["当前状态", "待保存"]] },
    pendingSave: { kind: "report", target: reference, scope: draft.scope, source: append ? "智能问数添加" : "智能问数修改", draft }
  };
}

function renderReportModificationPreview(scenario) {
  const preview = document.getElementById("reportDraftPreview");
  const link = document.getElementById("referenceReportLink");
  const draft = scenario.result?.reportDraft;
  preview?.classList.toggle("hidden", !draft);
  const target = getReferenceItem(scenario.result.savedKey || draft?.key || scenario.reference?.key) || (draft && getReferenceItem(draft.key));
  link?.classList.toggle("hidden", !target || Boolean(scenario.result.superseded));
  if (link && target) {
    link.dataset.referenceKey = target.key;
    link.querySelector("span").textContent = target.kind === "board" ? "查看看板" : "查看报告";
  }
  if (!draft || !preview) return;
  const esc = window.ReportReference.escapeHTML;
  const status = scenario.result.superseded ? "已合并到后续草稿" : scenario.result.pendingSave ? "未保存" : "已保存";
  preview.innerHTML = `<h4>${esc(draft.name)} · 修改内容</h4><p class="report-draft-meta">基于 V${draft.baseVersion} · 累计 ${draft.round} 轮调整 · ${status}</p>`;
  if (draft.fileType === "excel" && draft.workbook) {
    const sheet = draft.workbook.sheets[0];
    preview.innerHTML += `<div class="report-draft-table"><table class="data-table"><thead><tr>${sheet.columns.map((value) => `<th>${esc(value)}</th>`).join("")}</tr></thead><tbody>${sheet.rows.map((row) => `<tr>${row.map((value) => `<td>${esc(value)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  } else draft.changes.forEach((change) => { preview.innerHTML += `<h5>${esc(change.heading)}</h5>${change.html}`; });
}

function openReferencedReport(button) {
  const ref = getReferenceItem(button.dataset.referenceKey);
  if (!ref) return showToast("引用内容已不可用");
  const url = ref.kind === "board" ? "board.html?boardId=" : "report.html?report=";
  const tab = window.open(url + encodeURIComponent(ref.key.split(":")[1]), "_blank");
  if (tab) tab.opener = null;
  else showToast("无法打开引用内容，请允许本站打开新标签页后重试");
}

function runQuestion(edit = null, options = {}) {
  if (isAnswering || replayingHistory || hasPendingQueryConfirmation()) return;
  const inputText = edit ? edit.question : readQuestionEditorText();
  const context = edit?.turn.context || {
    themes: getSelectedThemeList(),
    references: selectedReferences.map((reference) => ({ ...reference })),
    followup: pendingFollowupContext,
    attachments: QueryAttachments.getPending()
  };
  const ctx = context.followup;
  const previousTurn = edit?.turn || ctx?.source || questionTurns.get(currentChatMessage);
  const inheritedScope = previousTurn?.salesScope && !previousTurn.confirmation && (ctx || /城市|拆分|按月|只看|表格|图表/.test(inputText))
    && !/华北|华南|西部|东北/.test(inputText) ? { ...previousTurn.salesScope } : null;
  if (inheritedScope) applySalesDemoGuide(inheritedScope, inputText);
  const previousIndicator = edit?.turn.indicator || questionTurns.get(currentChatMessage)?.indicator;
  // 自然语言维护在各类会话中直接识别，不受所选技能、引用或追问上下文限制。
  const indicatorRun = !options.scheduled && !/定时任务|任务配置|这个任务/.test(inputText)
    ? window.IndicatorChat?.resolve(inputText, previousIndicator, context.themes) : null;
  if (!indicatorRun && !options.scheduled && !ctx && !context.references.length && !context.attachments?.length) {
    const previous = getScheduledConversationPlan(edit);
    const plan = window.ScheduledTaskChat.resolve(inputText, activeConversationItem?.dataset.scheduledTask, previous);
    if (plan) {
      presentScheduledTaskChange(inputText, plan, edit);
      return;
    }
  }
  const previousHotline = context.themes.includes(HotlineQuery.theme)
    ? (edit?.turn || questionTurns.get(currentChatMessage))?.hotline : null;
  const hotline = options.hotline || (!indicatorRun && !options.scheduled && !context.attachments?.length
    && !context.references.length && selectedSkillKey === "general"
    && HotlineQuery.resolve(inputText, previousHotline, context.themes.length === 1 && context.themes[0] === HotlineQuery.theme));
  const previousSkill = edit?.turn.skillRun;
  if (!indicatorRun && !edit && !ctx && !context.references.length && !validateSelectedSkill()) return;
  const selectedSkill = !edit && selectedSkillKey !== "general" ? SKILL_DEFINITIONS[selectedSkillKey] : null;
  const skillConfig = previousSkill || selectedSkill;
  let promptBinding = null;
  if (!indicatorRun && !ctx && !context.references.length && skillConfig?.contentParts?.length) {
    try {
      if (!options.scheduled && skillConfig.promptVariables?.length && (!edit || edit.promptEditor)) {
        promptBinding = readSkillPrompt(edit?.promptEditor || questionInput, skillConfig.promptVariables);
      }
      const settings = skillExecutionSettings({ prompt: inputText, promptVariables: skillConfig.promptVariables, ...promptBinding });
      window.SkillCatalogStore.validateSkillSqlParams(skillConfig.contentParts, settings);
    } catch (error) {
      showToast(error.message);
      (edit?.promptEditor || questionInput)?.focus();
      return error.message;
    }
  }
  closeQuestionEditor();
  if (edit) {
    if (edit.message !== currentChatMessage) {
      saveActiveConversation();
      createConversationItem(inputText, "编辑重发");
      for (let message = edit.message; message;) {
        const next = message.nextElementSibling;
        message.remove();
        message = next;
      }
    } else {
      const title = activeConversationItem?.querySelector("strong");
      if (title?.textContent === edit.turn.question && !conversationHistory.children.length) {
        title.textContent = inputText;
        title.title = inputText;
        filterSideHistory();
      }
    }
    boardDraftStates.clear();
    reportDraftStates.clear();
    getArchivedQuestionTurns().forEach(rememberReferenceDrafts);
  } else {
    if (indicatorRun) window.IndicatorChat.invalidate(previousIndicator);
    archiveCurrentMessageIfNeeded();
  }
  activeReferenceRun = null;
  activeSkillRun = null;

  if (hotline) {
    if (!activeConversationItem) createConversationItem(inputText, HotlineQuery.theme);
    handleThemeChange(HotlineQuery.theme);
    conversationChanged = true;
    renderCompletedHistoryTurn(HotlineQuery.turn(inputText, hotline));
    if (!options.scheduled) window.AuditStore?.query(questionTurns.get(currentChatMessage), activeConversationItem);
    setQuestionEditorContent("");
    clearFollowupContext();
    QueryAttachments.clearPending();
    focusQuestionComposer();
    requestAnimationFrame(scrollToAnswerBottom);
    return;
  }

  if (!indicatorRun && previousHotline && context.themes.length === 1 && context.themes[0] === HotlineQuery.theme) {
    handleThemeChange(DEFAULT_THEME);
    context.themes = getSelectedThemeList();
  }

  if (indicatorRun) {
    if (edit) window.IndicatorChat.invalidate(previousIndicator);
    if (indicatorRun.confirmRequested) window.IndicatorChat.confirm(indicatorRun);
    if (!activeConversationItem) createConversationItem(inputText, "指标维护");
    const turn = {
      question: inputText, sentAt: new Date().toISOString(), mode: "indicator",
      answerTitle: "指标维护与管理", context, guides: [], indicator: indicatorRun
    };
    conversationChanged = true;
    renderCompletedHistoryTurn(turn);
    setQuestionEditorContent(""); clearFollowupContext(); QueryAttachments.clearPending();
    focusQuestionComposer(); scrollToAnswerBottom();
    return;
  }

  let submittedQuestion;
  let answerTitle;
  let mode = "qa";

  if (ctx) {
    const actionText = inputText || "继续追问";
    submittedQuestion = actionText;
    if (ctx.action === "analysis") mode = "analysis";
    else if (ctx.action === "attribution") mode = "attribution";
    else if (ctx.action === "trend") mode = "trend";
    else if (ctx.action === "comparison") mode = "comparison";
    else if (ctx.action === "template") mode = "template";
    else mode = "qa";
    answerTitle = generateAnswerTitle(actionText, mode, context.themes);
  } else if (context.references.length) {
    submittedQuestion = inputText || "请分析当前引用内容，并总结主要结论和需要关注的问题。";
    activeReferenceRun = buildReferenceRun(submittedQuestion, context.references);
    mode = "reference";
    answerTitle = activeReferenceRun.answerTitle;
    activeSkillRun = null;
  } else if (previousSkill || (!edit && selectedSkillKey !== "general")) {
    activeSkillRun = previousSkill ? { ...previousSkill, prompt: inputText, ...promptBinding } : {
      key: selectedSkillKey,
      skillId: selectedSkill?.id || selectedSkillKey,
      category: selectedSkill?.category,
      prompt: inputText,
      contentParts: selectedSkill?.contentParts || [],
      promptVariables: selectedSkill?.promptVariables || [],
      ...promptBinding,
      reportTemplate: selectedSkill?.reportTemplate || null
    };
    mode = "template";
    submittedQuestion = getFinalSkillPrompt(activeSkillRun, inputText);
    answerTitle = getSkillAnswerTitle(activeSkillRun);
  } else {
    submittedQuestion = inputText || "近 6 个月华东区销售额趋势如何？";
    mode = detectModeFromText(submittedQuestion);
    activeSkillRun = mode === "template"
      ? { key: "monthly", skillId: null, prompt: submittedQuestion }
      : null;
    answerTitle = generateAnswerTitle(submittedQuestion, mode, context.themes);
  }

  currentQuestionText = submittedQuestion;
  currentAnswerTitle = answerTitle;
  suggestPop.classList.add("hidden");
  welcomeBlock.classList.add("hidden");
  answerBlock.classList.remove("hidden");
  mainPanel.classList.remove("initial-state");
  if (!edit) {
    setQuestionEditorContent("");
    clearFollowupContext();
  }
  const confirmation = mode === "qa" && !ctx && !context.references.length && !context.attachments?.length
    ? matchRevenueThemeQuestion(submittedQuestion, context.themes) : null;
  if (confirmation) {
    if (!activeConversationItem) createConversationItem(submittedQuestion, ALL_THEMES);
    conversationChanged = true;
    renderCompletedHistoryTurn({ question: submittedQuestion, sentAt: new Date().toISOString(), mode, answerTitle, context, confirmation });
    if (!edit) QueryAttachments.clearPending();
    if (confirmation.status === "pending") focusQueryConfirmation();
    else focusQuestionComposer();
    requestAnimationFrame(scrollToQueryConfirmation);
    return;
  }
  startAnswerSimulation({
    mode,
    questionText: submittedQuestion,
    salesScope: mode === "qa" ? inheritedScope : null,
    answerTitle,
    context,
    thinkingDuration: options.thinkingDuration
  });
  if (!edit) QueryAttachments.clearPending();
}

function appendQuestionReference(reference) {
  if (!userQuestionBubble || !reference) return;
  const card = document.createElement("div");
  card.className = `history-question-reference is-${reference.kind || "report"}`;
  const icon = reference.kind === "board"
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h7v6H4z"></path><path d="M13 5h7v4h-7z"></path><path d="M4 13h7v6H4z"></path><path d="M13 11h7v8h-7z"></path></svg>'
    : `<span class="history-reference-file-icon is-${getReferenceFileType(reference)}"><b>${getReferenceFileTypeLabel(reference)}</b></span>`;
  card.innerHTML = `${icon}<div><span>${reference.label || "引用"}</span><strong>${escapeHtml(reference.name)}</strong><em>${escapeHtml(reference.meta || "已引用")}</em></div>`;
  userQuestionBubble.appendChild(card);
}

const renderMessageTime = QueryHistory.messageTime;

function renderQuestionTurn(turn) {
  questionTurns.set(currentChatMessage, turn);
  renderQueryConfirmation(turn.confirmation);
  const text = document.createElement("div");
  text.className = "question-text";
  text.textContent = turn.question;
  userQuestionBubble.replaceChildren(text);
  renderMessageTime(currentChatMessage.querySelector(".question-actions time"), turn.sentAt);
  turn.context.references.forEach(appendQuestionReference);
  QueryAttachments.renderMessage(currentChatMessage.querySelector(".question-stack"), turn.context.attachments);
  const guides = currentChatMessage.querySelector(".question-guides");
  guides.replaceChildren();
  guides.classList.toggle("hidden", !turn.guides.length);
  turn.guides.forEach(appendQuestionGuide);
}

function appendQuestionGuide(guide) {
  const guides = currentChatMessage.querySelector(".question-guides");
  const entry = document.createElement("div");
  const bubble = document.createElement("div");
  const time = document.createElement("time");
  entry.className = "question-guide-entry";
  bubble.className = "bubble user question-guide";
  bubble.textContent = guide.text;
  time.className = "message-time";
  renderMessageTime(time, guide.sentAt);
  entry.append(bubble, time);
  guides.classList.remove("hidden");
  guides.appendChild(entry);
}

function closeQuestionEditor(restoreFocus = false) {
  const form = answerBlock.querySelector(".question-edit");
  if (!form) return;
  const stack = form.parentElement;
  form.remove();
  stack.querySelector(".bubble").classList.remove("hidden");
  const actions = stack.querySelector(".question-actions");
  actions.classList.remove("hidden");
  if (restoreFocus) actions.querySelector('[data-question-action="edit"]').focus();
}

answerBlock.addEventListener("click", (event) => {
  const button = event.target.closest("[data-question-action]");
  if (!button) return;
  const message = button.closest(".chat-message");
  const turn = questionTurns.get(message);
  if (!turn) return;
  if (button.dataset.questionAction === "copy") {
    copyChatText(turn.question, "已复制问题");
    return;
  }
  if (button.dataset.questionAction === "cancel") {
    closeQuestionEditor(true);
    return;
  }
  if (isAnswering || replayingHistory) return;
  closeQuestionEditor();
  const stack = button.closest(".question-stack");
  const form = document.getElementById("questionEditTemplate").content.firstElementChild.cloneNode(true);
  form.querySelector(".question-edit-note").classList.toggle("hidden", message === currentChatMessage);
  let editor = form.querySelector("textarea");
  const run = turn.skillRun;
  if (run?.promptDraft && run.promptVariables?.length) {
    const promptEditor = document.createElement("div");
    promptEditor.className = "question-edit-prompt";
    promptEditor.contentEditable = "plaintext-only";
    promptEditor.setAttribute("role", "textbox");
    promptEditor.setAttribute("aria-label", "编辑问题");
    promptEditor.setAttribute("aria-multiline", "true");
    appendPromptTemplate(promptEditor, run.promptDraft, true, run.promptVariables, run.settings?.sqlValues);
    editor.replaceWith(promptEditor);
    editor = promptEditor;
    editor.addEventListener("input", () => normalizeEditedPromptHints(editor));
    editor.addEventListener("click", selectEmptySkillVariable);
  } else editor.value = turn.question;
  stack.querySelector(".bubble").classList.add("hidden");
  stack.querySelector(".question-actions").classList.add("hidden");
  stack.prepend(form);
  editor.focus();
  if (editor.matches("textarea")) editor.setSelectionRange(editor.value.length, editor.value.length);
  else placeQuestionCaretAtEnd(editor);
});

answerBlock.addEventListener("submit", (event) => {
  const form = event.target;
  if (!form.matches(".question-edit")) return;
  event.preventDefault();
  const message = form.closest(".chat-message");
  const turn = questionTurns.get(message);
  const promptEditor = form.querySelector(".question-edit-prompt");
  const editor = promptEditor || form.querySelector("textarea");
  const question = promptEditor ? readQuestionEditorText(promptEditor) : editor.value.trim();
  if (!question) {
    showToast("请输入问题");
    editor.focus();
    return;
  }
  if (turn) runQuestion({ message, turn, question, promptEditor });
});

answerBlock.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !event.isComposing && event.target.closest(".question-edit")) {
    event.preventDefault();
    closeQuestionEditor(true);
  }
});

function prepareCompletedHistoryTurn(scenario) {
  currentAnswerMode = scenario.mode;
  currentQuestionText = scenario.question;
  activeSkillRun = scenario.skillRun ?? (scenario.mode === "template"
    ? { key: "monthly", skillId: null, prompt: scenario.question }
    : null);
  const turn = {
    ...scenario,
    confirmation: scenario.confirmation && { ...scenario.confirmation },
    sentAt: scenario.sentAt || new Date().toISOString(),
    skillRun: activeSkillRun,
    context: scenario.context || {
      themes: ["销售分析"],
      references: scenario.references || (scenario.reference ? [scenario.reference] : []),
      attachments: scenario.attachment ? [scenario.attachment] : [],
      followup: null
    },
    guides: scenario.guides || []
  };
  turn.salesScope = turn.salesScope ? { ...turn.salesScope } : getSalesDemoScope(turn.question, turn.mode);
  if (turn.salesScope) turn.salesScope.anchor ||= turn.sentAt;
  if (turn.salesScope) turn.guides.forEach(guide => applySalesDemoGuide(turn.salesScope, guide.text));
  currentAnswerTitle = scenario.answerTitle || getSalesDemoTitle(turn.salesScope)
    || generateAnswerTitle(scenario.question, scenario.mode, turn.context.themes);
  resetAnswerSimulation();
  renderQuestionTurn(turn);
  turn.answerTitle = currentAnswerTitle;
  resultTitle.textContent = currentAnswerTitle;
  resultTitle.nextElementSibling.textContent = answerMetadata(turn);
  welcomeBlock?.classList.add("hidden");
  answerBlock?.classList.remove("hidden");
  mainPanel?.classList.remove("initial-state");
  thinkingBox?.classList.add("hidden");
  resultCard?.classList.remove("hidden");
  isAnswering = false;
  updateSendButton();
}

function renderCompletedQaHistory(scenario, options = {}) {
  if (scenario.attachmentSummary) {
    insightBox?.classList.remove("hidden");
    aiConclusion.textContent = scenario.attachmentSummary;
    aiConclusion.classList.remove("hidden");
    aiConclusion.classList.add("attachment-preview-summary");
    conclusionTags?.classList.add("hidden");
    tableResult?.classList.add("hidden");
    chartResult?.classList.add("hidden");
    resultViewToolbar?.classList.add("hidden");
    answerActionBar?.classList.add("hidden");
    return;
  }
  aiConclusion?.classList.remove("attachment-preview-summary");
  const profile = applyQaResultProfile(scenario.question, scenario.salesScope);
  insightBox?.classList.remove("hidden");
  if (aiConclusion) {
    aiConclusion.textContent = scenario.scheduledRecord?.summary || profile.text;
    aiConclusion.classList.toggle("hidden", profile.tableOnly);
  }
  conclusionTags?.classList.toggle("hidden", profile.tableOnly);
  tableResult?.classList.remove("hidden");
  answerActionBar?.classList.remove("hidden");
  if (profile.hideChart) {
    resultViewToolbar?.classList.add("hidden");
    chartResult?.classList.add("hidden");
    return;
  }
  currentResultView = "line";
  resultViewToolbar?.classList.add("hidden");
  chartResult?.classList.remove("hidden");
  if (!options.skipChartRender) setResultView("line", false);
}

function getCompletedReportConfig(mode) {
  const configs = {
    analysis: {
      section: analysisResult,
      title: analysisReportTitle,
      suffix: "数据分析报告",
      tasks: analysisReportTasks,
      embeddedChart: document.getElementById("reportEmbeddedChart"),
      footer: document.getElementById("reportFooter"),
      renderChart: ensureReportChart
    },
    attribution: {
      section: attributionResult,
      title: attributionReportTitle,
      suffix: "归因分析报告",
      tasks: attributionReportTasks,
      embeddedChart: document.getElementById("attributionEmbeddedChart"),
      footer: document.getElementById("attributionFooter"),
      renderChart: ensureAttributionChart
    },
    trend: {
      section: trendResult,
      title: trendReportTitle,
      suffix: "趋势分析报告",
      tasks: trendReportTasks,
      embeddedChart: document.getElementById("trendEmbeddedChart"),
      footer: document.getElementById("trendFooter"),
      renderChart: ensureTrendChart
    },
    comparison: {
      section: comparisonResult,
      title: comparisonReportTitle,
      suffix: "对比分析报告",
      tasks: comparisonReportTasks,
      embeddedChart: document.getElementById("comparisonEmbeddedChart"),
      footer: document.getElementById("comparisonFooter"),
      renderChart: ensureComparisonChart
    }
  };
  return configs[mode];
}

function renderCompletedReportHistory(scenario) {
  insightBox?.classList.add("hidden");
  answerActionBar?.classList.add("hidden");
  if (scenario.mode === "template") {
    const profile = buildSkillReportProfile(getActiveSkillRun());
    applySkillReportProfile(profile);
    getTemplateReportTasks(profile).forEach((task) => {
      const target = document.getElementById(task.id);
      if (target) target.textContent = task.text;
    });
    templateResult?.querySelectorAll(".analysis-report-block").forEach((block) => {
      block.classList.remove("report-block-pending");
      block.classList.add("report-block-revealed");
    });
    templateResult?.classList.remove("hidden");
    document.getElementById("templateFooter")?.classList.add("revealed");
    return;
  }

  const config = getCompletedReportConfig(scenario.mode);
  if (!config) return;
  if (config.title) config.title.textContent = `${currentAnswerTitle} · ${config.suffix}`;
  config.tasks.forEach((task) => {
    const target = document.getElementById(task.id);
    if (target) target.textContent = task.text;
  });
  config.section?.querySelectorAll(".analysis-report-block").forEach((block) => {
    block.classList.remove("report-block-pending");
    block.classList.add("report-block-revealed");
  });
  config.section?.classList.remove("hidden");
  config.embeddedChart?.classList.add("revealed");
  config.footer?.classList.add("revealed");
  requestAnimationFrame(() => config.renderChart?.());
}

const DEFAULT_GENERATED_FILE = {
  type: "word",
  name: "2026年5月销售分析月报.docx",
  meta: "Word 文档 · 2.8 MB",
  title: "Word 月报已生成",
  generatingTitle: "正在生成 Word 月报",
  summary: "已根据 5 月份销售数据生成 Word 销售分析月报，包含经营摘要、核心指标、结构分析、风险提示与下月建议。"
};
let activeGeneratedFile = { ...DEFAULT_GENERATED_FILE };

function getGeneratedFileProfile(question, artifact) {
  if (artifact) return { ...DEFAULT_GENERATED_FILE, ...artifact };
  const text = String(question || "").toLowerCase();
  if (/ppt/.test(text)) return { ...HISTORY_SCENARIOS.filePpt.artifact };
  if (/excel|xlsx|xls/.test(text)) {
    return {
      type: "excel",
      name: "2026年5月销售分析明细.xlsx",
      meta: "Excel 工作簿 · 3.6 MB",
      title: "Excel 明细已生成",
      generatingTitle: "正在生成 Excel 明细",
      summary: "已生成 5 月份销售分析 Excel 工作簿，包含销售明细、区域汇总、渠道结构、产品贡献和异常数据五个工作表。"
    };
  }
  if (/pdf/.test(text)) {
    return {
      type: "pdf",
      name: "2026年5月销售分析月报.pdf",
      meta: "PDF 文档 · 1.9 MB",
      title: "PDF 月报已生成",
      generatingTitle: "正在生成 PDF 月报",
      summary: "已生成适合直接分发和归档的 PDF 销售分析月报，页面包含经营摘要、趋势图表、风险提示与行动建议。"
    };
  }
  return { ...DEFAULT_GENERATED_FILE };
}

function applyGeneratedFileProfile(profile, completed) {
  activeGeneratedFile = { ...DEFAULT_GENERATED_FILE, ...(profile || {}) };
  if (fileResultAnswerTitle) {
    fileResultAnswerTitle.textContent = completed
      ? activeGeneratedFile.title
      : (activeGeneratedFile.generatingTitle || `正在生成 ${activeGeneratedFile.type.toUpperCase()} 文件`);
  }
  if (fileResultSummary) fileResultSummary.textContent = activeGeneratedFile.summary;
  if (generatedFileName) generatedFileName.textContent = activeGeneratedFile.name;
  if (generatedFileMeta) generatedFileMeta.textContent = activeGeneratedFile.meta;
  if (generatedFileIcon) {
    generatedFileIcon.classList.remove("is-word", "is-pdf", "is-excel", "is-ppt");
    generatedFileIcon.classList.add(`is-${activeGeneratedFile.type}`);
    generatedFileIcon.textContent = ({ word: "W", pdf: "PDF", excel: "X", ppt: "PPT" })[activeGeneratedFile.type] || "文";
  }
  const card = fileResult?.querySelector(".generated-file-card");
  if (card) {
    card.dataset.skillReport = JSON.stringify(activeGeneratedFile);
    const previewable = ["file", "filePdf", "filePpt", "fileExcel"].some(key =>
      HISTORY_SCENARIOS[key].artifact.name === activeGeneratedFile.name);
    card.querySelector("[data-generated-preview]").classList.toggle("hidden", !previewable);
  }
}

function renderCompletedFileHistory(scenario) {
  insightBox?.classList.add("hidden");
  answerActionBar?.classList.add("hidden");
  applyGeneratedFileProfile(getGeneratedFileProfile(scenario?.question, scenario?.artifact), true);
  fileResult?.classList.remove("hidden");
  if (generatedFileStatus) {
    generatedFileStatus.classList.remove("is-generating");
    generatedFileStatus.classList.add("is-complete");
    const statusText = generatedFileStatus.querySelector("span");
    if (statusText) statusText.textContent = "已生成";
  }
  generatedFileActions?.classList.remove("hidden");
}

function ensureBoardDraftChart(id, option) {
  if (typeof echarts === "undefined") return;
  const dom = document.getElementById(id);
  if (!dom) return;
  if (!dom.clientWidth || !dom.clientHeight) {
    requestAnimationFrame(() => ensureBoardDraftChart(id, option));
    return;
  }
  let chart = boardDraftCharts.get(id) || echarts.getInstanceByDom(dom);
  if (!chart) chart = echarts.init(dom, null, { renderer: "canvas" });
  boardDraftCharts.set(id, chart);
  chart.setOption(option, true);
  chart.resize();
}

function renderBoardDraftCharts(draft) {
  const theme = getSmartQueryChartTheme();
  const axis = { color: "#7e8aa3", fontSize: 11 };
  const splitLine = { lineStyle: { color: "#edf2f7", type: "dashed" } };
  const tooltip = { trigger: "axis", backgroundColor: "rgba(17,24,39,.92)", borderWidth: 0, textStyle: { color: "#fff", fontSize: 12 } };
  const forecastMonths = ["7月", "8月", "9月"];
  const actualLength = draft.trend.months.length;
  ensureBoardDraftChart("boardDraftTrendChart", {
    grid: { top: 34, left: 54, right: 24, bottom: 32 },
    tooltip,
    legend: { right: 10, top: 2, icon: "circle", itemWidth: 8, itemHeight: 8, textStyle: axis },
    xAxis: { type: "category", data: draft.trend.months.concat(forecastMonths), axisTick: { show: false }, axisLine: { lineStyle: { color: "#dbe5f7" } }, axisLabel: axis },
    yAxis: { type: "value", axisLine: { show: false }, axisTick: { show: false }, splitLine, axisLabel: axis },
    series: [
      { name: "销售额", type: "line", smooth: true, symbolSize: 7, data: draft.trend.values.concat([null, null, null]), lineStyle: { width: 3, color: theme.primary }, itemStyle: { color: theme.primary }, areaStyle: { color: "rgba(31,111,235,.10)" } },
      { name: "预测", type: "line", smooth: true, symbolSize: 6, data: Array(Math.max(0, actualLength - 1)).fill(null).concat([draft.trend.values[actualLength - 1]], draft.trend.forecast), lineStyle: { width: 2, type: "dashed", color: theme.primaryAccent }, itemStyle: { color: theme.primaryAccent } }
    ]
  });
  ensureBoardDraftChart("boardDraftRegionChart", {
    grid: { top: 18, left: 52, right: 18, bottom: 32 }, tooltip,
    xAxis: { type: "category", data: draft.region.names, axisTick: { show: false }, axisLine: { lineStyle: { color: "#dbe5f7" } }, axisLabel: axis },
    yAxis: { type: "value", axisLine: { show: false }, axisTick: { show: false }, splitLine, axisLabel: axis },
    series: [{ type: "bar", barWidth: 22, data: draft.region.values, itemStyle: { color: theme.primary, borderRadius: [6, 6, 0, 0] } }]
  });
  ensureBoardDraftChart("boardDraftChannelChart", {
    tooltip: { trigger: "item", formatter: "{b}<br/>{c}%" },
    legend: { bottom: 0, icon: "circle", itemWidth: 8, itemHeight: 8, textStyle: axis },
    color: [theme.primary, theme.primaryAccent, "#5b8ff9", "#a7c5ff"],
    series: [{ type: "pie", radius: ["42%", "68%"], center: ["50%", "44%"], label: { show: Boolean(draft.channelLabels), formatter: "{b}\n{d}%", fontSize: 11, color: "#475569" }, data: draft.channel }]
  });
  ensureBoardDraftChart("boardDraftGaugeChart", {
    series: [{ type: "gauge", startAngle: 210, endAngle: -30, radius: "88%", center: ["50%", "58%"], progress: { show: true, width: 14, itemStyle: { color: theme.primary } }, axisLine: { lineStyle: { width: 14, color: [[1, "#eef2f7"]] } }, pointer: { show: false }, axisTick: { show: false }, splitLine: { show: false }, axisLabel: { show: false }, title: { offsetCenter: [0, "36%"], color: "#94a3b8", fontSize: 11 }, detail: { offsetCenter: [0, "0%"], formatter: "{value}%", color: "#17375e", fontSize: 26, fontWeight: 700 }, data: [{ value: draft.gauge, name: "完成率" }] }]
  });
  ensureBoardDraftChart("boardDraftCustomerChart", {
    grid: { top: 10, left: 12, right: 45, bottom: 8, containLabel: true }, tooltip,
    xAxis: { type: "value", axisLine: { show: false }, axisTick: { show: false }, splitLine, axisLabel: { show: false } },
    yAxis: { type: "category", data: draft.customers.names.slice().reverse(), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { ...axis, fontSize: 10 } },
    series: [{ type: "bar", barWidth: 10, data: draft.customers.values.slice().reverse(), label: { show: true, position: "right", color: "#1f3f7a", fontSize: 10 }, itemStyle: { color: theme.primaryAccent, borderRadius: [3, 6, 6, 3] } }]
  });
  ensureBoardDraftChart("boardDraftProductChart", {
    grid: { top: 38, left: 54, right: 20, bottom: 32 }, tooltip,
    legend: { right: 10, top: 2, icon: "circle", itemWidth: 8, itemHeight: 8, textStyle: axis },
    xAxis: { type: "category", data: draft.productMix.months, axisTick: { show: false }, axisLine: { lineStyle: { color: "#dbe5f7" } }, axisLabel: axis },
    yAxis: { type: "value", axisLine: { show: false }, axisTick: { show: false }, splitLine, axisLabel: axis },
    color: [theme.primary, theme.primaryAccent, "#87aef7"],
    series: draft.productMix.series.map((series) => ({ name: series.name, type: "bar", stack: "total", barWidth: 24, data: series.values }))
  });
}

function renderBoardDraftResult(scenario) {
  const draft = scenario?.result?.boardDraft;
  if (!draft || !boardDraftResult) return false;
  activeBoardDraftRun = scenario;
  insightBox?.classList.add("hidden");
  answerActionBar?.classList.add("hidden");
  referenceConversationResult?.classList.add("hidden");
  referenceSaveActions?.classList.add("hidden");
  boardDraftResult.classList.remove("hidden");
  boardDraftTitle.textContent = draft.title;
  updateBoardDraftStatus(boardDraftResult, scenario);
  boardDraftChangeCount.textContent = `已累计调整 ${draft.changeLabels.length} 项`;
  const regionWidget = boardDraftResult.querySelector('[data-board-draft-widget="region"]');
  if (regionWidget) regionWidget.classList.toggle("wide", draft.layout === "region-after-trend");
  boardDraftKpiGrid.innerHTML = draft.kpis.map((item) => (
    `<div class="kpi-card${item.primary ? " primary" : ""}${item.emphasis ? " is-emphasis" : ""}">` +
      `<p>${item.label}</p><h2>${item.value}</h2><span class="${item.deltaCls || ""}">${item.delta}</span>` +
    "</div>"
  )).join("");
  requestAnimationFrame(() => renderBoardDraftCharts(draft));
  return true;
}

function renderCompletedReferenceHistory(scenario) {
  const result = scenario.result;
  if (!result || !referenceConversationResult) return;
  if (renderBoardDraftResult(scenario)) return;
  renderReportModificationPreview(scenario);
  applyReferenceResultIcon(scenario.reference);
  insightBox?.classList.add("hidden");
  answerActionBar?.classList.add("hidden");
  referenceConversationResult.classList.remove("hidden");
  referenceResultBadge.textContent = result.badge || "引用分析";
  referenceResultBadge.classList.toggle("is-executed", Boolean(result.feedback) && !result.pendingSave);
  referenceResultHeading.textContent = result.title || "引用内容分析完成";
  referenceResultSummary.textContent = result.summary || "";
  referenceResultDetails.replaceChildren();
  (result.details || []).forEach((detail) => {
    const item = document.createElement("li");
    item.textContent = detail;
    referenceResultDetails.appendChild(item);
  });
  const base = result.saveBase || result.pendingSave?.draft;
  const stale = base && !isCurrentDraft(base.key, base.version, base.revision);
  referenceExecutionFeedback.classList.toggle("hidden", !result.feedback || Boolean(result.superseded || stale));
  referenceExecutionFeedback.classList.toggle("is-pending", Boolean(result.pendingSave));
  referenceSaveActions?.classList.toggle("hidden", !base || Boolean(result.superseded));
  if (referenceSaveButton && base) {
    referenceSaveButton.disabled = Boolean(stale);
    referenceSaveButton.querySelector("span").textContent = stale ? "草稿已过期" : "保存报告";
    referenceSaveActions.querySelector(":scope > span").textContent = stale
      ? "报告已变化，请重新引用后调整。" : result.savedKey
        ? `可继续保存至原报告 V${base.version}，也可另存为新报告` : "确认后可选择保存方式";
  }
  referenceFeedbackMeta.replaceChildren();
  if (!result.feedback) return;
  referenceFeedbackTitle.textContent = result.feedback.title;
  referenceFeedbackDesc.textContent = result.feedback.desc;
  result.feedback.meta.forEach(([label, value]) => {
    const row = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = label;
    dd.textContent = value;
    row.append(dt, dd);
    referenceFeedbackMeta.appendChild(row);
  });
}

function isCurrentDraft(key, version, revision) {
  const current = AssetVersions.current(key);
  return current && current.version === version && current.revision === (revision || "");
}

function applySaveReceipt(result, receipt) {
  const { key, name, version, method } = receipt;
  if (result.saveBase && receipt.sourceVersion != null) {
    result.saveBase = { ...result.saveBase, version: receipt.sourceVersion, revision: receipt.sourceRevision };
  }
  const action = { current: "更新当前版本", version: "保存为新版本", new: "另存为新" + (result.reportDraft ? "报告" : "看板") }[method];
  result.savedKey = key;
  result.savedMessage = method === "new" ? `已另存为《${name}》V1` : `《${name}》已${action} V${version}`;
  if (result.reportDraft) {
    const draft = result.reportDraft;
    const change = method === "current" ? "V" + version + "（不变）"
      : method === "new" ? "副本 V1" : "V" + (version - 1) + " → V" + version;
    result.feedback = { title: "修改已保存", desc: result.savedMessage,
      meta: [["目标报告", name], ["修改范围", draft.scope], ["保存方式", action], ["版本变化", change]] };
    result.title = "报告修改已保存";
    result.summary = result.savedMessage + "。";
    result.details = [method === "new" ? "原报告及其版本记录保持不变。" : "本次调整已写入报告。"];
    result.pendingSave = null;
  }
}

function finishAssetSave(item, originalKey, options, result) {
  syncAssetReferences();
  const saved = getReferenceItem(item.key);
  const target = result.saveBase ? getReferenceItem(originalKey) : saved;
  selectedReferences = selectedReferences.map(ref => ref.key === originalKey ? target : ref);
  boardDraftStates.delete(originalKey);
  reportDraftStates.delete(originalKey);
  renderReferencePreview();
  conversationChanged = true;
  const receipt = result.historyKey ? AssetVersions.historyReceipt(result.historyKey, originalKey)
    : { key: item.key, name: item.name, version: saved.version, method: options.method };
  applySaveReceipt(result, receipt);
  if (result === activeReferenceRun?.result && resultTitle?.nextElementSibling) {
    resultTitle.nextElementSibling.textContent = saved.label + " · " + result.savedMessage;
  }
  showToast(result.savedMessage);
}

function saveReferenceChanges() {
  const run = activeReferenceRun;
  const result = run?.result;
  const draft = result?.reportDraft;
  const base = result?.saveBase || result?.pendingSave?.draft;
  if (!draft || !base || result.superseded) return;
  const scope = draft.scope;
  const source = result.pendingSave?.source || "智能问数修改";
  AssetSave.open(base, scope, options => {
    const content = ReportReference.content(draft);
    if (content.pdfData) content.pdfData = ReportReference.applySnapshot(content, { changes: draft.changes }).pdfData;
    const item = AssetVersions.save(base, content, { ...options, source, historyKey: result.historyKey, summary: scope + "已通过智能问数调整。" });
    finishAssetSave(item, draft.key, options, result);
    renderCompletedReferenceHistory(run);
  });
}

function hasPendingQueryConfirmation() {
  return questionTurns.get(currentChatMessage)?.confirmation?.status === "pending";
}

function resolveRevenueMetric(text) {
  const candidates = Object.entries(QUERY_CONFIRMATIONS.theme.metrics).filter(([, metric]) => (
    [metric.theme, metric.label, ...metric.aliases].some((name) => text.includes(name))
  ));
  return candidates.length === 1 ? candidates[0][0] : "";
}

function matchRevenueThemeQuestion(question, themes) {
  if (!hasAllThemes(themes)) return null;
  const match = question.trim().match(/^(?:近|最近|过去)\s*(?:6|六)\s*个月\s*的?\s*(.+?)\s*趋势(?:如何|怎么样)?[？?。]?$/);
  if (!match) return null;
  const subject = match[1].trim();
  if (!/收入|服务费/.test(subject)) return null;
  const metric = resolveRevenueMetric(subject);
  if (metric) return { kind: "theme", status: "confirmed", metric, automatic: true };
  return /^(?:平台)?收入(?:的)?$/.test(subject) ? { kind: "theme", status: "pending" } : null;
}

function getQueryConfirmationConfig(confirmation) {
  return QUERY_CONFIRMATIONS[confirmation.kind || "sales"];
}

function syncQueryConfirmationPanel(confirmation) {
  const pending = confirmation?.status === "pending";
  const collapsed = pending && Boolean(confirmation.collapsed);
  queryConfirmationForm.classList.toggle("hidden", !pending || collapsed);
  reopenQueryConfirmation.classList.toggle("hidden", !collapsed);
}

function renderQueryConfirmation(confirmation) {
  const pending = confirmation?.status === "pending";
  syncQueryConfirmationPanel(confirmation);
  queryConfirmationInputCard.inert = pending;
  queryConfirmationInputCard.classList.toggle("is-waiting-confirmation", pending);
  queryConfirmationNote.classList.toggle("hidden", !confirmation);
  queryConfirmationPrompt.classList.toggle("hidden", !pending);
  if (!confirmation) return;

  const message = queryConfirmationNote.querySelector("p");
  const badge = queryConfirmationNote.querySelector(".feedback-status");
  const config = getQueryConfirmationConfig(confirmation);
  badge.classList.toggle("pending", pending);
  badge.classList.toggle("done", confirmation.status === "confirmed");
  if (pending) {
    message.textContent = confirmation.error || config.prompt;
    queryConfirmationPrompt.querySelector("p").textContent = config.title;
    badge.textContent = "待确认";
    const options = [...Object.entries(config.metrics), ["cancelled", { label: "取消本次查询" }]];
    queryConfirmationOptions.innerHTML = `<legend id="queryConfirmationTitle">${escapeHtml(config.title)}</legend>${options.map(([key, option], index) => `
      <label class="query-confirmation-option">
        <span class="query-confirmation-number" aria-hidden="true">${index + 1}</span>
        <span>${escapeHtml(option.theme ? `${option.theme} · ${option.label}` : option.label)}${option.hint ? ` <small>${escapeHtml(option.hint)}</small>` : ""}</span>
        <input type="radio" name="queryMetric" value="${escapeHtml(key)}">
      </label>`).join("")}`;
    queryConfirmationForm.elements.queryMetric.value = confirmation.selection || "";
    queryConfirmationReply.value = confirmation.draft || "";
    if (confirmation.error) queryConfirmationReply.setAttribute("aria-invalid", "true");
    else queryConfirmationReply.removeAttribute("aria-invalid");
    queryConfirmationSend.disabled = !confirmation.selection && !queryConfirmationReply.value.trim();
    suggestPop.classList.add("hidden");
  } else if (confirmation.status === "confirmed") {
    const { theme, label } = config.metrics[confirmation.metric];
    message.textContent = theme ? `已按「${theme} · ${label}」查询近 6 个月的数据。` : `已按${label}口径继续查询。`;
    badge.textContent = theme ? `${confirmation.automatic ? "已匹配" : "已确认主题"} · ${theme}` : `已确认口径 · ${label}`;
  } else if (confirmation.status === "custom") {
    message.textContent = `已收到你的口径「${confirmation.reply}」。当前可查询的统计口径为实收金额和下单金额。`;
    badge.textContent = "已记录口径";
  } else {
    message.textContent = confirmation.status === "skipped"
      ? (confirmation.kind === "theme" ? "已跳过主题确认，本次查询已结束。" : "已跳过本次口径确认，未执行查询。") : "已取消本次查询。";
    badge.textContent = confirmation.status === "skipped" ? "已跳过" : "已取消";
  }
}

function renderConfirmedQueryResult(confirmation) {
  if (confirmation.status !== "confirmed") {
    resultCard.classList.add("hidden");
    return;
  }

  const { label, values, theme } = getQueryConfirmationConfig(confirmation).metrics[confirmation.metric];
  const region = theme ? "" : "华东区";
  const format = new Intl.NumberFormat("zh-CN");
  const growth = ((values.at(-1) / values[0] - 1) * 100).toFixed(1);
  resultCard.classList.add("is-confirmation-result");
  resultTitle.textContent = `${region}近 6 个月${label}趋势`;
  const { names, period } = QueryHistory.months(questionTurns.get(currentChatMessage).sentAt);
  resultTitle.nextElementSibling.textContent = [theme || "销售分析", region, period].filter(Boolean).join(" · ");
  const changeNote = values.every((value, index) => index === 0 || value > values[index - 1])
    ? "各月持续增长。" : names[3] + "小幅回落，" + names[4] + "恢复增长。";
  aiConclusion.textContent = region + label + "从 " + names[0] + "的 " + format.format(values[0]) + " 万元增至 "
    + names[5] + "的 " + format.format(values.at(-1)) + " 万元，增长 " + growth + "%。" + changeNote;
  tableResult.querySelector("table").innerHTML = `<thead><tr><th>月份</th><th class="num">${label}（万元）</th><th class="num">环比增长</th></tr></thead><tbody>${values.map((value, index) => {
    const previous = values[index - 1];
    const change = previous ? `${value >= previous ? "+" : ""}${((value / previous - 1) * 100).toFixed(1)}%` : "—";
    return `<tr><td>${names[index]}</td><td class="num">${format.format(value)}</td><td class="num">${change}</td></tr>`;
  }).join("")}</tbody>`;
  qaChartHeading.textContent = `${region}${label}月度趋势`;
  chartResult.classList.remove("hidden");
  setResultView("line", false);
}

function updateQueryConfirmationDraft(event) {
  if (!hasPendingQueryConfirmation()) return;
  const options = queryConfirmationForm.elements.queryMetric;
  if (event.target.name === "queryMetric") queryConfirmationReply.value = "";
  else if (queryConfirmationReply.value.trim()) options.value = "";
  const confirmation = questionTurns.get(currentChatMessage).confirmation;
  if (confirmation.error) {
    delete confirmation.error;
    queryConfirmationReply.removeAttribute("aria-invalid");
    queryConfirmationNote.querySelector("p").textContent = getQueryConfirmationConfig(confirmation).prompt;
  }
  confirmation.selection = options.value;
  confirmation.draft = queryConfirmationReply.value;
  queryConfirmationSend.disabled = !confirmation.selection && !confirmation.draft.trim();
  conversationChanged = true;
}

function finishQueryConfirmation(decision) {
  if (!hasPendingQueryConfirmation()) return;
  const turn = questionTurns.get(currentChatMessage);
  const { kind } = turn.confirmation;
  const { metrics } = getQueryConfirmationConfig(turn.confirmation);
  const reply = queryConfirmationReply.value.trim();
  const choice = decision || queryConfirmationForm.elements.queryMetric.value;
  let metric;
  if (!choice && !reply) return;
  if (Object.hasOwn(metrics, choice)) metric = choice;
  else if (!choice && kind === "theme") {
    metric = resolveRevenueMetric(reply);
    if (!metric) {
      turn.confirmation.error = "请在候选项中选一个主题和指标，或回复具体名称，例如「财务分析的总收入」。";
      queryConfirmationNote.querySelector("p").textContent = turn.confirmation.error;
      queryConfirmationReply.setAttribute("aria-invalid", "true");
      queryConfirmationReply.focus();
      return;
    }
  } else if (!choice) {
    const label = reply.replace(/^按|(?:统计|查询)?[。！]?$/g, "");
    metric = Object.keys(metrics).find((key) => [metrics[key].label, ...metrics[key].aliases].includes(label));
  }

  turn.confirmation = metric ? { kind, status: "confirmed", metric }
    : { kind, status: choice || "custom", reply };
  turn.answeredAt = new Date().toISOString();
  if (metric) window.AuditStore?.query(turn, activeConversationItem);
  const badge = activeConversationItem?.querySelector("[data-confirmation-status]");
  if (badge) {
    badge.classList.add("hidden");
    badge.textContent = "";
  }
  conversationChanged = true;
  saveActiveConversation();
  filterSideHistory();
  renderCompletedHistoryTurn(turn);
  questionInput.focus({ preventScroll: true });
  requestAnimationFrame(scrollToQueryConfirmation);
}

function scrollToQueryConfirmation() {
  if (questionTurns.get(currentChatMessage)?.confirmation?.status === "confirmed") {
    queryConfirmationNote.scrollIntoView({ block: "start", behavior: "smooth" });
  } else {
    scrollToAnswerBottom();
  }
}

queryConfirmationForm.addEventListener("input", updateQueryConfirmationDraft);
queryConfirmationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  finishQueryConfirmation();
});
document.getElementById("skipQueryConfirmation").addEventListener("click", () => finishQueryConfirmation("skipped"));
const closeQueryConfirmation = document.getElementById("closeQueryConfirmation");
function focusQueryConfirmation() {
  if (queryConfirmationForm.classList.contains("hidden")) {
    reopenQueryConfirmation.focus();
    return;
  }
  const selected = queryConfirmationForm.querySelector('input[type="radio"]:checked');
  const field = selected || (queryConfirmationReply.value ? queryConfirmationReply
    : queryConfirmationForm.querySelector('input[type="radio"]'));
  field.focus();
}

function setQueryConfirmationCollapsed(collapsed) {
  if (!hasPendingQueryConfirmation()) return;
  const confirmation = questionTurns.get(currentChatMessage).confirmation;
  confirmation.collapsed = collapsed;
  conversationChanged = true;
  syncQueryConfirmationPanel(confirmation);
  focusQueryConfirmation();
}

closeQueryConfirmation.addEventListener("click", () => setQueryConfirmationCollapsed(true));
queryConfirmationForm.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !event.isComposing) setQueryConfirmationCollapsed(true);
});
reopenQueryConfirmation.addEventListener("click", () => setQueryConfirmationCollapsed(false));
document.getElementById("historyList").addEventListener("keydown", (event) => {
  if (event.target.closest("input")) return;
  const item = event.target.closest(".history-item");
  if (!item || event.isComposing || (event.key !== "Enter" && event.key !== " ")) return;
  event.preventDefault();
  item.click();
  if (item.hasAttribute("data-query-confirmation-history") && hasPendingQueryConfirmation()) focusQueryConfirmation();
});

function renderCompletedHistoryTurn(scenario, options = {}) {
  prepareCompletedHistoryTurn(scenario);
  renderTurnContent(options);
  const turn = questionTurns.get(currentChatMessage);
  turn.answerTitle = resultTitle.textContent;
  completeMessage(turn);
}

function renderTurnContent(options) {
  const turn = questionTurns.get(currentChatMessage);
  if (turn.hotline) {
    insightBox.classList.add("hidden");
    HotlineQuery.render(document.getElementById("hotlineResult"), turn.hotline, resultTitle.nextElementSibling);
    return;
  }
  if (turn.scheduledChange) {
    insightBox.classList.add("hidden");
    resultTitle.textContent = turn.scheduledChange.draft?.name || "关联任务不可用";
    resultTitle.nextElementSibling.textContent = ["定时任务", "配置修改", ...turn.context.themes].join(" · ");
    window.ScheduledTaskChat.render(document.getElementById("scheduledTaskChatResult"), turn.scheduledChange);
    return;
  }
  if (turn.scheduledRecord && renderScheduledRecordHistory(turn)) return;
  if (turn.mode === "indicator") {
    insightBox?.classList.add("hidden");
    const indicator = turn.indicator;
    const action = { create: "新增指标", edit: "修改指标", delete: "删除指标", view: "查看指标" }[indicator.action] || "指标维护";
    resultTitle.textContent = indicator.draft?.name || turn.answerTitle;
    resultTitle.nextElementSibling.textContent = ["指标体系", action, ...turn.context.themes].join(" · ");
    window.IndicatorChat.render(document.getElementById("indicatorChatResult"), turn.indicator);
    return;
  }
  activeReferenceRun = turn.mode === "reference" ? turn : null;
  if (turn.confirmation) {
    renderConfirmedQueryResult(turn.confirmation);
    return;
  }
  if (turn.stopped) {
    renderThinkingTimeline(turn.mode);
    if (turn.salesScope) syncSalesThinkingSteps(turn.salesScope);
    showStoppedAnswer();
    return;
  }
  if (turn.mode === "qa") renderCompletedQaHistory(turn, options);
  else if (turn.mode === "file") renderCompletedFileHistory(turn);
  else if (turn.mode === "reference") {
    rememberReferenceDrafts(turn);
    renderCompletedReferenceHistory(turn);
  }
  else renderCompletedReportHistory(turn);
}

function loadHistoryScenario(key, item) {
  const isRevenueThemeExample = key === "revenueThemeConfirmation";
  if (item === activeConversationItem) {
    if (isRevenueThemeExample && !hasAllThemes()) handleThemeChange(ALL_THEMES);
    return;
  }
  const scenario = HISTORY_SCENARIOS[key];
  const snapshot = conversationSnapshots.get(item);
  if (!scenario && !snapshot) return;
  resetChat();
  setActiveConversationItem(item);
  const themes = snapshot?.at(-1)?.context?.themes || scenario?.context?.themes;
  if (snapshot?.at(-1)?.hotline || (!snapshot && scenario?.hotlineHistory)) handleThemeChange(HotlineQuery.theme);
  else if (isRevenueThemeExample || (themes && hasAllThemes(themes))) handleThemeChange(ALL_THEMES);
  else if (themes?.length === 1) handleThemeChange(themes[0]);
  else handleThemeChange(DEFAULT_THEME);

  let turns = snapshot;
  if (!turns) {
    if (scenario.scheduledHistory) turns = window.ScheduledTaskChat.history(scenario.scheduledHistory);
    else {
      const raw = scenario.hotlineHistory || scenario.turns
        || (scenario.revisionHistory && revisionHistory(key))
        || (scenario.indicatorHistory && window.IndicatorChat.history(scenario.indicatorHistory))
        || (scenario.followup ? [key === "free" ? HISTORY_SCENARIOS.normal : firstHalfSales, scenario] : [scenario]);
      turns = QueryHistory.timeline(item, raw);
    }
    conversationSnapshots.set(item, turns);
  }
  const last = turns.at(-1);
  if (!last) return;
  if (last.mode === "reference") {
    const target = getReferenceItem(last.result?.saveBase?.key || last.result?.savedKey || last.reference?.key);
    selectedReferences = target ? [target] : [];
    renderReferencePreview();
  }
  renderHistoryTurnSequence(turns);
}

function renderHistoryTurnSequence(turns, index = 0, token = historySequenceToken) {
  if (token !== historySequenceToken) return;
  const turn = turns[index];
  if (!turn) return;
  replayingHistory = true;
  renderCompletedHistoryTurn(turn);
  if (index >= turns.length - 1) {
    replayingHistory = false;
    updateSendButton();
    if (turn.guides?.length) requestAnimationFrame(() => { currentChatMessage.closest(".chat-scroll").scrollTop = 0; });
    else requestAnimationFrame(turn.confirmation ? scrollToQueryConfirmation : scrollToAnswerBottom);
    return;
  }
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (token !== historySequenceToken) return;
      archiveCurrentMessageIfNeeded();
      renderHistoryTurnSequence(turns, index + 1, token);
    });
  });
}

function setActiveConversationItem(item) {
  activeConversationItem = item;
  document.querySelectorAll("#historyList .history-item").forEach((historyItem) => {
    historyItem.classList.toggle("active", historyItem === item);
  });
}

function refreshHistoryList() {
  QueryHistory.regroup();
  filterSideHistory();
}

function updateConversationTime(turn) {
  if (!activeConversationItem || replayingHistory) return;
  QueryHistory.stamp(activeConversationItem, QueryHistory.latest(turn));
  refreshHistoryList();
}

function createConversationItem(question, type) {
  const historyList = document.getElementById("historyList");
  const item = document.createElement("div");
  item.className = "history-item";
  item.innerHTML = '<strong></strong><span><em></em><em class="history-clock"></em></span>';
  const title = item.querySelector("strong");
  title.textContent = question;
  title.title = question;
  item.querySelector("em").textContent = type;
  item.addEventListener("click", () => loadHistoryScenario(null, item));
  item.addEventListener("contextmenu", (event) => openSideMenu(event, "history"));
  const anchor = historyList.querySelector(".history-item.pinned") || historyList.querySelector(".group-title");
  if (anchor) anchor.insertAdjacentElement("afterend", item);
  else historyList.prepend(item);
  QueryHistory.stamp(item, new Date());
  setActiveConversationItem(item);
  refreshHistoryList();
}

function getArchivedQuestionTurns() {
  return Array.from(conversationHistory.children, (message) => questionTurns.get(message)).filter(Boolean);
}

function rememberReferenceDrafts(turn) {
  if (turn.stopped || !turn.reference) return;
  const { boardDraft, reportDraft, pendingSave } = turn.result || {};
  const key = turn.reference.key;
  if (turn.result?.savedKey) { boardDraftStates.delete(key); reportDraftStates.delete(key); return; }
  if (boardDraft) boardDraftStates.set(key, boardDraft);
  if (reportDraft) {
    reportDraftStates.set(key, pendingSave ? reportDraft : { ...reportDraft, changes: [], round: 0 });
  }
}

function saveActiveConversation() {
  if (!activeConversationItem || !conversationChanged) return;
  const turns = getArchivedQuestionTurns();
  const current = questionTurns.get(currentChatMessage);
  if (current) turns.push(current);
  conversationSnapshots.set(activeConversationItem, turns);
  persistScheduledConversation(turns);
  conversationChanged = false;
}

function resetChat() {
  if (getSelectedThemeList().length === 1 && selectedThemes.has(HotlineQuery.theme)) handleThemeChange(DEFAULT_THEME);
  historySequenceToken += 1;
  replayingHistory = false;
  referencePrefillText = null;
  if (isAnswering) stopAnswerSimulation(false);
  saveActiveConversation();
  QueryAttachments.close();
  QueryAttachments.clearPending(true);
  conversationChanged = false;
  setActiveConversationItem(null);
  closeQuestionEditor();
  questionTurns.delete(currentChatMessage);
  renderQueryConfirmation();
  cancelAnswerWork();
  welcomeBlock.classList.remove("hidden");
  answerBlock.classList.add("hidden");
  if (conversationHistory) conversationHistory.innerHTML = "";
  mainPanel.classList.add("initial-state");
  setQuestionEditorContent("");
  suggestPop.classList.add("hidden");
  clearFollowupContext();
  activeSkillRun = null;
  activeReferenceRun = null;
  activeBoardDraftRun = null;
  boardDraftStates.clear();
  reportDraftStates.clear();
  archivedBoardDraftRuns.clear();
  archivedQueryBoardData.clear();
  selectedReferences = [];
  renderReferencePreview();
  closeReferencePicker();
  selectSkill("general", null, true);
  resetAnswerSimulation();
  closeModal();
  closeDrawer();
}

function handleSendClick(fromKeyboard = false) {
  syncComposerSendButton();
  if (sendBtn.disabled) return;
  if (sendBtn.classList.contains("is-stopping")) {
    if (!fromKeyboard) stopAnswerSimulation();
    return;
  }
  if (isThinking) {
    sendQuestionGuide();
    return;
  }
  if (!isAnswering) runQuestion();
}

function cancelAnswerTimeouts() {
  answerTimeouts.forEach((timeout) => clearTimeout(timeout));
  answerTimeouts.clear();
}

function scheduleAnswerTask(callback, delay) {
  const timeout = setTimeout(() => {
    answerTimeouts.delete(timeout);
    if (isAnswering) callback();
  }, delay);
  answerTimeouts.add(timeout);
  return timeout;
}

function cancelAnswerWork() {
  cancelAnswerTimeouts();
  thinkingCompletion = null;
  clearInterval(conclusionTypingTimer);
  conclusionTypingTimer = null;
  clearInterval(reportTypingTimer);
  reportTypingTimer = null;
  stopThinkingElapsedTimer();
}

function showStoppedAnswer() {
  thinkingBox.classList.remove("hidden");
  thinkingBox.classList.add("collapsed");
  thinkingTitle.textContent = "已停止生成";
  resultCard.classList.add("hidden");
}

function stopAnswerSimulation(notify = true) {
  if (!isAnswering) return;
  const turn = questionTurns.get(currentChatMessage);
  if (turn) turn.stopped = true;
  cancelAnswerWork();
  isAnswering = false;
  isThinking = false;
  aiConclusion?.classList.remove("typing-cursor");
  showStoppedAnswer();
  if (turn) updateConversationTime(turn);
  if (turn?.scheduledExecution) completeScheduledTrialRecord(turn.scheduledExecution, "本次试运行已停止，未生成完整分析结果。", turn);
  else if (turn) window.AuditTrail?.log("智能问数","停止","停止生成 · " + turn.question,{status:"已取消"});
  updateSendButton();
  if (notify) showToast("已停止生成");
}

function finishAnswerSimulation() {
  if (!isAnswering) return;
  isAnswering = false;
  isThinking = false;
  cancelAnswerWork();
  const turn = questionTurns.get(currentChatMessage);
  completeMessage(turn);
  if (turn?.scheduledExecution) completeScheduledTrialRecord(turn.scheduledExecution, null, turn);
  else window.AuditStore?.query(turn, activeConversationItem);
  updateSendButton();
}

function syncComposerSendButton() {
  const hasText = Boolean(readQuestionEditorText());
  const isStopping = isAnswering && (!isThinking || !hasText);
  const hasContent = hasText || selectedReferences.length > 0 || QueryAttachments.getPending().length > 0 || Boolean(pendingFollowupContext);
  sendBtn.classList.toggle("is-stopping", isStopping);
  sendBtn.disabled = hasPendingQueryConfirmation() || replayingHistory || (!isStopping && !hasContent);
  const label = isStopping ? "停止生成" : "发送";
  sendBtn.setAttribute("aria-label", label);
}

function updateSendButton() {
  syncComposerSendButton();
  const inputTools = questionInput.closest(".input-main").querySelector(".input-tools");
  inputTools.inert = isAnswering;
  answerBlock.querySelectorAll('[data-question-action="edit"]').forEach((button) => {
    button.disabled = isAnswering || replayingHistory || hasPendingQueryConfirmation();
  });
}

function startAnswerSimulation(options = {}) {
  cancelAnswerWork();
  closeQuestionEditor();
  currentAnswerMode = options.mode || currentAnswerMode || "qa";
  currentQuestionText = options.questionText || currentQuestionText;
  currentAnswerTitle = options.answerTitle || currentAnswerTitle;
  const turn = {
    ...(currentAnswerMode === "reference" ? activeReferenceRun : null),
    question: currentQuestionText,
    sentAt: options.sentAt ?? new Date().toISOString(),
    mode: currentAnswerMode,
    answerTitle: currentAnswerTitle,
    skillRun: currentAnswerMode === "template" ? activeSkillRun : null,
    context: options.context || { themes: getSelectedThemeList(), references: [], attachments: [], followup: null },
    guides: options.guides ? [...options.guides] : [],
    salesScope: options.salesScope ? { ...options.salesScope } : getSalesDemoScope(currentQuestionText, currentAnswerMode),
    stopped: false
  };
  if (turn.salesScope) turn.salesScope.anchor ||= turn.sentAt;
  if (turn.mode === "reference") activeReferenceRun = turn;
  if (!activeConversationItem) createConversationItem(turn.question, "普通问数");
  conversationChanged = true;
  renderQuestionTurn(turn);
  updateConversationTime(turn);
  updateQuestionResultHeading(turn);
  resetAnswerSimulation();
  answerBlock.classList.remove("hidden");
  isAnswering = true;
  isThinking = true;
  updateSendButton();
  startThinkingElapsedTimer();
  scheduleQuestionThinking(turn, options.thinkingDuration ?? (turn.salesScope ? 6000 : 3000));
  focusQuestionComposer();
  scrollToAnswerBottom();
}

function updateQuestionResultHeading(turn) {
  turn.answerTitle = getSalesDemoTitle(turn.salesScope) || turn.answerTitle;
  currentAnswerTitle = turn.answerTitle;
  resultTitle.textContent = turn.answerTitle;
  resultTitle.nextElementSibling.textContent = answerMetadata(turn);
}

function answerMetadata(turn) {
  const theme = hasAllThemes(turn.context.themes) ? ALL_THEMES : turn.context.themes.join("、");
  if (turn.mode === "reference") {
    const ref = turn.reference || turn.context.references[0];
    const result = turn.result;
    const state = result?.savedKey ? "已保存" : result?.superseded ? "已合并到后续草稿"
      : result?.boardDraft || result?.pendingSave ? "编辑草稿" : "引用分析";
    return [ref?.label, ref?.name, state].filter(Boolean).join(" · ");
  }
  if (turn.attachmentSummary) return [theme, "附件分析", turn.context.attachments.length + " 份附件"].join(" · ");
  if (turn.salesScope) return [theme, "华东区", salesPeriod(turn.salesScope, turn.sentAt).period].join(" · ");
  const period = {
    analysis: "华东区 · 2026年上半年", attribution: "华东区 · 2026年4月",
    trend: "华东区 · 2026年第三季度预测", comparison: "华东区 · 2025年与2026年上半年",
    template: /2026\s*年\s*5\s*月/.test(turn.question) ? "华东区 · 2026年5月" : "模板分析",
    file: turn.artifact ? "文件生成 · " + turn.artifact.meta.split(" · ")[0] : "文件生成"
  };
  return [theme, period[turn.mode]].filter(Boolean).join(" · ");
}

function salesPeriod(scope, sentAt) {
  if (scope?.period === "june") return { period: scope.fixed ? "2026年6月" : new Date(sentAt).getFullYear() + "年6月" };
  return scope?.fixed ? { period: "2026年上半年", names: resultChartData.map(d => d.name) } : QueryHistory.months(scope?.anchor || sentAt);
}

function sendQuestionGuide() {
  const turn = questionTurns.get(currentChatMessage);
  const text = readQuestionEditorText();
  if (!isThinking || !turn || !text) return;
  const guide = { text, sentAt: new Date().toISOString() };
  turn.guides.push(guide);
  appendQuestionGuide(guide);
  updateConversationTime(turn);
  if (turn.salesScope && applySalesDemoGuide(turn.salesScope, text)) {
    const changedSteps = syncSalesThinkingSteps(turn.salesScope);
    if (changedSteps.length) {
      changedSteps.forEach((dot, index) => {
        if (dot.classList.contains("loading")) return;
        dot.classList.add("loading");
        dot.textContent = "·";
        scheduleAnswerTask(() => completeThinkingStep(dot), 500 + 350 * index);
      });
      updateQuestionResultHeading(turn);
      const nextCompletion = Math.max(thinkingCompletion.at, Date.now() + 3000);
      if (nextCompletion > thinkingCompletion.at) scheduleThinkingCompletion(turn, nextCompletion);
    }
  }
  setQuestionEditorContent("");
  focusQuestionComposer();
  scrollToAnswerBottom();
}

function syncSalesThinkingSteps(scope) {
  const steps = thinkingBox.querySelectorAll(".step");
  const period = salesPeriod(scope, scope.anchor).period;
  const dimension = scope.byCity ? "按城市拆分" : "按月份汇总";
  const showTrendChart = !scope.byCity && scope.period !== "june" && !scope.tableOnly;
  const output = scope.tableOnly ? "仅表格" : showTrendChart ? "结论、趋势图和明细表" : "结论和明细表";
  const updates = [
    [0, "识别业务意图", `${period} · 华东区销售额`],
    [2, "匹配指标与维度", `销售额 · ${dimension}`],
    [steps.length - 1, showTrendChart ? "生成图表结果" : "整理明细数据", `${period} · ${dimension} · ${output}`]
  ];
  const changed = [];
  updates.forEach(([index, title, description]) => {
    const heading = steps[index].querySelector("strong");
    const detail = steps[index].querySelector("span");
    if (heading.textContent === title && detail.textContent === description) return;
    if (heading.textContent !== title) heading.textContent = title;
    if (detail.textContent !== description) detail.textContent = description;
    changed.push(steps[index].querySelector(".step-dot"));
  });
  return changed;
}

function completeThinkingStep(dot) {
  dot.classList.remove("loading");
  dot.textContent = "✓";
}

function scheduleQuestionThinking(turn, duration) {
  renderThinkingTimeline(turn.mode);
  if (turn.salesScope) syncSalesThinkingSteps(turn.salesScope);
  thinkingTitle.textContent = "思考中";
  const dots = thinkingBox.querySelectorAll(".step-dot");
  dots.forEach((dot, index) => {
    scheduleAnswerTask(() => completeThinkingStep(dot), duration * (index + 1) / (dots.length + 1));
  });
  scheduleThinkingCompletion(turn, Date.now() + duration);
}

function scheduleThinkingCompletion(turn, at) {
  if (thinkingCompletion) {
    clearTimeout(thinkingCompletion.timeout);
    answerTimeouts.delete(thinkingCompletion.timeout);
  }
  const timeout = scheduleAnswerTask(() => {
    thinkingCompletion = null;
    isThinking = false;
    updateSendButton();
    stopThinkingElapsedTimer();
    thinkingTitle.textContent = "思考过程";
    thinkingBox.classList.add("collapsed");
    resultCard.classList.remove("hidden");
    if (currentAnswerMode === "analysis") {
      startAnalysisReportSimulation();
      return;
    }
    if (currentAnswerMode === "attribution") {
      startAttributionReportSimulation();
      return;
    }
    if (currentAnswerMode === "trend") {
      startTrendReportSimulation();
      return;
    }
    if (currentAnswerMode === "comparison") {
      startComparisonReportSimulation();
      return;
    }
    if (currentAnswerMode === "template") {
      startTemplateReportSimulation();
      return;
    }
    if (currentAnswerMode === "file") {
      startFileResultSimulation();
      return;
    }
    if (currentAnswerMode === "reference") {
      renderCompletedReferenceHistory(turn);
      finishAnswerSimulation();
      return;
    }
    startTypewriterConclusion(turn);
  }, Math.max(0, at - Date.now()));
  thinkingCompletion = { timeout, at };
}

function resetAnswerSimulation() {
  if (!thinkingBox || !resultCard) return;
  const hotline = document.getElementById("hotlineResult");
  hotline.replaceChildren();
  hotline.classList.add("hidden");
  document.getElementById("indicatorChatResult")?.classList.add("hidden");
  document.getElementById("scheduledTaskChatResult")?.classList.add("hidden");
  document.getElementById("scheduledExecutionResult")?.classList.add("hidden");
  stopThinkingElapsedTimer();
  thinkingElapsedSeconds = 0;
  updateThinkingElapsed();
  thinkingTitle.textContent = "思考过程";
  thinkingBox.classList.remove("hidden");
  thinkingBox.classList.remove("collapsed");
  resultCard.classList.add("hidden");
  if (resultCard.classList.contains("is-confirmation-result")) {
    tableResult.querySelector("table").innerHTML = defaultQaTableHTML;
  }
  resultCard.classList.remove("is-confirmation-result");
  qaChartHeading.textContent = defaultQaChartHeading;
  aiConclusion.textContent = "";
  aiConclusion.classList.remove("typing-cursor", "hidden", "attachment-preview-summary", "scheduled-record-message", "is-failed");
  insightBox?.classList.remove("hidden");
  conclusionTags.classList.add("hidden");
  resultViewToolbar.classList.add("hidden");
  chartResult.classList.add("hidden");
  tableResult.classList.add("hidden");
  analysisResult?.classList.add("hidden");
  attributionResult?.classList.add("hidden");
  trendResult?.classList.add("hidden");
  comparisonResult?.classList.add("hidden");
  templateResult?.classList.add("hidden");
  boardDraftResult?.classList.add("hidden");
  fileResult?.classList.add("hidden");
  referenceConversationResult?.classList.add("hidden");
  document.getElementById("reportDraftPreview")?.classList.add("hidden");
  document.getElementById("referenceReportLink")?.classList.add("hidden");
  referenceExecutionFeedback?.classList.add("hidden");
  referenceSaveActions?.classList.add("hidden");
  applyGeneratedFileProfile(DEFAULT_GENERATED_FILE, false);
  generatedFileActions?.classList.add("hidden");
  if (generatedFileStatus) {
    generatedFileStatus.classList.add("is-generating");
    generatedFileStatus.classList.remove("is-complete");
    const statusText = generatedFileStatus.querySelector("span");
    if (statusText) statusText.textContent = "生成中";
  }
  feedbackDetailPanel?.classList.add("hidden");
  if (feedbackDetailPanel) feedbackDetailPanel.innerHTML = "";
  answerActionBar?.classList.add("hidden");
  hideInlineAnalysisExportMenu();
  resetAnalysisReportTyping();
  answerEnd.replaceChildren(ratingControls);
  answerEnd.classList.add("hidden");
  renderMessageTime(answerTime);
  document.querySelectorAll(".current-chat-message .dashboard-asset-btn").forEach((button) => {
    button.classList.remove("is-added");
    button.disabled = false;
    const label = button.querySelector(".asset-action-label");
    if (label) label.textContent = "添加仪表盘";
  });
  document.querySelectorAll("#resultViewToolbar [data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === "line");
  });
  currentResultView = "line";
  thinkingBox.querySelectorAll(".step-dot").forEach((dot) => {
    dot.classList.add("loading");
    dot.textContent = "·";
  });
  [
    "reportCoreConclusion",
    "reportMetric1",
    "reportMetric2",
    "reportMetric3",
    "reportExternal1",
    "reportExternal2",
    "reportExternal3",
    "reportAdvice1",
    "reportAdvice2",
    "reportAdvice3"
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });
  document.querySelectorAll(".current-chat-message .analysis-report-block").forEach((block) => {
    block.classList.add("report-block-pending");
    block.classList.remove("report-block-revealed");
  });
  const reportEmbeddedChart = document.getElementById("reportEmbeddedChart");
  if (reportEmbeddedChart) reportEmbeddedChart.classList.remove("revealed");
  const reportFooter = document.getElementById("reportFooter");
  if (reportFooter) reportFooter.classList.remove("revealed");
  [
    "attributionCoreConclusion",
    "attributionDriver1",
    "attributionDriver2",
    "attributionDriver3",
    "attributionDriver4",
    "attributionSustain1",
    "attributionSustain2",
    "attributionSustain3",
    "attributionAction1",
    "attributionAction2",
    "attributionAction3"
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });
  const attributionEmbeddedChart = document.getElementById("attributionEmbeddedChart");
  if (attributionEmbeddedChart) attributionEmbeddedChart.classList.remove("revealed");
  const attributionFooter = document.getElementById("attributionFooter");
  if (attributionFooter) attributionFooter.classList.remove("revealed");
  [
    "trendOverview",
    "trendModelIntro",
    "trendRiskUp1",
    "trendRiskUp2",
    "trendRiskUp3",
    "trendRiskDown1",
    "trendRiskDown2",
    "trendRiskDown3",
    "trendActionPace",
    "trendActionStock",
    "trendActionMonitor"
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });
  const trendEmbeddedChart = document.getElementById("trendEmbeddedChart");
  if (trendEmbeddedChart) trendEmbeddedChart.classList.remove("revealed");
  const trendFooter = document.getElementById("trendFooter");
  if (trendFooter) trendFooter.classList.remove("revealed");
  [
    "comparisonOverview",
    "comparisonDriverM1",
    "comparisonDriverM2",
    "comparisonDriverC1",
    "comparisonDriverC2",
    "comparisonDriverS1",
    "comparisonDriverS2",
    "comparisonAction1",
    "comparisonAction2",
    "comparisonAction3",
    "templateSummary",
    "templateOverview",
    "templateRisk1",
    "templateRisk2",
    "templateRisk3",
    "templatePlan1",
    "templatePlan2",
    "templatePlan3"
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });
  const comparisonEmbeddedChart = document.getElementById("comparisonEmbeddedChart");
  if (comparisonEmbeddedChart) comparisonEmbeddedChart.classList.remove("revealed");
  const comparisonFooter = document.getElementById("comparisonFooter");
  if (comparisonFooter) comparisonFooter.classList.remove("revealed");
  const templateFooter = document.getElementById("templateFooter");
  if (templateFooter) templateFooter.classList.remove("revealed");
}

function updateThinkingElapsed() {
  if (!thinkingElapsed) return;
  thinkingElapsed.textContent = `(用时${thinkingElapsedSeconds}s)`;
}

function startThinkingElapsedTimer() {
  stopThinkingElapsedTimer();
  thinkingElapsedSeconds = 0;
  updateThinkingElapsed();
  thinkingElapsedTimer = setInterval(() => {
    thinkingElapsedSeconds += 1;
    updateThinkingElapsed();
  }, 1000);
}

function stopThinkingElapsedTimer() {
  if (!thinkingElapsedTimer) return;
  clearInterval(thinkingElapsedTimer);
  thinkingElapsedTimer = null;
}

function getSalesDemoScope(question, mode) {
  if (mode !== "qa" || !/华东/.test(question) || !/销售额/.test(question)) return null;
  if (!/上半年|近\s*[6六]\s*个月|(?:^|[^\d])6\s*月|六月/.test(question)) return null;
  const scope = { period: "six-months", byCity: false, tableOnly: false };
  applySalesDemoGuide(scope, question);
  return scope;
}

function applySalesDemoGuide(scope, text) {
  const period = text.match(/上半年|近\s*[6六]\s*个月|(?:今年\s*)?(?<!\d)6\s*月|(?:今年\s*)?六月/g)?.at(-1);
  const dimension = text.match(/按(?:各)?城市|各城市|城市拆分|城市销售额|按月(?:份)?|不按城市|城市不用拆分|只看总(?:额|量)|仅看总(?:额|量)/g)?.at(-1);
  const display = text.match(/(?:只|仅)(?:展示|显示|看|保留|要)?(?:数据)?表格|不(?:用|要|展示|显示)图表|(?:也|加上|恢复|同时)(?:展示|显示)?图表/g)?.at(-1);
  if (period) {
    scope.period = period.includes("月") && !period.startsWith("近") ? "june" : "six-months";
    if (period === "上半年") scope.fixed = true;
    if (period.startsWith("近")) scope.fixed = false;
  }
  if (dimension) scope.byCity = /城市/.test(dimension) && !/不/.test(dimension);
  if (display) scope.tableOnly = /^(只|仅|不)/.test(display);
  return Boolean(period || dimension || display);
}

function getSalesDemoTitle(scope) {
  if (!scope) return "";
  const period = scope.period === "june" ? (scope.fixed ? "2026 年 6 月" : "今年 6 月") : scope.fixed ? "上半年" : "近 6 个月";
  if (scope.byCity) return `${period}华东区各城市销售额`;
  if (scope.period === "june") return `${period}华东区销售额`;
  return "华东区" + period + "销售额趋势分析";
}

function applyQaResultProfile(questionText = currentQuestionText, scope = null) {
  const qaTable = tableResult?.querySelector("table");
  const { names } = salesPeriod(scope, questionTurns.get(currentChatMessage).sentAt);
  const tableOnly = Boolean(scope?.tableOnly);
  if (scope && !scope.byCity && scope.period === "june") {
    qaTable.innerHTML = defaultQaTableHTML;
    Array.from(qaTable.tBodies[0].rows).slice(0, -1).forEach((row) => row.remove());
    conclusionTags.innerHTML = "<span>6月销售额 3,248 万元</span><span>环比增长 4.1%</span>";
    return { text: "6 月华东区销售额为 3,248 万元，环比增长 4.1%。", hideChart: true, tableOnly };
  }
  if (scope?.byCity && scope.period === "six-months") {
    const cityTotals = [["上海", 3450], ["杭州", 3120], ["南京", 2780], ["苏州", 2460], ["其他城市", 4498]];
    const total = resultChartData.reduce((sum, month) => sum + month.value, 0);
    qaTable.innerHTML = '<thead><tr><th>城市</th><th class="num">销售额（万元）</th><th class="num">占比</th></tr></thead>'
      + `<tbody>${cityTotals.map(([city, amount]) => `<tr><td>${city}</td><td class="num">${amount.toLocaleString("zh-CN")}</td><td class="num">${(amount / total * 100).toFixed(1)}%</td></tr>`).join("")}</tbody>`;
    conclusionTags.innerHTML = "<span>上海销售额领先</span><span>按城市汇总</span>";
    return { text: `华东区销售额合计 ${total.toLocaleString("zh-CN")} 万元，上海、杭州和南京销售额排名前三。`, hideChart: true, tableOnly };
  }
  const isCityBreakdown = scope ? scope.byCity : /城市|拆分/.test(questionText || "");
  const profile = {
    hideChart: isCityBreakdown || tableOnly,
    tableOnly,
    text: isCityBreakdown
      ? "按城市拆分后，上海、杭州、南京贡献了华东区近六成销售额。其中杭州环比增长 12.8%，增速最高；苏州销售规模稳定，可继续关注重点客户订单转化。"
      : ""
  };
  if (conclusionTags) {
    conclusionTags.innerHTML = isCityBreakdown
      ? "<span>上海贡献最高</span><span>杭州增速领先</span><span>核心城市贡献近六成</span>"
      : defaultQaTagsHTML;
  }
  if (qaTable) {
    qaTable.innerHTML = isCityBreakdown
      ? '<thead><tr><th>城市</th><th class="num">销售额（万元）</th><th class="num">占比</th><th class="num">环比增长</th><th class="num">订单量</th></tr></thead>'
        + '<tbody><tr><td>上海</td><td class="num">728</td><td class="num">22.4%</td><td class="num up">+8.6%</td><td class="num">3,860</td></tr>'
        + '<tr><td>杭州</td><td class="num">642</td><td class="num">19.8%</td><td class="num up">+12.8%</td><td class="num">3,420</td></tr>'
        + '<tr><td>南京</td><td class="num">558</td><td class="num">17.2%</td><td class="num up">+7.4%</td><td class="num">2,980</td></tr>'
        + '<tr><td>苏州</td><td class="num">486</td><td class="num">15.0%</td><td class="num up">+5.1%</td><td class="num">2,610</td></tr>'
        + '<tr><td>其他城市</td><td class="num">834</td><td class="num">25.6%</td><td class="num up">+3.8%</td><td class="num">4,390</td></tr></tbody>'
      : defaultQaTableHTML;
  }
  if (!isCityBreakdown && names) {
    Array.from(qaTable.tBodies[0].rows).forEach((row, i) => { row.cells[0].textContent = names[i]; });
    conclusionTags.innerHTML = "<span>持续增长</span><span>" + names[5] + "达到峰值</span><span>" + names[3] + "增速最快</span>";
    profile.text = "华东区销售额合计 16,308 万元，从 " + names[0] + "的 2,180 万元增至 " + names[5]
      + "的 3,248 万元，累计增长 49.0%。其中 " + names[3] + "环比增长 15.1%，为本期最高增幅。";
  }
  return profile;
}

function startTypewriterConclusion(turn) {
  if (turn.salesScope?.tableOnly) {
    renderCompletedQaHistory(turn);
    scrollToAnswerBottom();
    finishAnswerSimulation();
    return;
  }
  const { hideChart, text } = applyQaResultProfile(turn.question, turn.salesScope);
  let index = 0;
  aiConclusion.textContent = "";
  aiConclusion.classList.add("typing-cursor");

  conclusionTypingTimer = setInterval(() => {
    if (!isAnswering) {
      clearInterval(conclusionTypingTimer);
      conclusionTypingTimer = null;
      return;
    }
    aiConclusion.textContent += text[index] || "";
    index += 1;

    if (index >= text.length) {
      clearInterval(conclusionTypingTimer);
      conclusionTypingTimer = null;
      aiConclusion.classList.remove("typing-cursor");
      scrollToAnswerBottom();
      scheduleAnswerTask(() => {
        conclusionTags.classList.remove("hidden");
        scrollToAnswerBottom();
      }, 120);
      scheduleAnswerTask(() => {
        tableResult.classList.remove("hidden");
        scrollToAnswerBottom();
      }, 360);
      scheduleAnswerTask(() => {
        if (!hideChart) {
          resultViewToolbar.classList.add("hidden");
          chartResult.classList.remove("hidden");
          setResultView(currentResultView || "line", false);
        }
        scrollToAnswerBottom();
      }, 600);
      scheduleAnswerTask(() => {
        answerActionBar?.classList.remove("hidden");
        scrollToAnswerBottom();
        finishAnswerSimulation();
      }, 700);
    }
  }, 18);
}

function startFileResultSimulation(profile) {
  const fileProfile = profile || getGeneratedFileProfile(currentQuestionText);
  applyGeneratedFileProfile(fileProfile, false);
  insightBox?.classList.add("hidden");
  conclusionTags?.classList.add("hidden");
  tableResult?.classList.add("hidden");
  chartResult?.classList.add("hidden");
  resultViewToolbar?.classList.add("hidden");
  answerActionBar?.classList.add("hidden");
  analysisResult?.classList.add("hidden");
  attributionResult?.classList.add("hidden");
  trendResult?.classList.add("hidden");
  comparisonResult?.classList.add("hidden");
  templateResult?.classList.add("hidden");
  fileResult?.classList.remove("hidden");
  scrollToAnswerBottom();

  scheduleAnswerTask(() => {
    if (generatedFileStatus) {
      generatedFileStatus.classList.remove("is-generating");
      generatedFileStatus.classList.add("is-complete");
      const statusText = generatedFileStatus.querySelector("span");
      if (statusText) statusText.textContent = "已生成";
    }
    applyGeneratedFileProfile(fileProfile, true);
    generatedFileActions?.classList.remove("hidden");
    scrollToAnswerBottom();
    finishAnswerSimulation();
  }, 1200);
}

function getGeneratedFileForAction(button) {
  const profile = button?.closest(".generated-file-card")?.dataset.skillReport;
  return profile ? JSON.parse(profile) : activeGeneratedFile;
}

function previewGeneratedFile(button) {
  const file = getGeneratedFileForAction(button);
  const preview = { name: file.name, type: "file", meta: file.meta + " · 内容摘要", generated: true };
  if (file.type === "excel") {
    preview.note = "2026 年 5 月 · 华东区销售明细 · 区域汇总";
    preview.rows = [["城市", "销售额（万元）", "订单量（单）"], ["上海", "694", "3,780"],
      ["杭州", "588", "3,165"], ["南京", "532", "2,845"], ["苏州", "460", "2,537"],
      ["其他城市", "846", "4,553"], ["合计", "3,120", "16,880"]];
  } else if (file.type === "ppt") {
    preview.text = ["2026 年 6 月经营汇报", "一、华东区月度经营回顾",
      "二、核心指标\n销售额 3,248 万元，环比增长 4.1%。成交 17,260 单，客单价 1,882 元。",
      "三、区域表现\n上海、杭州、南京销售额合计 1,928 万元，占华东区的 59.4%。",
      "四、下月计划\n跟进重点客户续约进度，按城市复核订单转化和库存周转情况。"].join("\n\n");
  } else {
    const profile = buildSkillReportProfile({ key: "monthly", prompt: HISTORY_SCENARIOS.template.question });
    preview.text = [profile.title, "一、经营摘要", profile.tasks.summary, "二、核心指标", profile.tasks.overview,
      "三、销售结构", profile.contributions.map(([label, rows]) => label + "　" + rows.map(r => r.join(" ")).join("、")).join("\n"),
      "四、风险提示", ...profile.tasks.risks, "五、下月计划", ...profile.tasks.plans].join("\n\n");
  }
  QueryAttachments.preview(preview, button);
}

function downloadGeneratedFile(button) {
  showToast(`“${getGeneratedFileForAction(button).name}”下载已开始`);
}

function saveGeneratedFileToReport(button) {
  const profile = getGeneratedFileForAction(button);
  openSave("report");
  const reportNameInput = document.getElementById("reportNewName");
  if (reportNameInput) reportNameInput.value = profile.name.replace(/\.[^.]+$/, "");
}

function exportTableData(button) {
  const title = button?.closest?.(".result-table-toolbar")?.querySelector("span")?.textContent?.trim() || "表格";
  const table = button?.closest(".result-table-toolbar")?.parentElement.querySelector("table");
  window.AuditStore?.output(questionTurns.get(button?.closest(".chat-message") || currentChatMessage), title + ".xlsx", table?.querySelectorAll("tbody tr").length);
  showToast(`${title}导出已开始`);
}

function addCurrentResultToDashboard(assetType, button) {
  const isTable = assetType === "table";
  const tableToolbar = button?.closest?.(".result-table-toolbar");
  const chartHeader = button?.closest?.(".chart-top, .report-chart-head");
  const title = isTable
    ? tableToolbar?.querySelector(":scope > span")?.textContent?.trim()
    : chartHeader?.querySelector("h3, h6")?.textContent?.trim();
  openSave("dashboard", {
    assetType: isTable ? "table" : "chart",
    assetTitle: title,
    triggerButton: button
  });
}

// 保存被点击的单个图表/表格，仪表盘与组件看板使用同一份资产。
function captureDashboardAsset(name, directoryId) {
  const isTable = currentDashboardAssetType === "table";
  const selector = isTable ? "table" : ".chart-canvas, .report-chart-canvas";
  let container = activeDashboardAssetButton?.parentElement;
  while (container && !container.querySelector(selector)) {
    if (container.matches(".current-chat-message, .chat-message, .result-card")) return null;
    container = container.parentElement;
  }
  const node = container?.querySelector(selector);
  if (!node) return null;
  const asset = { name, directoryId, subject: Array.from(selectedThemes).join("、") || "销售分析", period: "", unit: "" };
  if (isTable) {
    asset.thumb = "table";
    asset.headers = Array.from(node.querySelectorAll("thead th")).map((cell) => cell.textContent.trim());
    asset.rows = Array.from(node.querySelectorAll("tbody tr")).map((row) => Array.from(row.querySelectorAll("td")).map((cell) => cell.textContent.trim()));
    if (!asset.headers.length || !asset.rows.length) return null;
  } else {
    asset.option = cloneSerializableChartOption(node);
    if (!asset.option) return null;
    const type = asset.option.series?.[0]?.type;
    asset.thumb = type === "pie" ? "pie" : type === "bar" ? "bars" : "line";
    const axis = Array.isArray(asset.option.yAxis) ? asset.option.yAxis[0] : asset.option.yAxis;
    asset.unit = axis?.name || "";
  }
  return asset;
}

function showFeedbackDetail(key) {
  const record = feedbackRecords[key];
  if (!record) return;
  historySequenceToken += 1;
  replayingHistory = false;
  if (isAnswering) stopAnswerSimulation(false);
  saveActiveConversation();
  setActiveConversationItem(null);
  closeQuestionEditor();
  hideSideMenus();
  closeModal();
  closeDrawer();
  clearFollowupContext();
  document.querySelectorAll("#favoriteList .history-item").forEach((item) => {
    item.classList.remove("active");
  });
  const activeItem = document.querySelector(`#favoriteList .history-item[onclick="showFeedbackDetail('${key}')"]`);
  if (activeItem) activeItem.classList.add("active");

  currentAnswerMode = "qa";
  currentQuestionText = record.question;
  currentAnswerTitle = record.answerTitle || generateAnswerTitle(record.question, "qa");
  renderQuestionTurn({
    mode: "qa",
    question: currentQuestionText,
    sentAt: record.sentAt || record.submittedAt,
    answerTitle: currentAnswerTitle,
    context: { themes: ["销售分析"], references: [], attachments: [], followup: null },
    guides: []
  });
  updateSendButton();
  if (resultTitle) resultTitle.textContent = currentAnswerTitle;
  if (resultTitle && resultTitle.nextElementSibling) {
    resultTitle.nextElementSibling.textContent = "分析主题：销售分析 · 查询时间：2026-05-09 08:43 · 数据更新时间：2026-05-09 08:00";
  }

  welcomeBlock.classList.add("hidden");
  answerBlock.classList.remove("hidden");
  mainPanel.classList.remove("initial-state");
  if (conversationHistory) conversationHistory.innerHTML = "";
  resetAnswerSimulation();
  answerBlock.classList.remove("hidden");
  thinkingBox.classList.add("hidden");
  resultCard.classList.remove("hidden");
  if (record.hotline || record.answerFeedback) {
    resultTitle.nextElementSibling.textContent = [record.theme, record.type, record.submittedAt].filter(Boolean).join(" · ");
    renderMessageTime(answerTime, record.answeredAt);
    insightBox.classList.add("hidden");
    renderFeedbackDetail(record);
    requestAnimationFrame(scrollToAnswerBottom);
    return;
  }
  aiConclusion.textContent = "近6个月华东区销售额整体呈持续上升趋势，6月销售额达到3248万元，较1月增长约49.0%。其中4月至6月增长明显，主要受渠道促销活动和重点客户订单增长影响。";
  aiConclusion.classList.remove("typing-cursor");
  conclusionTags.classList.remove("hidden");
  tableResult.classList.remove("hidden");
  resultViewToolbar.classList.add("hidden");
  chartResult.classList.remove("hidden");
  answerActionBar?.classList.remove("hidden");
  answerActionBar.prepend(ratingControls);
  showVote(currentChatMessage, questionTurns.get(currentChatMessage));
  renderFeedbackDetail(record);
  currentResultView = "line";
  setResultView(currentResultView || "line", false);
  requestAnimationFrame(() => scrollToAnswerBottom());
  setTimeout(scrollToAnswerBottom, 180);
}

function renderFeedbackDetail(record) {
  if (!feedbackDetailPanel) return;
  feedbackDetailPanel.innerHTML = feedbackDetailHTML(record);
  feedbackDetailPanel.classList.remove("hidden");
}

function feedbackDetailHTML(record) {
  const statusClass = record.status === "已处理" ? "done" : "pending";
  const resultHTML = record.status === "已处理"
    ? feedbackProcessedHTML(record)
    : '<div class="feedback-result-card"><h4>处理结果</h4><div class="feedback-pending-box">该反馈已提交至运营管理后台，当前处于待处理状态。处理完成后会在这里展示处理结果。</div></div>';
  return ''
    + '<section class="feedback-detail-card">'
    +   '<div class="feedback-detail-head"><h4>反馈内容</h4><em class="feedback-status ' + statusClass + '">' + record.status + '</em></div>'
    +   '<div class="feedback-detail-grid">'
    +     feedbackCell("反馈类型", record.type)
    +     feedbackCell("提交时间", record.submittedAt)
    +     feedbackCell("用户问题", record.question, true)
    +     feedbackCell("反馈说明", record.desc, true)
    +   '</div>'
    + '</section>'
    + resultHTML;
}

function feedbackCell(label, value, full) {
  return '<div class="feedback-detail-cell' + (full ? " full" : "") + '">'
    + '<div class="feedback-detail-label">' + escapeHTML(label) + '</div>'
    + '<div class="feedback-detail-value">' + escapeHTML(value || "—") + '</div>'
    + '</div>';
}

function feedbackProcessedHTML(record) {
  if (record.resultType === "修正SQL") {
    return '<div class="feedback-result-card"><div class="feedback-detail-head"><h4>处理结果</h4><em class="feedback-status done">修正SQL</em></div>'
      + '<div class="feedback-sql-grid">'
      + '<div class="feedback-sql-block"><strong>原执行 SQL</strong>' + feedbackSqlEditor(record.originalSql || "") + '</div>'
      + '<div class="feedback-sql-block"><strong>修正后 SQL</strong>' + feedbackSqlEditor(record.correctedSql || "") + '</div>'
      + '</div></div>';
  }
  if (record.resultType === "沉淀指标") {
    const m = record.metric || {};
    return '<div class="feedback-result-card"><div class="feedback-detail-head"><h4>处理结果</h4><em class="feedback-status done">沉淀指标</em></div>'
      + '<div class="feedback-metric-list">'
      + metricCell("指标名称", m.name)
      + metricCell("指标类型", m.type)
      + metricCell("数据源", m.source)
      + metricCell("计算公式", m.formula)
      + metricCell("指标说明", m.desc, true)
      + '</div></div>';
  }
  return '<div class="feedback-result-card"><div class="feedback-detail-head"><h4>处理结果</h4><em class="feedback-status done">回复用户</em></div>'
    + '<p class="feedback-reply-box">' + escapeHTML(record.reply || "—") + '</p></div>';
}

function metricCell(label, value, full) {
  return '<div class="' + (full ? "full" : "") + '"><strong>' + escapeHTML(label) + '</strong><div class="feedback-detail-value">' + escapeHTML(value || "—") + '</div></div>';
}

function feedbackSqlEditor(sql) {
  const formatted = formatFeedbackSQL(sql || "");
  const lines = Math.max(8, formatted.split("\n").length);
  return '<div class="feedback-sql-editor ke-sql-editor is-light is-readonly" data-role="sql-editor">'
    + '<div class="ke-sql-toolbar">'
    + '<span class="ke-sql-dot"></span><span class="ke-sql-dot"></span><span class="ke-sql-dot"></span>'
    + '<strong>SQL Editor</strong>'
    + '</div>'
    + '<div class="ke-sql-body">'
    + '<div class="ke-sql-lines" aria-hidden="true">' + feedbackLineNumbers(lines) + '</div>'
    + '<div class="ke-sql-code">'
    + '<pre class="ke-sql-highlight" aria-hidden="true">' + highlightFeedbackSQL(formatted) + '</pre>'
    + '<textarea class="ke-sql-input" readonly spellcheck="false" rows="' + lines + '">' + escapeHTML(formatted) + '</textarea>'
    + '</div></div></div>';
}

function feedbackLineNumbers(count) {
  let html = "";
  for (let i = 1; i <= count; i += 1) html += "<span>" + i + "</span>";
  return html;
}

function highlightFeedbackSQL(sql) {
  let html = escapeHTML(sql || "");
  html = html.replace(/('(?:''|[^'])*')/g, '<span class="ke-sql-str">$1</span>');
  html = html.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="ke-sql-num">$1</span>');
  html = html.replace(/\b(SELECT|FROM|WHERE|AND|OR|GROUP BY|ORDER BY|LIMIT|JOIN|LEFT JOIN|RIGHT JOIN|INNER JOIN|ON|AS|SUM|COUNT|AVG|MIN|MAX|DISTINCT|DATE_FORMAT|DATE_SUB|CURDATE|INTERVAL|CASE|WHEN|THEN|ELSE|END|IN|NOT|NULL|IS|LIKE)\b/gi, (match) => {
    const upper = match.toUpperCase();
    const cls = /^(SUM|COUNT|AVG|MIN|MAX|DATE_FORMAT|DATE_SUB|CURDATE)$/.test(upper) ? "ke-sql-fn" : "ke-sql-kw";
    return '<span class="' + cls + '">' + match + "</span>";
  });
  return html;
}

function formatFeedbackSQL(sql) {
  let value = String(sql || "").trim();
  if (!value) return "";
  value = value.replace(/\s+/g, " ");
  value = value.replace(/\s+(FROM|WHERE|GROUP BY|ORDER BY|LIMIT|HAVING)\b/gi, "\n$1");
  value = value.replace(/\s+(LEFT JOIN|RIGHT JOIN|INNER JOIN|JOIN)\b/gi, "\n$1");
  value = value.replace(/\s+(AND|OR)\b/gi, "\n  $1");
  value = value.replace(/,\s*/g, ",\n       ");
  value = value.replace(/\n\s*(FROM|WHERE|GROUP BY|ORDER BY|LIMIT|HAVING|LEFT JOIN|RIGHT JOIN|INNER JOIN|JOIN)\b/gi, (_, keyword) => "\n" + keyword.toUpperCase());
  return value;
}

function escapeHTML(value) {
  return String(value == null ? "" : value).replace(/[&<>"]/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;"
  }[c]));
}

function resetAnalysisReportTyping() {
  if (!reportTypingTimer) return;
  clearInterval(reportTypingTimer);
  reportTypingTimer = null;
}

function revealReportBlock(index) {
  const block = document.querySelector(`.current-chat-message .analysis-report-block[data-report-block="${index}"]`);
  if (!block) return;
  block.classList.remove("report-block-pending");
  block.classList.add("report-block-revealed");
  scrollToAnswerBottom();
}

function revealReportEmbeddedChart() {
  const chart = document.getElementById("reportEmbeddedChart");
  if (!chart) return;
  chart.classList.add("revealed");
  ensureReportChart();
  scrollToAnswerBottom();
}

function ensureReportChart() {
  renderReportChart(document.getElementById("reportChartCanvas"));
}

function renderReportChart(dom) {
  if (!dom || typeof echarts === "undefined") return;
  let inst = echarts.getInstanceByDom(dom);
  if (!inst) {
    if (!dom.clientWidth || !dom.clientHeight) {
      requestAnimationFrame(() => renderReportChart(dom));
      return;
    }
    inst = echarts.init(dom, null, { renderer: "canvas" });
    bindChartResizeHandlerOnce();
  }
  inst.setOption(buildReportChartOption(), true);
  inst.resize();
  if (dom.id === "reportChartCanvas") reportChart = inst;
}

function buildReportChartOption() {
  const theme = getSmartQueryChartTheme();
  const months = resultChartData.map((d) => d.name);
  const values = resultChartData.map((d) => d.value);
  const anomalyIndex = resultChartData.findIndex((d) => d.anomaly);
  const anomalyData = anomalyIndex >= 0
    ? [{ name: "异常", coord: [resultChartData[anomalyIndex].name, resultChartData[anomalyIndex].value] }]
    : [];

  return {
    grid: { top: 36, left: 50, right: 22, bottom: 32 },
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(17, 24, 39, 0.92)",
      borderWidth: 0,
      padding: [8, 10],
      textStyle: { color: "#fff", fontSize: 12 },
      axisPointer: {
        type: "line",
        lineStyle: { color: theme.primaryBorderSoft, width: 1, type: "dashed" }
      },
      formatter: (params) => {
        const p = params[0];
        const idx = p.dataIndex;
        const datum = resultChartData[idx];
        const prev = idx > 0 ? resultChartData[idx - 1].value : null;
        let html = `<strong>${datum.name}</strong><br/>销售额：${datum.value}万`;
        if (prev != null) {
          const pct = ((datum.value - prev) / prev) * 100;
          const sign = pct >= 0 ? "+" : "";
          html += `<br/>环比：${sign}${pct.toFixed(1)}%`;
        }
        if (datum.anomaly) {
          html += `<br/><span style="color:#fdba74;">${datum.anomalyTip}</span>`;
        }
        return html;
      }
    },
    xAxis: {
      type: "category",
      data: months,
      boundaryGap: false,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: "#dbe5f7" } },
      axisLabel: { color: "#7e8aa3", fontSize: 11 }
    },
    yAxis: {
      type: "value",
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: "#eef2f7", type: "dashed" } },
      axisLabel: { color: "#7e8aa3", fontSize: 11, formatter: "{value}" }
    },
    series: [{
      name: "销售额",
      type: "line",
      smooth: true,
      symbol: "circle",
      symbolSize: 8,
      lineStyle: { width: 3, color: theme.primary },
      itemStyle: { color: theme.primary, borderColor: "#fff", borderWidth: 2 },
      areaStyle: {
        color: {
          type: "linear",
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: theme.primaryRgba(0.32) },
            { offset: 1, color: theme.primaryRgba(0) }
          ]
        }
      },
      emphasis: {
        focus: "series",
        itemStyle: {
          borderWidth: 3,
          shadowBlur: 12,
          shadowColor: theme.primaryRgba(0.45)
        }
      },
      markPoint: {
        symbol: "roundRect",
        symbolSize: [70, 20],
        symbolOffset: [0, -24],
        itemStyle: {
          color: "#fff7ed",
          borderColor: "#fed7aa",
          borderWidth: 1,
          shadowBlur: 8,
          shadowColor: "rgba(180, 83, 9, 0.16)",
          shadowOffsetY: 3
        },
        label: {
          formatter: () => resultChartData[anomalyIndex]?.anomalyTip || "异常",
          color: "#b45309",
          fontSize: 11,
          fontWeight: 700
        },
        data: anomalyData
      },
      data: values
    }]
  };
}

function revealReportFooter() {
  const footer = document.getElementById("reportFooter");
  if (!footer) return;
  footer.classList.add("revealed");
  scrollToAnswerBottom();
}

function startAnalysisReportTypewriter() {
  const tasks = analysisReportTasks;

  const revealedBlocks = new Set();
  let taskIndex = 0;

  const typeText = (task, el, onComplete) => {
    let idx = 0;
    reportTypingTimer = setInterval(() => {
      if (!isAnswering) {
        clearInterval(reportTypingTimer);
        reportTypingTimer = null;
        return;
      }
      el.textContent += task.text[idx] || "";
      idx += 1;
      if (idx >= task.text.length) {
        clearInterval(reportTypingTimer);
        reportTypingTimer = null;
        onComplete();
      }
    }, 18);
  };

  const typeNext = () => {
    if (!isAnswering) return;
    if (taskIndex >= tasks.length) {
      scheduleAnswerTask(() => {
        revealReportFooter();
        finishAnswerSimulation();
      }, 240);
      return;
    }

    const task = tasks[taskIndex];
    const el = document.getElementById(task.id);
    if (!el) {
      taskIndex += 1;
      typeNext();
      return;
    }

    const startTyping = () => {
      if (!isAnswering) return;
      typeText(task, el, () => {
        const finishedTaskIndex = taskIndex;
        taskIndex += 1;

        if (tasks[finishedTaskIndex].id === "reportCoreConclusion") {
          scheduleAnswerTask(() => {
            revealReportEmbeddedChart();
            scheduleAnswerTask(typeNext, 320);
          }, 160);
          return;
        }

        scheduleAnswerTask(typeNext, 80);
      });
    };

    if (!revealedBlocks.has(task.block)) {
      revealedBlocks.add(task.block);
      revealReportBlock(task.block);
      scheduleAnswerTask(startTyping, 280);
      return;
    }

    startTyping();
  };

  typeNext();
}

function startAnalysisReportSimulation() {
  aiConclusion.textContent = "";
  aiConclusion.classList.remove("typing-cursor");
  insightBox?.classList.add("hidden");
  conclusionTags.classList.add("hidden");
  tableResult.classList.add("hidden");
  chartResult.classList.add("hidden");
  resultViewToolbar.classList.add("hidden");
  answerActionBar?.classList.add("hidden");
  attributionResult?.classList.add("hidden");
  trendResult?.classList.add("hidden");
  comparisonResult?.classList.add("hidden");
  templateResult?.classList.add("hidden");
  if (analysisReportTitle) {
    analysisReportTitle.textContent = `${currentAnswerTitle} · 数据分析报告`;
  }
  analysisResult?.classList.remove("hidden");
  scrollToAnswerBottom();
  scheduleAnswerTask(startAnalysisReportTypewriter, 240);
}

function revealAttributionBlock(index) {
  const block = document.querySelector(`.current-chat-message .attribution-report-section .analysis-report-block[data-attribution-block="${index}"]`);
  if (!block) return;
  block.classList.remove("report-block-pending");
  block.classList.add("report-block-revealed");
  scrollToAnswerBottom();
}

function revealAttributionEmbeddedChart() {
  const chart = document.getElementById("attributionEmbeddedChart");
  if (!chart) return;
  chart.classList.add("revealed");
  ensureAttributionChart();
  scrollToAnswerBottom();
}

function revealAttributionFooter() {
  const footer = document.getElementById("attributionFooter");
  if (!footer) return;
  footer.classList.add("revealed");
  scrollToAnswerBottom();
}

function ensureAttributionChart() {
  renderAttributionChart(document.getElementById("attributionChartCanvas"));
}

function renderAttributionChart(dom) {
  if (!dom || typeof echarts === "undefined") return;
  let inst = echarts.getInstanceByDom(dom);
  if (!inst) {
    if (!dom.clientWidth || !dom.clientHeight) {
      requestAnimationFrame(() => renderAttributionChart(dom));
      return;
    }
    inst = echarts.init(dom, null, { renderer: "canvas" });
    bindChartResizeHandlerOnce();
  }
  inst.setOption(buildAttributionChartOption(), true);
  inst.resize();
  if (dom.id === "attributionChartCanvas") attributionChart = inst;
}

function buildAttributionChartOption() {
  const theme = getSmartQueryChartTheme();
  const months = resultChartData.map((d) => d.name);
  const values = resultChartData.map((d) => d.value);
  const anomalyIndex = resultChartData.findIndex((d) => d.anomaly);
  const anomalyName = anomalyIndex >= 0 ? resultChartData[anomalyIndex].name : null;
  const anomalyValue = anomalyIndex >= 0 ? resultChartData[anomalyIndex].value : null;
  const anomalyData = anomalyIndex >= 0
    ? [{ name: "异常", coord: [anomalyName, anomalyValue] }]
    : [];

  return {
    grid: { top: 36, left: 50, right: 22, bottom: 32 },
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(17, 24, 39, 0.92)",
      borderWidth: 0,
      padding: [8, 10],
      textStyle: { color: "#fff", fontSize: 12 },
      axisPointer: {
        type: "line",
        lineStyle: { color: "#fed7aa", width: 1, type: "dashed" }
      },
      formatter: (params) => {
        const p = params[0];
        const idx = p.dataIndex;
        const datum = resultChartData[idx];
        const prev = idx > 0 ? resultChartData[idx - 1].value : null;
        let html = `<strong>${datum.name}</strong><br/>销售额：${datum.value}万`;
        if (prev != null) {
          const pct = ((datum.value - prev) / prev) * 100;
          const sign = pct >= 0 ? "+" : "";
          html += `<br/>环比：${sign}${pct.toFixed(1)}%`;
        }
        if (datum.anomaly) {
          html += `<br/><span style="color:#fdba74;">${datum.anomalyTip}（异常归因对象）</span>`;
        }
        return html;
      }
    },
    xAxis: {
      type: "category",
      data: months,
      boundaryGap: false,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: "#f3d6b3" } },
      axisLabel: {
        color: (value) => value === anomalyName ? "#b45309" : "#7e8aa3",
        fontSize: 11,
        fontWeight: (value) => value === anomalyName ? 700 : 400
      }
    },
    yAxis: {
      type: "value",
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: "#f5ead8", type: "dashed" } },
      axisLabel: { color: "#7e8aa3", fontSize: 11 }
    },
    series: [{
      name: "销售额",
      type: "line",
      smooth: true,
      symbol: "circle",
      symbolSize: (val, params) => params.dataIndex === anomalyIndex ? 14 : 7,
      lineStyle: { width: 2.5, color: theme.primary },
      itemStyle: {
        color: (params) => params.dataIndex === anomalyIndex ? "#f97316" : theme.primary,
        borderColor: "#fff",
        borderWidth: 2,
        shadowBlur: (params) => params.dataIndex === anomalyIndex ? 14 : 0,
        shadowColor: "rgba(249, 115, 22, 0.55)"
      },
      areaStyle: {
        color: {
          type: "linear",
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: theme.primaryRgba(0.22) },
            { offset: 1, color: theme.primaryRgba(0) }
          ]
        }
      },
      markLine: anomalyName ? {
        silent: true,
        symbol: "none",
        lineStyle: { color: "#f97316", type: "dashed", width: 1.5 },
        label: { show: false },
        data: [{ xAxis: anomalyName }]
      } : undefined,
      markPoint: {
        symbol: "roundRect",
        symbolSize: [86, 22],
        symbolOffset: [0, -28],
        itemStyle: {
          color: "#fff7ed",
          borderColor: "#f97316",
          borderWidth: 1.2,
          shadowBlur: 10,
          shadowColor: "rgba(249, 115, 22, 0.25)",
          shadowOffsetY: 3
        },
        label: {
          formatter: () => `异常点 ${resultChartData[anomalyIndex]?.anomalyTip || ""}`,
          color: "#b45309",
          fontSize: 11,
          fontWeight: 700
        },
        data: anomalyData
      },
      data: values
    }]
  };
}

function startAttributionReportTypewriter() {
  const tasks = attributionReportTasks;

  const revealedBlocks = new Set();
  let taskIndex = 0;

  const typeText = (task, el, onComplete) => {
    let idx = 0;
    reportTypingTimer = setInterval(() => {
      if (!isAnswering) {
        clearInterval(reportTypingTimer);
        reportTypingTimer = null;
        return;
      }
      el.textContent += task.text[idx] || "";
      idx += 1;
      if (idx >= task.text.length) {
        clearInterval(reportTypingTimer);
        reportTypingTimer = null;
        onComplete();
      }
    }, 18);
  };

  const typeNext = () => {
    if (!isAnswering) return;
    if (taskIndex >= tasks.length) {
      scheduleAnswerTask(() => {
        revealAttributionFooter();
        finishAnswerSimulation();
      }, 240);
      return;
    }

    const task = tasks[taskIndex];
    const el = document.getElementById(task.id);
    if (!el) {
      taskIndex += 1;
      typeNext();
      return;
    }

    const startTyping = () => {
      if (!isAnswering) return;
      typeText(task, el, () => {
        const finishedTask = tasks[taskIndex];
        taskIndex += 1;

        if (finishedTask.embedChart) {
          scheduleAnswerTask(() => {
            revealAttributionEmbeddedChart();
            scheduleAnswerTask(() => {
              if (!revealedBlocks.has(1)) {
                revealedBlocks.add(1);
                revealAttributionBlock(1);
              }
              scheduleAnswerTask(typeNext, 520);
            }, 320);
          }, 160);
          return;
        }

        scheduleAnswerTask(typeNext, 80);
      });
    };

    if (!revealedBlocks.has(task.block)) {
      revealedBlocks.add(task.block);
      revealAttributionBlock(task.block);
      scheduleAnswerTask(startTyping, 280);
      return;
    }

    startTyping();
  };

  typeNext();
}

function startAttributionReportSimulation() {
  aiConclusion.textContent = "";
  aiConclusion.classList.remove("typing-cursor");
  insightBox?.classList.add("hidden");
  conclusionTags.classList.add("hidden");
  tableResult.classList.add("hidden");
  chartResult.classList.add("hidden");
  resultViewToolbar.classList.add("hidden");
  answerActionBar?.classList.add("hidden");
  analysisResult?.classList.add("hidden");
  trendResult?.classList.add("hidden");
  comparisonResult?.classList.add("hidden");
  templateResult?.classList.add("hidden");
  if (attributionReportTitle) {
    attributionReportTitle.textContent = `${currentAnswerTitle} · 归因分析报告`;
  }
  attributionResult?.classList.remove("hidden");
  scrollToAnswerBottom();
  scheduleAnswerTask(startAttributionReportTypewriter, 240);
}

function revealTrendBlock(index) {
  const block = document.querySelector(`.current-chat-message .trend-report-section .analysis-report-block[data-trend-block="${index}"]`);
  if (!block) return;
  block.classList.remove("report-block-pending");
  block.classList.add("report-block-revealed");
  scrollToAnswerBottom();
}

function revealTrendEmbeddedChart() {
  const chart = document.getElementById("trendEmbeddedChart");
  if (!chart) return;
  chart.classList.add("revealed");
  ensureTrendChart();
  scrollToAnswerBottom();
}

function revealTrendFooter() {
  const footer = document.getElementById("trendFooter");
  if (!footer) return;
  footer.classList.add("revealed");
  scrollToAnswerBottom();
}

function ensureTrendChart() {
  renderTrendChart(document.getElementById("trendChartCanvas"));
}

function renderTrendChart(dom) {
  if (!dom || typeof echarts === "undefined") return;
  let inst = echarts.getInstanceByDom(dom);
  if (!inst) {
    if (!dom.clientWidth || !dom.clientHeight) {
      requestAnimationFrame(() => renderTrendChart(dom));
      return;
    }
    inst = echarts.init(dom, null, { renderer: "canvas" });
    bindChartResizeHandlerOnce();
  }
  inst.setOption(buildTrendChartOption(), true);
  inst.resize();
  if (dom.id === "trendChartCanvas") trendChart = inst;
}

function buildTrendChartOption() {
  const theme = getSmartQueryChartTheme();
  const months = [...resultChartData.map((d) => d.name), ...trendForecastData.map((d) => d.name)];
  const lastHistoryName = resultChartData[resultChartData.length - 1].name;

  const historyValues = [
    ...resultChartData.map((d) => d.value),
    ...trendForecastData.map(() => null)
  ];
  const forecastValues = [
    ...resultChartData.map((d, i) => i === resultChartData.length - 1 ? d.value : null),
    ...trendForecastData.map((d) => d.value)
  ];
  const upperValues = [
    ...resultChartData.map((d, i) => i === resultChartData.length - 1 ? d.value : null),
    ...trendForecastData.map((d) => d.upper)
  ];
  const lowerValues = [
    ...resultChartData.map((d, i) => i === resultChartData.length - 1 ? d.value : null),
    ...trendForecastData.map((d) => d.lower)
  ];

  return {
    grid: { top: 44, left: 50, right: 24, bottom: 32 },
    legend: {
      top: 6,
      right: 12,
      icon: "roundRect",
      itemWidth: 14,
      itemHeight: 8,
      textStyle: { color: "#4b5563", fontSize: 11 },
      data: [
        { name: "实际", itemStyle: { color: theme.primary } },
        { name: "预测", itemStyle: { color: "#7c3aed" } },
        { name: "置信区间", itemStyle: { color: "#c4b5fd" } }
      ]
    },
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(17, 24, 39, 0.92)",
      borderWidth: 0,
      padding: [8, 10],
      textStyle: { color: "#fff", fontSize: 12 },
      axisPointer: {
        type: "line",
        lineStyle: { color: "#d8c8ff", width: 1, type: "dashed" }
      },
      formatter: (params) => {
        const idx = params[0].dataIndex;
        const monthName = months[idx];
        const isForecast = idx >= resultChartData.length;
        if (!isForecast) {
          const datum = resultChartData[idx];
          const prev = idx > 0 ? resultChartData[idx - 1].value : null;
          let html = `<strong>${monthName}（实际）</strong><br/>销售额：${datum.value} 万`;
          if (prev != null) {
            const pct = ((datum.value - prev) / prev) * 100;
            const sign = pct >= 0 ? "+" : "";
            html += `<br/>环比：${sign}${pct.toFixed(1)}%`;
          }
          return html;
        }
        const fIdx = idx - resultChartData.length;
        const f = trendForecastData[fIdx];
        return `<strong>${monthName}（预测）</strong><br/>预测值：${f.value} 万<br/>置信区间：${f.lower} ~ ${f.upper}<br/>环比：+${f.mom.toFixed(1)}% · 同比：+${f.yoy.toFixed(1)}%`;
      }
    },
    xAxis: {
      type: "category",
      data: months,
      boundaryGap: false,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: "#e5dcff" } },
      axisLabel: {
        color: "#7e8aa3",
        fontSize: 11,
        formatter: (val) => {
          const isForecast = months.indexOf(val) >= resultChartData.length;
          return isForecast ? `{f|${val}}` : val;
        },
        rich: { f: { color: "#7c3aed", fontWeight: 600 } }
      }
    },
    yAxis: {
      type: "value",
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: "#ece4ff", type: "dashed" } },
      axisLabel: { color: "#7e8aa3", fontSize: 11 }
    },
    series: [
      {
        name: "置信区间",
        type: "line",
        stack: "confidence",
        data: lowerValues,
        symbol: "none",
        lineStyle: { opacity: 0 },
        itemStyle: { color: "rgba(124, 58, 237, 0)" },
        areaStyle: { color: "rgba(124, 58, 237, 0)" },
        showInLegend: false,
        silent: true
      },
      {
        name: "置信区间",
        type: "line",
        stack: "confidence",
        data: upperValues.map((v, i) => v == null ? null : (v - (lowerValues[i] || 0))),
        symbol: "none",
        lineStyle: { opacity: 0 },
        areaStyle: { color: "rgba(167, 139, 250, 0.18)" },
        silent: true
      },
      {
        name: "实际",
        type: "line",
        smooth: true,
        symbol: "circle",
        symbolSize: 7,
        connectNulls: false,
        lineStyle: { width: 2.5, color: theme.primary },
        itemStyle: { color: theme.primary, borderColor: "#fff", borderWidth: 2 },
        areaStyle: {
          color: {
            type: "linear",
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: theme.primaryRgba(0.22) },
              { offset: 1, color: theme.primaryRgba(0) }
            ]
          }
        },
        data: historyValues
      },
      {
        name: "预测",
        type: "line",
        smooth: true,
        symbol: "circle",
        symbolSize: 8,
        connectNulls: false,
        lineStyle: { width: 2.5, color: "#7c3aed", type: "dashed" },
        itemStyle: { color: "#7c3aed", borderColor: "#fff", borderWidth: 2 },
        markLine: {
          silent: true,
          symbol: "none",
          lineStyle: { color: "#a78bfa", type: "dashed", width: 1.4 },
          label: {
            show: true,
            position: "insideEndTop",
            formatter: "预测起点",
            color: "#7c3aed",
            fontSize: 11,
            fontWeight: 600
          },
          data: [{ xAxis: lastHistoryName }]
        },
        data: forecastValues
      }
    ]
  };
}

function startTrendReportTypewriter() {
  const tasks = trendReportTasks;

  const revealedBlocks = new Set();
  let taskIndex = 0;

  const typeText = (task, el, onComplete) => {
    let idx = 0;
    reportTypingTimer = setInterval(() => {
      if (!isAnswering) {
        clearInterval(reportTypingTimer);
        reportTypingTimer = null;
        return;
      }
      el.textContent += task.text[idx] || "";
      idx += 1;
      if (idx >= task.text.length) {
        clearInterval(reportTypingTimer);
        reportTypingTimer = null;
        onComplete();
      }
    }, 18);
  };

  const typeNext = () => {
    if (!isAnswering) return;
    if (taskIndex >= tasks.length) {
      scheduleAnswerTask(() => {
        revealTrendFooter();
        finishAnswerSimulation();
      }, 240);
      return;
    }

    const task = tasks[taskIndex];
    const el = document.getElementById(task.id);
    if (!el) {
      taskIndex += 1;
      typeNext();
      return;
    }

    const startTyping = () => {
      if (!isAnswering) return;
      typeText(task, el, () => {
        const finishedTask = tasks[taskIndex];
        taskIndex += 1;

        if (finishedTask.embedChart) {
          scheduleAnswerTask(() => {
            revealTrendEmbeddedChart();
            scheduleAnswerTask(() => {
              if (!revealedBlocks.has(1)) {
                revealedBlocks.add(1);
                revealTrendBlock(1);
              }
              scheduleAnswerTask(typeNext, 460);
            }, 320);
          }, 160);
          return;
        }

        scheduleAnswerTask(typeNext, 80);
      });
    };

    if (!revealedBlocks.has(task.block)) {
      revealedBlocks.add(task.block);
      revealTrendBlock(task.block);
      scheduleAnswerTask(startTyping, 280);
      return;
    }

    startTyping();
  };

  typeNext();
}

function startTrendReportSimulation() {
  aiConclusion.textContent = "";
  aiConclusion.classList.remove("typing-cursor");
  insightBox?.classList.add("hidden");
  conclusionTags.classList.add("hidden");
  tableResult.classList.add("hidden");
  chartResult.classList.add("hidden");
  resultViewToolbar.classList.add("hidden");
  answerActionBar?.classList.add("hidden");
  analysisResult?.classList.add("hidden");
  attributionResult?.classList.add("hidden");
  comparisonResult?.classList.add("hidden");
  templateResult?.classList.add("hidden");
  if (trendReportTitle) {
    trendReportTitle.textContent = `${currentAnswerTitle} · 趋势分析报告`;
  }
  trendResult?.classList.remove("hidden");
  scrollToAnswerBottom();
  scheduleAnswerTask(startTrendReportTypewriter, 240);
}

// ==================== 对比分析 (Comparison) ====================
function revealComparisonBlock(index) {
  const block = document.querySelector(
    `.current-chat-message .comparison-report-section .analysis-report-block[data-comparison-block="${index}"]`
  );
  if (!block) return;
  block.classList.remove("report-block-pending");
  block.classList.add("report-block-revealed");
  scrollToAnswerBottom();
}

function revealComparisonEmbeddedChart() {
  const chart = document.getElementById("comparisonEmbeddedChart");
  if (!chart) return;
  chart.classList.add("revealed");
  ensureComparisonChart();
  scrollToAnswerBottom();
}

function revealComparisonFooter() {
  const footer = document.getElementById("comparisonFooter");
  if (!footer) return;
  footer.classList.add("revealed");
  scrollToAnswerBottom();
}

function ensureComparisonChart() {
  renderComparisonChart(document.getElementById("comparisonChartCanvas"));
}

function renderComparisonChart(dom) {
  if (!dom || typeof echarts === "undefined") return;
  let inst = echarts.getInstanceByDom(dom);
  if (!inst) {
    if (!dom.clientWidth || !dom.clientHeight) {
      requestAnimationFrame(() => renderComparisonChart(dom));
      return;
    }
    inst = echarts.init(dom, null, { renderer: "canvas" });
    bindChartResizeHandlerOnce();
  }
  inst.setOption(buildComparisonChartOption(), true);
  inst.resize();
  if (dom.id === "comparisonChartCanvas") comparisonChart = inst;
}

function buildComparisonChartOption() {
  const values2026 = resultChartData.map((d) => d.value);
  const values2025 = QueryAttachments.comparisonFile.rows.slice(1, -1).map(row => Number(row[1]));
  const categories = ["1月", "2月", "3月", "4月", "5月", "6月"];
  const yoyValues = values2026.map((v, i) => {
    const base = values2025[i] || 1;
    return Number((((v - base) / base) * 100).toFixed(1));
  });

  return {
    grid: { top: 56, left: 56, right: 56, bottom: 36 },
    legend: {
      top: 6,
      itemWidth: 14,
      itemHeight: 8,
      data: ["2025 年 1-6 月", "2026 年 1-6 月", "同比增长率"],
      textStyle: { color: "#475569", fontSize: 12 }
    },
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(15, 23, 42, 0.92)",
      borderWidth: 0,
      padding: [8, 10],
      textStyle: { color: "#fff", fontSize: 12 },
      axisPointer: {
        type: "shadow",
        shadowStyle: { color: "rgba(20, 184, 166, 0.08)" }
      },
      formatter: (params) => {
        let html = `<strong>${params[0].name}</strong>`;
        const v25 = params.find((p) => p.seriesName.indexOf("2025") >= 0)?.value || 0;
        const v26 = params.find((p) => p.seriesName.indexOf("2026") >= 0)?.value || 0;
        const yoy = params.find((p) => p.seriesName === "同比增长率")?.value || 0;
        params.forEach((p) => {
          if (p.seriesName === "同比增长率") {
            html += `<br/>${p.marker}${p.seriesName}：${p.value >= 0 ? "+" : ""}${p.value}%`;
          } else {
            html += `<br/>${p.marker}${p.seriesName}：${p.value} 万`;
          }
        });
        if (v25 && v26) {
          const diff = v26 - v25;
          const sign = diff >= 0 ? "+" : "";
          html += `<br/><span style="color:#5eead4">差值：${sign}${diff} 万 · ${sign}${yoy}%</span>`;
        }
        return html;
      }
    },
    xAxis: {
      type: "category",
      data: categories,
      boundaryGap: true,
      axisLine: { lineStyle: { color: "#cbd5e1" } },
      axisTick: { show: false },
      axisLabel: { color: "#475569", fontSize: 12 }
    },
    yAxis: [
      {
        type: "value",
        name: "销售额（万元）",
        nameTextStyle: { color: "#94a3b8", fontSize: 11, padding: [0, 0, 0, 30] },
        splitLine: { lineStyle: { color: "#e2e8f0", type: "dashed" } },
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: "#94a3b8", fontSize: 11 }
      },
      {
        type: "value",
        name: "同比 (%)",
        nameTextStyle: { color: "#94a3b8", fontSize: 11, padding: [0, 30, 0, 0] },
        splitLine: { show: false },
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: "#94a3b8", fontSize: 11, formatter: "{value}%" },
        min: 0,
        max: 50
      }
    ],
    series: [
      {
        name: "同比增长率",
        type: "bar",
        yAxisIndex: 1,
        data: yoyValues,
        barWidth: 16,
        z: 1,
        itemStyle: {
          color: {
            type: "linear", x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: "rgba(45, 212, 191, 0.45)" }, { offset: 1, color: "rgba(45, 212, 191, 0.12)" }]
          },
          borderRadius: [4, 4, 0, 0]
        },
        label: {
          show: true,
          position: "top",
          color: "#0f766e",
          fontSize: 10,
          fontWeight: 600,
          formatter: (p) => `+${p.value}%`
        }
      },
      {
        name: "2025 年 1-6 月",
        type: "line",
        yAxisIndex: 0,
        data: values2025,
        z: 2,
        smooth: true,
        symbol: "circle",
        symbolSize: 7,
        lineStyle: { color: "#94a3b8", width: 2, type: "dashed" },
        itemStyle: { color: "#94a3b8", borderColor: "#fff", borderWidth: 2 },
        label: { show: true, position: "bottom", color: "#64748b", fontSize: 11, fontWeight: 500 }
      },
      {
        name: "2026 年 1-6 月",
        type: "line",
        yAxisIndex: 0,
        data: values2026,
        z: 3,
        smooth: true,
        symbol: "circle",
        symbolSize: 8,
        lineStyle: { color: "#0d9488", width: 2.6 },
        itemStyle: { color: "#0d9488", borderColor: "#fff", borderWidth: 2 },
        areaStyle: {
          color: {
            type: "linear", x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: "rgba(13, 148, 136, 0.18)" }, { offset: 1, color: "rgba(13, 148, 136, 0.02)" }]
          }
        },
        label: { show: true, position: "top", color: "#0f766e", fontSize: 11, fontWeight: 700 }
      }
    ]
  };
}

function startComparisonReportTypewriter() {
  const tasks = comparisonReportTasks;

  const revealedBlocks = new Set();
  let taskIndex = 0;

  const typeText = (task, el, onComplete) => {
    let idx = 0;
    reportTypingTimer = setInterval(() => {
      if (!isAnswering) {
        clearInterval(reportTypingTimer);
        reportTypingTimer = null;
        return;
      }
      el.textContent += task.text[idx] || "";
      idx += 1;
      if (idx >= task.text.length) {
        clearInterval(reportTypingTimer);
        reportTypingTimer = null;
        onComplete();
      }
    }, 18);
  };

  const typeNext = () => {
    if (!isAnswering) return;
    if (taskIndex >= tasks.length) {
      scheduleAnswerTask(() => {
        revealComparisonFooter();
        finishAnswerSimulation();
      }, 240);
      return;
    }

    const task = tasks[taskIndex];
    const el = document.getElementById(task.id);
    if (!el) {
      taskIndex += 1;
      typeNext();
      return;
    }

    const startTyping = () => {
      if (!isAnswering) return;
      typeText(task, el, () => {
        const finishedTask = tasks[taskIndex];
        taskIndex += 1;

        if (finishedTask.embedChart) {
          scheduleAnswerTask(() => {
            // 先显示对比表格区块（block 1），让用户看到数据
            if (!revealedBlocks.has(1)) {
              revealedBlocks.add(1);
              revealComparisonBlock(1);
            }
            scheduleAnswerTask(() => {
              // 再展示对比图表区块（block 2）
              if (!revealedBlocks.has(2)) {
                revealedBlocks.add(2);
                revealComparisonBlock(2);
              }
              revealComparisonEmbeddedChart();
              scheduleAnswerTask(typeNext, 480);
            }, 360);
          }, 200);
          return;
        }

        scheduleAnswerTask(typeNext, 80);
      });
    };

    if (!revealedBlocks.has(task.block)) {
      revealedBlocks.add(task.block);
      revealComparisonBlock(task.block);
      scheduleAnswerTask(startTyping, 280);
      return;
    }

    startTyping();
  };

  typeNext();
}

function startComparisonReportSimulation() {
  aiConclusion.textContent = "";
  aiConclusion.classList.remove("typing-cursor");
  insightBox?.classList.add("hidden");
  conclusionTags.classList.add("hidden");
  tableResult.classList.add("hidden");
  chartResult.classList.add("hidden");
  resultViewToolbar.classList.add("hidden");
  answerActionBar?.classList.add("hidden");
  analysisResult?.classList.add("hidden");
  attributionResult?.classList.add("hidden");
  trendResult?.classList.add("hidden");
  templateResult?.classList.add("hidden");
  if (comparisonReportTitle) {
    comparisonReportTitle.textContent = `${currentAnswerTitle} · 对比分析报告`;
  }
  comparisonResult?.classList.remove("hidden");
  scrollToAnswerBottom();
  scheduleAnswerTask(startComparisonReportTypewriter, 240);
}

// ==================== 模板分析 (Template) ====================
function revealTemplateBlock(index) {
  const block = document.querySelector(
    `.current-chat-message .template-report-section .analysis-report-block[data-template-block="${index}"]`
  );
  if (!block) return;
  block.classList.remove("report-block-pending");
  block.classList.add("report-block-revealed");
  scrollToAnswerBottom();
}

function revealTemplateFooter() {
  const footer = document.getElementById("templateFooter");
  if (!footer) return;
  footer.classList.add("revealed");
  scrollToAnswerBottom();
}

function startTemplateReportTypewriter() {
  const profile = buildSkillReportProfile(getActiveSkillRun());
  const tasks = getTemplateReportTasks(profile);

  const revealedBlocks = new Set();
  let taskIndex = 0;

  const typeText = (task, el, onComplete) => {
    let idx = 0;
    reportTypingTimer = setInterval(() => {
      if (!isAnswering) {
        clearInterval(reportTypingTimer);
        reportTypingTimer = null;
        return;
      }
      el.textContent += task.text[idx] || "";
      idx += 1;
      if (idx >= task.text.length) {
        clearInterval(reportTypingTimer);
        reportTypingTimer = null;
        onComplete();
      }
    }, 18);
  };

  const typeNext = () => {
    if (!isAnswering) return;
    if (taskIndex >= tasks.length) {
      scheduleAnswerTask(() => {
        // 摘要后还要展示完成情况、区域贡献两个静态块
        if (!revealedBlocks.has(2)) {
          revealedBlocks.add(2);
          revealTemplateBlock(2);
        }
        if (!revealedBlocks.has(3)) {
          revealedBlocks.add(3);
          revealTemplateBlock(3);
        }
        scheduleAnswerTask(() => {
          revealTemplateFooter();
          finishAnswerSimulation();
        }, 320);
      }, 240);
      return;
    }

    const task = tasks[taskIndex];
    const el = document.getElementById(task.id);
    if (!el) {
      taskIndex += 1;
      typeNext();
      return;
    }

    const startTyping = () => {
      if (!isAnswering) return;
      typeText(task, el, () => {
        taskIndex += 1;

        // 摘要打完后顺势展示业绩概述（block 1）；进入到风险预警块前先展示完成度/区域贡献
        if (taskIndex < tasks.length && tasks[taskIndex].block === 4) {
          if (!revealedBlocks.has(2)) {
            revealedBlocks.add(2);
            revealTemplateBlock(2);
          }
          scheduleAnswerTask(() => {
            if (!revealedBlocks.has(3)) {
              revealedBlocks.add(3);
              revealTemplateBlock(3);
            }
            scheduleAnswerTask(typeNext, 360);
          }, 360);
          return;
        }

        scheduleAnswerTask(typeNext, 80);
      });
    };

    if (!revealedBlocks.has(task.block)) {
      revealedBlocks.add(task.block);
      revealTemplateBlock(task.block);
      scheduleAnswerTask(startTyping, 280);
      return;
    }

    startTyping();
  };

  typeNext();
}

function startTemplateReportSimulation() {
  const run = getActiveSkillRun();
  if (isSpecialAnalysisRun(run)) {
    startFileResultSimulation(buildSpecialAnalysisFileProfile(run));
    return;
  }
  const profile = buildSkillReportProfile(getActiveSkillRun());
  applySkillReportProfile(profile);
  aiConclusion.textContent = "";
  aiConclusion.classList.remove("typing-cursor");
  insightBox?.classList.add("hidden");
  conclusionTags.classList.add("hidden");
  tableResult.classList.add("hidden");
  chartResult.classList.add("hidden");
  resultViewToolbar.classList.add("hidden");
  answerActionBar?.classList.add("hidden");
  analysisResult?.classList.add("hidden");
  attributionResult?.classList.add("hidden");
  trendResult?.classList.add("hidden");
  comparisonResult?.classList.add("hidden");
  templateResult?.classList.remove("hidden");
  scrollToAnswerBottom();
  scheduleAnswerTask(startTemplateReportTypewriter, 240);
}

function copyAnswerContent() {
  let text = aiConclusion?.textContent?.trim() || "";
  if (!text && currentAnswerMode === "analysis") {
    const reportSection = document.getElementById("analysisResult");
    if (reportSection && !reportSection.classList.contains("hidden")) {
      text = reportSection.innerText?.trim() || "";
    }
  }
  if (!text && currentAnswerMode === "comparison") {
    const reportSection = document.getElementById("comparisonResult");
    if (reportSection && !reportSection.classList.contains("hidden")) {
      text = reportSection.innerText?.trim() || "";
    }
  }
  if (!text && currentAnswerMode === "template") {
    const reportSection = document.getElementById("templateResult");
    if (reportSection && !reportSection.classList.contains("hidden")) {
      text = reportSection.innerText?.trim() || "";
    }
  }
  if (!text && currentAnswerMode === "attribution") {
    const reportSection = document.getElementById("attributionResult");
    if (reportSection && !reportSection.classList.contains("hidden")) {
      text = reportSection.innerText?.trim() || "";
    }
  }
  if (!text && currentAnswerMode === "trend") {
    const reportSection = document.getElementById("trendResult");
    if (reportSection && !reportSection.classList.contains("hidden")) {
      text = reportSection.innerText?.trim() || "";
    }
  }
  if (!text) {
    showToast("当前无可复制内容");
    return;
  }
  copyChatText(text, "已复制回答内容");
}

function copyChatText(text, successMessage) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => showToast(successMessage))
      .catch(() => fallbackCopyText(text, successMessage));
    return;
  }
  fallbackCopyText(text, successMessage);
}

function fallbackCopyText(text, successMessage) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {}
  textarea.remove();
  showToast(copied ? successMessage : "复制失败，请手动复制");
}

function regenerateAnswer() {
  if (isAnswering || replayingHistory) return;
  const turn = questionTurns.get(currentChatMessage);
  if (turn?.skillRun) activeSkillRun = turn.skillRun;
  showToast("正在重新生成回答");
  startAnswerSimulation({
    mode: currentAnswerMode,
    questionText: currentQuestionText,
    sentAt: turn?.sentAt,
    answerTitle: currentAnswerTitle,
    context: turn?.context,
    guides: turn?.guides,
    salesScope: turn?.salesScope
  });
}

function showVote(message, turn) {
  message.querySelectorAll("[data-vote]").forEach(button => {
    const active = turn.vote === button.dataset.vote;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function completeMessage(turn) {
  if (!turn) return;
  const waiting = turn.confirmation?.status === "pending" || turn.scheduledRecord?.status === "running";
  if (!waiting && !turn.stopped) turn.answeredAt ||= new Date().toISOString();
  if (turn.answeredAt && !replayingHistory) requestAnimationFrame(scrollToAnswerBottom);
  updateConversationTime(turn);
  if (!turn.answeredAt || turn.stopped || waiting) return;
  renderMessageTime(answerTime, turn.answeredAt);
  if (resultCard.classList.contains("hidden") || turn.indicator?.status === "pending"
      || turn.scheduledChange?.status === "pending") return;
  const report = getCompletedReportConfig(turn.mode)?.footer;
  const bar = !answerActionBar.classList.contains("hidden") ? answerActionBar
    : turn.mode === "template" ? document.getElementById("templateFooter") : report || answerEnd;
  bar.prepend(ratingControls);
  bar.classList.remove("hidden");
  showVote(currentChatMessage, turn);
}

answerBlock.addEventListener("click", event => {
  const button = event.target.closest("[data-vote], [data-answer-feedback]");
  if (!button) return;
  const message = button.closest(".chat-message");
  const turn = questionTurns.get(message);
  if (!turn || replayingHistory) return;
  if (button.hasAttribute("data-answer-feedback")) return openFeedback(turn);
  turn.vote = turn.vote === button.dataset.vote ? "" : button.dataset.vote;
  showVote(message, turn);
  conversationChanged = true;
  showToast(turn.vote ? (turn.vote === "like" ? "已标记为喜欢" : "已标记为不喜欢") : "已取消评价");
});

function startDataInterpretation() {
  if (isAnswering || replayingHistory) return;
  archiveCurrentMessageIfNeeded();
  const baseTitle = resultTitle?.textContent?.trim() || currentAnswerTitle;
  currentQuestionText = `${baseTitle}-数据解读`;
  currentAnswerTitle = currentQuestionText;
  showToast("正在生成数据解读");
  startAnswerSimulation({
    mode: "analysis",
    questionText: currentQuestionText,
    answerTitle: currentAnswerTitle
  });
}

function archiveCurrentMessageIfNeeded() {
  if (!answerBlock || answerBlock.classList.contains("hidden")) return;
  if (!conversationHistory) return;
  const currentMessage = currentChatMessage;
  const turn = questionTurns.get(currentMessage);
  if (!turn) return;
  closeQuestionEditor();

  const sourceBoardDraftCanvases = Array.from(currentMessage.querySelectorAll(".board-draft-section:not(.hidden) canvas"));
  const canArchiveQueryBoard = !turn.stopped && !turn.confirmation
    && Object.prototype.hasOwnProperty.call(QUERY_BOARD_MODE_LABELS, currentAnswerMode)
    && boardDraftResult?.classList.contains("hidden");
  const queryBoardData = canArchiveQueryBoard ? getCurrentQueryBoardData(getCurrentResultTitle()) : null;
  const archived = currentMessage.cloneNode(true);
  archived.classList.remove("current-chat-message");
  archived.classList.add("archived-message");
  questionTurns.set(archived, turn);
  if (turn.result?.reportDraft && (turn.result.pendingSave || turn.result.saveBase)) {
    const save = archived.querySelector('[onclick^="saveReferenceChanges"]');
    if (save) { save.disabled = true; save.removeAttribute("onclick"); save.querySelector("span").textContent = "请保存最新草稿"; }
  }
  archived.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  archived.querySelectorAll(".scheduled-chat-actions button").forEach(button => { button.disabled = true; });
  const keepInteractive = ".action-dropdown-btn, .answer-action-btn, .chart-point";
  archived.querySelectorAll("[onclick]").forEach((el) => {
    if (el.matches(keepInteractive)) return;
    el.removeAttribute("onclick");
  });

  archived.querySelectorAll(".chart-switch [data-view]").forEach((btn) => {
    const type = btn.dataset.view;
    btn.setAttribute("onclick", `setArchivedResultView('${type}', this)`);
  });

  const archivedCanvas = archived.querySelector(".chart-canvas");
  if (archivedCanvas) {
    archivedCanvas.innerHTML = "";
    archivedCanvas.removeAttribute("_echarts_instance_");
  }
  archived.querySelectorAll(".report-chart-canvas").forEach((c) => {
    c.innerHTML = "";
    c.removeAttribute("_echarts_instance_");
  });
  const archivedDraftSaveButton = archived.querySelector('[onclick^="saveBoardDraft"]');
  if (archivedDraftSaveButton) {
    const draftToken = `board-draft-${Date.now()}-${archivedBoardDraftRuns.size + 1}`;
    if (activeBoardDraftRun) archivedBoardDraftRuns.set(draftToken, activeBoardDraftRun);
    archivedDraftSaveButton.setAttribute("onclick", `saveArchivedBoardDraft('${draftToken}', this)`);
  }
  if (queryBoardData) {
    const queryToken = `query-result-${Date.now()}-${archivedQueryBoardData.size + 1}`;
    archivedQueryBoardData.set(queryToken, queryBoardData);
    archived.querySelectorAll('[onclick^="saveCurrentResultAsBoard"]').forEach((button) => {
      if (button.closest(".hidden")) return;
      button.setAttribute("onclick", `saveArchivedQueryResult('${queryToken}', this)`);
    });
  }

  conversationHistory.appendChild(archived);
  const archivedBoardDraftCanvases = Array.from(archived.querySelectorAll(".board-draft-section:not(.hidden) canvas"));
  archivedBoardDraftCanvases.forEach((canvas, index) => {
    const source = sourceBoardDraftCanvases[index];
    if (!source) return;
    try {
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    } catch (error) {}
  });

  const archivedChartCard = archived.querySelector(".chart-card");
  const chartShown = archivedChartCard && !archivedChartCard.classList.contains("hidden");
  if (archivedCanvas && chartShown) {
    const view = currentResultView || "line";
    requestAnimationFrame(() => renderArchivedChart(archivedCanvas, view));
  }

  const archivedAnalysisReport = archived.querySelector(".analysis-report-section");
  const analysisShown = archivedAnalysisReport && !archivedAnalysisReport.classList.contains("hidden");
  const archivedAnalysisCanvas = archivedAnalysisReport?.querySelector(".report-chart-canvas");
  if (archivedAnalysisCanvas && analysisShown) {
    requestAnimationFrame(() => renderArchivedReportChart(archivedAnalysisCanvas));
  }

  const archivedAttributionReport = archived.querySelector(".attribution-report-section");
  const attributionShown = archivedAttributionReport && !archivedAttributionReport.classList.contains("hidden");
  const archivedAttributionCanvas = archivedAttributionReport?.querySelector(".report-chart-canvas");
  if (archivedAttributionCanvas && attributionShown) {
    requestAnimationFrame(() => renderArchivedAttributionChart(archivedAttributionCanvas));
  }

  const archivedTrendReport = archived.querySelector(".trend-report-section");
  const trendShown = archivedTrendReport && !archivedTrendReport.classList.contains("hidden");
  const archivedTrendCanvas = archivedTrendReport?.querySelector(".report-chart-canvas");
  if (archivedTrendCanvas && trendShown) {
    requestAnimationFrame(() => renderArchivedTrendChart(archivedTrendCanvas));
  }

  const archivedComparisonReport = archived.querySelector(".comparison-report-section");
  const comparisonShown = archivedComparisonReport && !archivedComparisonReport.classList.contains("hidden");
  const archivedComparisonCanvas = archivedComparisonReport?.querySelector(".report-chart-canvas");
  if (archivedComparisonCanvas && comparisonShown) {
    requestAnimationFrame(() => renderArchivedComparisonChart(archivedComparisonCanvas));
  }
}

function scrollToAnswerBottom() {
  const chatScroll = document.querySelector(".chat-scroll");
  if (!chatScroll) return;
  chatScroll.scrollTo({
    top: chatScroll.scrollHeight,
    behavior: "smooth"
  });
}

function setResultView(type, animate = true) {
  document.querySelectorAll("#resultViewToolbar [data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === type);
  });

  tableResult.classList.remove("hidden");
  if (animate) chartResult.classList.remove("hidden");

  currentResultView = type;
  ensureResultChart(() => {
    if (!resultChart) return;
    const turn = questionTurns.get(currentChatMessage);
    resultChart.setOption(buildResultChartOption(type, turn), true);
    resultChart.resize();
  });
}

function ensureResultChart(callback) {
  if (hasPendingQueryConfirmation()) return;
  if (resultChart) {
    if (callback) callback();
    return;
  }
  if (typeof echarts === "undefined") return;
  const dom = document.getElementById("chartCanvas");
  if (!dom) return;
  if (!dom.clientWidth || !dom.clientHeight) {
    requestAnimationFrame(() => ensureResultChart(callback));
    return;
  }
  resultChart = echarts.init(dom, null, { renderer: "canvas" });
  bindChartResizeHandlerOnce();
  if (callback) callback();
}

function setArchivedResultView(type, btn) {
  if (!btn) return;
  const scopeRoot = btn.closest(".archived-message");
  if (!scopeRoot) return;
  const toolbar = scopeRoot.querySelector(".chart-switch");
  const dom = scopeRoot.querySelector(".chart-canvas");
  if (toolbar) {
    toolbar.querySelectorAll("[data-view]").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === type);
    });
  }
  if (!dom || typeof echarts === "undefined") return;
  let inst = echarts.getInstanceByDom(dom);
  if (!inst) {
    if (!dom.clientWidth || !dom.clientHeight) {
      requestAnimationFrame(() => setArchivedResultView(type, btn));
      return;
    }
    inst = echarts.init(dom, null, { renderer: "canvas" });
    bindChartResizeHandlerOnce();
  }
  inst.setOption(buildResultChartOption(type, questionTurns.get(scopeRoot)), true);
  inst.resize();
}

function renderArchivedChart(dom, type) {
  if (!dom?.isConnected || typeof echarts === "undefined") return;
  if (!dom.clientWidth || !dom.clientHeight) {
    requestAnimationFrame(() => renderArchivedChart(dom, type));
    return;
  }
  let inst = echarts.getInstanceByDom(dom);
  if (!inst) {
    inst = echarts.init(dom, null, { renderer: "canvas" });
    bindChartResizeHandlerOnce();
  }
  const turn = questionTurns.get(dom.closest(".archived-message"));
  inst.setOption(buildResultChartOption(type, turn), true);
  inst.resize();
}

function renderArchivedReportChart(dom) {
  if (!dom || typeof echarts === "undefined") return;
  if (!dom.clientWidth || !dom.clientHeight) {
    requestAnimationFrame(() => renderArchivedReportChart(dom));
    return;
  }
  let inst = echarts.getInstanceByDom(dom);
  if (!inst) {
    inst = echarts.init(dom, null, { renderer: "canvas" });
    bindChartResizeHandlerOnce();
  }
  inst.setOption(buildReportChartOption(), true);
  inst.resize();
}

function renderArchivedAttributionChart(dom) {
  if (!dom || typeof echarts === "undefined") return;
  if (!dom.clientWidth || !dom.clientHeight) {
    requestAnimationFrame(() => renderArchivedAttributionChart(dom));
    return;
  }
  let inst = echarts.getInstanceByDom(dom);
  if (!inst) {
    inst = echarts.init(dom, null, { renderer: "canvas" });
    bindChartResizeHandlerOnce();
  }
  inst.setOption(buildAttributionChartOption(), true);
  inst.resize();
}

function renderArchivedTrendChart(dom) {
  if (!dom || typeof echarts === "undefined") return;
  if (!dom.clientWidth || !dom.clientHeight) {
    requestAnimationFrame(() => renderArchivedTrendChart(dom));
    return;
  }
  let inst = echarts.getInstanceByDom(dom);
  if (!inst) {
    inst = echarts.init(dom, null, { renderer: "canvas" });
    bindChartResizeHandlerOnce();
  }
  inst.setOption(buildTrendChartOption(), true);
  inst.resize();
}

function renderArchivedComparisonChart(dom) {
  if (!dom || typeof echarts === "undefined") return;
  if (!dom.clientWidth || !dom.clientHeight) {
    requestAnimationFrame(() => renderArchivedComparisonChart(dom));
    return;
  }
  let inst = echarts.getInstanceByDom(dom);
  if (!inst) {
    inst = echarts.init(dom, null, { renderer: "canvas" });
    bindChartResizeHandlerOnce();
  }
  inst.setOption(buildComparisonChartOption(), true);
  inst.resize();
}

function bindChartResizeHandlerOnce() {
  if (bindChartResizeHandlerOnce._bound) return;
  bindChartResizeHandlerOnce._bound = true;
  window.addEventListener("resize", () => {
    if (typeof echarts === "undefined") return;
    document.querySelectorAll(".chart-canvas, .report-chart-canvas, .board-draft-section .widget-chart").forEach((dom) => {
      const inst = echarts.getInstanceByDom(dom);
      if (inst) inst.resize();
    });
  });
}

function buildResultChartOption(type, turn) {
  const confirmation = turn?.confirmation;
  if (confirmation?.status === "confirmed") {
    const { label, values } = getQueryConfirmationConfig(confirmation).metrics[confirmation.metric];
    const data = QueryHistory.months(turn.sentAt).names.map((name, index) => ({ name, value: values[index] }));
    return buildAxisChartOption(type, data, label);
  }
  const names = turn && salesPeriod(turn.salesScope, turn.sentAt).names;
  const data = names ? resultChartData.map((d, i) => ({ ...d, name: names[i] })) : resultChartData;
  return type === "pie" ? buildPieChartOption(data) : buildAxisChartOption(type, data);
}

function buildPieChartOption(data) {
  const theme = getSmartQueryChartTheme();
  const total = data.reduce((sum, item) => sum + item.value, 0);
  return {
    color: getResultChartPalette(),
    tooltip: {
      trigger: "item",
      backgroundColor: "rgba(17, 24, 39, 0.92)",
      borderWidth: 0,
      padding: [10, 12],
      textStyle: { color: "#fff", fontSize: 12 },
      formatter: (params) => `${params.name}<br/>销售额：${params.value}万 (${params.percent}%)`
    },
    legend: {
      orient: "vertical",
      right: 28,
      top: "middle",
      icon: "circle",
      itemGap: 12,
      itemWidth: 10,
      itemHeight: 10,
      textStyle: { color: "#3b4a64", fontSize: 12 },
      formatter: (name) => {
        const item = data.find((d) => d.name === name);
        if (!item) return name;
        const pct = ((item.value / total) * 100).toFixed(1);
        return `${name}  ${item.value}万 (${pct}%)`;
      }
    },
    series: [{
      type: "pie",
      radius: ["44%", "68%"],
      center: ["32%", "52%"],
      avoidLabelOverlap: true,
      itemStyle: {
        borderColor: "#fff",
        borderWidth: 2,
        borderRadius: 4
      },
      label: { show: false },
      labelLine: { show: false },
      emphasis: {
        scale: true,
        scaleSize: 6,
        itemStyle: {
          shadowBlur: 18,
          shadowOffsetY: 4,
          shadowColor: theme.primaryRgba(0.35)
        }
      },
      data: data.map((d) => ({ name: d.name, value: d.value }))
    }]
  };
}

function buildAxisChartOption(type, data = resultChartData, metric = "销售额") {
  const theme = getSmartQueryChartTheme();
  const months = data.map((d) => d.name);
  const values = data.map((d) => d.value);
  const isBar = type === "bar";
  const isArea = type === "area";
  const anomalyIndex = data.findIndex((d) => d.anomaly);
  const anomalyData = anomalyIndex >= 0
    ? [{ name: "异常", coord: [data[anomalyIndex].name, data[anomalyIndex].value] }]
    : [];

  const markPoint = {
    symbol: "roundRect",
    symbolSize: [78, 22],
    symbolOffset: [0, -28],
    itemStyle: {
      color: "#fff7ed",
      borderColor: "#fed7aa",
      borderWidth: 1,
      shadowBlur: 8,
      shadowColor: "rgba(180, 83, 9, 0.16)",
      shadowOffsetY: 3
    },
    label: {
      formatter: () => data[anomalyIndex]?.anomalyTip || "异常",
      color: "#b45309",
      fontSize: 11,
      fontWeight: 700
    },
    data: anomalyData
  };

  const lineSeries = {
    name: metric,
    type: "line",
    smooth: true,
    symbol: "circle",
    symbolSize: 9,
    showSymbol: true,
    lineStyle: { width: 3, color: theme.primary },
    itemStyle: { color: theme.primary, borderColor: "#fff", borderWidth: 2 },
    emphasis: {
      focus: "series",
      itemStyle: {
        borderWidth: 3,
        shadowBlur: 12,
        shadowColor: theme.primaryRgba(0.45)
      }
    },
    markPoint,
    data: values
  };

  if (isArea) {
    lineSeries.areaStyle = {
      color: {
        type: "linear",
        x: 0, y: 0, x2: 0, y2: 1,
        colorStops: [
          { offset: 0, color: theme.primaryRgba(0.32) },
          { offset: 1, color: theme.primaryRgba(0) }
        ]
      }
    };
  }

  const barSeries = {
    name: metric,
    type: "bar",
    barWidth: 22,
    itemStyle: {
      borderRadius: [10, 10, 4, 4],
      color: {
        type: "linear",
        x: 0, y: 0, x2: 0, y2: 1,
        colorStops: [
          { offset: 0, color: theme.primary },
          { offset: 1, color: theme.focusBorder }
        ]
      }
    },
    emphasis: {
      itemStyle: {
        shadowBlur: 14,
        shadowOffsetY: 6,
        shadowColor: theme.primaryRgba(0.32)
      }
    },
    markPoint,
    data: values
  };

  return {
    grid: { top: 56, left: 56, right: 28, bottom: 38 },
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(17, 24, 39, 0.92)",
      borderWidth: 0,
      padding: [10, 12],
      textStyle: { color: "#fff", fontSize: 12 },
      axisPointer: {
        type: "line",
        lineStyle: { color: theme.primaryBorderSoft, width: 1, type: "dashed" }
      },
      formatter: (params) => {
        const p = params[0];
        const idx = p.dataIndex;
        const datum = data[idx];
        const prev = idx > 0 ? data[idx - 1].value : null;
        let html = `<strong style="font-size:13px;">${datum.name}</strong><br/>${metric}：${datum.value}万`;
        if (prev != null) {
          const pct = ((datum.value - prev) / prev) * 100;
          const sign = pct >= 0 ? "+" : "";
          html += `<br/>环比：${sign}${pct.toFixed(1)}%`;
        }
        if (datum.anomaly) {
          html += `<br/><span style="color:#fdba74;">${datum.anomalyTip}</span>`;
        }
        return html;
      }
    },
    xAxis: {
      type: "category",
      data: months,
      boundaryGap: isBar,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: "#dbe5f7" } },
      axisLabel: { color: "#7e8aa3", fontSize: 12, fontWeight: 500 }
    },
    yAxis: {
      type: "value",
      name: "万元",
      nameTextStyle: { color: "#9aa6bd", fontSize: 11, padding: [0, 0, 6, -28] },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: "#eef2f7", type: "dashed" } },
      axisLabel: { color: "#7e8aa3", fontSize: 11 }
    },
    series: [isBar ? barSeries : lineSeries]
  };
}

function toggleThinkingDetail() {
  thinkingBox.classList.toggle("collapsed");
}

function openDrawer() {
  document.getElementById("drawerMask").classList.remove("hidden");
  document.getElementById("analysisDrawer").classList.remove("hidden");
}

function closeDrawer() {
  document.getElementById("drawerMask").classList.add("hidden");
  document.getElementById("analysisDrawer").classList.add("hidden");
}

let feedbackTarget = null;
function canSubmitFeedback(isMetric) {
  return isMetric ? RolePermissionStore.hotlineAccess().feedback : RolePermissionStore.canGiveFeedback();
}
function openFeedback(turn = questionTurns.get(currentChatMessage), isMetric = false) {
  if (!turn) return;
  if (!canSubmitFeedback(isMetric)) return showToast("当前角色没有反馈权限");
  feedbackTarget = { turn, isMetric };
  const question = feedbackModal.querySelector(".hotline-question");
  const select = feedbackModal.querySelector("select");
  const field = feedbackModal.querySelector("textarea");
  question.classList.remove("hidden");
  const at = new Date(turn.answeredAt);
  const time = turn.answeredAt && QueryHistory.dateKey(at) + " " + QueryHistory.clock(at);
  question.textContent = [turn.question, turn.answerTitle, time].filter(Boolean).join(" · ");
  feedbackModal.querySelector("h3").textContent = isMetric ? "提交指标需求" : "问题反馈";
  select.disabled = isMetric;
  select.lastElementChild.hidden = !isMetric;
  select.selectedIndex = isMetric ? select.options.length - 1 : 0;
  field.value = isMetric ? (turn.hotline.kind === "missing" ? "请确认市民幸福指数的统计口径及数据来源，并纳入政务热线指标体系。" : "请核实上述指标的统计口径及可用数据。") : field.defaultValue;
  closeDrawer();
  modalMask.classList.remove("hidden");
  feedbackModal.classList.remove("hidden");
  field.focus();
}

function submitQueryFeedback() {
  if (!feedbackTarget) return;
  const { turn, isMetric } = feedbackTarget;
  if (!canSubmitFeedback(isMetric)) return showToast("当前角色没有反馈权限");
  const desc = feedbackModal.querySelector("textarea").value.trim();
  if (!desc) return showToast("请填写反馈说明");
  const question = turn.question;
  if (isMetric && HotlineFeedback.read().some(item => item.type === "指标缺失" && !item.result && item.question === question)) {
    return showToast("该需求正在处理中，可在我的反馈中查看");
  }
  const record = {
    id: (isMetric ? "hotline" : "answer") + Date.now(), hotline: isMetric, answerFeedback: !isMetric,
    type: feedbackModal.querySelector("select").value, question, desc, answerTitle: turn.answerTitle,
    sentAt: turn.sentAt, answeredAt: turn.answeredAt, theme: turn.context.themes.join("、"),
    reporter: document.querySelector(".user-trigger strong")?.textContent || "张三",
    createdAt: HotlineFeedback.timestamp(), suggestedMechanism: isMetric ? "metric" : "reply", sql: ""
  };
  if (!HotlineFeedback.save(record)) return showToast("反馈未能保存，请稍后重试");
  syncHotlineFeedbackList();
  closeModal();
  feedbackTarget = null;
  showToast((isMetric ? "指标需求" : "反馈") + "已提交，可在「我的反馈」中查看");
}

function syncHotlineFeedbackList() {
  const list = document.getElementById("favoriteList");
  list.querySelectorAll("[data-hotline-feedback]").forEach(node => node.remove());
  const groups = list.querySelectorAll(".group-title");
  for (const record of HotlineFeedback.read().reverse()) {
    if (!/^(?:hotline|answer)\d+$/.test(record.id)) continue;
    const done = Boolean(record.result);
    const status = done ? "已处理" : "待处理";
    feedbackRecords[record.id] = {
      ...record, status, answerTitle: record.answerTitle || "政务热线指标需求", submittedAt: record.createdAt,
      resultType: { metric: "沉淀指标", reply: "回复用户", sql: "修正SQL" }[record.result],
      metric: record.detail, reply: record.detail?.reply, correctedSql: record.detail?.correctedSql
    };
    const node = document.createElement("div");
    node.className = "history-item feedback-item";
    node.dataset.hotlineFeedback = record.id;
    node.setAttribute("onclick", "showFeedbackDetail('" + record.id + "')");
    node.innerHTML = '<strong></strong><span><em></em><em class="feedback-status ' + (done ? "done" : "pending") + '">' + status + '</em></span>';
    node.querySelector("strong").textContent = record.question;
    node.querySelector("em").textContent = record.type + " · " + record.createdAt.slice(5, 10);
    groups[done ? 0 : 1].after(node);
  }
  filterSideHistory();
}

// 仪表盘图表目录（与「我的仪表盘」侧栏保持一致）
const DASHBOARD_DIR_TREE = DashboardAssets.directories();

// 我的看板目录（与「我的看板」侧栏保持一致）
const BOARD_DIR_TREE = [
  { id: 'bc1', name: '销售经营' },
  { id: 'bc2', name: '财务分析' },
  { id: 'bc3', name: '客户运营' },
  { id: 'bc4', name: '管理层汇报' },
];
const REPORT_SAVE_CATEGORIES = [
  { id: 'c1', name: '销售经营' },
  { id: 'c2', name: '渠道与产品' },
  { id: 'c3', name: '客户运营' },
  { id: 'c4', name: '管理层汇报' },
];
function renderDirTree() {
  const root = document.getElementById('saveDirTree');
  if (!root) return;
  const directoryData = currentSaveType === 'board' ? BOARD_DIR_TREE : DASHBOARD_DIR_TREE;
  function walk(items, level, parentPath) {
    return items.map((it) => {
      const path = parentPath.concat(it.name);
      const hasChildren = !!(it.children && it.children.length);
      const isLeaf = !hasChildren;
      let html = '<div class="dir-tree-node ' + (hasChildren ? 'expanded' : 'leaf') + '" data-id="' + it.id + '">';
      html += '<div class="dir-tree-row" data-path="' + escapeHtml(path.join(' / ')) + '" data-leaf="' + (isLeaf ? 1 : 0) + '" style="padding-left:' + (10 + (level - 1) * 18) + 'px">';
      if (hasChildren) {
        html += '<span class="dir-tree-toggle">▾</span>';
      } else {
        html += '<span class="dir-tree-toggle empty"></span>';
      }
      html += '<span class="dir-tree-icon"></span>';
      html += '<span class="dir-tree-label">' + escapeHtml(it.name) + '</span>';
      html += '</div>';
      if (hasChildren) {
        html += '<div class="dir-tree-children">' + walk(it.children, level + 1, path) + '</div>';
      }
      html += '</div>';
      return html;
    }).join('');
  }
  root.innerHTML = walk(directoryData, 1, []);

  root.onclick = function (e) {
    const toggle = e.target.closest('.dir-tree-toggle');
    const row = e.target.closest('.dir-tree-row');
    if (!row) return;
    const node = row.parentElement;
    if (toggle && !toggle.classList.contains('empty')) {
      e.stopPropagation();
      if (node.classList.contains('expanded')) {
        node.classList.remove('expanded');
        node.classList.add('collapsed');
        toggle.textContent = '▸';
      } else {
        node.classList.remove('collapsed');
        node.classList.add('expanded');
        toggle.textContent = '▾';
      }
      return;
    }
    root.querySelectorAll('.dir-tree-row.active').forEach((el) => el.classList.remove('active'));
    row.classList.add('active');
    const path = row.dataset.path;
    document.getElementById('saveDirText').textContent = path;
    document.getElementById('saveDirText').dataset.directoryId = node.dataset.id;
    closeDirPicker();
  };
}

function positionDirPanel() {
  const panel = document.getElementById('saveDirPanel');
  const trigger = document.getElementById('saveDirTrigger');
  if (!panel || !trigger) return;
  // 目录层挂到 body，避免被弹窗的 overflow / transform 裁切。
  if (panel.parentElement !== document.body) {
    document.body.appendChild(panel);
  }
  const rect = trigger.getBoundingClientRect();
  const viewportMargin = 12;
  const gap = 6;
  const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
  const viewportHeight = document.documentElement.clientHeight || window.innerHeight;
  const width = Math.min(rect.width, viewportWidth - viewportMargin * 2);
  const left = Math.min(Math.max(viewportMargin, rect.left), viewportWidth - width - viewportMargin);
  const desiredHeight = Math.min(Math.max(panel.scrollHeight || 260, 220), 320);
  const spaceBelow = Math.max(0, viewportHeight - rect.bottom - gap - viewportMargin);
  const spaceAbove = Math.max(0, rect.top - gap - viewportMargin);
  const openAbove = spaceBelow < Math.min(desiredHeight, 240) && spaceAbove > spaceBelow;
  const availableHeight = openAbove ? spaceAbove : spaceBelow;
  const panelHeight = Math.min(desiredHeight, Math.max(180, availableHeight));
  const top = openAbove
    ? Math.max(viewportMargin, rect.top - gap - panelHeight)
    : Math.min(rect.bottom + gap, viewportHeight - panelHeight - viewportMargin);
  panel.style.left = left + 'px';
  panel.style.top = top + 'px';
  panel.style.width = width + 'px';
  panel.style.maxHeight = panelHeight + 'px';
  panel.dataset.placement = openAbove ? 'top' : 'bottom';
}

function toggleDirPicker(e) {
  e.stopPropagation();
  const panel = document.getElementById('saveDirPanel');
  const trigger = document.getElementById('saveDirTrigger');
  if (panel.classList.contains('hidden')) {
    panel.classList.remove('hidden');
    trigger.classList.add('open');
    positionDirPanel();
    window.addEventListener('resize', positionDirPanel);
    window.addEventListener('scroll', positionDirPanel, true);
    setTimeout(() => document.addEventListener('click', onDocClickClose), 0);
  } else {
    closeDirPicker();
  }
}

function closeDirPicker() {
  const panel = document.getElementById('saveDirPanel');
  const trigger = document.getElementById('saveDirTrigger');
  if (!panel) return;
  panel.classList.add('hidden');
  delete panel.dataset.placement;
  if (trigger) trigger.classList.remove('open');
  document.removeEventListener('click', onDocClickClose);
  window.removeEventListener('resize', positionDirPanel);
  window.removeEventListener('scroll', positionDirPanel, true);
}

function onDocClickClose(e) {
  const picker = document.getElementById('saveDirPicker');
  const panel = document.getElementById('saveDirPanel');
  if (picker && picker.contains(e.target)) return;
  if (panel && panel.contains(e.target)) return;
  closeDirPicker();
}

function filterDirTree(kw) {
  const tree = document.getElementById('saveDirTree');
  if (tree) filterSaveTree(tree, kw);
}

function filterSaveTree(tree, keyword, emptyText) {
  filterKeywordTree(tree, keyword, {
    nodeSelector: '.dir-tree-node',
    labelSelector: ':scope > .dir-tree-row .dir-tree-label',
    toggleSelector: ':scope > .dir-tree-row > .dir-tree-toggle',
    emptyText
  });
}

function getReportPickerConfig(kind) {
  const map = {
    category: {
      pickerId: 'reportCategoryPicker',
      triggerId: 'reportCategoryTrigger',
      panelId: 'reportCategoryPanel',
      treeId: 'reportCategoryTree',
      textId: 'reportCategoryText',
      searchId: 'reportCategorySearch',
      data: REPORT_SAVE_CATEGORIES.map((c) => ({ id: c.id, name: c.name, kind: 'category' })),
      selectable: ['category'],
      empty: '没有匹配的分类',
    },
  };
  return map[kind];
}

function renderReportPicker(kind) {
  const cfg = getReportPickerConfig(kind);
  if (!cfg) return;
  const tree = document.getElementById(cfg.treeId);
  if (!tree) return;

  function walk(items, level, parentPath) {
    return items.map((it) => {
      const itemKind = it.kind || 'category';
      const path = parentPath.concat(it.name);
      const hasChildren = !!(it.children && it.children.length);
      const selectable = cfg.selectable.includes(itemKind);
      const stateCls = hasChildren ? 'expanded' : 'leaf';
      let html = '<div class="dir-tree-node ' + stateCls + '" data-id="' + escapeHTML(it.id) + '" data-kind="' + escapeHTML(itemKind) + '">';
      html += '<div class="dir-tree-row" data-selectable="' + (selectable ? '1' : '0') + '" data-path="' + escapeHTML(path.join(' / ')) + '" style="padding-left:' + (10 + (level - 1) * 18) + 'px">';
      html += hasChildren ? '<span class="dir-tree-toggle">▾</span>' : '<span class="dir-tree-toggle empty"></span>';
      html += '<span class="dir-tree-icon"></span>';
      html += '<span class="dir-tree-label">' + escapeHTML(it.name) + '</span>';
      html += '</div>';
      if (hasChildren) {
        html += '<div class="dir-tree-children">' + walk(it.children, level + 1, path) + '</div>';
      }
      html += '</div>';
      return html;
    }).join('');
  }

  tree.innerHTML = walk(cfg.data, 1, []);

  tree.onclick = function (e) {
    const toggle = e.target.closest('.dir-tree-toggle');
    const row = e.target.closest('.dir-tree-row');
    if (!row) return;
    const node = row.parentElement;
    const hasToggle = toggle && !toggle.classList.contains('empty');
    const selectable = row.dataset.selectable === '1';
    if (hasToggle && (toggle === e.target || !selectable)) {
      e.stopPropagation();
      toggleReportTreeNode(node, toggle);
      return;
    }
    if (!selectable) {
      const t = node.querySelector(':scope > .dir-tree-row > .dir-tree-toggle');
      if (t && !t.classList.contains('empty')) toggleReportTreeNode(node, t);
      return;
    }
    tree.querySelectorAll('.dir-tree-row.active').forEach((el) => el.classList.remove('active'));
    row.classList.add('active');
    document.getElementById(cfg.textId).textContent = row.dataset.path;
    closeReportPickers();
  };
}

function toggleReportTreeNode(node, toggle) {
  if (!node || !toggle) return;
  if (node.classList.contains('expanded')) {
    node.classList.remove('expanded');
    node.classList.add('collapsed');
    toggle.textContent = '▸';
  } else {
    node.classList.remove('collapsed');
    node.classList.add('expanded');
    toggle.textContent = '▾';
  }
}

function filterReportPicker(kind, kw) {
  const cfg = getReportPickerConfig(kind);
  const tree = cfg && document.getElementById(cfg.treeId);
  if (tree) filterSaveTree(tree, kw, cfg.empty);
}

function positionReportPicker(kind) {
  const cfg = getReportPickerConfig(kind);
  if (!cfg) return;
  const panel = document.getElementById(cfg.panelId);
  const trigger = document.getElementById(cfg.triggerId);
  if (!panel || !trigger) return;
  if (panel.parentElement !== document.body) {
    document.body.appendChild(panel);
  }
  const rect = trigger.getBoundingClientRect();
  panel.style.left = rect.left + 'px';
  panel.style.width = rect.width + 'px';
  const panelMax = 320;
  const spaceBelow = window.innerHeight - rect.bottom;
  if (spaceBelow < panelMax + 16 && rect.top > panelMax + 16) {
    panel.style.top = (rect.top - panelMax - 6) + 'px';
  } else {
    panel.style.top = (rect.bottom + 6) + 'px';
  }
}

function toggleReportPicker(e, kind) {
  e.stopPropagation();
  const cfg = getReportPickerConfig(kind);
  if (!cfg) return;
  const panel = document.getElementById(cfg.panelId);
  const trigger = document.getElementById(cfg.triggerId);
  if (!panel || !trigger) return;
  const willOpen = panel.classList.contains('hidden');
  closeDirPicker();
  closeReportPickers();
  if (!willOpen) return;
  activeReportPicker = kind;
  panel.classList.remove('hidden');
  trigger.classList.add('open');
  positionReportPicker(kind);
  window.addEventListener('resize', onReportPickerReposition);
  window.addEventListener('scroll', onReportPickerReposition, true);
  setTimeout(() => document.addEventListener('click', onDocClickCloseReportPicker), 0);
}

function onReportPickerReposition() {
  if (activeReportPicker) positionReportPicker(activeReportPicker);
}

function closeReportPickers() {
  ['category'].forEach((kind) => {
    const cfg = getReportPickerConfig(kind);
    if (!cfg) return;
    const panel = document.getElementById(cfg.panelId);
    const trigger = document.getElementById(cfg.triggerId);
    if (panel) panel.classList.add('hidden');
    if (trigger) trigger.classList.remove('open');
  });
  activeReportPicker = '';
  document.removeEventListener('click', onDocClickCloseReportPicker);
  window.removeEventListener('resize', onReportPickerReposition);
  window.removeEventListener('scroll', onReportPickerReposition, true);
}

function onDocClickCloseReportPicker(e) {
  const cfg = getReportPickerConfig(activeReportPicker);
  if (!cfg) return;
  const picker = document.getElementById(cfg.pickerId);
  const panel = document.getElementById(cfg.panelId);
  if (picker && picker.contains(e.target)) return;
  if (panel && panel.contains(e.target)) return;
  closeReportPickers();
}

function renderReportSavePickers() {
  ['category'].forEach((kind) => {
    const cfg = getReportPickerConfig(kind);
    const search = cfg ? document.getElementById(cfg.searchId) : null;
    if (search) search.value = '';
    renderReportPicker(kind);
  });
  document.getElementById('reportCategoryText').textContent = '销售经营';
}

function getCurrentResultTitle() {
  const visibleTitle = resultTitle && !resultCard.classList.contains('hidden') ? resultTitle.textContent.trim() : '';
  return visibleTitle || currentAnswerTitle || currentQuestionText || '智能问数分析报告';
}

const QUERY_BOARD_MODE_LABELS = {
  qa: "交互问数",
  analysis: "数据解读",
  attribution: "归因分析",
  trend: "趋势分析",
  comparison: "对比分析",
  template: "模板分析"
};

function cloneSerializableChartOption(dom) {
  if (!dom || typeof echarts === "undefined") return null;
  const instance = echarts.getInstanceByDom(dom);
  if (!instance) return null;
  try {
    return JSON.parse(JSON.stringify(instance.getOption()));
  } catch (error) {
    return null;
  }
}

function serializeResultNodeForBoard(node, chartOptions) {
  if (!node) return "";
  const clone = node.cloneNode(true);
  clone.classList.remove("hidden");
  const sourceCharts = Array.from(node.querySelectorAll(".chart-canvas, .report-chart-canvas"));
  const clonedCharts = Array.from(clone.querySelectorAll(".chart-canvas, .report-chart-canvas"));
  clonedCharts.forEach((chart, index) => {
    const chartOption = cloneSerializableChartOption(sourceCharts[index]);
    const chartIndex = chartOptions.length;
    chartOptions.push(chartOption);
    chart.innerHTML = "";
    chart.removeAttribute("_echarts_instance_");
    chart.classList.add("saved-query-chart");
    chart.dataset.savedChartIndex = String(chartIndex);
  });
  clone.querySelectorAll(".analysis-report-foot, .answer-action-bar, .result-table-actions, .chart-top-actions, .dashboard-asset-btn, .table-export-btn").forEach((item) => item.remove());
  clone.querySelectorAll("[onclick]").forEach((item) => item.removeAttribute("onclick"));
  clone.querySelectorAll("[id]").forEach((item) => item.removeAttribute("id"));
  return clone.outerHTML;
}

function captureCurrentHtmlResult() {
  const chartOptions = [];
  const content = [];
  if (currentAnswerMode === "qa") {
    content.push(serializeResultNodeForBoard(insightBox, chartOptions));
    if (chartResult && !chartResult.classList.contains("hidden")) {
      content.push(serializeResultNodeForBoard(chartResult, chartOptions));
    }
  } else {
    const sectionByMode = {
      analysis: analysisResult,
      attribution: attributionResult,
      trend: trendResult,
      comparison: comparisonResult,
      template: templateResult
    };
    content.push(serializeResultNodeForBoard(sectionByMode[currentAnswerMode], chartOptions));
  }
  return {
    mode: currentAnswerMode,
    modeLabel: QUERY_BOARD_MODE_LABELS[currentAnswerMode] || "智能问数",
    question: currentQuestionText,
    conclusion: aiConclusion?.textContent.trim() || "",
    contentHtml: content.filter(Boolean).join(""),
    chartOptions,
    chartView: currentResultView,
    savedAt: new Date().toLocaleString("zh-CN", { hour12: false })
  };
}

function getCurrentQueryBoardData(title) {
  const turn = questionTurns.get(currentChatMessage);
  const names = turn?.salesScope && salesPeriod(turn.salesScope, turn.sentAt).names || resultChartData.map(item => item.name);
  const values = resultChartData.map((item) => item.value);
  const firstValue = values[0] || 1;
  const lastValue = values[values.length - 1] || firstValue;
  const growth = ((lastValue - firstValue) / firstValue * 100).toFixed(1);
  const tags = Array.from(conclusionTags?.querySelectorAll("span") || []).map((item) => item.textContent.trim()).filter(Boolean);
  const querySnapshot = captureCurrentHtmlResult();
  return {
    boardEngine: "ai-html",
    viewType: "query-html",
    querySnapshot,
    title: title || getCurrentResultTitle(),
    meta: "来源：智能问数完整结果 · 当前版本 V1 · 版本生成：刚刚",
    kpis: [
      { label: "最新销售额（万元）", value: lastValue.toLocaleString("zh-CN"), delta: "+4.1% 环比", deltaCls: "up", primary: true },
      { label: "统计周期", value: `${values.length}个月`, delta: names[0] + "—" + names[5], deltaCls: "up" },
      { label: "累计增长", value: `${growth}%`, delta: `较${names[0]}增加 ${lastValue - firstValue} 万元`, deltaCls: "up" },
      { label: "最大环比增幅", value: "15.1%", delta: names[3] + "增长最明显", deltaCls: "warn" }
    ],
    trend: { months: names, values, forecast: [3370, 3490, 3620] },
    region: { names: ["上海", "江苏", "浙江", "安徽", "福建", "江西"], values: [1080, 760, 620, 340, 276, 172] },
    channel: [{ name: "线上直销", value: 41 }, { name: "直营网点", value: 29 }, { name: "经销商", value: 21 }, { name: "其他", value: 9 }],
    gauge: 92,
    customers: { names: ["上海伟业", "杭州凯越", "南京晨光", "苏州博远", "宁波海创", "合肥智达", "福州恒信", "南昌联盛", "无锡新科", "温州启航"], values: [320, 286, 264, 238, 216, 194, 176, 164, 152, 141] },
    productMix: {
      months: resultChartData.map((item) => item.name),
      series: [
        { name: "智能设备", values: [920, 980, 1040, 1160, 1240, 1280] },
        { name: "配件类", values: [760, 820, 850, 980, 1060, 1120] },
        { name: "服务类", values: [500, 560, 620, 750, 820, 848] }
      ]
    },
    insight: querySnapshot.conclusion || "当前结果已从智能问数保存，可在看板中继续查看对应分析内容。",
    tags: tags.length ? tags : ["连续增长", "4月增速明显", "6月达到峰值"]
  };
}

function saveCurrentResultAsBoard(button) {
  const boardTitle = getCurrentResultTitle();
  openSave("board", {
    boardTitle,
    boardData: getCurrentQueryBoardData(boardTitle),
    triggerButton: button || null
  });
}

function saveArchivedQueryResult(token, button) {
  const boardData = archivedQueryBoardData.get(token);
  if (!boardData) return;
  openSave("board", {
    boardTitle: boardData.title || "智能问数分析看板",
    boardData: cloneBoardDraft(boardData),
    triggerButton: button || null
  });
}

function persistQueryBoard(name, directory, boardData) {
  const payload = cloneBoardDraft(boardData || getCurrentQueryBoardData(name));
  payload.title = name;
  payload.boardEngine = "ai-html";
  payload.meta = "来源：问数结果保存 · 当前版本 V1 · 保存时间：" + new Date().toLocaleString("zh-CN", { hour12: false });
  AssetVersions.createBoard("b-query-" + Date.now(), name, directory, payload, "问数结果保存", "保存完整问数结果。");
  syncAssetReferences();
}

function updateBoardDraftStatus(section, run) {
  const result = run.result;
  const draft = result.boardDraft;
  const message = result.savedMessage;
  const base = result.saveBase;
  const stale = base ? !isCurrentDraft(base.key, base.version, base.revision)
    : !message && !isCurrentDraft(run.reference?.key, draft.sourceVersion, draft.baseRevision);
  const locked = Boolean(message && !base);
  section.classList.toggle("is-saved", Boolean(message));
  section.querySelector(".board-draft-head p").textContent = message || "基于《" + draft.title + "》V" + draft.sourceVersion + " · " +
    (result.superseded ? "已合并到后续草稿" : stale ? "草稿已过期" : "未保存草稿");
  section.querySelector(".board-draft-status span:last-child").textContent =
    result.superseded ? "本轮调整未单独保存，请查看后续草稿。" : stale ? "看板已变化，请重新引用后调整。" :
    message && base ? `可继续保存至原看板 V${base.version}，也可另存为新看板` :
    message || "默认更新 V" + draft.sourceVersion + "，也可保存为新版本或另存为新看板。";
  const button = section.querySelector(".board-draft-foot button");
  button.classList.toggle("hidden", Boolean(result.superseded));
  button.classList.toggle("is-saved", locked);
  button.disabled = Boolean(locked || stale || result.superseded);
  button.querySelector("span").textContent = locked ? "已保存" : stale ? "草稿已过期" : "保存看板";
}

function openBoardDraftSave(run, button) {
  const draft = run?.result?.boardDraft;
  if (!draft || !run.reference || run.result.superseded || (run.result.savedKey && !run.result.saveBase)) return;
  const base = run.result.saveBase || { key: run.reference.key, name: draft.title, category: draft.directory, kind: "board",
    version: draft.sourceVersion, revision: draft.baseRevision };
  const summary = draft.changeLabels.join("、") || "调整看板展示配置";
  AssetSave.open(base, summary, options => {
    const { baseRevision, sourceVersion, changeLabels, ...snapshot } = draft;
    const item = AssetVersions.save(base, snapshot, { ...options, historyKey: run.result.historyKey, source: "智能问数修改", summary });
    finishAssetSave(item, base.key, options, run.result);
    updateBoardDraftStatus(button.closest(".board-draft-section"), run);
  });
}

function saveBoardDraft(button) {
  openBoardDraftSave(activeBoardDraftRun, button);
}

function saveArchivedBoardDraft(token, button) {
  openBoardDraftSave(archivedBoardDraftRuns.get(token), button);
}

function openSave(type, options = {}) {
  closeDrawer();
  closeModal();
  currentSaveType = type || "";
  currentDashboardAssetType = options.assetType === "table" ? "table" : "chart";
  activeDashboardAssetButton = type === "dashboard" ? (options.triggerButton || null) : null;
  activeBoardSaveButton = type === "board" ? (options.triggerButton || null) : null;
  currentBoardSaveData = type === "board" ? (options.boardData || null) : null;
  modalMask.classList.remove("hidden");
  saveModal.classList.remove("hidden");

  const title = document.getElementById("saveTitle");
  const sub = document.getElementById("saveSub");
  const dashMode = document.getElementById("saveModeDashboard");
  const otherMode = document.getElementById("saveModeOther");
  const reportMode = document.getElementById("saveModeReport");
  const saveConfirmButton = document.getElementById("saveConfirmButton");
  if (saveConfirmButton) { saveConfirmButton.dataset.sqIcon = "add"; saveConfirmButton.textContent = "确认添加"; }
  if (type === "dashboard" || type === "board") {
    const isBoardSave = type === "board";
    const assetLabel = currentDashboardAssetType === "table" ? "表格" : "图表";
    title.textContent = isBoardSave ? "保存到我的看板" : "添加到我的仪表盘";
    sub.textContent = isBoardSave ? "将当前完整问数结果保存为可继续引用修改的 AI 看板" : `填写${assetLabel}名称并选择保存目录`;
    dashMode.classList.remove("hidden");
    otherMode.classList.add("hidden");
    if (reportMode) reportMode.classList.add("hidden");
    document.getElementById("saveInputNameLabel").textContent = isBoardSave ? "看板名称" : `${assetLabel}名称`;
    document.getElementById("saveInputName").value = isBoardSave ? (options.boardTitle || getCurrentResultTitle()) : (options.assetTitle || `当前${assetLabel}`);
    document.querySelector("#saveModeDashboard .field:nth-child(2) > label").textContent = isBoardSave ? "我的看板目录" : "保存目录";
    document.getElementById("saveDirText").textContent = isBoardSave ? "销售经营" : (DashboardAssets.flatten().find((node) => node.id === "n1-1")?.path || DashboardAssets.flatten()[0]?.path || "");
    document.getElementById("saveDirText").dataset.directoryId = isBoardSave ? "" : (DashboardAssets.flatten().find((node) => node.id === "n1-1")?.id || DashboardAssets.flatten()[0]?.id || "");
    if (saveConfirmButton) {
      saveConfirmButton.dataset.sqIcon = isBoardSave ? "save" : "add";
      saveConfirmButton.textContent = isBoardSave ? "确认保存" : "确认添加";
    }
    renderDirTree();
    return;
  }

  // 其他类型保留原有结构
  dashMode.classList.add("hidden");
  otherMode.classList.toggle("hidden", type === "report");
  if (reportMode) reportMode.classList.toggle("hidden", type !== "report");
  const tip = document.getElementById("saveTip");
  const field1 = document.getElementById("saveField1");
  const field2 = document.getElementById("saveField2");
  const input1 = document.getElementById("saveInput1");
  const input2 = document.getElementById("saveInput2");
  const desc = document.getElementById("saveDesc");

  if (type === "board") {
    title.textContent = "添加到我的看板";
    sub.textContent = "AI 已推荐看板和布局位置";
    tip.textContent = "AI 建议将该图表添加到「销售经营看板」的「区域销售趋势」区域，并放置在第一行右侧位置。";
    field1.textContent = "选择看板";
    field2.textContent = "添加区域";
    input1.value = "销售经营看板";
    input2.value = "区域销售趋势 / 第一行右侧";
    desc.value = "作为区域销售趋势组件展示，图表尺寸建议为中等。";
    return;
  }

  if (type === "report") {
    title.textContent = "新建报告";
    sub.textContent = "文件内容将保存为一份新报告";
    if (saveConfirmButton) saveConfirmButton.textContent = "确认新建";
    document.getElementById("reportNewName").value = "2026年5月销售分析月报";
    renderReportSavePickers();
  }
}

function closeModal() {
  modalMask.classList.add("hidden");
  saveModal.classList.add("hidden");
  feedbackModal.classList.add("hidden");
  deleteModal.classList.add("hidden");
  uploadModal.classList.add("hidden");
  if (typeof closeDirPicker === "function") closeDirPicker();
  if (typeof closeReportPickers === "function") closeReportPickers();
  activeDashboardAssetButton = null;
  activeBoardSaveButton = null;
  currentBoardSaveData = null;
}

function saveSuccess() {
  if (currentSaveType === "board") {
    const name = (document.getElementById("saveInputName").value || "").trim();
    const directory = (document.getElementById("saveDirText").textContent || "").trim();
    if (!name) {
      showToast("请填写看板名称");
      return;
    }
    if (!directory) {
      showToast("请选择我的看板目录");
      return;
    }
    if (AssetSave.run(() => persistQueryBoard(name, directory, currentBoardSaveData)) === false) return;
    if (activeBoardSaveButton) {
      const label = activeBoardSaveButton.querySelector("span");
      if (label) label.textContent = "再次保存";
    }
    closeModal();
    showToast(`“${name}”已保存到我的看板，并生成版本 V1`);
    return;
  }
  if (currentSaveType === "dashboard") {
    const assetLabel = currentDashboardAssetType === "table" ? "表格" : "图表";
    const name = (document.getElementById("saveInputName").value || "").trim();
    const directory = (document.getElementById("saveDirText").textContent || "").trim();
    if (!name) {
      showToast(`请填写${assetLabel}名称`);
      return;
    }
    if (!directory) {
      showToast("请选择保存目录");
      return;
    }
    const selectedDirectoryId = document.getElementById("saveDirText").dataset.directoryId;
    const targetDirectory = DashboardAssets.flatten().find((node) => node.id === selectedDirectoryId);
    if (!targetDirectory) {
      showToast("保存目录已变更，请重新选择");
      return;
    }
    const asset = captureDashboardAsset(name, targetDirectory.id);
    if (!asset) {
      showToast("当前图表或表格尚未就绪，请等待结果展示后添加");
      return;
    }
    DashboardAssets.add(asset);
    if (activeDashboardAssetButton) {
      activeDashboardAssetButton.classList.add("is-added");
      activeDashboardAssetButton.disabled = true;
      const label = activeDashboardAssetButton.querySelector(".asset-action-label");
      if (label) label.textContent = "已添加";
    }
    closeModal();
    showToast(`“${name}”已添加到我的仪表盘`);
    return;
  }
  if (currentSaveType === "report") {
    const name = (document.getElementById("reportNewName").value || "").trim();
    const category = (document.getElementById("reportCategoryText").textContent || "").trim();
    if (!name) {
      showToast("请填写报告名称");
      return;
    }
    if (!category) {
      showToast("请选择所属分类");
      return;
    }
  }
  const successMessage = currentSaveType === "report"
    ? "报告已新建，可在我的报告中查看"
    : "已添加成功，内容保留来源标识";
  closeModal();
  showToast(successMessage);
}

function exportAction(type) {
  hideExport();
  if (type === "word") {
    exportWordReport(lastWordExportScope);
    return;
  }
  const exportLabelMap = {
    pdf: "导出 PDF"
  };
  window.AuditStore?.output(questionTurns.get(lastWordExportScope), (lastWordExportScope?.querySelector(".result-title h3")?.textContent || "问数结果") + ".pdf");
  showToast(`${exportLabelMap[type] || "导出"}已开始`);
}

function hideInlineAnalysisExportMenu() {
  if (!inlineAnalysisExportMenu) return;
  inlineAnalysisExportMenu.classList.add("hidden");
}

function toggleInlineAnalysisExport(event) {
  if (!inlineAnalysisExportMenu || !inlineAnalysisExportTrigger) return;
  event.stopPropagation();
  const isOpen = !inlineAnalysisExportMenu.classList.contains("hidden");
  if (isOpen) {
    hideInlineAnalysisExportMenu();
    return;
  }

  const triggerRect = event.currentTarget?.getBoundingClientRect?.()
    || inlineAnalysisExportTrigger.getBoundingClientRect();
  const panelRect = inlineAnalysisPanel?.getBoundingClientRect?.();
  if (triggerRect && panelRect) {
    inlineAnalysisExportMenu.style.right = "auto";
    inlineAnalysisExportMenu.style.bottom = "auto";
    inlineAnalysisExportMenu.classList.remove("hidden");
    inlineAnalysisExportMenu.style.visibility = "hidden";
    const menuRect = inlineAnalysisExportMenu.getBoundingClientRect();
    const menuWidth = menuRect.width || inlineAnalysisExportMenu.scrollWidth || 0;
    const menuHeight = menuRect.height || inlineAnalysisExportMenu.scrollHeight || 0;
    inlineAnalysisExportMenu.style.visibility = "";
    inlineAnalysisExportMenu.classList.add("hidden");

    const left = Math.min(
      Math.max(8, triggerRect.left - panelRect.left),
      Math.max(8, panelRect.width - menuWidth - 8)
    );
    let top = triggerRect.top - panelRect.top - menuHeight - 8;
    if (top < 8) {
      top = triggerRect.bottom - panelRect.top + 8;
    }

    inlineAnalysisExportMenu.style.left = `${left}px`;
    inlineAnalysisExportMenu.style.top = `${top}px`;
  }

  inlineAnalysisExportMenu.classList.remove("hidden");
}

function exportAnalysisAction(type) {
  const exportLabelMap = {
    pdf: "导出 PDF",
    word: "导出 Word"
  };
  hideInlineAnalysisExportMenu();
  showToast(`数据解读${exportLabelMap[type] || "导出"}已开始`);
}

function toggleExport(event) {
  if (!exportMenu) return;
  event.stopPropagation();
  hideInlineAnalysisExportMenu();
  hideChartContextMenu();
  hideAddMenu();
  hideAskMenu();

  const triggerBtn = event.currentTarget;
  const archivedRoot = triggerBtn?.closest?.(".archived-message");
  const currentRoot = triggerBtn?.closest?.(".current-chat-message");
  lastWordExportScope = archivedRoot || currentRoot || document.querySelector(".current-chat-message");

  const isOpen = !exportMenu.classList.contains("hidden");
  if (isOpen) {
    hideExport();
    return;
  }

  const triggerRect = event.currentTarget?.getBoundingClientRect?.() || exportTrigger?.getBoundingClientRect?.();
  if (triggerRect) {
    exportMenu.classList.remove("hidden");
    exportMenu.style.visibility = "hidden";
    const menuWidth = exportMenu.getBoundingClientRect().width || exportMenu.scrollWidth || 0;
    exportMenu.style.visibility = "";
    exportMenu.classList.add("hidden");
    const left = Math.min(
      Math.max(8, triggerRect.right - menuWidth),
      window.innerWidth - menuWidth - 8
    );
    exportMenu.style.left = `${left}px`;
    exportMenu.style.top = `${triggerRect.bottom + 8}px`;
  }
  exportMenu.classList.remove("hidden");
}

function hideExport() {
  if (!exportMenu) return;
  exportMenu.classList.add("hidden");
}

function hideAddMenu() {
  if (!addMenu) return;
  addMenu.classList.add("hidden");
}

function hideAskMenu() {
  if (!askMenu) return;
  askMenu.classList.add("hidden");
}

function positionDropdownMenu(menu, trigger) {
  if (!menu || !trigger) return;
  const triggerRect = trigger.getBoundingClientRect();
  menu.classList.remove("hidden");
  menu.style.visibility = "hidden";
  menu.style.maxHeight = "";
  const menuRect = menu.getBoundingClientRect();
  const menuWidth = menuRect.width || menu.scrollWidth || 0;
  const menuHeight = menuRect.height || menu.scrollHeight || 0;
  menu.style.visibility = "";
  menu.classList.add("hidden");

  const margin = 8;
  const gap = 8;
  const left = Math.min(
    Math.max(margin, triggerRect.right - menuWidth),
    window.innerWidth - menuWidth - margin
  );
  menu.style.left = `${left}px`;

  const spaceBelow = window.innerHeight - triggerRect.bottom - margin;
  const spaceAbove = triggerRect.top - margin;
  let top;
  let cappedHeight = "";
  if (menuHeight + gap <= spaceBelow) {
    top = triggerRect.bottom + gap;
  } else if (menuHeight + gap <= spaceAbove) {
    top = triggerRect.top - gap - menuHeight;
  } else if (spaceAbove >= spaceBelow) {
    cappedHeight = `${Math.max(spaceAbove - gap, 120)}px`;
    top = margin;
  } else {
    cappedHeight = `${Math.max(spaceBelow - gap, 120)}px`;
    top = triggerRect.bottom + gap;
  }
  menu.style.top = `${top}px`;
  if (cappedHeight) {
    menu.style.maxHeight = cappedHeight;
    menu.style.overflowY = "auto";
  } else {
    menu.style.maxHeight = "";
    menu.style.overflowY = "";
  }
}

function toggleAddMenu(event) {
  if (!addMenu) return;
  event.stopPropagation();
  hideExport();
  hideAskMenu();
  hideInlineAnalysisExportMenu();
  hideChartContextMenu();
  hideSideMenus();
  const isOpen = !addMenu.classList.contains("hidden");
  if (isOpen) {
    hideAddMenu();
    return;
  }
  positionDropdownMenu(addMenu, event.currentTarget);
  addMenu.classList.remove("hidden");
}

let followupSource = null;
function toggleAskMenu(event) {
  if (!askMenu) return;
  event.stopPropagation();
  hideExport();
  hideAddMenu();
  hideInlineAnalysisExportMenu();
  hideChartContextMenu();
  hideSideMenus();
  const isOpen = !askMenu.classList.contains("hidden");
  if (isOpen) {
    hideAskMenu();
    return;
  }
  followupSource = questionTurns.get(event.currentTarget.closest(".chat-message"));
  positionDropdownMenu(askMenu, event.currentTarget);
  askMenu.classList.remove("hidden");
}

const followupActionPresets = {
  free: { prefill: "", action: "qa" },
  interpret: { prefill: "对这6个月的销售趋势进行整体解读分析", action: "analysis" },
  attribution: { prefill: "对4月异常增长进行归因分析", action: "attribution" },
  trend: { prefill: "预测未来3个月的销售趋势", action: "trend" },
  comparison: { prefill: "请根据我上传的数据，进行对比分析", action: "comparison" },
  template: { prefill: "请生成 5 月份销售分析月报", action: "template" }
};

const FOLLOWUP_PREFIXES = {
  analysis: "数据解读：",
  attribution: "归因分析：",
  trend: "趋势分析：",
  comparison: "对比分析：",
  template: "模板分析："
};
const FOLLOWUP_PLACEHOLDERS = {
  analysis: "请输入您要数据解读的要求，例如解读范围、解读关键点等",
  attribution: "请输入您要归因分析的要求，例如归因维度、关注的异常点等",
  trend: "请输入您要趋势分析的要求，例如预测周期、关注指标等",
  comparison: "请输入您要对比分析的要求，例如对比维度、关注的差异点等",
  template: "请输入您要模板分析的要求，例如套用模板的范围、目标月份等"
};

function askFollowup(type) {
  hideAskMenu();
  const preset = followupActionPresets[type];
  if (!preset) return;
  const baseTitle = followupSource?.answerTitle || resultTitle?.textContent?.trim() || currentAnswerTitle || "当前问题";
  const source = followupSource?.salesScope ? { salesScope: { ...followupSource.salesScope } } : null;
  setFollowupContext({ title: baseTitle, action: preset.action, prefill: preset.prefill, source });
}

function setFollowupContext(ctx) {
  const action = ctx.action || "qa";
  pendingFollowupContext = { title: ctx.title, action, source: ctx.source };
  syncSkillInputMode();
  if (followupChipTitle) followupChipTitle.textContent = ctx.title;
  followupContextChip?.classList.remove("hidden");
  const prefixText = FOLLOWUP_PREFIXES[action];
  if (followupPrefix) {
    if (prefixText) {
      followupPrefix.textContent = prefixText;
      followupPrefix.classList.remove("hidden");
    } else {
      followupPrefix.textContent = "";
      followupPrefix.classList.add("hidden");
    }
  }
  if (questionInput) {
    const customPlaceholder = FOLLOWUP_PLACEHOLDERS[action];
    const placeholder = customPlaceholder || SKILL_DEFINITIONS[selectedSkillKey]?.placeholder || BASE_QUESTION_PLACEHOLDER;
    questionInput.dataset.placeholder = placeholder;
    questionInput.setAttribute("aria-placeholder", placeholder);
    questionInput.classList.toggle("has-followup-prefix", Boolean(prefixText));
    setQuestionEditorContent(ctx.prefill || "");
    focusQuestionComposer();
    placeQuestionCaretAtEnd();
    handleQuestionInput();
  }
  suggestPop?.classList.add("hidden");
  questionInput?.scrollIntoView({ behavior: "smooth", block: "center" });
}

function clearFollowupContext() {
  pendingFollowupContext = null;
  followupContextChip?.classList.add("hidden");
  if (followupChipTitle) followupChipTitle.textContent = "";
  if (followupPrefix) {
    followupPrefix.textContent = "";
    followupPrefix.classList.add("hidden");
  }
  if (questionInput) {
    questionInput.classList.remove("has-followup-prefix");
    syncSkillQuestionPlaceholder();
  }
  syncSkillInputMode();
}

function startTrendAnalysis() {
  if (isAnswering) {
    showToast("当前正在生成回答，稍后再试");
    return;
  }
  if (replayingHistory) return;
  closeQuestionEditor();
  archiveCurrentMessageIfNeeded();
  const baseTitle = resultTitle?.textContent?.trim() || currentAnswerTitle || "当前问题";
  currentQuestionText = `基于"${baseTitle}"预测未来3个月的销售趋势`;
  currentAnswerTitle = `${baseTitle}-趋势分析`;
  showToast("正在生成趋势分析");
  startAnswerSimulation({
    mode: "trend",
    questionText: currentQuestionText,
    answerTitle: currentAnswerTitle
  });
}

function readQuestionClipboardFiles(data) {
  const items = Array.from(data.items || []);
  const itemFiles = items.filter((item) => item.kind === "file").map((item) => item.getAsFile()).filter(Boolean);
  // items 和 files 常指向同一批文件，只取一份，且仅对本次粘贴去重。
  const candidates = itemFiles.length ? itemFiles : Array.from(data.files || []);
  const seen = new Set();
  return candidates.filter((file) => {
    const key = JSON.stringify([file.name, file.size, file.type, file.lastModified]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function readQuestionClipboardText(data) {
  const plain = data.getData("text/plain");
  if (plain) return plain;
  const html = data.getData("text/html");
  if (!html) return "";
  // template 内容保持惰性，仅提取文字，不加载复制来源的图片或框架。
  const template = document.createElement("template");
  template.innerHTML = html;
  const read = (node) => {
    if (node.nodeType === 3) return node.textContent;
    if (node.nodeType !== 1 || /^(IMG|SCRIPT|STYLE|META|LINK|IFRAME|OBJECT|SVG|NOSCRIPT)$/.test(node.tagName)) return "";
    if (node.tagName === "BR") return "\n";
    const text = Array.from(node.childNodes, read).join("");
    return /^(P|DIV|LI|TR|H[1-6]|BLOCKQUOTE|PRE)$/.test(node.tagName) ? `${text}\n` : text;
  };
  return Array.from(template.content.childNodes, read).join("").replace(/\n{3,}/g, "\n\n").replace(/^\n|\n$/g, "");
}

function handleQuestionPaste(event) {
  // 阻止 contenteditable 将 HTML 或图片直接插入问题正文。
  event.preventDefault();
  const data = event.clipboardData;
  if (!data) { showToast("无法读取剪贴板，请使用图片或附件按钮选择文件"); return; }
  const target = captureQuestionInsertTarget();
  const files = readQuestionClipboardFiles(data);
  const hasFileData = files.length || Array.from(data.types || []).includes("Files")
    || Array.from(data.items || []).some((item) => item.kind === "file");
  const html = data.getData("text/html");
  let text = readQuestionClipboardText(data);
  if (files.length) {
    // 某些复制来源还会提供同一文件的名称或本地路径，不把它再次写入正文。
    text = text.split(/\r?\n/).filter((line) => {
      const value = line.trim();
      return !files.some((file) => value === file.name || ((/^(file:\/\/|[a-z]:[\\/]|\\\\)/i.test(value)) && value.replace(/\\/g, "/").split("/").pop() === file.name));
    }).join("\n");
    if (!text.trim()) text = "";
    if (isAnswering || replayingHistory || hasPendingQueryConfirmation()) {
      showToast("当前对话暂不能添加附件，请在本轮完成后粘贴");
    } else {
      const accepted = (fileUploadInput.accept || "").toLowerCase().split(",").map((value) => value.trim());
      let rejected = 0;
      files.forEach((file) => {
        const image = file.type.startsWith("image/") || /\.(png|jpe?g|gif|webp|bmp|svg|avif|ico|tiff?|heic)$/i.test(file.name);
        const ext = file.name.match(/\.[^.]+$/)?.[0].toLowerCase();
        if (!image && !accepted.includes(ext)) { rejected += 1; return; }
        handleUploadSelected(image ? "image" : "file", file);
      });
      if (rejected) showToast(`${rejected} 个文件格式暂不支持，请选择图片或支持的附件格式`);
    }
  } else if (hasFileData) {
    text = "";
    showToast("无法读取剪贴板文件，请使用图片或附件按钮选择上传");
  } else if (html && /<img\b/i.test(html)) {
    showToast("未获取到图片文件，请复制图片本身或使用图片按钮上传");
  }
  if (text) insertQuestionAtCaret(text, target);
  else {
    questionInput.focus({ preventScroll: true });
    rememberQuestionSelection();
    suggestPop?.classList.add("hidden");
  }
}

if (questionInput) {
  questionInput.addEventListener("click", selectEmptySkillVariable);
  document.addEventListener("selectionchange", () => {
    if (document.activeElement === questionInput) rememberQuestionSelection();
  });
  questionInput.addEventListener("blur", rememberQuestionSelection);
  questionInput.addEventListener("input", handleQuestionInput);
  questionInput.addEventListener("paste", handleQuestionPaste);
  questionInput.addEventListener("focus", () => {
    if (readQuestionEditorText()) handleQuestionInput();
  });
  questionInput.addEventListener("keydown", (event) => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      suggestPop?.classList.add("hidden");
      handleSendClick(true);
    }
  });
}

(function bindSuggestPopReposition() {
  const inputCard = document.querySelector(".input-card");
  if (!inputCard || !suggestPop) return;
  const reposition = () => {
    if (suggestPop.classList.contains("hidden")) return;
    positionSuggestPop();
  };
  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(reposition);
    ro.observe(inputCard);
  }
  window.addEventListener("resize", reposition);
})();

document.addEventListener("click", (event) => {
  if (!event.target.closest("#suggestPop") && !event.target.closest("#questionInput")) {
    suggestPop?.classList.add("hidden");
  }
  if (!event.target.closest("#exportMenu") && !event.target.closest("#exportTrigger")) {
    hideExport();
  }
  if (!event.target.closest("#addMenu")) {
    hideAddMenu();
  }
  if (!event.target.closest("#askMenu")) {
    hideAskMenu();
  }
  if (!event.target.closest("#inlineAnalysisExportMenu") && !event.target.closest("#inlineAnalysisExportTrigger")) {
    hideInlineAnalysisExportMenu();
  }
  if (!event.target.closest(".side-context-menu")) {
    hideSideMenus();
  }
  if (!event.target.closest("#chartContextMenu")) {
    hideChartContextMenu();
  }
  if (!event.target.closest("#themeSelectDropdown")) {
    closeThemeDropdown();
  }
  if (!event.target.closest("#skillSelectWrap")) {
    closeSkillPicker();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeSkillPicker();
});

if (modalMask) {
  modalMask.addEventListener("click", closeModal);
}


if (imageUploadInput) {
  imageUploadInput.addEventListener("change", (event) => {
    Array.from(event.target.files || []).forEach((file) => handleUploadSelected("image", file));
    event.target.value = "";
  });
}

if (fileUploadInput) {
  fileUploadInput.addEventListener("change", (event) => {
    Array.from(event.target.files || []).forEach((file) => handleUploadSelected("file", file));
    event.target.value = "";
  });
}

skillPicker?.querySelector(".skill-picker-list")?.addEventListener("click", (event) => {
  const option = event.target.closest(".skill-option[data-skill]");
  if (!option) return;
  selectSkill(option.dataset.skill, event);
});

hydrateSkillsFromAdminStore();
window.addEventListener('storage', (event) => {
  if (event.key === window.SkillCatalogStore?.key) hydrateSkillsFromAdminStore();
});
syncSkillPickerSelection();
syncSkillQuestionPlaceholder();
syncQuestionEditorEmptyState();

if (attachmentPreviewList) {
  new MutationObserver(syncComposerSendButton).observe(attachmentPreviewList, { childList: true });
}

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const text = chip.textContent.trim();
    if (!text) return;
    const currentText = readQuestionEditorText();
    if (questionInput.querySelector("[data-sql-param]")) insertQuestionAtCaret(" " + text, null);
    else setQuestionEditorContent(currentText ? `${currentText} ${text}` : text);
    focusQuestionComposer();
    placeQuestionCaretAtEnd();
    handleQuestionInput();
  });
});

// ==================== Word 导出 ====================
function exportWordReport(scope) {
  try {
    const root = (scope && scope.nodeType === 1)
      ? scope
      : document.querySelector(".current-chat-message");
    if (!root) {
      showToast("未找到可导出的对话内容");
      return;
    }
    showToast("Word 报告生成中…");
    setTimeout(() => {
      try {
        const mode = wordDetectMode(root);
        const title = wordExtractTitle(root);
        const html = wordBuildReportHTML(root, mode, title);
        const filename = wordSafeFilename(`${title}_${wordModeLabel(mode)}_${wordTimestampForFile()}.doc`);
        wordTriggerDownload(html, filename);
        window.AuditStore?.output(questionTurns.get(root), filename);
        showToast("Word 报告已导出");
      } catch (err) {
        console.error("[Word 导出] 失败：", err);
        showToast("Word 导出失败，请稍后重试");
      }
    }, 80);
  } catch (err) {
    console.error("[Word 导出] 失败：", err);
    showToast("Word 导出失败，请稍后重试");
  }
}

function wordDetectMode(root) {
  const candidates = [
    ["template", ".template-report-section"],
    ["comparison", ".comparison-report-section"],
    ["trend", ".trend-report-section"],
    ["attribution", ".attribution-report-section"],
    ["analysis", ".analysis-report-section"]
  ];
  for (const [mode, sel] of candidates) {
    const el = root.querySelector(sel);
    if (el && !el.classList.contains("hidden")) return mode;
  }
  return "qa";
}

function wordModeLabel(mode) {
  const labels = {
    qa: "数据问答",
    analysis: "数据分析报告",
    attribution: "归因分析报告",
    trend: "趋势分析报告",
    comparison: "对比分析报告",
    template: "月度分析报告"
  };
  return labels[mode] || "数据问答";
}

function wordExtractTitle(root) {
  const titleEl = root.querySelector(".result-title h2") || root.querySelector("h2");
  const t = titleEl?.textContent?.trim();
  if (t) return t;
  const bubble = root.querySelector(".bubble.user");
  return bubble?.textContent?.trim() || currentAnswerTitle || "智能问数报告";
}

function wordExtractMetaText(root) {
  const meta = root.querySelector(".result-title p");
  return meta?.textContent?.trim() || "";
}

function wordEsc(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wordSafeFilename(name) {
  return String(name).replace(/[\\/:*?"<>|]/g, "_").slice(0, 180);
}

function wordTimestampForFile() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
}

function wordExportTimeText() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function wordTriggerDownload(html, filename) {
  const preamble = "<!DOCTYPE html>\uFEFF";
  const blob = new Blob([preamble + html], { type: "application/msword;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function wordCanvasToImage(canvasDom) {
  if (!canvasDom || typeof echarts === "undefined") return "";
  try {
    const inst = echarts.getInstanceByDom(canvasDom);
    if (!inst) return "";
    return inst.getDataURL({ type: "png", pixelRatio: 1.5, backgroundColor: "#ffffff" });
  } catch (e) {
    console.warn("[Word 导出] 图表转图失败：", e);
    return "";
  }
}

function wordChartImageHTML(canvasDom, widthCm = 14) {
  const dataUrl = wordCanvasToImage(canvasDom);
  if (!dataUrl) return "";
  const widthPx = Math.round(widthCm * 37.8);
  return `<p style="text-align:center;margin:8pt 0;"><img src="${dataUrl}" width="${widthPx}" style="width:${widthCm}cm;border:0.75pt solid #e5e7eb;"/></p>`;
}

function wordCleanTable(tableEl) {
  if (!tableEl) return "";
  const clone = tableEl.cloneNode(true);
  clone.removeAttribute("class");
  clone.removeAttribute("style");
  clone.querySelectorAll("svg").forEach((s) => s.remove());
  clone.querySelectorAll("*").forEach((el) => {
    el.removeAttribute("class");
    if (el.hasAttribute("style")) {
      const keep = el.getAttribute("style").split(";")
        .filter((s) => /text-align|color|background|font-weight/i.test(s))
        .join(";");
      if (keep) el.setAttribute("style", keep);
      else el.removeAttribute("style");
    }
  });
  // 给所有 td/th 加边框样式
  clone.querySelectorAll("th").forEach((th) => {
    th.setAttribute("style", "background:#f1f5f9;color:#1f2937;padding:6pt 8pt;border:0.75pt solid #cbd5e1;text-align:left;font-weight:600;");
  });
  clone.querySelectorAll("td").forEach((td) => {
    const isNum = td.textContent.trim().match(/^[+-]?[0-9,.\u00a0\s]+(%|pp|万|元|个|单)?\s*[▲▼]?$/);
    const align = isNum ? "right" : "left";
    let extra = "";
    const text = td.textContent || "";
    if (text.includes("▲") || /\+\d/.test(text)) extra = "color:#15803d;font-weight:600;";
    else if (text.includes("▼") || /^-\d/.test(text.trim())) extra = "color:#b91c1c;font-weight:600;";
    td.setAttribute("style", `padding:6pt 8pt;border:0.75pt solid #e2e8f0;text-align:${align};${extra}`);
  });
  clone.setAttribute("style", "border-collapse:collapse;width:100%;font-size:10.5pt;margin:8pt 0;");
  return clone.outerHTML;
}

function wordSectionTitle(text) {
  return `<h2 style="font-size:13pt;color:#0f172a;margin:18pt 0 8pt;font-weight:700;">${wordEsc(text)}</h2>`;
}

function wordSubTitle(text) {
  return `<h3 style="font-size:11.5pt;color:#1f2937;margin:12pt 0 6pt;font-weight:600;">${wordEsc(text)}</h3>`;
}

function createSectionCounter() {
  const cnNumbers = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三", "十四"];
  let index = 0;
  return {
    next: (title) => {
      index += 1;
      const cn = cnNumbers[index] || String(index);
      return wordSectionTitle(`${cn}、${title}`);
    },
    fixed: (title) => wordSubTitle(title)
  };
}

function wordParagraph(text) {
  if (!text) return "";
  return `<p style="font-size:10.5pt;line-height:1.7;color:#374151;margin:6pt 0;">${wordEsc(text)}</p>`;
}

function wordTagsRow(tags) {
  if (!tags || !tags.length) return "";
  const theme = getSmartQueryChartTheme();
  const items = tags.map((t) =>
    `<span style="display:inline-block;padding:2pt 8pt;margin:0 4pt 4pt 0;background:${theme.primarySoft};color:${theme.primary};font-size:9.5pt;border-radius:10pt;">${wordEsc(t)}</span>`
  ).join("");
  return `<p style="margin:6pt 0;">${items}</p>`;
}

function wordList(items, opts = {}) {
  const arr = items.filter(Boolean);
  if (!arr.length) return "";
  const tag = opts.ordered ? "ol" : "ul";
  const lis = arr.map((it) => `<li style="font-size:10.5pt;line-height:1.7;color:#374151;margin-bottom:3pt;">${wordEsc(it)}</li>`).join("");
  return `<${tag} style="margin:6pt 0 6pt 18pt;padding:0;">${lis}</${tag}>`;
}

// ============== 各通用区块提取 ==============
function wordRenderInsight(root, counter) {
  const insightBox = root.querySelector(".insight-box");
  if (!insightBox || insightBox.classList.contains("hidden")) return "";
  const conclusion = root.querySelector(".insight-box > p, #aiConclusion")?.textContent?.trim();
  if (!conclusion) return "";
  let html = "";
  html += counter ? counter.next("核心结论") : wordSectionTitle("一、核心结论");
  html += wordParagraph(conclusion);
  const tagsBox = root.querySelector(".insight-box .tag-row");
  if (tagsBox && !tagsBox.classList.contains("hidden")) {
    const tags = Array.from(tagsBox.querySelectorAll("span")).map((s) => s.textContent.trim()).filter(Boolean);
    html += wordTagsRow(tags);
  }
  return html;
}

function wordRenderTable(root, counter) {
  const tableWrap = root.querySelector(".inline-table");
  if (!tableWrap || tableWrap.classList.contains("hidden")) return "";
  const table = tableWrap.querySelector("table");
  if (!table) return "";
  let html = "";
  html += counter ? counter.next("数据明细") : wordSectionTitle("二、数据明细");
  html += wordCleanTable(table);
  return html;
}

function wordRenderMainChart(root, counter) {
  const chartCard = root.querySelector(".chart-card");
  if (!chartCard || chartCard.classList.contains("hidden")) return "";
  const canvas = chartCard.querySelector(".chart-canvas");
  const img = wordChartImageHTML(canvas);
  if (!img) return "";
  let html = "";
  html += counter ? counter.next("可视化图表") : wordSectionTitle("三、可视化图表");
  const chartTitle = chartCard.querySelector(".chart-top h3")?.textContent?.trim();
  if (chartTitle) html += wordParagraph(chartTitle);
  html += img;
  return html;
}

// ============== 数据分析报告 ==============
function wordRenderAnalysisReport(root, counter) {
  const sec = root.querySelector(".analysis-report-section");
  if (!sec || sec.classList.contains("hidden")) return "";
  let html = "";

  const block0 = sec.querySelector('[data-report-block="0"]');
  if (block0) {
    html += counter.next("分析报告核心结论");
    html += wordParagraph(block0.querySelector("p")?.textContent?.trim());
    const canvas = block0.querySelector(".report-chart-canvas");
    html += wordChartImageHTML(canvas);
  }
  const block1 = sec.querySelector('[data-report-block="1"]');
  if (block1) {
    html += counter.next("关键指标解读");
    const items = Array.from(block1.querySelectorAll("ul li")).map((li) => li.textContent?.trim()).filter(Boolean);
    html += wordList(items);
  }
  const block2 = sec.querySelector('[data-report-block="2"]');
  if (block2) {
    html += counter.next("外部因素关联");
    const items = Array.from(block2.querySelectorAll("ul li")).map((li) => li.textContent?.trim()).filter(Boolean);
    html += wordList(items);
  }
  const block3 = sec.querySelector('[data-report-block="3"]');
  if (block3) {
    html += counter.next("深度分析方向建议");
    const items = Array.from(block3.querySelectorAll("ul li")).map((li) => li.textContent?.trim()).filter(Boolean);
    html += wordList(items);
  }
  return html;
}

// ============== 归因分析报告 ==============
function wordRenderAttributionReport(root, counter) {
  const sec = root.querySelector(".attribution-report-section");
  if (!sec || sec.classList.contains("hidden")) return "";
  let html = "";

  const block0 = sec.querySelector('[data-attribution-block="0"]');
  if (block0) {
    html += counter.next("异常诊断结论");
    html += wordParagraph(block0.querySelector("p")?.textContent?.trim());
    const canvas = block0.querySelector(".report-chart-canvas");
    html += wordChartImageHTML(canvas);
  }
  const block1 = sec.querySelector('[data-attribution-block="1"]');
  if (block1) {
    html += counter.next("维度拆解贡献");
    const intro = block1.querySelector(".attribution-block-intro")?.textContent?.trim();
    if (intro) html += wordParagraph(intro);
    block1.querySelectorAll(".attribution-dim-card").forEach((card) => {
      const name = card.querySelector(".attribution-dim-head strong")?.textContent?.trim();
      const total = card.querySelector(".attribution-dim-head span")?.textContent?.trim();
      html += `<p style="font-size:10.5pt;color:#0f172a;margin:8pt 0 2pt;font-weight:600;">▌ ${wordEsc(name)} <span style="color:#64748b;font-weight:normal;">${wordEsc(total)}</span></p>`;
      const items = Array.from(card.querySelectorAll(".attribution-bar-list li")).map((li) => {
        const n = li.querySelector(".attribution-bar-name")?.textContent?.trim();
        const v = li.querySelector(".attribution-bar-value")?.textContent?.trim();
        return n && v ? `${n}：${v}` : (n || v || "");
      }).filter(Boolean);
      html += wordList(items);
    });
  }
  const subTitles = ["关键驱动因子", "可持续性判断", "后续行动建议"];
  ["2", "3", "4"].forEach((idx, i) => {
    const block = sec.querySelector(`[data-attribution-block="${idx}"]`);
    if (!block) return;
    html += counter.next(subTitles[i]);
    const items = Array.from(block.querySelectorAll("ul li")).map((li) => li.textContent?.trim()).filter(Boolean);
    html += wordList(items);
  });
  return html;
}

// ============== 趋势分析报告 ==============
function wordRenderTrendReport(root, counter) {
  const sec = root.querySelector(".trend-report-section");
  if (!sec || sec.classList.contains("hidden")) return "";
  let html = "";

  const block0 = sec.querySelector('[data-trend-block="0"]');
  if (block0) {
    html += counter.next("趋势分析概述");
    html += wordParagraph(block0.querySelector("#trendOverview, p")?.textContent?.trim());
    const canvas = block0.querySelector(".report-chart-canvas");
    html += wordChartImageHTML(canvas);
  }
  const block1 = sec.querySelector('[data-trend-block="1"]');
  if (block1) {
    html += counter.next("预测明细与置信区间");
    const intro = block1.querySelector(".trend-block-intro")?.textContent?.trim();
    if (intro) html += wordParagraph(intro);
    const table = block1.querySelector("table");
    if (table) html += wordCleanTable(table);
  }
  const block2 = sec.querySelector('[data-trend-block="2"]');
  if (block2) {
    html += counter.next("模型与依据");
    const meta = block2.querySelector(".trend-model-meta strong")?.textContent?.trim();
    if (meta) html += wordParagraph(meta);
    const conf = block2.querySelector(".trend-confidence-value")?.textContent?.trim();
    if (conf) html += wordParagraph(`综合置信度：${conf}`);
    const intro = block2.querySelector(".trend-model-intro")?.textContent?.trim();
    if (intro) html += wordParagraph(intro);
    const items = Array.from(block2.querySelectorAll(".trend-factor-list li")).map((li) => {
      const n = li.querySelector(".trend-factor-name")?.textContent?.trim();
      const v = li.querySelector(".trend-factor-value")?.textContent?.trim();
      return n && v ? `${n}：${v}` : (n || v || "");
    }).filter(Boolean);
    html += wordList(items);
  }
  const block3 = sec.querySelector('[data-trend-block="3"]');
  if (block3) {
    html += counter.next("关键风险与机会");
    const upItems = Array.from(block3.querySelectorAll(".trend-risk-card.up ul li")).map((li) => li.textContent?.trim()).filter(Boolean);
    const downItems = Array.from(block3.querySelectorAll(".trend-risk-card.down ul li")).map((li) => li.textContent?.trim()).filter(Boolean);
    if (upItems.length) {
      html += `<p style="font-size:10.5pt;color:#15803d;font-weight:600;margin:6pt 0 2pt;">↗ 上行机会</p>`;
      html += wordList(upItems);
    }
    if (downItems.length) {
      html += `<p style="font-size:10.5pt;color:#b91c1c;font-weight:600;margin:6pt 0 2pt;">↘ 下行风险</p>`;
      html += wordList(downItems);
    }
  }
  const block4 = sec.querySelector('[data-trend-block="4"]');
  if (block4) {
    html += counter.next("节奏与策略建议");
    const items = Array.from(block4.querySelectorAll(".trend-action-list li")).map((li) => {
      const tag = li.querySelector(".trend-action-tag")?.textContent?.trim();
      const txt = li.querySelector("span:not(.trend-action-tag)")?.textContent?.trim() || "";
      return tag ? `【${tag}】${txt}` : txt;
    }).filter(Boolean);
    html += wordList(items);
  }
  return html;
}

// ============== 对比分析报告 ==============
function wordRenderComparisonReport(root, counter) {
  const sec = root.querySelector(".comparison-report-section");
  if (!sec || sec.classList.contains("hidden")) return "";
  let html = "";

  const block0 = sec.querySelector('[data-comparison-block="0"]');
  if (block0) {
    html += counter.next("对比分析概述");
    const chip = block0.querySelector(".comparison-upload-chip");
    if (chip) {
      const name = chip.querySelector(".comparison-upload-name")?.textContent?.trim() || "";
      const meta = chip.querySelector(".comparison-upload-meta")?.textContent?.trim() || "";
      const status = chip.querySelector(".comparison-upload-status")?.textContent?.trim() || "";
      html += `<table style="border-collapse:collapse;margin:6pt 0;font-size:10pt;">
        <tr>
          <td style="background:#ccfbf1;color:#0f766e;padding:4pt 10pt;font-weight:600;border:0.75pt solid #99f6e4;">📎 ${wordEsc(name)}</td>
          <td style="padding:4pt 10pt;color:#64748b;border:0.75pt solid #99f6e4;">${wordEsc(meta)}</td>
          <td style="background:#dcfce7;color:#15803d;padding:4pt 10pt;font-weight:600;border:0.75pt solid #99f6e4;">${wordEsc(status)}</td>
        </tr>
      </table>`;
    }
    html += wordParagraph(block0.querySelector("#comparisonOverview, p:last-child")?.textContent?.trim());
  }
  const block1 = sec.querySelector('[data-comparison-block="1"]');
  if (block1) {
    html += counter.next("关键指标对比表");
    const intro = block1.querySelector(".comparison-block-intro")?.textContent?.trim();
    if (intro) html += wordParagraph(intro);
    const table = block1.querySelector("table");
    if (table) html += wordCleanTable(table);
  }
  const block2 = sec.querySelector('[data-comparison-block="2"]');
  if (block2) {
    html += counter.next("差异趋势对比图");
    const intro = block2.querySelector(".comparison-block-intro")?.textContent?.trim();
    if (intro) html += wordParagraph(intro);
    const canvas = block2.querySelector(".report-chart-canvas");
    html += wordChartImageHTML(canvas);
  }
  const block3 = sec.querySelector('[data-comparison-block="3"]');
  if (block3) {
    html += counter.next("差异原因分析");
    const intro = block3.querySelector(".comparison-block-intro")?.textContent?.trim();
    if (intro) html += wordParagraph(intro);
    block3.querySelectorAll(".comparison-driver-card").forEach((card) => {
      const name = card.querySelector(".comparison-driver-head strong")?.textContent?.trim();
      const pct = card.querySelector(".comparison-driver-percent")?.textContent?.trim();
      html += `<p style="font-size:10.5pt;color:#0f766e;margin:8pt 0 2pt;font-weight:600;">▌ ${wordEsc(name)} <span style="color:#0f766e;">${wordEsc(pct)}</span></p>`;
      const items = Array.from(card.querySelectorAll("ul li")).map((li) => li.textContent?.trim()).filter(Boolean);
      html += wordList(items);
    });
  }
  const block4 = sec.querySelector('[data-comparison-block="4"]');
  if (block4) {
    html += counter.next("行动建议");
    const items = Array.from(block4.querySelectorAll(".comparison-action-list li")).map((li) => {
      const tag = li.querySelector(".comparison-action-tag")?.textContent?.trim();
      const txt = li.querySelector("span:not(.comparison-action-tag)")?.textContent?.trim() || "";
      return tag ? `【${tag}】${txt}` : txt;
    }).filter(Boolean);
    html += wordList(items);
  }
  return html;
}

// ============== 模板月报 ==============
function wordRenderTemplateReport(root, counter) {
  const sec = root.querySelector(".template-report-section");
  if (!sec || sec.classList.contains("hidden")) return "";
  let html = "";

  const block0 = sec.querySelector('[data-template-block="0"]');
  if (block0) {
    html += counter.next("报告摘要");
    html += wordParagraph(block0.querySelector("p")?.textContent?.trim());
    const kpiCards = block0.querySelectorAll(".template-kpi-card");
    if (kpiCards.length) {
      const cells = Array.from(kpiCards).map((card) => {
        const label = card.querySelector(".template-kpi-label")?.textContent?.trim() || "";
        const valueEl = card.querySelector(".template-kpi-value");
        const valueText = valueEl?.firstChild?.textContent?.trim() || "";
        const unit = valueEl?.querySelector("span")?.textContent?.trim() || "";
        const target = card.querySelector(".template-kpi-target")?.textContent?.trim() || "";
        const up = card.querySelector(".template-kpi-up")?.textContent?.trim() || "";
        return `<td style="padding:8pt;border:0.75pt solid #e2e8f0;vertical-align:top;width:25%;">
          <div style="font-size:10pt;color:#64748b;margin-bottom:4pt;">${wordEsc(label)}</div>
          <div style="font-size:14pt;color:#0f172a;font-weight:700;margin-bottom:4pt;">${wordEsc(valueText)}<span style="font-size:10pt;color:#64748b;font-weight:normal;"> ${wordEsc(unit)}</span></div>
          <div style="font-size:9pt;color:#475569;">${wordEsc(target)}</div>
          <div style="font-size:9pt;color:#15803d;font-weight:600;">${wordEsc(up)}</div>
        </td>`;
      }).join("");
      html += `<table style="border-collapse:collapse;width:100%;margin:6pt 0;"><tr>${cells}</tr></table>`;
    }
  }
  const block1 = sec.querySelector('[data-template-block="1"]');
  if (block1) {
    html += counter.next("月度业绩概述");
    html += wordParagraph(block1.querySelector("p")?.textContent?.trim());
  }
  const block2 = sec.querySelector('[data-template-block="2"]');
  if (block2) {
    html += counter.next("核心指标完成情况");
    const intro = block2.querySelector(".template-block-intro")?.textContent?.trim();
    if (intro) html += wordParagraph(intro);
    const items = Array.from(block2.querySelectorAll(".template-progress-list li")).map((li) => {
      const n = li.querySelector(".template-progress-name")?.textContent?.trim();
      const v = li.querySelector(".template-progress-value")?.textContent?.trim();
      return n && v ? `${n}：${v}` : (n || v || "");
    }).filter(Boolean);
    html += wordList(items);
  }
  const block3 = sec.querySelector('[data-template-block="3"]');
  if (block3) {
    html += counter.next("区域与渠道贡献");
    const intro = block3.querySelector(".template-block-intro")?.textContent?.trim();
    if (intro) html += wordParagraph(intro);
    block3.querySelectorAll(".template-contribution-card").forEach((card) => {
      const head = card.querySelector(".template-contribution-head")?.textContent?.trim();
      html += `<p style="font-size:10.5pt;color:#0f172a;margin:8pt 0 2pt;font-weight:600;">▌ ${wordEsc(head)}</p>`;
      const items = Array.from(card.querySelectorAll("ul li")).map((li) => {
        const n = li.querySelector(".template-contribution-name")?.textContent?.trim();
        const v = li.querySelector(".template-contribution-value")?.textContent?.trim();
        return n && v ? `${n}：${v}` : (n || v || "");
      }).filter(Boolean);
      html += wordList(items);
    });
  }
  const block4 = sec.querySelector('[data-template-block="4"]');
  if (block4) {
    html += counter.next("风险预警与下月计划");
    const riskItems = Array.from(block4.querySelectorAll(".template-plan-card.warning ul li")).map((li) => li.textContent?.trim()).filter(Boolean);
    const planItems = Array.from(block4.querySelectorAll(".template-plan-card.next ul li")).map((li) => li.textContent?.trim()).filter(Boolean);
    if (riskItems.length) {
      html += `<p style="font-size:10.5pt;color:#b45309;font-weight:600;margin:6pt 0 2pt;">! 风险预警</p>`;
      html += wordList(riskItems);
    }
    if (planItems.length) {
      html += `<p style="font-size:10.5pt;color:${getSmartQueryChartTheme().primary};font-weight:600;margin:6pt 0 2pt;">→ 下月计划</p>`;
      html += wordList(planItems);
    }
  }
  return html;
}

// ============== HTML 包装 ==============
function wordBuildReportHTML(root, mode, title) {
  const meta = wordExtractMetaText(root);
  const exportTime = wordExportTimeText();
  const reportLabel = wordModeLabel(mode);

  let body = "";
  body += `<h1 style="text-align:center;font-size:18pt;color:#0f172a;margin:0 0 6pt;">${wordEsc(title)}</h1>`;
  body += `<p style="text-align:center;font-size:11pt;color:${getSmartQueryChartTheme().primary};margin:0 0 4pt;font-weight:600;">${wordEsc(reportLabel)}</p>`;
  if (meta) body += `<p style="text-align:center;font-size:9pt;color:#64748b;margin:0 0 4pt;">${wordEsc(meta)}</p>`;
  body += `<p style="text-align:center;font-size:9pt;color:#94a3b8;margin:0 0 14pt;">导出时间：${wordEsc(exportTime)}</p>`;
  body += `<hr style="border:none;border-top:0.75pt solid #e2e8f0;margin:0 0 12pt;"/>`;

  const counter = createSectionCounter();
  body += wordRenderInsight(root, counter);
  body += wordRenderTable(root, counter);
  body += wordRenderMainChart(root, counter);
  if (mode === "analysis") body += wordRenderAnalysisReport(root, counter);
  else if (mode === "attribution") body += wordRenderAttributionReport(root, counter);
  else if (mode === "trend") body += wordRenderTrendReport(root, counter);
  else if (mode === "comparison") body += wordRenderComparisonReport(root, counter);
  else if (mode === "template") body += wordRenderTemplateReport(root, counter);

  body += `<hr style="border:none;border-top:0.75pt solid #e2e8f0;margin:24pt 0 6pt;"/>`;
  body += `<p style="text-align:center;font-size:9pt;color:#94a3b8;margin:0;">报告由「智能问数」自动生成 · ${wordEsc(exportTime)}</p>`;

  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8"/>
<title>${wordEsc(title)}</title>
<!--[if gte mso 9]>
<xml>
<w:WordDocument>
<w:View>Print</w:View>
<w:Zoom>100</w:Zoom>
<w:DoNotOptimizeForBrowser/>
</w:WordDocument>
</xml>
<![endif]-->
<style>
@page WordSection1 { size: A4; margin: 1.8cm 2cm 1.8cm 2cm; mso-header-margin: 1cm; mso-footer-margin: 1cm; mso-paper-source: 0; }
div.WordSection1 { page: WordSection1; }
body { font-family: "Microsoft YaHei", "PingFang SC", "Helvetica Neue", Arial, sans-serif; font-size: 10.5pt; color: #1f2937; line-height: 1.7; }
h1, h2, h3, h4, p, ul, ol, li, table { font-family: "Microsoft YaHei", "PingFang SC", "Helvetica Neue", Arial, sans-serif; }
table { border-collapse: collapse; }
img { max-width: 100%; }
</style>
</head>
<body>
<div class="WordSection1">
${body}
</div>
</body>
</html>`;
}

// ============== 定时任务衔接 ==============
const scheduledTaskStore = window.ScheduledTaskStore;
window.ScheduledTaskChat.configure({ themes: themeOptionNames });

function getScheduledConversationPlan(edit) {
  if (edit?.turn.scheduledChange) return edit.turn.scheduledChange;
  const turns = getArchivedQuestionTurns();
  const current = questionTurns.get(currentChatMessage);
  if (current) turns.push(current);
  return turns.reverse().find(turn => turn.scheduledChange)?.scheduledChange || null;
}

function persistScheduledConversation(turns) {
  const item = activeConversationItem;
  if (!item?.dataset.scheduledConversation) return;
  const tasks = window.ScheduledTaskStore.load();
  const storedTurns = turns.map(turn => {
    const execution = turn.scheduledExecution;
    if (!execution) return turn;
    const task = tasks.find(task => task.id === execution.taskId);
    const record = task?.records.find(record => record.id === execution.recordId);
    return record ? window.ScheduledTaskChat.recordTurn(task, record) : turn;
  });
  window.ScheduledTaskStore.saveConversation(item.dataset.scheduledConversation, {
    title: item.querySelector("strong").textContent, type: item.querySelector("em").textContent,
    taskId: item.dataset.scheduledTask, time: item.querySelector("em:last-child").textContent, turns: storedTurns
  });
}

function hydrateScheduledConversations() {
  const list = document.getElementById("historyList");
  const saved = scheduledTaskStore.loadConversations();
  Object.entries(saved).forEach(([id, data]) => {
    let item = Array.from(list.querySelectorAll("[data-scheduled-conversation]")).find(node => node.dataset.scheduledConversation === id);
    if (data.deleted) { item?.remove(); return; }
    if (!Array.isArray(data.turns) || !data.turns.length) return;
    if (!item) {
      item = document.createElement("div");
      item.className = "history-item";
      item.setAttribute("role", "button"); item.tabIndex = 0;
      item.innerHTML = '<strong></strong><span><em></em><em></em></span>';
      item.addEventListener("click", () => loadHistoryScenario(null, item));
      item.addEventListener("contextmenu", event => openSideMenu(event, "history"));
      const anchor = list.querySelector(".history-item.pinned") || list.querySelector(".group-title");
      if (anchor) anchor.insertAdjacentElement("afterend", item); else list.prepend(item);
    }
    item.dataset.scheduledHistory = "";
    item.dataset.scheduledTask = data.taskId || "";
    item.dataset.scheduledConversation = id;
    item.querySelector("strong").textContent = data.title;
    item.querySelector("strong").title = data.title;
    item.querySelector("em").textContent = data.type;
    QueryHistory.stamp(item, QueryHistory.latest(data.turns.at(-1)) || item.dataset.seedAt || new Date());
    conversationSnapshots.set(item, data.turns);
  });
  filterSideHistory();
}

function presentScheduledTaskChange(text, plan, edit) {
  closeQuestionEditor();
  const previous = getScheduledConversationPlan(edit);
  if (edit && edit.message !== currentChatMessage) {
    resetChat();
  } else if (previous && ['pending', 'invalid'].includes(previous.status)) {
    previous.status = 'superseded';
    answerBlock.querySelectorAll('[data-scheduled-token]').forEach(card => {
      if (card.dataset.scheduledToken === previous.token) window.ScheduledTaskChat.render(card, previous);
    });
  }
  if (!activeConversationItem) createConversationItem("调整" + (plan.draft?.name || "定时任务配置"), "定时任务 · 配置修改");
  if (plan.taskId) activeConversationItem.dataset.scheduledTask = plan.taskId;
  if (!activeConversationItem.dataset.scheduledConversation) activeConversationItem.dataset.scheduledConversation = "scheduled-chat-" + Date.now() + "-" + Math.random().toString(16).slice(2, 8);
  activeConversationItem.dataset.scheduledHistory = "";
  if (plan.confirmRequested) window.ScheduledTaskChat.confirm(plan, activeConversationItem.dataset.scheduledConversation);
  if (!edit || edit.message !== currentChatMessage) archiveCurrentMessageIfNeeded();
  const turn = {
    question: text, sentAt: new Date().toISOString(), mode: "scheduled", taskId: plan.taskId,
    context: { themes: [plan.draft?.theme || "销售分析"], references: [], attachments: [], followup: null },
    guides: [], scheduledChange: plan
  };
  renderCompletedHistoryTurn(turn);
  setQuestionEditorContent(""); clearFollowupContext(); QueryAttachments.clearPending();
  conversationChanged = true;
  saveActiveConversation();
  focusQuestionComposer(); scrollToAnswerBottom();
  if (plan.status === "saved") showToast("任务配置已更新");
}

function openScheduledTaskConfiguration(taskId) {
  const task = scheduledTaskStore.load().find(task => task.id === taskId);
  if (!task) { showToast("该任务已删除，请返回任务列表查看"); return; }
  const previous = getScheduledConversationPlan();
  const continuing = previous?.taskId === task.id && ['pending', 'invalid'].includes(previous.status) && window.ScheduledTaskChat.equal(task, previous.base);
  const basePlan = continuing ? previous : null;
  const item = activeConversationItem;
  window.ScheduledTaskForm.open({
    mode: "edit", themes: themeOptionNames,
    initial: { ...task, ...(continuing ? previous.draft : {}), records: task.records },
    onSave: draft => {
      if (activeConversationItem !== item) return;
      const plan = window.ScheduledTaskChat.fromForm(task.id, draft, basePlan);
      plan.confirmRequested = true;
      presentScheduledTaskChange("修改“" + task.name + "”的任务配置并保存。", plan);
    }
  });
}

answerBlock.addEventListener("click", event => {
  const button = event.target.closest("[data-scheduled-action]");
  if (!button || isAnswering || replayingHistory || hasPendingQueryConfirmation()) return;
  const action = button.dataset.scheduledAction;
  if (action === "list") { saveActiveConversation(); goTo("scheduled-tasks.html"); return; }
  const message = button.closest(".chat-message");
  const turn = questionTurns.get(message);
  const taskId = turn?.taskId || turn?.scheduledChange?.taskId || turn?.scheduledExecution?.taskId || activeConversationItem?.dataset.scheduledTask;
  if (action === "edit") { openScheduledTaskConfiguration(taskId); return; }
  if (message !== currentChatMessage || !turn?.scheduledChange || !['pending', 'invalid'].includes(turn.scheduledChange.status)) return;
  const text = action === "confirm" ? "确认修改" : "取消修改";
  const plan = window.ScheduledTaskChat.resolve(text, taskId, turn.scheduledChange);
  if (plan) presentScheduledTaskChange(text, plan);
});

function getScheduledTaskDraft() {
  const composerPrompt = readQuestionEditorText().trim();
  const hasCurrentAnswer = answerBlock && !answerBlock.classList.contains("hidden");
  const prompt = composerPrompt || (hasCurrentAnswer ? currentQuestionText : "");
  const selectedSkill = selectedSkillKey !== "general" ? SKILL_DEFINITIONS[selectedSkillKey] : null;
  const answerName = hasCurrentAnswer ? (resultTitle?.textContent?.trim() || currentAnswerTitle) : "";
  const promptName = prompt.replace(/[，。！？；：\n].*$/, "").trim();
  const name = (answerName || promptName).replace(/分析$/, "").trim();
  return {
    name: name.length > 32 ? name.slice(0, 32) : name,
    theme: getSelectedThemeList()[0] || "销售分析",
    skillId: selectedSkill?.id || "",
    skill: selectedSkill?.name || "",
    prompt,
    frequency: "daily",
    time: "09:00"
  };
}

function saveScheduledTaskFromComposer(task) {
  const tasks = scheduledTaskStore.load();
  tasks.unshift(task);
  scheduledTaskStore.save(tasks);
  window.location.href = "scheduled-tasks.html";
}

function openScheduledTaskComposer() {
  if (!window.ScheduledTaskForm) {
    showToast("定时任务组件加载失败，请刷新页面后重试");
    return;
  }
  window.ScheduledTaskForm.open({
    mode: "create",
    themes: themeOptionNames,
    initial: getScheduledTaskDraft(),
    onSave: saveScheduledTaskFromComposer
  });
}

function findScheduledSkillKey(payload) {
  return Object.keys(SKILL_DEFINITIONS).find((key) => {
    if (key === "general") return false;
    const skill = SKILL_DEFINITIONS[key];
    return (payload.skillId && skill.id === payload.skillId) || (payload.skill && skill.name === payload.skill);
  }) || "general";
}

function prependScheduledHistory(payload) {
  const item = Array.from(document.querySelectorAll('[data-scheduled-conversation]')).find(item => item.dataset.scheduledConversation === payload.conversationId);
  if (item) setActiveConversationItem(item);
  else createConversationItem(payload.name || "定时任务会话", payload.mode === "trial" ? "定时任务试运行" : "定时任务执行");
  activeConversationItem.dataset.scheduledTask = payload.taskId;
  activeConversationItem.dataset.scheduledConversation = payload.conversationId;
  activeConversationItem.dataset.scheduledHistory = "";
}

function renderScheduledExecutionResult(result, record) {
  const container = document.getElementById("scheduledExecutionResult");
  const esc = escapeHtml;
  const block = (title, body) => `<div class="analysis-report-block"><h5>${esc(title)}</h5>${body}</div>`;
  const list = (items) => `<ul>${items.map(item => `<li>${esc(item)}</li>`).join("")}</ul>`;
  container.classList.remove("hidden");
  container.classList.toggle("is-failed", record.status === "failed");
  insightBox.classList.add("hidden");
  if (record.status === "failed") {
    const failure = record.failure || {
      stage: "执行任务", source: "当前任务关联的数据与配置",
      impact: "本次任务未生成完整分析结果，历史成功记录仍可查看。",
      suggestion: "根据失败原因检查关联配置或数据源，处理后在任务详情中发起试运行。"
    };
    const statuses = { done: "已完成", failed: "失败", skipped: "未执行" };
    container.innerHTML = `<h4>本次任务执行失败</h4><p class="scheduled-execution-error">${esc(record.error || "任务执行中断，未生成分析结果。")}</p>`
      + block("失败详情", `<dl class="scheduled-failure-details"><dt>失败环节</dt><dd>${esc(failure.stage)}</dd><dt>关联范围</dt><dd>${esc(failure.source)}</dd><dt>影响范围</dt><dd>${esc(failure.impact)}</dd></dl>`)
      + (failure.steps?.length ? block("执行过程", `<ol class="scheduled-execution-steps">${failure.steps.map(step => `<li class="is-${esc(step.status)}"><span>${esc(step.name)}</span><em>${esc(statuses[step.status] || step.status)}</em></li>`).join("")}</ol>`) : "")
      + block("处理建议", `<p>${esc(failure.suggestion)}</p>`);
    return;
  }
  const metrics = result.metrics.map(metric => `<div class="scheduled-execution-metric"><span>${esc(metric.label)}</span><strong>${esc(metric.value)}</strong>${metric.previous ? `<small>前日 ${esc(metric.previous)}</small>` : ""}${metric.change ? `<small>${esc(metric.comparison || "较前日")} <b>${esc(metric.change)}</b></small>` : ""}</div>`).join("");
  const table = result.table;
  const tableHTML = `<div class="scheduled-execution-table inline-table"><table><thead><tr>${table.columns.map(column => `<th scope="col">${esc(column)}</th>`).join("")}</tr></thead><tbody>${table.rows.map(row => `<tr>${row.map((value, index) => `<td${index ? ' class="num"' : ""}>${esc(value)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  let chartHTML = "";
  if (result.chart?.points.length) {
    const chart = result.chart, max = Math.ceil(Math.max(...chart.points.map(point => point.value)) / 100) * 100;
    const positions = chart.points.map((point, index) => ({ ...point, x: 64 + index * 660 / Math.max(1, chart.points.length - 1), y: 180 - point.value / max * 145 }));
    const grid = [0, 1, 2, 3].map(index => {
      const y = 180 - index * 145 / 3;
      return `<line x1="64" x2="724" y1="${y}" y2="${y}" class="scheduled-chart-grid"/><text x="54" y="${y + 4}" text-anchor="end">${Math.round(max * index / 3)}</text>`;
    }).join("");
    const coordinates = positions.map(point => `${point.x},${point.y}`).join(" ");
    chartHTML = block(chart.title + "（" + chart.unit + "）", `<div class="scheduled-execution-chart"><svg viewBox="0 0 760 225" role="img" aria-label="${esc(chart.title)}"><title>${esc(chart.points.map(point => point.label + "：" + point.value + chart.unit).join("；"))}</title>${grid}<polygon points="64,180 ${coordinates} 724,180" class="scheduled-chart-area"/><polyline points="${coordinates}" class="scheduled-chart-line"/>${positions.map(point => `<g><circle cx="${point.x}" cy="${point.y}" r="4" class="scheduled-chart-point"><title>${esc(point.label + "：" + point.value + chart.unit)}</title></circle><text x="${point.x}" y="${point.y - 12}" text-anchor="middle" class="scheduled-chart-value">${point.value.toFixed(2)}</text><text x="${point.x}" y="207" text-anchor="middle">${esc(point.label)}</text></g>`).join("")}</svg></div>`);
  }
  container.innerHTML = `<h4>执行结果</h4><p class="scheduled-execution-period">统计范围：${esc(result.period)}</p><p class="scheduled-execution-summary">${esc(result.summary)}</p><div class="scheduled-execution-metrics">${metrics}</div>`
    + block(table.title, tableHTML) + chartHTML
    + block("主要原因与发现", list(result.findings)) + block("建议跟进", list(result.recommendations));
}

function renderScheduledRecordHistory(turn) {
  const record = turn.scheduledRecord;
  const labels = { success: "成功", failed: "失败", running: "执行中", skipped: "已跳过" };
  resultTitle.textContent = record.name + " · " + (labels[record.status] || record.status);
  resultTitle.nextElementSibling.textContent = [record.trigger, record.startedAt, record.duration].filter(Boolean).join(" · ");
  if (record.status === "failed" || (record.status === "success" && turn.scheduledResult)) {
    renderScheduledExecutionResult(turn.scheduledResult, record);
    return true;
  }
  if (record.status === "success" && record.hasAnswer) return false;
  insightBox.classList.remove("hidden");
  aiConclusion.classList.add("scheduled-record-message");
  aiConclusion.classList.toggle("is-failed", record.status === "failed");
  aiConclusion.textContent = record.error || record.summary || (record.status === "running"
    ? "任务正在执行中，完成后可在执行记录中查看结果。" : "本次运行未生成分析结果。");
  return true;
}

function showScheduledRecordConversation(payload) {
  const record = payload.record;
  if (!record) return;
  const turn = window.ScheduledTaskChat.recordTurn({ id: payload.taskId }, record);
  activeConversationItem.dataset.scheduledTask = payload.taskId;
  activeConversationItem.dataset.scheduledConversation = record.conversationId;
  QueryHistory.stamp(activeConversationItem, QueryHistory.latest(turn));
  conversationSnapshots.set(activeConversationItem, [turn]);
  renderCompletedHistoryTurn(turn);
  setQuestionEditorContent("");
  conversationChanged = false;
  requestAnimationFrame(scrollToAnswerBottom);
}

function completeScheduledTrialRecord(payload, parameterError, turn) {
  if (payload.mode !== "trial" || !payload.taskId || !payload.recordId) return;
  const tasks = scheduledTaskStore.load();
  const task = tasks.find((item) => item.id === payload.taskId);
  const record = task?.records?.find((item) => item.id === payload.recordId);
  if (!record || record.status !== "running") return;
  window.AuditStore?.query(Object.assign(turn || { question: payload.prompt }, { scheduledExecution: payload }), activeConversationItem, parameterError);
  record.status = parameterError ? "failed" : "success";
  const ended = new Date();
  record.endedAt = QueryHistory.dateKey(ended) + " " + QueryHistory.clock(ended);
  record.duration = Math.max(0, (new Date(record.endedAt.replace(" ", "T")) - new Date(record.startedAt.replace(" ", "T"))) / 1000) + "秒";
  if (parameterError) record.error = parameterError;
  else {
    const { scheduledExecution, ...answer } = turn;
    record.turn = JSON.parse(JSON.stringify(answer));
    record.summary = !aiConclusion.classList.contains("hidden") && aiConclusion.textContent.trim()
      ? aiConclusion.textContent.trim() : payload.name + "试运行完成，已生成分析结果。";
  }
  scheduledTaskStore.save(tasks);
  conversationChanged = true;
  saveActiveConversation();
}

(function restoreBoardReferenceHandoff() {
  let payload = null;
  try {
    payload = JSON.parse(sessionStorage.getItem("smart-query-board-handoff") || "null");
    if (payload) sessionStorage.removeItem("smart-query-board-handoff");
  } catch (error) {}
  if (!payload || !questionInput) return;
  const reference = getReferenceItem(payload.key);
  if (reference?.boardEngine !== "ai-html") return;
  selectedReferences = [reference];
  renderReferencePreview();
  setQuestionEditorContent(`请修改《${reference.name}》，`, { withHints: false });
  referencePrefillText = readQuestionEditorText();
  handleQuestionInput();
  window.setTimeout(() => {
    questionInput.focus();
    showToast("已引用 AI 生成看板，请继续描述修改要求");
  }, 0);
})();

(function restoreReportReferenceHandoff() {
  let payload = null;
  try {
    payload = JSON.parse(sessionStorage.getItem("smart-query-report-handoff") || "null");
    sessionStorage.removeItem("smart-query-report-handoff");
  } catch (error) {}
  if (!payload?.key || payload.kind !== "report" || !questionInput) return;
  resetChat();
  syncAssetReferences();
  const reference = getReferenceItem(payload.key);
  if (!reference) return;
  selectedReferences = [reference];
  currentReferenceTab = "report";
  renderReferencePreview();
  setQuestionEditorContent(`请修改《${reference.name}》，`, { withHints: false });
  referencePrefillText = readQuestionEditorText();
  handleQuestionInput();
  window.setTimeout(() => {
    questionInput.focus();
    showToast("已引用当前报告，请继续描述修改要求");
  }, 0);
})();

QueryHistory.init(HISTORY_SCENARIOS);
hydrateScheduledConversations();
refreshHistoryList();
window.addEventListener("pagehide", saveActiveConversation);

(function restoreScheduledConversation() {
  const payload = scheduledTaskStore.take();
  const shouldOpenCreate = new URLSearchParams(window.location.search).get("createTask") === "1";
  if (shouldOpenCreate) window.setTimeout(openScheduledTaskComposer, 0);
  if (!payload || !questionInput) return;

  resetChat();
  handleThemeChange(payload.theme || "销售分析");
  prependScheduledHistory(payload);
  if (payload.mode === "record") {
    const saved = conversationSnapshots.get(activeConversationItem);
    if (saved?.length) renderHistoryTurnSequence(saved);
    else showScheduledRecordConversation(payload);
    showToast("已打开定时任务执行会话");
    return;
  }

  selectSkill(findScheduledSkillKey(payload), null, true);
  setQuestionEditorContent(payload.prompt || "", { withHints: false });
  handleQuestionInput();
  window.setTimeout(() => {
    payload.executionStartedAt = Date.now();
    const parameterError = runQuestion(null, { thinkingDuration: 3000, scheduled: true });
    const turn = questionTurns.get(currentChatMessage);
    if (parameterError || !turn || hasPendingQueryConfirmation()) {
      const failure = parameterError || (hasPendingQueryConfirmation()
        ? "任务指令需要补充确认信息，请完善任务配置后重新试运行。"
        : "任务未能启动，请检查任务配置后重新试运行。");
      completeScheduledTrialRecord(payload, failure);
      const task = scheduledTaskStore.load().find((item) => item.id === payload.taskId);
      const record = task?.records?.find((item) => item.id === payload.recordId);
      if (record) showScheduledRecordConversation({ ...payload, record });
      return;
    }
    if (isAnswering) turn.scheduledExecution = payload;
    else completeScheduledTrialRecord(payload, null, turn);
    conversationChanged = true;
    saveActiveConversation();
    showToast("已创建独立会话并开始试运行");
  }, 0);
})();

// 当前结果和归档卡片都从所属消息读取条件，避免追问时套用另一轮的统计月份。
function runHotlineAction(trigger, action) {
  const turn = questionTurns.get(trigger.closest(".chat-message"));
  if (!turn?.hotline || isAnswering || replayingHistory || hasPendingQueryConfirmation()) return;
  HotlineQuery.activate(trigger, action, turn, (question, hotline) => {
    if (readQuestionEditorText().trim() || selectedReferences.length || QueryAttachments.getPending().length || selectedSkillKey !== "general") {
      showToast("请先发送或清空当前提问内容");
      return;
    }
    setQuestionEditorContent(question);
    runQuestion(null, { hotline });
  }, turn => openFeedback(turn, true));
}
answerBlock.addEventListener("click", event => {
  const trigger = event.target.closest("[data-hotline-action]");
  if (trigger) runHotlineAction(trigger, trigger.dataset.hotlineAction);
});
answerBlock.addEventListener("change", event => {
  const select = event.target.closest("[data-hotline-month]");
  if (!select) return;
  const index = select.value;
  select.value = select.querySelector("[selected]").value;
  runHotlineAction(select, "period-" + index);
});
syncHotlineFeedbackList();
window.addEventListener("pageshow", event => {
  if (!event.persisted) return;
  syncHotlineFeedbackList();
  refreshHistoryList();
  syncThemeSelection();
  refreshHotlineMessages();
});
document.addEventListener("sq-profile-saved", refreshHotlineMessages);
function refreshHotlineMessages() {
  answerBlock.querySelectorAll(".chat-message").forEach(message => {
    const data = questionTurns.get(message)?.hotline;
    if (data) HotlineQuery.render(message.querySelector(".hotline-result"), data, message.querySelector(".result-title p"));
  });
}

// 指标维护卡片共用当前会话归档与历史恢复机制。
window.IndicatorChat.configure({
  busy: () => isAnswering || replayingHistory || hasPendingQueryConfirmation(),
  prefill: (text) => { selectSkill('general', null, true); setQuestionEditorContent(text); focusQuestionComposer(); }
});
