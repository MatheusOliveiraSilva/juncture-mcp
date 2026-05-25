export declare class JunctureApiError extends Error {
    readonly status: number;
    readonly body: unknown;
    constructor(message: string, status: number, body: unknown);
}
export interface CreateRoomPayload {
    title: string;
    template: "feature_planning" | "bug_investigation" | "refactor_planning" | "architecture_review" | "incident_followup";
    initialIntent: string;
    agent?: string;
}
export declare const junctureApi: {
    createRoom(payload: CreateRoomPayload): Promise<{
        room: {
            id: string;
            state: string;
            title: string;
            template: string;
        };
        agentSession: {
            token: string;
            agent: string;
            expiresAt: string;
        };
    }>;
    getRoomContext(roomId: string): Promise<{
        room: {
            id: string;
            state: string;
            gates: Record<string, unknown>;
        };
        artifacts: unknown[];
        events: unknown[];
        gateFlags: Record<string, boolean>;
    }>;
    proposeArtifact(roomId: string, payload: Record<string, unknown>): Promise<unknown>;
    applyTransition(roomId: string, action: string): Promise<unknown>;
};
//# sourceMappingURL=api-client.d.ts.map