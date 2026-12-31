// 生成文件按卡片构造报告快照。敏感清单跨页保存查询条件，读取时重新校验。
window.QueryFiles = (() => {
  const esc = ReportReference.escapeHTML;
  const sheet = (name, [columns, ...rows]) => ({
    name, columns, rows, columnWidths: columns.map((label, i) =>
      Math.min(680, Math.max(160, ...[label, ...rows.map(row => row[i])].map(value => String(value ?? "").length * 14 + 38))))
  });

  function salesSheets() {
    const detail = ReportExcelData.getSample("r10").sheets[0];
    const group = (name, col) => {
      const totals = new Map();
      detail.rows.forEach(row => {
        const key = row[col];
        const item = totals.get(key) || [key, 0, 0];
        item[1]++;
        item[2] += Number(row[6].replace(/[^\d.]/g, ""));
        totals.set(key, item);
      });
      return sheet(name, [[detail.columns[col], "订单量", "销售额（元）"], ...totals.values()]);
    };
    return [sheet("销售明细", [detail.columns, ...detail.rows]), group("区域汇总", 2), group("渠道结构", 3),
      group("产品贡献", 4), sheet("异常数据", [detail.columns, ...detail.rows.filter(row => row[7] !== "正常")])];
  }

  function monthly(file) {
    const p = buildSkillReportProfile({ key: "monthly", prompt: file.name });
    const kpi = p.kpis.map(([name, value, unit, target, trend]) => [name, value + unit, target, trend]);
    const table = '<table class="data-table">' + [["指标", "本月结果", "目标对比", "变动"], ...kpi].map((row, i) => {
      const tag = i ? "td" : "th";
      return "<tr>" + row.map(v => "<" + tag + ">" + esc(v) + "</" + tag + ">").join("") + "</tr>";
    }).join("") + "</table>";
    const chart = '<div class="pdf-static-chart"><h3>销售额趋势（万元）</h3>' + [2180, 2360, 2510, 2890, 3120].map((v, i) =>
      '<div class="pdf-bar-row"><span>' + (i+1) + ' 月</span><div class="pdf-bar-track"><i style="width:' + (v / 32) + '%"></i></div><strong>' + v + '</strong></div>').join("") + '</div>';
    return [
      ["经营摘要与核心指标", [p.tasks.summary, p.tasks.overview], table + chart],
      ["销售结构分析", p.contributions.map(([label, rows]) => label + "　" + rows.map(r => r.join(" ")).join("、"))],
      ["风险提示与下月计划", [...p.tasks.risks, "下月计划", ...p.tasks.plans]]
    ];
  }

  function documentContent(file) {
    const parts = file.previewText ? file.previewText.split(/\n{2,}/).slice(1).map((part, i) => {
      const [heading, ...lines] = part.split("\n");
      return i ? [heading, lines] : ["报告摘要", [part]];
    }) : monthly(file);
    const sections = parts.map(([name], i) => ({ id: "section-" + i, name }));
    const pages = parts.map(([label, lines, block = ""]) => ({
      label, html: lines.map(line => "<p>" + esc(line) + "</p>").join("") + block
    }));
    if (file.type === "pdf") return { pdfData: { fileName: file.name, pages } };
    return { sections, body: pages.map((page, i) => '<h2 id="' + sections[i].id + '">' + esc(page.label) + '</h2>' + page.html).join("") };
  }

  function describe(file, hotline) {
    const result = hotline && HotlineQuery.describe(hotline);
    if (hotline && !result.file) return null;
    if (hotline) file = result.file;
    const { type: format, name, meta } = file;
    let content;
    if (format === "excel") {
      const sheets = result ? [sheet(result.sheetName, result.matrix)] : file.previewRows
        ? [sheet("分析结果", file.previewRows)] : salesSheets();
      content = { workbook: { fileName: name, title: name.replace(/\.xlsx$/, ""), sheets },
        viewerNote: result ? (result.notice || result.period) : sheets.length + " 张工作表" };
    } else if (format === "ppt") {
      content = { pptData: AssetVersions.current("report:r11", { initial: true }).snapshot.pptData, useSlideVisuals: true };
    } else content = documentContent(file);
    const snapshot = { ...content, metaTop: "来源：智能问数 · " + meta, type: file.title, generatedAt: new Date().toLocaleDateString("zh-CN") };
    return { name, format, type: "file", meta, generated: true, plainExport:result?.mode==="明文", snapshot };
  }

  function save(source, name, category) {
    const output = describe(source.file, source.hotline);
    if (!output || output.name !== source.file.name) throw Error("文件访问权限已变化，请重新核对文件");
    const { format, snapshot } = output;
    if (snapshot.workbook) Object.assign(snapshot.workbook, { title: name, fileName: name + ".xlsx" });
    if (snapshot.pdfData) snapshot.pdfData.fileName = name + ".pdf";
    if (source.hotline) {
      snapshot.hotline = { ...source.hotline };
      const { fields, plain, exempt } = RolePermissionStore.hotlineAccess();
      snapshot.access = { fields, plain: !!(plain && exempt && !source.hotline.masked) };
      delete snapshot.workbook;
    }
    AssetVersions.createReport(name, category, format, snapshot);
  }

  function packageFile(root, kind, parts) {
    const zip = new JSZip();
    const ns = "http://schemas.openxmlformats.org/";
    const rel = ns + "officeDocument/2006/relationships";
    const type = "application/vnd.openxmlformats-officedocument." + kind;
    const relationships = items => '<Relationships xmlns="' + ns + 'package/2006/relationships">' +
      items.map(([name, target], i) => '<Relationship Id="rId' + (i+1) + '" Type="' + rel + '/' + name + '" Target="' + target + '"/>').join("") + '</Relationships>';
    zip.file("_rels/.rels", relationships([["officeDocument", root]]));
    zip.file("[Content_Types].xml", '<Types xmlns="' + ns + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
      parts.map(([path, mime]) => '<Override PartName="/' + path + '" ContentType="application/vnd.openxmlformats-officedocument.' + mime + '+xml"/>').join("") + '</Types>');
    parts.forEach(([path, , content]) => zip.file(path, content));
    if (kind === "spreadsheetml.sheet") zip.file("xl/_rels/workbook.xml.rels", relationships(parts.slice(1).map(([path]) => ["worksheet", path.slice(3)])));
    return zip.generateAsync({ type: "blob", mimeType: type });
  }

  function excelFile({ sheets }) {
    const ns = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
    const body = sheets.map((s, i) => '<sheet name="' + esc(s.name) + '" sheetId="' + (i+1) + '" r:id="rId' + (i+1) + '"/>').join("");
    const parts = [["xl/workbook.xml", "spreadsheetml.sheet.main", '<workbook xmlns="' + ns + '" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + body + '</sheets></workbook>']];
    sheets.forEach((s, i) => {
      const rows = [s.columns, ...s.rows].map(row => "<row>" + row.map(v => typeof v === "number" ? '<c><v>' + v + '</v></c>' :
        '<c t="inlineStr"><is><t>' + esc(String(v ?? "")) + '</t></is></c>').join("") + "</row>").join("");
      parts.push(["xl/worksheets/sheet" + (i+1) + ".xml", "spreadsheetml.worksheet",
        '<worksheet xmlns="' + ns + '"><cols><col min="1" max="' + s.columns.length + '" width="26" customWidth="1"/></cols><sheetData>' + rows + '</sheetData></worksheet>']);
    });
    return packageFile("xl/workbook.xml", "spreadsheetml.sheet", parts);
  }

  function paragraphs(html) {
    const template = document.createElement("template");
    template.innerHTML = html;
    return Array.from(template.content.querySelectorAll("h2,h3,p,tr,.pdf-bar-row"), node => ({
      heading: node.matches("h2,h3"), text: node.children.length ? Array.from(node.children, child => child.textContent).join("  ") : node.textContent
    }));
  }

  function wordFile(title, body) {
    const content = [{ text: title, heading: true }, ...paragraphs(body)].map(({text, heading}) =>
      '<w:p><w:pPr><w:spacing w:after="180"/></w:pPr><w:r><w:rPr>' + (heading ? '<w:b/><w:sz w:val="30"/>' : '<w:sz w:val="24"/>') +
      '</w:rPr><w:t>' + esc(text) + '</w:t></w:r></w:p>').join("");
    return packageFile("word/document.xml", "wordprocessingml.document", [["word/document.xml", "wordprocessingml.document.main",
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + content + '</w:body></w:document>']]);
  }

  // 本地生成中文 PDF，每页沿用预览中的标题、统计表和段落。
  function pdfFile(title, pages) {
    const objects = ["<< /Type /Catalog /Pages 2 0 R >>", "",
      "<< /Type /Font /Subtype /Type0 /BaseFont /STSong-Light /Encoding /UniGB-UCS2-H /DescendantFonts [4 0 R] >>",
      "<< /Type /Font /Subtype /CIDFontType0 /BaseFont /STSong-Light /CIDSystemInfo << /Registry (Adobe) /Ordering (GB1) /Supplement 4 >> >>"];
    const refs = [];
    pages.forEach(page => {
      let y = 780;
      let stream = "";
      for (const { text, heading } of [{ text: title, heading: true }, { text: page.label, heading: true }, ...paragraphs(page.html)]) {
        for (const line of text.match(/.{1,38}/gu) || []) {
          const hex = line.split("").map(c => c.charCodeAt(0).toString(16).padStart(4, "0")).join("");
          stream += "BT /F1 " + (heading ? 17 : 12) + " Tf 54 " + y + " Td <" + hex + "> Tj ET\n";
          y -= heading ? 36 : 24;
        }
      }
      refs.push((objects.length + 1) + " 0 R");
      objects.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents " + (objects.length+2) + " 0 R >>",
        "<< /Length " + stream.length + " >>\nstream\n" + stream + "endstream");
    });
    objects[1] = "<< /Type /Pages /Count " + pages.length + " /Kids [" + refs.join(" ") + "] >>";
    let body = "%PDF-1.4\n";
    let table = "xref\n0 " + (objects.length+1) + "\n0000000000 65535 f \n";
    objects.forEach((obj, i) => {
      table += String(body.length).padStart(10, "0") + " 00000 n \n";
      body += (i+1) + " 0 obj\n" + obj + "\nendobj\n";
    });
    return new Blob([body, table, "trailer\n<< /Root 1 0 R /Size " + (objects.length+1) + " >>\nstartxref\n" + body.length + "\n%%EOF"], { type: "application/pdf" });
  }

  async function pptFile(title, pages) {
    const response = await fetch("../../assets/docs/query-attachments/sales-review-q2.pptx");
    const zip = await JSZip.loadAsync(await response.arrayBuffer());
    const read = path => zip.file(path).async("string");
    const amend = async (path, end, extra) => zip.file(path, (await read(path)).replace(end, extra + end));
    const rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
    await amend("ppt/presentation.xml", "</p:sldIdLst>", '<p:sldId id="259" r:id="rId10"/>');
    await amend("ppt/_rels/presentation.xml.rels", "</Relationships>", '<Relationship Id="rId10" Type="' + rel + '/slide" Target="slides/slide4.xml"/>');
    await amend("[Content_Types].xml", "</Types>", '<Override PartName="/ppt/slides/slide4.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>');
    const base = await read("ppt/slides/slide1.xml");
    const links = (await read("ppt/slides/_rels/slide1.xml.rels")).replace(/<Relationship Id="rId2"[^>]+\/>/, "");
    zip.remove("ppt/media");
    const facts = ["6 月销售额 3,248 万元，环比增长 4.1%", "订单量 17,260 单，客单价 1,882 元，目标完成率 86%", "线上渠道占比 40.6%，华东销售额 1,248 万元", "北区促销、库存改善、客户挽回"];
    pages.forEach((page, i) => {
      const text = [page.cover ? title : page.label, facts[i], page.summary, page.detail].map((line, n) =>
        '<a:p><a:pPr><a:spcAft><a:spcPts val="2400"/></a:spcAft></a:pPr><a:r><a:rPr lang="zh-CN" sz="' + (n ? 2200 : 3600) + '"><a:solidFill><a:srgbClr val="' + (n ? "274161" : "1056AA") + '"/></a:solidFill></a:rPr><a:t>' + esc(line) + '</a:t></a:r></a:p>').join("");
      const shape = '<p:sp><p:nvSpPr><p:cNvPr id="2" name="汇报内容"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="700000" y="850000"/><a:ext cx="10700000" cy="5200000"/></a:xfrm></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/>' + text + '</p:txBody></p:sp>';
      zip.file("ppt/slides/slide" + (i+1) + ".xml", base.replace(/<p:pic>[\s\S]*?<\/p:pic>/, shape));
      zip.file("ppt/slides/_rels/slide" + (i+1) + ".xml.rels", links);
    });
    return zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation" });
  }

  async function download(file, turn) {
    try {
      const { name, snapshot } = describe(file);
      const title = name.replace(/\.[^.]+$/, "");
      const blob = await (snapshot.workbook ? excelFile(snapshot.workbook) : snapshot.pdfData ? pdfFile(title, snapshot.pdfData.pages)
        : snapshot.pptData ? pptFile(title, snapshot.pptData.pages) : wordFile(title, snapshot.body));
      const anchor = document.createElement("a");
      anchor.href = URL.createObjectURL(blob);
      anchor.download = name;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(anchor.href), 30000);
      window.AuditStore?.output(turn, name);
      showToast("“" + name + "”下载已开始");
    } catch (_) { showToast("文件下载失败，请重试"); }
  }

  return { describe, save, download };
})();
