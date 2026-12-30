// 预置会话以最后一条消息为时间基准，打开、切换和回放均沿用同一组时间。
window.QueryHistory = (() => {
  const list = document.getElementById("historyList");
  const now = new Date();
  const pad = n => String(n).padStart(2, "0");
  const dateKey = d => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
  const clock = d => [d.getHours(), d.getMinutes(), d.getSeconds()].map(pad).join(":");
  const local = value => new Date(typeof value === "string" ? value.replace(" ", "T") : value);
  const latest = turn => turn.answeredAt || turn.guides?.at(-1)?.sentAt || turn.sentAt;

  function messageTime(element, value) {
    const d = local(value);
    const valid = Boolean(value) && Number.isFinite(d.getTime());
    element.classList.toggle("hidden", !valid);
    element.textContent = valid ? dateKey(d) + " " + clock(d) : "";
    if (valid) element.dateTime = d.toISOString();
    else element.removeAttribute("datetime");
  }

  function stamp(item, value) {
    const d = local(value);
    if (!item || !Number.isFinite(d.getTime())) return;
    item.dataset.lastAt = d.toISOString();
    const label = item.querySelector("em:last-child");
    label.classList.add("history-clock");
    label.textContent = clock(d);
    label.title = dateKey(d) + " " + clock(d);
    item.tabIndex = 0;
    item.setAttribute("role", "button");
  }

  function regroup() {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const groups = new Map();
    const items = Array.from(list.querySelectorAll(".history-item"));
    items.sort((a, b) => b.dataset.lastAt.localeCompare(a.dataset.lastAt));
    for (const item of items) {
      const date = dateKey(local(item.dataset.lastAt));
      const key = item.classList.contains("pinned") ? "置顶"
        : date === dateKey(today) ? "今天" : date === dateKey(yesterday) ? "昨天" : date;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }
    const fragment = document.createDocumentFragment();
    for (const [title, entries] of groups) {
      const group = document.createElement("div");
      group.className = "group-title";
      group.textContent = title;
      if (title === "置顶") fragment.prepend(group, ...entries);
      else fragment.append(group, ...entries);
    }
    list.replaceChildren(fragment);
  }

  function init(scenarios) {
    for (const item of list.querySelectorAll("[data-scenario]")) {
      const scenario = scenarios[item.dataset.scenario];
      const time = item.querySelector(".history-clock").textContent;
      const end = new Date(dateKey(now) + "T" + time);
      if (item.hasAttribute("data-previous-day") || end > now) end.setDate(end.getDate() - 1);
      if (scenario.scheduledHistory) {
        const last = ScheduledTaskChat.history(scenario.scheduledHistory).at(-1);
        if (last && latest(last)) end.setTime(local(latest(last)).getTime());
      }
      item.dataset.seedAt = end.toISOString();
      stamp(item, end);
    }
  }

  function timeline(item, turns) {
    let end = local(item.dataset.seedAt).getTime();
    const timed = [];
    const duration = { file: 24, template: 22, trend: 19, comparison: 18, analysis: 14,
      attribution: 16, reference: 13, indicator: 4, hotline: 7, scheduled: 5 };
    for (let i = turns.length - 1; i >= 0; i--) {
      const turn = { ...turns[i] };
      const seconds = turn.attachmentSummary ? 17 : (duration[turn.mode] || 8) + i;
      if (turn.confirmation?.status !== "pending") {
        turn.answeredAt = new Date(end).toISOString();
        end -= seconds * 1000;
      }
      if (turn.guides?.length) {
        end -= turn.guides.length * 7000;
        turn.guides = turn.guides.map((guide, j) => ({
          ...guide, sentAt: new Date(end + (j + 1) * 7000).toISOString()
        }));
      }
      turn.sentAt = new Date(end).toISOString();
      // 月初早于预设时刻时，上一自然日的对话直接写明目标月份，避免“上月”指代偏移。
      if (turn.hotline && new Date(end).getMonth() !== now.getMonth()) {
        const month = new Date(now.getFullYear(), now.getMonth() - turn.hotline.month, 1);
        turn.question = turn.question.replace(/上个?月/, month.getFullYear() + "年" + (month.getMonth() + 1) + "月");
      }
      timed.unshift(turn);
      end -= (27 + 6 * i) * 1000;
    }
    return timed;
  }

  // 相对月份采用提问时最近六个完整自然月。固定财期的报告、附件单独指定范围。
  function months(value) {
    const d = local(value);
    const dates = Array.from({ length: 6 }, (_, i) => new Date(d.getFullYear(), d.getMonth() - 6 + i, 1));
    const label = date => date.getFullYear() + "年" + (date.getMonth() + 1) + "月";
    return { names: dates.map(date => date.getMonth() + 1 + "月"), period: label(dates[0]) + "至" + label(dates[5]) };
  }
  return { init, timeline, latest, stamp, regroup, messageTime, months, dateKey, clock };
})();
