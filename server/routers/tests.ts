import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { invokeLLM } from "../_core/llm";
import { createTestRecord, getUserTestRecords, deleteTestRecord, getTestRecordById } from "../db";
import { generateJsonExport, generatePdfExport, parseBatchTestCsv } from "../export";
import { TRPCError } from "@trpc/server";

export const testsRouter = router({
  /**
   * Execute a single A/B test with two prompts
   */
  runTest: protectedProcedure
    .input(
      z.object({
        promptA: z.string().min(1, "Prompt A is required"),
        promptB: z.string().min(1, "Prompt B is required"),
        testName: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Call LLM for prompt A
        const responseA = await invokeLLM({
          messages: [
            {
              role: "user",
              content: input.promptA,
            },
          ],
        });

        const resultA = responseA.choices[0]?.message?.content || "";

        // Call LLM for prompt B
        const responseB = await invokeLLM({
          messages: [
            {
              role: "user",
              content: input.promptB,
            },
          ],
        });

        const resultB = responseB.choices[0]?.message?.content || "";

        // Save to database
        await createTestRecord({
          userId: ctx.user.id,
          promptA: input.promptA,
          promptB: input.promptB,
          resultA: typeof resultA === "string" ? resultA : JSON.stringify(resultA),
          resultB: typeof resultB === "string" ? resultB : JSON.stringify(resultB),
          testName: input.testName,
        });

        return {
          success: true,
          resultA,
          resultB,
        };
      } catch (error) {
        console.error("Test execution error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to execute test. Please try again.",
        });
      }
    }),

  /**
   * Get all test records for the current user
   */
  getHistory: protectedProcedure.query(async ({ ctx }) => {
    try {
      const records = await getUserTestRecords(ctx.user.id);
      return records;
    } catch (error) {
      console.error("Get history error:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch test history.",
      });
    }
  }),

  /**
   * Get a single test record by ID
   */
  getTestById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      try {
        const record = await getTestRecordById(input.id);
        if (!record) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Test record not found.",
          });
        }
        // Verify ownership
        if (record.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You do not have permission to view this test.",
          });
        }
        return record;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("Get test error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch test record.",
        });
      }
    }),

  /**
   * Delete a test record
   */
  deleteTest: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const record = await getTestRecordById(input.id);
        if (!record) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Test record not found.",
          });
        }
        // Verify ownership
        if (record.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You do not have permission to delete this test.",
          });
        }
        await deleteTestRecord(input.id);
        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("Delete test error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete test record.",
        });
      }
    }),

  /**
   * Export test records as JSON
   */
  exportAsJson: protectedProcedure
    .input(
      z.object({
        testIds: z.array(z.number()).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        let records = await getUserTestRecords(ctx.user.id);
        if (input.testIds && input.testIds.length > 0) {
          records = records.filter((r) => input.testIds!.includes(r.id));
        }
        const jsonContent = generateJsonExport(records);
        return {
          success: true,
          content: jsonContent,
          filename: `prompt-ab-test-export-${new Date().getTime()}.json`,
        };
      } catch (error) {
        console.error("Export JSON error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to export as JSON.",
        });
      }
    }),

  /**
   * Export test records as PDF
   */
  exportAsPdf: protectedProcedure
    .input(
      z.object({
        testIds: z.array(z.number()).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        let records = await getUserTestRecords(ctx.user.id);
        if (input.testIds && input.testIds.length > 0) {
          records = records.filter((r) => input.testIds!.includes(r.id));
        }
        const pdfBuffer = await generatePdfExport(records);
        return {
          success: true,
          buffer: pdfBuffer,
          filename: `prompt-ab-test-export-${new Date().getTime()}.pdf`,
        };
      } catch (error) {
        console.error("Export PDF error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to export as PDF.",
        });
      }
    }),
});
