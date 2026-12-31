// 问数文件卡片、明细导出和导出管理共用申请与审批交互。
window.SensitiveExport = (() => {
  "use strict";
  const store = ExportApproval;
  const esc = value => keywordHighlight.html(String(value ?? ""), "");
  const names = fields => fields.map(k => HotlineQuery.columns[k]).join("、");
  const block = (title, body) => '<section><h4>'+title+'</h4>'+body+'</section>';
  const pairs = values => '<dl>'+Object.entries(values).map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join("")+'</dl>';
  const action = (text,icon,fn,style="primary-btn") => ({text,icon,fn,style});
  let drawer, prompt;
  function closeAll() { prompt?.close(); drawer?.close(); }
  function panel(title, content, actions, size="", mode="", options={}) {
    if (size) closeAll();
    else prompt?.close();
    const focus = document.activeElement;
    const wrap = document.createElement("div");
    wrap.className = "ex-layer"+(size ? "" : " ex-confirm");
    wrap.innerHTML = `<div class="modal-mask"></div><div role="dialog" aria-modal="true" aria-label="${title}" class="modal ex-dialog ${size ? "" : "small"}">
      <div class="modal-head"><div><h3>${title}</h3></div><button class="close" data-sq-icon="close" data-sq-tip aria-label="关闭" type="button"></button></div>
      <div class="modal-body">${content}</div><div class="modal-foot"></div></div>`;
    document.body.append(wrap);
    const el = wrap.querySelector(".ex-dialog");
    const close = () => {
      wrap.remove();
      if (size) drawer = null;
      else prompt = null;
      if (focus?.isConnected) focus.focus({preventScroll:true});
      options.onClose?.();
    };
    const api = {close,el};
    if (size) {
      drawer = api;
      el.dataset.sqDrawer = size;
      el.dataset.drawerKey = "export-"+size;
      if (mode) el.dataset.mode = mode;
      SQDrawer.mount(el);
    } else prompt = api;
    wrap.querySelector(".modal-mask").onclick = el.querySelector(".close").onclick = close;
    const foot = el.querySelector(".modal-foot");
    const dismiss = action(options.label || (actions.length ? "取消" : "关闭"),options.icon || "close",close,options.style || "ghost-btn");
    [dismiss,...actions].forEach(item=>{
      const button = document.createElement("button");
      button.type = "button";
      button.className = item.style;
      button.dataset.sqIcon = item.icon;
      button.textContent = item.text;
      button.onclick = () => item.fn(api,button);
      foot.append(button);
    });
    (options.label ? foot.lastElementChild : el.querySelector("button.close")).focus({preventScroll:true});
    return el;
  }
  document.addEventListener("keydown",e=>{
    if (e.key === "Escape" && (prompt || drawer)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      (prompt || drawer).close();
    }
  },true);
  window.addEventListener("pagehide",closeAll);
  document.addEventListener("sq-profile-saved",closeAll);
  function confirm(title,text,label,fn,icon="check") {
    panel(title,'<p class="ex-note">'+esc(text)+'</p>',[action(label,icon,({close})=>{close();fn();})]);
  }
  function confirmPlain(fn) {
    confirm("确认导出敏感信息？","该文件包含敏感信息原文，请仅在授权业务范围内使用。本次免审批导出将记录审计日志。","确认导出",fn,"download");
  }
  function submitted(row) {
    const inList = !!document.getElementById("exList");
    const {mine,download} = store.permissions();
    const info = download ? "审批通过后，可在【我的申请】中下载文件。" : mine ? "可在【我的申请】中查看审批进度。" : "";
    const message = inList
      ? (document.getElementById("ex-row-"+row.id) ? "已生成新的申请记录，请等待审批。" : "新申请不在当前页，可重置筛选后在首页查看。")
      : "明文导出申请已提交，请等待审批。" + (info ? "<br>"+info : "");
    const content = `<p class="ex-note">${message}</p>
      <dl><dt>申请编号</dt><dd>${esc(row.id)}</dd><dt>导出文件</dt><dd>${esc(row.title)}.xlsx</dd>
      <dt>审批状态</dt><dd><span class="ex-pending">${esc(store.labels[row.state])}</span></dd></dl>`;
    const view = action("查看申请记录","view",({close})=>{
      close();
      goTo("export-management.html#application="+encodeURIComponent(row.id));
    });
    const el = inList
      ? panel("重新申请已提交",content,[],"","",{
          label:"知道了",icon:"check",style:"primary-btn",
          onClose:()=>document.dispatchEvent(new CustomEvent("sq-export-highlight",{detail:row.id}))
        })
      : panel("申请提交成功",content,mine ? [view] : [],"","",{label:"返回问数",icon:"back"});
    el.classList.add("ex-receipt");
    el.querySelector("h3").insertAdjacentHTML("beforebegin",'<span class="ex-success" data-sq-icon="check" aria-hidden="true"></span>');
  }
  function intro(src,person) {
    return block("申请信息",pairs({申请人:person.name,所属部门:person.dept,申请时间:store.stamp(person.at),
      ...(person.id ? {申请编号:person.id,审批状态:store.labels[person.state]} : {})}))
      + block("导出内容",pairs({来源:"智能问数 · 政务热线",导出文件:src.title+".xlsx",原始提问:src.question,
        数据范围:[src.period,"滨河街道转办",src.category || "全部诉求类别",src.count+" 条记录"].join(" · "),导出字段:names(src.fields)}));
  }
  function apply(src) {
    if (!src || !store.permissions().apply) return showToast("当前无明文导出申请权限");
    if (src.id && !store.canRetry(src)) return showToast("当前申请无法重新提交，请核对权限和状态");
    const [name,account,dept] = AuditTrail.actor();
    const data = HotlineQuery.scope(src,src.fields);
    if (!data?.count) return showToast("查询结果已失效，请重新查询");
    const selected = src.reveal || store.sensitive(src.fields);
    const fields = store.sensitive(src.fields).map(k=>`<tr><td><label><input type="checkbox" value="${k}" name="reveal" ${selected.includes(k)?"checked":""}> ${HotlineQuery.columns[k]}</label></td>
      <td>${esc(data.matrix[1][src.fields.indexOf(k)])}</td><td>${selected.includes(k)?"明文":"脱敏"}</td></tr>`).join("");
    const html = intro(src,{name,dept,at:Date.now()}) + block("申请明文字段",
      `<div class="ex-fields"><table data-sq-table="fields"><thead><tr><th>敏感字段</th><th>脱敏效果</th><th>导出方式</th></tr></thead><tbody>${fields}</tbody></table></div>
      <p class="ex-tip">仅勾选业务所需的字段，其余敏感字段仍会脱敏。</p>`)
      + block('<label for="exReason">申请原因 *</label>',`<div class="field"><textarea id="exReason" maxlength="500" required placeholder="请说明具体业务事项及使用敏感字段的必要性，请勿填写个人信息原文">${esc(src.reason)}</textarea></div>
        <label class="ex-pledge"><input type="checkbox" id="exPledge">我承诺仅在授权范围内使用数据，妥善保管，不擅自转发或泄露。</label>`);
    const el = panel(src.id ? "重新申请明文导出" : "申请明文导出",html,[action("提交申请","send",()=>{
      const reveal = [...el.querySelectorAll("[name=reveal]:checked")].map(input=>input.value);
      if (account !== AuditTrail.actor()[1]) return showToast("当前账号已变化，请重新申请");
      const row = store.submit(src,{reveal,
        reason:el.querySelector("#exReason").value,pledge:el.querySelector("#exPledge").checked});
      if (row) submitted(row);
    })],"standard","create");
    el.querySelectorAll("[name=reveal]").forEach(input=>input.onchange=()=>{
      input.closest("tr").lastElementChild.textContent = input.checked ? "明文" : "脱敏";
    });
  }
  function preview(row) {
    const data = HotlineQuery.scope(row,row.fields);
    if (!data) return '<p>原查询范围已失效。</p>';
    const [head,...rows] = data.matrix.slice(0,6);
    const cells = (values,tag) => "<tr>"+values.map(v=>"<"+tag+">"+esc(v)+"</"+tag+">").join("")+"</tr>";
    return `<div class="ex-preview"><table data-sq-table="masked-preview"><thead>${cells(head,"th")}</thead>
      <tbody>${rows.map(values=>cells(values,"td")).join("")}</tbody></table></div>`;
  }
  function detail(id) {
    const row = store.find(id);
    if (!row) return showToast("申请不存在或无查看权限");
    const mine = store.own(row), p = store.permissions();
    const reviewing = !mine && row.state==="pending" && p.approve;
    const steps = [[row.at,row.name+" · 提交申请"]];
    if (row.decided) steps.push([row.decided,(row.reviewer || row.name)+" · "+store.labels[row.state],row.opinion]);
    else steps.push([null,"等待业务审批"]);
    if (row.state==="approved") steps.push([row.used,store.delivery(row),row.used ? "" : "下载有效期至 "+store.stamp(store.expiry(row))+"，限下载 1 次"]);
    const timeline = steps.map(([time,label,info])=>`<li><strong>${esc(label)}</strong><time>${time ? store.stamp(time):""}</time>${info ? "<p>"+esc(info)+"</p>" : ""}</li>`).join("");
    const body = intro(row,row)+block("申请说明",pairs({申请明文字段:names(row.reveal),申请原因:row.reason,保密承诺:"已确认",...(row.previous?{原申请编号:row.previous}:{})}))
      + (!mine ? block("数据预览（已脱敏）",preview(row)) : "")
      + block("审批进度",'<ol class="ex-timeline">'+timeline+"</ol>")
      + (reviewing ? block("审批意见",'<div class="field"><textarea maxlength="500" aria-label="审批意见" placeholder="请填写审批意见，驳回时必填"></textarea></div>') : "");
    const actions = [];
    if (reviewing) {
      function decide(state) {
        const opinion = el.querySelector("textarea").value.trim();
        if (state === "rejected" && !opinion) return showToast("请填写驳回原因");
        const pass = state === "approved";
        confirm(pass ? "确认通过申请？" : "确认驳回申请？",pass ?
          `批准 ${row.name} 导出 ${row.count} 条记录中的${names(row.reveal)}原文，24 小时内限下载 1 次。` : opinion,
          pass?"确认通过":"确认驳回",()=>{if(store.decide(id,state,opinion)) closeAll();},pass?"check":"ban");
      }
      actions.push(action("驳回","ban",()=>decide("rejected"),"ghost-btn"),action("通过","check",()=>decide("approved")));
    } else if (mine) actions.push(...rowActions(row).slice(1));
    const el = panel(reviewing?"导出审批":"申请详情",body,actions,mine?"standard":"wide",reviewing?"":"view");
  }
  function download(id,button) {
    const row = store.grant(id);
    if (!row) {
      AuditTrail.log("导出管理","下载拦截","明文下载授权不可用 · "+id,{status:"权限拒绝",application:id});
      document.dispatchEvent(new Event("sq-export-changed"));
      return showToast("下载授权不可用，请核对权限、数据范围及有效期");
    }
    confirm("下载明文文件",row.title+"，含"+names(row.reveal)+"原文。本次授权仅可下载 1 次，下载操作将留痕。","确认下载",()=>{
      HotlineQuery.download({kind:"export"},button,null,null,{id});
    },"download");
  }
  function rowActions(row) {
    const mine = store.own(row), p = store.permissions();
    const review = !mine && row.state==="pending" && p.approve;
    const result = [action(review?"审批":"查看",review?"process":"view",()=>detail(row.id))];
    if (mine && row.state==="pending" && p.withdraw) result.push(action("撤回","back",()=>{
      confirm("确认撤回申请？","撤回后，本次明文导出申请将停止审批。","确认撤回",()=>{if(store.decide(row.id,"withdrawn")) closeAll();},"back");
    }));
    if (mine && store.delivery(row)==="待下载" && p.download) result.push(action("下载","download",(_,btn)=>download(row.id,btn)));
    if (mine && store.canRetry(row)) result.push(action("重新申请","refresh",()=>apply(row)));
    return result;
  }
  function card(message,turn) {
    const target = message.querySelector(".generated-file-card");
    target.querySelector(".ex-card")?.remove();
    const data = turn.hotline, rights = RolePermissionStore.hotlineAccess();
    if (!["list","export"].includes(data.kind) || rights.exempt || !rights.excel) return;
    const src = store.source(data,turn);
    if (!src) return;
    const p = store.permissions(), row = store.last(src);
    if (row) {
      const notice = {
        "审批中":"已提交明文导出申请，审批期间可下载脱敏文件。",
        "已驳回":"明文导出申请已驳回，脱敏文件仍可下载。",
        "已撤回":"明文导出申请已撤回，脱敏文件仍可下载。",
        "待下载":"申请已通过，授权仅适用于获批字段，24 小时内限下载 1 次。",
        "已下载":"本次明文下载授权已使用，脱敏文件仍可下载。",
        "已过期":"本次明文下载授权已过期，脱敏文件仍可下载。"
      };
      const status = row.state === "approved" ? store.delivery(row) : store.labels[row.state];
      message.querySelector(".file-result-answer p").textContent = HotlineQuery.describe(data).summary
        + (p.mine ? notice[status] : "当前结果已提交过明文导出申请。");
      if (!p.mine) return;
    }
    const actions = row ? rowActions(row) : [];
    if (p.apply && !row) actions.push(action("申请明文导出","fileSettings"));
    const status = row ? store.labels[row.state]+(row.state==="approved"?" · "+store.delivery(row):"") : "";
    if (!actions.length && !status) return;
    target.insertAdjacentHTML("beforeend",`<div class="ex-card"><span>${row ? "明文导出 · "+row.id+" · "+status : "如需敏感信息原文，请提交申请"}</span>
      ${actions.filter(a=>a.text!=="撤回").map(a=>`<button class="action-dropdown-btn" data-sq-icon="${a.icon}" type="button" data-ex-action="${a.text}" data-ex-id="${row?.id||""}">${a.text==="下载"?"下载明文文件":a.text==="查看"?"查看申请":a.text}</button>`).join("")}</div>`);
  }
  function cardAction(btn,turn) {
    if (btn.dataset.exAction==="申请明文导出") return apply(store.source(turn.hotline,turn));
    const row = store.find(btn.dataset.exId);
    const item = row && rowActions(row).find(a=>a.text===btn.dataset.exAction);
    if (item) item.fn(null,btn);
    else showToast("申请状态已变化，请重新查看");
  }
  function table(data,btn,turn) {
    const rights = RolePermissionStore.hotlineAccess();
    const src = ["list","export"].includes(data.kind) && store.source(data,turn);
    if (!src || !rights.excel) return HotlineQuery.download(data,btn,turn);
    const row = store.last(src);
    const p = store.permissions(), existing = store.active(row);
    const allowed = rights.exempt || (existing ? p.mine : row ? store.canRetry(row) : p.apply);
    const label = rights.exempt ? "免审批，导出操作将留痕" : !allowed ? "未获得申请权限" : existing ? "查看本次申请" : "需审批";
    const html = `<p class="ex-note">共 ${src.count} 条记录，涉及${names(store.sensitive(src.fields))}。</p>
      <label class="ex-choice"><input type="radio" name="exMode" value="masked" checked>脱敏导出 <small>隐藏敏感信息，可直接下载</small></label>
      <label class="ex-choice"><input type="radio" name="exMode" value="plain" ${allowed?"":"disabled"}>明文导出 <small>${label}</small></label>`;
    const el = panel("导出数据",html,[action("确认导出","download",({close})=>{
      const masked = el.querySelector("input:checked").value==="masked";
      close();
      if (masked || rights.exempt) return HotlineQuery.download({...data,masked},btn,turn,null,{confirmed:!masked});
      if (existing) detail(row.id);
      else apply(row || src);
    })]);
    el.onchange = () => {
      const next = !rights.exempt && el.querySelector("input:checked").value==="plain";
      const button = el.querySelector(".primary-btn");
      button.textContent = next ? existing ? "查看申请" : "下一步" : "确认导出";
      button.dataset.sqIcon = next ? "next" : "download";
    };
  }
  document.addEventListener("sq-export-changed",closeAll);
  return {apply,detail,rowActions,card,cardAction,table,confirmPlain,names};
})();
