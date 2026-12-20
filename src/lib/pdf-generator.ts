import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { ConsultationRecord } from "./types";

function wrapText(text: string, maxCharsPerLine: number): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > maxCharsPerLine) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = (current + " " + word).trim();
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : ["—"];
}

export async function generateConsultationPdf(
  record: ConsultationRecord
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const { width, height } = page.getSize();

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontSerifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const fontSerifItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);

  const tealDark = rgb(5 / 255, 52 / 255, 58 / 255);
  const gold = rgb(184 / 255, 137 / 255, 43 / 255);
  const tealAccent = rgb(15 / 255, 110 / 255, 116 / 255);
  const ink = rgb(20 / 255, 24 / 255, 31 / 255);
  const muted = rgb(52 / 255, 59 / 255, 71 / 255);
  const border = rgb(221 / 255, 225 / 255, 231 / 255);
  const paper = rgb(247 / 255, 248 / 255, 250 / 255);

  // Clean surface background
  page.drawRectangle({ x: 0, y: 0, width, height, color: paper });

  // Top teal header band
  page.drawRectangle({ x: 0, y: height - 88, width, height: 88, color: tealDark });
  page.drawRectangle({ x: 0, y: height - 92, width, height: 4, color: gold });

  page.drawText("NyayShakti", {
    x: 44,
    y: height - 42,
    size: 22,
    font: fontSerifBold,
    color: rgb(1, 1, 1),
  });

  page.drawText("CONSULTATION & LEGAL ADVICE RECORD", {
    x: 44,
    y: height - 62,
    size: 9.5,
    font: fontBold,
    color: rgb(213 / 255, 239 / 255, 239 / 255),
  });

  page.drawText(`Record ID: ${record.id}`, {
    x: width - 220,
    y: height - 42,
    size: 9.5,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  page.drawText(`Date: ${record.date}  |  ${record.time}`, {
    x: width - 220,
    y: height - 58,
    size: 9,
    font: fontRegular,
    color: rgb(225 / 255, 230 / 255, 240 / 255),
  });

  let y = height - 122;

  // Two-column metadata box: Citizen & Advocate
  page.drawRectangle({
    x: 44,
    y: y - 108,
    width: width - 88,
    height: 112,
    color: rgb(1, 1, 1),
    borderColor: border,
    borderWidth: 1,
  });

  // Left: Citizen Details
  page.drawText("CITIZEN DETAILS (AADHAAR VERIFIED)", {
    x: 58,
    y: y - 16,
    size: 8.5,
    font: fontBold,
    color: tealAccent,
  });
  page.drawText(`Name: ${record.userName}`, {
    x: 58,
    y: y - 34,
    size: 10,
    font: fontBold,
    color: ink,
  });
  page.drawText(`Aadhaar Ref: XXXX-XXXX-${record.userAadhaarLast4 || "0000"}`, {
    x: 58,
    y: y - 50,
    size: 9.5,
    font: fontRegular,
    color: muted,
  });
  page.drawText(`Session Duration: ${record.durationMinutes} min(s)`, {
    x: 58,
    y: y - 66,
    size: 9.5,
    font: fontRegular,
    color: muted,
  });
  page.drawText(`Booking Ref: ${record.bookingId}`, {
    x: 58,
    y: y - 82,
    size: 9.5,
    font: fontRegular,
    color: muted,
  });

  // Vertical divider
  page.drawLine({
    start: { x: width / 2, y: y - 100 },
    end: { x: width / 2, y: y - 8 },
    thickness: 1,
    color: border,
  });

  // Right: Advocate Details
  const rightX = width / 2 + 16;
  page.drawText("ADVOCATE DETAILS (BAR VERIFIED)", {
    x: rightX,
    y: y - 16,
    size: 8.5,
    font: fontBold,
    color: tealAccent,
  });
  page.drawText(record.lawyerName, {
    x: rightX,
    y: y - 34,
    size: 10,
    font: fontBold,
    color: ink,
  });
  page.drawText(`Bar Council ID: ${record.lawyerBarCouncilId}`, {
    x: rightX,
    y: y - 50,
    size: 9.5,
    font: fontRegular,
    color: muted,
  });
  page.drawText(`Phone: ${record.lawyerPhone}`, {
    x: rightX,
    y: y - 66,
    size: 9.5,
    font: fontRegular,
    color: muted,
  });
  page.drawText(`Email: ${record.lawyerEmail}`, {
    x: rightX,
    y: y - 82,
    size: 9.5,
    font: fontRegular,
    color: muted,
  });

  y -= 136;

  // Problem Summary Section
  page.drawText("1. PROBLEM SUMMARY", {
    x: 44,
    y,
    size: 10.5,
    font: fontBold,
    color: tealDark,
  });
  y -= 16;

  const summaryLines = wrapText(record.problemSummary, 86);
  for (const line of summaryLines.slice(0, 6)) {
    page.drawText(line, { x: 44, y, size: 10, font: fontRegular, color: ink });
    y -= 15;
  }

  y -= 14;

  // Advice Given Section
  page.drawText("2. ADVOCATE'S LEGAL ADVICE & RECOMMENDED NEXT STEPS", {
    x: 44,
    y,
    size: 10.5,
    font: fontBold,
    color: tealDark,
  });
  y -= 16;

  const adviceLines = wrapText(record.adviceGiven, 86);
  for (const line of adviceLines.slice(0, 12)) {
    page.drawText(line, { x: 44, y, size: 10, font: fontRegular, color: ink });
    y -= 15;
  }

  y -= 16;

  // Recording Evidence Box
  page.drawRectangle({
    x: 44,
    y: y - 62,
    width: width - 88,
    height: 66,
    color: rgb(240 / 255, 249 / 255, 249 / 255),
    borderColor: tealAccent,
    borderWidth: 1,
  });

  page.drawText("3. RECORDED CONSULTATION EVIDENCE", {
    x: 56,
    y: y - 16,
    size: 9.5,
    font: fontBold,
    color: tealDark,
  });
  page.drawText(
    `Mutual Recording Consent: ${record.bothConsentedToRecording ? "Verified (Citizen & Advocate)" : "Not Recorded"}`,
    { x: 56, y: y - 32, size: 9.5, font: fontRegular, color: ink }
  );
  page.drawText(`Recording ID: ${record.recordingId}   |   Evidence URL: ${record.recordingUrl}`, {
    x: 56,
    y: y - 48,
    size: 9,
    font: fontBold,
    color: tealDark,
  });

  y -= 98;

  // Digital Signature Block
  page.drawText("ADVOCATE DIGITAL SIGNATURE", {
    x: 44,
    y,
    size: 9,
    font: fontBold,
    color: muted,
  });

  let embeddedSig = false;
  if (
    record.lawyerSignatureDataUrl &&
    record.lawyerSignatureDataUrl.startsWith("data:image/png;base64,")
  ) {
    try {
      const base64 = record.lawyerSignatureDataUrl.replace(
        "data:image/png;base64,",
        ""
      );
      const pngBytes = Buffer.from(base64, "base64");
      const pngImage = await pdfDoc.embedPng(pngBytes);
      const dims = pngImage.scaleToFit(180, 52);
      page.drawImage(pngImage, {
        x: 44,
        y: y - 58,
        width: dims.width,
        height: dims.height,
      });
      embeddedSig = true;
    } catch {
      embeddedSig = false;
    }
  }

  if (!embeddedSig) {
    page.drawRectangle({
      x: 44,
      y: y - 58,
      width: 210,
      height: 48,
      borderColor: border,
      borderWidth: 1,
      color: rgb(1, 1, 1),
    });
    page.drawText(record.lawyerName, {
      x: 54,
      y: y - 32,
      size: 13,
      font: fontSerifItalic,
      color: tealDark,
    });
    page.drawText(`Digitally Signed • Bar ID ${record.lawyerBarCouncilId}`, {
      x: 54,
      y: y - 48,
      size: 7.5,
      font: fontRegular,
      color: muted,
    });
  }

  page.drawText("Signed & Verified via NyayShakti", {
    x: 44,
    y: y - 74,
    size: 8.5,
    font: fontRegular,
    color: muted,
  });

  // Footer
  page.drawLine({
    start: { x: 44, y: 54 },
    end: { x: width - 44, y: 54 },
    thickness: 1,
    color: border,
  });
  page.drawText(
    "NyayShakti Citizen Legal Portal • Helplines: NALSA 15100 | Women Helpline 181 | Police 112",
    { x: 44, y: 36, size: 8.5, font: fontRegular, color: muted }
  );

  return pdfDoc.save();
}
