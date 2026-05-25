/** Minimal FSM gate checks for MCP tools — kept in sync with Juncture domain FSM. */
export declare const RoomState: {
    readonly Draft: "draft";
    readonly Clarifying: "clarifying";
    readonly PlanProposed: "plan_proposed";
    readonly UnderHumanReview: "under_human_review";
    readonly DesignApproved: "design_approved";
    readonly AgentBriefsGenerated: "agent_briefs_generated";
    readonly ExecutionStarted: "execution_started";
    readonly EvidenceSubmitted: "evidence_submitted";
    readonly Accepted: "accepted";
    readonly MemoriesProposed: "memories_proposed";
    readonly Archived: "archived";
};
export type RoomState = (typeof RoomState)[keyof typeof RoomState];
export declare const ApprovalGate: {
    readonly DiscoveryReviewed: "discovery_reviewed";
    readonly ProblemApproved: "problem_approved";
    readonly DirectionSelected: "direction_selected";
    readonly DesignApproved: "design_approved";
    readonly ReadyForExecution: "ready_for_execution";
};
export type ApprovalGate = (typeof ApprovalGate)[keyof typeof ApprovalGate];
export declare function assertGateForTool(tool: "generate_agent_brief" | "sync_jira" | "approve", state: RoomState, gates: Partial<Record<ApprovalGate, boolean>>): {
    allowed: boolean;
    reason?: string;
};
//# sourceMappingURL=gates.d.ts.map