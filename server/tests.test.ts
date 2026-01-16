import { describe, expect, it, beforeEach, vi } from "vitest";
import { generateJsonExport, generatePdfExport, parseBatchTestCsv } from "./export";
import { TestRecord } from "../drizzle/schema";

describe("Export Functions", () => {
  const mockTestRecords: TestRecord[] = [
    {
      id: 1,
      userId: 1,
      promptA: "What is AI?",
      promptB: "Explain artificial intelligence",
      resultA: "AI is artificial intelligence.",
      resultB: "Artificial intelligence is a field of computer science.",
      testName: "Test 1",
      notes: "Good results",
      createdAt: new Date("2024-01-16"),
      updatedAt: new Date("2024-01-16"),
    },
    {
      id: 2,
      userId: 1,
      promptA: "How to learn programming?",
      promptB: "Best way to learn coding",
      resultA: "Start with basics and practice.",
      resultB: "Practice, projects, and persistence.",
      testName: "Test 2",
      notes: null,
      createdAt: new Date("2024-01-16"),
      updatedAt: new Date("2024-01-16"),
    },
  ];

  describe("generateJsonExport", () => {
    it("should generate valid JSON with all records", () => {
      const json = generateJsonExport(mockTestRecords);
      const parsed = JSON.parse(json);

      expect(parsed).toHaveProperty("exportDate");
      expect(parsed).toHaveProperty("totalTests", 2);
      expect(parsed).toHaveProperty("records");
      expect(parsed.records).toHaveLength(2);
      expect(parsed.records[0]).toHaveProperty("promptA", "What is AI?");
      expect(parsed.records[0]).toHaveProperty("promptB", "Explain artificial intelligence");
    });

    it("should handle empty records array", () => {
      const json = generateJsonExport([]);
      const parsed = JSON.parse(json);

      expect(parsed.totalTests).toBe(0);
      expect(parsed.records).toHaveLength(0);
    });

    it("should include ISO formatted dates", () => {
      const json = generateJsonExport(mockTestRecords);
      const parsed = JSON.parse(json);

      expect(parsed.records[0].createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });
  });

  describe("generatePdfExport", () => {
    it("should generate PDF buffer", async () => {
      const buffer = await generatePdfExport(mockTestRecords);

      expect(buffer).toBeDefined();
      expect(buffer.length).toBeGreaterThan(0);
      // PDF files start with %PDF
      expect(buffer.toString("utf8", 0, 4)).toBe("%PDF");
    });

    it("should handle empty records", async () => {
      const buffer = await generatePdfExport([]);

      expect(buffer).toBeDefined();
      expect(buffer.length).toBeGreaterThan(0);
    });

    it("should handle records with long content", async () => {
      const longRecord: TestRecord = {
        ...mockTestRecords[0],
        resultA: "A".repeat(1000),
        resultB: "B".repeat(1000),
      };

      const buffer = await generatePdfExport([longRecord]);

      expect(buffer).toBeDefined();
      expect(buffer.length).toBeGreaterThan(0);
    });
  });

  describe("parseBatchTestCsv", () => {
    it("should parse valid CSV content", () => {
      const csv = `promptA,promptB,testName
What is AI?,Explain AI,Test 1
How to code?,Best way to learn coding,Test 2`;

      const results = parseBatchTestCsv(csv);

      expect(results).toHaveLength(2);
      expect(results[0]).toEqual({
        promptA: "What is AI?",
        promptB: "Explain AI",
        testName: "Test 1",
      });
      expect(results[1]).toEqual({
        promptA: "How to code?",
        promptB: "Best way to learn coding",
        testName: "Test 2",
      });
    });

    it("should handle CSV without testName column", () => {
      const csv = `promptA,promptB
What is AI?,Explain AI
How to code?,Best way to learn coding`;

      const results = parseBatchTestCsv(csv);

      expect(results).toHaveLength(2);
      expect(results[0]).toEqual({
        promptA: "What is AI?",
        promptB: "Explain AI",
        testName: undefined,
      });
    });

    it("should throw error for invalid CSV format", () => {
      const csv = `promptA
Only one column`;

      expect(() => parseBatchTestCsv(csv)).toThrow();
    });

    it("should throw error for empty CSV", () => {
      const csv = "";

      expect(() => parseBatchTestCsv(csv)).toThrow();
    });

    it("should filter out empty rows", () => {
      const csv = `promptA,promptB,testName
What is AI?,Explain AI,Test 1
,,,
How to code?,Best way to learn coding,Test 2`;

      const results = parseBatchTestCsv(csv);

      expect(results).toHaveLength(2);
    });
  });
});
