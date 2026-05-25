const API_BASE = process.env.JUNCTURE_API_URL ?? "http://localhost:3001";
const AGENT_TOKEN = process.env.JUNCTURE_AGENT_TOKEN;
export class JunctureApiError extends Error {
    status;
    body;
    constructor(message, status, body) {
        super(message);
        this.status = status;
        this.body = body;
        this.name = "JunctureApiError";
    }
}
function baseHeaders(includeAgentToken) {
    const headers = {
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
async function request(path, init) {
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
    return body;
}
export const junctureApi = {
    createRoom(payload) {
        return request("/v1/rooms", { method: "POST", body: JSON.stringify(payload) });
    },
    getRoomContext(roomId) {
        return request(`/v1/rooms/${roomId}`);
    },
    proposeArtifact(roomId, payload) {
        return request(`/v1/rooms/${roomId}/artifacts`, {
            method: "POST",
            body: JSON.stringify(payload),
            includeAgentToken: true,
        });
    },
    applyTransition(roomId, action) {
        return request(`/v1/rooms/${roomId}/transitions`, {
            method: "POST",
            body: JSON.stringify({ action }),
            includeAgentToken: true,
        });
    },
};
//# sourceMappingURL=api-client.js.map