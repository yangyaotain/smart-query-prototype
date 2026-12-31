// 我的报告 · 数据更新。运行进度按开始时间计算，离开页面后无需保持计时器。
function createReportUpdates(reports, getActiveId) {
  'use strict';
  const key = 'smart-query-asset-versions-v1:report-updates';
  const stages = [0, 16, 32, 50, 68, 84];
  const duration = 10000;
  const totals = { r1: 28, r2: 24, r3: 18, r4: 16, r5: 20, r6: 15, r7: 12, r8: 22, r9: 22, r10: 14, r11: 22 };
  const salesRisks = [
    {
      name: '4 月销售额环比', type: '异常波动', section: '三、异常增长归因 · 3.1',
      reason: '销售额环比增长 15.1%，超过 15% 的预警线。清明促销与五一预热叠加，合计拉动增长 6.2 个百分点。',
      advice: '核对两次活动的订单归属，确认跨活动订单是否重复计入。'
    },
    {
      name: '华南直播专场成交额', type: '单日峰值', section: '三、异常增长归因 · 3.2',
      reason: '5 月 18 日单日成交额达 328 万元，创近 12 个月新高，当天有头部主播首播和新品发布。',
      advice: '对照直播平台结算明细，核实退款和取消订单的扣减情况。'
    },
    {
      name: '线上电商销售占比', type: '占比预警', section: '三、异常增长归因 · 3.3',
      reason: '线上电商占比由 1 月的 33% 升至 6 月的 40.6%，首次超过 40% 的预警线。',
      advice: '核对线上下单、门店自提订单的渠道归属，确认线上与门店统计口径一致。'
    }
  ];
  const risks = {
    r1: salesRisks,
    r6: [
      {
        name: '头部客户复购频次', type: '频次下降', section: '三、流失预警',
        reason: '近 90 天，深圳鼎盛、成都领航和武汉博通的订单数分别下降 42%、36% 和 31%，均超过 30% 的预警线。',
        advice: '核对近期采购记录，重点跟进成都领航的新品试单和武汉博通的采购流程变化。'
      },
      {
        name: '深圳鼎盛采购金额', type: '金额下降', section: '三、流失预警',
        reason: '深圳鼎盛近 90 天采购金额下降 38%，订单数也同步下降，存在客户流失风险。',
        advice: '核对大额订单的交付和结算情况，安排销售负责人回访，确认下一批采购计划。'
      }
    ]
  };
  const failures = {
    r3: {
      name: '执行数据更新', type: '数据源连接超时', section: '华东区表现、城市分布及区域对比',
      reason: '读取华东销售明细时，订单数据源未在规定时间内响应，无法汇总各城市销售额。',
      advice: '稍后重新更新。若仍然超时，请联系管理员检查订单数据源连接。'
    },
    r7: {
      name: '执行数据更新', type: '数据源同步中断', section: '客户分层运营明细 · 客户层级、复购状态及预警等级',
      reason: '客户交易数据源在同步过程中断开连接，最近消费日期和累计金额未完整返回，无法重新计算客户层级。',
      advice: '待交易明细同步完成后重新更新。若再次中断，请联系管理员核查客户交易数据源的同步日志。'
    }
  };

  // 每轮仅初始化一次。未列出的报告从未更新状态开始，手动更新沿用正常耗时。
  function defaultTasks() {
    const now = Date.now();
    function result(id, minutesAgo, elapsed) {
      const finishedAt = now - minutesAgo * 60000;
      const status = failures[id] ? 'failed' : risks[id] ? 'warning' : 'success';
      return { status, startedAt: finishedAt - elapsed, finishedAt,
        updatedAt: status === 'failed' ? undefined : finishedAt };
    }
    return {
      r1: result('r1', 8, 10200),
      r2: result('r2', 21, 8300),
      r3: result('r3', 4, 5100),
      r5: result('r5', 37, 11700),
      r6: result('r6', 13, 9600),
      r7: result('r7', 6, 4500),
      r8: result('r8', 46, 12500),
      r10: { status: 'running', startedAt: now - 24000, duration: 120000 }
    };
  }
  const states = {
    running: { label: '正在更新数据', path: 'M20 12a8 8 0 1 1-8-8' },
    success: { label: '数据更新成功', path: 'm5 12 5 5 9-10' },
    warning: { label: '更新完成，存在数据异常', path: 'M12 5v8m0 5v.2' },
    failed: { label: '数据更新失败', path: 'M6 6l12 12M18 6 6 18' }
  };
  const trigger = document.getElementById('reportDataUpdateBtn');
  const el = suffix => document.getElementById('reportUpdate' + suffix);
  const drawer = el('Drawer');
  const body = drawer.querySelector('.drawer-body');
  const process = el('Process');
  const steps = process.querySelectorAll('.report-update-step');
  const bar = el('ProgressBar');
  const stop = el('StopBtn');
  const retry = el('RetryBtn');
  const meta = document.getElementById('reportMetaTop');
  const formatTime = time => new Date(time).toLocaleTimeString('zh-CN', { hour12: false });
  const formatDate = time => new Date(time).toLocaleDateString('sv-SE') + ' ' + formatTime(time);
  let tasks = {};
  let timer = null;
  let openId = null;

  function save() {
    sessionStorage.setItem(key, JSON.stringify(tasks));
  }

  function setIcon(container, status) {
    if (container.dataset.updateState === status) return;
    container.dataset.updateState = status;
    container.querySelector('.report-update-icon').innerHTML = status
      ? `<svg viewBox="0 0 24 24"><path d="${states[status].path}"></path></svg>` : '';
  }

  function progress(task) {
    const elapsed = Math.max(0, Date.now() - task.startedAt);
    return Math.min(99, Math.floor(elapsed * 100 / (task.duration || duration)));
  }

  function paintHint(task) {
    const status = task?.status || '';
    let hint = '更新报告数据';
    if (status === 'running') hint = '正在更新，已完成 ' + progress(task) + '%';
    if (status === 'success') hint = '数据更新成功，' + formatTime(task.finishedAt);
    if (status === 'warning') hint = '更新完成，发现 ' + risks[getActiveId()].length + ' 项数据异常，点击查看原因';
    if (status === 'failed') hint = '数据更新失败，点击查看原因';
    trigger.title = hint;
    trigger.setAttribute('aria-label', '数据更新，' + trigger.title);
  }

  function paintButton() {
    const id = getActiveId();
    const report = reports[id];
    const task = tasks[id];
    trigger.disabled = !report;
    setIcon(trigger, task?.status || '');
    paintHint(task);
    if (report) {
      const updated = task?.status === 'running' ? task.previous : task;
      const time = updated?.updatedAt;
      meta.textContent = (report.metaTop || '') + (time ? ' · 最近更新：' + formatTime(time) : '');
    }
  }

  function paintSteps(count, status) {
    el('StepSummary').textContent = count + ' / ' + steps.length + ' 已完成';
    steps.forEach((step, i) => {
      const done = i < count;
      const current = i === count && status === 'running';
      const failed = i === count && status === 'failed';
      step.classList.toggle('is-done', done);
      step.classList.toggle('is-current', current);
      step.classList.toggle('is-failed', failed);
      step.querySelector('.report-update-step-dot').textContent =
        done ? '✓' : failed ? '×' : current ? '•' : String(i + 1);
    });
  }

  function paintProgress(task) {
    const elapsed = Math.max(0, Date.now() - task.startedAt);
    const percent = progress(task);
    el('Percent').textContent = percent + '%';
    bar.style.width = percent + '%';
    bar.parentElement.setAttribute('aria-valuenow', percent);
    el('Elapsed').textContent = '已用时间 ' + (elapsed / 1000).toFixed(1) + ' 秒';
    const count = stages.filter(at => percent >= at).length - 1;
    if (process.dataset.step !== String(count)) {
      process.dataset.step = count;
      el('Desc').textContent = '当前步骤 · ' + steps[count].querySelector('strong').textContent;
      paintSteps(count, 'running');
    }
  }

  // 卡片只使用上方预置的校验结果，报告名称单独以纯文本展示。
  function paintIssues(issues, failed) {
    el('Issues').innerHTML = issues.length ? `
      <h4>${failed ? '失败详情' : '数据异常详情（' + issues.length + '）'}</h4>
      ${issues.map(item => `
        <article class="report-update-issue">
          <h5>${item.name}<span>${item.type}</span></h5>
          <dl>
            <dt>${failed ? '影响范围' : '所属章节'}</dt><dd>${item.section}</dd>
            <dt>${failed ? '失败原因' : '异常原因'}</dt><dd>${item.reason}</dd>
            <dt>处理建议</dt><dd>${item.advice}</dd>
          </dl>
        </article>`).join('')}` : '';
  }

  function paintDrawer() {
    const task = tasks[openId];
    const { status, startedAt, finishedAt } = task;
    const running = status === 'running';
    const failed = status === 'failed';
    const warning = status === 'warning';
    const focusAction = document.activeElement === stop || document.activeElement === retry;
    setIcon(drawer, status);
    el('ReportName').textContent = reports[openId].title;
    el('Status').textContent = states[status].label;
    el('Time').textContent = running ? '开始时间 ' + formatTime(startedAt)
      : (failed ? '失败时间 ' : '更新时间 ') + formatDate(finishedAt);
    [el('Percent'), bar.parentElement, el('FootNote'), stop].forEach(node => node.classList.toggle('hidden', !running));
    retry.classList.toggle('hidden', running);
    el('Metrics').classList.toggle('hidden', running || failed);
    process.open = running;
    delete process.dataset.step;
    const issues = failed ? [failures[openId]] : warning ? risks[openId] : [];
    paintIssues(issues, failed);
    if (running) {
      paintProgress(task);
    } else {
      el('Desc').textContent = failed ? '本次更新未完成，报告保留上次有效数据。'
        : warning ? '已更新报告数据，发现 ' + issues.length + ' 项异常，请核对后使用。'
          : '报告数据已更新，所有指标均通过校验。';
      el('Elapsed').textContent = '耗时 ' + ((finishedAt - startedAt) / 1000).toFixed(1) + ' 秒';
      const total = totals[openId] || 12;
      const abnormal = warning ? issues.length : 0;
      const counts = [total, total - abnormal, abnormal];
      el('Metrics').querySelectorAll('dd').forEach((dd, i) => { dd.textContent = counts[i]; });
      paintSteps(failed ? 2 : steps.length, status);
    }
    body.scrollTop = 0;
    if (focusAction) drawer.querySelector('.close').focus();
  }

  function close(returnFocus = false) {
    openId = null;
    drawer.classList.add('hidden');
    el('Mask').classList.add('hidden');
    trigger.setAttribute('aria-expanded', 'false');
    if (returnFocus) trigger.focus();
  }

  function tick() {
    let pending = false;
    const completed = [];
    for (const [id, task] of Object.entries(tasks)) {
      if (task.status !== 'running') continue;
      const finishedAt = task.startedAt + (task.duration || duration);
      if (Date.now() < finishedAt) {
        pending = true;
        continue;
      }
      const status = risks[id] ? 'warning' : 'success';
      if (task.manual) {
        const title = reports[id].title;
        window.AuditStore?.log('我的报告', '更新', '更新「' + title + '」', {
          title, scene: /客户|复购/.test(title) ? 'customer' : /财务|应收/.test(title) ? 'finance' : 'sales'
        });
      }
      tasks[id] = { status, startedAt: task.startedAt, finishedAt, updatedAt: finishedAt };
      completed.push({ status, text: '「' + reports[id].title + '」' + states[status].label });
      if (openId === id) paintDrawer();
    }
    if (completed.length) {
      save();
      paintButton();
      showToast(completed.map(item => item.text).join('；'));
      // 公共轻提示下次写入 textContent 时自动移除本次的状态标记。
      const toast = document.getElementById('toast');
      if (toast && completed.some(item => item.status !== 'success')) {
        const marker = document.createElement('span');
        marker.className = completed.some(item => item.status === 'failed') ? 'report-update-error' : 'report-update-warning';
        toast.appendChild(marker);
      }
    }
    const current = tasks[getActiveId()];
    if (current?.status === 'running') {
      paintHint(current);
      if (openId) paintProgress(current);
    }
    if (!pending) {
      clearInterval(timer);
      timer = null;
    } else if (!timer) {
      timer = setInterval(tick, 200);
    }
  }

  function start(id) {
    if (!RolePermissionStore.check("biz.report.update")) return;
    if (!reports[id] || tasks[id]?.status === 'running') return;
    tasks[id] = { status: 'running', startedAt: Date.now(), previous: tasks[id], manual: true };
    save();
    paintButton();
    tick();
  }

  trigger.addEventListener('click', () => {
    tick();
    const id = getActiveId();
    if (!reports[id]) return;
    if (!tasks[id]) start(id);
    openId = id;
    trigger.setAttribute('aria-expanded', 'true');
    el('Mask').classList.remove('hidden');
    drawer.classList.remove('hidden');
    paintDrawer();
    drawer.querySelector('.close').focus();
  });

  retry.addEventListener('click', () => {
    if (!openId || tasks[openId].status === 'running') return;
    start(openId);
    paintDrawer();
  });

  stop.addEventListener('click', () => {
    if (!RolePermissionStore.check("biz.report.update")) return;
    tick();
    const task = tasks[openId];
    if (task?.status !== 'running') return;
    window.AuditTrail?.log("我的报告", "停止", "停止更新「" + reports[openId].title + "」");
    if (task.previous) tasks[openId] = task.previous;
    else delete tasks[openId];
    save();
    close(true);
    paintButton();
    tick();
    showToast('已停止更新，报告内容保持不变');
  });

  drawer.querySelectorAll('[data-update-close]').forEach(button => button.addEventListener('click', () => close(true)));
  document.addEventListener('keydown', event => {
    if (openId && event.key === 'Escape') close(true);
  });
  document.addEventListener('pointerdown', event => {
    if (openId && !drawer.contains(event.target) && !trigger.contains(event.target)) close();
  });
  window.addEventListener('pagehide', () => {
    close();
    clearInterval(timer);
    timer = null;
  });

  function sync() {
    if (openId && openId !== getActiveId()) close();
    paintButton();
    if (openId) el('ReportName').textContent = reports[openId].title;
  }

  function restore() {
    // 仅保留当前目录中的报告，避免删除后或浏览器后退时恢复旧任务。
    close();
    const cached = sessionStorage.getItem(key);
    const stored = cached === null ? defaultTasks() : JSON.parse(cached);
    tasks = Object.fromEntries(Object.entries(stored).filter(([id]) => reports[id]));
    if (cached === null || Object.keys(tasks).length !== Object.keys(stored).length) save();
    tick();
    sync();
  }

  restore();
  return { sync, restore };
}
