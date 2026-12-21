(function () {
  let _chartUid = 0;
  function ap(type, title) {
    _chartUid += 1;
    return (
      '<div class="asset-preview" data-chart="' + type + '" data-chart-title="' + escapeAttr(title) + '" data-chart-id="rc' + _chartUid + '">' +
        '<div class="ap-head"><span class="ap-tag">' + tagLabel(type) + '</span><span>' + escapeHTML(title) + '</span></div>' +
        '<div class="ap-body chart-canvas"></div>' +
      '</div>'
    );
  }
  function tagLabel(t) {
    return ({
      line: '趋势', bar: '柱状', 'bar-h': '条形', 'stacked-bar': '堆叠柱',
      pie: '饼图', funnel: '漏斗', radar: '雷达', heatmap: '热力'
    })[t] || '图表';
  }
  function escapeAttr(s) {
    return String(s || '').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  const REPORT_DATA = {
    // ============================================================
    // r1 · 二季度销售复盘报告（核心样例，5 节，最详细）
    // ============================================================
    r1: {
      title: '二季度销售复盘报告',
      metaTop: '来源：智能问数数据解读、归因分析、我的仪表盘 · 数据周期：2026-04-01 ~ 2026-06-30',
      generatedAt: '2026-06-30',
      type: '经营分析 · 季度复盘',
      sections: [
        { id: 's1', name: '一、经营概览' },
        { id: 's2', name: '二、区域销售表现' },
        { id: 's3', name: '三、异常增长归因' },
        { id: 's4', name: '四、问题与风险' },
        { id: 's5', name: '五、经营建议' }
      ],
      body:
        '<p>本报告基于智能问数二季度全量数据自动生成，覆盖经营全景、区域、渠道、产品、客户五大维度，重点回答"二季度做得如何、靠什么增长、有什么风险、下一步怎么做"四个核心问题，可作为经营会议汇报与下季度策略输入。</p>' +
        '<div class="tag-row">' +
          '<span class="tag">趋势上行</span>' +
          '<span class="tag">华东主力</span>' +
          '<span class="tag">线上渠道领跑</span>' +
          '<span class="tag">TOP10 集中度 67%</span>' +
          '<span class="tag">目标差距 14%</span>' +
        '</div>' +

        '<h2 id="s1">一、经营概览</h2>' +
        '<p>二季度整体销售保持增长态势，华东区连续 6 个月环比正增长，线上电商与重点客户订单释放是主要增长引擎；目标完成率 86%，距离季度目标仍有 14%，6 月需重点冲刺。</p>' +
        '<div class="kpi-row">' +
          '<div class="kpi-card"><div class="lbl">销售额（万元）</div><div class="val">9,258</div><div class="delta up">同比 +12.4% · 环比 +4.1%</div></div>' +
          '<div class="kpi-card"><div class="lbl">订单量（单）</div><div class="val">52,140</div><div class="delta up">同比 +8.6% · 环比 +2.3%</div></div>' +
          '<div class="kpi-card"><div class="lbl">客单价（元）</div><div class="val">1,776</div><div class="delta up">同比 +3.5% · 环比 +1.8%</div></div>' +
          '<div class="kpi-card"><div class="lbl">目标完成率</div><div class="val">86%</div><div class="delta warn">距目标 14%，需关注</div></div>' +
        '</div>' +
        '<h3>1.1 同比 / 环比对比</h3>' +
        '<ul>' +
          '<li>同比增长：销售额 <strong>+12.4%</strong>，订单量 <strong>+8.6%</strong>，客单价 <strong>+3.5%</strong>，整体跑赢去年同期。</li>' +
          '<li>环比 1 季度：销售额 <strong>+4.1%</strong>，进入二季度后增长斜率明显抬升，4-6 月持续正向。</li>' +
          '<li>累计达成率：上半年合计 <strong>62%</strong>，下半年需在 7-9 月完成 <strong>≥48%</strong> 的全年目标节奏。</li>' +
        '</ul>' +
        ap('line', '二季度销售额走势 · 4-6 月环比变化') +
        '<blockquote><strong>结论：</strong>整体处于稳步上行通道，但目标节奏仍偏慢，6 月已进入冲刺窗口期，建议聚焦未达成的细分品类与客户。</blockquote>' +

        '<h2 id="s2">二、区域销售表现</h2>' +
        '<p>二季度六大区销售额合计 <strong>9,258 万元</strong>，TOP3 大区合计贡献 <strong>69.7%</strong>，呈现"东高西低、华东独大"格局。</p>' +
        '<table class="data-table">' +
          '<thead><tr><th>大区</th><th class="num">销售额（万）</th><th class="num">环比</th><th class="num">同比</th><th>主要动因</th></tr></thead>' +
          '<tbody>' +
            '<tr><td>华东</td><td class="num">3,248</td><td class="num">+5.4%</td><td class="num">+18.2%</td><td>线上促销 + 大客户订单</td></tr>' +
            '<tr><td>华南</td><td class="num">2,156</td><td class="num">+3.8%</td><td class="num">+11.6%</td><td>新品上市 + 直播专场</td></tr>' +
            '<tr><td>华北</td><td class="num">1,053</td><td class="num">+2.1%</td><td class="num">+6.7%</td><td>稳态运营，渠道下沉</td></tr>' +
            '<tr><td>西南</td><td class="num">982</td><td class="num">+1.4%</td><td class="num">+8.0%</td><td>区域代理增量</td></tr>' +
            '<tr><td>华中</td><td class="num">896</td><td class="num">+0.9%</td><td class="num">+4.5%</td><td>持平，缺亮点</td></tr>' +
            '<tr><td>东北</td><td class="num">923</td><td class="num">+0.4%</td><td class="num">+1.2%</td><td>增速放缓，需关注</td></tr>' +
          '</tbody>' +
        '</table>' +
        ap('bar', '六大区销售额分布与环比') +
        '<h3>2.1 华东区重点城市</h3>' +
        '<p>华东 6 月销售额 <strong>3,248 万元</strong>，较 1 月增长约 <strong>49.0%</strong>。上海、杭州、苏州、南京合计贡献华东区 <strong>78.4%</strong> 销售额。</p>' +
        '<ul>' +
          '<li>上海：1,124 万元（占比 34.6%），线上电商占比 46%；</li>' +
          '<li>杭州：812 万元（占比 25.0%），私域社群复购率 38%；</li>' +
          '<li>苏州：456 万元（占比 14.0%），大客户订单提升 21%；</li>' +
          '<li>南京：154 万元（占比 4.7%），新品贡献 32%。</li>' +
        '</ul>' +

        '<h2 id="s3">三、异常增长归因</h2>' +
        '<p>二季度共出现 3 次异常增长信号，由智能问数自动识别并完成归因：</p>' +
        '<h3>3.1 4 月销售额环比 +15.1%</h3>' +
        '<ul>' +
          '<li>促销活动贡献：<strong>+6.2%</strong>，主要来自"清明 3 折券"与"五一预热"叠加；</li>' +
          '<li>新品贡献：<strong>+4.5%</strong>，"智能 Pro 系列"开局亮眼；</li>' +
          '<li>渠道扩张：<strong>+2.4%</strong>，新增 2 家区域代理；</li>' +
          '<li>自然增长：<strong>+2.0%</strong>，与季节性需求一致。</li>' +
        '</ul>' +
        ap('stacked-bar', '4 月销售额增量结构拆解') +
        '<h3>3.2 5 月华南区直播专场单日突破 320 万</h3>' +
        '<p>5 月 18 日华南区直播专场单日 GMV <strong>328 万元</strong>，是过去 12 个月单日最高值，主要源于头部主播首播 + 新品组合。建议沉淀该模型作为标准化打法。</p>' +
        '<h3>3.3 6 月线上电商渠道占比突破 40%</h3>' +
        '<p>线上电商渠道占比由 1 月 33% 提升至 6 月 <strong>40.6%</strong>，已超过门店零售成为第一大渠道。需要同步评估履约、客服、售后链路的承载能力。</p>' +
        '<blockquote><strong>归因结论：</strong>本季度增长 70% 来自"促销 + 新品 + 渠道结构升级"，自然增长占比下降，提示需要持续投入"主动经营动作"才能维持当前增速。</blockquote>' +

        '<h2 id="s4">四、问题与风险</h2>' +
        '<p>本季度数据中识别 4 项需要管理层关注的风险：</p>' +
        '<ol>' +
          '<li><strong>北区（华北/东北）目标完成率偏低</strong>：分别为 79% / 76%，连续两月低于公司均值 7-10 个百分点。</li>' +
          '<li><strong>库存周转天数上升</strong>：从 38 天上升到 42 天，部分长尾 SKU 周转超过 90 天。</li>' +
          '<li><strong>TOP10 客户集中度偏高</strong>：合计贡献 67%，其中 3 家头部客户近 90 天订单频次下降 ≥30%，存在流失风险。</li>' +
          '<li><strong>毛利率小幅承压</strong>：综合毛利率 26.8%，环比下降 <strong>0.6 pct</strong>，受促销外溢影响。</li>' +
        '</ol>' +
        ap('heatmap', '六大区 × KPI 风险矩阵') +
        '<blockquote><strong>风险提示：</strong>若库存与流失同时恶化，预计三季度毛利率额外承压 0.5-1.0 pct。建议优先处理库存与流失客户两件事。</blockquote>' +

        '<h2 id="s5">五、经营建议</h2>' +
        '<p>结合数据洞察与策略可执行性，建议下季度从短期、中期、长期三个层次推进：</p>' +
        '<h3>5.1 短期（1-30 天）</h3>' +
        '<ul>' +
          '<li>北区启动"促销补强"专项：模板复用华东 4 月活动，目标月销售额 +8%；</li>' +
          '<li>头部客户 3 家进行 1V1 走访，结合"专属服务包"挽回订单；</li>' +
          '<li>对周转 ≥90 天的长尾 SKU 启动清仓促销，目标 30 天降至 50 天以内。</li>' +
        '</ul>' +
        '<h3>5.2 中期（30-90 天）</h3>' +
        '<ul>' +
          '<li>把华东"线上促销 + 大客户运营 + 仓配优化"三合一打法标准化，输出复制 SOP；</li>' +
          '<li>建立 RFM 客户分层运营机制，按月跟踪流失预警与召回率；</li>' +
          '<li>在线上电商渠道上线"加购→下单"减损方案，目标提升整体转化 1-2 pct。</li>' +
        '</ul>' +
        '<h3>5.3 长期（季度以上）</h3>' +
        '<ul>' +
          '<li>形成"经营会议看板 + 周报报告 + 月度策略复盘"三位一体的数据驱动经营节奏；</li>' +
          '<li>新品发布节奏稳定在每月 1-2 款，保持 12% 新品贡献；</li>' +
          '<li>构建毛利率护城河：高端 + 新品销售占比目标提升至 75%。</li>' +
        '</ul>' +
        '<blockquote><strong>下季度目标：</strong>销售额 ≥10,200 万元，目标完成率 ≥95%，综合毛利率回升至 27.5%，TOP10 客户集中度下降到 60% 以内。</blockquote>'
    },

    // ============================================================
    // r2 · 4月经营分析报告（月度，5 节）
    // ============================================================
    r2: {
      title: '4 月经营分析报告',
      metaTop: '来源：智能问数 + 我的仪表盘 · 数据周期：2026-04-01 ~ 2026-04-30',
      generatedAt: '2026-05-02',
      type: '月度分析',
      sections: [
        { id: 's1', name: '一、KPI 概览' },
        { id: 's2', name: '二、增长拆解' },
        { id: 's3', name: '三、区域 / 渠道 / 产品' },
        { id: 's4', name: '四、风险预警' },
        { id: 's5', name: '五、5 月行动建议' }
      ],
      body:
        '<p>4 月是二季度开局月，整体销售在促销与新品双重驱动下出现明显提速，需要重点判断"提速是否可持续"以及"5 月如何保持节奏"。</p>' +

        '<h2 id="s1">一、KPI 概览</h2>' +
        '<div class="kpi-row">' +
          '<div class="kpi-card"><div class="lbl">销售额（万元）</div><div class="val">2,890</div><div class="delta up">环比 +15.1%</div></div>' +
          '<div class="kpi-card"><div class="lbl">订单量（单）</div><div class="val">15,360</div><div class="delta up">环比 +8.4%</div></div>' +
          '<div class="kpi-card"><div class="lbl">客单价（元）</div><div class="val">1,882</div><div class="delta up">环比 +1.8%</div></div>' +
          '<div class="kpi-card"><div class="lbl">毛利率</div><div class="val">27.1%</div><div class="delta down">环比 -0.4 pct</div></div>' +
        '</div>' +
        '<p>销售额、订单、客单价均环比正向，但毛利率环比下降 0.4 pct，提示促销活动对利润有一定外溢。</p>' +

        '<h2 id="s2">二、增长拆解</h2>' +
        '<p>使用增长拆解模型，将本月环比增长 +15.1% 拆为 4 部分：</p>' +
        '<ul>' +
          '<li>促销贡献：<strong>+6.2 pct</strong>，"清明 3 折券" + "五一预热" 叠加；</li>' +
          '<li>新品贡献：<strong>+4.5 pct</strong>，"智能 Pro 系列" 单月销量 1,820 台；</li>' +
          '<li>渠道扩张：<strong>+2.4 pct</strong>，新增 2 家区域代理 + 抖音直播专场；</li>' +
          '<li>自然增长：<strong>+2.0 pct</strong>，与季节性需求一致。</li>' +
        '</ul>' +
        ap('stacked-bar', '4 月销售额增长结构（促销/新品/渠道/自然）') +

        '<h2 id="s3">三、区域 / 渠道 / 产品</h2>' +
        '<h3>3.1 区域</h3>' +
        '<table class="data-table">' +
          '<thead><tr><th>大区</th><th class="num">销售额（万）</th><th class="num">环比</th><th class="num">完成率</th></tr></thead>' +
          '<tbody>' +
            '<tr><td>华东</td><td class="num">1,082</td><td class="num">+18.6%</td><td class="num">94%</td></tr>' +
            '<tr><td>华南</td><td class="num">678</td><td class="num">+12.5%</td><td class="num">88%</td></tr>' +
            '<tr><td>华北</td><td class="num">348</td><td class="num">+5.2%</td><td class="num">79%</td></tr>' +
            '<tr><td>西南</td><td class="num">312</td><td class="num">+4.1%</td><td class="num">82%</td></tr>' +
            '<tr><td>华中</td><td class="num">280</td><td class="num">+3.0%</td><td class="num">81%</td></tr>' +
            '<tr><td>东北</td><td class="num">190</td><td class="num">+0.4%</td><td class="num">76%</td></tr>' +
          '</tbody>' +
        '</table>' +
        '<h3>3.2 渠道</h3>' +
        '<p>线上电商占比 <strong>38%</strong>（环比 +2 pct），门店零售 <strong>26%</strong>，大客户直销 <strong>18%</strong>，经销商分销 <strong>12%</strong>，其他 6%。</p>' +
        '<h3>3.3 产品</h3>' +
        '<p>"智能 Pro 系列"贡献单月销售 <strong>510 万元</strong>（占 17.6%）；老品维稳系列环比 -3.2%，需要持续关注。</p>' +
        ap('pie', '4 月渠道销售占比') +

        '<h2 id="s4">四、风险预警</h2>' +
        '<ul>' +
          '<li>北区目标完成率仅 79%，连续两月低于均值；</li>' +
          '<li>库存周转天数从 38 天上升到 42 天，部分长尾 SKU ≥90 天；</li>' +
          '<li>毛利率环比 -0.4 pct，促销外溢风险初现。</li>' +
        '</ul>' +
        '<blockquote><strong>风险提示：</strong>促销驱动型增长不可持续，5 月起需要逐步降低促销依赖，提升新品与高毛利产品占比。</blockquote>' +

        '<h2 id="s5">五、5 月行动建议</h2>' +
        '<ol>' +
          '<li>对北区启动"促销补强"专项，目标 5 月销售额 +8%；</li>' +
          '<li>慢动品清仓降价，将整体库存周转控制在 40 天以内；</li>' +
          '<li>在主推新品上加大种草投入，目标新品贡献维持在 15% 以上；</li>' +
          '<li>线上渠道履约 SLA 检查：发货时效目标 ≤24h，售后响应 ≤2h。</li>' +
        '</ol>'
    },

    // ============================================================
    // r3 · 华东区销售专题分析（区域专题，5 节）
    // ============================================================
    r3: {
      title: '华东区销售专题分析',
      metaTop: '来源：智能问数 · 区域专题 · 数据周期：2026-01-01 ~ 2026-06-30',
      generatedAt: '2026-06-28',
      type: '区域专题',
      sections: [
        { id: 's1', name: '一、华东区表现' },
        { id: 's2', name: '二、城市分布' },
        { id: 's3', name: '三、增长驱动因子' },
        { id: 's4', name: '四、对比其他大区' },
        { id: 's5', name: '五、复制建议' }
      ],
      body:
        '<p>华东区已连续 6 个月成为全国销售增长的核心引擎。本报告聚焦"华东到底强在哪里、能否复制到其他大区"两个问题。</p>' +

        '<h2 id="s1">一、华东区表现</h2>' +
        '<div class="kpi-row cols-3">' +
          '<div class="kpi-card"><div class="lbl">华东上半年销售（万元）</div><div class="val">4,820</div><div class="delta up">同比 +18.2%</div></div>' +
          '<div class="kpi-card"><div class="lbl">销售贡献</div><div class="val">35.1%</div><div class="delta up">领跑全国</div></div>' +
          '<div class="kpi-card"><div class="lbl">连续增长</div><div class="val">6 个月</div><div class="delta up">环比均为正</div></div>' +
        '</div>' +

        '<h2 id="s2">二、城市分布</h2>' +
        '<p>上海、杭州、苏州、南京 4 城合计贡献华东区 <strong>78.4%</strong> 销售，是区域绝对主力：</p>' +
        '<table class="data-table">' +
          '<thead><tr><th>城市</th><th class="num">销售额（万）</th><th class="num">区内占比</th><th>主要驱动</th></tr></thead>' +
          '<tbody>' +
            '<tr><td>上海</td><td class="num">1,668</td><td class="num">34.6%</td><td>线上 + 大客户</td></tr>' +
            '<tr><td>杭州</td><td class="num">1,205</td><td class="num">25.0%</td><td>私域复购 + 直播</td></tr>' +
            '<tr><td>苏州</td><td class="num">675</td><td class="num">14.0%</td><td>大客户订单</td></tr>' +
            '<tr><td>南京</td><td class="num">228</td><td class="num">4.7%</td><td>新品贡献</td></tr>' +
            '<tr><td>其他</td><td class="num">1,044</td><td class="num">21.7%</td><td>稳态运营</td></tr>' +
          '</tbody>' +
        '</table>' +
        ap('bar', '华东区各城市销售额占比') +

        '<h2 id="s3">三、增长驱动因子</h2>' +
        '<ul>' +
          '<li><strong>线上电商渠道渗透率 42%</strong>，高于公司均值 4 pct；抖音、小红书贡献尤为突出；</li>' +
          '<li><strong>大客户订单占比 31%</strong>，比公司均值高 13 pct，集中度高带来稳定基本盘；</li>' +
          '<li><strong>仓配优化降本 8%</strong>，长三角统仓策略降低物流成本；</li>' +
          '<li><strong>新品复购率高出均值 5 pct</strong>，主推新品在华东接受度更高。</li>' +
        '</ul>' +
        '<blockquote><strong>核心洞察：</strong>华东区不是单点突破，而是 "线上渠道 + 大客户运营 + 仓配优化" 的<strong>组合拳</strong>。</blockquote>' +

        '<h2 id="s4">四、对比其他大区</h2>' +
        ap('radar', '华东 vs 华南/华北/西南 多维对比') +
        '<p>从渠道结构、客户集中度、新品贡献、库存周转 4 个维度对比：</p>' +
        '<ul>' +
          '<li>渠道结构：华东线上占比领先 5-8 pct；</li>' +
          '<li>客户集中度：华东 31%，华南 22%，其他大区 ≤18%；</li>' +
          '<li>新品贡献：华东 18%，行业均值 12%；</li>' +
          '<li>库存周转：华东 32 天，全国均值 42 天。</li>' +
        '</ul>' +

        '<h2 id="s5">五、复制建议</h2>' +
        '<ol>' +
          '<li>把"线上促销 + 大客户运营 + 仓配优化"三合一打法形成 SOP，输出到其他大区；</li>' +
          '<li>先在华南区做 30 天试点，目标销售额提升 ≥10%；</li>' +
          '<li>培训跨区域销售经理 8 人，组建"华东打法推广小组"；</li>' +
          '<li>建立月度复制效果跟踪看板，回看每个动作的 ROI。</li>' +
        '</ol>'
    },

    // ============================================================
    // r4 · 渠道转化专项报告（5 节）
    // ============================================================
    r4: {
      title: '渠道转化专项报告',
      metaTop: '来源：智能问数 + 渠道数据 · 数据周期：2026-04-01 ~ 2026-06-30',
      generatedAt: '2026-06-22',
      type: '渠道分析',
      sections: [
        { id: 's1', name: '一、渠道整体表现' },
        { id: 's2', name: '二、转化漏斗' },
        { id: 's3', name: '三、TOP 渠道复盘' },
        { id: 's4', name: '四、对比标杆' },
        { id: 's5', name: '五、优化方向' }
      ],
      body:
        '<p>本报告聚焦"渠道结构 + 转化漏斗 + TOP 渠道"三个维度，回答"哪些渠道值得加大投入、哪些环节流失最大、如何提升转化"。</p>' +

        '<h2 id="s1">一、渠道整体表现</h2>' +
        '<div class="kpi-row">' +
          '<div class="kpi-card"><div class="lbl">线上电商占比</div><div class="val">38%</div><div class="delta up">+3.2 pct</div></div>' +
          '<div class="kpi-card"><div class="lbl">门店零售占比</div><div class="val">26%</div><div class="delta down">-1.5 pct</div></div>' +
          '<div class="kpi-card"><div class="lbl">大客户直销</div><div class="val">18%</div><div class="delta up">+0.8 pct</div></div>' +
          '<div class="kpi-card"><div class="lbl">经销商分销</div><div class="val">12%</div><div class="delta down">-0.5 pct</div></div>' +
        '</div>' +
        ap('pie', '渠道销售占比结构') +

        '<h2 id="s2">二、转化漏斗</h2>' +
        '<table class="data-table">' +
          '<thead><tr><th>环节</th><th class="num">数量</th><th class="num">环节转化率</th><th>说明</th></tr></thead>' +
          '<tbody>' +
            '<tr><td>访问</td><td class="num">1,260,000</td><td class="num">—</td><td>全渠道总曝光</td></tr>' +
            '<tr><td>加购</td><td class="num">231,840</td><td class="num">18.4%</td><td>关键种草节点</td></tr>' +
            '<tr><td>下单</td><td class="num">97,605</td><td class="num">42.1%</td><td><strong>最大流失点</strong></td></tr>' +
            '<tr><td>支付</td><td class="num">85,404</td><td class="num">87.5%</td><td>履约完成关键</td></tr>' +
          '</tbody>' +
        '</table>' +
        ap('funnel', '全渠道转化漏斗（访问→加购→下单→支付）') +
        '<blockquote><strong>关键发现：</strong>"加购 → 下单"环节流失 57.9%，是渠道转化中<strong>最大的漏点</strong>，建议优先优化。</blockquote>' +

        '<h2 id="s3">三、TOP 渠道复盘</h2>' +
        '<ul>' +
          '<li><strong>抖音电商</strong>：月增 22%，新品种草能力强，建议加大头部主播合作；</li>' +
          '<li><strong>小红书</strong>：客单价 +18%，带来高质量流量，但下单转化偏低；</li>' +
          '<li><strong>私域社群</strong>：复购率 38.5%，是高质量稳定来源，建议加大老客运营投入；</li>' +
          '<li><strong>线下旗舰店</strong>：客单价 +25%，体验优势明显，但流量增速放缓。</li>' +
        '</ul>' +

        '<h2 id="s4">四、对比标杆</h2>' +
        '<p>对比行业标杆品牌（去匿名）的渠道转化数据：</p>' +
        '<table class="data-table">' +
          '<thead><tr><th>指标</th><th class="num">本品牌</th><th class="num">标杆 A</th><th class="num">差距</th></tr></thead>' +
          '<tbody>' +
            '<tr><td>访问→加购</td><td class="num">18.4%</td><td class="num">22.0%</td><td class="num">-3.6 pct</td></tr>' +
            '<tr><td>加购→下单</td><td class="num">42.1%</td><td class="num">55.0%</td><td class="num">-12.9 pct</td></tr>' +
            '<tr><td>下单→支付</td><td class="num">87.5%</td><td class="num">90.0%</td><td class="num">-2.5 pct</td></tr>' +
          '</tbody>' +
        '</table>' +

        '<h2 id="s5">五、优化方向</h2>' +
        '<ol>' +
          '<li>"加购→下单"环节加入"限时凑单礼"，预计提升 3-5 pct；</li>' +
          '<li>私域加大老客复购弹窗、专属优惠券；</li>' +
          '<li>抖音/小红书内容矩阵升级，强化"加购引导"模板；</li>' +
          '<li>线下门店补强"扫码进店、私域沉淀"链路。</li>' +
        '</ol>' +
        '<p>预计整体转化提升 <strong>1-2 pct</strong>，单月可带来约 <strong>+3.5%</strong> 销售增量。</p>'
    },

    // ============================================================
    // r5 · 产品线毛利分析报告（5 节）
    // ============================================================
    r5: {
      title: '产品线毛利分析报告',
      metaTop: '来源：智能问数 · 产品专题 · 数据周期：2026-04-01 ~ 2026-06-30',
      generatedAt: '2026-06-18',
      type: '产品分析',
      sections: [
        { id: 's1', name: '一、产品线毛利率' },
        { id: 's2', name: '二、TOP 单品贡献' },
        { id: 's3', name: '三、低效产品' },
        { id: 's4', name: '四、新品节奏' },
        { id: 's5', name: '五、产品策略' }
      ],
      body:
        '<p>本报告聚焦"高端 / 主推 / 老品 / 长尾"四类产品的销售与毛利结构，识别 TOP 与低效 SKU，为下半年产品策略提供数据依据。</p>' +

        '<h2 id="s1">一、产品线毛利率</h2>' +
        '<table class="data-table">' +
          '<thead><tr><th>产品线</th><th class="num">销售占比</th><th class="num">毛利率</th><th class="num">贡献毛利</th><th>评价</th></tr></thead>' +
          '<tbody>' +
            '<tr><td>高端系列</td><td class="num">35%</td><td class="num">32.6%</td><td class="num">42.4%</td><td>核心利润源</td></tr>' +
            '<tr><td>主推新品</td><td class="num">35%</td><td class="num">28.4%</td><td class="num">36.9%</td><td>增长引擎</td></tr>' +
            '<tr><td>老品维稳</td><td class="num">22%</td><td class="num">21.2%</td><td class="num">17.4%</td><td>稳态承接</td></tr>' +
            '<tr><td>长尾产品</td><td class="num">8%</td><td class="num">14.5%</td><td class="num">3.3%</td><td><strong>清退候选</strong></td></tr>' +
          '</tbody>' +
        '</table>' +
        '<p>高端 + 主推合计销售占比 <strong>70%</strong>，贡献毛利 <strong>79%</strong>，是利润核心；长尾产品销售 8%、毛利贡献仅 3.3%，性价比偏低。</p>' +
        ap('bar', '产品线销售 vs 毛利贡献') +

        '<h2 id="s2">二、TOP 单品贡献</h2>' +
        '<p>TOP10 单品合计销售占比 <strong>45%</strong>，毛利贡献占比 <strong>52%</strong>：</p>' +
        '<ol>' +
          '<li>智能 Pro 系列：销售占比 <strong>11.2%</strong>，毛利贡献 <strong>18%</strong>；</li>' +
          '<li>经典旗舰系列：销售占比 8.6%，毛利贡献 11.5%；</li>' +
          '<li>主推家居 X 系列：销售 6.3%，毛利 7.8%；</li>' +
          '<li>主推办公 S 系列：销售 5.1%，毛利 5.9%；</li>' +
          '<li>(其他 6 款 TOP 单品合计)：销售 13.8%，毛利 8.8%。</li>' +
        '</ol>' +

        '<h2 id="s3">三、低效产品</h2>' +
        '<ul>' +
          '<li><strong>23% 的 SKU</strong>贡献销售不足 5%，且毛利率低于 18%；</li>' +
          '<li>其中 <strong>12% 的 SKU</strong> 库存周转 ≥90 天，长期占用仓储；</li>' +
          '<li>建议进入"清退评审流程"：30 天降价清仓，60 天下架，90 天淘汰。</li>' +
        '</ul>' +
        '<blockquote><strong>清退预期：</strong>淘汰 23% 长尾 SKU 后，整体毛利率有望提升 0.6-0.8 pct，库存周转下降 4-6 天。</blockquote>' +

        '<h2 id="s4">四、新品节奏</h2>' +
        '<p>上半年共发布新品 <strong>9 款</strong>，其中：</p>' +
        '<ul>' +
          '<li>3 款进入 TOP10 单品（开局亮眼）；</li>' +
          '<li>4 款表现中规中矩，处于成长期；</li>' +
          '<li>2 款开局乏力，建议在 30 天观察后做去留决策。</li>' +
        '</ul>' +
        ap('line', '新品上市后 8 周销量曲线') +

        '<h2 id="s5">五、产品策略</h2>' +
        '<ol>' +
          '<li>聚焦"高端 + 新品"：6 个月内销售占比目标提升至 75%；</li>' +
          '<li>建立每月新品发布节奏，保持 12% 新品贡献；</li>' +
          '<li>启动长尾 SKU 清退专项，60 天内淘汰 100+ 款；</li>' +
          '<li>强化 TOP10 单品的"延展系列"与"配件加售"组合，提高客单。</li>' +
        '</ol>'
    },

    // ============================================================
    // r6 · 重点客户复购报告（5 节）
    // ============================================================
    r6: {
      title: '重点客户复购报告',
      metaTop: '来源：智能问数 · 客户专题 · 数据周期：2026-01-01 ~ 2026-06-30',
      generatedAt: '2026-06-12',
      type: '客户分析',
      sections: [
        { id: 's1', name: '一、TOP10 客户贡献' },
        { id: 's2', name: '二、复购周期' },
        { id: 's3', name: '三、流失预警' },
        { id: 's4', name: '四、客户健康度' },
        { id: 's5', name: '五、运营建议' }
      ],
      body:
        '<p>本报告聚焦头部客户的"贡献 / 复购 / 流失"三大维度，识别需要立即跟进的客户与运营动作。</p>' +

        '<h2 id="s1">一、TOP10 客户贡献</h2>' +
        '<p>TOP10 客户合计贡献销售约 <strong>67%</strong>，集中度较高：</p>' +
        '<table class="data-table">' +
          '<thead><tr><th>排名</th><th>客户</th><th class="num">上半年销售（万）</th><th class="num">占比</th><th>状态</th></tr></thead>' +
          '<tbody>' +
            '<tr><td>1</td><td>上海伟业</td><td class="num">320</td><td class="num">10.2%</td><td>稳定</td></tr>' +
            '<tr><td>2</td><td>北京华信</td><td class="num">285</td><td class="num">8.8%</td><td>稳定</td></tr>' +
            '<tr><td>3</td><td>深圳鼎盛</td><td class="num">264</td><td class="num">8.1%</td><td><strong>预警</strong></td></tr>' +
            '<tr><td>4</td><td>广州益丰</td><td class="num">232</td><td class="num">7.1%</td><td>稳定</td></tr>' +
            '<tr><td>5</td><td>杭州凯越</td><td class="num">218</td><td class="num">6.7%</td><td>稳定</td></tr>' +
            '<tr><td>6</td><td>成都领航</td><td class="num">196</td><td class="num">6.0%</td><td><strong>预警</strong></td></tr>' +
            '<tr><td>7</td><td>南京晨光</td><td class="num">184</td><td class="num">5.7%</td><td>稳定</td></tr>' +
            '<tr><td>8</td><td>苏州博远</td><td class="num">172</td><td class="num">5.3%</td><td>稳定</td></tr>' +
            '<tr><td>9</td><td>武汉博通</td><td class="num">158</td><td class="num">4.9%</td><td><strong>预警</strong></td></tr>' +
            '<tr><td>10</td><td>西安兴达</td><td class="num">144</td><td class="num">4.4%</td><td>稳定</td></tr>' +
          '</tbody>' +
        '</table>' +
        ap('bar-h', 'TOP10 客户销售贡献') +

        '<h2 id="s2">二、复购周期</h2>' +
        '<ul>' +
          '<li>头部客户（TOP10）：平均复购周期 <strong>28 天</strong>；</li>' +
          '<li>次头部（11-50）：平均复购周期 <strong>45 天</strong>；</li>' +
          '<li>长尾（50+）：平均复购周期 <strong>92 天</strong>。</li>' +
        '</ul>' +
        '<p>复购周期与客单价呈正相关，<strong>客单价高的客户复购更密集</strong>。</p>' +

        '<h2 id="s3">三、流失预警</h2>' +
        '<p>近 90 天内有 <strong>3 家头部客户</strong>订单频次下降超过 30%：</p>' +
        '<ol>' +
          '<li><strong>深圳鼎盛</strong>：近 90 天订单数 -42%，金额 -38%，建议立即由销售总监走访；</li>' +
          '<li><strong>成都领航</strong>：近 90 天订单数 -36%，主要是新品试单减少；</li>' +
          '<li><strong>武汉博通</strong>：近 90 天订单数 -31%，伴随客户内部采购流程变化。</li>' +
        '</ol>' +
        '<blockquote><strong>风险提示：</strong>3 家预警客户合计贡献 <strong>19% 销售额</strong>，若未及时挽回，下季度销售可能受到 4-5 pct 拖累。</blockquote>' +

        '<h2 id="s4">四、客户健康度</h2>' +
        ap('heatmap', '头部客户健康度（采购频次/金额/品类丰富度）') +
        '<p>使用"频次 + 金额 + 品类丰富度"三因子构建客户健康度评分（0-100）：</p>' +
        '<ul>' +
          '<li>得分 ≥80：5 家，稳定可深度运营；</li>' +
          '<li>得分 60-79：2 家，处于成长 / 维稳；</li>' +
          '<li>得分 ≤59：3 家，<strong>需要紧急介入</strong>。</li>' +
        '</ul>' +

        '<h2 id="s5">五、运营建议</h2>' +
        '<ol>' +
          '<li>对头部 10 家客户配置 1V1 客户经理，建立月度走访机制；</li>' +
          '<li>对预警 3 家启动"专属服务包"赠送策略，并安排销售总监层面拜访；</li>' +
          '<li>建立客户健康度月报，按月预警 + 月度复盘；</li>' +
          '<li>设置复购提醒规则：超复购周期 1.5 倍 → 自动预警 → 客户经理跟进。</li>' +
        '</ol>'
    },

    // ============================================================
    // r7 · 客户分层运营报告（5 节）
    // ============================================================
    r7: {
      title: '客户分层运营报告',
      metaTop: '来源：智能问数 · 客户分层 · 数据周期：2026-01-01 ~ 2026-06-30',
      generatedAt: '2026-06-08',
      type: '客户分析',
      sections: [
        { id: 's1', name: '一、客户分层模型' },
        { id: 's2', name: '二、分层贡献' },
        { id: 's3', name: '三、流失客户机会' },
        { id: 's4', name: '四、分层策略' },
        { id: 's5', name: '五、落地节奏' }
      ],
      body:
        '<p>本报告基于 RFM 模型（最近一次消费 / 频次 / 金额）将全部客户分为 4 层，并对每层提出差异化运营策略。</p>' +

        '<h2 id="s1">一、客户分层模型</h2>' +
        '<table class="data-table">' +
          '<thead><tr><th>层级</th><th class="num">客户量占比</th><th>定义</th><th>特征</th></tr></thead>' +
          '<tbody>' +
            '<tr><td>核心客户</td><td class="num">12%</td><td>R≥近 30 天 / F 高 / M 高</td><td>高频高额，活跃度高</td></tr>' +
            '<tr><td>重要客户</td><td class="num">18%</td><td>R 30-60 天 / F 中 / M 高</td><td>稳定贡献，有提升空间</td></tr>' +
            '<tr><td>普通客户</td><td class="num">46%</td><td>R 60-180 天 / F 低 / M 中</td><td>偶发性消费</td></tr>' +
            '<tr><td>流失客户</td><td class="num">24%</td><td>R≥180 天</td><td>需要召回</td></tr>' +
          '</tbody>' +
        '</table>' +
        ap('pie', '客户分层占比') +

        '<h2 id="s2">二、分层贡献</h2>' +
        '<ul>' +
          '<li>核心 + 重要客户：<strong>30% 客户量</strong>，贡献 <strong>78% 销售额</strong>；</li>' +
          '<li>普通客户：46% 客户量，贡献 18% 销售额；</li>' +
          '<li>流失客户：24% 客户量，仅占 4% 销售额。</li>' +
        '</ul>' +
        '<blockquote><strong>核心洞察：</strong>客户贡献符合"二八定律"，运营资源应优先倾斜核心 + 重要客户。</blockquote>' +

        '<h2 id="s3">三、流失客户机会</h2>' +
        '<p>对流失客户做二次画像：</p>' +
        '<ul>' +
          '<li>过去 12 个月仍有 <strong>18%</strong> 客户产生过 ≥1 次复购，是<strong>"可召回"</strong>客户；</li>' +
          '<li>剩余 82% 客户超过 180 天无任何动作，建议精准召回 + 阶梯优惠组合；</li>' +
          '<li>流失原因 TOP3：竞品价格优势（35%）、产品体验问题（22%）、售后不满意（15%）。</li>' +
        '</ul>' +
        ap('bar-h', '流失原因分布') +

        '<h2 id="s4">四、分层策略</h2>' +
        '<table class="data-table">' +
          '<thead><tr><th>层级</th><th>核心策略</th><th>差异化激励</th><th>触达频次</th></tr></thead>' +
          '<tbody>' +
            '<tr><td>核心</td><td>1V1 服务 + 专属顾问</td><td>专属价 + VIP 权益</td><td>每周 1 次</td></tr>' +
            '<tr><td>重要</td><td>私域社群 + 专属活动</td><td>满减券 + 提货券</td><td>每两周 1 次</td></tr>' +
            '<tr><td>普通</td><td>促销活动 + 内容种草</td><td>新人券 + 拼团</td><td>月度活动</td></tr>' +
            '<tr><td>流失</td><td>精准召回 + 阶梯优惠</td><td>沉睡唤醒券</td><td>季度 1-2 次</td></tr>' +
          '</tbody>' +
        '</table>' +

        '<h2 id="s5">五、落地节奏</h2>' +
        '<ol>' +
          '<li>第 1 个月：搭建分层标签 + 自动化触达流程；</li>' +
          '<li>第 2 个月：试点核心 + 重要客户的差异化策略，跟踪复购率；</li>' +
          '<li>第 3 个月：流失客户精准召回专项，目标召回率 ≥6%；</li>' +
          '<li>每月：在客户分层看板中追踪结构变化与策略效果。</li>' +
        '</ol>'
    },

    // ============================================================
    // r8 · 月度经营汇报（管理层，5 节）
    // ============================================================
    r8: {
      title: '月度经营汇报',
      metaTop: '来源：智能问数 · 月度汇报 · 报告期：2026 年 6 月',
      generatedAt: '2026-07-02',
      type: '管理层汇报',
      sections: [
        { id: 's1', name: '一、本月核心指标' },
        { id: 's2', name: '二、亮点与不足' },
        { id: 's3', name: '三、风险与应对' },
        { id: 's4', name: '四、下月计划' },
        { id: 's5', name: '五、关键决策项' }
      ],
      body:
        '<p>本报告为面向管理层的月度经营简报，按"指标→亮点不足→风险→计划→决策"五段式呈现，配合智能问数仪表盘自动取数。</p>' +

        '<h2 id="s1">一、本月核心指标</h2>' +
        '<div class="kpi-row">' +
          '<div class="kpi-card"><div class="lbl">销售额（万元）</div><div class="val">3,248</div><div class="delta up">环比 +4.1%</div></div>' +
          '<div class="kpi-card"><div class="lbl">订单量（单）</div><div class="val">17,260</div><div class="delta up">环比 +2.3%</div></div>' +
          '<div class="kpi-card"><div class="lbl">客单价（元）</div><div class="val">1,882</div><div class="delta up">环比 +1.8%</div></div>' +
          '<div class="kpi-card"><div class="lbl">目标完成率</div><div class="val">86%</div><div class="delta warn">距目标 14%</div></div>' +
        '</div>' +
        ap('line', '本月核心指标趋势') +

        '<h2 id="s2">二、亮点与不足</h2>' +
        '<h3>2.1 亮点</h3>' +
        '<ul>' +
          '<li>华东区连续 6 个月正增长，已成为公司销售引擎；</li>' +
          '<li>线上电商渠道占比突破 40%，渠道结构优化进度领先；</li>' +
          '<li>新品贡献维持 12%，"智能 Pro 系列"上市表现亮眼。</li>' +
        '</ul>' +
        '<h3>2.2 不足</h3>' +
        '<ul>' +
          '<li>北区目标完成率仅 79%，连续两月低于均值；</li>' +
          '<li>库存周转上升至 42 天；</li>' +
          '<li>头部客户中 3 家出现流失预警。</li>' +
        '</ul>' +

        '<h2 id="s3">三、风险与应对</h2>' +
        '<table class="data-table">' +
          '<thead><tr><th>风险</th><th>影响范围</th><th>应对策略</th><th>负责人</th></tr></thead>' +
          '<tbody>' +
            '<tr><td>北区目标缺口</td><td>影响整体目标 -2.1 pct</td><td>促销补强 + 渠道下沉</td><td>北区销售总监</td></tr>' +
            '<tr><td>库存周转上升</td><td>挤占现金流</td><td>慢动品清仓 + 长尾淘汰</td><td>供应链负责人</td></tr>' +
            '<tr><td>头部客户流失预警</td><td>风险销售 19%</td><td>1V1 走访 + 专属服务包</td><td>大客户事业部</td></tr>' +
            '<tr><td>毛利率小幅承压</td><td>影响利润 -0.6 pct</td><td>降低促销依赖 + 高端占比</td><td>市场 + 产品</td></tr>' +
          '</tbody>' +
        '</table>' +

        '<h2 id="s4">四、下月计划</h2>' +
        '<ol>' +
          '<li>北区促销补强专项（30 天）：目标销售额 +8%；</li>' +
          '<li>库存周转改善专项：目标 ≤40 天；</li>' +
          '<li>流失客户挽回专项：目标 3 家全部恢复 80% 订单；</li>' +
          '<li>整体目标完成率冲刺到 <strong>92%</strong>。</li>' +
        '</ol>' +
        ap('bar', '下月各专项目标拆解') +

        '<h2 id="s5">五、关键决策项</h2>' +
        '<blockquote>' +
          '<strong>决策项 1：</strong>是否批准北区促销专项预算 80 万元（预期带来销售 +260 万元、ROI 3.25）。<br/>' +
          '<strong>决策项 2：</strong>是否同意启动长尾 SKU 清退（影响 23% SKU、预计提升毛利率 0.6-0.8 pct）。<br/>' +
          '<strong>决策项 3：</strong>是否同意大客户事业部增配 2 名 1V1 客户经理（年化人力成本 60 万元）。' +
        '</blockquote>'
    }
  };

  // PDF / Excel 类型示例基础信息。
  REPORT_DATA.r9 = {
    ...REPORT_DATA.r8,
    title: '月度经营汇报（PDF归档版）',
    metaTop: '文件类型：PDF · 来源：月度经营汇报归档 · 报告期：2026 年 6 月',
    generatedAt: '2026-07-03',
    type: 'PDF 归档报告',
    sections: JSON.parse(JSON.stringify(REPORT_DATA.r8.sections || []))
  };

  REPORT_DATA.r10 = {
    title: '5月销售经营明细',
    metaTop: '文件类型：Excel · 来源：销售经营数据明细 · 数据周期：2026-05-01 ~ 2026-05-31',
    generatedAt: '2026-06-02',
    type: 'Excel 数据报告',
    sections: [
      { id: 's1', name: '一、数据概览' },
      { id: 's2', name: '二、区域汇总' },
      { id: 's3', name: '三、异常明细' }
    ],
    body:
      '<p>本报告由 5 月销售经营 Excel 明细生成，包含订单、区域、渠道、产品和异常记录，可用于经营复盘与后续数据核验。</p>' +
      '<h2 id="s1">一、数据概览</h2>' +
      '<div class="kpi-row cols-3">' +
        '<div class="kpi-card"><div class="lbl">明细行数</div><div class="val">28,642</div><div class="delta up">数据完整率 99.8%</div></div>' +
        '<div class="kpi-card"><div class="lbl">销售额（万元）</div><div class="val">3,120</div><div class="delta up">环比 +8.0%</div></div>' +
        '<div class="kpi-card"><div class="lbl">异常记录</div><div class="val">16</div><div class="delta warn">待复核 5 条</div></div>' +
      '</div>' +
      '<h2 id="s2">二、区域汇总</h2>' +
      '<table class="data-table"><thead><tr><th>区域</th><th>销售额（万元）</th><th>订单量</th><th>环比</th></tr></thead><tbody>' +
        '<tr><td>华东</td><td>1,248</td><td>6,820</td><td>+12.6%</td></tr>' +
        '<tr><td>华南</td><td>738</td><td>3,960</td><td>+7.1%</td></tr>' +
        '<tr><td>华北</td><td>612</td><td>3,280</td><td>-1.8%</td></tr>' +
        '<tr><td>其他区域</td><td>522</td><td>2,840</td><td>+3.4%</td></tr>' +
      '</tbody></table>' +
      '<h2 id="s3">三、异常明细</h2>' +
      '<ul><li>5 条订单存在渠道归属待确认；</li><li>7 条记录的客户等级与主数据不一致；</li><li>4 条高折扣订单需补充审批说明。</li></ul>'
  };

  REPORT_DATA.r11 = {
    title: '月度经营汇报（PPT演示版）',
    metaTop: '文件类型：PPT · 来源：月度经营汇报 · 报告期：2026 年 6 月',
    generatedAt: '2026-07-03',
    type: 'PPT 经营汇报',
    pptData: {
      pages: [
        {
          label: '封面', cover: true,
          summary: '汇报本月核心经营指标、区域表现及风险，并明确下月行动计划。',
          shortSummary: '6 月经营表现与 7 月行动计划。',
          detail: '数据范围：2026 年 6 月 1 日至 6 月 30 日。'
        },
        {
          label: '核心经营指标', keywords: ['指标', '销售额', '订单量', '客单价'],
          summary: '订单量和客单价同步提升，推动销售额环比增长 4.1%，但整体目标仍有 14 个百分点的缺口。',
          shortSummary: '销售额环比增长 4.1%，目标完成率为 86%。',
          detail: '订单量环比增长 2.3%，客单价环比增长 1.8%，量价同步改善。'
        },
        {
          label: '经营亮点与风险', keywords: ['亮点', '风险', '库存', '流失'],
          summary: '库存周转已上升至 42 天，资金占用压力加大。同时，3 家头部客户出现流失预警，需要尽快安排客户回访。',
          shortSummary: '库存周转升至 42 天，3 家头部客户出现流失预警。',
          detail: '优先核查长库龄商品和重点客户订单变化，由供应链与销售团队分头跟进。'
        },
        {
          label: '下月行动计划', keywords: ['行动计划', '下月计划', '促销', '挽回'],
          summary: '下月重点跟踪北区销售、库存周转和客户挽回三项行动，推动整体目标完成率提升至 92%。',
          shortSummary: '跟踪三项经营行动，整体目标完成率提升至 92%。',
          detail: '在每周经营例会上复盘北区销售增量、库存周转天数及客户订单恢复率。'
        }
      ]
    }
  };

  // PDF 使用独立的固定分页数据，不复用 Word 的章节目录和动态分页。
  const PDF_PREVIEW_DATA = {
    r4: {
      fileName: '渠道转化专项报告.pdf',
      pages: [
        {
          label: '封面',
          cover: true,
          html:
            '<span class="pdf-cover-brand">渠道经营专题 · PDF 归档</span>' +
            '<h1>渠道转化专项报告</h1>' +
            '<div class="pdf-cover-subtitle">聚焦渠道结构、转化漏斗与重点渠道表现，识别关键流失环节并形成可执行的渠道优化方案。</div>' +
            '<div class="pdf-cover-rule"></div>' +
            '<div class="pdf-cover-meta"><span>报告周期<br><strong>2026-04-01 ~ 2026-06-30</strong></span><span>归档日期<br><strong>2026-06-22</strong></span><span>数据来源<br><strong>智能问数 · 渠道经营数据</strong></span><span>文件状态<br><strong>正式归档 · 只读</strong></span></div>'
        },
        {
          label: '渠道整体表现',
          html:
            '<div class="pdf-kpi-grid">' +
              '<div class="pdf-kpi"><span>线上电商占比</span><strong>38%</strong><small>环比 +3.2 pct</small></div>' +
              '<div class="pdf-kpi"><span>门店零售占比</span><strong>26%</strong><small>保持第二渠道</small></div>' +
              '<div class="pdf-kpi"><span>大客户直销</span><strong>18%</strong><small>环比 +0.8 pct</small></div>' +
              '<div class="pdf-kpi"><span>经销商分销</span><strong>12%</strong><small>结构持续优化</small></div>' +
            '</div>' +
            '<div class="pdf-static-chart"><h3>渠道销售占比结构</h3>' +
              '<div class="pdf-bar-row"><span>线上电商</span><div class="pdf-bar-track"><i style="width:88%"></i></div><strong>38%</strong></div>' +
              '<div class="pdf-bar-row"><span>门店零售</span><div class="pdf-bar-track"><i style="width:64%"></i></div><strong>26%</strong></div>' +
              '<div class="pdf-bar-row"><span>大客户直销</span><div class="pdf-bar-track"><i style="width:46%"></i></div><strong>18%</strong></div>' +
              '<div class="pdf-bar-row"><span>经销商分销</span><div class="pdf-bar-track"><i style="width:32%"></i></div><strong>12%</strong></div>' +
            '</div>' +
            '<div class="pdf-insight-list"><div class="pdf-insight-item"><strong>经营结论：</strong>线上电商已成为第一大渠道，门店零售占比回落，需要加快线上线下一体化承接。</div></div>'
        },
        {
          label: '转化漏斗',
          html:
            '<div class="pdf-funnel">' +
              '<div class="pdf-funnel-row" style="width:92%">访问 1,260,000</div>' +
              '<div class="pdf-funnel-row" style="width:72%">加购 231,840 · 转化率 18.4%</div>' +
              '<div class="pdf-funnel-row" style="width:54%">下单 97,605 · 转化率 42.1%</div>' +
              '<div class="pdf-funnel-row" style="width:43%">支付 85,404 · 转化率 87.5%</div>' +
            '</div>' +
            '<div class="pdf-insight-list">' +
              '<div class="pdf-insight-item"><strong>最大流失点：</strong>“加购 → 下单”环节流失 57.9%，显著高于其他环节。</div>' +
              '<div class="pdf-insight-item"><strong>优先动作：</strong>增加限时凑单礼、库存提示与优惠自动匹配，预计可提升 3–5 pct。</div>' +
            '</div>'
        },
        {
          label: '重点渠道与标杆',
          html:
            '<table class="pdf-content-table"><thead><tr><th>重点渠道</th><th>当前表现</th><th>主要机会</th><th>建议动作</th></tr></thead><tbody>' +
              '<tr><td>抖音电商</td><td>月增 22%</td><td>新品种草能力强</td><td>加大头部主播合作</td></tr>' +
              '<tr><td>小红书</td><td>客单价 +18%</td><td>高质量流量</td><td>优化下单转化链路</td></tr>' +
              '<tr><td>私域社群</td><td>复购率 38.5%</td><td>老客价值稳定</td><td>强化专属权益</td></tr>' +
              '<tr><td>线下旗舰店</td><td>客单价 +25%</td><td>体验优势明显</td><td>补强扫码沉淀</td></tr>' +
            '</tbody></table>' +
            '<table class="pdf-content-table"><thead><tr><th>指标</th><th>本品牌</th><th>标杆水平</th><th>差距</th></tr></thead><tbody>' +
              '<tr><td>访问→加购</td><td>18.4%</td><td>22.0%</td><td>-3.6 pct</td></tr>' +
              '<tr><td>加购→下单</td><td>42.1%</td><td>55.0%</td><td>-12.9 pct</td></tr>' +
              '<tr><td>下单→支付</td><td>87.5%</td><td>90.0%</td><td>-2.5 pct</td></tr>' +
            '</tbody></table>'
        },
        {
          label: '优化方向',
          html:
            '<div class="pdf-insight-list">' +
              '<div class="pdf-insight-item"><strong>01 · 转化提升：</strong>在加购到下单环节加入限时凑单礼与智能优惠提示。</div>' +
              '<div class="pdf-insight-item"><strong>02 · 私域复购：</strong>加大老客专属优惠券和分层触达，稳定高价值客户贡献。</div>' +
              '<div class="pdf-insight-item"><strong>03 · 内容矩阵：</strong>升级抖音、小红书的加购引导模板，强化商品利益点表达。</div>' +
              '<div class="pdf-insight-item"><strong>04 · 门店沉淀：</strong>补强扫码进店和私域沉淀链路，形成跨渠道持续运营。</div>' +
            '</div>' +
            '<div class="pdf-static-chart"><h3>预期改善结果</h3>' +
              '<div class="pdf-bar-row"><span>整体转化率</span><div class="pdf-bar-track"><i style="width:78%"></i></div><strong>+1–2 pct</strong></div>' +
              '<div class="pdf-bar-row"><span>月销售增量</span><div class="pdf-bar-track"><i style="width:66%"></i></div><strong>约 +3.5%</strong></div>' +
              '<div class="pdf-bar-row"><span>私域复购率</span><div class="pdf-bar-track"><i style="width:84%"></i></div><strong>目标 42%</strong></div>' +
            '</div>'
        }
      ]
    },
    r9: {
      fileName: '2026年6月经营汇报.pdf',
      pages: [
        {
          label: '封面',
          cover: true,
          html:
            '<span class="pdf-cover-brand">管理层经营汇报 · PDF 归档</span>' +
            '<h1>2026 年 6 月经营汇报</h1>' +
            '<div class="pdf-cover-subtitle">围绕核心指标、经营亮点、风险应对和下月计划形成的管理层正式归档版本。</div>' +
            '<div class="pdf-cover-rule"></div>' +
            '<div class="pdf-cover-meta"><span>汇报周期<br><strong>2026 年 6 月</strong></span><span>归档日期<br><strong>2026-07-03</strong></span><span>汇报对象<br><strong>公司管理层</strong></span><span>文件状态<br><strong>正式归档 · 只读</strong></span></div>'
        },
        {
          label: '核心指标',
          html:
            '<div class="pdf-kpi-grid">' +
              '<div class="pdf-kpi"><span>销售额</span><strong>3,248 万</strong><small>环比 +4.1%</small></div>' +
              '<div class="pdf-kpi"><span>订单量</span><strong>17,260</strong><small>环比 +2.3%</small></div>' +
              '<div class="pdf-kpi"><span>客单价</span><strong>1,882 元</strong><small>环比 +1.8%</small></div>' +
              '<div class="pdf-kpi"><span>目标完成率</span><strong>86%</strong><small>距目标 14%</small></div>' +
            '</div>' +
            '<div class="pdf-static-chart"><h3>近六个月销售额趋势</h3>' +
              '<div class="pdf-bar-row"><span>1 月</span><div class="pdf-bar-track"><i style="width:58%"></i></div><strong>2,380</strong></div>' +
              '<div class="pdf-bar-row"><span>2 月</span><div class="pdf-bar-track"><i style="width:61%"></i></div><strong>2,510</strong></div>' +
              '<div class="pdf-bar-row"><span>3 月</span><div class="pdf-bar-track"><i style="width:68%"></i></div><strong>2,790</strong></div>' +
              '<div class="pdf-bar-row"><span>4 月</span><div class="pdf-bar-track"><i style="width:75%"></i></div><strong>3,010</strong></div>' +
              '<div class="pdf-bar-row"><span>5 月</span><div class="pdf-bar-track"><i style="width:81%"></i></div><strong>3,120</strong></div>' +
              '<div class="pdf-bar-row"><span>6 月</span><div class="pdf-bar-track"><i style="width:88%"></i></div><strong>3,248</strong></div>' +
            '</div>'
        },
        {
          label: '亮点与不足',
          html:
            '<div class="pdf-insight-list">' +
              '<div class="pdf-insight-item"><strong>经营亮点：</strong>华东区连续 6 个月正增长，线上电商占比突破 40%，新品贡献稳定在 12%。</div>' +
              '<div class="pdf-insight-item"><strong>主要不足：</strong>北区目标完成率仅 79%，库存周转上升至 42 天，3 家头部客户出现流失预警。</div>' +
            '</div>' +
            '<table class="pdf-content-table"><thead><tr><th>经营维度</th><th>当前表现</th><th>环比变化</th><th>判断</th></tr></thead><tbody>' +
              '<tr><td>华东区域</td><td>销售额 1,248 万</td><td>+12.6%</td><td>增长引擎</td></tr>' +
              '<tr><td>线上渠道</td><td>占比 40.6%</td><td>+3.2 pct</td><td>结构优化</td></tr>' +
              '<tr><td>北区经营</td><td>完成率 79%</td><td>-1.8%</td><td>需要补强</td></tr>' +
              '<tr><td>库存周转</td><td>42 天</td><td>+4 天</td><td>风险上升</td></tr>' +
            '</tbody></table>'
        },
        {
          label: '风险与应对',
          html:
            '<table class="pdf-content-table"><thead><tr><th>风险事项</th><th>影响范围</th><th>应对策略</th><th>负责人</th></tr></thead><tbody>' +
              '<tr><td>北区目标缺口</td><td>整体目标 -2.1 pct</td><td>促销补强、渠道下沉</td><td>北区销售总监</td></tr>' +
              '<tr><td>库存周转上升</td><td>挤占经营现金流</td><td>慢动品清仓、长尾淘汰</td><td>供应链负责人</td></tr>' +
              '<tr><td>头部客户流失</td><td>风险销售额 19%</td><td>1V1 走访、专属服务包</td><td>大客户事业部</td></tr>' +
              '<tr><td>毛利率承压</td><td>利润 -0.6 pct</td><td>降低促销依赖、提升高端占比</td><td>市场与产品</td></tr>' +
            '</tbody></table>' +
            '<div class="pdf-insight-list"><div class="pdf-insight-item"><strong>管理层提示：</strong>库存与客户流失需要作为 7 月的两个最高优先级专项跟踪。</div></div>'
        },
        {
          label: '下月计划与决策',
          html:
            '<div class="pdf-insight-list">' +
              '<div class="pdf-insight-item"><strong>01 · 北区促销补强：</strong>30 天内实现销售额提升 8%。</div>' +
              '<div class="pdf-insight-item"><strong>02 · 库存改善：</strong>将库存周转天数降至 40 天以内。</div>' +
              '<div class="pdf-insight-item"><strong>03 · 客户挽回：</strong>推动 3 家预警客户恢复 80% 订单。</div>' +
              '<div class="pdf-insight-item"><strong>04 · 目标冲刺：</strong>将整体目标完成率提升至 92%。</div>' +
            '</div>' +
            '<table class="pdf-content-table"><thead><tr><th>待决策事项</th><th>资源投入</th><th>预期结果</th></tr></thead><tbody>' +
              '<tr><td>批准北区促销专项</td><td>预算 80 万元</td><td>新增销售约 260 万元</td></tr>' +
              '<tr><td>启动长尾 SKU 清退</td><td>影响 23% SKU</td><td>毛利率提升 0.6–0.8 pct</td></tr>' +
              '<tr><td>增配客户经理</td><td>新增 2 人</td><td>强化头部客户 1V1 服务</td></tr>' +
            '</tbody></table>'
        }
      ]
    }
  };

  // 目录树（分类 → 报告）
  let DIR_TREE = [
    {
      id: 'c1', name: '销售经营', expanded: true,
      reports: [
        { id: 'r1', name: '二季度销售复盘报告', fileType: 'word' },
        { id: 'r2', name: '4月经营分析报告', fileType: 'word' },
        { id: 'r3', name: '华东区销售专题分析', fileType: 'word' },
        { id: 'r10', name: '5月销售经营明细', fileType: 'excel' }
      ]
    },
    {
      id: 'c2', name: '渠道与产品', expanded: true,
      reports: [
        { id: 'r4', name: '渠道转化专项报告', fileType: 'pdf' },
        { id: 'r5', name: '产品线毛利分析报告', fileType: 'word' }
      ]
    },
    {
      id: 'c3', name: '客户运营', expanded: false,
      reports: [
        { id: 'r6', name: '重点客户复购报告', fileType: 'word' },
        { id: 'r7', name: '客户分层运营报告', fileType: 'excel' }
      ]
    },
    {
      id: 'c4', name: '管理层汇报', expanded: true,
      reports: [
        { id: 'r8', name: '月度经营汇报', fileType: 'word' },
        { id: 'r9', name: '月度经营汇报（PDF归档版）', fileType: 'pdf' },
        { id: 'r11', name: REPORT_DATA.r11.title, fileType: 'ppt' }
      ]
    }
  ];

  function escapeHTML(s) {
    return String(s || '').replace(/[&<>"]/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
  }
  // 保留各报告原有版本号，当前文档与历史快照在读取时分别克隆。
  const defaultIds = Object.keys(REPORT_DATA);
  function reportHistory(id, fileType) {
    const data = REPORT_DATA[id];
    const count = id === 'r1' ? 13 : data.pptData ? 1 : Math.max(3, 7 - defaultIds.indexOf(id) % 4);
    const snapshot = {
      body: data.body, sections: data.sections, wordDocument: Boolean(data.wordDocument),
      metaTop: data.metaTop, pdfData: PDF_PREVIEW_DATA[id] || null, pptData: data.pptData,
      workbook: fileType === 'excel' ? ReportExcelData.getSample(id) : null
    };
    return Array.from({ length: count }, (_, index) => {
      const version = count - index;
      const latest = id === 'r1' && version === 13;
      const revised = id === 'r1' && version === 12;
      let body = data.body;
      if (id === 'r1' && version < 13) {
        body = body.replace(/<li>把华东[^<]+<\/li>/, '');
        if (version < 12) body = body.replace(/<li><strong>库存周转天数上升<\/strong>[^<]+<\/li>/, '')
          .replace('识别 4 项', '识别 3 项');
      }
      return {
        version,
        time: latest ? '今天 07:48'
          : '2026-08-' + String(Math.max(1, 18 - index)).padStart(2, '0') + ' ' + String(9 + version % 8).padStart(2, '0') + ':20',
        updatedAt: latest ? '今天 07:50' : undefined,
        note: latest ? '补充华东区销售增长建议，保留 V12。' : undefined,
        source: version === 1 ? '智能问数生成' : latest ? '智能问数修改'
          : revised || version % 3 !== 0 ? '智能问数修改' : '人工编辑',
        summary: latest ? '在第五章明确线上促销、大客户运营和仓配优化三项推广措施。'
          : revised ? '重新整理第四章并补充库存风险说明。'
          : version === 1 ? '创建报告初始版本。' : '根据当次分析结果更新报告内容。',
        snapshot: { ...snapshot, body }
      };
    });
  }

  AssetVersions.register('report', DIR_TREE.flatMap(group => group.reports.map(({ id, name, fileType }) => ({
    id, name, fileType, category: group.name, categoryId: group.id, expanded: group.expanded,
    generatedAt: REPORT_DATA[id].generatedAt, type: REPORT_DATA[id].type,
    versions: reportHistory(id, fileType)
  }))));
})();
