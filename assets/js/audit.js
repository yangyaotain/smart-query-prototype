(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const {names,esc,number,cost,button,tag,values,summary,resources,linked,detail,options,sheets,workbook} = AuditRecord;
  const {stamp,modules,departments} = AuditData;
  const can = RolePermissionStore.canAudit;
  const unique = arr => [...new Set(arr.filter(Boolean))];
  const like = (text,key) => String(text??"").toLowerCase().includes(String(key||"").trim().toLowerCase());
  const label = {op:"操作",sql:"执行",data:"访问"};
  const quickRules = {
    op:{},
    sql:{"执行失败":r=>r.status==="失败","慢 SQL":r=>r.ms>5000,"执行超时":r=>r.status==="超时","已拦截":r=>r.status==="已拦截","敏感数据":r=>r.sensitive},
    data:{"敏感数据访问":r=>r.sensitive && r.count>0,"明文访问":r=>r.mask==="明文","数据导出":r=>r.type==="导出","大批量访问":r=>r.count>=10000,"权限拒绝":r=>r.status==="权限拒绝"}
  };
  // 首行按各类日志的常用条件顺序放置，剩余字段统一进入展开区。
  const common = ["range","person","module"];
  const fields = {
    op:[...common,"type","status","keyword","end","dept","ip"],
    sql:[...common,"source","status","keyword","theme","type","trigger","sensitive","ip","duration","amount","req","id","question"],
    data:[...common,"source","type","status","table","dept","theme","field","sensitive","mask","amount","req"]
  };
  function primaryCount(width) {
    // 时间范围始终保留，宽屏最多再放四个常用条件。
    return 1+[780,900,990,1480].filter(min=>width>=min).length;
  }
  const labels = {person:"操作人",end:"所属端",module:"功能模块",type:"操作类型",status:"操作结果",keyword:"操作关键词",dept:"所属部门",ip:"来源 IP",
    source:"数据源",theme:"分析主题",trigger:"触发方式",duration:"执行耗时（ms）",amount:"数据量（行）",sensitive:"涉及敏感数据",req:"请求编号",
    id:"SQL 执行编号",question:"用户问题",table:"数据表",field:"字段名称",mask:"数据处理方式"};
  const placeholders = {person:"姓名或账号",ip:"输入 IP 地址",req:"输入请求编号",id:"输入 SQL 执行编号",question:"输入原始问题",field:"中文名或物理字段名",keyword:"操作对象或内容"};
  const keys = Object.keys(names);
  const states = {};
  let db,tab,state,rows,choice,drawer,busy=false,focusBefore;
  const periods = [[1,"今天"],[-1,"昨天"],[7,"近7天"],[30,"近30天"]];
  function timeRange(days) {
    const d = new Date();
    if (days===-1) d.setDate(d.getDate()-1);
    const to = stamp(d).slice(0,10)+"T23:59";
    if (days>1) d.setDate(d.getDate()-days+1);
    const from = stamp(d).slice(0,10)+"T00:00";
    return {from,to};
  }
  function defaults(t) {
    const {from,to}=timeRange(t==="sql"?1:7);
    return {filter:{from,to},draft:{from,to},sort:"time",direction:-1,page:1,size:20,quick:"",more:false};
  }
  function getLabel(k) {
    if (k==="type") return tab==="sql"?"SQL 类型":label[tab]+"类型";
    if (k==="person" && tab==="data") return "访问人";
    if (k==="keyword" && tab==="sql") return "SQL 关键词";
    if (k==="status") return tab==="sql"?"执行状态":label[tab]+"结果";
    if (k==="amount" && tab==="sql") return "返回行数";
    return labels[k];
  }
  function tree(k) {
    if (k==="module") return Object.fromEntries(Object.entries(modules).filter(([group])=>!state.draft.end || (group==="业务端"?"业务端":"管理端")===state.draft.end));
    if (k==="dept") return {...departments,其他部门:unique(db[tab].map(r=>r.dept)).filter(v=>!Object.values(departments).flat().includes(v))};
    return null;
  }
  function items(k) {
    if (k==="sensitive") return ["是","否"];
    if (k==="end") return ["管理端","业务端"];
    if (k==="mask") return ["明文","脱敏","不涉及敏感数据"];
    if (k==="table") return unique(db.data.filter(r=>!state.draft.source||r.source===state.draft.source).flatMap(r=>r.fields.map(f=>f.name+" / "+f.table)));
    if (k==="type" && tab==="sql") return ["SELECT","INSERT","UPDATE","DELETE","DDL","其他"];
    return unique(db[tab].map(r=>r[k]));
  }
  function pickedText(k) {
    const value=state.draft[k];
    return Array.isArray(value) ? value.join("、") : value || "全部";
  }
  function updatePresets() {
    $("filters").querySelectorAll("[data-days]").forEach(btn=>{
      const {from,to}=timeRange(+btn.dataset.days);
      btn.setAttribute("aria-pressed",String(state.draft.from===from && state.draft.to===to));
    });
  }
  function field(k) {
    const d=state.draft;
    const input = (key,type,ph,title) => `<input id="au-${key}" type="${type}" name="${key}" aria-label="${esc(title)}" placeholder="${ph}" value="${esc(d[key]||"")}" ${type==="number"?'min="0"':""}>`;
    if (k==="range") {
      const presets = periods.map(([days,name])=>{
        const {from,to}=timeRange(days);
        const hint=from.slice(0,10)===to.slice(0,10)?from.slice(0,10):from.slice(0,10)+" 至 "+to.slice(0,10);
        return `<button type="button" data-days="${days}" title="${hint}">${name}</button>`;
      }).join("");
      return `<div class="of-field au-range"><div class="au-time-label"><label for="au-from">${label[tab]}时间</label><div class="au-presets" role="group" aria-label="快捷时间范围">${presets}</div></div><div class="au-pair">${input("from","datetime-local","","开始时间")}<span>至</span>${input("to","datetime-local","","结束时间")}</div></div>`;
    }
    const title=getLabel(k);
    const pair=k==="duration" || k==="amount";
    let control;
    if (pair) {
      control = '<div class="au-pair">'+input(k+"Min","number","最小值",title+"最小值")+"<span>至</span>"+input(k+"Max","number","最大值",title+"最大值")+"</div>";
    } else if (placeholders[k]) {
      const hint = k==="keyword" && tab==="sql" ? (can("sql","view") && can("sql","full") ? "语句、表名或字段" : "输入 SQL 摘要") : placeholders[k];
      control = input(k,"text",hint,title);
    } else {
      const list = items(k);
      if (tree(k) || list.length>10 || ["source","theme","table"].includes(k) || k==="type" && tab!=="sql") {
        const value = esc(pickedText(k));
        control = `<button type="button" class="au-pick" id="au-${k}" data-pick="${k}" aria-label="${title}，${value}" title="${value}" aria-controls="choices" aria-expanded="false">${value}</button>`;
      } else {
        control = `<select id="au-${k}" name="${k}" aria-label="${title}"><option value="">全部</option>${list.map(v=>`<option ${d[k]===v?"selected":""}>${esc(v)}</option>`).join("")}</select>`;
      }
    }
    return `<div class="of-field au-${k}"><label for="au-${k}${pair?"Min":""}">${title}</label>${control}</div>`;
  }
  function filters() {
    const form=$("filters");
    const all=fields[tab].filter(k=>k!=="field" || can("data","fields"));
    const count=primaryCount(form.clientWidth);
    const primary=all.slice(0,count);
    const extra=all.slice(count);
    const active=extra.filter(k=>state.draft[k] || state.draft[k+"Min"] || state.draft[k+"Max"]);
    const more=state.more?"收起":"展开"+(active.length?" ("+active.length+")":"");
    form.dataset.count=count;
    form.style.setProperty("--single-fields",count-1);
    form.innerHTML=primary.map(field).join("")+'<div class="of-filter-actions">'+
      button("reset","reset","重置","","ghost-btn")+'<button class="primary-btn" type="submit" data-sq-icon="search">查询</button>'+
      button("more",state.more?"up":"down",more,'aria-expanded="'+state.more+'" aria-controls="auditExtra"',"ghost-btn")+
      '</div>'+
      `<div id="auditExtra" class="${state.more?"":"hidden"}">${state.more?extra.map(field).join(""):""}</div>`;
    updatePresets();
  }
  function hideChoices() {
    $("choices").classList.add("hidden");
    choice?.setAttribute("aria-expanded","false");
    choice=null;
  }
  function listChoices() {
    const k = choice.dataset.pick;
    const q = $("choiceSearch").value;
    const current = state.draft[k]||"";
    const option = (v,style="") => {
      const on = Array.isArray(current)?current.includes(v):current===v;
      return `<button type="button" data-value="${esc(v)}" class="${style} ${on?"active":""}">${keywordHighlight.html(v||"全部",q)}</button>`;
    };
    const groups = tree(k);
    const html = groups ? Object.entries(groups).map(([group,children])=>{
      const found = children.filter(v=>like(group,q)||like(v,q));
      return found.length ? option(group,"group")+found.map(v=>option(v,"child")).join("") : "";
    }).join("") : items(k).filter(v=>like(v,q)).map(v=>option(v)).join("");
    $("choiceList").innerHTML = html ? option("")+html : '<p class="au-note">没有匹配的选项</p>';
  }
  function openChoices(target) {
    const same = choice===target;
    hideChoices();
    if (same) return;
    choice=target;
    target.setAttribute("aria-expanded","true");
    const box = $("choices"), rect = target.getBoundingClientRect();
    box.innerHTML = '<input id="choiceSearch" placeholder="搜索'+getLabel(target.dataset.pick)+'" aria-label="搜索选项"><div id="choiceList"></div>';
    box.classList.remove("hidden");
    const width = Math.min(innerWidth-24,Math.max(248,rect.width));
    const below=innerHeight-rect.bottom-16, above=rect.top-16;
    const up=below<300 && above>below;
    Object.assign(box.style,{width:width+"px",left:Math.max(12,Math.min(innerWidth-width-12,rect.left))+"px",
      maxHeight:Math.max(92,up?above:below)+"px",top:up?"auto":rect.bottom+5+"px",bottom:up?innerHeight-rect.top+5+"px":"auto"});
    listChoices();
    $("choiceSearch").oninput=listChoices;
    $("choiceSearch").focus();
  }
  function match(r) {
    const f = state.filter;
    if (f.from && r.time<new Date(f.from).getTime() || f.to && r.time>new Date(f.to).getTime()+59999) return false;
    if (!like(r.name+" "+r.account,f.person) || !like(r.ip,f.ip) || !like(r.text,f.question)) return false;
    if (f.req && r.req!==f.req.trim() || f.id && r.id!==f.id.trim()) return false;
    for (const k of ["source","theme","trigger","end","status"]) if (f[k] && r[k]!==f[k]) return false;
    if (f.dept && f.dept!==r.dept && !tree("dept")[f.dept]?.includes(r.dept)) return false;
    if (f.module && f.module!==r.module && f.module!==r.group) return false;
    if (f.type && ![f.type].flat().includes(r.type)) return false;
    if (f.sensitive && (f.sensitive==="是")!==r.sensitive) return false;
    if (f.mask && (f.mask==="不涉及敏感数据"?r.sensitive:f.mask!==r.mask)) return false;
    if (f.table && !r.fields.some(o=>o.name+" / "+o.table===f.table)) return false;
    if (f.field && !r.fields.some(o=>like(o.label+" "+o.key,f.field))) return false;
    if (f.keyword) {
      const text = tab==="sql" ? (can("sql","view") && can("sql","full")?[r.raw,r.actual,...r.fields.flatMap(o=>[o.label,o.name])].join(" "):summary(r)) : r.text;
      if (!like(text,f.keyword)) return false;
    }
    for (const [k,v] of [["duration",r.ms],["amount",r.count]]) {
      if (f[k+"Min"] && (v==null || v<+f[k+"Min"]) || f[k+"Max"] && (v==null || v>+f[k+"Max"])) return false;
    }
    return true;
  }
  function criteria() {
    const f = state.filter;
    const parts = [f.from?.replace("T"," ")||"不限",f.to?.replace("T"," ")||"不限"];
    const info = [parts.join(" 至 "),state.quick];
    for (const [k,v] of Object.entries(f)) if (v && !["from","to"].includes(k)) {
      const title = getLabel(k.replace(/Min|Max/,"")) + (k.endsWith("Min")?" ≥ ":k.endsWith("Max")?" ≤ ":" ");
      info.push(title+v);
    }
    return info.filter(Boolean).join(" · ");
  }
  function query() {
    const f = state.draft;
    if (f.from && f.to && f.from>f.to) return showToast("开始时间不能晚于结束时间");
    for (const k of ["duration","amount"]) {
      const min = f[k+"Min"],max = f[k+"Max"];
      if (+min<0 || +max<0 || min && max && +min>+max) return showToast("请检查"+getLabel(k)+"范围");
    }
    state.filter = {...f};
    state.page=1;
    db=AuditData.load();
    renderList();
    AuditStore.log("日志审计","查询","查询"+names[tab]+"，匹配 "+rows.length+" 条",{criteria:safeCriteria()});
  }
  function safeCriteria() {
    return criteria().replace(/(关键词|原始问题|用户问题|操作人|访问人|来源 IP) [^·]*/g,"$1 已指定");
  }

  function columns() {
    const cut = (text,filter) => `<span class="au-cut" title="${esc(text)}">${keywordHighlight.html(text,filter)}</span>`;
    const first = [["time",label[tab]+"时间",132,r=>{
      const [date,time]=stamp(r.time).split(" ");
      return `<time datetime="${date}T${time}">${date}<small>${time}</small></time>`;
    }],["",getLabel("person"),112,r=>cut(r.name,state.filter.person)+'<small>'+cut(r.account,state.filter.person)+"</small>"],
      ["","功能模块",102,r=>esc(r.module)+"<small>"+esc(r.auto?r.trigger:r.end)+"</small>"]];
    const middle = tab==="op" ? [
      ["","操作类型",105,r=>esc(r.type)],["","操作内容",280,r=>`<span class="au-cut" title="${esc(r.text)}">${keywordHighlight.html(r.text,state.filter.keyword)}</span>`+(r.file && r.plain?tag("明文导出"):"")],
      ["","来源 IP",122,r=>esc(r.ip)]
    ] : [
      ["","数据源",122,r=>cut(r.source||"—")],["",getLabel("type"),104,r=>esc(r.type)],
      ...(tab==="sql" ? [
        ["","SQL 摘要",230,r=>'<code>'+cut(summary(r,state.filter.keyword),state.filter.keyword)+'</code><small class="au-stage">'+(r.sensitive?tag("敏感数据"):"")+cut(r.stage)+'</small>'],
        ["ms","耗时",98,r=>`<span class="${r.ms>5000?"au-slow":""}">${cost(r.ms)}</span>`]
      ] : [
        ["","访问对象",165,r=>'<span class="au-cut" title="'+esc(resources(r))+'">'+esc(resources(r))+"</span>"],
        ["","敏感数据",88,r=>r.sensitive?tag("敏感数据"):"否"],["","处理方式",88,r=>r.mask==="—"?"—":tag(r.mask)]
      ]),["count",tab==="sql"?"返回行数":"数据量",108,r=>number(r.count)]
    ];
    return [...first,...middle,["",getLabel("status"),100,r=>tag(r.status)],
      ...(can(tab,"view")?[["","操作",98,r=>button("view","view","查看",'data-id="'+esc(r.id)+'"')]]:[])];
  }
  function renderList() {
    const all = db[tab].filter(match);
    const rules = quickRules[tab];
    rows = state.quick?all.filter(rules[state.quick]):all;
    const k = state.sort;
    rows.sort((a,b)=>a[k]===b[k]?0:a[k]==null?1:b[k]==null?-1:state.direction*(a[k]-b[k]));
    const pages = Math.max(1,Math.ceil(rows.length/state.size));
    state.page=Math.min(state.page,pages);
    const offset = (state.page-1)*state.size;
    $("quick").innerHTML = tab==="op" ? "共 "+number(rows.length)+" 条记录" : ["",...Object.keys(rules)].map(q=>
      `<button data-quick="${q}" class="${q===state.quick?"active":""}" title="${q==="慢 SQL"?"执行耗时超过 5 秒":q==="大批量访问"?"数据量不少于 10,000 行":q||"全部记录"}">${q||"全部记录"}<span>${q?all.filter(rules[q]).length:all.length}</span></button>`).join("");
    $("actions").innerHTML=can(tab,"export")?button("export","download","导出",rows.length?"":"disabled","secondary-btn"):"";
    const cols = columns();
    const head = cols.map(([key,title,w])=>{
      const active=state.sort===key;
      const sort=active ? (state.direction===1?"ascending":"descending") : "none";
      const arrows=[1,-1].map(dir=>`<span class="oi-sort-arrow ${state.direction===dir?"is-on":""}">${dir===1?"▲":"▼"}</span>`).join("");
      const name=key?`<button type="button" data-sort="${key}" class="oi-sort-head ${active?"is-active":""}"><span>${title}</span><span aria-hidden="true" class="oi-sort-arrows">${arrows}</span></button>`:title;
      return `<th scope="col" style="width:${w}px" ${key?'aria-sort="'+sort+'"':""}>${name}</th>`;
    }).join("");
    const body = rows.slice(offset,offset+state.size).map(r=>"<tr>"+cols.map(c=>"<td>"+c[3](r)+"</td>").join("")+"</tr>").join("");
    const grid=$("grid");
    grid.classList.toggle("has-actions",can(tab,"view"));
    grid.innerHTML=`<table class="data-table sq-admin-table" aria-label="${names[tab]}" style="--audit-min:${cols.reduce((n,c)=>n+c[2],0)}px"><thead><tr>${head}</tr></thead><tbody>${body||'<tr><td colspan="'+cols.length+'">未找到匹配的日志，请调整查询条件</td></tr>'}</tbody></table>`;
    grid.scrollTop=0;
    const nav = (step,icon,text)=>button("page",icon,text,'data-page="'+(state.page+step)+'" '+(state.page+step<1||state.page+step>pages?"disabled":""),"");
    const nums=[];
    for(let i=1;i<=pages;i++){
      if (i===1 || i===pages || Math.abs(i-state.page)<=1 || pages<=5) {
        nums.push(`<button type="button" data-page="${i}" ${i===state.page?'class="is-current" aria-current="page"':""}>${i}</button>`);
      } else if (i===2 || i===state.page+2) nums.push("<span>…</span>");
    }
    const sizes=[10,20,50,100].map(n=>`<option value="${n}" ${state.size===n?"selected":""}>${n} 条/页</option>`).join("");
    $("pager").innerHTML=`<div class="ki-pg-info" aria-live="polite">共 ${number(rows.length)} 条，当前 ${rows.length?offset+1:0}–${Math.min(rows.length,offset+state.size)} 条</div>
      <div class="ki-pg-buttons"><select class="ki-pg-size" aria-label="每页记录数" id="size">${sizes}</select>${nav(-1,"prev","上一页")}${nums.join("")}${nav(1,"next","下一页")}</div>`;
  }
  function render() {
    hideChoices();
    $("tabs").innerHTML=keys.filter(t=>can(t)).map(t=>`<button role="tab" aria-selected="${t===tab}" class="of-tab ${t===tab?"is-active":""}" data-switch="${t}">${names[t]}</button>`).join("");
    filters();
    renderList();
  }
  function close() {
    if (busy) return;
    ["auditDetail","auditMask","auditExport"].forEach(k=>$(k).classList.add("hidden"));
    $("detailBody").innerHTML="";
    $("exportBody").innerHTML="";
    $("detailNav").innerHTML="";
    drawer=null;
    focusBefore?.focus({preventScroll:true});
    focusBefore=null;
  }
  function currentFrame() {
    const group=drawer.groups[drawer.active];
    return group.frames.get(group.selected);
  }
  function rememberDetail() {
    const group=drawer.groups[drawer.active];
    const list=$("detailBody").querySelector(".au-related .sq-table-scroll");
    if (list) {
      group.listTop=list.scrollTop;
      group.listLeft=list.scrollLeft;
    }
    const frame=currentFrame();
    if (!frame) return;
    frame.scroll=$("detailBody").scrollTop;
    $("detailBody").querySelectorAll(".au-statement").forEach(panel=>{
      const input=panel.querySelector("textarea");
      const view=frame.sql[panel.dataset.statement];
      view.x=input.scrollLeft;
      view.y=input.scrollTop;
      view.dark=panel.querySelector(".sq-sql-editor").classList.contains("is-dark");
    });
  }
  function updateStatement(panel,view,record) {
    const editor=panel.querySelector(".sq-sql-editor");
    const input=editor.querySelector("textarea");
    const original=record[panel.dataset.statement];
    input.value=view.raw?original:AuditRecord.formatSql(original);
    input.scrollLeft=view.x;
    input.scrollTop=view.y;
    SmartQuerySqlEditor.sync(input);
    const format=editor.querySelector('[data-do="format"]');
    format.dataset.sqIcon=view.raw?"format":"document";
    format.textContent=view.raw?"格式化":"查看原文";
    const expand=editor.querySelector('[data-do="expand"]');
    expand.hidden=input.rows<=7;
    editor.classList.toggle("expanded",view.expanded);
    expand.setAttribute("aria-expanded",String(view.expanded));
    expand.dataset.sqIcon=view.expanded?"shrink":"expand";
    expand.textContent=view.expanded?"收起":"展开";
  }
  function mountStatements() {
    const frame=currentFrame();
    $("detailBody").querySelectorAll(".au-statement").forEach(panel=>{
      const view=frame.sql[panel.dataset.statement] ||= {x:0,y:0,raw:false,expanded:false};
      const toolbar=panel.querySelector(".sq-sql-toolbar");
      const editor=panel.querySelector(".sq-sql-editor");
      if (view.dark!=null && view.dark!==editor.classList.contains("is-dark")) {
        toolbar.querySelector('[data-sql-action="theme"]').click();
      }
      const tool=(key,icon,text)=>button(key,icon,text,"","sq-sql-action");
      toolbar.insertAdjacentHTML("beforeend",tool("format","document","查看原文")+tool("copy","copy","复制")+tool("expand","expand","展开"));
      updateStatement(panel,view,frame.r);
    });
  }
  // 关联页签只读主表的结果快照。切换记录不会改动外层查询、页码和滚动位置。
  function showDetail(r) {
    if (!r || !can(r.tab,"view")) return showToast("没有查看该记录的权限");
    if (drawer) return;
    focusBefore=document.activeElement;
    const groups={};
    function addGroup(key,title,records) {
      if (!records.length) return;
      const frames=new Map(records.map(item=>[item.id,{r:item,scroll:0,sql:{}}]));
      const selected=records.length===1 && can(records[0].tab,"view") ? records[0].id : null;
      groups[key]={title,records,frames,selected,listTop:0,listLeft:0};
    }
    addGroup("root","本条详情",[r]);
    const titles={op:"关联操作",sql:r.tab==="sql"?"同请求其他 SQL":"关联 SQL",data:"关联数据访问"};
    for (const key of keys) {
      if (key==="data" && r.tab==="data") continue;
      addGroup(key,titles[key],linked(r,db,key));
    }
    drawer={groups,active:"root"};
    $("detailTitle").textContent=names[r.tab]+"详情";
    $("serial").textContent=r.id+" · "+r.name+" · "+r.module+" / "+r.type;
    $("detailNav").classList.toggle("hidden",Object.keys(groups).length===1);
    $("detailNav").innerHTML=Object.entries(groups).map(([key,g])=>
      `<button type="button" class="of-tab" data-do="relation" data-group="${key}" aria-controls="detailBody">${g.title}${key==="root"?"":"<span>"+g.records.length+"</span>"}</button>`
    ).join("");
    $("auditMask").classList.remove("hidden");
    $("auditDetail").classList.remove("hidden");
    renderDetail();
    $("auditDetail").querySelector(".close").focus({preventScroll:true});
  }
  function renderDetail() {
    const {active,groups}=drawer;
    const group=groups[active];
    const body=$("detailBody");
    const frame=currentFrame();
    const record=frame?.r;
    const root=active==="root";
    const list=!root && (group.records.length>1 || !record);
    $("detailNav").querySelectorAll("button").forEach(b=>{
      const selected=b.dataset.group===active;
      b.classList.toggle("is-active",selected);
      b.setAttribute("aria-pressed",String(selected));
    });
    const table=list?`<section class="au-related">${AuditRecord.relatedTable(active,group.records,group.selected)}</section>`:"";
    let content="";
    if (record && can(record.tab,"view")) {
      const title=root?"":`<div class="au-selected"><strong>${names[record.tab]}详情</strong><span>${esc(record.id)}</span></div>`;
      content=title+detail(record,db);
      if (!frame.logged && (record.sensitive || record.tab==="sql" && can("sql","full"))) {
        AuditStore.log("日志审计","查看","查看"+names[record.tab]+"详情 "+record.id);
        frame.logged=true;
      }
    }
    body.innerHTML=table+'<div id="relatedDetail">'+content+'</div>';
    if (record?.tab==="sql") mountStatements();
    const scroll=body.querySelector(".au-related .sq-table-scroll");
    if (scroll) {
      scroll.scrollTop=group.listTop;
      scroll.scrollLeft=group.listLeft;
    }
    body.scrollTop=frame?.scroll || 0;
  }
  function selectGroup(key) {
    if (!drawer || drawer.active===key || !drawer.groups[key] || key!=="root" && !can(key)) return;
    rememberDetail();
    drawer.active=key;
    renderDetail();
  }
  function selectRecord(id) {
    if (!drawer || drawer.active==="root" || !can(drawer.active,"view")) return;
    const group=drawer.groups[drawer.active];
    if (!group.frames.has(id)) return;
    rememberDetail();
    group.selected=group.selected===id?null:id;
    if (group.selected) currentFrame().scroll=0;
    renderDetail();
    $("detailBody").querySelector('[data-id="'+id+'"]')?.focus({preventScroll:true});
  }
  function exportDialog() {
    if (!can(tab,"export") || !rows.length) return;
    focusBefore=document.activeElement;
    $("exportTitle").textContent="导出"+names[tab];
    $("exportBody").innerHTML=values({导出范围:"当前查询结果（全部分页）",筛选条件:criteria(),记录数量:number(rows.length)+" 条",文件格式:"Excel（.xlsx）"})+
      '<h4>导出内容</h4><label><input type="checkbox" checked disabled>日志基本信息</label>'+
      options(tab).map(k=>'<label><input type="checkbox" value="'+k+'">'+k+"</label>").join("")+
      '<div class="au-note">导出不包含业务结果原文及连接凭据。敏感参数已隐藏，本次导出将记入操作日志。</div>';
    $("auditMask").classList.remove("hidden");
    $("auditExport").classList.remove("hidden");
    $("confirmExport").focus();
  }
  async function download() {
    if (busy || !rows.length || !can(tab,"export")) return;
    const selected=[...$("exportBody").querySelectorAll("input:checked:not(:disabled)")].map(el=>el.value);
    const btn=$("confirmExport");
    const filename=names[tab]+"_"+stamp(Date.now()).replace(/\D/g,"")+".xlsx";
    const info={criteria:safeCriteria()+" · "+["基本信息",...selected].join("、"),count:rows.length,file:filename};
    btn.disabled=busy=true;
    btn.textContent="正在导出";
    btn.dataset.sqIcon="loading";
    let done=false;
    try {
      const blob=await workbook(sheets(tab,rows,selected));
      if (!can(tab,"export") || selected.some(k=>!options(tab).includes(k))) throw Error();
      const link=document.createElement("a");
      link.download=filename;
      link.href=URL.createObjectURL(blob);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      AuditStore.log("日志审计","导出","导出"+names[tab],info);
      done=true;
      showToast("已生成 "+number(rows.length)+" 条日志的 Excel 文件");
    } catch (_) {
      AuditStore.log("日志审计","导出","导出"+names[tab],{...info,status:"失败",error:"工作簿生成失败或权限已变化"});
      showToast("导出失败，请检查权限后重试");
    } finally {
      btn.disabled=busy=false;
      btn.textContent="确认导出";
      btn.dataset.sqIcon="download";
      if (done) close();
    }
  }

  $("filters").onsubmit=e=>{e.preventDefault();query();};
  $("filters").oninput=e=>{if (e.target.name) state.draft[e.target.name]=e.target.value;};
  $("filters").onchange=e=>{
    const el=e.target;
    if (!el.matches("select,input[type=datetime-local]")) return;
    state.draft[el.name]=el.value;
    if (el.name==="end") { delete state.draft.module; filters(); }
    if (el.type==="datetime-local") updatePresets();
    query();
  };
  $("pager").onchange=e=>{state.size=+e.target.value;state.page=1;renderList();};
  document.addEventListener("keydown",e=>{
    if (e.key!=="Escape") return;
    if (choice) { choice.focus({preventScroll:true});hideChoices(); }
    else if (!$("auditMask").classList.contains("hidden")) close();
  });
  window.addEventListener("resize",hideChoices);
  new ResizeObserver(()=>{
    const form=$("filters");
    if (!tab || !form.clientWidth || primaryCount(form.clientWidth)===+form.dataset.count) return;
    const focused=document.activeElement;
    const id=form.contains(focused) && focused.id;
    hideChoices();
    filters();
    if (id) ($(id) || form.querySelector("[data-do=more]")).focus({preventScroll:true});
  }).observe($("filters"));
  $("audit").addEventListener("scroll",hideChoices);
  document.addEventListener("click",async e=>{
    if (!e.target.closest("#choices,.au-pick")) hideChoices();
    const b=e.target.closest("button,[data-do]");
    if (!b || !b.closest("#audit,#auditDetail,#auditMask,#auditExport,#choices")) return;
    const d=b.dataset;
    if (d.pick) return openChoices(b);
    if (d.days) {
      const range=timeRange(+d.days);
      Object.assign(state.draft,range);
      $("au-from").value=range.from;
      $("au-to").value=range.to;
      updatePresets();
      return query();
    }
    if (d.value!==undefined && choice) {
      const k=choice.dataset.pick;
      if (k==="type" && d.value) {
        const list=new Set(state.draft.type||[]);
        if (list.has(d.value)) list.delete(d.value); else list.add(d.value);
        state.draft.type=list.size?[...list]:"";
        choice.title=choice.textContent=pickedText(k);
        choice.setAttribute("aria-label",getLabel(k)+"，"+pickedText(k));
        listChoices();
      } else {
        state.draft[k]=d.value;
        if (k==="source") delete state.draft.table;
        hideChoices();
        filters();
      }
      return query();
    }
    if (d.switch && can(d.switch)) {
      if (state) state.scroll={y:$("grid").scrollTop,x:$("grid").scrollLeft};
      tab=d.switch;
      state=states[tab] ||= defaults(tab);
      db=AuditData.load();
      render();
      $("grid").scrollTop=state.scroll?.y || 0;
      $("grid").scrollLeft=state.scroll?.x || 0;
      return;
    }
    if (d.quick!==undefined) { state.quick=d.quick;return query(); }
    if (d.page) { state.page=+d.page;return renderList(); }
    if (d.sort) {
      state.direction=state.sort===d.sort?-state.direction:-1;
      state.sort=d.sort;
      state.page=1;
      return renderList();
    }
    switch (d.do) {
      case "more":
        state.more=!state.more;
        filters();
        $("filters").querySelector('[data-do="more"]').focus({preventScroll:true});
        return;
      case "reset":
        state=states[tab]={...defaults(tab),more:state.more,size:state.size};
        filters();return query();
      case "view": return showDetail(rows.find(r=>r.id===d.id));
      case "relation": return selectGroup(d.group);
      case "select-record": return selectRecord(d.id);
      case "close": return close();
      case "export": return exportDialog();
      case "confirm": return download();
      case "copy": case "format": case "expand": {
        if (!can("sql","full")) return;
        const panel=b.closest(".au-statement");
        const input=panel.querySelector("textarea");
        const frame=currentFrame();
        const view=frame.sql[panel.dataset.statement];
        if (d.do==="expand" || d.do==="format") {
          view.x=d.do==="format"?0:input.scrollLeft;
          view.y=d.do==="format"?0:input.scrollTop;
          if (d.do==="expand") view.expanded=!view.expanded;
          else view.raw=!view.raw;
          updateStatement(panel,view,frame.r);
        } else {
          try {await navigator.clipboard.writeText(input.value);showToast("SQL 已复制");}
          catch (_) {input.select();showToast("已选中语句，请按 Ctrl+C 复制");}
        }
      }
    }
  });
  function init() {
    close();
    hideChoices();
    for (const t of keys) states[t]=defaults(t);
    db=AuditData.load();
    tab=keys.find(t=>can(t));
    for (const id of ["filters","tabs","pager","quick","actions","grid"]) {
      $(id).innerHTML="";
      $(id).classList.toggle("hidden",!tab && id!=="quick");
    }
    if (!tab) { $("quick").textContent="当前角色没有日志审计权限，请联系系统管理员。";return; }
    state=states[tab];
    render();
  }
  document.addEventListener("sq-profile-saved",init);
  window.addEventListener("pageshow",e=>{if(e.persisted){setupAdminSidebar();init();}});
  init();
})();
