// 请求、语句与数据访问采用独立编号。关联导出复用原请求的资源，不重复生成 SQL。
window.AuditData = (() => {
  "use strict";
  const modules = {
    业务端: ["智能问数", "我的仪表盘", "我的看板", "我的报告", "定时任务", "导出管理", "我的反馈"],
    数据管理: ["数据源", "数据模型", "分析主题"],
    知识库管理: ["指标体系", "技能管理", "行业知识", "自定义指令", "示例库"],
    运营管理: ["反馈管理", "指标沉淀"],
    系统管理: ["登录认证", "用户管理", "角色管理", "系统配置", "日志审计"]
  };
  const departments = {
    数据中心: ["模型管理部", "数据运营部"], 销售中心: ["华东销售部", "华南销售部", "华北销售部", "销售运营部"],
    运营中心: ["反馈运营部", "指标运营部"], 信息中心: ["系统管理部"]
  };
  const people = [
    ["陈思远","chensiyuan","华东销售部","业务分析师","10.20.8.36"],
    ["林晓雯","linxiaowen","数据运营部","运营管理员","10.20.6.52"],
    ["周文博","zhouwenbo","系统管理部","系统管理员","10.20.3.21"],
    ["许嘉宁","xujianing","华南销售部","业务分析师","10.20.8.67"],
    ["张三","zhangsan","华东销售部","业务分析师","10.20.8.16"],
    ["李四","lisi","数据运营部","运营管理员","10.20.4.28"]
  ];
  const sources = {
    sales: ["销售业务库","MySQL","sales_dw","销售分析"],
    customer: ["客户数据仓库","PostgreSQL","customer_dw","客户分析"],
    finance: ["财务核算库","SQLServer","finance","财务分析"],
    ticket: ["政务热线业务库","MySQL","hotline","政务热线"],
    stock: ["库存分析库","Oracle","inventory","库存分析"]
  };
  const tables = {
    sales_order: "销售订单", customer: "客户", ticket: "热线工单", platform_service_fee_detail: "平台服务费明细",
    inventory_snapshot: "库存快照", customer_tag: "客户标签", gl_detail: "总账明细"
  };
  const labels = {
    order_id:"订单编号", order_date:"订单日期", region:"销售区域", sales_amount:"销售金额", customer_id:"客户编号", customer_name:"客户名称",
    city:"城市", tag_code:"标签编码", ticket_id:"工单编号", caller_name:"市民姓名", caller_phone:"联系电话", subject:"诉求事项",
    request_category:"诉求类别", sku_id:"SKU", stock_qty:"库存数量", snapshot_date:"快照日期", project_id:"项目编号", payable_fee:"应回款服务费",
    amount:"金额", channel:"渠道", industry:"行业", register_date:"注册日期", transaction_amount:"成交金额", procurement_method:"采购方式"
  };
  const ticketKeys = { id:"ticket_id", name:"caller_name", phone:"caller_phone", subject:"subject", category:"request_category" };
  const pad = n => String(n).padStart(2, "0");
  function stamp(t, ms = false) {
    const d = new Date(t);
    return [d.getFullYear(), pad(d.getMonth()+1), pad(d.getDate())].join("-") + " " +
      [d.getHours(), d.getMinutes(), d.getSeconds()].map(pad).join(":") + (ms ? "." + String(d.getMilliseconds()).padStart(3,"0") : "");
  }
  function samples(now) {
    const events = [];
    const date = new Date(now);
    const elapsed = now - new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    for (const day of [0,1,2,3,5,6,9,14,21,28]) {
      const limit = day ? 69000000 : elapsed;
      const base = now - elapsed - day * 86400000;
      let index = 0;
      function add(who, module, type, text, scene, extra = {}) {
        const time = base + Math.floor(limit * (0.993 - index * 0.032));
        const id = stamp(time).replace(/\D/g, "") + (317 + index++ * 13);
        const req = "REQ" + id;
        events.push({ time, req, actor: people[who], module, type, text, scene,
          chat: module === "智能问数" ? "CHAT" + id.slice(2) : "", ...extra });
        return req;
      }
      const period = day % 2 ? "上月" : "本月";
      const exportReq = add(1,"智能问数","导出","导出滨河街道市民诉求清单","ticket",{file:"滨河街道市民诉求清单.xlsx", plain:true, count:1286 + day});
      const ticketReq = add(1,"智能问数","查询","查看滨河街道"+period+"转办的市民诉求清单","ticket",{plain:true,count:1286+day});
      const exported = events.find(e => e.req === exportReq);
      exported.parent = ticketReq;
      exported.chat = events.at(-1).chat;
      add(0,"智能问数","查询","按城市对比"+period+"销售额和上年同期，列出客户交易明细","compare",{scope:"华东"});
      add(2,"角色管理","授权","调整华东销售组的报表与维度权限",null,{changes:[["导出 Excel","未授权","已授权"],["地区维度","上海市","华东大区"]]});
      add(3,"智能问数","追问","查看客户电话及市民诉求事项","ticket",{status:"权限拒绝",error:"当前角色未获授权访问政务热线主题"});
      add(4,"智能问数","查询","统计"+period+"各区域的销售额","retry");
      add(5,"我的报告","更新","更新客户分层与行业分布月报","customer",{ms:18620,count:12630+day});
      add(2,"技能管理","测试","应收账款分析 · 回款进度测试","finance",{status:"超时",ms:60000,error:"查询超过 60 秒，已停止等待数据库响应"});
      add(3,"智能问数","查询","清理客户标签中的过期记录","write",{status:"权限拒绝",error:"业务连接只允许只读查询，写入请求已拦截"});
      add(4,"智能问数","查询","查看"+period+"政务热线工单明细和诉求类别","ticket");
      add(1,"数据模型","预览","查看库存快照的库存数量","stock");
      add(0,"定时任务","执行","汇总昨日各区域销售金额","daily",{task:"RUN"+ticketReq.slice(3),taskName:"每日销售经营分析",trigger:"定时执行"});
      add(3,"智能问数","查询","查询各区域销售金额","sales",{scope:"华南"});
      add(0,"智能问数","查询","查询各区域销售金额","sales",{scope:"华东"});
      add(5,"反馈管理","验证","验证销售额字段修正结果","sales");
      add(2,"系统配置","修改","调整智能问数的查询超时设置",null,{changes:[["查询超时","45 秒","60 秒"]]});
      add(1,"我的看板","查看","查看库存周转分析看板","stock",{status:"已取消",ms:2860,error:"用户在查询完成前取消加载"});
      add(4,"智能问数","查询","统计各区域订单金额","broken",{status:"失败",error:"1054 · 字段 amount 不存在"});
      add(2,"数据源","预览","预览客户主表","customer",{count:50});
      add(1,"指标体系","测试","验证应回款服务费计算口径","finance");
      add(5,"我的仪表盘","查看","加载区域销售趋势","sales");
      add(1,"分析主题","预览","预览客户分析主题","customer",{count:20});
      add(3,"登录认证","登录","登录智能问数平台",null,{status:"失败",error:"账号或密码错误"});
      add(2,"用户管理","启用","启用高雯的账号",null,{changes:[["账号状态","已禁用","正常"]]});
      add(1,"定时任务","试运行","验证安全库存预警清单","stock",{trigger:"手动试运行",task:"RUN"+exportReq.slice(3),taskName:"库存余量日报"});
      add(0,"智能问数","查询","按城市查询客户交易明细","detail");
      add(2,"数据源","同步","同步销售业务库的表结构","meta",{trigger:"系统自动"});
      add(1,"我的报告","分享","分享行业客户分析月报","customer",{cached:true});
    }
    return events;
  }

  function field(table, key, usage = "结果输出") {
    const sensitive = /phone|mobile|tel_no/.test(key) ? "手机号码" : /caller_name|contact_name/.test(key) ? "个人姓名" : /id_card/.test(key) ? "证件号码" : "";
    return {table, name: tables[table] || table, key, label: labels[key] || key, usage, sensitive};
  }
  function plans(e) {
    const row = (stage, raw, fields, count, extra = {}) => ({stage, raw, actual:raw, fields, count, ...extra});
    const region = field("sales_order","region", e.scope ? "权限过滤" : "分组统计");
    const filter = e.scope ? " WHERE region = '" + e.scope + "'" : "";
    const sales = "SELECT region, SUM(sales_amount) AS sales FROM sales_order";
    const total = row("区域销售额",sales+" GROUP BY region",[region,field("sales_order","sales_amount","汇总统计")],e.scope ? 1 : 6,
      {actual:sales+filter+" GROUP BY region"});
    const bad = row("区域销售额","SELECT region, SUM(amount) FROM sales_order GROUP BY region",[region,field("sales_order","amount","汇总统计")],null,
      {status:"失败",error:"1054 · sales_order 中不存在字段 amount",ms:326});
    const join = " FROM sales_order o JOIN customer c ON o.customer_id = c.customer_id";
    const keys = [field("sales_order","customer_id","关联条件"),field("customer","customer_id","关联条件")];
    const period = e.text.includes("上月") ? 1 : 0;
    const month = offset => {
      const d = new Date(e.time);
      d.setDate(1);
      d.setMonth(d.getMonth() - period + offset);
      return "'" + stamp(d).slice(0,10) + "'";
    };
    function byCity(offset) {
      const sql = "SELECT c.city, SUM(o.sales_amount)" + join + " WHERE o.order_date >= " + month(offset) + " AND o.order_date < " + month(offset+1);
      return row(offset ? "上年同期销售额" : "本期销售额", sql+" GROUP BY c.city",
        [...keys,field("sales_order","order_date","查询条件"),region,field("customer","city","分组统计"),field("sales_order","sales_amount","汇总统计")], offset ? 39 : 42,
        {actual:sql+" AND o.region = '"+e.scope+"' GROUP BY c.city"});
    }
    const detail = "SELECT c.city, c.customer_name, o.sales_amount" + join;
    const line = row("客户交易明细",detail,[...keys,field("customer","city"),field("customer","customer_name"),field("sales_order","sales_amount")],3286);
    switch (e.scene) {
      case "daily":
        total.raw=total.actual=sales+" WHERE order_date = DATE_SUB(CURDATE(), INTERVAL 1 DAY) GROUP BY region";
        total.fields.push(field("sales_order","order_date","查询条件"));
        return [total];
      case "skill": return e.statements.map(s=>{
        const tables = [...s.sql.matchAll(/\b(?:from|join)\s+([`\w.]+)/ig)].map(m=>m[1].replaceAll("`",""));
        const refs = tables.flatMap(t=>{
          const columns = Object.keys(labels).filter(k=>new RegExp("\\b"+k+"\\b","i").test(s.sql));
          return (columns.length && tables.length===1 ? columns : ["—"]).map(k=>field(t,k,"查询引用"));
        });
        return row(s.name,s.sql,refs,s.count,{scope:{source:s.source,engine:s.engine,theme:s.theme}});
      });
      case "compare":
        line.fields.push(region);
        line.actual += " WHERE o.region = '"+e.scope+"'";
        return [byCity(0),byCity(-12),line];
      case "detail": return [line];
      case "retry": return [bad,{...total,stage:"AI 自动修正 · amount → sales_amount",retry:true}];
      case "broken": return [bad];
      case "write": return [row("清理标签","DELETE FROM customer_tag WHERE tag_code = ?",[field("customer_tag","tag_code","查询条件")],null)];
      case "ticket": {
        const keys = (e.fields?.length ? e.fields : Object.keys(ticketKeys)).map(k => ticketKeys[k]).filter(Boolean);
        return [row("市民诉求清单","SELECT "+keys.join(", ")+" FROM ticket WHERE ticket_id LIKE ?",keys.map(k => field("ticket",k)),48)];
      }
      case "rate": return [row("热线工单统计","SELECT request_category, COUNT(*) FROM ticket GROUP BY request_category",[field("ticket","request_category","分组统计")],4)];
      case "finance": return [row("回款统计","SELECT project_id, SUM(payable_fee) FROM platform_service_fee_detail GROUP BY project_id",
        [field("platform_service_fee_detail","project_id","分组统计"),field("platform_service_fee_detail","payable_fee","汇总统计")],38)];
      case "stock": return [row("库存余量","SELECT sku_id, stock_qty FROM inventory_snapshot WHERE snapshot_date = ?",
        [field("inventory_snapshot","sku_id"),field("inventory_snapshot","stock_qty"),field("inventory_snapshot","snapshot_date","查询条件")],182)];
      case "customer": return [row("客户行业分布","SELECT customer_id, industry FROM customer"+(e.type==="预览" ? " LIMIT "+e.count : ""),
        [field("customer","customer_id"),field("customer","industry")],358)];
      case "meta": return [row("获取表结构","SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = ?",
        ["table_name","column_name"].map(k=>field("information_schema.columns",k)),86)];
      case "preview": return [row("数据预览","SELECT * FROM "+e.table+" LIMIT "+e.count,e.fields.map(k=>field(e.table,k)),e.count)];
      default: return [total];
    }
  }

  function build(events) {
    const op = [], sql = [], data = [];
    for (const e of events) {
      const [name,account,dept,role,ip] = e.actor;
      const [source,engine,db,theme] = sources[({retry:"sales",broken:"sales",compare:"sales",daily:"sales",detail:"sales",write:"customer",rate:"ticket",meta:"sales"})[e.scene] || e.scene] || [e.source,e.engine,e.db,e.theme];
      const group = Object.keys(modules).find(k=>modules[k].includes(e.module));
      const auto = ["系统自动","定时执行"].includes(e.trigger);
      const base = {status:"成功",trigger:"用户操作",...e,name,account,dept,role,ip:auto?"10.20.1.12":ip,auto,source,engine,db,theme,
        end:group === "业务端" ? "业务端" : "管理端",group};
      const id = e.req.slice(3);
      op.push({...base,id:"LOG"+id,tab:"op"});
      if (!e.scene) continue;
      const list = plans(e);
      const cached = !!(e.file || e.cached);
      const denied = e.status === "权限拒绝";
      const durations = list.map((p,i)=>denied ? 0 : p.ms ?? e.ms ?? (265 + (e.time % 830) + i*137));
      let time = e.time - durations.reduce((a,b)=>a+b,0);
      list.forEach((plan,i)=>{
        const status = denied ? "已拦截" : plan.status || base.status;
        const count = status === "成功" && !e.unmeasured ? e.count ?? plan.count : null;
        const serial = id+"-"+(i+1);
        const sensitive = plan.fields.some(f=>f.sensitive);
        const mask = sensitive && count > 0 ? (e.plain ? "明文" : "脱敏") : "—";
        const shared = {...base,...plan.scope,stage:plan.stage,fields:plan.fields,sensitive,mask,count,
          tables:[...new Set(plan.fields.map(f=>f.table))],error:plan.error || e.error};
        if (!cached) {
          const verb=plan.raw.split(/\s/)[0].toUpperCase();
          const type=["SELECT","UPDATE","INSERT","DELETE"].includes(verb) ? verb : ["ALTER","CREATE","DROP","TRUNCATE"].includes(verb) ? "DDL" : verb==="WITH" ? "SELECT" : "其他";
          sql.push({...shared,tab:"sql",id:"SQL"+serial,time,ms:denied ? null : durations[i],status,
            type,raw:plan.raw,actual:denied ? "" : plan.actual,seq:i+1,total:list.length,retry:plan.retry});
          time += durations[i];
        }
        if (e.scene === "meta" || (plan.status === "失败" && list.length > 1)) return;
        const type = denied ? "越权访问尝试" : e.file ? "导出" : e.cached ? "共享" : e.type === "预览" ? "预览" : plan.stage === "客户交易明细" ? "明细查看" : "查询";
        data.push({...shared,tab:"data",id:"DAT"+serial,time:cached ? e.time : time,type,
          sqlId:cached ? (e.parent ? "SQL"+e.parent.slice(3)+"-"+(i+1) : "") : "SQL"+serial,cached});
      });
    }
    return {op,sql,data};
  }
  const defaults = samples(AuditTrail.start());
  return {modules,departments,stamp,build,load:()=>build([...AuditStore.read(),...defaults])};
})();
