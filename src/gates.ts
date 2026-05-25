/** Minimal FSM gate checks for MCP tools — kept in sync with Juncture domain FSM. */

export const RoomState = {
  Draft: "draft",
  Clarifying: "clarifying",
  PlanProposed: "plan_proposed",
  UnderHumanReview: "under_human_review",
  DesignApproved: "design_approved",
  AgentBriefsGenerated: "agent_briefs_generated",
  ExecutionStarted: "execution_started",
  EvidenceSubmitted: "evidence_submitted",
  Accepted: "accepted",
  MemoriesProposed: "memories_proposed",
  Archived: "archived",
} as const;

export type RoomState = (typeof RoomState)[keyof typeof RoomState];

export const ApprovalGate = {
  DiscoveryReviewed: "discovery_reviewed",
  ProblemApproved: "problem_approved",
  DirectionSelected: "direction_selected",
  DesignApproved: "design_approved",
  ReadyForExecution: "ready_for_execution",
} as const;

export type ApprovalGate = (typeof ApprovalGate)[keyof typeof ApprovalGate];

function canGenerateAgentBrief(
  state: RoomState,
  gates: Partial<Record<ApprovalGate, boolean>>,
): boolean {
  return (
    state === RoomState.DesignApproved ||
    state === RoomState.AgentBriefsGenerated ||
    (state === RoomState.UnderHumanReview && gates[ApprovalGate.DesignApproved] === true)
  );
}

export function assertGateForTool(
  tool: "generate_agent_brief" | "sync_jira" | "approve",
  state: RoomState,
  gates: Partial<Record<ApprovalGate, boolean>>,
): { allowed: boolean; reason?: string } {
  if (tool === "generate_agent_brief") {
    if (!canGenerateAgentBrief(state, gates)) {
      return {
        allowed: false,
        reason: "Design must be approved before generating agent briefs",
      };
    }
    return { allowed: true };
  }

  if (tool === "sync_jira") {
    if (!gates[ApprovalGate.DesignApproved]) {
      return { allowed: false, reason: "Design must be approved before syncing to Jira" };
    }
    return { allowed: true };
  }

  if (tool === "approve") {
    return { allowed: false, reason: "Agents cannot approve plans" };
  }

  return { allowed: true };
}
