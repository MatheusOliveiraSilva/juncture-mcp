const API_BASE = process.env.JUNCTURE_API_URL ?? "http://localhost:3001";
const AGENT_TOKEN = process.env.JUNCTURE_AGENT_TOKEN;

export class JunctureApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: unknown,
  ) {
    super(message);
    this.name = "JunctureApiError";
  }
}

function baseHeaders(includeAgentToken: boolean): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "x-juncture-actor-kind": "agent",
    "x-juncture-actor-id": "mcp-server",
  };

  if (includeAgentToken && AGENT_TOKEN) {
    headers.Authorization = `Bearer ${AGENT_TOKEN}`;
    headers["x-juncture-agent-token"] = AGENT_TOKEN;
  }

  return headers;
}

async function request<T>(
  path: string,
  init?: RequestInit & { includeAgentToken?: boolean },
): Promise<T> {
  const includeAgentToken = init?.includeAgentToken ?? false;
  const { includeAgentToken: _omit, ...fetchInit } = init ?? {};

  const response = await fetch(`${API_BASE}${path}`, {
    ...fetchInit,
    headers: {
      ...baseHeaders(includeAgentToken),
      ...fetchInit.headers,
    },
  });

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new JunctureApiError(`API ${response.status} on ${path}`, response.status, body);
  }

  return body as T;
}

export interface CreateRoomPayload {
  title: string;
  template:
    | "feature_planning"
    | "bug_investigation"
    | "refactor_planning"
    | "architecture_review"
    | "incident_followup";
  initialIntent: string;
  agent?: string;
}

export const junctureApi = {
  createRoom(payload: CreateRoomPayload) {
    return request<{
      room: { id: string; state: string; title: string; template: string };
      agentSession: { token: string; agent: string; expiresAt: string };
    }>("/v1/rooms", { method: "POST", body: JSON.stringify(payload) });
  },

  getRoomContext(roomId: string) {
    return request<{
      room: { id: string; state: string; gates: Record<string, unknown> };
      artifacts: unknown[];
      events: unknown[];
      gateFlags: Record<string, boolean>;
    }>(`/v1/rooms/${roomId}`);
  },

  proposeArtifact(roomId: string, payload: Record<string, unknown>) {
    return request(`/v1/rooms/${roomId}/artifacts`, {
      method: "POST",
      body: JSON.stringify(payload),
      includeAgentToken: true,
    });
  },

  applyTransition(roomId: string, action: string) {
    return request(`/v1/rooms/${roomId}/transitions`, {
      method: "POST",
      body: JSON.stringify({ action }),
      includeAgentToken: true,
    });
  },
};
