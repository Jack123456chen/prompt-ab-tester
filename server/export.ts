import { TestRecord } from "../drizzle/schema";
import PDFDocument from "pdfkit";

/**
 * Generate JSON export of test records
 */
export function generateJsonExport(records: TestRecord[]): string {
  return JSON.stringify(
    {
      exportDate: new Date().toISOString(),
      totalTests: records.length,
      records: records.map((record) => ({
        id: record.id,
        testName: record.testName,
        promptA: record.promptA,
        promptB: record.promptB,
        resultA: record.resultA,
        resultB: record.resultB,
        notes: record.notes,
        createdAt: record.createdAt.toISOString(),
      })),
    },
    null,
    2
  );
}

/**
 * Generate PDF export of test records
 * Returns a Buffer containing the PDF data
 */
export async function generatePdfExport(records: TestRecord[]): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 40,
    });

    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => {
      chunks.push(chunk);
    });

    doc.on("end", () => {
      resolve(Buffer.concat(chunks));
    });

    doc.on("error", reject);

    // Title
    doc.fontSize(24).font("Helvetica-Bold").text("Prompt A/B Test Report", { align: "center" });
    doc.moveDown(0.5);

    // Export date
    doc.fontSize(10).font("Helvetica").fillColor("#666666").text(`Generated: ${new Date().toLocaleString()}`, {
      align: "center",
    });
    doc.fillColor("#000000");
    doc.moveDown(1);

    // Summary
    doc.fontSize(12).font("Helvetica-Bold").text("Summary");
    doc.fontSize(10).font("Helvetica").text(`Total Tests: ${records.length}`);
    doc.moveDown(1);

    // Test records
    records.forEach((record, index) => {
      // Test header
      doc.fontSize(11).font("Helvetica-Bold").text(`Test ${index + 1}: ${record.testName || "Untitled"}`);
      doc.fontSize(9).font("Helvetica").fillColor("#666666").text(`Date: ${record.createdAt.toLocaleString()}`);
      doc.fillColor("#000000");
      doc.moveDown(0.3);

      // Prompt A
      doc.fontSize(10).font("Helvetica-Bold").text("Prompt A:");
      doc.fontSize(9).font("Helvetica").text(record.promptA, {
        align: "left",
        width: 500,
      });
      doc.moveDown(0.3);

      // Result A
      doc.fontSize(10).font("Helvetica-Bold").text("Result A:");
      const resultAPreview = record.resultA.substring(0, 500);
      doc.fontSize(9).font("Helvetica").text(resultAPreview, {
        align: "left",
        width: 500,
      });
      if (record.resultA.length > 500) {
        doc.fontSize(8).font("Helvetica").fillColor("#999999").text("[...truncated...]");
        doc.fillColor("#000000");
      }
      doc.moveDown(0.3);

      // Prompt B
      doc.fontSize(10).font("Helvetica-Bold").text("Prompt B:");
      doc.fontSize(9).font("Helvetica").text(record.promptB, {
        align: "left",
        width: 500,
      });
      doc.moveDown(0.3);

      // Result B
      doc.fontSize(10).font("Helvetica-Bold").text("Result B:");
      const resultBPreview = record.resultB.substring(0, 500);
      doc.fontSize(9).font("Helvetica").text(resultBPreview, {
        align: "left",
        width: 500,
      });
      if (record.resultB.length > 500) {
        doc.fontSize(8).font("Helvetica").fillColor("#999999").text("[...truncated...]");
        doc.fillColor("#000000");
      }

      // Notes
      if (record.notes) {
        doc.moveDown(0.3);
        doc.fontSize(10).font("Helvetica-Bold").text("Notes:");
        doc.fontSize(9).font("Helvetica").text(record.notes, {
          align: "left",
          width: 500,
        });
      }

      doc.moveDown(0.5);
      doc.strokeColor("#CCCCCC").moveTo(40, doc.y).lineTo(555, doc.y).stroke();
      doc.moveDown(0.5);

      // Add new page if needed
      if (index < records.length - 1 && doc.y > 700) {
        doc.addPage();
      }
    });

    doc.end();
  });
}

/**
 * Parse CSV file for batch testing
 * Expected format: promptA,promptB,testName (with header row)
 */
export function parseBatchTestCsv(csvContent: string): Array<{ promptA: string; promptB: string; testName?: string }> {
  const lines = csvContent.trim().split("\n");
  if (lines.length < 2) {
    throw new Error("CSV must contain at least a header row and one data row");
  }

  // Skip header row
  const dataLines = lines.slice(1);
  const tests = dataLines
    .map((line) => {
      const parts = line.split(",").map((p) => p.trim());
      if (parts.length < 2) {
        throw new Error("Each row must contain at least promptA and promptB");
      }
      return {
        promptA: parts[0],
        promptB: parts[1],
        testName: parts[2] || undefined,
      };
    })
    .filter((test) => test.promptA && test.promptB);

  return tests;
}
