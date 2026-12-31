// 详情与导出共用字段映射，避免导出的语句和字段超出授权。
window.AuditRecord = (() => {
  "use strict";
  const {stamp} = AuditData;
  const can = RolePermissionStore.canAudit;
  const names = {op:"操作日志",sql:"SQL 执行日志",data:"数据访问日志"};
  const esc = value => keywordHighlight.html(value ?? "—", "");
  const number = n => n == null ? "—" : n.toLocaleString("zh-CN");
  const cost = n => n == null ? "—" : n < 1000 ? n+" ms" : (n/1000).toFixed(2)+" s";
  const button = (action,icon,text,extra="",style="sq-row-action") =>
    `<button type="button" class="${style}" data-do="${action}" data-sq-icon="${icon}" ${extra}>${esc(text)}</button>`;
  const tag = status => {
    const tone = ["成功","通过","脱敏"].includes(status) ? "" : ["失败","超时"].includes(status) ? "bad" :
      ["明文","明文导出","敏感数据","已拦截","权限拒绝"].includes(status) ? "warn" : "neutral";
    return `<span class="au-tag ${tone}">${esc(status)}</span>`;
  };
  const section = (label,body,tools="",style="") => `<section class="${style}"><header><h4>${esc(label)}</h4>${tools}</header>${body}</section>`;
  const values = obj => '<dl class="au-values">'+Object.entries(obj).filter(([,v])=>v!=null && v!=="").map(([k,v])=>{
    const wide=["操作内容","原始问题","查询范围","原因","筛选条件","文件名称","业务对象"].includes(k) || String(v).length>30;
    return `<div class="${wide?"wide":""}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`;
  }).join("")+"</dl>";
  function grid(head,items,html=false) {
    return `<div class="sq-table-scroll"><table class="sq-admin-table"><thead><tr>${head.map(h=>"<th>"+esc(h)+"</th>").join("")}</tr></thead>
      <tbody>${items.map(row=>"<tr>"+row.map(v=>"<td>"+(html?v:esc(v))+"</td>").join("")+"</tr>").join("")}</tbody></table></div>`;
  }
  const resources = r => r.tables.map(t=>r.fields.find(f=>f.table===t).name).join("、");
  function summary(r,filter="") {
    if (!can("sql","view") || !can("sql","full")) return r.type+" · "+r.stage;
    const key=filter.trim().toLowerCase();
    const lines=[r.actual,r.raw].filter(Boolean).map(s=>s.replace(/\s+/g," "));
    const line=lines.find(s=>s.toLowerCase().includes(key)) || lines[0];
    const start=Math.max(0,line.toLowerCase().indexOf(key)-8);
    return (start?"…":"")+line.slice(start,start+64)+(line.length>start+64?"…":"");
  }
  const fieldHead = ["数据表","字段名称","物理字段","字段用途","敏感类型","处理方式"];
  const fields = r => r.fields.map(f=>[f.name+" / "+f.table,f.label,f.key,f.usage,f.sensitive ? f.sensitive : "—",
    !f.sensitive ? "—" : r.file && r.reveal ? (r.reveal.includes(f.label)?"明文":"脱敏") : r.mask]);
  const basic = r => ({
    日志编号:r.id,请求编号:r.req,时间:stamp(r.time,true),操作人:r.name,账号:r.account,所属部门:r.dept,
    操作时角色:r.role,"来源 IP":r.ip,终端:r.auto?"调度服务":"Windows / Chrome",所属端:r.end,功能模块:r.module,
    触发方式:r.trigger,执行身份:r.auto?"任务服务 / "+r.account:r.account,操作类型:r.type,状态:r.status
  });
  function checks(r) {
    const denied = r.status === "已拦截";
    const write = ["INSERT","UPDATE","DELETE","DDL"].includes(r.type);
    const themeDenied = denied && !write;
    return [
      ["功能权限","通过",r.module],["分析主题权限",themeDenied?"已拦截":r.theme?"通过":"不适用",r.theme||"—"],
      ["数据模型权限",themeDenied?"未执行":"通过",resources(r)],
      ["字段权限",themeDenied?"未执行":"通过",themeDenied?"—":"按执行时授权校验"],
      ["维度权限",r.scope?"已应用":"—",r.scope?"仅限"+r.scope+"大区":"未追加维度条件"],
      ["SQL 安全校验",themeDenied?"未执行":write?"已拦截":"通过",themeDenied?"—":write?"禁止写入业务数据源":"只读查询"],
      ["敏感数据处理",r.mask,r.mask==="—"?"无敏感值输出":r.mask==="明文"?"已授权明文访问":"返回前自动脱敏"]
    ];
  }
  function linked(r,db,target) {
    if (!can(target)) return [];
    return db[target].filter(t=>{
      if (r.id===t.id) return false;
      if (r.application && t.application===r.application) return true;
      if (r.tab==="sql" && target==="data") return t.sqlId===r.id;
      if (r.tab==="data" && target==="sql") return t.id===r.sqlId;
      if (target==="op" && r.tab==="op") return t.req===r.parent || t.parent===r.req;
      return t.req===r.req || (target==="sql" && t.req===r.parent) || (r.tab==="op" && t.parent===r.req);
    });
  }
  // 整个抽屉固定以主表选中的记录为起点，子记录不再递归拼接关联区。
  function relatedTable(tab,records,selected) {
    const allowed=can(tab,"view");
    const heads={
      op:["操作时间","操作类型","操作内容","操作结果"],
      sql:["执行时间","执行顺序","查询阶段","执行耗时","执行状态"],
      data:["访问时间","访问类型","访问对象","数据量","访问结果"]
    };
    const rows=records.map(item=>{
      const cells=[esc(stamp(item.time))];
      if (tab==="op") cells.push(esc(item.type),esc(item.text));
      if (tab==="sql") cells.push(item.seq+" / "+item.total,esc(item.stage),cost(item.ms));
      if (tab==="data") cells.push(esc(item.type),esc(resources(item)||item.stage),number(item.count));
      cells.push(tag(item.status));
      if (allowed) {
        const active=selected===item.id;
        cells.push(button("select-record",active?"up":"view",active?"收起":"查看",
          `data-id="${esc(item.id)}" aria-expanded="${active}" aria-controls="relatedDetail"`));
      }
      return cells;
    });
    return grid([...heads[tab],...(allowed?["操作"]:[])],rows,true);
  }
  // 只调整审计视图的空白。带引号的内容、占位符、注释和函数参数整体保留。
  function formatSql(sql) {
    const parts = sql.match(/--[^\r\n]*|\/\*[\s\S]*?\*\/|'(?:''|\\.|[^'\\])*'|"(?:""|\\.|[^"\\])*"|\x60(?:\x60\x60|[^\x60])*\x60|\[[^\]]*\]|\$\{[^}]*\}|\{\{[^}]*\}\}|\b(?:(?:LEFT|RIGHT|FULL)(?:\s+OUTER)?\s+JOIN|(?:INNER|CROSS)\s+JOIN|(?:GROUP|ORDER)\s+BY|UNION\s+ALL|DELETE\s+FROM|SELECT(?:\s+DISTINCT)?|FROM|WHERE|JOIN|ON|AND|OR|BETWEEN|LIMIT|OFFSET|HAVING|UNION|SET|VALUES)\b|[(),;]|\s+|[^\s(),;'"[\x60{}\/-]+|./gi) || [];
    let depth=0, between=false, pending="", out="";
    for (const token of parts) {
      const word=token.toUpperCase().replace(/\s+/g," ");
      if (/^\s+$/.test(token)) { pending ||= " "; continue; }
      if (token===")") depth=Math.max(0,depth-1);
      if (!depth && /^(?:SELECT(?: DISTINCT)?|DELETE FROM|FROM|WHERE|(?:[A-Z ]+ )?JOIN|GROUP BY|ORDER BY|LIMIT|OFFSET|HAVING|UNION(?: ALL)?|SET|VALUES)$/.test(word)) {
        pending="\n";
        between=false;
      }
      if (!depth && word==="BETWEEN") between=true;
      if (!depth && /^(AND|OR|ON)$/.test(word)) {
        if (!between || word!=="AND") pending="\n  ";
        between=false;
      }
      if (token==="," || token===";" || token===")") pending="";
      out+=(out?pending:"")+token;
      pending="";
      if (token==="(") depth++;
      if (!depth && (/^SELECT(?: DISTINCT)?$/.test(word) || token===",")) pending="\n  ";
      if (token===";" || token.startsWith("--")) pending="\n";
    }
    return out;
  }
  function sqlPanel(r) {
    if (!can("sql","full")) return section("SQL 摘要",esc(summary(r)));
    const same=r.raw===r.actual;
    const note=!r.actual?"执行前已拦截，未向数据库提交语句。":same?"原始 SQL 与实际执行 SQL 一致。":"";
    const keys=!r.actual?["raw"]:same?["actual"]:["actual","raw"];
    const editors=keys.map(k=>{
      const title=k==="raw"?"原始 SQL":"实际执行 SQL";
      const value=formatSql(r[k]);
      return `<div class="au-statement" data-statement="${k}">${SmartQuerySqlEditor.render({title,readonly:true,value,minLines:3})}</div>`;
    });
    return section("SQL 语句",(note?'<p class="au-note">'+note+'</p>':"")+editors.join(""));
  }
  function detail(r,db) {
    const items=basic(r);
    const showFields = can("data","fields") && (r.tab==="data" || can("sql","full"));
    const overview={
      [({op:"操作时间",sql:"开始时间",data:"访问时间"})[r.tab]]:items.时间,
      [r.tab==="data"?"访问人":"操作人"]:r.name+"（"+r.account+"）",
      功能模块:r.end+" / "+r.module,触发方式:r.trigger,
      [({op:"操作类型",sql:"SQL 类型",data:"访问类型"})[r.tab]]:r.type,
      请求编号:r.req,数据源:r.source,分析主题:r.theme
    };
    if (r.tab==="sql") Object.assign(overview,{
      执行耗时:cost(r.ms),返回行数:number(r.count),执行顺序:r.seq+" / "+r.total,查询阶段:r.stage
    });
    if (r.tab==="data") Object.assign(overview,{
      数据量:number(r.count),数据来源:r.cached?"已生成的结果":"数据库查询",处理方式:r.mask,关联执行编号:r.sqlId
    });
    const isQuestion=r.module==="智能问数" && !r.file && r.scene;
    overview[isQuestion?"原始问题":"操作内容"]=r.text;
    let html=section("基本信息",values(overview),tag(r.status));
    if (r.error) html+=section("异常信息",values({
      发生环节:r.status==="已拦截"||r.status==="权限拒绝"?"权限及安全校验":r.tab==="sql"?"数据库执行":r.module,
      原因:r.error
    }),"","au-alert");
    if (r.tab==="sql") html+=sqlPanel(r);
    html+=section(r.tab==="op"?"操作上下文":"业务上下文",values({
      所属部门:r.dept,操作时角色:r.role,"来源 IP":r.ip,终端:items.终端,执行身份:items.执行身份,
      会话编号:r.chat,任务执行编号:r.task,任务名称:r.taskName,任务创建人:r.task?r.name:"",
      来源请求:r.parent,业务对象:r.title,查询范围:r.criteria,
      ...(r.application ? {申请编号:r.application} : {}),
      ...(r.downloadNumber ? {本次下载:"第 "+r.downloadNumber+" 次"} : {}),
      ...(r.auth ? {授权方式:r.auth} : {}),
      ...(r.reveal?.length && (r.tab==="op" || showFields) ? {涉及明文字段:r.reveal.join("、")} : {}),
      ...(r.tab==="sql"?{
        结束时间:r.ms==null?"—":stamp(r.time+r.ms,true),数据库类型:r.engine,数据库名称:r.db||"—",
        生成方式:r.retry?"AI 自动修正":r.module==="智能问数"?"AI 自动生成":"业务配置"
      }:{})
    }));
    if (r.changes?.length) html += section("变更明细",grid(["变更项","变更前","变更后"],r.changes.map(([k,a,b])=>
      [esc(k),'<div class="au-before">'+esc(a)+'</div>','<div class="au-after">'+esc(b)+'</div>']),true));
    if (r.tab==="sql") {
      html += section("权限与安全校验",grid(["校验项","结果","说明"],checks(r).map(([key,result,why])=>[esc(key),tag(result),esc(why)]),true));
      const attempts = db.sql.filter(o=>o.req===r.req);
      if (attempts.some(o=>o.retry)) html += section("异常及重试记录",grid(["执行时间","执行阶段","状态","耗时","说明"],
        attempts.map(o=>[stamp(o.time,true),o.stage,o.status,cost(o.ms),o.error||"修正后执行成功"])));
    }
    if (r.tab!=="op") {
      html += section("数据资源明细",showFields?grid(fieldHead,fields(r)):values({数据表:resources(r),涉及敏感字段:r.sensitive?"是":"否"}));
      if (r.sensitive) html += section("敏感数据处理",values({敏感字段:showFields?r.fields.filter(f=>f.sensitive).map(f=>f.label).join("、"):"涉及敏感字段",
        明文访问:r.mask==="—"?"未输出":r.plain?"已授权":"未授权",实际处理:r.mask==="—"?"未输出敏感数据":r.plain?r.application?"仅审批字段明文导出":"明文展示":"姓名及联系方式按类型脱敏"}),r.mask!=="—"?tag(r.mask):"");
    }
    if (r.file) html += section("导出信息",values({文件名称:r.file,文件格式:r.file.split(".").pop().toUpperCase(),导出数量:number(r.count),
      字段数量:r.tab==="data"?r.fields.filter(f=>f.usage==="结果输出").length:null,权限校验:r.status==="成功"?"通过":"—",处理方式:r.mask}));
    return html;
  }

  function options(t) {
    const opts = [];
    if (can(t,"view")) {
      if (t==="op") opts.push("变更明细");
      if (t==="sql") opts.push("权限校验信息","异常及重试信息");
      if (t==="data") opts.push("导出明细");
      if (t!=="op" && can("data","fields") && (t==="data" || can(t,"full"))) opts.push("字段访问明细");
    }
    if (t==="sql" && can(t,"exportFull")) opts.unshift("完整 SQL 语句");
    return opts;
  }
  function sheets(t,rows,selected) {
    if (!can(t,"export") || selected.some(k=>!options(t).includes(k))) throw Error("权限已变化");
    const headers = [...Object.keys(basic(rows[0])),"操作内容","会话编号","任务执行编号","来源请求","数据源","分析主题","申请编号","授权方式"];
    if (t==="sql") headers.push("SQL 摘要","执行耗时（ms）","返回行数","涉及敏感数据");
    if (t==="data") headers.push("数据表","数据量","处理方式","涉及敏感数据","关联 SQL 编号");
    const matrix = rows.map(r=>{
      const line = [...Object.values(basic(r)),r.text,r.chat,r.task,r.parent,r.source,r.theme,r.application,r.auth];
      if (t==="sql") line.push(r.type+" · "+r.stage,r.ms,r.count,r.sensitive?"是":"否");
      if (t==="data") line.push(resources(r),r.count,r.mask,r.sensitive?"是":"否",r.sqlId);
      return line;
    });
    const extra = {
      "变更明细":[["变更项","变更前","变更后"],r=>r.changes||[]],
      "完整 SQL 语句":[["原始 SQL","实际执行 SQL"],r=>[[r.raw,r.actual||"未执行"]]],
      "权限校验信息":[["校验项","结果","说明"],checks],
      "异常及重试信息":[["执行顺序","执行阶段","状态","原因"],r=>r.error||r.retry?[[r.seq,r.stage,r.status,r.error]]:[]],
      "字段访问明细":[fieldHead,fields],
      "导出明细":[["文件名称","数据量","处理方式"],r=>r.file?[[r.file,r.count,r.mask]]:[]]
    };
    return [[names[t],[headers,...matrix]],...selected.map(k=>{
      const [head,get] = extra[k];
      return [k,[["日志编号","请求编号",...head],...rows.flatMap(r=>get(r).map(line=>[r.id,r.req,...line]))]];
    })];
  }

  // 按内联文本写入工作簿，查询内容不会被 Excel 解释为公式。
  function workbook(pages) {
    const zip = new JSZip();
    const base = "http://schemas.openxmlformats.org/";
    const ns = base+"spreadsheetml/2006/main";
    const rel = base+"officeDocument/2006/relationships";
    const mime = "application/vnd.openxmlformats-officedocument.spreadsheetml.";
    const links = items => `<Relationships xmlns="${base}package/2006/relationships">${items.map(([kind,target],i)=>
      `<Relationship Id="rId${i+1}" Type="${rel}/${kind}" Target="${target}"/>`).join("")}</Relationships>`;
    zip.file("[Content_Types].xml",`<Types xmlns="${base}package/2006/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>
      <Override PartName="/xl/workbook.xml" ContentType="${mime}sheet.main+xml"/>
      ${pages.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="${mime}worksheet+xml"/>`).join("")}</Types>`);
    zip.file("_rels/.rels",links([["officeDocument","xl/workbook.xml"]]));
    zip.file("xl/_rels/workbook.xml.rels",links(pages.map((_,i)=>["worksheet","worksheets/sheet"+(i+1)+".xml"])));
    zip.file("xl/workbook.xml",`<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets>${pages.map(([name],i)=>
      `<sheet name="${esc(name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join("")}</sheets></workbook>`);
    pages.forEach(([,matrix],i)=>{
      const width = matrix[0].length;
      const xml = matrix.map((row,j)=>`<row r="${j+1}">${row.map(v=>typeof v==="number" ? `<c><v>${v}</v></c>` :
        `<c t="inlineStr"><is><t xml:space="preserve">${esc(v).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,"")}</t></is></c>`).join("")}</row>`).join("");
      const cols = matrix[0].map((h,k)=>`<col min="${k+1}" max="${k+1}" width="${/内容|原因|语句|原始 SQL|实际执行/.test(h)?58:/编号|时间|文件/.test(h)?30:18}" customWidth="1"/>`).join("");
      zip.file("xl/worksheets/sheet"+(i+1)+".xml",`<worksheet xmlns="${ns}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${cols}</cols><sheetData>${xml}</sheetData><autoFilter ref="A1:${String.fromCharCode(64+width)}${matrix.length}"/></worksheet>`);
    });
    return zip.generateAsync({type:"blob",mimeType:mime+"sheet"});
  }
  return {names,esc,number,cost,button,tag,values,summary,resources,linked,relatedTable,detail,options,sheets,workbook,formatSql};
})();
