import { z } from "zod";
/** Artifact kinds accepted by POST /v1/rooms/:id/artifacts — mirrors Juncture API contract. */
export const artifactKindSchema = z.enum([
    "intent",
    "requirement",
    "nfr",
    "risk",
    "decision",
    "unit",
    "diagram",
    "finding",
    "assumption",
    "option",
    "open_question",
    "agent_brief",
    "evidence",
    "memory_candidate",
]);
export const roomTemplateSchema = z.enum([
    "feature_planning",
    "bug_investigation",
    "refactor_planning",
    "architecture_review",
    "incident_followup",
]);
//# sourceMappingURL=schemas.js.map