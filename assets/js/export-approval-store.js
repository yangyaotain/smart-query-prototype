// 仅存审批单与查询边界。审批人只能读取申请范围内的脱敏预览。
window.ExportApproval = (() => {
  "use strict";
  const key = RolePermissionStore.exportKey;
  const permissions = RolePermissionStore.exportPermissions;
  const day = 86400000;
  const labels = { pending:"审批中", approved:"已通过", rejected:"已驳回", withdrawn:"已撤回" };
  const sensitive = fields => fields.filter(k => ["name","phone"].includes(k));
  const account = () => AuditTrail.actor()[1];
  const own = row => row.account === account();
  const notify = () => document.dispatchEvent(new Event("sq-export-changed"));
  const pad = n => String(n).padStart(2,"0");
  function stamp(time) {
    const d = new Date(time);
    return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())+" "+[d.getHours(),d.getMinutes(),d.getSeconds()].map(pad).join(":");
  }
  function source(data, turn, fields = RolePermissionStore.hotlineAccess().fields) {
    const result = HotlineQuery.scope(data, fields);
    if (!result?.count || !sensitive(fields).length) return null;
    const {periodCode,period,title,count,version} = result;
    const category = data.category || "", resultId = data.resultId || "";
    return {periodCode,period,title,count,version,resultId,category,fields:[...fields],parent:turn?.auditReq,
      question:AuditTrail.clean(turn?.question || "导出"+title+(category ? "，仅含"+category+"类诉求" : "")),
      scopeKey:[resultId,periodCode,version,category,fields.join(",")].join("|")};
  }
  function defaults() {
    const now = AuditTrail.start();
    const people = [
      ["张三","zhangsan","销售运营部"],["周晴","zhouqing","工单管理科"],["徐宁","xuning","热线服务中心"],
      ["邵文欣","shaowenxin","市政设施管理科"],["陆明远","lumingyuan","热线质检组"]
    ];
    const admin = people[0];
    return [
      [1,0,"",1,"pending",["phone"],"电话回访本月来电市民，了解街道公共设施维修效果。"],
      [0,0,"交通出行",2,"pending",["phone"],"联系来电市民，确认破损公交站牌的站点和行车方向。"],
      [2,1,"环境卫生",3,"pending",["name","phone"],"核对垃圾清运回访名单，电话确认小区清运频次。"],
      [3,1,"市政设施",4,"approved",["phone"],"对步道照明和道路积水两项诉求开展电话回访，确认维修效果。",
        {reviewer:admin,minutes:16,opinion:"同意导出两条工单的联系电话，仅用于本次维修回访。"}],
      [0,1,"市政设施",5,"approved",["phone"],"电话回访市民，了解步道照明和道路排水改善情况。"],
      [4,1,"",9,"rejected",["name","phone"],"按诉求类别汇总上月热线工单数量，编制质检月报。",
        {reviewer:admin,minutes:38,opinion:"按类别统计数量无需姓名和联系电话，请使用脱敏清单。"}],
      [0,1,"道路设施",12,"rejected",["name","phone"],"核对无障碍坡道维修联系人。"],
      [2,1,"交通出行",20,"approved",["name","phone"],"核对停车位标识修补工单的回访对象，并电话确认现场情况。",
        {reviewer:admin,minutes:25,downloads:1,lastAfter:14,opinion:"同意核对本次回访对象，姓名和电话仅限该工单使用。"}],
      [0,0,"道路设施",33,"approved",["name"],"与现场走访登记表核对反映护栏松动的市民姓名。",{downloads:1,lastAfter:9}],
      [1,1,"道路设施",41,"rejected",["name","phone"],"联系市民确认无障碍坡道的具体位置。",
        {reviewer:admin,minutes:11,opinion:"电话核实位置仅需联系电话，请取消勾选市民姓名后重新申请。"}],
      [0,0,"市政设施",52,"approved",["phone"],"电话确认小区门口路灯夜间照明情况。",{downloads:3,lastAfter:2920}],
      [1,1,"交通出行",58,"approved",["phone"],"联系来电市民，核实公共停车位标识的具体位置。",{downloads:1,lastAfter:9}],
      [0,1,"环境卫生",61,"withdrawn",["phone"],"电话核实小区垃圾清运时间。"]
    ].map(([person,month,category,hours,state,reveal,reason,decision={}],i) => {
      const at = now - hours*3600000;
      const [name,account,dept] = people[person];
      const row = { ...source({month,category},null,Object.keys(HotlineQuery.columns)), id:"SQ"+stamp(at).slice(0,10).replaceAll("-","")+(5274-i*19),
        name,account,dept,at,state,reveal,reason };
      if (state === "withdrawn") row.decided = at + 8*60000;
      else if (state !== "pending") {
        const [reviewer,reviewerAccount] = decision.reviewer || ["林希然","linxiran"];
        const decided = at + (decision.minutes ?? 22)*60000;
        const opinion = decision.opinion || (state === "approved" ? "同意导出，仅限本次申请所述事项使用。" : "请明确办理事项，并仅申请必要的联系字段。");
        Object.assign(row,{decided,reviewer,reviewerAccount,opinion});
        if (state === "approved") {
          row.downloadCount = decision.downloads || 0;
          if (row.downloadCount) row.lastDownloadAt = decided + decision.lastAfter*60000;
        }
      }
      return row;
    });
  }
  function read() {
    const value = sessionStorage.getItem(key);
    if (value) {
      const saved = JSON.parse(value);
      // 不将缺少固定数据版本的旧授权套用到最新查询结果。
      if (saved.every(row => row.version && typeof row.category === "string")) return saved;
    }
    const rows = defaults();
    sessionStorage.setItem(key, JSON.stringify(rows));
    return rows;
  }
  function fail(message) { showToast(message); return false; }
  function write(rows) {
    try { sessionStorage.setItem(key,JSON.stringify(rows)); return true; }
    catch (_) { return fail("申请信息未能保存，请稍后重试"); }
  }
  const downloads = row => row.state === "approved" ? (row.downloadCount || 0)+" 次" : "—";
  function list(tab) {
    const p = permissions();
    if (tab === "mine") return p.mine ? read().filter(own) : [];
    return p.review ? read().filter(r => !own(r) && (r.state === "pending" || r.reviewerAccount === account())) : [];
  }
  function find(id) {
    const row = read().find(r => r.id === id);
    if (!row) return;
    return list(own(row) ? "mine" : "review").find(r => r.id === id);
  }
  function last(src) {
    return src && read().find(r => own(r) && r.scopeKey === src.scopeKey);
  }
  function currentScope(src) {
    const rights = RolePermissionStore.hotlineAccess();
    return RolePermissionStore.accountEnabled(account()) && rights.query && rights.excel && src.fields.every(k => rights.fields.includes(k))
      && HotlineQuery.scope(src,src.fields)?.count === src.count;
  }
  function log(row,type,extra={}) {
    AuditTrail.log("导出管理",type,row.id+" · "+row.title,{
      parent:row.parent, application:row.id, reveal:row.reveal.map(k=>HotlineQuery.columns[k]),
      count:row.count, theme:"政务热线", ...extra
    });
  }
  const active = row => row && (row.state === "pending" || row.state === "approved");
  function canRetry(row) {
    const p = permissions();
    return ["rejected","withdrawn"].includes(row?.state) && own(row) && p.retry && p.apply
      && last(row)?.id === row.id && currentScope(row);
  }
  function submit(src,form) {
    const p = permissions();
    if (!p.apply || !currentScope(src)) return fail("数据范围或申请权限已变化，请重新查询");
    if (src.id && !canRetry(src)) return fail("当前申请不可重新提交");
    const latest = last(src);
    if (active(latest)) return fail("该结果已有审批中或已通过的申请");
    if (!src.id && latest) return fail("申请状态已变化，请查看最新申请记录");
    if (!form.reveal.length || form.reveal.some(k=>!sensitive(src.fields).includes(k))) return fail("请勾选需要明文导出的字段");
    if (!form.reason.trim()) return fail("请填写申请原因");
    if (!form.pledge) return fail("请确认保密承诺");
    const [name,account,dept] = AuditTrail.actor(), at = Date.now();
    const row = {...source(src,{question:src.question,auditReq:src.parent},src.fields), name,account,dept,at,
      id:"SQ"+stamp(at).slice(0,10).replaceAll("-","")+String(at % day).padStart(8,"0"), state:"pending",
      reveal:form.reveal,reason:form.reason.trim(),previous:src.id};
    if (!write([row,...read()])) return false;
    log(row,src.id ? "重新申请" : "明文导出申请");
    notify();
    return row;
  }
  function decide(id,state,opinion="") {
    const rows = read(), row = rows.find(r=>r.id===id), p = permissions();
    if (!row || row.state !== "pending") return fail("申请状态已变化，请重新查看");
    if (state === "withdrawn") {
      if (!own(row) || !p.withdraw) return fail("无权撤回该申请");
    } else {
      if (!["approved","rejected"].includes(state) || !p.approve || own(row)) return fail("无权审批该申请");
      if (state === "rejected" && !opinion.trim()) return fail("请填写驳回原因");
      const [reviewer,reviewerAccount] = AuditTrail.actor();
      Object.assign(row,{reviewer,reviewerAccount,opinion:opinion.trim()});
    }
    Object.assign(row,{state,decided:Date.now()});
    if (state === "approved") row.downloadCount = 0;
    if (!write(rows)) return false;
    log(row,{approved:"审批通过",rejected:"审批驳回",withdrawn:"撤回申请"}[state]);
    notify();
    showToast("申请"+labels[state]);
    return true;
  }
  function grant(id) {
    const row = find(id);
    return row && own(row) && permissions().download && row.state === "approved" && currentScope(row) ? row : null;
  }
  function denyDownload(id) {
    AuditTrail.log("导出管理","下载拦截","明文下载授权不可用 · "+id,{status:"权限拒绝",application:id});
    notify();
    return fail("无法下载，请核对当前账号、导出权限及数据范围");
  }
  function recordDownload(id, startDownload) {
    const previous = grant(id);
    if (!previous) return denyDownload(id);
    const rows = read();
    const row = rows.find(r=>r.id===id);
    row.downloadCount = (row.downloadCount || 0) + 1;
    row.lastDownloadAt = Date.now();
    if (!write(rows)) return false;
    try { startDownload(); }
    catch (error) {
      rows[rows.indexOf(row)] = previous;
      write(rows);
      throw error;
    }
    notify();
    return row.downloadCount;
  }
  return {permissions,stamp,labels,sensitive,source,list,find,last,own,downloads,active,canRetry,submit,decide,grant,denyDownload,recordDownload};
})();
