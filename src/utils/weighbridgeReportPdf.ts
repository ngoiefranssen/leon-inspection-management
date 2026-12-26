import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import type { PhotoGrid } from '@/types/weighbridgeDocumentation.types';
import { labelForTruckType, type Truck } from '@/types';
import { formatFooterDate } from '@/utils/documentFooter';

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 40;
const FOOTER_BAND = 48;
const INDIGO = rgb(0.102, 0.137, 0.494);
const TEXT = rgb(0.11, 0.11, 0.12);
const MUTED = rgb(0.35, 0.33, 0.38);

type Cursor = { page: PDFPage; y: number };

export type ReportTruck = {
  truck: Truck;
  grids: PhotoGrid[];
};

function latin1(value: string) {
  return value.normalize('NFC').replace(/[^\u0000-\u00FF]/g, ' ');
}

function stamp(value?: string) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return format(date, 'dd MMM yyyy HH:mm', { locale: fr });
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number) {
  const words = latin1(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  words.forEach((word) => {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) <= maxWidth) current = next;
    else {
      if (current) lines.push(current);
      current = word;
    }
  });
  if (current) lines.push(current);
  return lines.length ? lines : ['-'];
}

async function imageBytes(uri: string) {
  if (uri.startsWith('data:')) {
    const base64 = uri.slice(uri.indexOf(',') + 1);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return bytes;
  }
  const response = await fetch(uri);
  return new Uint8Array(await response.arrayBuffer());
}

async function embedPhoto(pdf: PDFDocument, uri: string) {
  const bytes = await imageBytes(uri);
  const png = bytes[0] === 0x89 && bytes[1] === 0x50;
  const jpg = bytes[0] === 0xff && bytes[1] === 0xd8;
  if (png) return pdf.embedPng(bytes);
  if (jpg) return pdf.embedJpg(bytes);
  try {
    return await pdf.embedPng(bytes);
  } catch {
    return pdf.embedJpg(bytes);
  }
}

function drawPageFooter(page: PDFPage, font: PDFFont, stampedAt: string) {
  const { width } = page.getSize();
  page.drawRectangle({ x: 0, y: 0, width, height: 34, color: rgb(0.1, 0.1, 0.1) });
  const size = 9;
  const line = latin1(formatFooterDate(stampedAt));
  const textWidth = font.widthOfTextAtSize(line, size);
  page.drawText(line, {
    x: width - 16 - textWidth,
    y: 13,
    size,
    font,
    color: rgb(1, 1, 1),
  });
}

export async function stampPdfFooter(bytes: Uint8Array, stampedAt: string) {
  const pdf = await PDFDocument.load(bytes);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  pdf.getPages().forEach((page) => drawPageFooter(page, font, stampedAt));
  return pdf.save();
}

export async function buildWeighbridgeReport(input: {
  weighbridgeLabel: string;
  siteLine?: string;
  trucks: ReportTruck[];
  stampedAt: string;
  indexNumber: number;
}) {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const contentWidth = PAGE_WIDTH - MARGIN * 2;
  const continuation = input.weighbridgeLabel;

  const openPage = (continued: boolean): Cursor => {
    const page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    if (!continued) return { page, y: PAGE_HEIGHT - MARGIN };
    page.drawText(latin1(continuation), { x: MARGIN, y: PAGE_HEIGHT - 28, size: 9, font: regular, color: MUTED });
    return { page, y: PAGE_HEIGHT - 46 };
  };

  let cursor = openPage(false);

  const room = (needed: number) => {
    if (cursor.y - needed >= FOOTER_BAND) return;
    cursor = openPage(true);
  };

  const writeLines = (lines: string[], font: PDFFont, size: number, color: ReturnType<typeof rgb>, gap = 4) => {
    lines.forEach((line) => {
      room(size + gap);
      cursor.page.drawText(latin1(line), { x: MARGIN, y: cursor.y - size, size, font, color });
      cursor.y -= size + gap;
    });
  };

  writeLines([input.weighbridgeLabel], bold, 18, INDIGO, 6);
  writeLines(['Dossiers photographiques'], regular, 12, TEXT, 4);
  writeLines([
    `Généré le ${stamp(new Date().toISOString())}`,
    `${input.trucks.length} camion${input.trucks.length > 1 ? 's' : ''}`,
  ], regular, 10, MUTED, 3);
  cursor.y -= 8;

  for (const entry of input.trucks) {
    const { truck } = entry;
    room(78);
    cursor.page.drawRectangle({
      x: MARGIN,
      y: cursor.y - 22,
      width: contentWidth,
      height: 22,
      color: INDIGO,
    });
    cursor.page.drawText(latin1(`ID : ${truck.truckNumber || truck.id}`), {
      x: MARGIN + 8,
      y: cursor.y - 16,
      size: 11,
      font: bold,
      color: rgb(1, 1, 1),
    });
    cursor.y -= 32;

    const details = [
      `ID : ${truck.truckNumber}`,
      `Type : ${labelForTruckType(truck.truckType)}`,
      `Truck Number : ${truck.trailerNumber || '-'}`,
      `Plaque : ${truck.licensePlate || '-'}`,
      `Enregistrement : ${stamp(truck.registrationDate)}`,
      input.siteLine ?? `Weightbridge : ${input.weighbridgeLabel}`,
    ];
    details.forEach((line) => writeLines(wrap(line, regular, 10, contentWidth), regular, 10, TEXT, 3));
    cursor.y -= 6;

    const grids = entry.grids.length ? entry.grids : [];
    for (const grid of grids) {
      writeLines(wrap(grid.title || 'Grille', bold, 12, contentWidth), bold, 12, INDIGO, 3);
      if (!grid.photo?.uri) {
        writeLines(['Aucune photo'], regular, 10, MUTED, 8);
        continue;
      }
      try {
        const image = await embedPhoto(pdf, grid.photo.uri);
        const scale = Math.min(contentWidth / image.width, 220 / image.height, 1);
        const width = image.width * scale;
        const height = image.height * scale;
        room(height + 28);
        cursor.page.drawImage(image, { x: MARGIN, y: cursor.y - height, width, height });
        cursor.y -= height + 4;
      } catch {
        writeLines(['Photo non disponible'], regular, 10, MUTED, 4);
      }
      writeLines([formatFooterDate(grid.photo.uploadedAt)], regular, 9, TEXT, 2);
      cursor.y -= 6;
    }
    cursor.y -= 10;
  }

  pdf.getPages().forEach((page) => drawPageFooter(page, regular, input.stampedAt));
  return pdf.save();
}
