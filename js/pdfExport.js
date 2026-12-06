/**
 * Client-side, dependency-free PDF 1.4 generator & direct .pdf downloader.
 * Uses standard Type1 /Helvetica and /Helvetica-Bold with WinAnsiEncoding
 * so all generated reports open cleanly and support 100% text copy-paste.
 */

function toPdfLiteral(raw = '') {
  const mapped = String(raw)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2014/g, ' -- ')
    .replace(/\u2013/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/\u2192/g, '->')
    .replace(/\u21BA/g, '')
    .replace(/\u2713/g, '[OK]')
    .replace(/\u2715/g, '[MISSING]');

  let out = '';
  for (let i = 0; i < mapped.length; i += 1) {
    const code = mapped.charCodeAt(i);
    if (code === 10 || code === 13) {
      out += ' ';
    } else if (code >= 32 && code <= 255) {
      const ch = mapped[i];
      if (ch === '\\' || ch === '(' || ch === ')') {
        out += `\\${ch}`;
      } else {
        out += ch;
      }
    }
  }
  return out;
}

function wrapLines(text, maxChars = 84) {
  const clean = String(text || '').trim();
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Builds a multi-page, selectable PDF 1.4 Blob from structured report sections.
 * @param {object} report
 * @param {string} report.title
 * @param {string} [report.subtitle]
 * @param {string} [report.meta]
 * @param {Array<{heading: string, rows: string[]}>} report.sections
 * @param {string} [report.footer]
 * @returns {Blob}
 */
export function buildReportPdfBlob(report) {
  const PAGE_W = 612; // US Letter
  const PAGE_H = 792;
  const MARGIN_X = 48;
  const BOTTOM_Y = 52;

  const pages = [];
  let cmds = [];
  let y = PAGE_H - 122;

  const drawHeader = (isFirstPage) => {
    if (isFirstPage) {
      cmds.push('0.035 0.039 0.059 rg');
      cmds.push(`0 ${PAGE_H - 102} ${PAGE_W} 102 re f`);
      cmds.push('0.02 0.588 0.412 rg');
      cmds.push(`0 ${PAGE_H - 106} ${PAGE_W} 4 re f`);

      cmds.push('0.204 0.827 0.600 rg');
      cmds.push(`BT /F2 9 Tf ${MARGIN_X} ${PAGE_H - 30} Td (${toPdfLiteral(report.meta || 'JAMMIE DIAGNOSTIC REPORT')}) Tj ET`);

      cmds.push('0.976 0.980 0.984 rg');
      cmds.push(`BT /F2 20 Tf ${MARGIN_X} ${PAGE_H - 56} Td (${toPdfLiteral(report.title)}) Tj ET`);

      if (report.subtitle) {
        cmds.push('0.70 0.74 0.80 rg');
        cmds.push(`BT /F1 10.5 Tf ${MARGIN_X} ${PAGE_H - 78} Td (${toPdfLiteral(report.subtitle)}) Tj ET`);
      }
      y = PAGE_H - 134;
    } else {
      cmds.push('0.02 0.588 0.412 rg');
      cmds.push(`${MARGIN_X} ${PAGE_H - 42} ${PAGE_W - MARGIN_X * 2} 2 re f`);
      cmds.push('0.42 0.45 0.50 rg');
      cmds.push(`BT /F2 9 Tf ${MARGIN_X} ${PAGE_H - 34} Td (${toPdfLiteral(report.title)} (cont.)) Tj ET`);
      y = PAGE_H - 68;
    }
  };

  const pushPage = () => {
    const footerText = report.footer || 'Generated with Jammie · Free Public Brand & Website Diagnostic';
    cmds.push('0.85 0.87 0.90 RG 0.8 w');
    cmds.push(`${MARGIN_X} 36 m ${PAGE_W - MARGIN_X} 36 l S`);
    cmds.push('0.42 0.45 0.50 rg');
    cmds.push(`BT /F1 8.5 Tf ${MARGIN_X} 22 Td (${toPdfLiteral(footerText)}) Tj ET`);
    pages.push(cmds.join('\n'));
    cmds = [];
    drawHeader(false);
  };

  drawHeader(true);

  for (const section of report.sections || []) {
    if (y < BOTTOM_Y + 48) pushPage();

    cmds.push('0.02 0.48 0.34 rg');
    cmds.push(`BT /F2 11.5 Tf ${MARGIN_X} ${y} Td (${toPdfLiteral(section.heading)}) Tj ET`);
    y -= 6;
    cmds.push('0.86 0.89 0.92 RG 0.8 w');
    cmds.push(`${MARGIN_X} ${y} m ${PAGE_W - MARGIN_X} ${y} l S`);
    y -= 16;

    for (const row of section.rows || []) {
      const wrapped = wrapLines(row, 86);
      for (const line of wrapped) {
        if (y < BOTTOM_Y) pushPage();
        cmds.push('0.07 0.09 0.14 rg');
        cmds.push(`BT /F1 10.5 Tf ${MARGIN_X} ${y} Td (${toPdfLiteral(line)}) Tj ET`);
        y -= 15;
      }
      y -= 3;
    }
    y -= 10;
  }

  // Finalize last page footer
  const footerText = report.footer || 'Generated with Jammie · Free Public Brand & Website Diagnostic';
  cmds.push('0.85 0.87 0.90 RG 0.8 w');
  cmds.push(`${MARGIN_X} 36 m ${PAGE_W - MARGIN_X} 36 l S`);
  cmds.push('0.42 0.45 0.50 rg');
  cmds.push(`BT /F1 8.5 Tf ${MARGIN_X} 22 Td (${toPdfLiteral(footerText)}) Tj ET`);
  pages.push(cmds.join('\n'));

  // Assemble PDF objects:
  // 1: Catalog, 2: Pages, 3: Helvetica (/F1), 4: Helvetica-Bold (/F2),
  // then pairs of (Page obj, Content stream obj) for each page.
  const objects = [];
  const pageObjNums = [];
  let nextId = 5;
  for (let i = 0; i < pages.length; i += 1) {
    const pageId = nextId++;
    const streamId = nextId++;
    pageObjNums.push({ pageId, streamId, stream: pages[i] });
  }

  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = `<< /Type /Pages /Kids [${pageObjNums.map((p) => `${p.pageId} 0 R`).join(' ')}] /Count ${pageObjNums.length} >>`;
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';

  for (const p of pageObjNums) {
    objects[p.pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${p.streamId} 0 R >>`;
    objects[p.streamId] = `<< /Length ${p.stream.length} >>\nstream\n${p.stream}\nendstream`;
  }

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let id = 1; id < objects.length; id += 1) {
    offsets[id] = pdf.length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id += 1) {
    pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  // Encode byte-for-byte as Latin-1 so offsets match 1:1
  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i += 1) {
    bytes[i] = pdf.charCodeAt(i) & 0xff;
  }
  return new Blob([bytes], { type: 'application/pdf' });
}

export function triggerBlobDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Forces browser download of an existing hosted .pdf file instead of opening it inline.
 */
export async function downloadHostedPdf(url, fileName) {
  try {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    triggerBlobDownload(blob, fileName);
    return true;
  } catch {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return false;
  }
}
