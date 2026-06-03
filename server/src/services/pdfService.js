import fs from "node:fs/promises";
import path from "node:path";
import dayjs from "dayjs";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { config } from "../config/env.js";

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getLayout(pageWidth, pageHeight, settings = {}) {
  const headerHeight = clamp(Number(settings.headerHeight ?? config.pdfLayout.headerHeight), 0, pageHeight * 0.6);
  const footerHeight = clamp(Number(settings.footerHeight ?? config.pdfLayout.footerHeight), 0, pageHeight * 0.6);
  const leftMargin = clamp(Number(settings.leftMargin ?? config.pdfLayout.leftMargin), 0, pageWidth * 0.45);
  const rightMargin = clamp(Number(settings.rightMargin ?? config.pdfLayout.rightMargin), 0, pageWidth * 0.45);
  const horizontalOffset = Number(settings.horizontalOffset ?? config.pdfLayout.horizontalOffset);
  const verticalOffset = Number(settings.verticalOffset ?? config.pdfLayout.verticalOffset);
  const scalePercent = clamp(Number(settings.contentScalePercent ?? config.pdfLayout.contentScalePercent), 10, 200) / 100;

  return {
    headerHeight,
    footerHeight,
    leftMargin,
    rightMargin,
    horizontalOffset,
    verticalOffset,
    scalePercent,
    safeWidth: Math.max(1, pageWidth - leftMargin - rightMargin),
    safeHeight: Math.max(1, pageHeight - headerHeight - footerHeight)
  };
}

/**
 * Merge a report PDF with a letterhead template.
 *
 * Strategy:
 *   For each source page we create a fresh output page and draw in three layers:
 *
 *   LAYER 1 — Letterhead (background)
 *     The letterhead image/PDF is drawn first, full-page, as the background.
 *     Its visible header/footer branding sits at the top and bottom of the page.
 *
 *   LAYER 2 — Report content (foreground)
 *     The source report page is embedded as a Form XObject and drawn at full size
 *     on top of the letterhead. Because the source page's white background covers
 *     the letterhead's centre, only the letterhead's header/footer bands (which
 *     lie outside the source content's own header/footer regions) remain visible.
 *
 *     NOTE: pdf.js (used by react-pdf in the browser preview) has limited
 *     Form XObject support — text will show but complex layout/images may look
 *     plain in the in-app preview. The *downloaded* PDF will be pixel-perfect in
 *     any native viewer (Acrobat, Chrome PDF viewer, etc.).
 *
 *   LAYER 3 — Page number
 *     Stamped on top of everything in the footer zone.
 */
export async function mergeReportWithLetterhead({
  reportPath,
  letterheadPath,
  letterheadMimeType,
  layoutSettings,
  originalName
}) {
  // ── Read both files in parallel ──────────────────────────────────────────
  const [reportBytes, lhBytes] = await Promise.all([
    fs.readFile(reportPath),
    fs.readFile(letterheadPath)
  ]);

  const [reportDoc, finalDoc] = await Promise.all([
    PDFDocument.load(reportBytes),
    PDFDocument.create()
  ]);

  const layout = getLayout(A4_WIDTH, A4_HEIGHT, layoutSettings);
  const sourcePageCount = reportDoc.getPageCount();
  const pageNumberFont = await finalDoc.embedFont(StandardFonts.Helvetica);

  // ── Pre-embed letterhead ONCE before the loop ────────────────────────────
  // Calling embedPage/embedPng inside the loop re-processes the same data
  // on every iteration — this is the main source of slowness.
  let lhImage = null;
  let embeddedLhPage = null;

  if (letterheadMimeType === "application/pdf") {
    const lhPdfDoc = await PDFDocument.load(lhBytes);
    embeddedLhPage = await finalDoc.embedPage(lhPdfDoc.getPage(0)); // embed ONCE
  } else {
    lhImage = letterheadMimeType.includes("png")
      ? await finalDoc.embedPng(lhBytes)
      : await finalDoc.embedJpg(lhBytes);
  }

  // ── Embed all source pages in a single batch call ────────────────────────
  // embedPdf returns all requested pages at once, much faster than one-by-one
  const sourcePageIndices = Array.from({ length: sourcePageCount }, (_, i) => i);
  const embeddedSources = await finalDoc.embedPdf(reportBytes, sourcePageIndices);

  // ── Build output pages ───────────────────────────────────────────────────
  for (let i = 0; i < sourcePageCount; i++) {
    const sourcePage = reportDoc.getPage(i);
    const { width: srcW, height: srcH } = sourcePage.getSize();

    const outputPage = finalDoc.addPage([srcW, srcH]);

    // LAYER 1 — Letterhead background
    if (embeddedLhPage) {
      outputPage.drawPage(embeddedLhPage, { x: 0, y: 15, width: srcW, height: srcH });
    } else if (lhImage) {
      outputPage.drawImage(lhImage, { x: 0, y: 15, width: srcW, height: srcH });
    }

    // LAYER 2 — Report content (reuses pre-embedded XObject)
    outputPage.drawPage(embeddedSources[i], { x: 0, y: 0, width: srcW, height: srcH });

    // LAYER 3 — Page number
    const label = `Page ${i + 1} of ${sourcePageCount}`;
    const fontSize = 9;
    const textWidth = pageNumberFont.widthOfTextAtSize(label, fontSize);
    const pageY = Math.max(8, Math.min(layout.footerHeight - 14, 24));
    outputPage.drawText(label, {
      x: (srcW - textWidth) / 2,
      y: pageY,
      size: fontSize,
      font: pageNumberFont,
      color: rgb(0.2, 0.2, 0.2)
    });
  }

  // useObjectStreams: false → skips cross-reference stream compression,
  // significantly faster serialisation for preview purposes
  const pdfBytes = await finalDoc.save({ useObjectStreams: false });

  const safeName = path.parse(originalName).name.replace(/[^a-zA-Z0-9-_]/g, "-");
  const outName = `final-report-${safeName}-${dayjs().format("YYYY-MM-DD")}.pdf`;
  const outPath = path.join(config.paths.finalDir, outName);
  await fs.writeFile(outPath, pdfBytes);

  return { outName, outPath, pageCount: sourcePageCount };
}
