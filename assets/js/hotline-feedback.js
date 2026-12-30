// 在问数与运营反馈之间传递本轮新增的指标需求和回答反馈。
window.HotlineFeedback = (() => {
  const key = "smart-query-hotline-feedback-v1";
  try {
    if (performance.getEntriesByType("navigation")[0]?.type === "reload") sessionStorage.removeItem(key);
  } catch (_) {}
  function read() {
    try { return JSON.parse(sessionStorage.getItem(key) || "[]"); }
    catch (_) { return []; }
  }
  function save(record) {
    const items = read().filter(item => item.id !== record.id);
    try {
      sessionStorage.setItem(key, JSON.stringify([record, ...items]));
      return true;
    } catch (_) { return false; }
  }
  function timestamp() {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 19).replace("T", " ");
  }
  return { read, save, timestamp };
})();
