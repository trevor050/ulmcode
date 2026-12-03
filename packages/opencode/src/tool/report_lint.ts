import { Effect, Schema } from "effect"
import * as Tool from "./tool"
import DESCRIPTION from "./report_lint.txt"
import { Instance } from "@/project/instance"
import { lintReport } from "@/ulm/artifact"

export const Parameters = Schema.Struct({
  operationID: Schema.String,
  requireReport: Schema.optional(Schema.Boolean).annotate({
    description: "Require reports/report.md or reports/report.html to exist.",
  }),
  minWords: Schema.optional(Schema.Number).annotate({
    description: "Minimum word count for the report when a report file exists.",
  }),
  requireOutlineBudget: Schema.optional(Schema.Boolean).annotate({
    description: "Require the report to satisfy the report-outline target page budget.",
  }),
  minOutlineTargetPages: Schema.optional(Schema.Number).annotate({
    description: "Minimum target_pages value required in reports/report-outline.md for long-run handoff reports.",
  }),
  minOutlineWordsPerPage: Schema.optional(Schema.Number).annotate({
    description: "Minimum words per target outline page when enforcing outline budget. Defaults to 300.",
  }),
  requireOutlineSections: Schema.optional(Schema.Boolean).annotate({
    description: "Require every Page Budget section from reports/report-outline.md to appear in the report.",
  }),
  minOutlineSectionWords: Schema.optional(Schema.Number).annotate({
    description:
      "Minimum absolute word count for each Page Budget section. Overrides the per-page outline section default.",
  }),
  minOutlineSectionWordsPerPage: Schema.optional(Schema.Number).annotate({
    description:
      "Minimum words per allocated outline page for each Page Budget section. Defaults to 120 when enforcing outline sections.",
  }),
  requireFindingSections: Schema.optional(Schema.Boolean).annotate({
    description: "Require every validated/report-ready finding to have a matching section in the report.",
  }),
  minFindingWords: Schema.optional(Schema.Number).annotate({
    description: "Minimum word count for each validated/report-ready finding section when a report file exists.",
  }),
  minPdfPages: Schema.optional(Schema.Number).annotate({
    description: "Warn when deliverables/final/report.pdf has fewer rendered pages than this target.",
  }),
  finalHandoff: Schema.optional(Schema.Boolean).annotate({
    description:
      "Require final handoff readiness: operation is complete in handoff stage, operation plan exists, rendered deliverables exist, and runtime summary exists.",
  }),
  requireOperationPlan: Schema.optional(Schema.Boolean).annotate({
    description: "Require plans/operation-plan.json to exist.",
  }),
  requireRenderedDeliverables: Schema.optional(Schema.Boolean).annotate({
    description: "Require final HTML, PDF, and manifest deliverables to exist.",
  }),
  requireRuntimeSummary: Schema.optional(Schema.Boolean).annotate({
    description: "Require deliverables/runtime-summary.json to exist.",
  }),
})

type Metadata = {
  operationID: string
  ok: boolean
  gaps: string[]
  repairHints: string[]
}

export const ReportLintTool = Tool.define<typeof Parameters, Metadata, never>(
  "report_lint",
  Effect.succeed({
    description: DESCRIPTION,
    parameters: Parameters,
    execute: (params: Schema.Schema.Type<typeof Parameters>) =>
      Effect.gen(function* () {
        const result = yield* Effect.tryPromise(() =>
          lintReport(Instance.worktree, params.operationID, {
            requireReport: params.requireReport,
            minWords: params.minWords,
            requireOutlineBudget: params.requireOutlineBudget,
            minOutlineTargetPages: params.minOutlineTargetPages,
            minOutlineWordsPerPage: params.minOutlineWordsPerPage,
            requireOutlineSections: params.requireOutlineSections,
            minOutlineSectionWords: params.minOutlineSectionWords,
            minOutlineSectionWordsPerPage: params.minOutlineSectionWordsPerPage,
            requireFindingSections: params.requireFindingSections,
            minFindingWords: params.minFindingWords,
            minPdfPages: params.minPdfPages,
            finalHandoff: params.finalHandoff,
            requireOperationPlan: params.requireOperationPlan,
            requireRenderedDeliverables: params.requireRenderedDeliverables,
            requireRuntimeSummary: params.requireRuntimeSummary,
          }),
        ).pipe(Effect.orDie)
        return {
          title: result.ok ? "report lint passed" : `${result.gaps.length} report gaps`,
          output: JSON.stringify(result, null, 2),
          metadata: {
            operationID: result.operationID,
            ok: result.ok,
            gaps: result.gaps,
            repairHints: result.repairHints,
          },
        }
      }),
  }),
)
