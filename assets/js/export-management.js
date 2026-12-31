(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const store = ExportApproval;
  const size = 8;
  const defaultFilters = key => ({page:1,status:key==="review" ? "pending" : ""});
  const state = {mine:defaultFilters("mine"),review:defaultFilters("review")};
  let tab;
  function sync() {
    const p = store.permissions();
    if (!p[tab]) tab = p.mine ? "mine" : p.review ? "review" : "";
    $("exList").classList.toggle("hidden",!tab);
    if (!tab) {
      $("exRows").replaceChildren();
      $("exHint").textContent = "当前账号无导出管理查看权限，请联系管理员。";
      return;
    }
    const review = tab==="review", f = state[tab];
    $("exHint").textContent = review ? "核对申请原因、数据范围和敏感字段，处理明文导出申请。" : "查看明文导出申请进度，审批通过后可在 24 小时内下载 1 次。";
    $("exTabs").innerHTML = [["mine","我的申请"],["review","我的审批"]].filter(([key])=>p[key]).map(([key,name])=>{
      const count = store.list(key).filter(r=>r.state==="pending").length;
      return `<button type="button" aria-pressed="${tab===key}" data-tab="${key}">${name}${count ? "<span>"+count+"</span>" : ""}</button>`;
    }).join("");
    $("exState").innerHTML = '<option value="">全部审批状态</option>'+Object.entries(store.labels)
      .filter(([key])=>!review || key!=="withdrawn").map(([key,name])=>`<option value="${key}">${review && key==="pending"?"待审批":name}</option>`).join("");
    $("exState").value = f.status;
    $("exKeyword").placeholder = review ? "申请编号、文件名称、申请人、部门" : "申请编号、文件名称";
    $("exKeyword").value = f.keyword || "";
    $("exStart").value = f.start || "";
    $("exEnd").value = f.end || "";
    $("exHead").dataset.view = tab;
    $("exHead").innerHTML = `<tr><th>导出文件 / 申请编号</th><th>${review?"申请人 / 所属部门":"申请原因"}</th><th>申请明文字段</th>
      <th>数据量</th><th>申请时间</th><th>审批状态</th><th>${review?"处理时间":"下载状态"}</th><th class="sq-action-head">操作</th></tr>`;
    render();
  }
  function render() {
    if (!tab) return;
    const f = state[tab], review = tab==="review";
    const hit = s => keywordHighlight.html(s,f.keyword || "");
    const rows = store.list(tab).filter(row=>{
      const date = store.stamp(row.at).slice(0,10);
      const text = [row.id,row.title,review?row.name+" "+row.dept:""].join(" ");
      return (!f.keyword || text.toLowerCase().includes(f.keyword.toLowerCase())) && (!f.status || row.state===f.status)
        && (!f.start || date>=f.start) && (!f.end || date<=f.end);
    });
    const total = Math.max(1,Math.ceil(rows.length/size));
    f.page = Math.min(total,Math.max(1,f.page));
    const dates = time => time ? store.stamp(time).replace(" ",'<span class="cell-secondary">')+"</span>" : "—";
    const colours = {pending:"running",approved:"success",rejected:"failed",withdrawn:"none"};
    const slice = rows.slice((f.page-1)*size,f.page*size);
    $("exRows").innerHTML = slice.map((row,index)=>{
      const delivery = store.delivery(row);
      const actions = SensitiveExport.rowActions(row).map((a,i)=>
        `<button type="button" class="sq-row-action" data-row="${index}" data-action="${i}" data-sq-icon="${a.icon}">${a.text}</button>`).join("");
      return `<tr id="ex-row-${keywordHighlight.html(row.id,"")}"><td><b>${hit(row.title)}.xlsx</b><span class="cell-secondary">${hit(row.id)}</span></td>
        <td>${review?hit(row.name)+'<span class="cell-secondary">'+hit(row.dept)+'</span>':'<span class="ex-reason">'+keywordHighlight.html(row.reason,"")+'</span>'}</td>
        <td>${SensitiveExport.names(row.reveal)}</td><td>${row.count} 条</td><td>${dates(row.at)}</td>
        <td><span class="record-status ${colours[row.state]}">${review && row.state==="pending"?"待审批":store.labels[row.state]}</span></td>
        <td>${review?dates(row.decided):delivery+(delivery==="待下载"?'<span class="cell-secondary">至 '+store.stamp(store.expiry(row)).slice(5,16)+'</span>':"")}</td>
        <td><div class="sq-row-tools">${actions}</div></td></tr>`;
    }).join("");
    $("exRows").onclick = event=>{
      const btn = event.target.closest("button[data-row]");
      if (!btn) return;
      const row = store.find(slice[btn.dataset.row].id);
      const action = row && SensitiveExport.rowActions(row)[btn.dataset.action];
      if (!action || action.text!==btn.textContent) return sync();
      action.fn(null,btn);
    };
    $("exEmpty").classList.toggle("hidden",!!rows.length);
    $("exCount").textContent = "共 "+rows.length+" 条申请";
    $("exPager").innerHTML = `<button class="ghost-btn" data-sq-icon="prev" ${f.page===1?"disabled":""}>上一页</button>
      <span>${f.page} / ${total}</span><button class="ghost-btn" data-sq-icon="next" ${f.page===total?"disabled":""}>下一页</button>`;
  }
  function locate(id) {
    const index = store.list("mine").findIndex(row=>row.id===id);
    if (index < 0) {
      sync();
      return showToast("未找到该申请或当前账号无查看权限");
    }
    tab = "mine";
    state.mine = {page:Math.floor(index/size)+1,status:""};
    sync();
    highlight(id,true);
  }
  function highlight(id,scroll=false) {
    const target = $("ex-row-"+id);
    if (!target) return;
    target.classList.add("ex-located");
    target.querySelector("button").focus({preventScroll:true});
    if (scroll) target.scrollIntoView({block:"center",inline:"nearest"});
    setTimeout(()=>target.classList.remove("ex-located"),3000);
  }
  function query() {
    const start = $("exStart").value, end = $("exEnd").value;
    if (start && end && start>end) return showToast("开始日期不能晚于结束日期");
    Object.assign(state[tab],{page:1,start,end,keyword:$("exKeyword").value.trim(),status:$("exState").value});
    render();
  }
  $("exTabs").onclick = e=>{
    const key = e.target.closest("[data-tab]")?.dataset.tab;
    if (key && key!==tab) { tab = key; sync(); }
  };
  $("exFilters").onsubmit = event=>{ event.preventDefault(); query(); };
  ["exState","exStart","exEnd"].forEach(id=>$(id).onchange=query);
  $("exReset").onclick = ()=>{ state[tab]=defaultFilters(tab); sync(); };
  $("exPager").onclick = e=>{
    const key = e.target.closest("button")?.dataset.sqIcon;
    if (key) { state[tab].page += key==="prev"?-1:1; render(); }
  };
  document.addEventListener("sq-profile-saved",sync);
  document.addEventListener("sq-export-changed",sync);
  document.addEventListener("sq-export-highlight",event=>highlight(event.detail));
  window.addEventListener("pageshow",event=>{if(event.persisted) sync();});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden) sync();});
  const application = new URLSearchParams(location.hash.slice(1)).get("application");
  if (application) {
    history.replaceState(history.state,"",location.href.split("#")[0]);
    locate(application);
  } else sync();
})();
