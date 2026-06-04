import { jsPDF } from 'jspdf';
import { i18n } from '#imports';
import poppinsBoldBase64 from '@/core/export/fonts/poppins-bold';
import poppinsRegularBase64 from '@/core/export/fonts/poppins-regular';
import { blobToDataUrl, extractDomain, fetchFaviconBase64, formatDate } from '@/core/export/utils';
import type { Guide, Screenshot, Step } from '@/core/guides/types';
import { logger } from '@/lib/logger';

function registerPoppins(doc: jsPDF) {
  doc.addFileToVFS('Poppins-Regular.ttf', poppinsRegularBase64);
  doc.addFont('Poppins-Regular.ttf', 'Poppins', 'normal');
  doc.addFileToVFS('Poppins-Bold.ttf', poppinsBoldBase64);
  doc.addFont('Poppins-Bold.ttf', 'Poppins', 'bold');
}

export async function exportGuideAsPDF(
  guide: Guide,
  steps: Step[],
  screenshots: Map<string, Screenshot>,
): Promise<Blob> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  registerPoppins(doc);
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;

  const centerX = pageWidth / 2;
  const domain = extractDomain(steps);
  const dateStr = formatDate(guide.createdAt);
  const faviconDataUrl = domain ? await fetchFaviconBase64(domain) : null;

  const badgeText = i18n.t('export.stepsCount', [String(steps.length)]);
  doc.setFontSize(10);
  doc.setFont('Poppins', 'bold');
  const badgeTextWidth = doc.getTextWidth(badgeText);
  const badgePadH = 5;
  const badgeW = badgeTextWidth + badgePadH * 2;
  const badgeH = 7;

  doc.setFontSize(22);
  doc.setFont('Poppins', 'bold');
  const titleLines = doc.splitTextToSize(guide.title, contentWidth * 0.8);
  const titleBlockH = titleLines.length * 9;

  const gradLineW = contentWidth * 0.6;
  const totalBlockH = badgeH + 8 + 1.5 + 10 + titleBlockH + 16 + 12;
  let y = (pageHeight - totalBlockH) / 2;

  // Badge — light green background, primary green text
  doc.setFillColor(246, 249, 244);
  doc.roundedRect(centerX - badgeW / 2, y, badgeW, badgeH, 3.5, 3.5, 'F');
  doc.setFontSize(10);
  doc.setTextColor(0, 121, 67);
  doc.text(badgeText, centerX, y + 5, { align: 'center' });
  y += badgeH + 8;

  // Gradient line — dark green → lime green
  const gradX = centerX - gradLineW / 2;
  const gradStops = [
    [0, 121, 67],
    [21, 128, 80],
    [42, 138, 90],
    [75, 126, 95],
    [100, 155, 80],
    [130, 175, 40],
    [150, 193, 10],
    [168, 202, 1],
  ] as const;
  const segW = gradLineW / gradStops.length;
  for (let i = 0; i < gradStops.length; i++) {
    const [r, g, b] = gradStops[i];
    doc.setFillColor(r, g, b);
    doc.rect(gradX + segW * i, y, segW + 0.2, 1.5, 'F');
  }
  y += 10;

  // Title — dark charcoal
  doc.setFontSize(22);
  doc.setFont('Poppins', 'bold');
  doc.setTextColor(33, 37, 41);
  doc.text(titleLines, centerX, y, { align: 'center' });
  y += titleBlockH + 16;

  const metaColW = 40;
  const metaGap = 16;
  const numCols = domain ? 2 : 1;
  const metaTotalW = numCols * metaColW + (numCols - 1) * metaGap;
  let metaX = centerX - metaTotalW / 2;

  // Meta labels — muted green-grey
  doc.setFontSize(7);
  doc.setFont('Poppins', 'bold');
  doc.setTextColor(109, 118, 125);
  doc.text(i18n.t('export.created').toUpperCase(), metaX, y);
  doc.setFontSize(12);
  doc.setFont('Poppins', 'normal');
  doc.setTextColor(33, 37, 41);
  doc.text(dateStr, metaX, y + 6);

  if (domain) {
    metaX += metaColW + metaGap;
    doc.setFontSize(7);
    doc.setFont('Poppins', 'bold');
    doc.setTextColor(109, 118, 125);
    doc.text(i18n.t('export.source').toUpperCase(), metaX, y);
    const faviconSize = 4;
    let domainTextX = metaX;
    if (faviconDataUrl) {
      try {
        doc.addImage(faviconDataUrl, 'PNG', metaX, y + 2.5, faviconSize, faviconSize);
        domainTextX = metaX + faviconSize + 2;
      } catch {
        domainTextX = metaX;
      }
    }
    // Domain link — primary green
    doc.setFontSize(12);
    doc.setFont('Poppins', 'normal');
    doc.setTextColor(0, 121, 67);
    doc.textWithLink(domain, domainTextX, y + 6, { url: `https://${domain}` });
  }

  const stepIndent = 16;
  const maxImgHeight = 90;
  const stepSpacing = 6;

  doc.addPage();
  y = margin;

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];

    const descWidth = contentWidth - stepIndent;
    doc.setFontSize(11);
    doc.setFont('Poppins', 'normal');
    const descLines = doc.splitTextToSize(step.description, descWidth);
    const descHeight = descLines.length * 5;

    const screenshot = screenshots.get(step.id);
    let imgDataUrl: string | null = null;
    const imgWidth = contentWidth - stepIndent;
    let imgHeight = 0;

    if (screenshot) {
      try {
        imgDataUrl = await blobToDataUrl(screenshot.blob);
        imgHeight = Math.min((screenshot.height / screenshot.width) * imgWidth, maxImgHeight);
      } catch (err) {
        logger.warn('PDF: failed to load screenshot for step', step.index, err);
      }
    }

    const stepBlockHeight = 6 + descHeight + 6 + imgHeight + stepSpacing;

    if (y + stepBlockHeight > pageHeight - margin && y > margin) {
      doc.addPage();
      y = margin;
    }

    // Step separator — neutral border
    doc.setDrawColor(222, 226, 230);
    doc.setLineWidth(0.3);
    doc.line(margin, y, margin + contentWidth, y);
    y += 6;

    // Step number — green-mid
    const stepNum = String(step.index + 1).padStart(2, '0');
    doc.setFontSize(12);
    doc.setFont('Poppins', 'bold');
    doc.setTextColor(75, 126, 95);
    doc.text(stepNum, margin, y + 4);

    // Step description — dark charcoal
    doc.setFontSize(11);
    doc.setFont('Poppins', 'normal');
    doc.setTextColor(33, 37, 41);
    doc.text(descLines, margin + stepIndent, y + 4);
    y += descHeight + 6;

    if (imgDataUrl) {
      if (y + imgHeight > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }

      doc.addImage(imgDataUrl, 'JPEG', margin + stepIndent, y, imgWidth, imgHeight);

      if (screenshot.bounds && step.elementMeta) {
        const scaleX = imgWidth / screenshot.width;
        const scaleY = imgHeight / screenshot.height;
        const dpr = screenshot.pixelRatio || 1;
        const elRect = step.elementMeta.rect;
        const clickMmX = margin + stepIndent + (elRect.x + elRect.width / 2) * dpr * scaleX;
        const clickMmY = y + (elRect.y + elRect.height / 2) * dpr * scaleY;
        const r = Math.max(2, Math.min(elRect.width, elRect.height) * dpr * Math.min(scaleX, scaleY) * 0.25);

        doc.saveGraphicsState();
        // Outer glow — lime green
        // @ts-expect-error jsPDF GState constructor
        doc.setGState(new doc.GState({ opacity: 0.2 }));
        doc.setFillColor(168, 202, 1);
        doc.circle(clickMmX, clickMmY, r * 1.8, 'F');
        // Mid fill — forest green
        // @ts-expect-error jsPDF GState constructor
        doc.setGState(new doc.GState({ opacity: 0.4 }));
        doc.setFillColor(0, 121, 67);
        doc.circle(clickMmX, clickMmY, r, 'F');
        // Inner dot — solid forest green
        // @ts-expect-error jsPDF GState constructor
        doc.setGState(new doc.GState({ opacity: 0.85 }));
        doc.setFillColor(0, 121, 67);
        doc.circle(clickMmX, clickMmY, r * 0.35, 'F');
        // Stroke — lime green
        // @ts-expect-error jsPDF GState constructor
        doc.setGState(new doc.GState({ opacity: 0.7 }));
        doc.setDrawColor(168, 202, 1);
        doc.setLineWidth(0.3);
        doc.circle(clickMmX, clickMmY, r, 'S');
        doc.restoreGraphicsState();
      }

      y += imgHeight + stepSpacing;
    } else {
      y += stepSpacing;
    }
  }

  const totalPages = doc.getNumberOfPages();
  const stepPages = totalPages - 1;
  for (let p = 2; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFontSize(8);
    doc.setFont('Poppins', 'normal');
    doc.setTextColor(109, 118, 125);
    doc.text(`${p - 1} of ${stepPages}`, pageWidth - margin, pageHeight - margin, { align: 'right' });
  }

  return doc.output('blob');
}
