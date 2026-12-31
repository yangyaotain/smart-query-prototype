// 只读页接收当轮生成结果或附件，统一转换为报告阅读区的数据。
window.QueryDocument = (() => {
  const root = document.getElementById("reportViewer");
  const viewer = createReportViewer(root, { standalone: true });
  const esc = ReportReference.escapeHTML;
  const nodes = (xml, name) => Array.from(xml.getElementsByTagNameNS("*", name));
  const text = (el, name) => nodes(el, name).map(node => node.textContent).join("");
  const byId = (doc, id) => nodes(doc, "Relationship").find(item => item.getAttribute("Id") === id && item.getAttribute("TargetMode") !== "External")?.getAttribute("Target");
  const part = (target, path) => new URL(target, "https://document.local/" + path).pathname.slice(1);

  async function openPackage(file, load) {
    if (file.size > 20 * 1024 * 1024) throw Error("文件过大");
    await load("../../assets/vendor/docx-preview/jszip.min.js");
    const zip = await JSZip.loadAsync(file.file);
    async function xml(path) {
      const source = await zip.file(path).async("string");
      const doc = new DOMParser().parseFromString(source, "application/xml");
      if (doc.querySelector("parsererror")) throw Error("文件内容无法读取");
      return doc;
    }
    return { zip, xml };
  }

  async function readWorkbook(file, load) {
    const { zip, xml } = await openPackage(file, load);
    const book = await xml("xl/workbook.xml");
    const rels = await xml("xl/_rels/workbook.xml.rels");
    const strings = zip.file("xl/sharedStrings.xml") ? nodes(await xml("xl/sharedStrings.xml"), "si").map(s => text(s, "t")) : [];
    const sheets = [];
    for (const sheet of nodes(book, "sheet")) {
      if (["hidden", "veryHidden"].includes(sheet.getAttribute("state"))) continue;
      const target = byId(rels, sheet.getAttribute("r:id"));
      if (!target) continue;
      const doc = await xml(part(target, "xl/workbook.xml"));
      const rows = [];
      let width = 1;
      for (const row of nodes(doc, "row")) {
        const values = [];
        for (const cell of nodes(row, "c")) {
          const letters = (cell.getAttribute("r") || "").replace(/\d/g, "");
          const col = letters ? [...letters].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1 : values.length;
          if (col < 0 || col >= 16384) continue;
          const value = text(cell, "v");
          const type = cell.getAttribute("t");
          values[col] = type === "s" ? strings[Number(value)] || "" : type === "inlineStr" ? text(cell, "t") : value;
        }
        const rowIndex = Number(row.getAttribute("r")) - 1;
        width = Math.max(width, values.length);
        if (Math.max(rows.length + 1, rowIndex + 1) * width > 250000) throw Error("表格过大");
        rows[rowIndex >= 0 ? rowIndex : rows.length] = values;
      }
      const [columns, ...body] = Array.from({ length: Math.max(rows.length, 1) }, (_, i) =>
        Array.from({ length: width }, (_, j) => rows[i]?.[j] ?? ""));
      sheets.push({ name: sheet.getAttribute("name"), columns, rows: body });
    }
    if (!sheets.length) throw Error("没有可查看的工作表");
    return sheets;
  }

  async function readSlides(file, load) {
    const { zip, xml } = await openPackage(file, load);
    const pres = await xml("ppt/presentation.xml");
    const rels = await xml("ppt/_rels/presentation.xml.rels");
    const pages = [];
    for (const entry of nodes(pres, "sldId")) {
      const target = byId(rels, entry.getAttribute("r:id"));
      if (!target) continue;
      const path = part(target, "ppt/presentation.xml");
      const slide = await xml(path);
      const lines = nodes(slide, "p").map(p => text(p, "t")).filter(Boolean);
      const images = [];
      const linksPath = path.replace(/([^/]+)$/, "_rels/$1.rels");
      if (zip.file(linksPath)) {
        const links = await xml(linksPath);
        for (const picture of nodes(slide, "blip")) {
          const imagePath = byId(links, picture.getAttribute("r:embed"));
          if (!imagePath || !/\.(png|jpeg|jpg|gif|webp)$/i.test(imagePath)) continue;
          const blob = await zip.file(part(imagePath, path)).async("blob");
          images.push('<img class="slide-image" src="' + URL.createObjectURL(blob) + '" alt="">');
        }
      }
      const label = lines.shift() || "第 " + (pages.length + 1) + " 页";
      pages.push({ label, html: '<div class="file-lines">' + lines.map(esc).join("\n") + '</div>' + images.join("") });
    }
    if (!pages.length) throw Error("没有可查看的幻灯片");
    return pages;
  }

  async function readWord(file, load) {
    const documentNode = document.createElement("div");
    const sections = [];
    if (file.pages) {
      file.pages.forEach((src, i) => {
        const img = new Image();
        img.src = src;
        img.alt = "第 " + (i + 1) + " 页";
        img.className = "source-page";
        img.loading = "lazy";
        documentNode.append(img);
      });
    } else {
      if (file.size > 20 * 1024 * 1024) throw Error("文件过大");
      await load("../../assets/vendor/docx-preview/jszip.min.js");
      await load("../../assets/vendor/docx-preview/docx-preview.min.js");
      await docx.renderAsync(file.file, documentNode, undefined, { breakPages: true, ignoreWidth: true, renderAltChunks: false, useBase64URL: true });
      documentNode.querySelectorAll("a").forEach(a => a.removeAttribute("href"));
    }
    let targets = documentNode.querySelectorAll('h1,h2,h3,[class*="heading1"],[class*="heading2"]');
    if (!targets.length) targets = documentNode.querySelectorAll("section.docx, img.source-page");
    targets.forEach((node, i) => {
      node.id = "doc-section-" + i;
      sections.push({ id: node.id, name: node.matches("section, img") ? "第 " + (i + 1) + " 页" : node.textContent });
    });
    return { documentNode, sections };
  }

  async function readPdf(file) {
    const pdf = await import("../vendor/pdfjs/build/pdf.min.mjs");
    pdf.GlobalWorkerOptions.workerSrc = new URL("../../assets/vendor/pdfjs/build/pdf.worker.min.mjs", location.href).href;
    const doc = await pdf.getDocument({ url: file.url, isEvalSupported: false, useSystemFonts: true }).promise;
    const pages = Array.from({ length: doc.numPages }, (_, i) => ({
      label: "第 " + (i + 1) + " 页", source: true,
      html: '<canvas style="aspect-ratio: 210/297" data-source-page="' + (i + 1) + '"></canvas>'
    }));
    const paint = new IntersectionObserver(entries => {
      entries.filter(item => item.isIntersecting).forEach(async ({ target }) => {
        paint.unobserve(target);
        const page = await doc.getPage(Number(target.dataset.sourcePage));
        const viewport = page.getViewport({ scale: 1.7 });
        target.width = viewport.width;
        target.height = viewport.height;
        target.style.aspectRatio = viewport.width + "/" + viewport.height;
        await page.render({ canvasContext: target.getContext("2d"), viewport }).promise;
      });
    }, { rootMargin: "900px" });
    return { pdfData: { fileName: file.name, pages }, mount: () => root.querySelectorAll("canvas[data-source-page]").forEach(node => paint.observe(node)) };
  }

  async function show(file, load) {
    const ext = file.name.split(".").pop().toLowerCase();
    const format = file.format || ({ xlsx: "excel", docx: "word", pptx: "ppt", pdf: "pdf" })[ext];
    let data = file.snapshot;
    if (!data && format === "excel") {
      const sheets = file.rows ? [{ name: file.note.split(" · ")[0], columns: file.rows[0], rows: file.rows.slice(1) }] : await readWorkbook(file, load);
      data = { workbook: { fileName: file.name, sheets } };
    } else if (!data && (format === "ppt" || (format === "pdf" && file.pages))) {
      const images = format === "ppt" ? file.slides : file.pages;
      const pages = images ? images.map((src, i) => ({ label: "第 " + (i + 1) + " 页", source: true, html: '<img src="' + esc(src) + '" alt="">' })) : await readSlides(file, load);
      data = format === "ppt" ? { pptData: { pages } } : { pdfData: { fileName: file.name, pages } };
    } else if (!data && format === "word") data = await readWord(file, load);
    else if (!data && format === "pdf") data = await readPdf(file);
    if (format === "excel" && (!location.hostname || ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname))) {
      const path = "../../assets/vendor/spreadjs/19.2.0/js/";
      await load(path + "gc.spread.sheets.all.min.js").then(() => load(path + "gc.spread.sheets.resources.zh.min.js")).catch(() => {});
    }
    const meta = document.getElementById("attachmentPreviewMeta");
    const note = data.viewerNote?.replace(/。$/, "");
    meta.textContent = [file.meta, "只读预览", note].filter(Boolean).join(" · ");
    root.classList.remove("hidden");
    document.getElementById("attachmentPreviewContent").classList.add("hidden");
    viewer.render(format, { title: file.name.replace(/\.[^.]+$/, ""), ...data });
    data.mount?.();
  }

  return { show };
})();
