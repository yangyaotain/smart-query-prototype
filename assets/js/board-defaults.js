(function () {
  const BOARD_DATA = {
    b1: {
      title: '销售经营总览',
      updatedAt: '今日 09:30',
      layout: 'region-after-trend',
      kpis: [
        { label: '销售额（万元）', value: '3,248', delta: '+4.1%', deltaCls: 'up', primary: true },
        { label: '订单量（单）', value: '17,260', delta: '+2.3%', deltaCls: 'up' },
        { label: '客单价（元）', value: '1,882', delta: '+1.8%', deltaCls: 'up' },
        { label: '目标完成率', value: '86%', delta: '需关注 · 距离目标 14%', deltaCls: 'warn', emphasis: true }
      ],
      trend: { months: ['1月','2月','3月','4月','5月','6月'], values: [2180, 2360, 2510, 2890, 3120, 3248], forecast: [3380, 3520, 3680] },
      region: { names: ['华东','华南','华北','西南','华中','东北'], values: [4820, 3560, 2180, 1920, 1640, 1210] },
      channel: [
        { name: '线上电商', value: 38 },
        { name: '门店零售', value: 26 },
        { name: '大客户直销', value: 18 },
        { name: '经销商分销', value: 12 },
        { name: '其他', value: 6 }
      ],
      gauge: 86,
      customers: { names: ['上海伟业','北京华信','深圳鼎盛','广州益丰','杭州凯越','成都领航','南京晨光','苏州博远','武汉博通','西安兴达'], values: [320, 285, 264, 232, 218, 196, 184, 172, 158, 144] },
      productMix: {
        months: ['1月','2月','3月','4月','5月','6月'],
        series: [
          { name: '高端系列', values: [820, 880, 940, 1080, 1180, 1240] },
          { name: '主推新品', values: [560, 620, 680, 760, 820, 868] },
          { name: '老品维稳', values: [800, 860, 890, 1050, 1120, 1140] }
        ]
      },
      insight: '本月销售额达 3,248 万元，环比提升 4.1%，整体走势持续上扬。华东、华南区合计贡献 49.7%，是本月增量主力；线上电商渠道占比 38%，仍是核心阵地。TOP10 客户合计贡献约 67%，集中度较高。当前季度目标完成率 86%，距离阈值 14%，建议聚焦未达成客户与产品线冲刺。',
      tags: ['趋势上行','线上渠道领跑','TOP10集中度67%','目标差距14%']
    },
    b2: {
      title: '区域销售看板',
      updatedAt: '今日 08:42',
      kpis: [
        { label: '销售额（万元）', value: '3,248', delta: '+4.1%', deltaCls: 'up', primary: true },
        { label: '区域数', value: '6', delta: '全部参与', deltaCls: 'up' },
        { label: '增长大区数', value: '5', delta: '5/6 同比上行', deltaCls: 'up' },
        { label: '区域差距比', value: '4.0x', delta: '头尾差距明显', deltaCls: 'warn' }
      ],
      trend: { months: ['1月','2月','3月','4月','5月','6月'], values: [2180, 2360, 2510, 2890, 3120, 3248], forecast: [3380, 3520, 3680] },
      region: { names: ['华东','华南','华北','西南','华中','东北'], values: [4820, 3560, 2180, 1920, 1640, 1210] },
      channel: [
        { name: '华东', value: 30 }, { name: '华南', value: 22 }, { name: '华北', value: 14 },
        { name: '西南', value: 12 }, { name: '华中', value: 12 }, { name: '东北', value: 10 }
      ],
      gauge: 82,
      customers: { names: ['华东大区','华南大区','华北大区','西南大区','华中大区','东北大区','华东直销','华南直销','华北直销','华南渠道'], values: [4820, 3560, 2180, 1920, 1640, 1210, 980, 920, 760, 640] },
      productMix: {
        months: ['1月','2月','3月','4月','5月','6月'],
        series: [
          { name: '华东', values: [720, 780, 820, 880, 940, 980] },
          { name: '华南', values: [540, 580, 620, 680, 720, 760] },
          { name: '其他', values: [920, 1000, 1070, 1330, 1460, 1508] }
        ]
      },
      insight: '华东、华南合计贡献 49.7%，是本月销售增量主要来源；华北、西南维持稳定增长；东北区增速放缓，距同比目标尚有 6.2 pct，需结合本地促销节奏定向激活。',
      tags: ['华东领跑','TOP2占比49.7%','东北增速放缓','差距比 4.0x']
    },
    b3: {
      title: '渠道销售看板',
      updatedAt: '今日 09:10',
      kpis: [
        { label: '渠道总销售（万元）', value: '3,248', delta: '+4.1%', deltaCls: 'up', primary: true },
        { label: '线上转化率', value: '14.6%', delta: '+3.2 pct', deltaCls: 'up' },
        { label: '门店客单价', value: '2,140', delta: '-1.2%', deltaCls: 'down' },
        { label: '渠道数', value: '5', delta: '覆盖完整', deltaCls: 'up' }
      ],
      trend: { months: ['1月','2月','3月','4月','5月','6月'], values: [2180, 2360, 2510, 2890, 3120, 3248], forecast: [3380, 3520, 3680] },
      region: { names: ['线上电商','门店零售','大客户直销','经销商分销','其他'], values: [1230, 845, 580, 390, 203] },
      channel: [
        { name: '线上电商', value: 38 },
        { name: '门店零售', value: 26 },
        { name: '大客户直销', value: 18 },
        { name: '经销商分销', value: 12 },
        { name: '其他', value: 6 }
      ],
      gauge: 78,
      customers: { names: ['天猫','京东','抖音直播','门店A','门店B','门店C','大客户A','大客户B','经销商A','经销商B'], values: [620, 480, 365, 320, 285, 260, 240, 215, 190, 165] },
      productMix: {
        months: ['1月','2月','3月','4月','5月','6月'],
        series: [
          { name: '线上', values: [820, 920, 1040, 1180, 1220, 1230] },
          { name: '门店', values: [780, 800, 760, 850, 820, 845] },
          { name: '其他', values: [580, 640, 710, 860, 1080, 1173] }
        ]
      },
      insight: '线上电商渠道占比上升至 38%，转化率较上月 +3.2 pct，直播专场拉动效果显著。门店渠道客单价小幅下滑 1.2%，可考虑组合促销提振；大客户直销稳健增长，建议加大重点客户复盘。',
      tags: ['线上38%','转化率 +3.2pct','门店客单价小幅下滑','直播专场有效']
    },
    b4: {
      title: '利润分析看板',
      updatedAt: '今日 09:00',
      kpis: [
        { label: '毛利（万元）', value: '1,058', delta: '+5.6%', deltaCls: 'up', primary: true },
        { label: '毛利率', value: '32.6%', delta: '+1.1 pct', deltaCls: 'up' },
        { label: '净利率', value: '14.8%', delta: '+0.4 pct', deltaCls: 'up' },
        { label: '费用率', value: '17.8%', delta: '+0.6 pct', deltaCls: 'warn' }
      ],
      trend: { months: ['1月','2月','3月','4月','5月','6月'], values: [690, 740, 810, 920, 980, 1058], forecast: [1110, 1160, 1230] },
      region: { names: ['华东','华南','华北','西南','华中','东北'], values: [1560, 1140, 720, 600, 540, 420] },
      channel: [
        { name: '高端系列', value: 42 }, { name: '主推新品', value: 28 },
        { name: '老品维稳', value: 18 }, { name: '配套服务', value: 8 }, { name: '其他', value: 4 }
      ],
      gauge: 91,
      customers: { names: ['高端系列A','高端系列B','新品X','新品Y','老品L','老品M','配套S','其他O','其他P','其他Q'], values: [180, 162, 140, 128, 110, 102, 90, 78, 68, 58] },
      productMix: {
        months: ['1月','2月','3月','4月','5月','6月'],
        series: [
          { name: '高端系列', values: [320, 360, 400, 460, 490, 520] },
          { name: '主推新品', values: [180, 200, 230, 260, 290, 310] },
          { name: '老品维稳', values: [190, 180, 180, 200, 200, 228] }
        ]
      },
      insight: '整体毛利率 32.6%，环比提升 1.1 pct；高端系列贡献 42% 毛利，仍是核心增长引擎。电子产品线毛利率小幅下滑，建议关注原材料采购成本与促销折扣力度。',
      tags: ['毛利率 32.6%','高端系列贡献42%','费用率小幅上行']
    },
    b5: {
      title: '成本管控看板',
      updatedAt: '昨日 18:30',
      kpis: [
        { label: '总成本（万元）', value: '2,190', delta: '+1.8%', deltaCls: 'warn', primary: true },
        { label: '物流费用率', value: '12.4%', delta: '+0.8 pct', deltaCls: 'down' },
        { label: '管理费用率', value: '5.6%', delta: '-0.2 pct', deltaCls: 'up' },
        { label: '差旅费', value: '286万', delta: '+12.4%', deltaCls: 'down' }
      ],
      trend: { months: ['1月','2月','3月','4月','5月','6月'], values: [1480, 1560, 1680, 1900, 2070, 2190], forecast: [2270, 2320, 2380] },
      region: { names: ['物流','原材料','人工','管理','差旅','其他'], values: [272, 940, 480, 122, 286, 90] },
      channel: [
        { name: '原材料', value: 43 }, { name: '人工', value: 22 },
        { name: '物流', value: 12 }, { name: '差旅', value: 13 }, { name: '其他', value: 10 }
      ],
      gauge: 73,
      customers: { names: ['原材料A','原材料B','人工C','人工D','物流E','物流F','差旅G','差旅H','其他I','其他J'], values: [420, 320, 240, 220, 160, 112, 168, 118, 78, 60] },
      productMix: {
        months: ['1月','2月','3月','4月','5月','6月'],
        series: [
          { name: '原材料', values: [620, 660, 720, 820, 880, 940] },
          { name: '人工', values: [380, 400, 420, 460, 470, 480] },
          { name: '物流/差旅', values: [320, 340, 360, 420, 480, 558] }
        ]
      },
      insight: '物流费用率上升至 12.4%（+0.8 pct），可与头部承运商比价；差旅费 286 万，环比 +12.4%，集中在 4-6 月项目期，建议年中复盘并制定差旅审批阈值。',
      tags: ['物流费用上行','差旅 +12.4%','管理费用稳控']
    },
    b6: {
      title: '客户画像看板',
      updatedAt: '今日 08:15',
      kpis: [
        { label: '活跃客户数', value: '1,517', delta: '+62 户', deltaCls: 'up', primary: true },
        { label: 'TOP3 行业占比', value: '74%', delta: '行业集中', deltaCls: 'warn' },
        { label: '客单价（元）', value: '2,140', delta: '+3.6%', deltaCls: 'up' },
        { label: '新客占比', value: '28.4%', delta: '+1.8 pct', deltaCls: 'up' }
      ],
      trend: { months: ['1月','2月','3月','4月','5月','6月'], values: [1280, 1320, 1380, 1432, 1480, 1517], forecast: [1565, 1610, 1660] },
      region: { names: ['电子产品','快消品','服装服饰','家居家装','食品生鲜','其他'], values: [486, 364, 273, 212, 120, 62] },
      channel: [
        { name: '电子产品', value: 32 }, { name: '快消品', value: 24 }, { name: '服装服饰', value: 18 },
        { name: '家居家装', value: 14 }, { name: '食品生鲜', value: 8 }, { name: '其他', value: 4 }
      ],
      gauge: 88,
      customers: { names: ['上海伟业','北京华信','深圳鼎盛','广州益丰','杭州凯越','成都领航','南京晨光','苏州博远','武汉博通','西安兴达'], values: [320, 285, 264, 232, 218, 196, 184, 172, 158, 144] },
      productMix: {
        months: ['1月','2月','3月','4月','5月','6月'],
        series: [
          { name: '电子产品', values: [380, 410, 430, 450, 470, 486] },
          { name: '快消品', values: [280, 300, 320, 340, 350, 364] },
          { name: '其他', values: [620, 610, 630, 642, 660, 667] }
        ]
      },
      insight: '电子产品客户占比 32%，TOP3 行业贡献 74% 销售额，行业集中度较高；建议针对头部行业定制专属解决方案与续约策略，并启动腰部行业的拓展计划。',
      tags: ['电子产品TOP1','TOP3占74%','行业集中度高','新客 +1.8pct']
    },
    b7: {
      title: '客户复购看板',
      updatedAt: '今日 07:50',
      kpis: [
        { label: '老客复购率', value: '38.5%', delta: '+2.3 pct', deltaCls: 'up', primary: true },
        { label: '半年回购贡献', value: '62%', delta: '主力来源', deltaCls: 'up' },
        { label: '沉睡客户数', value: '342', delta: '需召回', deltaCls: 'warn' },
        { label: '人均订单数', value: '4.6', delta: '+0.4', deltaCls: 'up' }
      ],
      trend: { months: ['1月','2月','3月','4月','5月','6月'], values: [32, 33, 34.4, 36.2, 37.5, 38.5], forecast: [39.4, 40.2, 41.0] },
      region: { names: ['1次','2次','3次','4次','5次以上'], values: [620, 380, 240, 180, 97] },
      channel: [
        { name: '老客', value: 62 }, { name: '半年内回购', value: 24 },
        { name: '新客', value: 10 }, { name: '其他', value: 4 }
      ],
      gauge: 76,
      customers: { names: ['客户A','客户B','客户C','客户D','客户E','客户F','客户G','客户H','客户I','客户J'], values: [12, 11, 10, 9, 8, 7, 7, 6, 5, 5] },
      productMix: {
        months: ['1月','2月','3月','4月','5月','6月'],
        series: [
          { name: '高频复购', values: [240, 256, 264, 280, 286, 296] },
          { name: '中频复购', values: [180, 188, 196, 210, 218, 224] },
          { name: '低频复购', values: [120, 124, 132, 140, 144, 148] }
        ]
      },
      insight: '老客户复购率持续提升至 38.5%，6 个月内回购客户贡献 62% 销售额；建议针对沉睡客户启动定向召回活动，结合优惠券与新品试用礼，目标重新激活 30% 客群。',
      tags: ['复购率 38.5%','半年回购贡献62%','沉睡客户342','人均订单 +0.4']
    },
    b8: {
      title: '关键经营指标看板',
      updatedAt: '今日 09:40',
      kpis: [
        { label: '核心 KPI 数', value: '12', delta: '本季度跟踪', deltaCls: 'up', primary: true },
        { label: '达标项', value: '9', delta: '9/12 达标', deltaCls: 'up' },
        { label: '预警项', value: '3', delta: '需聚焦', deltaCls: 'warn' },
        { label: '综合得分', value: '88', delta: 'A · 良好', deltaCls: 'up' }
      ],
      trend: { months: ['1月','2月','3月','4月','5月','6月'], values: [78, 82, 84, 86, 87, 88], forecast: [89, 90, 91] },
      region: { names: ['销售','利润','客户','渠道','库存','人效'], values: [92, 88, 84, 80, 76, 90] },
      channel: [
        { name: '销售', value: 28 }, { name: '利润', value: 22 }, { name: '客户', value: 18 },
        { name: '渠道', value: 14 }, { name: '库存', value: 10 }, { name: '人效', value: 8 }
      ],
      gauge: 88,
      customers: { names: ['销售额','毛利率','复购率','客单价','转化率','库存周转','回款率','费用率','市占率','员工人效','NPS','投诉率'], values: [98, 95, 92, 90, 88, 86, 84, 82, 80, 78, 75, 72] },
      productMix: {
        months: ['1月','2月','3月','4月','5月','6月'],
        series: [
          { name: '销售类', values: [40, 42, 44, 48, 50, 52] },
          { name: '利润类', values: [24, 26, 28, 32, 34, 36] },
          { name: '运营类', values: [14, 14, 12, 6, 3, 0] }
        ]
      },
      insight: '12 项核心 KPI 中 9 项达标、3 项预警；目标完成率 86% 已接近季度阈值，建议聚焦未达成的关键品类与回款率指标，于 7 月冲刺达成季度目标。',
      tags: ['9/12达标','综合得分88','回款率预警','聚焦Q末冲刺']
    }
  };

  function cloneBoardData(data) {
    return JSON.parse(JSON.stringify(data));
  }

  BOARD_DATA.ai1 = Object.assign(cloneBoardData(BOARD_DATA.b1), {
    boardEngine: 'ai-html',
    viewType: 'query-html',
    title: '华东区销售趋势分析',
    meta: '来源：智能问数完整结果 · 当前版本 V1 · 版本生成：2026/9/23 10:18',
    layout: 'channel-after-trend',
    insight: '华东区近 6 个月销售额持续增长，6 月达到 3,248 万元；4 月增幅最明显，后续应重点关注目标缺口与区域贡献差异。',
    tags: ['连续增长', '4月增速明显', '6月达到峰值'],
    querySnapshot: {
      mode: 'qa',
      modeLabel: '交互问数',
      question: '近6个月华东区销售额趋势如何？',
      conclusion: '华东区近 6 个月销售额持续增长，6 月达到 3,248 万元。',
      contentHtml:
        '<section class="insight-box"><p>华东区近 6 个月销售额由 2,180 万元增长至 3,248 万元，累计增长 49.0%。4 月环比增幅达到 15.1%，是本周期最明显的增长节点。</p>' +
          '<div class="tag-row"><span>连续增长</span><span>4月增速明显</span><span>6月达到峰值</span></div>' +
          '<div class="inline-table"><div class="result-table-toolbar"><span>明细数据</span></div><table><thead><tr><th>月份</th><th class="num">销售额（万元）</th><th class="num">环比增长</th></tr></thead>' +
          '<tbody><tr><td>1月</td><td class="num">2,180</td><td class="num">-</td></tr><tr><td>2月</td><td class="num">2,360</td><td class="num up">+8.3%</td></tr><tr><td>3月</td><td class="num">2,510</td><td class="num up">+6.4%</td></tr><tr><td>4月</td><td class="num">2,890</td><td class="num up">+15.1%</td></tr><tr><td>5月</td><td class="num">3,120</td><td class="num up">+8.0%</td></tr><tr><td>6月</td><td class="num">3,248</td><td class="num up">+4.1%</td></tr></tbody></table></div></section>' +
        '<section class="chart-card"><div class="chart-top"><h3>华东区销售额月度趋势</h3></div><div class="chart-area"><div class="chart-canvas saved-query-chart" data-saved-chart-index="0"></div></div></section>',
      chartOptions: [null],
      chartView: 'line',
      savedAt: '2026/9/23 10:18:00'
    }
  });


  // AI 看板的首轮编辑才突出目标缺口，组件看板的强调样式保持不变。
  BOARD_DATA.ai1.kpis.forEach(item => { if (item.label === '目标完成率') item.emphasis = false; });
  const categories = {
    "销售经营": ["ai1", "b1", "b2", "b3"], "财务分析": ["b4", "b5"],
    "客户运营": ["b6", "b7"], "管理层汇报": ["b8"]
  };
  AssetVersions.register("board", Object.entries(categories).flatMap(([category, ids]) => ids.map(id => {
    const { updatedAt, ...snapshot } = BOARD_DATA[id];
    const info = { id, name: snapshot.title, category };
    if (snapshot.boardEngine !== "ai-html") {
      return { ...info, updatedAt, snapshot: { ...snapshot, boardEngine: "component" } };
    }
    return { ...info, versions: [{
      version: 1, time: "2026/9/23 10:18:00", snapshot,
      source: "问数结果保存", summary: "创建看板初始版本。"
    }] };
  })));
})();
